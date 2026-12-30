/* Démo instantanée : après le formulaire /demo, la conversation s'ouvre dans le navigateur dès que l'assistant est prêt. */
(function () {
  var AGENT = 'agent_4701m82nb9r1f5cscm49meg66gm6';
  var ETAT = 'https://tarrelo.app.n8n.cloud/webhook/tarrelo/demo/etat';
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  window.tarreloDemoLive = function (tel, email, entreprise) {
    var form = document.getElementById('demo-form'); if (!form) return;
    var box = document.createElement('div');
    box.id = 'demo-live-box';
    box.setAttribute('style', 'margin-top:18px;padding:24px;border-radius:18px;background:#14213D;color:#FFF8F1;display:flex;flex-direction:column;gap:12px;align-items:center;text-align:center');
    box.innerHTML = '<p style="margin:0;font-size:13px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#FF6B4A">Votre assistant</p>'
      + '<p data-titre style="margin:0;font-size:22px;font-weight:800;line-height:1.2">Préparation de l’assistant de ' + esc(entreprise || 'votre entreprise') + '…</p>'
      + '<p data-texte style="margin:0;font-size:15px;color:#E8DFD3">Nous lisons votre site et votre fiche Google pour qu’il parle comme votre entreprise. Comptez 1 à 3 minutes : restez sur cette page, la conversation s’ouvrira ici.</p>'
      + '<div data-barre style="width:100%;max-width:420px;height:6px;border-radius:99px;background:#2A3B66;overflow:hidden"><div style="width:30%;height:100%;background:#FF6B4A;border-radius:99px;animation:tdl 1.4s ease-in-out infinite alternate"></div></div>'
      + '<div data-zone style="width:100%;display:flex;justify-content:center"></div>'
      + '<style>@keyframes tdl{from{margin-left:0}to{margin-left:70%}}</style>';
    form.parentNode.insertBefore(box, form.nextSibling);
    try { box.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
    var t0 = Date.now(), fini = false;
    function suite() {
      if (fini) return;
      if (Date.now() - t0 > 5 * 60 * 1000) {
        fini = true; box.querySelector('[data-barre]').remove();
        box.querySelector('[data-titre]').textContent = 'Votre assistant arrive dans quelques minutes';
        box.querySelector('[data-texte]').textContent = 'La préparation prend un peu plus longtemps que prévu. Vous recevez un SMS et un e-mail dès qu’il est prêt : il suffira d’appeler le 01 59 13 59 95 depuis votre mobile.';
        return;
      }
      fetch(ETAT + '?t=' + encodeURIComponent(tel) + '&e=' + encodeURIComponent(email), { cache: 'no-store' })
        .then(function (r) { return r.json(); })
        .then(function (j) { if (j && j.pret) montrer(j); else setTimeout(suite, 5000); })
        .catch(function () { setTimeout(suite, 7000); });
    }
    function montrer(j) {
      fini = true;
      box.querySelector('[data-barre]').remove();
      box.querySelector('[data-titre]').textContent = 'L’assistant de ' + (j.entreprise || entreprise || 'votre entreprise') + ' est prêt';
      box.querySelector('[data-texte]').innerHTML = 'Cliquez sur « Parler à mon assistant », autorisez le micro, et faites comme un client : une panne, un devis, une urgence. Vous préférez le téléphone ? Appelez le <strong style="color:#fff">01 59 13 59 95</strong> depuis votre mobile.';
      var w = document.createElement('elevenlabs-convai');
      w.setAttribute('agent-id', AGENT);
      w.setAttribute('variant', 'expanded');
      w.setAttribute('override-language', 'fr');
      w.setAttribute('override-prompt', j.prompt + '\n\nFLUIDITÉ ET NATUREL. Parle comme une vraie personne au téléphone : phrases courtes, mots simples, ton vivant, jamais récité. Va droit à la réponse. Une petite réaction (« ah oui », « je vois », « pas de souci ») seulement quand elle vient naturellement : ne commence pas chaque phrase par « d’accord » ou « très bien », et ne répète pas le nom de la personne à chaque fois. Une seule question à la fois. Si tu viens de dire « hmm », enchaîne. L’écoute reste prioritaire : ne coupe jamais la parole.');
      w.setAttribute('override-first-message', j.accueil);
      if (j.voix) w.setAttribute('override-voice-id', j.voix);
      w.setAttribute('dynamic-variables', JSON.stringify({ demo_id: String(j.id) }));
      w.setAttribute('action-text', 'Parler à mon assistant');
      w.setAttribute('start-call-text', 'Démarrer');
      w.setAttribute('end-call-text', 'Terminer');
      w.setAttribute('listening-text', 'Je vous écoute');
      w.setAttribute('speaking-text', 'L’assistant parle');
      box.querySelector('[data-zone]').appendChild(w);
      if (!document.querySelector('script[src*="convai-widget-embed"]')) { var sc = document.createElement('script'); sc.src = 'https://unpkg.com/@elevenlabs/convai-widget-embed'; sc.async = true; document.body.appendChild(sc); }
      var cta = document.createElement('p');
      cta.setAttribute('style', 'margin:6px 0 0');
      cta.innerHTML = '<a href="/tarifs?utm_source=demo-live" style="display:inline-block;background:#FF6B4A;color:#14213D;font-weight:800;text-decoration:none;padding:13px 20px;border-radius:12px">Le brancher sur mon numéro : 30 minutes offertes</a>';
      box.appendChild(cta);
      try { if (window.plausible) window.plausible('demo-instantanee'); } catch (e) {}
    }
    setTimeout(suite, 8000);
  };
})();
