/* Parrainage : mémorise le code ?parrain= et l'ajoute aux liens de paiement Stripe */
(function () {
  var c = null;
  try { var q = new URLSearchParams(location.search).get('parrain'); if (q && /^[a-f0-9]{10}$/.test(q)) localStorage.setItem('tl_parrain', JSON.stringify({ c: q, t: Date.now() })); var s = JSON.parse(localStorage.getItem('tl_parrain') || 'null'); if (s && Date.now() - s.t < 90 * 864e5) c = s.c; } catch (e) {}
  if (!c) return;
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
  function vis(ev) {
    if (!pk) return;
    var u = 'https://tarrelo.app.n8n.cloud/webhook/tarrelo/v?pk=' + pk + '&p=' + encodeURIComponent(location.pathname.replace(/\.html$/, '') || '/') + (ev ? '&e=' + ev : '');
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
      bd.innerHTML = '✅ <strong style="color:#fff">Votre assistant est déjà configuré</strong> : il ne reste qu’à l’activer (2 minutes). Rien n’est prélevé pendant 14 jours, sans engagement, numéro conservé. <a href="/p/' + pk + '#rappel" style="color:#FF8A6B;font-weight:800">Une question ? On vous rappelle</a>';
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
  window.tarreloTrack = function (n) { send({ t: 'e', n: n, p: location.pathname.replace(/\.html$/, '') || '/' }); vis(n); };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (/^tel:/.test(h)) tarreloTrack('tel');
    else if (/buy\.stripe\.com/.test(h)) tarreloTrack('paiement');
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
    Array.prototype.slice.call(w.children, 0, 12).forEach(function (el, j) { el.style.setProperty('--d', Math.min(j, 6) * 0.07 + 's'); els.push(el); });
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

/* Bandeau test de joignabilité (toutes pages sauf test, espace client, ERP) */
(function () {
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
