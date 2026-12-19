/* Tarrelo : action unique du site « Entendre mon assistant ».
   Tout formulaire .form-entendre (entreprise, ville, contact = mobile ou e-mail) crée la fiche et ouvre la page perso,
   où l'assistant au nom de l'entreprise se prépare en une à deux minutes. */
(function () {
  'use strict';
  var API = 'https://tarrelo.app.n8n.cloud/webhook/tarrelo/entendre';
  var I = 'font:inherit;font-size:16px;min-height:48px;padding:10px 14px;border:1.5px solid #E8DFD3;border-radius:12px;background:#fff;color:#14213D;width:100%;box-sizing:border-box';
  function html(titre, sombre) {
    var c = sombre ? '#E8DFD3' : '#4A5568';
    return (titre ? '<p style="margin:0;font-weight:800;font-size:18px">' + titre + '</p>' : '')
      + '<input name="entreprise" required autocomplete="organization" placeholder="Nom de votre entreprise" aria-label="Nom de votre entreprise" style="' + I + '">'
      + '<input name="ville" autocomplete="address-level2" placeholder="Ville" aria-label="Ville" style="' + I + '">'
      + '<input name="contact" required placeholder="Votre mobile ou votre e-mail" aria-label="Votre mobile ou votre e-mail" style="' + I + '">'
      + '<input name="site_web" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">'
      + '<button type="submit" style="font:inherit;font-weight:800;font-size:17px;min-height:52px;border:0;border-radius:12px;background:#FF6B4A;color:#14213D;cursor:pointer">▶&nbsp; Entendre mon assistant</button>'
      + '<p data-msg style="margin:0;font-size:13px;line-height:1.5;color:' + c + '">Gratuit, en 1 à 2 minutes. Nous le préparons à partir de votre site et de votre fiche Google. En continuant, vous acceptez d’être recontacté à ce sujet.</p>';
  }
  function brancher(f) {
    if (f.getAttribute('data-ok')) return; f.setAttribute('data-ok', '1');
    if (!f.querySelector('[name=entreprise]')) f.innerHTML = html(f.getAttribute('data-titre') || '', f.hasAttribute('data-sombre'));
    var msg = f.querySelector('[data-msg]'), b = f.querySelector('button');
    f.addEventListener('submit', function (e) {
      e.preventDefault(); if (!f.reportValidity()) return;
      var c = String(f.contact.value || '').trim(), p = new URLSearchParams();
      p.set('entreprise', f.entreprise.value.trim()); p.set('ville', f.ville ? f.ville.value.trim() : '');
      if (c.indexOf('@') > 0) p.set('email', c); else p.set('telephone', c);
      p.set('site_web', f.site_web ? f.site_web.value : '');
      b.disabled = true; b.textContent = 'Préparation de votre assistant…';
      try { if (window.plausible) window.plausible('entendre'); } catch (x) {}
      fetch(API, { method: 'POST', body: p }).then(function (r) { return r.json(); }).then(function (j) {
        if (j && j.ok && j.url) { location.href = j.url; return; }
        throw (j && j.error) || 'Une erreur est survenue, réessayez.';
      }).catch(function (err) {
        msg.style.color = '#B83A1E'; msg.textContent = typeof err === 'string' ? err : 'Une erreur est survenue, réessayez.';
        b.disabled = false; b.innerHTML = '▶&nbsp; Entendre mon assistant';
      });
    });
  }
  function init() { Array.prototype.forEach.call(document.querySelectorAll('form.form-entendre'), brancher); }
  window.TarreloEntendre = { html: html, brancher: brancher };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
