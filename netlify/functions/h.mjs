// Mesure d'audience sans cookie : un compteur par jour dans Netlify Blobs.
// Aucune adresse IP n'est conservée : chaque visiteur est identifié par une empreinte anonyme qui change chaque jour.
import { getStore } from '@netlify/blobs';

const BOT = /bot|crawl|spider|slurp|lighthouse|headless|preview|monitor|curl|wget|python|axios|facebookexternalhit/i;
const EVENTS = ['cta_essai', 'cta_demo', 'demo_envoyee', 'tel', 'espace_client', 'paiement', 'calculateur', 'test_accueil', 'newsletter'];
const MAX_PARCOURS = 400;

async function hash(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].slice(0, 8).map((x) => x.toString(16).padStart(2, '0')).join('');
}
const inc = (o, k, n = 1) => { if (!k) return; o[k] = (o[k] || 0) + n; };
const os = (ua) => /iphone|ipad|ipod/i.test(ua) ? 'iOS' : /android/i.test(ua) ? 'Android' : /windows/i.test(ua) ? 'Windows' : /mac os x|macintosh/i.test(ua) ? 'macOS' : /cros/i.test(ua) ? 'ChromeOS' : /linux/i.test(ua) ? 'Linux' : 'Autre';
const nav = (ua) => /edg\//i.test(ua) ? 'Edge' : /opr\/|opera/i.test(ua) ? 'Opera' : /samsungbrowser/i.test(ua) ? 'Samsung Internet' : /firefox|fxios/i.test(ua) ? 'Firefox' : /chrome|crios/i.test(ua) ? 'Chrome' : /safari/i.test(ua) ? 'Safari' : 'Autre';

export default async (req, context) => {
  if (req.method !== 'POST') return new Response(null, { status: 405 });
  const ua = req.headers.get('user-agent') || '';
  if (!ua || BOT.test(ua)) return new Response(null, { status: 204 });
  let b = {};
  try { b = JSON.parse((await req.text()) || '{}'); } catch (e) { return new Response(null, { status: 204 }); }
  const now = new Date(Date.now() + 3600e3); // heure de Paris (approx. UTC+1)
  const day = now.toISOString().slice(0, 10);
  const hm = now.toISOString().slice(11, 16);
  const store = getStore({ name: 'stats', consistency: 'strong' });
  const key = 'd/' + day;
  try { const vieux = new Date(now.getTime() - 25 * 30.5 * 864e5).toISOString().slice(0, 10); await store.delete('d/' + vieux); } catch (e) {} // conservation 25 mois maximum
  const s = (await store.get(key, { type: 'json' })) || { v: 0, u: [], p: {}, r: {}, dev: {}, src: {}, c: {}, e: {}, h: {}, ep: {} };
  ['vi', 'rg', 'os', 'nav', 'ent', 'j'].forEach((k) => { if (!s[k]) s[k] = {}; });
  const g = context.geo || {};
  const id = await hash((context.ip || '') + ua + day + 'trl');
  const page = String(b.p || '/').slice(0, 80);
  if (b.t === 'e') {
    const n = String(b.n || '');
    if (!EVENTS.includes(n)) return new Response(null, { status: 204 });
    inc(s.e, n);
    inc(s.ep, n + ' ' + page);
    if (s.j[id] && s.j[id].p.length < 60) s.j[id].p.push([hm, '★ ' + n, page]);
  } else {
    s.v++;
    const nouveau = !s.u.includes(id);
    if (nouveau) s.u.push(id);
    inc(s.p, page);
    let ref = '';
    try { const r = new URL(b.r); if (!/tarrelo\.com$/.test(r.hostname)) ref = r.hostname.replace(/^www\./, ''); } catch (e) {}
    const dev = Number(b.w) < 768 ? 'mobile' : Number(b.w) < 1100 ? 'tablette' : 'ordinateur';
    const pays = (g.country && g.country.code) || '?';
    const ville = String(g.city || '').slice(0, 60);
    const region = String((g.subdivision && g.subdivision.name) || '').slice(0, 60);
    inc(s.c, pays);
    inc(s.h, String(now.getUTCHours()));
    if (nouveau) {
      inc(s.r, ref || '(direct)');
      inc(s.dev, dev);
      if (b.s) inc(s.src, String(b.s).slice(0, 40));
      inc(s.vi, ville ? ville + (pays !== 'FR' ? ' (' + pays + ')' : '') : '(inconnue)');
      inc(s.rg, region || '(inconnue)');
      inc(s.os, os(ua));
      inc(s.nav, nav(ua));
      inc(s.ent, page);
    }
    if (!s.j[id] && Object.keys(s.j).length < MAX_PARCOURS) s.j[id] = { t: hm, ville, region, pays, ref: ref || '(direct)', src: b.s ? String(b.s).slice(0, 40) : '', dev, os: os(ua), nav: nav(ua), p: [] };
    if (s.j[id] && s.j[id].p.length < 60) s.j[id].p.push([hm, page]);
  }
  await store.setJSON(key, s);
  return new Response(null, { status: 204 });
};

export const config = { path: '/api/h' };
