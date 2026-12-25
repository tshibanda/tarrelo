// ERP mobile (tarrelo.com/erp) : messagerie contact@tarrelo.com (IMAP/SMTP IONOS) et notifications push.
// Aucun secret dans ce fichier : les sessions et les alertes sont signées par n8n (clé privée côté n8n, clé publique ici).
// Le mot de passe de la boîte est chiffré : la clé reste ici (Netlify Blobs), le texte chiffré reste sur le téléphone.
import crypto from 'node:crypto';
import tls from 'node:tls';
import { getStore } from '@netlify/blobs';
import { ImapFlow } from 'imapflow';
import nodemailer from 'nodemailer';
import MailComposer from 'nodemailer/lib/mail-composer/index.js';
import { simpleParser } from 'mailparser';
import * as webpush from 'web-push';

const E = process.env;
const BOITE = 'contact@tarrelo.com';
const IMAP = { host: E.ERP_IMAP_HOST || 'imap.ionos.fr', port: Number(E.ERP_IMAP_PORT) || 993, secure: E.ERP_TEST !== '1' };
const SMTP = { host: E.ERP_SMTP_HOST || 'smtp.ionos.fr', port: Number(E.ERP_SMTP_PORT) || 465, secure: E.ERP_TEST !== '1' };
const PUB = crypto.createPublicKey({ key: Buffer.from(E.ERP_TEST === '1' ? E.ERP_TEST_PUB : 'MCowBQYDK2VwAyEAJHJc+YGWOgEUGT7LtJR+cc9Bym0KmWaR84dX6htpLec=', 'base64'), format: 'der', type: 'spki' });
const PAR_PAGE = 30;

const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const refus = (error, status = 400) => json({ ok: false, error }, status);
const store = () => getStore({ name: 'erp', consistency: 'strong' });
const signe = (texte, sig) => { try { return crypto.verify(null, Buffer.from(texte), PUB, Buffer.from(String(sig), 'base64url')); } catch (e) { return false; } };
const session = (req) => { const [exp, sig] = String(req.headers.get('x-erp-session') || '').split('.'); return !!sig && Number(exp) > Date.now() && signe('erpm' + exp, sig); };

// ---- Mot de passe de la boîte ----
async function cleBoite() {
  const s = store();
  let k = await s.get('cle-boite');
  if (!k) { await s.set('cle-boite', crypto.randomBytes(32).toString('base64'), { onlyIfNew: true }); k = await s.get('cle-boite'); }
  return Buffer.from(k, 'base64');
}
async function chiffrer(t) {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', await cleBoite(), iv);
  return Buffer.concat([iv, c.update(t, 'utf8'), c.final(), c.getAuthTag()]).toString('base64url');
}
async function dechiffrer(x) {
  try {
    const b = Buffer.from(String(x || ''), 'base64url'), d = crypto.createDecipheriv('aes-256-gcm', await cleBoite(), b.subarray(0, 12));
    d.setAuthTag(b.subarray(-16));
    return Buffer.concat([d.update(b.subarray(12, -16)), d.final()]).toString('utf8');
  } catch (e) { return null; }
}

// ---- Messagerie ----
async function avecImap(pass, f) {
  const c = new ImapFlow({ ...IMAP, auth: { user: BOITE, pass }, logger: false, connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 20000 });
  c.on('error', () => {});
  await c.connect();
  try { return await f(c); } finally { try { await c.logout(); } catch (e) { c.close(); } }
}
async function dansDossier(c, dossier, f) {
  const v = await c.getMailboxLock(dossier);
  try { return await f(); } finally { v.release(); }
}
const adr = (l) => (l || []).map((a) => ({ n: a.name || '', a: a.address || '' })).filter((a) => a.a);
const ROLES = { '\\Inbox': 'inbox', '\\Sent': 'sent', '\\Drafts': 'drafts', '\\Trash': 'trash', '\\Junk': 'junk', '\\Archive': 'archive' };
const NOMS = [[/^(sent|envoy|gesendet|objets envoy|éléments envoy)/i, 'sent'], [/^(trash|corbeille|papierkorb|deleted)/i, 'trash'], [/^(drafts?|brouillons?|entw)/i, 'drafts'], [/^(spam|junk|ind[ée]sirable)/i, 'junk'], [/^archiv/i, 'archive']];
async function dossiers(c, compter) {
  const l = await c.list(compter ? { statusQuery: { unseen: true } } : undefined);
  const out = l.filter((m) => !m.flags || !m.flags.has('\\Noselect')).map((m) => ({ p: m.path, n: m.name, r: m.path.toUpperCase() === 'INBOX' ? 'inbox' : ROLES[m.specialUse] || '', u: (m.status && m.status.unseen) || 0 }));
  NOMS.forEach(([re, r]) => { if (!out.some((d) => d.r === r)) { const d = out.find((x) => !x.r && re.test(x.n)); if (d) d.r = r; } });
  return out;
}
const aPj = (s) => !!s && ((s.disposition === 'attachment') || (s.childNodes || []).some(aPj));

const MAIL = {
  async liste(c, b) {
    const dossier = String(b.dossier || 'INBOX'), q = String(b.q || '').trim().slice(0, 80);
    const d = b.dossiers ? await dossiers(c, true) : null;
    return dansDossier(c, dossier, async () => {
      const page = Math.max(0, Number(b.page) || 0), total = c.mailbox.exists;
      let cible, opt, reste;
      if (q || b.nonlus) {
        const crit = { ...(b.nonlus ? { seen: false } : {}), ...(q ? { or: [{ from: q }, { to: q }, { subject: q }, { body: q }] } : {}) };
        const uids = ((await c.search(crit, { uid: true })) || []).sort((x, y) => y - x);
        const t = uids.slice(page * PAR_PAGE, (page + 1) * PAR_PAGE);
        reste = uids.length > (page + 1) * PAR_PAGE;
        if (!t.length) return { messages: [], reste: false, dossiers: d };
        cible = t.join(','); opt = { uid: true };
      } else {
        const haut = total - page * PAR_PAGE;
        if (haut < 1) return { messages: [], reste: false, dossiers: d };
        const bas = Math.max(1, haut - PAR_PAGE + 1);
        cible = bas + ':' + haut; opt = {}; reste = bas > 1;
      }
      const m = [];
      for await (const x of c.fetch(cible, { uid: true, envelope: true, flags: true, bodyStructure: true, internalDate: true }, opt)) {
        const e = x.envelope || {};
        m.push({ u: x.uid, o: e.subject || '', de: adr(e.from), a: adr(e.to), q: new Date(x.internalDate || e.date || 0).getTime(), lu: x.flags.has('\\Seen'), rep: x.flags.has('\\Answered'), et: x.flags.has('\\Flagged'), pj: aPj(x.bodyStructure) });
      }
      return { messages: m.sort((x, y) => y.q - x.q || y.u - x.u), reste, dossiers: d };
    });
  },
  async message(c, b) {
    return dansDossier(c, String(b.dossier), async () => {
      const x = await c.fetchOne(String(Number(b.uid)), { source: true, flags: true }, { uid: true });
      if (!x) throw new Error('INTROUVABLE');
      const p = await simpleParser(x.source);
      if (!x.flags.has('\\Seen')) await c.messageFlagsAdd(String(Number(b.uid)), ['\\Seen'], { uid: true });
      const l = (h) => (h ? [].concat(h).flatMap((y) => y.value || []) : []).map((a) => ({ n: a.name || '', a: a.address || '' })).filter((a) => a.a);
      let html = typeof p.html === 'string' ? p.html : '', coupe = false;
      if (html.length > 3e6) { html = ''; coupe = true; }
      return { u: Number(b.uid), o: p.subject || '', de: l(p.from), a: l(p.to), cc: l(p.cc), rt: l(p.replyTo), q: p.date ? p.date.getTime() : 0, mid: p.messageId || '', refs: [].concat(p.references || []).slice(-15), html, texte: (p.text || '').slice(0, 2e5), coupe, et: x.flags.has('\\Flagged'),
        pj: (p.attachments || []).map((a, i) => ({ i, n: a.filename || 'piece-jointe', t: a.contentType, s: a.size, lie: !!a.related })).filter((a) => !a.lie) };
    });
  },
  async pj(c, b) {
    return dansDossier(c, String(b.dossier), async () => {
      const x = await c.fetchOne(String(Number(b.uid)), { source: true }, { uid: true });
      const a = x && (await simpleParser(x.source)).attachments[Number(b.i)];
      if (!a) throw new Error('INTROUVABLE');
      const flux = new ReadableStream({ start(k) { for (let i = 0; i < a.content.length; i += 65536) k.enqueue(a.content.subarray(i, i + 65536)); k.close(); } });
      return new Response(flux, { headers: { 'content-type': 'application/octet-stream', 'cache-control': 'no-store' } });
    });
  },
  async agir(c, b) {
    const uids = [].concat(b.uids || []).map(Number).filter((n) => n > 0).slice(0, 200).join(',');
    if (!uids) throw new Error('INTROUVABLE');
    const o = { uid: true }, dossier = String(b.dossier);
    const d = ['supprimer', 'deplacer'].includes(b.quoi) ? await dossiers(c, false) : [];
    return dansDossier(c, dossier, async () => {
      if (b.quoi === 'lu') await c.messageFlagsAdd(uids, ['\\Seen'], o);
      else if (b.quoi === 'nonlu') await c.messageFlagsRemove(uids, ['\\Seen'], o);
      else if (b.quoi === 'etoile') await c.messageFlagsAdd(uids, ['\\Flagged'], o);
      else if (b.quoi === 'sansetoile') await c.messageFlagsRemove(uids, ['\\Flagged'], o);
      else if (b.quoi === 'deplacer') { if (!d.some((x) => x.p === b.vers)) throw new Error('DOSSIER'); await c.messageMove(uids, b.vers, o); }
      else if (b.quoi === 'supprimer') {
        const corb = d.find((x) => x.r === 'trash');
        if (corb && corb.p !== dossier) await c.messageMove(uids, corb.p, o);
        else if (b.definitif === true) await c.messageDelete(uids, o);
        else throw new Error('DEFINITIF');
      } else throw new Error('ACTION');
      return {};
    });
  },
};

const ech = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// Charte des e-mails Tarrelo (même gabarit que les envois n8n), avec le logo exact du site
const POLICE = "font-family:'Plus Jakarta Sans',-apple-system,Segoe UI,Arial,Helvetica,sans-serif";
const lienPied = (h, t) => '<a href="' + h + '" style="color:#B83A1E;text-decoration:none">' + t + '</a>';
const gabarit = (corps, suite) => '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head><body style="margin:0;padding:0;background:#F3E9DD">'
  + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FFF8F1;background-image:linear-gradient(180deg,#FFF8F1,#F3E9DD);padding:32px 12px"><tr><td align="center">'
  + '<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#FFFFFF;border:1px solid #EADFD2;border-radius:20px;overflow:hidden">'
  + '<tr><td style="background:#14213D;background-image:linear-gradient(135deg,#14213D,#2A3B66);padding:24px 30px"><a href="https://tarrelo.com" style="text-decoration:none;display:inline-block"><img src="https://tarrelo.com/assets/tarrelo-logo-blanc.png" width="150" alt="tarrelo" style="display:block;border:0;outline:none;width:150px;height:auto;color:#FFFFFF;font-size:24px;font-weight:800"></a></td></tr>'
  + '<tr><td style="height:4px;background:#FF6B4A;background-image:linear-gradient(90deg,#FF6B4A,#FFB199);font-size:0;line-height:0">&nbsp;</td></tr>'
  + '<tr><td style="padding:32px 30px 26px;' + POLICE + ';color:#14213D;font-size:15px;line-height:1.7;word-break:break-word">' + corps + suite + '</td></tr>'
  + '<tr><td style="padding:18px 30px;background:#FFF8F1;border-top:1px solid #EADFD2;' + POLICE + ';color:#4A5568;font-size:12px;line-height:1.6">Tarrelo · Le standard téléphonique IA des artisans et PME<br>' + lienPied('mailto:contact@tarrelo.com', 'contact@tarrelo.com') + ' · ' + lienPied('tel:+33978466369', '09 78 46 63 69') + ' · ' + lienPied('https://tarrelo.com', 'tarrelo.com') + '</td></tr>'
  + '</table></td></tr></table></body></html>';
async function envoyer(pass, b) {
  const dest = (v) => String(v || '').split(/[,;\n]/).map((x) => x.trim()).filter(Boolean);
  const to = dest(b.a), cc = dest(b.cc), bcc = dest(b.cci);
  const bon = (x) => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test((x.match(/<([^>]+)>\s*$/) || [0, x])[1]);
  if (!to.length) return refus('Ajoute un destinataire.');
  const faux = [...to, ...cc, ...bcc].find((x) => !bon(x));
  if (faux) return refus('Adresse invalide : ' + faux.slice(0, 80));
  const texte = String(b.texte || ''), cite = String(b.cite || '');
  const para = (t) => ech(t).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" style="color:#B83A1E;font-weight:700">$1</a>').replace(/\n/g, '<br>');
  const msg = {
    from: { name: 'Tarrelo', address: BOITE }, to, cc, bcc, subject: String(b.objet || '').replace(/[\r\n]+/g, ' ').slice(0, 300),
    text: texte + '\n\nTarrelo · 09 78 46 63 69 · contact@tarrelo.com · https://tarrelo.com' + (cite ? '\n\n' + (b.intro ? b.intro + '\n' : '') + cite.replace(/^/gm, '> ') : ''),
    html: gabarit(para(texte), cite ? '<div style="margin-top:26px;padding-top:16px;border-top:1px solid #EADFD2;color:#4A5568;font-size:13.5px"><p style="margin:0 0 8px">' + para(String(b.intro || '')) + '</p><blockquote style="margin:0;padding-left:12px;border-left:3px solid #EADFD2">' + para(cite) + '</blockquote></div>' : ''),
    messageId: '<' + crypto.randomUUID() + '@tarrelo.com>', date: new Date(),
    attachments: [].concat(b.pj || []).slice(0, 10).map((p) => ({ filename: String(p.n || 'fichier').slice(0, 120), content: Buffer.from(String(p.c || ''), 'base64'), contentType: String(p.t || 'application/octet-stream') })),
  };
  if (b.mid) { msg.inReplyTo = String(b.mid); msg.references = [].concat(b.refs || [], b.mid).map(String).join(' '); }
  // Transfert : on rejoint les pièces jointes du message d'origine
  if (b.transfert) {
    await avecImap(pass, (c) => dansDossier(c, String(b.transfert.dossier), async () => {
      const x = await c.fetchOne(String(Number(b.transfert.uid)), { source: true }, { uid: true });
      if (x) (await simpleParser(x.source)).attachments.filter((a) => !a.related).forEach((a) => msg.attachments.push({ filename: a.filename, content: a.content, contentType: a.contentType }));
    }));
  }
  const t = nodemailer.createTransport({ ...SMTP, auth: E.ERP_TEST === '1' ? undefined : { user: BOITE, pass }, connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 20000 });
  const r = await t.sendMail(msg);
  // Copie dans « Envoyés » (comme le webmail) : un échec ici ne doit pas faire croire que l'e-mail n'est pas parti
  let copie = true;
  try {
    const brut = await new MailComposer(msg).compile().build();
    await avecImap(pass, async (c) => {
      const env = (await dossiers(c, false)).find((x) => x.r === 'sent');
      if (env) await c.append(env.p, brut, ['\\Seen'], new Date()); else copie = false;
      if (b.mid && b.origine) await dansDossier(c, String(b.origine.dossier), () => c.messageFlagsAdd(String(Number(b.origine.uid)), ['\\Answered'], { uid: true }));
    });
  } catch (e) { copie = false; }
  return json({ ok: true, copie, rejetes: r.rejected || [] });
}

const erreurMail = (e) => {
  if (e.authenticationFailed || e.code === 'EAUTH') return refus('Mot de passe de la boîte refusé par IONOS.', 403);
  if (e.message === 'DEFINITIF') return refus('Confirmation requise pour supprimer définitivement.');
  if (e.message === 'INTROUVABLE') return refus('Message introuvable : il a peut-être été déplacé.', 404);
  if (e.message === 'DOSSIER') return refus('Dossier introuvable.', 404);
  console.error('erp mail', e.code || '', e.responseText || e.message);
  return refus('IONOS ne répond pas. Réessaie dans un instant.', 502);
};

// ---- Notifications ----
async function vapid() {
  const s = store();
  let k = await s.get('vapid', { type: 'json' });
  if (!k) { await s.setJSON('vapid', webpush.generateVAPIDKeys(), { onlyIfNew: true }); k = await s.get('vapid', { type: 'json' }); }
  return k;
}
const HOTES = /(^|\.)(push\.apple\.com|googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/;
async function pousser(n) {
  const s = store(), k = await vapid();
  webpush.setVapidDetails('mailto:' + BOITE, k.publicKey, k.privateKey);
  const { blobs } = await s.list({ prefix: 'push/' });
  let envoyes = 0;
  await Promise.all(blobs.map(async ({ key }) => {
    const sub = await s.get(key, { type: 'json' });
    if (!sub) return;
    try { await webpush.sendNotification(sub, JSON.stringify(n), { TTL: 86400, urgency: 'high', timeout: 8000 }); envoyes++; }
    catch (e) { if (e.statusCode === 404 || e.statusCode === 410) await s.delete(key); else console.error('push', e.statusCode || e.message); }
  }));
  return { envoyes, appareils: blobs.length };
}
const lienInterne = (u) => (/^\/erp\/(#[a-z0-9=&/-]*)?$/i.test(String(u || '')) ? String(u) : '/erp/');

const traiter = async (req) => {
  const chemin = new URL(req.url).pathname.replace(/^\/api\/erp\//, '');
  if (req.method !== 'POST') return refus('Méthode non autorisée.', 405);

  if (chemin === 'notifier') {
    const corps = await req.text(), le = req.headers.get('x-notif-le') || '';
    if (Math.abs(Date.now() - Number(le)) > 5 * 60000 || !signe('notif.' + le + '.' + corps, req.headers.get('x-notif-sig'))) return refus('Signature invalide.', 401);
    const d = JSON.parse(corps), n = { titre: String(d.titre || 'Tarrelo'), texte: String(d.texte || ''), url: lienInterne(d.url), q: Date.now() };
    const r = await pousser(n);
    await store().setJSON('alertes/' + n.q + '-' + crypto.randomBytes(3).toString('hex'), { ...n, envoyes: r.envoyes });
    return json({ ok: true, ...r });
  }

  if (!session(req)) return refus('Session expirée.', 401);
  let b = {};
  try { b = JSON.parse((await req.text()) || '{}'); } catch (e) { return refus('Demande illisible.'); }

  if (chemin === 'push/cle') return json({ ok: true, cle: (await vapid()).publicKey });
  if (chemin === 'push/abonner') {
    const s = b.abonnement || {};
    let hote = ''; try { const u = new URL(s.endpoint); hote = u.protocol === 'https:' ? u.hostname : ''; } catch (e) {}
    if (!HOTES.test(hote) || !s.keys || !s.keys.p256dh || !s.keys.auth) return refus('Abonnement invalide.');
    await store().setJSON('push/' + crypto.createHash('sha256').update(s.endpoint).digest('hex').slice(0, 32), { endpoint: s.endpoint, keys: s.keys });
    return json({ ok: true });
  }
  if (chemin === 'push/desabonner') { await store().delete('push/' + crypto.createHash('sha256').update(String(b.endpoint || '')).digest('hex').slice(0, 32)); return json({ ok: true }); }
  if (chemin === 'push/test') return json({ ok: true, ...(await pousser({ titre: 'Notifications activées', texte: 'Tes alertes importantes arriveront ici, en plus des SMS.', url: '/erp/', q: Date.now() })) });
  if (chemin === 'alertes') {
    const s = store(), { blobs } = await s.list({ prefix: 'alertes/' });
    const cles = blobs.map((x) => x.key).sort().reverse();
    await Promise.all(cles.slice(60).map((k) => s.delete(k)));
    return json({ ok: true, alertes: (await Promise.all(cles.slice(0, 30).map((k) => s.get(k, { type: 'json' })))).filter(Boolean) });
  }

  if (chemin.startsWith('mail/')) {
    const quoi = chemin.slice(5);
    // Diagnostic : les serveurs IONOS répondent-ils ? (sans identifiant)
    if (quoi === 'etat') {
      const joindre = ({ host, port }) => new Promise((k) => { const t = tls.connect({ host, port, servername: host, timeout: 6000 }, () => {}); const fin = (x) => { t.destroy(); k(x); }; t.once('data', (d) => fin(d.toString().slice(0, 40).trim())); t.once('error', (e) => fin('erreur ' + e.code)); t.once('timeout', () => fin('délai dépassé')); });
      return json({ ok: true, imap: await joindre(IMAP), smtp: await joindre(SMTP) });
    }
    try {
      if (quoi === 'connecter') {
        const p = String(b.motdepasse || '');
        if (!p) return refus('Saisis le mot de passe de la boîte.');
        await avecImap(p, async () => {});
        return json({ ok: true, boite: await chiffrer(p) });
      }
      const pass = await dechiffrer(req.headers.get('x-erp-boite'));
      if (!pass) return refus('Boîte à reconnecter.', 403);
      if (quoi === 'envoyer') return await envoyer(pass, b);
      if (!Object.hasOwn(MAIL, quoi)) return refus('Inconnu.', 404);
      const r = await avecImap(pass, (c) => MAIL[quoi](c, b));
      return r instanceof Response ? r : json({ ok: true, ...r });
    } catch (e) { return erreurMail(e); }
  }
  return refus('Inconnu.', 404);
};

// L'ERP web est une page n8n isolée : le navigateur annonce l'origine « null ». Sans cookie, l'accès repose uniquement sur la session signée en en-tête.
export default async (req) => {
  const integre = req.headers.get('origin') === 'null';
  const r = req.method === 'OPTIONS' ? new Response(null, { status: 204 }) : await traiter(req);
  if (integre) Object.entries({ 'access-control-allow-origin': 'null', 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type, x-erp-session, x-erp-boite', 'access-control-max-age': '86400', vary: 'Origin' }).forEach(([k, v]) => r.headers.set(k, v));
  return r;
};

export const config = { path: '/api/erp/*' };
