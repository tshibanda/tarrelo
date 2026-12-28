/* ERP Tarrelo, version mobile. Données : /api/erpm/* (n8n). Mails et notifications : /api/erp/* (Netlify). */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s), app = $('#app');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Intégrée dans l'ERP web (page n8n isolée : ni stockage ni session du navigateur) : la page fournit session, boîte et adresse ; tout reste en mémoire
  const INT = window.ERP_INTEGRE || null, BASE = INT ? INT.base : '', mem = INT ? { session: INT.session, boite: INT.boite || null } : null;
  if (INT) document.documentElement.classList.add('int');
  const lire = (k) => { if (mem) return mem[k] === undefined ? null : mem[k]; try { return JSON.parse(localStorage.getItem('erp.' + k)); } catch (e) { return null; } };
  const ecrire = (k, v) => { if (mem) { mem[k] = v; return; } try { if (v == null) localStorage.removeItem('erp.' + k); else localStorage.setItem('erp.' + k, JSON.stringify(v)); } catch (e) {} };
  let D = lire('donnees'), charge = false, alertes = lire('alertes') || [], erreurMaj = '';

  // ---- Formats ----
  const Z = 'Europe/Paris';
  const jourDe = (q) => new Date(q).toLocaleDateString('en-CA', { timeZone: Z });
  const heure = (q) => new Date(q).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: Z });
  const quand = (q) => { if (!q) return ''; const j = jourDe(q); if (j === jourDe(Date.now())) return heure(q); if (j === jourDe(Date.now() - 864e5)) return 'hier ' + heure(q); return new Date(q).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', timeZone: Z }) + (Date.now() - q < 6048e5 ? ' ' + heure(q) : ''); };
  const date = (q) => (q ? new Date(q).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: Z }) : '');
  const euro = (c) => (c / 100).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: c % 100 ? 2 : 0 });
  const tel = (n) => (/^0\d{9}$/.test(n) ? n.replace(/(..)(?=.)/g, '$1\u00a0') : n || 'Numéro masqué');
  const NOUS = ['0978466369', '0159135995', '0973922569'], nomNico = (a) => a.x || (NOUS.includes(a.n) ? 'Appel passé par Nicolas' : tel(a.n));
  const duree = (s) => (s < 60 ? s + ' s' : Math.floor(s / 60) + ' min ' + String(s % 60).padStart(2, '0'));
  const plat = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const pl = (n, mot) => n + ' ' + mot + (n > 1 ? 's' : '');

  const I = {
    accueil: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>', tel: '<path d="M21 16.5v3a2 2 0 0 1-2.2 2A18.5 18.5 0 0 1 2.5 5.2 2 2 0 0 1 4.500 3h3a1.500 1.500 0 0 1 1.500 1.200l.7 3a1.500 1.500 0 0 1-.4 1.400L7.900 10a15 15 0 0 0 6.100 6.100l1.400-1.400a1.500 1.500 0 0 1 1.400-.4l3 .7a1.500 1.500 0 0 1 1.200 1.500z"/>',
    appels: '<path d="M4 6h11M4 12h7M4 18h7"/><path d="M15 14.500l2.500 2.500 4-5"/>', touches: '<g fill="currentColor" stroke="none"><circle cx="5" cy="5" r="2"/><circle cx="12" cy="5" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="12" cy="19" r="2"/><circle cx="19" cy="19" r="2"/></g>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', plus: '<path d="M4 7h16M4 12h16M4 17h16"/>', cloche: '<path d="M6 9a6 6 0 0 1 12 0c0 6 2.500 7 2.500 7h-17S6 15 6 9M10 20a2 2 0 0 0 4 0"/>', maj: '<path d="M20 11a8 8 0 1 0-2 6.300M20 5v6h-6"/>',
    croix: '<path d="M6 6l12 12M18 6L6 18"/>', retour: '<path d="M15 5l-7 7 7 7"/>', efface: '<path d="M9 5h11a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H9l-6-7zM12 9.500l5 5M17 9.500l-5 5"/>', ecrire: '<path d="M4 20l1-4L16 5l3 3L8 19zM13.500 7.500l3 3"/>', corbeille: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    repondre: '<path d="M10 6l-6 6 6 6M4 12h10a6 6 0 0 1 6 6"/>', points: '<g fill="currentColor" stroke="none"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></g>', trombone: '<path d="M20 11l-8.500 8.500a5 5 0 0 1-7-7L13 4a3.300 3.300 0 0 1 4.700 4.700L9.200 17a1.600 1.600 0 0 1-2.300-2.300L14.500 7"/>', etoile: '<path d="M12 3l2.700 5.700 6.300.8-4.600 4.300 1.200 6.200-5.600-3.100L6.400 20l1.200-6.200L3 9.500l6.300-.8z"/>', envoyer: '<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>', chev: '<path d="M9 5l7 7-7 7"/>'
  };
  const ic = (n) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + I[n] + '</svg>';
  const vide = (t) => '<p class="vide">' + t + '</p>';
  const pastille = (t, c) => '<span class="pas ' + (c || '') + '">' + esc(t) + '</span>';

  // ---- Grand écran : la messagerie prend la forme de l'ERP web (menu, liste, lecture). Les autres rubriques y renvoient vers l'ERP web. ----
  const large = matchMedia(INT ? '(min-width:820px)' : '(min-width:1000px)'), web = () => large.matches && route()[0] === 'mails' && !!lire('session');
  const ERPWEB = 'https://tarrelo.app.n8n.cloud/webhook/tarrelo/erp';
  const MENU = [['tdb', '◧', 'Tableau de bord'], ['agenda', '◷', 'Agenda'], ['', '✉', 'Mails'], ['appels', '☏', 'Appels'], ['appeler', '☎', 'À appeler'], ['journal', '⇅', 'Journal d’appels'], ['demos', '▶', 'Démos'], ['clients', '◎', 'Clients'], ['docs', '▤', 'Factures'], ['prospects', '☰', 'Prospects'], ['stats', '◔', 'Statistiques du site'], ['lien', '➜', 'Lien de paiement']];
  const menuWeb = (n) => '<aside class="menu"><img src="/assets/tarrelo-logo-blanc.png" alt="Tarrelo"><nav aria-label="Menu de l’ERP">' + MENU.map((x) => '<a href="' + (x[0] ? ERPWEB + '#' + x[0] : '#mails" class="on" aria-current="page') + '"><i aria-hidden="true">' + x[1] + '</i>' + x[2] + (!x[0] && n ? '<em>' + n + '</em>' : '') + '</a>').join('') + '</nav></aside>';

  let minuteur;
  function dire(t) { const o = $('.toast'); if (o) o.remove(); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.append(d); clearTimeout(minuteur); minuteur = setTimeout(() => d.remove(), 4000); }

  // ---- Réseau ----
  async function api(url, corps, opt) {
    const h = { 'content-type': 'application/json', 'x-erp-session': lire('session') || '' };
    if (lire('boite')) h['x-erp-boite'] = lire('boite');
    let r;
    try { r = await fetch(BASE + url, { method: 'POST', headers: h, body: JSON.stringify(corps || {}), cache: 'no-store' }); } catch (e) { throw Object.assign(new Error('Pas de connexion internet.'), { reseau: true }); }
    if (r.status === 401) { deconnecter('Ta session a expiré, reconnecte-toi.'); throw new Error('Session expirée.'); }
    if (opt && opt.brut && r.ok) return r;
    let j; try { j = await r.json(); } catch (e) { throw Object.assign(new Error('Le serveur ne répond pas correctement. Réessaie dans un instant.'), { flou: true }); }
    if (!j.ok) throw Object.assign(new Error(j.error || 'Échec.'), { statut: r.status });
    return j;
  }
  async function actualiser() {
    if (charge || !lire('session') || web() || INT) return;
    charge = true; etatMaj();
    try { const j = await api('/api/erpm/donnees'); D = j; ecrire('donnees', j); erreurMaj = ''; api('/api/erp/alertes').then((a) => { alertes = a.alertes; ecrire('alertes', alertes); etatMaj(); if (route()[0] === 'notifications') rendre(); }).catch(() => {}); }
    catch (e) { erreurMaj = e.message; }
    charge = false;
    if (lire('session')) { if (!saisieEnCours()) rendre(); else etatMaj(); }
  }
  const saisieEnCours = () => { const a = document.activeElement; return !!a && /INPUT|TEXTAREA|SELECT/.test(a.tagName); };
  function etatMaj() { const b = $('[data-a=maj]'); if (b) b.classList.toggle('tourne', charge); const c = $('.cl-pt'); if (c) c.hidden = !(alertes[0] && alertes[0].q > (lire('vu') || 0)); }

  // ---- Connexion ----
  function deconnecter(m) {
    ['session', 'boite', 'donnees', 'alertes', 'vu', 'brouillon', 'push'].forEach((k) => ecrire(k, null)); D = null; alertes = []; M.l = []; M.dossiers = null; M.fait = false;
    document.querySelectorAll('.voile,.appel,.plein').forEach((x) => x.remove()); connexion(m);
  }
  function connexion(m) {
    if (INT) { app.innerHTML = '<p class="vide">Ta session a expiré. Recharge la page de l’ERP pour retrouver tes mails.</p>'; return; }
    app.innerHTML = '<div class="conn"><div><img src="/assets/tarrelo-logo-blanc.png" alt="Tarrelo"><h1>Ton ERP</h1><p>Utilise tes identifiants ERP habituels.</p><form><label for="u">Identifiant</label><input id="u" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" required><label for="m">Mot de passe</label><input id="m" type="password" autocomplete="current-password" required><button class="b">Se connecter</button><p class="err" role="alert">' + esc(m || '') + '</p></form></div></div>';
    $('form').addEventListener('submit', async (e) => {
      e.preventDefault(); const b = $('.b'), er = $('.err'); b.disabled = true; er.textContent = '';
      try {
        const id = btoa(String.fromCharCode(...new TextEncoder().encode($('#u').value.trim() + ':' + $('#m').value)));
        const r = await fetch('/api/erpm/connexion', { method: 'POST', headers: { authorization: 'Basic ' + id, 'content-type': 'application/json' }, body: '{}', credentials: 'omit' });
        if (r.status === 401 || r.status === 403) throw new Error('Identifiant ou mot de passe incorrect.');
        const j = await r.json(); if (!j.session) throw new Error();
        ecrire('session', j.session); rendre(); actualiser();
      } catch (x) { er.textContent = x.message && !/fetch|JSON|token/i.test(x.message) ? x.message : 'Connexion impossible. Vérifie ta connexion internet et réessaie.'; b.disabled = false; }
    });
  }

  // ---- Structure ----
  const route = () => (INT ? 'mails' : location.hash.slice(1) || 'accueil').split('/');
  const NAV = [['accueil', 'Accueil', 'accueil'], ['appels', 'Appels', 'appels'], ['clavier', '', 'touches'], ['mails', 'Mails', 'mail'], ['plus', 'Plus', 'plus']];
  const TITRES = { accueil: 'Bonjour Elie', appels: 'Appels', clavier: 'Clavier', mails: 'Mails', plus: 'Plus', clients: 'Clients', factures: 'Factures', agenda: 'Agenda', demos: 'Démos', site: 'Visites du site', lien: 'Lien de paiement', notifications: 'Notifications' };
  function rendre() {
    if (!lire('session')) return connexion();
    const m = (location.hash.match(/^#fiche=(\d+)$/) || [])[1];
    if (m) { history.replaceState(null, '', '#appels'); setTimeout(() => (D ? fiche(Number(m)) : (attendue = Number(m))), 0); }
    const [p, s] = route(), ok = TITRES[p] ? p : 'accueil', sous = !NAV.some((n) => n[0] === ok), y = window.scrollY;
    const nlus = M.dossiers ? (M.dossiers.find((d) => d.r === 'inbox') || {}).u : 0;
    document.body.classList.toggle('web', web());
    app.innerHTML = (web() ? (INT ? '' : menuWeb(nlus)) + '<p class="rien">Choisis un message pour le lire ici.</p>' : '') + '<header class="tete">' + (sous ? '<a class="ib" href="#plus" style="color:inherit;margin-left:-12px" aria-label="Retour">' + ic('retour') + '</a>' : '') + '<h1>' + TITRES[ok] + '</h1>'
      + (ok === 'mails' && lire('boite') ? '<button class="ib" data-a="nouveau" aria-label="Écrire un e-mail">' + ic('ecrire') + '</button>' : '')
      + '<a class="ib clo" href="#notifications" style="color:inherit" aria-label="Notifications">' + ic('cloche') + '<span class="pt cl-pt" hidden></span></a><button class="ib" data-a="maj" aria-label="Actualiser" style="margin-right:-10px">' + ic('maj') + '</button></header><main id="c"></main>'
      + (web() || INT ? '' : '<nav class="barre" aria-label="Navigation">' + NAV.map((n) => '<a href="#' + n[0] + '" class="' + (n[0] === 'clavier' ? 'cl ' : '') + (n[0] === ok || (n[0] === 'plus' && sous) ? 'on' : '') + '"' + (n[1] ? '' : ' aria-label="Composer un numéro"') + '>' + ic(n[2]) + n[1] + (n[0] === 'mails' && nlus ? '<em>' + (nlus > 99 ? '99+' : nlus) + '</em>' : '') + '</a>').join('') + '</nav>');
    const c = $('#c');
    if (!D && !['clavier', 'mails', 'plus', 'lien', 'notifications'].includes(ok)) c.innerHTML = erreurMaj ? '<div class="info"><p class="err">' + esc(erreurMaj) + '</p><button class="b" data-a="maj">Réessayer</button></div>' : vide('Chargement de tes données…');
    else VUES[ok](c, s);
    if (D && attendue) { const x = attendue; attendue = 0; fiche(x); }
    if (INT) parent.postMessage({ nonlus: lire('boite') ? nlus || 0 : 0 }, '*');
    if (rendre.p === p + s) window.scrollTo(0, y); else window.scrollTo(0, 0);
    rendre.p = p + s; etatMaj();
  }
  let attendue = 0;
  const P = (id) => D && D.prospects.find((x) => x.id === id);
  const parNumero = (n) => D && n && D.prospects.find((x) => x.t === n);
  const BLOQUE = ['refus', 'desinscrit'];

  const ligneAppel = (a) => { const p = P(a.id); return p ? '<div class="li"><button data-fiche="' + p.id + '" style="flex:1;min-width:0;text-align:left;font:inherit"><h3>' + esc(p.e) + '</h3><p class="motif un">' + esc(a.motif) + '</p><p class="doux un">' + esc([p.m, p.v].filter(Boolean).join(' · ')) + '</p></button><button class="tel" data-appel="' + p.id + '" aria-label="Appeler ' + esc(p.e) + '">' + ic('tel') + '</button></div>' : ''; };

  const VUES = {
    accueil(c) {
      const t = D.tdb, j = jourDe(Date.now()), rdv = D.agenda.filter((e) => jourDe(e.q) === j);
      c.innerHTML = (erreurMaj ? '<div class="info"><p class="err">' + esc(erreurMaj) + ' Données de ' + quand(D.maj) + '.</p></div>' : '') + (D.indispo.length ? '<div class="info"><p class="doux">Source momentanément indisponible : ' + esc(D.indispo.join(', ')) + '. Les chiffres liés peuvent être incomplets.</p></div>' : '')
        + invitePush()
        + '<div class="kp"><div><p class="kv">' + D.appeler.length + '</p><p class="doux">à appeler</p></div><div><p class="kv">' + euro(t.mrr) + '</p><p class="doux">par mois, ' + pl(t.essais, 'essai') + '</p></div><div><p class="kv">' + t.ent7 + ' / ' + t.sor7 + '</p><p class="doux">appels reçus / passés, 7 j</p></div><div><p class="kv">' + t.u7 + (t.tendance === null ? '' : ' <span style="font-size:14px;color:var(--' + (t.tendance < 0 ? 'al' : 'ok') + ')">' + (t.tendance > 0 ? '+' : '') + t.tendance + ' %</span>') + '</p><p class="doux">visiteurs du site, 7 j</p></div></div>'
        + '<h2>À appeler en premier</h2>' + (D.appeler.length ? '<div class="liste">' + D.appeler.slice(0, 4).map(ligneAppel).join('') + (D.appeler.length > 4 ? '<a class="li" href="#appels" style="min-height:50px"><div class="motif">Voir les ' + D.appeler.length + '</div>' + ic('chev') + '</a>' : '') + '</div>' : '<div class="liste">' + vide('Aucun prospect chaud pour le moment.') + '</div>')
        + (rdv.length ? '<h2>Aujourd’hui</h2><div class="liste">' + rdv.map(ligneRdv).join('') + '</div>' : '')
        + '<p class="doux" style="text-align:center;margin-top:20px">Mis à jour : ' + quand(D.maj) + '</p>';
    },
    appels(c, s) {
      s = ['prospects', 'journal'].includes(s) ? s : 'liste';
      c.innerHTML = '<div class="seg">' + [['liste', 'À appeler'], ['prospects', 'Prospects'], ['journal', 'Journal']].map((x) => '<a href="#appels/' + x[0] + '" class="' + (x[0] === s ? 'on' : '') + '">' + x[1] + '</a>').join('') + '</div><div id="s"></div>';
      const z = $('#s');
      if (s === 'liste') z.innerHTML = (D.appeler.length ? '<div class="liste">' + D.appeler.map(ligneAppel).join('') + '</div>' : '<div class="liste">' + vide('Aucun prospect chaud pour le moment.') + '</div>') + (D.manques.length ? '<h2>Annoncent 24h/24, n’ont pas décroché</h2><div class="liste">' + D.manques.map(ligneAppel).join('') + '</div>' : '');
      if (s === 'prospects') {
        z.innerHTML = '<input class="rech" type="search" placeholder="Nom, métier, ville, numéro" aria-label="Rechercher un prospect" value="' + esc(VUES.q || '') + '"><div id="r"></div>';
        const f = () => { const q = plat(VUES.q), mots = q.split(' ').filter(Boolean), ch = q.replace(/\D/g, ''), l = D.prospects.filter((p) => !q || (ch.length > 3 && p.t.includes(ch)) || mots.every((m) => plat([p.e, p.m, p.v, p.ml].join(' ')).includes(m))); $('#r').innerHTML = '<p class="doux" style="margin-bottom:8px">' + pl(l.length, 'prospect') + '</p>' + (l.length ? '<div class="liste">' + l.slice(0, 60).map((p) => '<button class="li" data-fiche="' + p.id + '"><div><h3>' + esc(p.e) + '</h3><p class="doux un">' + esc([p.m, p.v].filter(Boolean).join(' · ')) + '</p></div>' + (statut(p) || '') + '</button>').join('') + '</div>' : vide('Aucun résultat.')) + (l.length > 60 ? '<p class="vide">Précise ta recherche pour voir les autres.</p>' : ''); };
        $('.rech').addEventListener('input', (e) => { VUES.q = e.target.value; f(); }); f();
      }
      if (s === 'journal') {
        const n = VUES.n || '';
        z.innerHTML = '<div class="puces">' + [['', 'Tous'], ['e', 'Reçus'], ['s', 'Passés'], ['n', 'Résumés de Nicolas']].map((x) => '<button data-jf="' + x[0] + '" class="' + (x[0] === n ? 'on' : '') + '">' + x[1] + '</button>').join('') + '</div>'
          + (n === 'n' ? (D.nicolas.length ? '<div class="liste">' + D.nicolas.map((a, i) => '<button class="li" data-nico="' + i + '"><div><h3>' + esc(nomNico(a)) + '</h3><p class="doux un">' + esc(a.r) + '</p></div><span class="q">' + quand(a.q) + '</span></button>').join('') + '</div>' : vide('Aucun appel.'))
            : (() => { const l = D.journal.filter((a) => !n || (n === 'e') === a.e); return l.length ? '<div class="liste">' + l.map((a) => { const x = { 'no-answer': 'sans réponse', busy: 'occupé', failed: 'échec', canceled: 'annulé' }[a.s]; return '<button class="li" ' + (a.id ? 'data-fiche="' + a.id + '"' : 'data-num="' + esc(a.n) + '"') + '><div><h3>' + esc(a.x || tel(a.n)) + '</h3><p class="doux un">' + (a.e ? 'Reçu' : 'Passé') + ', ' + esc(x || duree(a.d)) + (a.l ? ' · ligne ' + esc(a.l) : '') + '</p></div><span class="q">' + quand(a.q) + '</span></button>'; }).join('') + '</div>' : vide('Aucun appel.'); })());
      }
    },
    clavier(c) {
      c.innerHTML = '<input class="nume" type="tel" inputmode="none" aria-label="Numéro à appeler" placeholder="Numéro" autocomplete="off" value="' + esc(VUES.c || '') + '"><p class="qui"></p><div class="tch">' + '123456789+0'.split('').map((k) => '<button data-t="' + k + '">' + k + '</button>').join('') + '<button class="nu" data-t="x" aria-label="Effacer">' + ic('efface') + '</button></div><div class="app"><button class="b" data-a="composer">' + ic('tel') + 'Appeler</button><p class="doux" style="text-align:center;margin-top:12px">Ton correspondant verra le 09\u00a078\u00a046\u00a063\u00a069.</p></div>';
      const n = $('.nume'), f = () => { const v = n.value.replace(/[^\d+]/g, '').replace(/^(\+33|0033)/, '0'); n.value = /^0\d*$/.test(v) ? v.slice(0, 10).replace(/(..)(?=.)/g, '$1 ') : v; VUES.c = n.value; const p = v.length > 9 && parNumero(v); $('.qui').textContent = p ? p.e : ''; };
      n.addEventListener('input', f); f(); VUES.touche = (k) => { n.value = k === 'x' ? n.value.trim().slice(0, -1) : n.value + k; f(); };
    },
    mails(c) { vueMails(c); },
    plus(c) {
      const l = [['clients', 'Clients', D ? pl(D.tdb.payants, 'payant') + ', ' + pl(D.tdb.essais, 'essai') : ''], ['lien', 'Envoyer un lien de paiement', ''], ['agenda', 'Agenda', D && D.agenda.length ? D.agenda.length + ' rendez-vous' : ''], ['factures', 'Factures', ''], ['demos', 'Démos', D && D.demos.length ? String(D.demos.length) : ''], ['site', 'Visites du site', ''], ['notifications', 'Notifications', '']];
      c.innerHTML = '<div class="liste">' + l.map((x) => '<a class="li" href="#' + x[0] + '"><div><h3>' + x[1] + '</h3>' + (x[2] ? '<p class="doux">' + esc(x[2]) + '</p>' : '') + '</div>' + ic('chev') + '</a>').join('') + '</div><div class="pile"><a class="b s" href="https://tarrelo.app.n8n.cloud/webhook/tarrelo/erp" target="_blank" rel="noopener">Ouvrir l’ERP complet</a><button class="b s" data-a="sortir">Se déconnecter</button></div>';
    },
    clients(c) {
      const S = { active: ['Actif', 'ok'], trialing: ['Essai', 'ok'], past_due: ['Impayé', 'al'], unpaid: ['Impayé', 'al'], canceled: ['Résilié', ''], incomplete: ['Incomplet', ''], incomplete_expired: ['Expiré', ''] };
      const ordre = (x) => (['past_due', 'unpaid', 'active', 'trialing'].indexOf(x.s) + 9) % 9;
      c.innerHTML = D.clients.length ? '<div class="liste">' + D.clients.map((x, i) => [x, i]).sort((a, b) => ordre(a[0]) - ordre(b[0])).map(([x, i]) => { const s = S[x.s] || [x.s, '']; return '<button class="li" data-client="' + i + '"><div><h3>' + esc(x.nom) + '</h3><p class="doux un">' + esc(x.s === 'trialing' ? 'Essai jusqu’au ' + date(x.essai) : euro(x.p) + ' par mois') + '</p></div>' + pastille(x.fin ? 'Fin prévue' : s[0], x.fin ? 'al' : s[1]) + '</button>'; }).join('') + '</div>' : vide('Aucun client pour le moment.');
    },
    factures(c) {
      const S = { paid: ['Payée', 'ok'], open: ['À payer', 'al'], draft: ['Brouillon', ''], void: ['Annulée', ''], uncollectible: ['Perdue', 'al'] };
      c.innerHTML = D.factures.length ? '<div class="liste">' + D.factures.map((f) => { const s = S[f.s] || [f.s, ''], u = /^https:\/\//.test(f.pdf || f.url) ? f.pdf || f.url : ''; return '<a class="li"' + (u ? ' target="_blank" rel="noopener" href="' + esc(u) + '"' : '') + '><div><h3>' + esc(f.nom) + '</h3><p class="doux">' + date(f.le) + ' · ' + euro(f.p) + '</p></div>' + pastille(s[0], s[1]) + '</a>'; }).join('') + '</div>' : vide('Aucune facture pour le moment.');
    },
    agenda(c) { c.innerHTML = D.agenda.length ? '<div class="liste">' + D.agenda.map(ligneRdv).join('') + '</div>' : vide(D.indispo.includes('Agenda') ? 'L’agenda IONOS ne répond pas pour le moment.' : 'Aucun rendez-vous dans les 45 prochains jours.'); },
    demos(c) { c.innerHTML = D.demos.length ? '<div class="liste">' + D.demos.map((d, i) => '<button class="li" data-demo="' + i + '"><div><h3>' + esc(d.e) + '</h3><p class="doux un">' + esc([d.m, d.v].filter(Boolean).join(' · ')) + '</p></div>' + pastille(d.s === 'used' ? 'Testée' : 'En attente', d.s === 'used' ? 'ok' : '') + '</button>').join('') + '</div>' : vide('Aucune démo demandée sur le site.'); },
    site(c) {
      const A = { cta_essai: 'Clic essai', cta_demo: 'Clic démo', demo_envoyee: 'Démo demandée', paiement: 'Clic paiement', tel: 'Clic téléphone', espace_client: 'Espace client', calculateur: 'Calculateur', test_accueil: 'Test d’accueil', newsletter: 'Newsletter', page_perso: 'A ouvert sa page', audio: 'A écouté son assistant' };
      const j = D.site.jours, m = Math.max(1, ...j.map((x) => x.u)), bloc = (t, l, f) => (l.length ? '<h2>' + t + '</h2><div class="liste">' + l.slice(0, 5).map((x) => '<div class="li" style="min-height:48px"><div class="un">' + esc(f ? f(x[0]) : x[0]) + '</div><strong>' + x[1] + '</strong></div>').join('') + '</div>' : '');
      c.innerHTML = '<div class="info"><p class="kv">' + j.reduce((s, x) => s + x.u, 0) + '</p><p class="doux" style="margin-bottom:14px">visiteurs en 30 jours</p><div class="graph" role="img" aria-label="Visiteurs par jour">' + j.map((x) => '<i style="height:' + Math.round((x.u / m) * 100) + '%"></i>').join('') + '</div></div>'
        + (D.visites.length ? '<h2>Prospects venus sur le site</h2><div class="liste">' + D.visites.slice(0, 15).map((v) => '<button class="li" data-fiche="' + v.id + '"><div><h3>' + esc(v.x) + '</h3><p class="doux un">' + esc(A[v.a] || 'Page ' + v.p) + '</p></div><span class="q">' + quand(v.q) + '</span></button>').join('') + '</div>' : '')
        + bloc('Actions', D.site.actions, (k) => A[k] || k) + bloc('Pages les plus vues', D.site.pages) + bloc('Provenance', D.site.refs, (k) => (k === '(direct)' ? 'Accès direct' : k));
    },
    lien(c) {
      const p = VUES.lien || {}; VUES.lien = null;
      c.innerHTML = '<form class="info"><p class="doux">Le client reçoit un e-mail et, si tu mets un mobile, un SMS.</p><label for="l1">Nom ou entreprise</label><input id="l1" value="' + esc(p.nom || '') + '"><label for="l2">E-mail</label><input id="l2" type="email" required value="' + esc(p.ml || '') + '"><label for="l3">Mobile (facultatif)</label><input id="l3" type="tel" placeholder="06 12 34 56 78" value="' + esc(/^0[67]/.test(p.t || '') ? tel(p.t) : '') + '"><label for="l4">Formule</label><select id="l4"><option value="standard">Standard, 69 € par mois</option><option value="premium">Premium, 99 € par mois</option></select><button class="b" style="margin-top:20px">Envoyer le lien</button><p class="err" role="alert"></p></form>';
      $('form').addEventListener('submit', async (e) => { e.preventDefault(); const b = $('form .b'); b.disabled = true; $('form .err').textContent = ''; try { await api('/api/erpm/action', { type: 'lien', nom: $('#l1').value, email: $('#l2').value, telephone: $('#l3').value, formule: $('#l4').value }); dire('Lien envoyé à ' + $('#l2').value); location.hash = '#plus'; } catch (x) { $('form .err').textContent = x.reseau || x.flou ? 'Envoi non confirmé. Vérifie avant de recommencer.' : x.message; b.disabled = false; } });
    },
    notifications(c) {
      c.innerHTML = reglagePush() + (alertes.length ? '<div class="liste">' + alertes.map((a) => '<a class="li" href="' + esc(a.url.replace('/erp/', '') || '#accueil') + '"><div><h3 style="white-space:normal">' + esc(a.titre) + '</h3><p class="doux">' + esc(a.texte) + '</p></div><span class="q">' + quand(a.q) + '</span></a>').join('') + '</div>' : '<div class="liste">' + vide('Aucune alerte pour le moment. Les mêmes que tes SMS s’afficheront ici : prospect chaud à appeler, numéro à acheter pour un nouveau client.') + '</div>');
      if (alertes[0]) ecrire('vu', alertes[0].q);
    }
  };
  const ligneRdv = (e) => '<div class="li"><div><h3>' + esc(e.t || 'Rendez-vous') + '</h3>' + (e.n ? '<p class="doux note">' + esc(e.n) + '</p>' : '') + '</div><span class="q">' + new Date(e.q).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', timeZone: Z }) + (e.j ? '' : '<br>' + heure(e.q)) + '</span></div>';
  const statut = (p) => (p.s === 'client' ? pastille('Client', 'ok') : BLOQUE.includes(p.s) ? pastille('Ne pas contacter', 'al') : p.r === 'a_rappeler' ? pastille('À rappeler') : /audio|demo/.test(p.i) ? pastille('Intéressé', 'ok') : '');

  // ---- Feuilles ----
  function feuille(html) {
    const o = $('.voile'); if (o) o.remove();
    const v = document.createElement('div'); v.className = 'voile'; v.innerHTML = '<div class="feuille" role="dialog" aria-modal="true" tabindex="-1"><div class="poi"><button class="ib" data-a="fermer" aria-label="Fermer">' + ic('croix') + '</button></div>' + html + '</div>';
    v.addEventListener('click', (e) => { if (e.target === v) v.remove(); }); document.body.append(v); history.pushState(null, ''); $('.feuille').focus({ preventScroll: true }); return v;
  }
  function fiche(id) {
    const p = P(id); if (!p) return dire('Fiche introuvable. Actualise tes données.');
    const a = D.appeler.concat(D.manques).find((x) => x.id === id), non = BLOQUE.includes(p.s), url = 'https://tarrelo.com/p/c' + p.id + '-' + p.k;
    const v = feuille('<h2>' + esc(p.e) + '</h2><p class="doux">' + esc([p.m, p.v, p.f ? (p.f === '0' ? 'seul' : p.f + ' salariés') : ''].filter(Boolean).join(' · ')) + '</p><p style="margin-top:8px">' + (statut(p) || '') + '</p>'
      + (a ? '<div class="dire"><p class="motif">' + esc(a.motif) + '</p>« ' + esc(a.dire) + ' »</div>' : '')
      + '<div class="pile">' + (non ? '<p class="err">Ce prospect a demandé à ne plus être contacté.</p>' : p.t ? '<button class="b" data-appel="' + p.id + '">' + ic('tel') + 'Appeler le ' + tel(p.t) + '</button>' : '<p class="doux">Pas de numéro de téléphone.</p>')
      + (non ? '' : '<div class="duo">' + (p.ml ? '<button class="b s" data-ecrire="' + esc(p.ml) + '">E-mail</button><button class="b s" data-lien="' + p.id + '">Lien paiement</button>' : '') + '<a class="b s" target="_blank" rel="noopener" href="' + url + '?interne=1">Voir sa page</a><button class="b s" data-copie="' + url + '">Copier sa page</button></div>') + '</div>'
      + (p.n ? '<h2 style="font-size:17px;margin-top:24px">Échanges</h2><p class="note">' + esc(p.n) + '</p>' : '')
      + (p.d && p.d.r ? '<h2 style="font-size:17px;margin-top:24px">Test de sa démo</h2><p class="note">' + esc(p.d.r) + '</p>' : '')
      + (!non && p.d && p.d.s === 'pre' ? '<details style="margin-top:22px"><summary class="fort" style="font-weight:700;padding:8px 0">Lui faire tester sa démo</summary><label for="dm">Mobile du prospect</label><input id="dm" type="tel" placeholder="06 12 34 56 78" value="' + (/^0[67]/.test(p.t) ? tel(p.t) : '') + '"><div class="pile"><button class="b s" data-demosms="' + p.d.id + '">Envoyer la démo par SMS</button><label class="co" style="margin:6px 0 0"><input type="checkbox" id="da">Il m’a donné son accord pour que l’assistant l’appelle</label><button class="b s" data-demoappel="' + p.d.id + '">L’assistant l’appelle maintenant</button></div></details>' : ''));
    return v;
  }

  // ---- Appel sortant : le mobile d'Elie sonne, puis Twilio appelle le correspondant avec le 09 78 46 63 69 ----
  let enAppel = false;
  async function appeler(cible, nom, direTxt) {
    if (enAppel) return; enAppel = true;
    const o = document.createElement('div'); o.className = 'appel att'; o.setAttribute('role', 'dialog');
    const pose = (t, corps, bas) => { o.innerHTML = '<div class="rond">' + ic('tel') + '</div><h2 role="status">' + t + '</h2>' + corps + '<div class="bas">' + bas + '</div>'; };
    pose('Lancement…', '<p>' + esc(nom) + '</p>', ''); document.body.append(o);
    const fermer = '<button class="b" data-a="finappel">Fermer</button>';
    try {
      await api('/api/erpm/action', Object.assign({ type: 'appeler' }, cible));
      pose('Ton mobile va sonner', '<p>' + esc(nom) + ' verra le 09\u00a078\u00a046\u00a063\u00a069.</p><ol><li>Décroche l’appel de Tarrelo.</li><li>Appuie sur <strong>1</strong> : ' + esc(nom) + ' est appelé.</li></ol><div class="dire">' + (direTxt ? '« ' + esc(direTxt) + ' »<br><br>' : '') + 'Dis juste après bonjour : « L’appel est enregistré pour mon suivi, ça vous va ? »</div>', fermer);
      VUES.c = ''; if (route()[0] === 'clavier') rendre();
    } catch (e) {
      o.classList.remove('att');
      pose('Appel non lancé', '<p>' + (e.reseau || e.flou || /confirmée/.test(e.message) ? 'Je n’ai pas eu de confirmation. Attends quelques secondes : si ton mobile ne sonne pas, réessaie.' : esc(e.message)) + '</p>', fermer);
      if (!lire('session')) o.remove();
    }
    enAppel = false;
  }

  // ---- Mails ----
  const M = { dossier: 'INBOX', dossiers: null, l: [], page: 0, reste: false, q: '', nonlus: false, fait: false, charge: false, err: '', jeton: 0 };
  const ROLE = { inbox: 'Réception', sent: 'Envoyés', drafts: 'Brouillons', trash: 'Corbeille', junk: 'Indésirables', archive: 'Archives' };
  const nomDossier = (d) => ROLE[d.r] || d.n;
  const RANG = ['inbox', 'sent', 'drafts', 'archive', 'junk', 'trash'];
  async function chargerMails(suite) {
    const jeton = ++M.jeton; M.charge = true; M.err = ''; if (!suite) { M.page = 0; } majMails();
    try {
      const r = await api('/api/erp/mail/liste', { dossier: M.dossier, page: suite ? M.page + 1 : 0, q: M.q, nonlus: M.nonlus, dossiers: !suite });
      if (jeton !== M.jeton) return;
      if (suite) { M.page++; const vus = new Set(M.l.map((x) => x.u)); M.l = M.l.concat(r.messages.filter((x) => !vus.has(x.u))); } else M.l = r.messages;
      if (r.dossiers) M.dossiers = r.dossiers.sort((a, b) => ((RANG.indexOf(a.r) + 9) % 9) - ((RANG.indexOf(b.r) + 9) % 9));
      M.reste = r.reste;
    } catch (e) { if (jeton !== M.jeton) return; M.err = e.message; if (e.statut === 403) ecrire('boite', null); }
    M.charge = false; M.fait = true;
    if (route()[0] === 'mails') { if (!lire('boite') || !saisieEnCours()) rendre(); else majMails(); }
  }
  function vueMails(c) {
    if (!lire('boite')) {
      c.innerHTML = '<form class="info"><h3>Relier contact@tarrelo.com</h3><p class="doux" style="margin-top:6px">Saisis une seule fois le mot de passe de ta boîte IONOS (celui du webmail). Il est gardé chiffré.</p><input type="text" autocomplete="username" value="contact@tarrelo.com" hidden><label for="mp">Mot de passe de la boîte</label><input id="mp" type="password" autocomplete="current-password" required><button class="b">Relier ma boîte</button><p class="err" role="alert" style="margin-top:10px">' + esc(M.err) + '</p></form>'; M.err = '';
      $('form').addEventListener('submit', async (e) => { e.preventDefault(); const b = $('form .b'); b.disabled = true; b.textContent = 'Vérification…'; try { const r = await api('/api/erp/mail/connecter', { motdepasse: $('#mp').value }); ecrire('boite', r.boite); if (INT) api('/api/erpm/action', { type: 'boite', boite: r.boite }).catch(() => dire('Boîte reliée, mais non mémorisée : il faudra ressaisir le mot de passe.')); document.activeElement.blur(); M.fait = false; rendre(); } catch (x) { $('form .err').textContent = x.message; b.disabled = false; b.textContent = 'Relier ma boîte'; } });
      return;
    }
    c.innerHTML = (web() ? '<button class="b nouv" data-a="nouveau">' + ic('ecrire') + 'Nouveau message</button>' : '') + '<input class="rech" type="search" enterkeyhint="search" placeholder="Rechercher dans ce dossier" aria-label="Rechercher un e-mail" value="' + esc(M.q) + '"><div class="puces">' + (M.dossiers || [{ p: 'INBOX', n: 'INBOX', r: 'inbox' }]).map((d) => '<button data-dossier="' + esc(d.p) + '" class="' + (d.p === M.dossier ? 'on' : '') + '">' + esc(nomDossier(d)) + (d.u && !['trash', 'junk', 'drafts', 'sent'].includes(d.r) ? ' ' + d.u : '') + '</button>').join('') + '</div><div id="lm"></div>';
    $('.rech').addEventListener('change', (e) => { M.q = e.target.value.trim(); e.target.blur(); M.l = []; chargerMails(); });
    majMails(); if (!M.fait && !M.charge) chargerMails();
  }
  function majMails() {
    const z = $('#lm'); if (!z) return;
    const ailleurs = ((M.dossiers || []).find((d) => d.p === M.dossier) || {}).r, sortant = ailleurs === 'sent' || ailleurs === 'drafts';
    z.innerHTML = (M.err ? '<div class="info"><p class="err">' + esc(M.err) + '</p><button class="b s" data-a="majmails">Réessayer</button></div>' : '')
      + (M.l.length ? '<p style="margin:0 0 10px"><button class="doux" data-a="nonlus" style="min-height:32px;text-decoration:underline">' + (M.nonlus ? 'Afficher tous les messages' : 'Non lus seulement') + '</button></p><div class="liste">' + M.l.map((m) => { const w = sortant ? m.a : m.de; return '<button class="li ml ' + (m.lu ? '' : 'nl') + (m.u === choisi ? ' sel' : '') + '" data-mail="' + m.u + '"><span class="pnl"></span><div><h3>' + esc(w.map((x) => x.n || x.a).join(', ') || '(inconnu)') + '</h3><p class="o un">' + esc(m.o || '(sans objet)') + '</p></div><span class="q">' + quand(m.q) + '<br>' + (m.et ? ic('etoile') : '') + (m.pj ? ic('trombone') : '') + (m.rep ? ic('repondre') : '') + '</span></button>'; }).join('') + '</div>' + (M.reste ? '<div class="pile"><button class="b s" data-a="suite"' + (M.charge ? ' disabled' : '') + '>' + (M.charge ? 'Chargement…' : 'Messages plus anciens') + '</button></div>' : '')
        : M.charge || !M.fait ? vide('Chargement des mails…') : M.err ? '' : vide(M.q ? 'Aucun message trouvé.' : M.nonlus ? 'Tout est lu.' : 'Ce dossier est vide.') + (M.nonlus ? '<button class="b s" data-a="nonlus">Afficher tous les messages</button>' : ''));
  }
  const plein = (cl, html) => { const o = $('.plein.' + cl); if (o) o.remove(); const d = document.createElement('div'); d.className = 'plein ' + cl; d.innerHTML = html; document.body.append(d); if (!o) history.pushState(null, ''); return d; };
  const qui = (l) => l.map((x) => (x.n ? x.n + ' <' + x.a + '>' : x.a)).join(', ');
  let ouvert = null, choisi = 0;
  async function ouvrirMail(u) {
    const dossier = M.dossier, barre = (x) => '<header class="tete"><button class="ib" data-a="fermermail" aria-label="Retour" style="margin-left:-12px">' + ic('retour') + '</button><h1></h1>' + x + '</header>';
    ouvert = null; choisi = u; document.querySelectorAll('.ml').forEach((x) => x.classList.toggle('sel', Number(x.dataset.mail) === u));
    const v = plein('lecture', barre('') + '<main>' + vide('Ouverture…') + '</main>');
    try {
      const m = await api('/api/erp/mail/message', { dossier, uid: u }); if (!v.isConnected) return;
      m.dossier = dossier; ouvert = m;
      const l = M.l.find((x) => x.u === u); if (l && !l.lu) { l.lu = true; const d = (M.dossiers || []).find((x) => x.p === dossier); if (d && d.u) d.u--; if (route()[0] === 'mails') rendre(); }
      const img = /<img[^>]+src=["']?https?:/i.test(m.html) || /url\(["']?https?:/i.test(m.html);
      v.innerHTML = barre('<button class="ib" data-a="supprmail" aria-label="Supprimer">' + ic('corbeille') + '</button><button class="ib" data-a="plusmail" aria-label="Autres actions" style="margin-right:-10px">' + ic('points') + '</button>') + '<main><h2 style="margin:0 0 12px;font-size:21px;overflow-wrap:anywhere">' + esc(m.o || '(sans objet)') + '</h2><p class="fort" style="font-weight:700">' + esc((m.de[0] || {}).n || (m.de[0] || {}).a || '') + '</p><p class="doux" style="overflow-wrap:anywhere">' + esc((m.de[0] || {}).a || '') + '<br>À : ' + esc(qui(m.a)) + (m.cc.length ? '<br>Cc : ' + esc(qui(m.cc)) : '') + '<br>' + date(m.q) + ' à ' + heure(m.q) + '</p>'
        + (m.pj.length ? '<div class="pjs">' + m.pj.map((p) => '<button class="pj" data-pj="' + p.i + '">' + ic('trombone') + '<span>' + esc(p.n) + '</span></button>').join('') + '</div>' : '') + (img ? '<button class="b s" data-a="images" style="margin:14px 0">Afficher les images</button>' : '')
        + '<div id="corps" style="margin-top:16px"></div></main><div class="act"><button class="b" data-a="repondre">' + ic('repondre') + 'Répondre</button><button class="b s" data-a="transferer">Transférer</button></div>';
      corpsMail(m, false);
    } catch (e) { if (v.isConnected) $('main', v).innerHTML = '<div class="info"><p class="err">' + esc(e.message) + '</p><button class="b s" data-a="fermermail">Retour</button></div>'; }
  }
  function corpsMail(m, images) {
    const z = $('#corps'); if (!m.html) { z.innerHTML = '<div class="txt">' + esc(m.texte || (m.coupe ? 'Message trop lourd pour s’afficher ici.' : '(message vide)')).replace(/https?:\/\/[^\s<]+/g, (u) => '<a target="_blank" rel="noopener noreferrer" href="' + u + '">' + u + '</a>') + '</div>'; return; }
    // Contenu d'un tiers : cadre isolé, sans script ni formulaire ; images distantes bloquées tant qu'elles ne sont pas demandées
    const f = document.createElement('iframe'); f.className = 'corps'; f.title = 'Contenu du message'; f.setAttribute('sandbox', 'allow-same-origin allow-popups allow-popups-to-escape-sandbox'); f.setAttribute('referrerpolicy', 'no-referrer');
    f.srcdoc = '<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:' + (images ? ' https:' : '') + '"><meta name="referrer" content="no-referrer"><base target="_blank"><style>html{color-scheme:light}body{margin:0;padding:12px;background:#fff;color:#14213D;font:16px/1.5 Arial,sans-serif;overflow-wrap:anywhere;height:auto!important}img{max-width:100%;height:auto}</style></head><body>' + m.html + '</body></html>';
    f.addEventListener('load', () => { const d = f.contentDocument; if (!d) return; d.querySelectorAll('a,area').forEach((a) => { a.target = '_blank'; a.rel = 'noopener noreferrer'; }); const t = () => { d.body.style.zoom = 1; const w = d.documentElement.scrollWidth; if (w > f.clientWidth + 2) d.body.style.zoom = Math.max(0.45, f.clientWidth / w); f.style.height = 'auto'; f.style.height = Math.ceil(d.body.getBoundingClientRect().height + 8) + 'px'; }; t(); d.querySelectorAll('img').forEach((i) => i.addEventListener('load', t)); setTimeout(t, 400); setTimeout(t, 1500); });
    z.replaceChildren(f);
  }
  async function agir(quoi, plus) {
    const m = ouvert; if (!m) return;
    try {
      await api('/api/erp/mail/agir', Object.assign({ quoi, dossier: m.dossier, uids: [m.u] }, plus));
      const f = $('.voile'); if (f) f.remove();
      const l = M.l.find((x) => x.u === m.u);
      if (['supprimer', 'deplacer'].includes(quoi)) { M.l = M.l.filter((x) => x.u !== m.u); fermerMail(); dire(quoi === 'supprimer' ? 'Message supprimé' : 'Message déplacé'); }
      else { if (l) { if (quoi === 'nonlu') l.lu = false; if (quoi === 'etoile') l.et = true; if (quoi === 'sansetoile') l.et = false; } if (quoi === 'nonlu') { const d = (M.dossiers || []).find((x) => x.p === m.dossier); if (d) d.u++; fermerMail(); } else m.et = quoi === 'etoile'; dire('C’est fait'); }
      if (route()[0] === 'mails') rendre();
    } catch (e) { dire(e.message); }
  }
  const oublier = () => { ouvert = null; choisi = 0; document.querySelectorAll('.ml.sel').forEach((x) => x.classList.remove('sel')); };
  const fermerMail = () => { const v = $('.plein.lecture'); if (v) v.remove(); oublier(); };
  const SIGNE = '\n\nL’équipe Tarrelo';
  let R = null;
  function rediger(b) {
    R = Object.assign({ a: '', cc: '', cci: '', objet: '', texte: SIGNE, pj: [] }, b);
    const v = plein('ecr', '<header class="tete"><button class="ib" data-a="fermerecr" aria-label="Fermer" style="margin-left:-12px">' + ic('croix') + '</button><h1>' + (R.mid ? 'Répondre' : R.transfert ? 'Transférer' : 'Nouveau message') + '</h1><button class="ib" data-a="joindre" aria-label="Joindre un fichier">' + ic('trombone') + '</button><button class="ib" data-a="envoyer" aria-label="Envoyer" style="color:var(--c);margin-right:-10px">' + ic('envoyer') + '</button></header><main><input id="ra" type="email" multiple autocapitalize="none" placeholder="À" aria-label="Destinataires"><input id="rc" type="email" multiple autocapitalize="none" placeholder="Cc" aria-label="Copie"><input id="rb" type="email" multiple autocapitalize="none" placeholder="Cci" aria-label="Copie cachée"><input id="ro" placeholder="Objet" aria-label="Objet"><textarea id="rt" aria-label="Message"></textarea><input type="file" id="rf" multiple hidden><div class="pjs"></div>' + '<p class="doux">Envoyé avec le logo, les couleurs et les coordonnées Tarrelo.</p>' + (R.cite ? '<p class="doux">Le message d’origine sera cité dessous.</p>' : '') + (R.transfert ? '<p class="doux">Les pièces jointes d’origine sont transférées avec.</p>' : '') + '<p class="err" role="alert"></p></main>');
    [['ra', 'a'], ['rc', 'cc'], ['rb', 'cci'], ['ro', 'objet'], ['rt', 'texte']].forEach(([i, k]) => { const x = $('#' + i); x.value = R[k]; x.addEventListener('input', () => { R[k] = x.value; ecrire('brouillon', Object.assign({}, R, { pj: [] })); }); });
    $('#rb').hidden = !R.cci; $('#rc').addEventListener('focus', () => { $('#rb').hidden = false; });
    $('#rf').addEventListener('change', async (e) => { for (const f of e.target.files) { if (R.pj.reduce((s, x) => s + x.s, 0) + f.size > 4e6) { dire('4 Mo de pièces jointes au maximum.'); break; } const c = await new Promise((k) => { const l = new FileReader(); l.onload = () => k(String(l.result).split(',')[1] || ''); l.readAsDataURL(f); }); R.pj.push({ n: f.name, t: f.type, s: f.size, c }); } e.target.value = ''; majPj(); });
    majPj(); const t = $(R.a ? '#rt' : '#ra', v); t.focus(); if (t.id === 'rt') t.setSelectionRange(0, 0);
  }
  const majPj = () => { $('.ecr .pjs').innerHTML = R.pj.map((p, i) => '<button class="pj" data-otepj="' + i + '" aria-label="Retirer ' + esc(p.n) + '"><span>' + esc(p.n) + '</span>' + ic('croix') + '</button>').join(''); };
  const citer = (m) => ({ cite: (m.texte || '').slice(0, 40000), intro: 'Le ' + date(m.q) + ' à ' + heure(m.q) + ', ' + qui(m.de) + ' a écrit :' });
  function repondre(tous) {
    const m = ouvert, moi = 'contact@tarrelo.com', deMoi = (m.de[0] || {}).a === moi, base = deMoi ? m.a : m.rt.length ? m.rt : m.de, sans = (l) => l.filter((x) => x.a.toLowerCase() !== moi).map((x) => x.a);
    const a = base.map((x) => x.a), cc = tous ? [...new Set(sans(deMoi ? m.cc : m.a.concat(m.cc)))].filter((x) => !a.includes(x)) : [];
    rediger(Object.assign({ a: a.join(', '), cc: cc.join(', '), objet: /^re ?:/i.test(m.o) ? m.o : 'Re: ' + m.o, mid: m.mid, refs: m.refs, origine: { dossier: m.dossier, uid: m.u } }, citer(m)));
  }
  let envoi = false;
  async function envoyer() {
    if (envoi) return; const er = $('.ecr .err'), b = $('[data-a=envoyer]');
    if (!R.a.trim()) { er.textContent = 'Ajoute un destinataire.'; $('#ra').focus(); return; }
    if (!R.objet.trim() && !confirm('Envoyer sans objet ?')) return;
    envoi = true; b.classList.add('tourne'); er.textContent = 'Envoi en cours…';
    try { const r = await api('/api/erp/mail/envoyer', R); ecrire('brouillon', null); $('.plein.ecr').remove(); R = null; dire(r.rejetes.length ? 'Envoyé, sauf à : ' + r.rejetes.join(', ') : r.copie ? 'Message envoyé' : 'Message envoyé (copie absente de tes envoyés)'); }
    catch (e) { er.textContent = e.reseau || e.flou ? 'Envoi non confirmé. Regarde dans Envoyés avant de recommencer.' : e.message; b.classList.remove('tourne'); }
    envoi = false;
  }

  // ---- Notifications ----
  const installee = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const pushPossible = () => 'PushManager' in window && 'Notification' in window && 'serviceWorker' in navigator;
  const iphone = /iphone|ipad/i.test(navigator.userAgent);
  const installer = '<h3>Installe l’ERP sur ton téléphone</h3><p class="doux" style="margin-top:6px">' + (iphone ? 'Dans Safari : bouton Partager, puis « Sur l’écran d’accueil ». Ouvre ensuite l’ERP depuis son icône pour activer les notifications.' : 'Dans le menu de Chrome : « Ajouter à l’écran d’accueil ».') + '</p>';
  const invitePush = () => (iphone && !installee() ? '<div class="info">' + installer + '</div>' : pushPossible() && Notification.permission !== 'denied' && !lire('push') ? '<div class="info"><h3>Reçois tes alertes ici</h3><p class="doux" style="margin-top:6px">Les mêmes que par SMS, pour comparer.</p><button class="b" data-a="activerpush">Activer les notifications</button></div>' : '');
  function reglagePush() {
    if (iphone && !installee()) return '<div class="info">' + installer + '</div>';
    if (!pushPossible()) return '<div class="info"><p class="doux">Ce navigateur ne gère pas les notifications.</p></div>';
    if (Notification.permission === 'denied') return '<div class="info"><p class="err">Les notifications sont bloquées. Autorise-les pour Tarrelo ERP dans les réglages de ton téléphone.</p></div>';
    return lire('push') ? '<div class="info"><p>' + pastille('Activées sur ce téléphone', 'ok') + '</p><div class="duo"><button class="b s" data-a="testpush">Tester</button><button class="b s" data-a="coupepush">Désactiver</button></div></div>' : invitePush();
  }
  async function activerPush(b) {
    b.disabled = true;
    try {
      if ((await Notification.requestPermission()) !== 'granted') throw new Error('Notifications refusées.');
      const reg = await navigator.serviceWorker.ready, { cle } = await api('/api/erp/push/cle');
      const k = Uint8Array.from(atob(cle.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
      let s = await reg.pushManager.getSubscription(); if (!s) s = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: k });
      await api('/api/erp/push/abonner', { abonnement: s.toJSON() }); ecrire('push', true); await api('/api/erp/push/test');
    } catch (e) { dire(e.message); }
    rendre();
  }
  async function couperPush() { const s = await (await navigator.serviceWorker.ready).pushManager.getSubscription(); if (s) { await api('/api/erp/push/desabonner', { endpoint: s.endpoint }).catch(() => {}); await s.unsubscribe(); } ecrire('push', null); rendre(); }

  // ---- Gestes ----
  const ACT = {
    maj() { if (route()[0] === 'mails' && lire('boite')) chargerMails(); actualiser(); }, fermer() { $('.voile').remove(); }, sortir() { if (confirm('Te déconnecter de ce téléphone ?')) (lire('push') ? couperPush().catch(() => {}) : Promise.resolve()).then(() => deconnecter('')); },
    composer() { const n = VUES.c.replace(/[^\d+]/g, ''); if (!/^(0[1-9]\d{8}|\+[1-9]\d{7,14})$/.test(n)) return dire('Numéro incomplet.'); const p = parNumero(n); if (p) appelProspect(p.id); else appeler({ numero: n }, tel(n)); },
    finappel() { $('.appel').remove(); setTimeout(actualiser, 1500); },
    nouveau() { const b = lire('brouillon'); if (b && (b.a || b.objet || b.texte.replace(SIGNE, '').trim()) && confirm('Reprendre ton brouillon ?')) rediger(b); else rediger({}); },
    majmails() { chargerMails(); }, suite() { chargerMails(true); }, nonlus() { M.nonlus = !M.nonlus; M.l = []; chargerMails(); },
    fermermail: fermerMail, images(b) { b.remove(); corpsMail(ouvert, true); }, repondre() { repondre(false); }, repondretous() { $('.voile').remove(); repondre(true); },
    transferer() { const m = ouvert; rediger({ objet: 'Tr: ' + m.o, cite: (m.texte || '').slice(0, 40000), intro: 'Message transféré. De : ' + qui(m.de) + ', le ' + date(m.q) + ' à ' + heure(m.q), transfert: m.pj.length ? { dossier: m.dossier, uid: m.u } : null }); },
    supprmail() { const d = (M.dossiers || []).find((x) => x.p === ouvert.dossier); if (d && d.r === 'trash') { if (confirm('Supprimer définitivement ce message ?')) agir('supprimer', { definitif: true }); } else agir('supprimer'); },
    plusmail() { const m = ouvert, autres = (M.dossiers || []).filter((d) => d.p !== m.dossier && !['sent', 'drafts'].includes(d.r)); feuille('<div class="pile" style="margin-top:0">' + (m.a.length + m.cc.length > 1 ? '<button class="b s" data-a="repondretous">Répondre à tous</button>' : '') + '<button class="b s" data-a="etoiler">' + (m.et ? 'Retirer l’étoile' : 'Marquer d’une étoile') + '</button><button class="b s" data-a="nonlire">Marquer comme non lu</button></div>' + (autres.length ? '<h2 style="font-size:17px;margin:24px 0 10px">Déplacer vers</h2><div class="liste">' + autres.map((d) => '<button class="li" style="min-height:50px" data-vers="' + esc(d.p) + '"><div>' + esc(nomDossier(d)) + '</div></button>').join('') + '</div>' : '')); },
    etoiler() { agir(ouvert.et ? 'sansetoile' : 'etoile'); }, nonlire() { agir('nonlu'); },
    fermerecr() { $('.plein.ecr').remove(); if (lire('brouillon')) dire(INT ? 'Brouillon gardé tant que la page reste ouverte' : 'Brouillon gardé sur cet appareil'); }, joindre() { $('#rf').click(); }, envoyer,
    activerpush: activerPush, async testpush() { try { const r = await api('/api/erp/push/test'); dire(r.envoyes ? 'Notification envoyée' : 'Aucun téléphone relié : désactive puis réactive.'); } catch (e) { dire(e.message); } }, coupepush: couperPush
  };
  function appelProspect(id) { const p = P(id), a = D.appeler.concat(D.manques).find((x) => x.id === id); if (p) appeler({ id }, p.e, a && a.dire); }
  async function demo(type, id, b) {
    const m = $('#dm').value; if (!m.trim()) return dire('Saisis le mobile du prospect.'); const accord = $('#da').checked; if (type === 'demo_appel' && !accord) return dire('Coche d’abord son accord.');
    b.disabled = true; try { await api('/api/erpm/action', { type, id: Number(id), mobile: m, accord }); $('.voile').remove(); dire(type === 'demo_sms' ? 'Démo envoyée par SMS' : 'L’assistant l’appelle'); actualiser(); } catch (e) { dire(e.reseau || e.flou ? 'Non confirmé : vérifie avant de recommencer.' : e.message); b.disabled = false; }
  }
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('button,[data-num]'); if (!b) return; const d = b.dataset;
    if (d.a && ACT[d.a]) return ACT[d.a](b);
    if (d.t) return VUES.touche(d.t);
    if (d.appel) return appelProspect(Number(d.appel));
    if (d.fiche) return fiche(Number(d.fiche));
    if (d.num) { VUES.c = d.num; location.hash = '#clavier'; return; }
    if (d.jf !== undefined) { VUES.n = d.jf; return rendre(); }
    if (d.nico) { const a = D.nicolas[d.nico]; return void feuille('<h2>' + esc(nomNico(a)) + '</h2><p class="doux">' + quand(a.q) + ' · ' + esc(a.d) + '</p><p style="margin-top:14px">' + esc(a.r) + '</p><div class="pile">' + (a.id ? '<button class="b s" data-fiche="' + a.id + '">Voir la fiche</button>' : a.n && !NOUS.includes(a.n) ? '<button class="b" data-direct="' + esc(a.n) + '">' + ic('tel') + 'Appeler le ' + esc(tel(a.n)) + '</button>' : '') + '</div>'); }
    if (d.client) { const x = D.clients[d.client]; return void feuille('<h2>' + esc(x.nom) + '</h2><p class="doux">' + esc(x.f) + '</p><p style="margin-top:14px">Depuis le ' + date(x.le) + '<br>' + (x.s === 'trialing' ? 'Essai jusqu’au ' + date(x.essai) + ', puis ' + euro(x.p) + ' par mois' : ['active', 'past_due'].includes(x.s) ? euro(x.p) + ' par mois, prochaine échéance le ' + date(x.ech) : 'Abonnement terminé') + '</p><div class="pile">' + (x.t ? '<button class="b" data-direct="' + esc(x.t) + '" data-nom="' + esc(x.nom) + '">' + ic('tel') + 'Appeler le ' + esc(tel(x.t)) + '</button>' : '') + (x.ml ? '<button class="b s" data-ecrire="' + esc(x.ml) + '">Écrire à ' + esc(x.ml) + '</button>' : '') + '</div>'); }
    if (d.demo) { const x = D.demos[d.demo]; return void feuille('<h2>' + esc(x.e) + '</h2><p class="doux">' + quand(x.q) + '</p><p class="note" style="margin-top:14px">' + esc(x.r || 'Pas encore testée.') + '</p><div class="pile">' + (x.t ? '<button class="b" data-direct="' + esc(x.t) + '" data-nom="' + esc(x.e) + '">' + ic('tel') + 'Appeler le ' + esc(tel(x.t)) + '</button>' : '') + (x.ml ? '<button class="b s" data-ecrire="' + esc(x.ml) + '">Écrire à ' + esc(x.ml) + '</button>' : '') + '</div>'); }
    if (d.direct) return appeler({ numero: d.direct }, d.nom || tel(d.direct));
    if (d.ecrire) { const f = $('.voile'); if (f) f.remove(); if (!lire('boite')) { location.hash = '#mails'; return dire('Relie d’abord ta boîte mail.'); } return rediger({ a: d.ecrire }); }
    if (d.lien) { const p = P(Number(d.lien)); VUES.lien = { nom: p.e, ml: p.ml, t: p.t }; $('.voile').remove(); location.hash = '#lien'; return; }
    if (d.copie) { try { await navigator.clipboard.writeText(d.copie); dire('Lien copié'); } catch (x) { dire('Copie impossible.'); } return; }
    if (d.demosms) return demo('demo_sms', d.demosms, b);
    if (d.demoappel) return demo('demo_appel', d.demoappel, b);
    if (d.dossier) { fermerMail(); M.dossier = d.dossier; M.l = []; M.q = ''; M.nonlus = false; M.fait = false; return rendre(); }
    if (d.mail) return ouvrirMail(Number(d.mail));
    if (d.vers) return agir('deplacer', { vers: d.vers });
    if (d.otepj) { R.pj.splice(Number(d.otepj), 1); return majPj(); }
    if (d.pj) { const p = ouvert.pj.find((x) => x.i === Number(d.pj)); b.disabled = true; try { const r = await api('/api/erp/mail/pj', { dossier: ouvert.dossier, uid: ouvert.u, i: p.i }, { brut: true }); const u = URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: /^(image\/(png|jpe?g|gif|webp)|application\/pdf|audio\/|video\/)/.test(p.t) ? p.t : 'application/octet-stream' })), a = document.createElement('a'); a.href = u; a.download = p.n; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); } catch (x) { dire(x.message); } b.disabled = false; }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { const v = $('.voile'); if (v) v.remove(); } });
  // Bouton retour du téléphone : ferme d'abord ce qui est ouvert par-dessus
  // Fiche, message ou appel ouvert : la page derrière ne défile pas (iOS fait défiler le fond quand le panneau n'a rien à défiler ou arrive en butée)
  let tx = 0, ty = 0;
  document.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  document.addEventListener('touchmove', (e) => {
    const l = document.querySelectorAll('.voile,.appel' + (web() ? '' : ',.plein')), haut = l[l.length - 1];
    if (!haut || e.touches.length > 1 || !e.cancelable) return;
    const dx = e.touches[0].clientX - tx, dy = e.touches[0].clientY - ty;
    if (Math.abs(dx) > Math.abs(dy)) return;
    for (let x = e.target; x && x !== document.body && haut.contains(x); x = x.parentElement) {
      const reste = x.scrollHeight - x.clientHeight;
      if (reste > 1 && /auto|scroll/.test(getComputedStyle(x).overflowY) && (dy > 0 ? x.scrollTop > 0 : x.scrollTop < reste - 1)) return;
    }
    e.preventDefault();
  }, { passive: false });
  window.addEventListener('popstate', () => { const l = document.querySelectorAll('.plein,.voile'), x = l[l.length - 1]; if (x) { x.remove(); if (x.classList.contains('lecture')) oublier(); } });
  window.addEventListener('hashchange', () => { document.querySelectorAll('.voile,.plein').forEach((x) => x.remove()); oublier(); rendre(); if (!D) actualiser(); });
  large.addEventListener('change', () => { if (route()[0] !== 'mails' || !lire('session')) return; rendre(); if (!D) actualiser(); });
  // Nouveaux messages : toutes les 3 minutes sur ordinateur, page visible et liste non dépliée
  setInterval(() => { if (web() && lire('boite') && !document.hidden && !M.charge && !M.page && !$('.plein.ecr') && !saisieEnCours()) chargerMails(); }, 18e4);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && lire('session')) { if (!D || Date.now() - D.maj > 3e5) actualiser(); if (route()[0] === 'mails' && lire('boite') && !M.page && (web() ? !$('.plein.ecr') : !$('.plein'))) chargerMails(); } });
  if (!INT && 'serviceWorker' in navigator) { navigator.serviceWorker.register('/erp/sw.js', { scope: '/erp/' }).catch(() => {}); navigator.serviceWorker.addEventListener('message', (e) => { if (e.data === 'alerte') actualiser(); else if (e.data && e.data.aller) { const h = new URL(e.data.aller).hash; if (h) location.hash = h; } }); }
  rendre(); actualiser();
})();
