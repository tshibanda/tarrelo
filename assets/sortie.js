/* Fenêtre de sortie Tarrelo : propose d'entendre son assistant (action unique du site) avant que le visiteur parte. */
(function () {
  var EXCLU = /^\/(espace-client|commande|merci|activer-compte|demo|test-joignabilite|stop|newsletter|calculateur|partenaires|p\/|a\/)/;
  if (EXCLU.test(location.pathname)) return;
  if (/[?&]pk=c\d+-[a-f0-9]{10}/.test(location.search)) return; // prospect identifié : fenêtre dédiée dans site.js
  var CLE = 'tr_sortie', DELAI = 14 * 24 * 3600 * 1000;
  function lire() { try { return Number(localStorage.getItem(CLE) || 0); } catch (e) { return 0; } }
  function noter() { try { localStorage.setItem(CLE, String(Date.now())); } catch (e) {} }
  if (Date.now() - lire() < DELAI) return;
  var debut = Date.now(), montre = false;

  function ouvrir(raison) {
    if (montre) return; montre = true; noter();
    var fond = document.createElement('div');
    fond.setAttribute('role', 'dialog'); fond.setAttribute('aria-modal', 'true'); fond.setAttribute('aria-labelledby', 'sortie-t');
    fond.setAttribute('style', 'position:fixed;inset:0;z-index:1000;background:rgba(20,33,61,.55);display:flex;align-items:center;justify-content:center;padding:16px;opacity:0;transition:opacity .2s');
    var I = 'font:inherit;font-size:16px;min-height:46px;padding:8px 12px;border:1.5px solid #E8DFD3;border-radius:10px;background:#fff;color:#14213D;flex:1;min-width:0';
    fond.innerHTML = '<div style="position:relative;max-width:520px;width:100%;background:#FFF8F1;color:#14213D;border-radius:22px;padding:30px 26px 24px;box-shadow:0 30px 80px -20px rgba(20,33,61,.6);font-family:\'Plus Jakarta Sans\',system-ui,Arial,sans-serif">'
      + '<button type="button" data-fermer aria-label="Fermer" style="position:absolute;top:12px;right:12px;width:38px;height:38px;border-radius:50%;border:0;background:#fff;color:#14213D;font-size:22px;line-height:1;cursor:pointer">×</button>'
      + '<p style="margin:0 0 6px;font-size:13px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#B83A1E">Avant de partir</p>'
      + '<h2 id="sortie-t" style="margin:0 0 10px;font-size:26px;line-height:1.15;font-weight:800;letter-spacing:-.5px">Écoutez votre assistant avant de partir</h2>'
      + '<p style="margin:0 0 16px;font-size:15.5px;line-height:1.55;color:#4A5568">Donnez-nous le nom de votre entreprise : en une à deux minutes, vous entendez un assistant qui décroche à votre nom.</p>'
      + '<form class="form-entendre" style="display:flex;flex-direction:column;gap:10px;position:relative"></form></div>';
    document.body.appendChild(fond);
    requestAnimationFrame(function () { fond.style.opacity = '1'; });
    var precedent = document.activeElement;
    function fermer() { fond.style.opacity = '0'; setTimeout(function () { fond.remove(); }, 200); document.removeEventListener('keydown', esc); try { precedent && precedent.focus(); } catch (e) {} }
    function esc(e) { if (e.key === 'Escape') fermer(); }
    document.addEventListener('keydown', esc);
    fond.addEventListener('click', function (e) { if (e.target === fond || e.target.hasAttribute('data-fermer')) fermer(); });
    fond.querySelector('[data-fermer]').focus();
    try { if (window.plausible) window.plausible('popup-sortie', { props: { declencheur: raison } }); } catch (e) {}
    var fe = fond.querySelector('form.form-entendre');
    if (window.TarreloEntendre) window.TarreloEntendre.brancher(fe);
    else { var sc = document.createElement('script'); sc.src = '/assets/entendre.js?v=1'; sc.onload = function () { window.TarreloEntendre && window.TarreloEntendre.brancher(fe); }; document.head.appendChild(sc); }
  }

  // Ordinateur : la souris sort par le haut de la fenêtre (vers les onglets ou la barre d'adresse), après 8 secondes sur la page.
  document.addEventListener('mouseout', function (e) {
    if (!e.relatedTarget && e.clientY <= 0 && Date.now() - debut > 8000) ouvrir('sortie');
  });
  // Mobile : après 40 secondes et une lecture d'au moins 40 % de la page, sur une remontée rapide.
  if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
    var maxY = 0, dernierY = 0, dernierT = Date.now();
    window.addEventListener('scroll', function () {
      var y = window.scrollY, h = document.documentElement.scrollHeight - window.innerHeight, t = Date.now();
      if (y > maxY) maxY = y;
      var vitesse = (dernierY - y) / Math.max(1, t - dernierT);
      if (t - debut > 40000 && h > 0 && maxY / h > 0.4 && vitesse > 1.2 && y > 200) ouvrir('remontee');
      dernierY = y; dernierT = t;
    }, { passive: true });
  }
})();
