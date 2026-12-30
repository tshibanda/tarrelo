# Contenu SEO des pages métier (enrichissement + nouvelles pages). Aucun chiffre inventé.
M = {}

M['plombiers'] = dict(
  sing='plombier', plur='plombiers',
  appels=[
    ('Fuite d’eau active', 'Vérifie que l’eau est coupée, demande où se situe la fuite et si un voisin est touché, puis vous transfère l’appel ou vous alerte tout de suite.', 'Alerte immédiate avec l’adresse et un numéro de rappel'),
    ('WC ou évacuation bouchés', 'Demande s’il y a un refoulement, l’étage, si d’autres évacuations sont touchées, et propose un créneau.', 'Demande d’intervention qualifiée, prête à planifier'),
    ('Ballon d’eau chaude en panne', 'Note le type (électrique, thermodynamique), la marque, la capacité et l’âge approximatif.', 'Diagnostic de départ pour venir avec la bonne pièce'),
    ('Devis de salle de bains', 'Recueille la surface, les travaux souhaités (douche à l’italienne, remplacement de baignoire), le délai et demande des photos.', 'Demande de devis complète, sans rappel préalable'),
    ('Recherche de fuite pour une assurance', 'Note les traces visibles, la date d’apparition, le nom de l’assureur et si un expert est déjà passé.', 'Dossier prêt pour votre visite'),
    ('Démarchage commercial', 'Prend un message court sans vous déranger.', 'Une ligne dans le récap, rien de plus'),
  ],
  questions=['L’arrivée d’eau est-elle coupée ? Savez-vous où se trouve le robinet général ?', 'La fuite vient-elle d’un tuyau, d’un raccord, d’un appareil (chauffe-eau, lave-linge) ?', 'Êtes-vous en maison ou en appartement, et à quel étage ?', 'Un voisin ou l’étage du dessous est-il touché ?', 'Êtes-vous propriétaire ou locataire, et le syndic est-il prévenu ?', 'Pouvez-vous envoyer une photo de la zone concernée ?'],
  urgences=['Fuite importante qui ne s’arrête pas, même après coupure', 'Dégât des eaux chez un voisin', 'Refoulement d’eaux usées dans le logement', 'Plus d’eau du tout dans un logement occupé'],
  saison='Les appels montent avec les premiers froids (gel des canalisations, ballons qui lâchent) et pendant les périodes de vacances, quand les clients découvrent une fuite à leur retour. C’est souvent à ces moments que vous êtes le plus pris sur les chantiers, et que chaque appel non décroché part chez un confrère.',
  faq=[('L’assistant peut-il guider le client pour couper l’eau ?', 'Oui, avec des consignes simples et sans risque : localiser et fermer le robinet d’arrêt général. Il ne donne aucun conseil technique au-delà de ce que vous avez validé.'), ('Peut-il distinguer un particulier d’un syndic ou d’une agence ?', 'Oui, il pose la question et l’indique dans le récap, ce qui vous permet de traiter en priorité vos donneurs d’ordre réguliers.'), ('Les appels d’assurance et de dégâts des eaux sont-ils bien notés ?', 'Il recueille l’assureur, la date du sinistre et la présence d’un expert, pour que vous arriviez avec un dossier complet.')],
)

M['chauffagistes'] = dict(
  sing='chauffagiste', plur='chauffagistes',
  appels=[
    ('Chaudière en panne', 'Demande la marque, le modèle, le code erreur affiché, et s’il reste de l’eau chaude ou du chauffage.', 'Diagnostic de départ pour prévoir la bonne pièce'),
    ('Entretien annuel', 'Propose un créneau, vérifie si le client est sous contrat et note l’adresse et l’accès.', 'Rendez-vous noté, ou ajouté à votre agenda en Premium'),
    ('Odeur de gaz', 'Donne les consignes de sécurité de base (ne rien allumer, aérer, couper le gaz, sortir, appeler le 112 ou Urgence Sécurité Gaz) et vous alerte.', 'Alerte immédiate'),
    ('Projet de pompe à chaleur', 'Recueille le type de logement, la surface, l’énergie actuelle et le calendrier souhaité.', 'Demande de visite technique qualifiée'),
    ('Radiateurs froids ou bruyants', 'Demande si tous les radiateurs sont concernés, la pression affichée sur la chaudière et depuis quand.', 'Premier tri entre purge simple et vraie panne'),
    ('Contrat d’entretien', 'Note les équipements, leur âge et les coordonnées pour vous permettre d’envoyer une proposition.', 'Prospect contrat prêt à rappeler'),
  ],
  questions=['Quelle est la marque et le modèle de la chaudière ou de la pompe à chaleur ?', 'Un code erreur s’affiche-t-il ? Lequel ?', 'Avez-vous encore de l’eau chaude ? Du chauffage ?', 'Quelle pression indique le manomètre ?', 'Êtes-vous sous contrat d’entretien avec nous ?', 'Y a-t-il une personne fragile dans le logement (bébé, personne âgée) ?'],
  urgences=['Odeur de gaz', 'Plus de chauffage avec une personne fragile en plein hiver', 'Fuite d’eau sur la chaudière', 'Mise en sécurité répétée de l’appareil'],
  saison='La relance du chauffage à l’automne et les vagues de froid concentrent les pannes, alors que les entretiens annuels remplissent déjà vos journées. Un assistant qui trie l’urgent du reste vous évite de passer vos soirées à rappeler, et les entretiens se planifient pendant que vous êtes chez un client.',
  faq=[('Peut-il gérer mes clients sous contrat différemment ?', 'Oui. Vous lui indiquez comment traiter les clients sous contrat (priorité, délai annoncé), et il pose la question à chaque appel.'), ('Connaît-il les marques que j’entretiens ?', 'Il connaît celles que vous lui indiquez et peut dire au client si son appareil fait partie de ce que vous suivez, sans jamais inventer.'), ('Et pour les projets de pompe à chaleur ?', 'Il qualifie la demande (logement, surface, énergie actuelle, délai) et vous la transmet pour une visite technique. Il ne promet aucune aide financière à votre place.')],
)

M['couvreurs'] = dict(
  sing='couvreur', plur='couvreurs',
  appels=[
    ('Fuite de toiture', 'Demande où l’eau entre, depuis quand, si elle coule en ce moment et le type de couverture.', 'Demande d’intervention qualifiée, urgence repérée'),
    ('Tuiles envolées après un coup de vent', 'Vérifie s’il y a un danger pour les passants, si la zone est sécurisée et le nombre de tuiles concernées.', 'Alerte prioritaire avec l’adresse'),
    ('Devis de rénovation de toiture', 'Note la surface approximative, le matériau (tuiles, ardoises, bac acier), l’isolation et le délai souhaité.', 'Demande de devis complète'),
    ('Démoussage et entretien', 'Recueille le type de toiture, la hauteur et la période souhaitée.', 'Rendez-vous de visite à caler'),
    ('Gouttières et zinguerie', 'Demande la longueur approximative, le matériau et s’il y a un débordement.', 'Demande prête à chiffrer'),
    ('Déclaration de sinistre', 'Note le nom de l’assureur, la date de l’événement et si un expert est prévu.', 'Dossier d’assurance prêt'),
  ],
  questions=['L’eau entre-t-elle en ce moment à l’intérieur ?', 'De quel type est votre couverture : tuiles, ardoises, bac acier, zinc ?', 'Combien d’étages compte la maison ?', 'Des tuiles ou des éléments menacent-ils de tomber sur la voie publique ?', 'Avez-vous déclaré le sinistre à votre assurance ?', 'Pouvez-vous envoyer des photos prises du sol ?'],
  urgences=['Infiltration active pendant la pluie', 'Tuiles ou éléments qui menacent de tomber', 'Toiture ouverte après une tempête', 'Chute d’arbre sur le toit'],
  saison='Après une tempête ou un gros orage, tous les clients de votre secteur appellent le même jour, pendant que vous êtes déjà sur un toit. L’assistant absorbe ce pic : il trie les vraies urgences, note toutes les demandes et vous envoie la liste complète.',
  faq=[('Peut-il gérer un afflux d’appels après une tempête ?', 'Oui, il décroche tous les appels en parallèle, priorise les mises en danger et vous envoie un récap par appel.'), ('Il ne promet pas de date d’intervention ?', 'Non, sauf si vous lui indiquez un délai type. Par défaut, il annonce que l’équipe rappelle pour fixer le créneau.'), ('Les photos sont-elles possibles ?', 'Il invite le client à envoyer ses photos par e-mail ou SMS au contact que vous lui indiquez.')],
)

M['electriciens'] = dict(
  sing='électricien', plur='électriciens',
  appels=[
    ('Panne de courant totale', 'Demande si le disjoncteur général a sauté, si les voisins sont aussi coupés et s’il y a une odeur de brûlé.', 'Tri entre panne réseau et panne interne'),
    ('Disjoncteur qui saute', 'Note quand cela arrive (appareil précis, pluie, nuit) et l’âge de l’installation.', 'Diagnostic de départ'),
    ('Mise aux normes avant vente', 'Recueille le type de logement, l’année de construction et si un diagnostic a été réalisé.', 'Demande de devis qualifiée'),
    ('Borne de recharge', 'Demande le véhicule, l’emplacement du stationnement et la distance au tableau.', 'Demande de visite technique'),
    ('Rénovation électrique', 'Note la surface, le nombre de pièces et le calendrier du chantier.', 'Projet prêt à chiffrer'),
    ('Odeur de brûlé ou étincelles', 'Donne la consigne de couper le courant au disjoncteur général si possible sans danger, et vous alerte.', 'Alerte immédiate'),
  ],
  questions=['Tout le logement est-il coupé, ou seulement une partie ?', 'Vos voisins ont-ils aussi perdu le courant ?', 'Le disjoncteur général ou un disjoncteur divisionnaire a-t-il sauté ?', 'Sentez-vous une odeur de brûlé ou voyez-vous des traces noires ?', 'De quand date votre installation ?', 'S’agit-il d’un logement, d’un commerce ou d’un local professionnel ?'],
  urgences=['Odeur de brûlé, fumée ou étincelles', 'Panne totale avec équipement médical à domicile', 'Commerce privé de courant', 'Fil dénudé accessible'],
  saison='Les appels de dépannage augmentent avec l’hiver (chauffage électrique sollicité) et les orages, tandis que les chantiers de rénovation vous occupent toute la journée. L’assistant laisse vos clients expliquer leur problème en détail, et vous rappelez en sachant déjà quoi apporter.',
  faq=[('Donne-t-il des conseils techniques au client ?', 'Uniquement une consigne de sécurité simple : couper au disjoncteur général si c’est possible sans danger. Aucun conseil de réparation.'), ('Peut-il distinguer une coupure du réseau d’une panne chez le client ?', 'Il pose la question des voisins et du disjoncteur, ce qui permet souvent de faire ce tri dès l’appel.'), ('Gère-t-il les demandes de bornes de recharge ?', 'Oui, il recueille les informations utiles à votre visite technique (véhicule, stationnement, distance au tableau).')],
)

M['serruriers'] = dict(
  sing='serrurier', plur='serruriers',
  appels=[
    ('Porte claquée', 'Demande si une clé est à l’intérieur, le type de porte (simple, blindée) et l’adresse exacte.', 'Intervention urgente qualifiée'),
    ('Clés perdues ou volées', 'Note le type de serrure, s’il faut changer le cylindre et si une plainte a été déposée en cas de vol.', 'Demande prête, avec la bonne pièce à prévoir'),
    ('Effraction', 'Vérifie que la personne est en sécurité, l’invite à prévenir la police si besoin et note les dégâts visibles.', 'Alerte prioritaire'),
    ('Changement de serrure', 'Demande le nombre de points, la marque si elle est connue et le niveau de sécurité souhaité.', 'Demande de devis complète'),
    ('Blindage de porte', 'Recueille le type de porte, l’étage et les contraintes de copropriété.', 'Rendez-vous de visite à caler'),
    ('Demande de prix', 'Donne uniquement les tarifs que vous avez validés (déplacement, ouverture simple) et annonce un devis avant intervention.', 'Client informé, sans mauvaise surprise'),
  ],
  questions=['La porte est-elle claquée ou fermée à clé ?', 'Y a-t-il quelqu’un à l’intérieur, un enfant ou une personne fragile ?', 'Votre porte est-elle blindée ? Combien de points de fermeture ?', 'Êtes-vous propriétaire ou locataire du logement ?', 'Quelle est l’adresse exacte, avec le code d’accès et l’étage ?', 'Avez-vous déposé plainte (en cas de vol ou d’effraction) ?'],
  urgences=['Enfant ou personne fragile enfermé ou bloqué dehors', 'Effraction en cours ou porte fracturée', 'Commerce impossible à fermer le soir', 'Personne bloquée dehors la nuit'],
  saison='Les appels arrivent à toute heure, souvent le soir et le week-end, et la confiance se joue dès les premières secondes : face aux arnaques du secteur, un accueil clair, au nom de votre entreprise, qui annonce un devis avant intervention, rassure immédiatement le client.',
  faq=[('Peut-il annoncer un prix au téléphone ?', 'Uniquement les tarifs que vous lui avez donnés. Sinon, il annonce qu’un devis est établi avant toute intervention, ce qui rassure le client.'), ('Gère-t-il les appels de nuit ?', 'Oui, 24 h/24. Vous décidez de ce qui doit vous être transféré la nuit et de ce qui peut attendre le matin.'), ('Comment évite-t-il de faire croire à une arnaque ?', 'Il se présente au nom de votre entreprise, annonce qu’il est l’assistant virtuel, et ne donne que des informations que vous avez validées.')],
)

M['garages'] = dict(
  sing='garagiste', plur='garages et carrossiers',
  appels=[
    ('Prise de rendez-vous révision', 'Demande la marque, le modèle, le kilométrage et propose un créneau.', 'Rendez-vous noté, ou dans votre agenda en Premium'),
    ('Voiture qui ne démarre pas', 'Note les symptômes (voyant, bruit, batterie), l’adresse du véhicule et s’il faut un dépannage.', 'Demande qualifiée, prête à traiter'),
    ('Suivi de réparation', 'Prend le nom et l’immatriculation, et vous transmet la demande de nouvelles.', 'Liste des clients à rappeler'),
    ('Devis carrosserie', 'Recueille la zone abîmée, la présence d’un sinistre déclaré et l’assureur.', 'Demande de devis complète'),
    ('Pneus et contrôle technique', 'Demande les dimensions des pneus ou la date du contrôle, et propose un créneau.', 'Rendez-vous rapide'),
    ('Horaires et accès', 'Répond avec vos horaires et votre adresse.', 'Aucune interruption pour une question simple'),
  ],
  questions=['Quels sont la marque, le modèle et l’immatriculation du véhicule ?', 'Quel est le kilométrage approximatif ?', 'Un voyant est-il allumé ? Lequel ?', 'Le véhicule roule-t-il, ou faut-il le remorquer ?', 'Le sinistre est-il déclaré à votre assurance ?', 'Quel jour pouvez-vous déposer le véhicule ?'],
  urgences=['Véhicule en panne sur la voie publique', 'Client bloqué loin de chez lui', 'Véhicule professionnel immobilisé', 'Problème de freinage signalé'],
  saison='Les départs en vacances, les premiers froids (batteries, pneus hiver) et les rappels de contrôle technique créent des pics d’appels pendant que vous êtes au pont. L’assistant prend les rendez-vous et les questions de suivi, et vos mécaniciens restent concentrés.',
  faq=[('Peut-il répondre aux clients qui demandent où en est leur voiture ?', 'Il note la demande avec le nom et l’immatriculation et vous la transmet. En Premium, le suivi de dossier client permet d’aller plus loin.'), ('Gère-t-il les rendez-vous de pneus et de révision ?', 'Oui, il propose des créneaux selon les règles que vous fixez, et les ajoute à votre agenda en Premium.'), ('Et les demandes de dépannage ?', 'Il qualifie la situation (lieu, véhicule, symptômes) et vous la transfère tout de suite si vous le souhaitez.')],
)

M['peintres'] = dict(
  sing='peintre', plur='peintres en bâtiment',
  appels=[
    ('Devis peinture intérieure', 'Recueille le nombre de pièces, la surface approximative, l’état des murs et le délai souhaité.', 'Demande de devis complète'),
    ('Ravalement de façade', 'Note le type de façade, la hauteur, la copropriété éventuelle et l’accès.', 'Visite technique à caler'),
    ('Rénovation après dégât des eaux', 'Demande l’assureur, la date du sinistre et si l’expertise est faite.', 'Dossier d’assurance prêt'),
    ('Pose de revêtements', 'Note le type de revêtement (papier peint, toile de verre, sol) et la surface.', 'Demande qualifiée'),
    ('Relance d’un devis envoyé', 'Prend le nom et la référence, et vous transmet la question.', 'Client chaud à rappeler en priorité'),
    ('Disponibilités', 'Annonce le délai que vous lui avez indiqué, sans rien promettre de plus.', 'Client informé'),
  ],
  questions=['Combien de pièces, et quelle surface approximative ?', 'Les murs sont-ils en bon état ou faut-il reboucher, enduire ?', 'Le logement sera-t-il occupé pendant les travaux ?', 'Est-ce un particulier, une copropriété ou un professionnel ?', 'Pour quand souhaitez-vous les travaux ?', 'Pouvez-vous envoyer quelques photos ?'],
  urgences=['Remise en état urgente avant une location ou une vente', 'Dégât des eaux à reprendre rapidement', 'Chantier en cours avec une question bloquante', 'Client professionnel avec une date imposée'],
  saison='Le printemps et l’été concentrent les demandes de façade et de rénovation, et vous êtes sur l’échelle quand le téléphone sonne. L’assistant recueille tout ce qu’il faut pour chiffrer, et vous rappelez avec un devis presque prêt.',
  faq=[('Peut-il prendre une demande de devis complète ?', 'Oui : pièces, surface, état des supports, délai, type de client et photos à envoyer.'), ('Annonce-t-il mes délais ?', 'Seulement ceux que vous lui indiquez, et vous pouvez les modifier à tout moment dans votre espace client.'), ('Peut-il traiter les relances de devis ?', 'Il note la demande et la signale dans le récap : ce sont souvent les clients les plus proches de signer.')],
)

M['agences-immobilieres'] = dict(
  sing='agent immobilier', plur='agences immobilières',
  appels=[
    ('Demande de visite', 'Note le bien concerné (référence ou adresse), les disponibilités et la situation de l’acheteur.', 'Demande de visite qualifiée'),
    ('Estimation d’un bien', 'Recueille le type de bien, la surface, la commune et le projet du vendeur.', 'Prospect vendeur prêt à rappeler'),
    ('Question d’un locataire', 'Note le logement, l’objet de la demande et son urgence.', 'Demande transmise au bon gestionnaire'),
    ('Sinistre en gestion locative', 'Vérifie s’il y a urgence (fuite, panne, effraction) et vous alerte.', 'Alerte prioritaire'),
    ('Disponibilité d’une annonce', 'Répond avec les informations que vous lui avez données, sinon prend les coordonnées.', 'Acheteur noté, rien n’est perdu'),
    ('Démarchage', 'Prend un message court.', 'Une ligne dans le récap'),
  ],
  questions=['Quel bien vous intéresse : référence de l’annonce ou adresse ?', 'Êtes-vous acheteur, vendeur ou locataire ?', 'Votre financement est-il déjà étudié ?', 'Quelles sont vos disponibilités pour une visite ?', 'Pour une estimation : type de bien, surface et commune ?', 'Pour un locataire : quel logement et quel problème ?'],
  urgences=['Dégât des eaux dans un logement géré', 'Locataire sans chauffage en hiver', 'Effraction dans un bien géré', 'Vendeur pressé par une date'],
  saison='Les appels arrivent quand vous êtes en visite ou en rendez-vous de signature, et le soir, quand les particuliers regardent les annonces. Un appel vendeur manqué peut être un mandat signé ailleurs : l’assistant note chaque demande d’estimation et chaque acheteur.',
  faq=[('Peut-il répondre sur une annonce précise ?', 'Oui, avec les informations que vous lui donnez. Sinon, il note la demande et les coordonnées pour un rappel.'), ('Distingue-t-il acheteurs, vendeurs et locataires ?', 'Oui, il pose la question dès le début et adapte les informations qu’il recueille.'), ('Peut-il gérer les urgences de gestion locative ?', 'Il repère les situations urgentes que vous définissez et vous les transfère ou vous alerte immédiatement.')],
)

M['cabinets-paramedicaux'] = dict(
  sing='praticien', plur='cabinets paramédicaux',
  appels=[
    ('Prise de rendez-vous', 'Propose les créneaux selon vos règles et note le motif en quelques mots.', 'Rendez-vous noté, ou dans votre agenda en Premium'),
    ('Annulation ou report', 'Note la demande et le créneau libéré.', 'Agenda à jour, créneau réattribuable'),
    ('Premier rendez-vous', 'Recueille les informations administratives que vous avez définies (ordonnance, mutuelle).', 'Dossier de première visite prêt'),
    ('Questions pratiques', 'Répond avec vos horaires, votre adresse, l’accès et les modalités que vous avez validées.', 'Aucune interruption pendant les séances'),
    ('Demande médicale', 'Ne donne aucun avis médical et oriente vers le 15 ou le 112 en cas d’urgence vitale.', 'Message transmis au praticien'),
    ('Demande d’un confrère', 'Prend le message et l’indique en priorité.', 'Message prioritaire'),
  ],
  questions=['S’agit-il d’un premier rendez-vous ou d’un suivi ?', 'Avez-vous une prescription ?', 'Quels jours et quelles heures vous conviennent ?', 'Souhaitez-vous annuler ou déplacer un rendez-vous existant ?', 'Quel numéro pour vous rappeler ?', 'Comment avez-vous connu le cabinet ?'],
  urgences=['Urgence vitale décrite : orientation immédiate vers le 15 ou le 112', 'Patient qui ne peut pas venir à un rendez-vous du jour', 'Demande d’un médecin prescripteur', 'Problème d’accès au cabinet'],
  saison='Pendant une séance, vous ne pouvez pas décrocher, et un patient qui tombe sur la messagerie prend souvent rendez-vous ailleurs. L’assistant gère les prises et reports de rendez-vous et vous laisse vous consacrer à vos patients.',
  faq=[('Donne-t-il des conseils médicaux ?', 'Jamais. Il gère l’accueil et les rendez-vous, et oriente vers le 15 ou le 112 si l’appelant décrit une urgence vitale.'), ('Peut-il gérer les annulations ?', 'Oui, il note l’annulation ou le report et le créneau libéré, ce qui vous permet de le réattribuer.'), ('Les informations des patients sont-elles protégées ?', 'Les échanges sont limités aux informations nécessaires au rendez-vous, et vous restez maître de ce qui est demandé. Voir notre politique de confidentialité.')],
)

M['autres-metiers'] = dict(
  sing='professionnel', plur='autres métiers',
  appels=[
    ('Demande de rendez-vous', 'Propose un créneau selon vos règles et note le motif.', 'Rendez-vous noté'),
    ('Demande de devis', 'Recueille les informations nécessaires à votre chiffrage.', 'Demande complète'),
    ('Question pratique', 'Répond avec vos horaires, vos services et votre zone.', 'Aucune interruption'),
    ('Urgence', 'Repère les cas que vous avez définis comme urgents et vous transfère l’appel.', 'Alerte immédiate'),
    ('Suivi d’une commande ou d’un dossier', 'Note la référence et la question.', 'Client à rappeler, avec le contexte'),
    ('Démarchage', 'Prend un message court.', 'Une ligne dans le récap'),
  ],
  questions=['Quel est l’objet de votre appel ?', 'Où se situe votre demande (commune, adresse) ?', 'Pour quand en avez-vous besoin ?', 'Êtes-vous déjà client ?', 'Quel numéro pour vous rappeler ?', 'Avez-vous une référence de dossier ou de devis ?'],
  urgences=['Les situations que vous définissez vous-même', 'Client professionnel bloqué', 'Demande à traiter dans la journée', 'Appel d’un partenaire régulier'],
  saison='Quel que soit votre métier, les appels arrivent quand vous êtes occupé. L’assistant s’adapte à votre activité : vous lui décrivez vos services, votre zone et vos règles, il les applique à chaque appel.',
  faq=[('Mon métier n’est pas dans la liste, ça marche quand même ?', 'Oui. L’assistant est configuré avec vos propres informations : services, zone, horaires, ce qui est urgent pour vous.'), ('Puis-je l’essayer avant de m’engager ?', 'Oui, la démo est gratuite et prête en quelques minutes, puis vous avez 30 minutes d’appels offertes, sans engagement (carte demandée).'), ('Et si je travaille seul ?', 'C’est justement le cas le plus fréquent : l’assistant joue le rôle d’une secrétaire, au nom de votre entreprise.')],
)

# ---------- Nouvelles pages ----------
NEW = {}
NEW['climatisation'] = dict(
  sing='climaticien', plur='climaticiens et installateurs de pompes à chaleur', menu='Climatisation et PAC',
  title='Assistant téléphonique IA pour climaticiens et pompes à chaleur | Tarrelo',
  desc='Tarrelo décroche quand vous êtes sur une installation : pannes de clim et de PAC qualifiées, demandes de devis et entretiens notés, récap par SMS. Dès 69 €/mois.',
  eyebrow='Climatisation et pompes à chaleur', h1='Vous installez une PAC. Un client appelle pour une clim en panne. Tarrelo décroche.',
  lead='Pannes en pleine canicule, projets de pompe à chaleur, contrats d’entretien : votre assistant IA répond à chaque appel, qualifie la demande avec les bonnes questions techniques et vous envoie un récap clair.',
  pains=[('Les pics de chaleur et de froid', 'Quand il fait très chaud ou très froid, tout le monde appelle en même temps, et vous êtes déjà en intervention.'), ('Des projets qui demandent du temps', 'Une demande de pompe à chaleur mérite des questions précises. Au téléphone, entre deux chantiers, c’est impossible.'), ('Les entretiens à caler', 'Les contrats d’entretien génèrent des dizaines d’appels de planification qui coupent vos journées.')],
  does=['Qualifie les pannes : marque, type d’équipement (split, gainable, PAC air-eau), code erreur', 'Recueille les projets : surface, logement, énergie actuelle, calendrier', 'Propose les créneaux d’entretien selon vos règles', 'Repère les urgences que vous définissez et vous les transfère', 'Répond aux questions courantes avec vos informations, sans rien inventer'],
  ex=[('Client', 'Bonjour, ma pompe à chaleur affiche un code erreur et ne chauffe plus.'), ('Tarrelo', 'Je vais noter tout ça pour le technicien. Quelle est la marque de votre pompe à chaleur, et quel code s’affiche ?'), ('Client', 'C’est une Daikin, ça affiche U4.'), ('Tarrelo', 'Merci. Avez-vous encore de l’eau chaude, et y a-t-il une personne fragile dans le logement ?')],
  sms='PAC en panne · M. Leroy · Daikin, code U4 · plus de chauffage · eau chaude OK · rappeler aujourd’hui',
  appels=[('Climatisation en panne', 'Demande la marque, le type (split, gainable, réversible), le code erreur et depuis quand.', 'Diagnostic de départ'), ('PAC qui ne chauffe plus', 'Note la marque, le modèle, le code erreur, l’eau chaude disponible et la présence d’une personne fragile.', 'Demande prioritaire si nécessaire'), ('Projet de pompe à chaleur', 'Recueille le type de logement, la surface, l’énergie actuelle, le budget et le délai.', 'Demande de visite technique qualifiée'), ('Projet de climatisation', 'Demande le nombre de pièces, la surface et les contraintes de copropriété.', 'Demande de devis complète'), ('Entretien annuel', 'Propose un créneau et vérifie si le client est sous contrat.', 'Rendez-vous noté'), ('Fuite de fluide ou bruit anormal', 'Conseille d’arrêter l’appareil et vous alerte.', 'Alerte rapide')],
  questions=['Quelle est la marque et le modèle de votre équipement ?', 'Est-ce une climatisation, une pompe à chaleur air-air ou air-eau ?', 'Un code erreur s’affiche-t-il ?', 'Depuis quand le problème est-il apparu ?', 'L’équipement est-il sous garantie ou sous contrat d’entretien ?', 'Y a-t-il une personne fragile dans le logement ?'],
  urgences=['Plus de chauffage avec une personne fragile en hiver', 'Climatisation à l’arrêt avec une personne fragile en canicule', 'Local professionnel ou salle informatique sans refroidissement', 'Fuite d’eau importante sur l’unité'],
  saison='Les vagues de chaleur et les grands froids créent des pics d’appels très courts et très intenses. L’assistant les absorbe sans saturer, et vous traitez les demandes dans l’ordre de priorité.',
  faq=[('Connaît-il les marques que j’installe ?', 'Il connaît celles que vous lui indiquez et peut le dire au client, sans jamais inventer.'), ('Peut-il parler des aides financières ?', 'Non, il ne promet aucune aide : il note la question et vous laisse y répondre.'), ('Combien ça coûte ?', 'Standard à 69 €/mois, Premium à 99 €/mois, 30 minutes d’appels offertes, sans engagement (carte demandée).')],
)
NEW['menuisiers'] = dict(
  sing='menuisier', plur='menuisiers', menu='Menuisiers',
  title='Assistant téléphonique IA pour menuisiers | Tarrelo',
  desc='Tarrelo décroche quand vous êtes à l’atelier ou en pose : demandes de fenêtres, portes et agencements qualifiées, rendez-vous notés, récap par SMS. Dès 69 €/mois.',
  eyebrow='Menuisiers', h1='Vous êtes en pose. Un client veut changer ses fenêtres. Tarrelo décroche.',
  lead='Fenêtres, portes, volets, cuisines, dressings sur mesure : chaque demande mérite des questions précises. Votre assistant IA les pose pour vous et vous envoie un récap complet.',
  pains=[('Les machines qui tournent', 'À l’atelier, impossible d’entendre le téléphone, encore moins de prendre des notes.'), ('Des demandes longues à qualifier', 'Dimensions, matériaux, pose en rénovation ou en neuf : un vrai devis demande du temps au téléphone.'), ('Les relances de chantier', 'Les clients appellent pour savoir où en est leur commande au moment où vous posez une porte.')],
  does=['Qualifie les demandes : type d’ouvrage, matériau, dimensions approximatives, nombre', 'Note le logement, l’accès et le délai souhaité', 'Propose un rendez-vous de prise de cotes selon vos règles', 'Prend les demandes de suivi de commande avec la référence', 'Répond aux questions courantes avec vos informations'],
  ex=[('Client', 'Bonjour, je voudrais un devis pour remplacer mes fenêtres.'), ('Tarrelo', 'Avec plaisir. Combien de fenêtres souhaitez-vous remplacer, et en quel matériau : PVC, aluminium ou bois ?'), ('Client', 'Six fenêtres, plutôt en alu.'), ('Tarrelo', 'C’est noté. Les fenêtres actuelles sont-elles en simple vitrage, et vous êtes en maison ou en appartement ?')],
  sms='Devis fenêtres · Mme Dubois · 6 fenêtres alu · remplacement simple vitrage · maison · prise de cotes à caler',
  appels=[('Remplacement de fenêtres', 'Demande le nombre, le matériau souhaité, le vitrage actuel et le type de logement.', 'Demande de devis qualifiée'), ('Porte d’entrée', 'Note le matériau, le niveau de sécurité attendu et les dimensions si connues.', 'Demande complète'), ('Agencement sur mesure', 'Recueille la pièce, l’usage (dressing, cuisine, bibliothèque) et le budget indicatif.', 'Rendez-vous de conception à caler'), ('Volets et stores', 'Demande le type (battants, roulants), la motorisation et le nombre.', 'Demande prête à chiffrer'), ('Suivi de commande', 'Prend le nom et la référence du devis.', 'Client à rappeler avec le contexte'), ('Réparation', 'Note le problème (porte qui frotte, fenêtre bloquée) et l’urgence.', 'Intervention à planifier')],
  questions=['Quel type d’ouvrage : fenêtres, portes, volets, agencement ?', 'Combien d’éléments, et quelles dimensions approximatives ?', 'Quel matériau souhaitez-vous ?', 'S’agit-il d’une rénovation ou d’une construction neuve ?', 'Êtes-vous en maison ou en appartement, et à quel étage ?', 'Pour quand souhaitez-vous les travaux ?'],
  urgences=['Porte d’entrée qui ne ferme plus', 'Fenêtre cassée après une effraction', 'Vitre brisée par les intempéries', 'Chantier en cours avec une question bloquante'],
  saison='Les projets de rénovation se décident souvent au printemps et à la rentrée, et les demandes arrivent pendant que vous êtes en pose. L’assistant recueille les informations nécessaires à la prise de cotes, et vous rappelez avec un dossier clair.',
  faq=[('Peut-il prendre une demande de devis complète ?', 'Oui : type d’ouvrage, matériau, nombre, dimensions approximatives, logement et délai.'), ('Annonce-t-il des prix ?', 'Seulement ceux que vous lui donnez. Sinon, il propose un rendez-vous de prise de cotes.'), ('Combien ça coûte ?', 'Standard à 69 €/mois, Premium à 99 €/mois, 30 minutes d’appels offertes, sans engagement (carte demandée).')],
)
NEW['paysagistes'] = dict(
  sing='paysagiste', plur='paysagistes', menu='Paysagistes',
  title='Assistant téléphonique IA pour paysagistes | Tarrelo',
  desc='Tarrelo décroche quand vous êtes au jardin : demandes d’entretien et de création qualifiées, rendez-vous notés, récap par SMS. Dès 69 €/mois, sans engagement.',
  eyebrow='Paysagistes et entretien d’espaces verts', h1='La tondeuse tourne. Un client appelle pour un devis. Tarrelo décroche.',
  lead='Entretien régulier, élagage, création de jardin, clôtures : votre assistant IA répond à chaque appel, pose les bonnes questions et vous envoie un récap clair, même en pleine saison.',
  pains=[('Le bruit des machines', 'Tondeuse, taille-haie, souffleur : vous n’entendez pas le téléphone, et le client rappelle ailleurs.'), ('Le rush du printemps', 'Toutes les demandes arrivent en même temps, au moment où votre planning est déjà plein.'), ('Des devis à qualifier', 'Surface, accès, évacuation des déchets : il faut du temps pour bien comprendre une demande.')],
  does=['Qualifie les demandes : type de prestation, surface, accès pour le matériel', 'Note la fréquence souhaitée pour les contrats d’entretien', 'Propose une visite de chiffrage selon vos règles', 'Indique les prestations que vous faites, et celles que vous ne faites pas', 'Répond avec votre zone d’intervention'],
  ex=[('Client', 'Bonjour, il faudrait tailler une grande haie et tondre le jardin.'), ('Tarrelo', 'Bien sûr. Quelle est la longueur approximative de la haie, et sa hauteur ?'), ('Client', 'Une trentaine de mètres, deux mètres de haut à peu près.'), ('Tarrelo', 'Merci. Souhaitez-vous que les déchets verts soient évacués, et est-ce une prestation ponctuelle ou un entretien régulier ?')],
  sms='Devis taille + tonte · M. Garnier · haie 30 m, 2 m de haut · évacuation des déchets · visite à caler',
  appels=[('Entretien régulier', 'Demande la surface, la fréquence souhaitée et les prestations (tonte, taille, désherbage).', 'Prospect contrat qualifié'), ('Taille de haies', 'Recueille la longueur, la hauteur et l’évacuation des déchets.', 'Demande prête à chiffrer'), ('Élagage ou abattage', 'Note la hauteur de l’arbre, la proximité des habitations et des lignes.', 'Visite technique à caler'), ('Création de jardin', 'Demande la surface, le projet et le budget indicatif.', 'Rendez-vous de conception'), ('Clôtures et terrasses', 'Recueille les dimensions et les matériaux souhaités.', 'Demande de devis complète'), ('Arbre tombé', 'Vérifie s’il y a un danger et vous alerte.', 'Alerte prioritaire')],
  questions=['Quelle prestation souhaitez-vous : entretien, taille, élagage, création ?', 'Quelle surface approximative ?', 'L’accès permet-il de passer avec du matériel ?', 'Faut-il évacuer les déchets verts ?', 'Ponctuel ou entretien régulier ?', 'Quelle est l’adresse du terrain ?'],
  urgences=['Arbre tombé ou menaçant de tomber', 'Branches sur une ligne électrique (orientation vers le gestionnaire du réseau)', 'Accès bloqué après une tempête', 'Client professionnel avec un événement daté'],
  saison='Le printemps concentre l’essentiel des demandes, puis l’automne avec les tailles et l’élagage. L’assistant prend toutes les demandes pendant que vous travaillez, et vous les traitez quand vous posez vos outils.',
  faq=[('Peut-il proposer des contrats d’entretien ?', 'Il recueille la fréquence et les prestations souhaitées, et vous transmet la demande pour votre proposition.'), ('Sait-il ce que je ne fais pas ?', 'Oui, si vous le lui indiquez : il le dit poliment au client, sans perdre votre temps.'), ('Combien ça coûte ?', 'Standard à 69 €/mois, Premium à 99 €/mois, 30 minutes d’appels offertes, sans engagement (carte demandée).')],
)
NEW['demenageurs'] = dict(
  sing='déménageur', plur='déménageurs', menu='Déménageurs',
  title='Assistant téléphonique IA pour déménageurs | Tarrelo',
  desc='Tarrelo décroche pendant vos déménagements : demandes de devis qualifiées (volume, étages, dates), visites notées, récap par SMS. Dès 69 €/mois, sans engagement.',
  eyebrow='Déménageurs', h1='Vos équipes portent un piano au 4e. Un client appelle pour un devis. Tarrelo décroche.',
  lead='Volume, étages, ascenseur, date : un devis de déménagement se joue sur des détails. Votre assistant IA pose toutes les questions et vous transmet une demande prête à chiffrer.',
  pains=[('Les équipes sur le terrain', 'Pendant un déménagement, personne n’est disponible pour répondre au téléphone.'), ('Des devis longs à préparer', 'Volume, accès, objets fragiles : sans ces informations, impossible de chiffrer.'), ('Les dates qui se jouent vite', 'Un client qui déménage dans trois semaines appelle plusieurs entreprises le même jour.')],
  does=['Recueille les adresses de départ et d’arrivée, étages et ascenseurs', 'Note le volume estimé ou le nombre de pièces', 'Repère les objets particuliers (piano, coffre-fort, œuvres)', 'Note la date souhaitée et la flexibilité', 'Propose une visite technique selon vos règles'],
  ex=[('Client', 'Bonjour, je déménage fin janvier, je voudrais un devis.'), ('Tarrelo', 'Avec plaisir. Quelle est la ville de départ et celle d’arrivée ?'), ('Client', 'De Lyon à Grenoble, un trois pièces.'), ('Tarrelo', 'C’est noté. À quel étage êtes-vous au départ et à l’arrivée, et y a-t-il un ascenseur ?')],
  sms='Devis déménagement · Mme Roche · Lyon → Grenoble · T3 · fin janvier · étages à confirmer · visite à proposer',
  appels=[('Devis de déménagement', 'Recueille les villes, le logement, les étages, l’ascenseur et la date.', 'Demande prête à chiffrer'), ('Visite technique', 'Propose un créneau selon vos règles.', 'Rendez-vous noté'), ('Garde-meubles', 'Demande le volume et la durée.', 'Demande qualifiée'), ('Objets particuliers', 'Note le type d’objet, son poids approximatif et l’accès.', 'Contrainte repérée avant le devis'), ('Changement de date', 'Prend la demande et la référence du dossier.', 'Client à rappeler'), ('Question sur un devis', 'Note la question et la référence.', 'Client proche de signer')],
  questions=['Quelles sont les villes de départ et d’arrivée ?', 'Combien de pièces, ou quel volume estimé ?', 'À quel étage, avec ou sans ascenseur, au départ et à l’arrivée ?', 'Le camion peut-il stationner près de l’entrée ?', 'Avez-vous des objets lourds ou fragiles ?', 'Quelle date souhaitez-vous, et êtes-vous flexible ?'],
  urgences=['Déménagement du jour avec un imprévu', 'Équipe bloquée sur place sans accès', 'Client qui change de date à court terme', 'Client professionnel avec un déménagement de bureaux'],
  saison='Les fins de mois et l’été concentrent les déménagements, et les demandes de devis arrivent en même temps que vos équipes sont sur le terrain. L’assistant ne laisse passer aucune demande.',
  faq=[('Peut-il estimer un volume ?', 'Il recueille le nombre de pièces et les meubles principaux, mais ne donne aucun prix que vous n’avez pas validé.'), ('Peut-il proposer une visite ?', 'Oui, selon les créneaux et les règles que vous lui donnez.'), ('Combien ça coûte ?', 'Standard à 69 €/mois, Premium à 99 €/mois, 30 minutes d’appels offertes, sans engagement (carte demandée).')],
)
NEW['nettoyage'] = dict(
  sing='entreprise de nettoyage', plur='entreprises de nettoyage', menu='Entreprises de nettoyage',
  title='Assistant téléphonique IA pour entreprises de nettoyage | Tarrelo',
  desc='Tarrelo décroche pendant vos interventions : demandes de devis bureaux, copropriétés et particuliers qualifiées, rendez-vous notés, récap par SMS. Dès 69 €/mois.',
  eyebrow='Entreprises de nettoyage', h1='Vos équipes sont sur site. Un syndic appelle pour un devis. Tarrelo décroche.',
  lead='Bureaux, copropriétés, fin de chantier, vitrerie : votre assistant IA qualifie chaque demande (surface, fréquence, horaires) et vous transmet un récap clair.',
  pains=[('Des équipes dispersées', 'Vos agents sont sur plusieurs sites et vous êtes souvent sur le terrain vous-même.'), ('Des demandes très différentes', 'Un ménage de fin de chantier ne se chiffre pas comme un contrat de bureaux.'), ('Les clients professionnels exigeants', 'Un syndic ou une entreprise attend une réponse rapide et précise.')],
  does=['Qualifie les demandes : type de locaux, surface, fréquence, horaires', 'Distingue particuliers, entreprises et copropriétés', 'Propose une visite de chiffrage selon vos règles', 'Note les demandes ponctuelles urgentes', 'Répond avec votre zone et vos prestations'],
  ex=[('Client', 'Bonjour, je gère une copropriété et je cherche une entreprise pour les parties communes.'), ('Tarrelo', 'Avec plaisir. Combien de bâtiments et d’étages compte la copropriété ?'), ('Client', 'Deux bâtiments de cinq étages.'), ('Tarrelo', 'Merci. Quelle fréquence de passage souhaitez-vous, et faut-il aussi sortir les poubelles ?')],
  sms='Devis copropriété · Cabinet Martin · 2 bâtiments x 5 étages · fréquence à définir · sortie des poubelles · visite à caler',
  appels=[('Contrat de bureaux', 'Recueille la surface, la fréquence et les horaires possibles.', 'Prospect contrat qualifié'), ('Parties communes', 'Demande le nombre de bâtiments, d’étages et les prestations attendues.', 'Demande de devis complète'), ('Fin de chantier', 'Note la surface, l’état et la date de livraison.', 'Intervention à planifier'), ('Vitrerie', 'Demande le nombre et la hauteur des vitres et l’accès.', 'Demande prête à chiffrer'), ('Ménage chez un particulier', 'Recueille la surface, la fréquence et les prestations.', 'Demande qualifiée'), ('Remplacement d’un agent', 'Note la demande et le site.', 'Message prioritaire')],
  questions=['Quel type de locaux : bureaux, copropriété, commerce, logement ?', 'Quelle surface approximative ?', 'Quelle fréquence souhaitez-vous ?', 'Quels horaires sont possibles pour intervenir ?', 'Êtes-vous un particulier, une entreprise ou un syndic ?', 'Pour quand avez-vous besoin de l’intervention ?'],
  urgences=['Site client sans agent le jour même', 'Dégât des eaux ou sinistre à nettoyer', 'Livraison de chantier imminente', 'Client professionnel mécontent'],
  saison='Les demandes de fin de chantier, de rentrée et de grand ménage de printemps s’ajoutent à vos contrats réguliers. L’assistant les note toutes et vous laisse organiser vos équipes.',
  faq=[('Peut-il distinguer un particulier d’un syndic ?', 'Oui, il pose la question et adapte les informations qu’il recueille.'), ('Peut-il annoncer un tarif ?', 'Seulement ceux que vous lui donnez. Sinon, il propose une visite de chiffrage.'), ('Combien ça coûte ?', 'Standard à 69 €/mois, Premium à 99 €/mois, 30 minutes d’appels offertes, sans engagement (carte demandée).')],
)
