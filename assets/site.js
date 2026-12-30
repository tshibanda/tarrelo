/* Parrainage : mémorise le code ?parrain= et l'ajoute aux liens de paiement Stripe */
(function () {
  var c = null;
  try { var q = new URLSearchParams(location.search).get('parrain'); if (q && /^[a-f0-9]{10}$/.test(q)) localStorage.setItem('tl_parrain', JSON.stringify({ c: q, t: Date.now() })); var s = JSON.parse(localStorage.getItem('tl_parrain') || 'null'); if (s && Date.now() - s.t < 90 * 864e5) c = s.c; } catch (e) {}
  if (!c) return;
  document.querySelectorAll('a[data-formule]').forEach(function (a) { try { var u = new URL(a.getAttribute('href'), location.href); u.searchParams.set('parrain', c); a.setAttribute('href', u.pathname + u.search); } catch (e) {} });
  document.querySelectorAll('a[href^="https://buy.stripe.com/"]').forEach(function (a) { try { var u = new URL(a.href); u.searchParams.set('client_reference_id', 'p_' + c); a.href = u.toString(); } catch (e) {} });
})();

/* Tarrelo — navigation : menu Métiers, menu mobile, page active */
(function () {
  var hd = document.querySelector('.site-hd');
  var ddBtn = document.querySelector('.navdd-btn');
  var dd = document.getElementById('ddp');
  var burger = document.querySelector('.burger');
  var mnav = document.getElementById('mnav');

  function closeDd() { if (dd && !dd.hidden) { dd.hidden = true; ddBtn.setAttribute('aria-expanded', 'false'); } }
  function openDd() { dd.hidden = false; ddBtn.setAttribute('aria-expanded', 'true'); }
  function closeMenu() {
    if (mnav && !mnav.hidden) {
      mnav.hidden = true; burger.setAttribute('aria-expanded', 'false');
      burger.setAttribute('aria-label', 'Ouvrir le menu'); document.body.classList.remove('menu-open');
    }
  }
  function openMenu() {
    if (hd) mnav.style.setProperty('--hd-bottom', hd.getBoundingClientRect().bottom + 'px');
    mnav.hidden = false; burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Fermer le menu'); document.body.classList.add('menu-open');
  }

  if (ddBtn && dd) {
    ddBtn.addEventListener('click', function (e) { e.stopPropagation(); dd.hidden ? openDd() : closeDd(); });
    dd.addEventListener('click', function (e) { e.stopPropagation(); });
  }
  if (burger && mnav) {
    burger.addEventListener('click', function (e) { e.stopPropagation(); mnav.hidden ? openMenu() : closeMenu(); });
    mnav.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
  }
  // Clic ailleurs ou touche Échap : on ferme
  document.addEventListener('click', function () { closeDd(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (dd && !dd.hidden) { closeDd(); ddBtn.focus(); }
      if (mnav && !mnav.hidden) { closeMenu(); burger.focus(); }
    }
  });
  window.addEventListener('resize', function () { if (window.innerWidth > 900) closeMenu(); });

  // Ombre de l'en-tête au défilement
  function onScroll() { if (hd) hd.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Lien de la page en cours
  var path = location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
  document.querySelectorAll('.site-hd a[href^="/"]').forEach(function (a) {
    var h = a.getAttribute('href').replace(/\/$/, '') || '/';
    if (h !== '/' && (path === h || path.indexOf(h + '/') === 0) && !a.classList.contains('btn')) a.setAttribute('aria-current', 'page');
  });
})();

/* Barre d'action mobile : n'apparaît qu'une fois le bouton principal du haut de page dépassé */
(function () {
  var bar = document.querySelector('.mcta');
  if (!bar) return;
  bar.classList.add('mcta-bar');
  var target = document.querySelector('#top .btn, main section:first-of-type .btn');
  if (!target || !('IntersectionObserver' in window)) return;
  bar.classList.add('is-hidden');
  new IntersectionObserver(function (es) {
    es.forEach(function (e) { bar.classList.toggle('is-hidden', e.isIntersecting || e.boundingClientRect.top > 0); });
  }).observe(target);
})();

/* Mesure d'audience Tarrelo : sans cookie, anonyme (adresse IP jamais stockée) */
(function () {
  if (navigator.doNotTrack === '1' || /^(localhost|127\.)/.test(location.hostname)) return;
  function send(d) {
    var b = JSON.stringify(d);
    try { if (navigator.sendBeacon && navigator.sendBeacon('/api/h', b)) return; } catch (e) {}
    try { fetch('/api/h', { method: 'POST', body: b, keepalive: true }); } catch (e) {}
  }
  var q = new URLSearchParams(location.search);
  send({ t: 'v', p: location.pathname.replace(/\.html$/, '') || '/', r: document.referrer, w: window.innerWidth, s: q.get('utm_source') || '' });
  // Prospect arrivé par son lien personnel : identifiant signé dans l'URL (pk), conservé de lien en lien, sans cookie ni stockage
  var pk = /^c\d+-[a-f0-9]{10}$/.test(q.get('pk') || '') ? q.get('pk') : '';
  function vis(ev, page) {
    if (!pk) return;
    var u = 'https://tarrelo.app.n8n.cloud/webhook/tarrelo/v?pk=' + pk + '&p=' + encodeURIComponent(page || location.pathname.replace(/\.html$/, '') || '/') + (ev ? '&e=' + ev : '');
    try { fetch(u, { mode: 'no-cors', keepalive: true }); } catch (e) { new Image().src = u; }
  }
  if (pk) {
    vis('');
    document.querySelectorAll('a[href]').forEach(function (a) {
      try {
        var x = new URL(a.getAttribute('href'), location.href);
        if (x.hostname.replace(/^www\./, '') !== 'tarrelo.com' || /^\/(p|a)\//.test(x.pathname) || x.searchParams.get('pk')) return;
        x.searchParams.set('pk', pk);
        a.setAttribute('href', x.pathname + x.search + x.hash);
      } catch (e) {}
    });
    // Paiement Stripe : on rattache l'abonnement au prospect (client_reference_id), sans donnée personnelle
    document.querySelectorAll('a[href*="buy.stripe.com"]').forEach(function (a) {
      try { var x = new URL(a.href); if (!x.searchParams.get('client_reference_id')) { x.searchParams.set('client_reference_id', pk); a.href = x.toString(); } } catch (e) {}
    });
    // Page tarifs / commande : rappel que son assistant est déjà prêt + garanties, juste avant de choisir
    if (/^\/(tarifs|commande)/.test(location.pathname)) {
      var bd = document.createElement('div');
      bd.setAttribute('role', 'note');
      bd.style.cssText = 'background:#14213D;color:#FFF8F1;padding:14px 20px;text-align:center;font:600 15px/1.5 "Plus Jakarta Sans",system-ui,sans-serif';
      bd.innerHTML = '✅ <strong style="color:#fff">Votre assistant est déjà configuré</strong> : vous pouvez l’essayer 3 jours, sans carte bancaire ni engagement. <a href="/p/' + pk + '#essai" style="color:#FF8A6B;font-weight:800">Démarrer mes 3 jours</a>';
      document.body.insertBefore(bd, document.body.firstChild);
    }
    // Intention de sortie (ordinateur) : une seule fois, rappel que l'assistant reste prêt et proposition de rappel
    var sortieVue = false;
    document.addEventListener('mouseout', function (e) {
      if (sortieVue || e.relatedTarget || e.clientY > 8) return;
      sortieVue = true;
      var m = document.createElement('div');
      m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
      m.style.cssText = 'position:fixed;inset:0;z-index:1001;background:rgba(20,33,61,.55);display:flex;align-items:center;justify-content:center;padding:16px';
      m.innerHTML = '<div style="background:#fff;color:#14213D;border-radius:18px;max-width:420px;padding:26px;font:16px/1.55 \'Plus Jakarta Sans\',system-ui,sans-serif;position:relative"><button aria-label="Fermer" style="position:absolute;top:8px;right:12px;background:none;border:0;font-size:24px;cursor:pointer;color:#4A5568">×</button><h2 style="margin:0 0 8px;font-size:22px;font-weight:800">Votre assistant reste prêt</h2><p style="margin:0 0 16px">Une hésitation ? Nicolas, l’assistant IA de Tarrelo, vous rappelle en 5 minutes pour répondre à vos questions. Rien à payer, aucun engagement.</p><a href="/p/' + pk + '#rappel" style="display:inline-block;background:#FF6B4A;color:#14213D;font-weight:800;text-decoration:none;padding:13px 18px;border-radius:12px">Être rappelé</a></div>';
      m.addEventListener('click', function (ev) { if (ev.target === m || ev.target.tagName === 'BUTTON') m.remove(); });
      document.body.appendChild(m);
    });
  }
  // 30 déc. 2026 : visiteur sans lien personnel → on garde la source du lien d'arrivée (utm_source ou site d'origine) de page en page, puis dans la référence Stripe
  if (!pk) {
    var src = q.get('utm_source') || q.get('src') || '';
    if (!src) { try { var rh = new URL(document.referrer).hostname.replace(/^www\./, ''); if (!/(^|\.)tarrelo\.com$|stripe\.com$/.test(rh)) src = rh; } catch (e) {} }
    src = src.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
    if (src) document.querySelectorAll('a[href]').forEach(function (a) {
      try {
        var h = a.getAttribute('href'); if (/^(#|tel:|mailto:|sms:)/.test(h)) return;
        var x = new URL(h, location.href);
        if (x.hostname.replace(/^www\./, '') !== 'tarrelo.com' || /^\/(p|a|g|r|assets)\//.test(x.pathname) || x.searchParams.get('src') || x.searchParams.get('utm_source')) return;
        x.searchParams.set('src', src);
        a.setAttribute('href', x.pathname + x.search + x.hash);
      } catch (e) {}
    });
  }
  window.tarreloTrack = function (n, page) { page = page || location.pathname.replace(/\.html$/, '') || '/'; send({ t: 'e', n: n, p: page }); vis(n, page); };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (/^tel:/.test(h)) tarreloTrack('tel');
    else if (/buy\.stripe\.com|^\/essai(\?|$)/.test(h)) { var fo = a.getAttribute('data-formule'), pl = a.getAttribute('data-place'); tarreloTrack('paiement', fo ? (location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/accueil') + (pl ? '/' + pl : '') + '/' + fo : ''); }
    else if (/^\/tarifs/.test(h) && /essai|offert|mois/i.test(a.textContent)) tarreloTrack('cta_essai');
    else if (/^\/demo/.test(h)) tarreloTrack('cta_demo');
    else if (/^\/espace-client/.test(h)) tarreloTrack('espace_client');
  }, true);
  document.addEventListener('submit', function (e) {
    var f = e.target, p = location.pathname;
    if (/demo/.test(p)) tarreloTrack('demo_envoyee');
    else if (/newsletter/.test(p)) tarreloTrack('newsletter');
    else if (/calculateur/.test(p)) tarreloTrack('calculateur');
    else if (/test-accueil/.test(p)) tarreloTrack('test_accueil');
  }, true);
})();

/* Effets premium : cartes lumineuses, apparition au défilement, téléphone flottant */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Cartes blanches à coins arrondis
  document.querySelectorAll('main [style*="background: #FFFFFF"], main .card').forEach(function (el) {
    var st = el.getAttribute('style') || '';
    if (/border-radius:\s*(1[2-9]|2\d)px/.test(st) || el.classList.contains('card')) el.classList.add('pc');
  });
  document.querySelectorAll('main [style*="border: 1px solid #E8DFD3"]').forEach(function (el) {
    var st = el.getAttribute('style') || '';
    if (/border-radius:\s*(1[2-9]|2\d)px/.test(st) && el.offsetWidth > 180) el.classList.add('pc');
  });
  // Téléphone de la page d'accueil
  document.querySelectorAll('main [style*="border-radius: 56px"]').forEach(function (p) { p.classList.add('phone'); if (p.parentElement) p.parentElement.classList.add('phone-wrap'); });
  // Lumière qui suit la souris
  if (!reduce) document.addEventListener('pointermove', function (e) {
    var c = e.target.closest && e.target.closest('.pc'); if (!c) return;
    var r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });
  // Apparition progressive
  if (reduce || !('IntersectionObserver' in window)) return;
  var els = [];
  document.querySelectorAll('main section').forEach(function (sec, i) {
    if (i === 0) return;
    var w = sec.querySelector('.wrap') || sec;
    Array.prototype.slice.call(w.children, 0, 12).forEach(function (el, j) { if (el.hasAttribute('data-norv')) return; el.style.setProperty('--d', Math.min(j, 6) * 0.07 + 's'); els.push(el); });
  });
  document.querySelectorAll('main .pc').forEach(function (el) { if (els.indexOf(el) < 0) els.push(el); });
  var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  els.forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return; el.classList.add('rv'); io.observe(el); });
})();

/* Refonte UX 2026-12 : titres bicolores, pastille rotative, histoire du téléphone, réseau d'appels */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Titres : la seconde phrase (après « . », « : » ou « ? ») passe en dégradé corail
  document.querySelectorAll('.h2x, .h1x').forEach(function (h) {
    if (h.querySelector('.grad') || h.children.length) return;
    var t = h.textContent; var m = t.match(/^(.+?[.:?!])\s+(\S.*)$/);
    if (!m || m[2].length < 4) return;
    h.textContent = m[1] + ' ';
    var s = document.createElement('span'); s.className = 'grad'; s.textContent = m[2]; h.appendChild(s);
  });
  // Grilles : apparition en cascade
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }); }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    document.querySelectorAll('main .g3, main .g4, main .g2').forEach(function (g) {
      Array.prototype.forEach.call(g.children, function (c, j) {
        if (c.getBoundingClientRect().top < innerHeight * 0.92) return;
        c.style.setProperty('--d', (j * 0.09) + 's'); c.classList.add('rv'); io.observe(c);
      });
    });
  }
  // Pastille rotative
  document.querySelectorAll('.rot-pill').forEach(function (p) {
    var it = p.querySelectorAll('span'); if (!it.length) return; var k = 0; it[0].classList.add('on');
    if (reduce || it.length < 2) return;
    setInterval(function () {
      it[k].classList.remove('on'); it[k].classList.add('out');
      var prev = it[k]; setTimeout(function () { prev.classList.remove('out'); }, 600);
      k = (k + 1) % it.length; it[k].classList.add('on');
    }, 2600);
  });
  // Téléphone du héros : défilement automatique des métiers avec barre de progression
  var chips = document.querySelectorAll('#top [data-metier]'), story = document.querySelector('.story');
  if (chips.length && story) {
    var cap = document.querySelector('.story-cap'), bars = story.querySelectorAll('b'), i = 0, timer = null, T = 6000;
    var CAP = { plombier: 'Plombier : une fuite le soir, le rendez-vous est déjà pris.', garage: 'Garage : la question « ma voiture est prête ? » réglée sans vous.', cabinet: 'Cabinet : le créneau annulé est libéré dans l’agenda.', immobilier: 'Agence : la visite du samedi est calée pendant que vous faites visiter.' };
    function show(n, auto) {
      i = n; bars.forEach(function (b, j) { b.className = j < n ? 'done' : ''; });
      if (auto && !reduce) { void bars[n].offsetWidth; bars[n].style.setProperty('--t', T + 'ms'); bars[n].className = 'run'; } else bars[n].className = 'done';
      if (cap) cap.textContent = CAP[chips[n].dataset.metier] || '';
    }
    function next() { var n = (i + 1) % chips.length; chips[n].click(); show(n, true); }
    chips.forEach(function (c, j) { c.addEventListener('click', function (e) { if (e.isTrusted) { clearInterval(timer); timer = null; show(j, false); } }); });
    show(0, true); if (!reduce) timer = setInterval(next, T);
  }
  // Réseau : les appels s'allument l'un après l'autre
  document.querySelectorAll('.net').forEach(function (n) {
    var c = n.querySelectorAll('.nc'); if (!c.length) return; var k = 0; c[0].classList.add('on');
    if (reduce) { c.forEach(function (x) { x.classList.add('on'); }); return; }
    setInterval(function () { c[k].classList.remove('on'); k = (k + 1) % c.length; c[k].classList.add('on'); }, 1800);
  });
})();

/* Espace client : dernier mot des titres de page en dégradé */
(function () {
  if (!/espace-client/.test(location.pathname) || !('MutationObserver' in window)) return;
  function fx() {
    document.querySelectorAll('#ec-app .top h1').forEach(function (h) {
      if (h.querySelector('.grad') || h.children.length) return;
      var m = h.textContent.trim().match(/^(.*\s)([A-Za-zÀ-ÿ'’-]+)(\s*[^A-Za-zÀ-ÿ]*)$/); if (!m) return;
      h.textContent = m[1]; var s = document.createElement('span'); s.className = 'grad'; s.textContent = m[2]; h.appendChild(s);
      if (m[3]) h.appendChild(document.createTextNode(m[3]));
    });
  }
  new MutationObserver(fx).observe(document.body, { childList: true, subtree: true }); fx();
})();

/* Bandeau test de joignabilité : retiré le 20 déc. (une seule action sur le site : « Entendre mon assistant » ; le test reste en bas de page) */
(function () {
  return;
  try {
    var p = location.pathname;
    if (/test-joignabilite|espace-client|erp|merci|desinscription/.test(p)) return;
    if (/[?&]pk=c\d+-[a-f0-9]{10}/.test(location.search)) return; // prospect identifié : pas de distraction, son bandeau dédié s'affiche
    if (sessionStorage.getItem('tj-ferme')) return;
  } catch (e) {}
  var b = document.createElement('div');
  b.className = 'tj-band';
  b.innerHTML = '<a href="/test-joignabilite?utm_source=bandeau" class="tj-l"><strong>📞 Vos clients arrivent-ils à vous joindre ?</strong> <span>On vous appelle une fois, sans prévenir, et vous recevez le verdict. Test gratuit →</span></a><button type="button" class="tj-x" aria-label="Fermer">×</button>';
  var s = document.createElement('style');
  s.textContent = '.tj-band{position:relative;z-index:60;display:flex;align-items:center;justify-content:center;gap:10px;background:#14213D;color:#FFF8F1;font:600 14px/1.4 "Plus Jakarta Sans",system-ui,sans-serif;padding:9px 44px 9px 16px;text-align:center}.tj-l{color:#FFF8F1;text-decoration:none}.tj-l strong{color:#FF8A6B}.tj-l:hover span{text-decoration:underline}.tj-x{position:absolute;right:10px;top:50%;transform:translateY(-50%);background:none;border:0;color:#FFF8F1;font-size:22px;line-height:1;cursor:pointer;opacity:.7}@media(max-width:640px){.tj-l span{display:block;font-weight:500;font-size:13px}}';
  document.head.appendChild(s);
  document.body.insertBefore(b, document.body.firstChild);
  b.querySelector('.tj-x').addEventListener('click', function () { b.remove(); try { sessionStorage.setItem('tj-ferme', '1'); } catch (e) {} });
})();


/* Offre de Noël : du lun. 21 déc. 0h au jeu. 24 déc. 23h59 (heure de Paris) */
(function () {
  var debut = new Date('2026-12-21T00:00:00+01:00').getTime(), fin = new Date('2026-12-24T23:59:59+01:00').getTime(), now = Date.now();
  var q = /[?&]noel=1/.test(location.search);
  if (!q && (now < debut || now > fin)) return;
  var old = document.querySelector('.tj-band'); if (old) old.remove();
  var css = document.createElement('style');
  css.textContent = '.nl-band{background:#14213D;color:#FFF8F1;text-align:center;font-size:14px;padding:10px 40px;position:relative;font-family:Inter,system-ui,sans-serif}.nl-band a{color:#FFF8F1;text-decoration:none}.nl-band strong{color:#FF8A6B}.nl-band code{font-family:inherit;font-weight:800;letter-spacing:.08em;border:1.5px dashed #FF6B4A;border-radius:6px;padding:1px 6px;margin:0 2px}'
    + '.nl-offer{display:flex;gap:24px;align-items:center;justify-content:space-between;flex-wrap:wrap;background:#14213D;color:#FFF8F1;border-radius:20px;padding:24px 28px;position:relative;overflow:hidden;margin:0 0 24px}.nl-offer:before{content:"";position:absolute;right:-60px;top:-60px;width:220px;height:220px;border-radius:50%;border:28px solid #FF6B4A;opacity:.12}.nl-main{display:flex;flex-direction:column;gap:12px;min-width:0;flex:1 1 420px;position:relative}.nl-tag{align-self:flex-start;background:#FF6B4A;color:#14213D;font-weight:800;font-size:12px;letter-spacing:.08em;text-transform:uppercase;padding:5px 12px;border-radius:999px}.nl-title{font-family:"Plus Jakarta Sans",system-ui,sans-serif;font-weight:800;font-size:26px;line-height:1.2;letter-spacing:-.5px;margin:0}.nl-title span{color:#FF6B4A}.nl-perks{display:flex;flex-wrap:wrap;gap:8px}.nl-perks span{background:rgba(255,248,241,.08);border:1px solid rgba(255,248,241,.16);border-radius:999px;padding:6px 12px;font-size:14px;font-weight:500}.nl-side{display:flex;flex-direction:column;gap:8px;position:relative}.nl-lbl{font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;opacity:.7;margin:0}.nl-code{font:inherit;font-family:"Plus Jakarta Sans",system-ui,sans-serif;font-weight:800;font-size:20px;letter-spacing:.12em;color:#14213D;background:#FFF8F1;border:2px dashed #FF6B4A;border-radius:12px;padding:10px 16px;cursor:pointer;min-height:48px}.nl-code.ok:after{content:" Copié !";font-size:12px;letter-spacing:0;color:#B83A1E}.nl-end{font-size:14px;margin:0;opacity:.9}.nl-end strong{color:#FF6B4A}@media(max-width:600px){.nl-offer{padding:20px}.nl-title{font-size:21px}}';
  document.head.appendChild(css);
  var b = document.createElement('div'); b.className = 'nl-band';
  b.innerHTML = '<a href="/tarifs#noel">🎄 <strong>Offre de Noël</strong> : −20 €/mois à vie avec le code <code>NOEL</code>, 1er mois offert, sans engagement (carte demandée) · jusqu’au 24 déc. 23h59 →</a>';
  document.body.insertBefore(b, document.body.firstChild);
  var cible = document.querySelector('.prix-carte');
  if (cible) {
    var c = document.createElement('div'); c.className = 'nl-offer'; c.id = 'noel'; c.style.cssText = 'max-width:940px;width:100%;box-sizing:border-box';
    c.innerHTML = '<div class="nl-main"><span class="nl-tag">Offre de Noël</span><p class="nl-title">−20 € par mois, <span>à vie</span>, sur votre abonnement</p><div class="nl-perks"><span>✓ 1er mois offert</span><span>✓ Sans engagement (carte demandée, rien n’est prélevé pendant l’essai)</span><span>✓ Installation faite avec vous, offerte</span></div></div>'
      + '<div class="nl-side"><p class="nl-lbl">Votre code</p><button type="button" class="nl-code" data-copy="NOEL">NOEL</button><p class="nl-end">Fin dans <strong data-fin="' + fin + '">quelques jours</strong></p></div>';
    cible.parentNode.insertBefore(c, cible);
    c.querySelector('.nl-code').addEventListener('click', function (e) { var t = e.currentTarget; try { navigator.clipboard.writeText('NOEL').then(function () { t.classList.add('ok'); setTimeout(function () { t.classList.remove('ok'); }, 1800); }); } catch (x) {} });
    var el = c.querySelector('[data-fin]');
    var tick = function () { var d = fin - Date.now(); if (d <= 0) { el.textContent = 'quelques instants'; return; } var j = Math.floor(d / 864e5), h = Math.floor(d % 864e5 / 36e5), m = Math.floor(d % 36e5 / 6e4); el.textContent = (j ? j + ' j ' : '') + h + ' h' + (j ? '' : ' ' + m + ' min'); };
    tick(); setInterval(tick, 30000);
  }
})();

/* Formulaire « Installation par téléphone » */
(function () {
  document.querySelectorAll('form.inst-form').forEach(function (f) {
    var t0 = Date.now();
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = f.querySelector('.inst-msg'), btn = f.querySelector('button[type=submit]');
      var d = {}; new FormData(f).forEach(function (v, k) { d[k] = v; });
      d.consent = f.querySelector('[name=consent]').checked; d.page = location.pathname; d.t = Date.now() - t0;
      if (!/^0[1-9]( ?[0-9]{2}){4}$/.test(String(d.telephone || '').replace(/^\+33 ?/, '0').trim().replace(/[.\-]/g, ' ').replace(/\s+/g, ' ')) && !/^0[1-9][0-9]{8}$/.test(String(d.telephone || '').replace(/[^0-9]/g, ''))) { msg.textContent = 'Indiquez un numéro de téléphone français valide.'; return; }
      if (!d.consent) { msg.textContent = 'Cochez la case pour que nous puissions vous rappeler.'; return; }
      btn.disabled = true; msg.textContent = 'Envoi…';
      fetch('https://tarrelo.app.n8n.cloud/webhook/tarrelo/installation', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) })
        .then(function () { f.innerHTML = '<p style="font-size:18px;font-weight:700;margin:0">Merci, c’est noté !</p><p style="margin:8px 0 0">Notre assistant Nicolas vous rappelle dans les 5 minutes, de jour comme de nuit, depuis le 09 78 46 63 69.</p>'; try { tarreloTrack('installation_demandee'); } catch (x) {} })
        .catch(function () { btn.disabled = false; msg.textContent = 'Un souci réseau : réessayez ou appelez le 09 78 46 63 69.'; });
    });
  });
})();

/* Accueil : scène « votre assistant prend les appels » (sphère de points, liens, cartes) */
(function () {
  var S = document.querySelector('.sc-in'); if (!S) return;
  var cv = S.querySelector('canvas'), g = cv.getContext('2d'), orb = S.querySelector('.sc-orb'), cs = S.querySelectorAll('.sc-c'), pop = S.querySelector('.sc-pop'), nb = S.querySelector('.sc-n strong');
  var calme = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var R = [['Rendez-vous pris · Mme Martin', 'Mardi à 14 h'], ['Urgence · M. Petit', 'Appel transféré'], ['Devis noté · M. Diallo', 'À rappeler à 8 h'], ['Demande notée · Mme Leroy', 'SMS envoyé']];
  var W, H, cx, cy, ray, but, P = [], i;
  for (i = 0; i < 620; i++) { var y = 1 - 2 * (i + .5) / 620, r = Math.sqrt(1 - y * y), a = i * 2.39996; P.push([Math.cos(a) * r, y, Math.sin(a) * r]); }
  function taille() {
    var b = S.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = S.clientWidth; H = S.clientHeight;
    cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    cx = orb.offsetLeft; cy = orb.offsetTop; ray = W > 480 ? 88 : 56;
    but = Array.prototype.map.call(cs, function (c) { var ic = c.querySelector('.sc-ic'); return [c.offsetLeft - 6, c.offsetTop + ic.offsetTop + ic.offsetHeight / 2]; });
  }
  var k = 0, t0 = 0, montre = false, T = 3600;
  function pt(b, u) { var x0 = cx + ray * 1.12, m = (x0 + b[0]) / 2, v = 1 - u; return [v * v * v * x0 + 3 * v * v * u * m + 3 * v * u * u * m + u * u * u * b[0], v * v * v * cy + 3 * v * v * u * cy + 3 * v * u * u * b[1] + u * u * u * b[1]]; }
  function dessine(t, e) {
    g.clearRect(0, 0, W, H);
    but.forEach(function (b, j) {
      var x0 = cx + ray * 1.12, m = (x0 + b[0]) / 2, on = !calme && j === k;
      g.beginPath(); g.moveTo(x0, cy); g.bezierCurveTo(m, cy, m, b[1], b[0], b[1]);
      g.strokeStyle = on ? 'rgba(255,107,74,.85)' : 'rgba(20,33,61,.13)'; g.lineWidth = on ? 2.2 : 1.6; g.stroke();
      if (on && e < 1000) { var q = pt(b, 1 - e / 1000); g.beginPath(); g.arc(q[0], q[1], 5, 0, 7); g.fillStyle = '#FF6B4A'; g.fill(); }
    });
    var h = g.createRadialGradient(cx, cy, 0, cx, cy, ray * 1.7); h.addColorStop(0, 'rgba(255,154,127,.34)'); h.addColorStop(1, 'rgba(255,154,127,0)');
    g.fillStyle = h; g.fillRect(cx - ray * 2, cy - ray * 2, ray * 4, ray * 4);
    var parle = !calme && e > 900 && e < 2600 ? 1 : .35, s = t / 1000, c1 = Math.cos(s * .35), s1 = Math.sin(s * .35);
    P.forEach(function (p) {
      var o = 1 + parle * (.07 * Math.sin(p[1] * 5 + s * 3.2) + .05 * Math.sin(p[0] * 6 - s * 2.4)), x = p[0] * c1 - p[2] * s1, z = p[0] * s1 + p[2] * c1, f = (z + 1) / 2;
      g.fillStyle = f > .5 ? 'rgba(194,55,15,' + (.35 + f * .6) + ')' : 'rgba(255,107,74,' + (.18 + f * .5) + ')';
      g.beginPath(); g.arc(cx + x * ray * o, cy + p[1] * ray * o, .7 + f * (ray > 60 ? 1.1 : .8), 0, 7); g.fill();
    });
  }
  function etape(n) { k = n; cs.forEach(function (c, j) { c.classList.toggle('on', j === n); }); if (n === 0) nb.textContent = '0'; montre = false; }
  function carte() { montre = true; pop.children[0].textContent = R[k][0]; pop.children[1].textContent = R[k][1]; pop.style.top = [30, 51, 24, 42][k] + '%'; pop.classList.add('on'); nb.textContent = k + 1; }
  taille(); addEventListener('resize', function () { taille(); if (calme) dessine(0, 0); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { taille(); if (calme) dessine(0, 0); });
  if (calme) { carte(); nb.textContent = R.length; dessine(0, 0); return; }
  var vu = true, run = 0;
  function image(t) {
    if (!vu || document.hidden) { run = 0; return; }
    if (!t0) t0 = t; var e = t - t0;
    if (e > T) { t0 = t; e = 0; etape((k + 1) % R.length); }
    if (e > 1000 && e < 3000 && !montre) carte();
    if (e > 3000) pop.classList.remove('on');
    dessine(t, e); run = requestAnimationFrame(image);
  }
  function lance() { if (!run && vu && !document.hidden) { t0 = 0; pop.classList.remove('on'); etape(k); run = requestAnimationFrame(image); } }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (x) { vu = x[0].isIntersecting; lance(); }).observe(S);
  document.addEventListener('visibilitychange', lance); etape(0); lance();
})();
