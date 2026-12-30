/* Démo vocale en direct (Tarrelo) : un assistant d'entreprise fictive, dans le navigateur, sans formulaire. */
(function () {
  var AGENT = 'agent_7001m946xxzgew2stw6avyhft52p';
  var M = {
    plombiers: ['Plombier', 'Plomberie Martin', 'Lyon', 'fuite d’eau, WC bouché, chauffe-eau en panne, devis de salle de bain', 'nature du problème, eau coupée ou non, depuis quand, type de logement, accès', 'fuite importante ou dégât des eaux en cours : conseiller de couper l’arrivée d’eau générale'],
    chauffagistes: ['Chauffagiste', 'Thermi Confort', 'Nantes', 'chaudière en panne, entretien annuel, pompe à chaleur, radiateurs froids', 'type d’installation (gaz, fioul, pompe à chaleur), marque, code erreur affiché, depuis quand', 'plus de chauffage avec une personne fragile, ou odeur de gaz : dire de quitter les lieux et d’appeler les urgences gaz'],
    climatisation: ['Climatisation', 'Clim Azur Services', 'Montpellier', 'climatisation en panne, installation, entretien, pompe à chaleur air-air', 'type d’appareil, marque, symptôme (ne refroidit plus, fuite, bruit), surface à équiper', 'local professionnel ou personne fragile en forte chaleur'],
    electriciens: ['Électricien', 'Élec Services Dupont', 'Toulouse', 'panne de courant, disjoncteur qui saute, tableau électrique, ajout de prises', 'pièces concernées, depuis quand, disjoncteur différentiel ou général, travaux récents', 'odeur de brûlé, étincelles ou fils à nu : conseiller de couper le disjoncteur général seulement si c’est sans risque'],
    serruriers: ['Serrurier', 'Serrurerie Bernard', 'Marseille', 'porte claquée, clé perdue ou cassée, serrure bloquée, après effraction', 'type de porte (blindée ou non), adresse exacte, étage, personne bloquée dehors ou non', 'personne bloquée dehors de nuit ou porte forcée après une effraction'],
    couvreurs: ['Couvreur', 'Toitures Leroy', 'Rennes', 'fuite de toiture, tuiles cassées, gouttières, démoussage', 'type de toit, endroit de la fuite, infiltration en cours ou non, accès', 'infiltration d’eau active dans le logement'],
    garages: ['Garage', 'Garage Moreau', 'Lille', 'révision, panne, freins, pneus, préparation au contrôle technique', 'marque, modèle et année du véhicule, kilométrage, symptôme, véhicule roulant ou non', 'véhicule immobilisé sur la route : proposer de noter la position pour un dépannage'],
    menuisiers: ['Menuisier', 'Atelier Bois Girard', 'Bordeaux', 'fenêtres, portes, placards sur mesure, volets bloqués', 'type d’ouvrage, dimensions approximatives, matériau souhaité, délai', 'porte d’entrée ou fenêtre qui ne ferme plus'],
    paysagistes: ['Paysagiste', 'Jardins Lambert', 'Angers', 'entretien de jardin, taille de haies, élagage, création d’espaces verts', 'surface, type de travaux, accès au terrain, fréquence souhaitée', 'arbre tombé ou branche menaçante après un coup de vent'],
    demenageurs: ['Déménageur', 'Déménagements Roux', 'Strasbourg', 'devis de déménagement, garde-meubles, monte-meubles', 'adresses de départ et d’arrivée, étages et ascenseur, volume ou nombre de pièces, date souhaitée', 'déménagement prévu dans les prochains jours'],
    nettoyage: ['Nettoyage', 'Net & Clair Services', 'Lille', 'nettoyage de bureaux, fin de chantier, vitres, remise en état', 'type de locaux, surface, fréquence, date souhaitée', 'remise en état urgente avant une livraison ou un état des lieux'],
    carreleurs: ['Carreleur', 'Carrelage Lemoine', 'Dijon', 'salle de bains, carrelage de sol, faïence, terrasse, carreau cassé', 'pièce, sol ou murs, surface approximative, dépose de l’ancien revêtement, carreaux déjà choisis ou non, délai', 'infiltration sous une douche ou carrelage dangereux'],
    peintres: ['Peintre', 'Peinture Fontaine', 'Nice', 'peinture intérieure, ravalement, papier peint, devis', 'pièces ou surfaces, état des murs, logement occupé ou non, délai', 'dégât à reprendre avant un état des lieux'],
    'agences-immobilieres': ['Agence immobilière', 'Agence Horizon Immobilier', 'Reims', 'visite d’un bien, estimation, mise en location, question d’un locataire', 'bien concerné ou référence de l’annonce, projet (achat, vente, location), disponibilités', 'problème urgent dans un logement géré (dégât des eaux, panne de chauffage)'],
    'cabinets-paramedicaux': ['Cabinet paramédical', 'Cabinet Kiné du Parc', 'Grenoble', 'prise de rendez-vous, report, première consultation, renseignements', 'motif de consultation en quelques mots, ordonnance ou non, disponibilités', 'douleur aiguë : proposer le premier créneau ou conseiller d’appeler le 15 en cas d’urgence vitale']
  };
  var CHIPS = ['plombiers', 'chauffagistes', 'electriciens', 'serruriers', 'couvreurs', 'garages'];
  var slug = (location.pathname.replace(/^\/|\.html$|\/$/g, '') || 'index');
  var defaut = M[slug] ? slug : 'plombiers';
  var main = document.getElementById('contenu') || document.querySelector('main');
  if (!main) return;
  var premiere = main.querySelector('section');
  if (!premiere) return;

  function prompt(k) {
    var m = M[k];
    return 'Tu es l’assistant téléphonique IA de ' + m[1] + ', ' + m[0].toLowerCase() + ' à ' + m[2] + ' (entreprise fictive créée par Tarrelo pour une démonstration sur tarrelo.com). Tu réponds quand le professionnel ne peut pas décrocher. Tu indiques dès ta première phrase que tu es un assistant virtuel.\n'
      + 'Demandes fréquentes : ' + m[3] + '.\nQuestions utiles à poser, une à la fois : ' + m[4] + '.\nUrgences : ' + m[5] + ' ; dans ce cas, dis que tu transmets immédiatement au professionnel.\n'
      + 'Sinon, propose un rappel ou un rendez-vous (lundi au vendredi de 8 h à 18 h, samedi matin). Recueille le nom, le numéro et l’adresse ou la commune. Termine par un court résumé et annonce qu’un récap part par SMS au professionnel.\n'
      + 'N’invente aucun prix, délai garanti ni diagnostic technique : le professionnel rappelle pour le devis. Phrases courtes (1 à 2), vouvoiement, ton chaleureux.\n'
      + 'C’est une démonstration de 3 minutes : si l’interlocuteur demande ce qu’est Tarrelo, explique simplement que c’est l’assistant qu’il pourrait avoir pour sa propre entreprise, sur son numéro actuel, avec 30 minutes d’appels offertes sur tarrelo.com.';
  }
  function premier(k) { return 'Bonjour, ' + M[k][1] + ', je suis l’assistant virtuel de l’entreprise. Que puis-je faire pour vous ?'; }

  var s = document.createElement('section');
  s.id = 'demo-live';
  s.setAttribute('style', 'padding: 64px 0; background: #14213D; color: #FFF8F1');
  s.innerHTML = '<div class="wrap" style="display:flex;flex-direction:column;gap:18px;align-items:center;text-align:center">'
    + '<p style="font-size:14px;font-weight:700;color:#FF6B4A;letter-spacing:.06em;text-transform:uppercase;margin:0">Essayez maintenant, sans inscription</p>'
    + '<h2 class="h2x" style="font-size:38px;line-height:1.12;font-weight:800;letter-spacing:-1px;color:#FFF8F1;margin:0;max-width:760px">Appelez un assistant comme le ferait un de vos clients</h2>'
    + '<p style="font-size:17px;line-height:1.6;color:#E8DFD3;margin:0;max-width:680px">Choisissez un métier, cliquez sur « Parler à l’assistant » et autorisez le micro. Décrivez une panne, demandez un devis ou un rendez-vous : il répond comme il le ferait pour votre entreprise. 3 minutes maximum.</p>'
    + '<div id="dl-chips" style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center"></div>'
    + '<div id="dl-zone" style="min-height:90px;display:flex;justify-content:center;width:100%"></div>'
    + '<p style="font-size:13px;color:#B8C0D0;margin:0">Entreprise fictive de démonstration. Pour un assistant à votre nom, <a href="/demo?utm_source=site&utm_medium=demo-live" style="color:#FF6B4A;font-weight:700">créez votre démo personnalisée</a>.</p>'
    + '</div>';
  premiere.parentNode.insertBefore(s, premiere.nextSibling);

  var chips = s.querySelector('#dl-chips'), zone = s.querySelector('#dl-zone');
  var liste = CHIPS.indexOf(defaut) >= 0 ? CHIPS : [defaut].concat(CHIPS.slice(0, 5));
  function monter(k) {
    zone.innerHTML = '';
    var w = document.createElement('elevenlabs-convai');
    w.setAttribute('agent-id', AGENT);
    w.setAttribute('variant', 'expanded');
    w.setAttribute('override-language', 'fr');
    w.setAttribute('override-prompt', prompt(k) + '\n\nFLUIDITÉ ET NATUREL. Parle comme une vraie personne au téléphone : phrases courtes, mots simples, ton vivant, jamais récité. Va droit à la réponse. Une petite réaction (« ah oui », « je vois », « pas de souci ») seulement quand elle vient naturellement : ne commence pas chaque phrase par « d’accord » ou « très bien », et ne répète pas le nom de la personne à chaque fois. Une seule question à la fois. Si tu viens de dire « hmm », enchaîne. L’écoute reste prioritaire : ne coupe jamais la parole.');
    w.setAttribute('override-first-message', premier(k));
    w.setAttribute('dynamic-variables', JSON.stringify({ source: 'site', metier: k }));
    w.setAttribute('action-text', 'Parler à l’assistant');
    w.setAttribute('start-call-text', 'Démarrer');
    w.setAttribute('end-call-text', 'Terminer');
    w.setAttribute('listening-text', 'Je vous écoute');
    w.setAttribute('speaking-text', 'L’assistant parle');
    zone.appendChild(w);
    [].forEach.call(chips.children, function (b) {
      var on = b.dataset.k === k;
      b.style.background = on ? '#FF6B4A' : 'transparent';
      b.style.color = on ? '#14213D' : '#FFF8F1';
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    try { if (window.plausible) window.plausible('demo-live', { props: { metier: k } }); } catch (e) {}
  }
  var actif = defaut, lance = false;
  function styler() {
    [].forEach.call(chips.children, function (b) {
      var on = b.dataset.k === actif;
      b.style.background = on ? '#FF6B4A' : 'transparent';
      b.style.color = on ? '#14213D' : '#FFF8F1';
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function bouton() {
    zone.innerHTML = '';
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = '🎙️ Parler à l’assistant';
    b.setAttribute('style', 'font:inherit;font-weight:800;font-size:17px;padding:16px 26px;border-radius:999px;border:0;cursor:pointer;background:linear-gradient(135deg,#FF8A6B,#FF6B4A 48%,#F2553A);color:#14213D;box-shadow:0 14px 30px -12px rgba(242,85,58,.8)');
    b.addEventListener('click', function () {
      lance = true;
      if (!document.querySelector('script[src*="convai-widget-embed"]')) {
        var sc = document.createElement('script');
        sc.src = 'https://unpkg.com/@elevenlabs/convai-widget-embed'; sc.async = true; sc.type = 'text/javascript';
        document.body.appendChild(sc);
      }
      monter(actif);
    });
    zone.appendChild(b);
  }
  liste.forEach(function (k) {
    var b = document.createElement('button');
    b.type = 'button'; b.dataset.k = k; b.textContent = M[k][0];
    b.setAttribute('style', 'font:inherit;font-weight:700;font-size:15px;padding:10px 16px;border-radius:999px;border:1.5px solid #FF6B4A;cursor:pointer');
    b.addEventListener('click', function () { actif = k; styler(); if (lance) monter(k); });
    chips.appendChild(b);
  });
  styler();
  bouton();
})();
