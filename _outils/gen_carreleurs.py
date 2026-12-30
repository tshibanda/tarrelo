# Ajoute la page /carreleurs (même gabarit que les métiers NEW) + menus + sitemap
import os, re, glob, html as H
src = open(os.path.join(os.path.dirname(__file__), 'gen_metiers.py'), encoding='utf-8').read()
exec(src[:src.index('for slug, d in M.items():')])
d = dict(
  sing='carreleur', plur='carreleurs', menu='Carreleurs',
  title='Assistant téléphonique IA pour carreleurs | Tarrelo',
  desc='Tarrelo décroche quand vous avez les mains dans la colle : demandes de pose de carrelage, faïence et salles de bains qualifiées, rendez-vous notés, récap par SMS. Dès 69 €/mois.',
  eyebrow='Carreleurs', h1='Vous êtes à genoux sur un chantier. Un client veut refaire sa salle de bains. Tarrelo décroche.',
  lead='Carrelage, faïence, terrasse, douche à l’italienne : chaque demande mérite des questions précises. Votre assistant IA les pose pour vous et vous envoie un récap complet.',
  pains=[('Les mains dans la colle', 'Impossible de décrocher en pleine pose, encore moins de noter une surface et une adresse.'), ('Des devis longs à qualifier', 'Surface, format des carreaux, support existant, dépose ou non : un vrai devis demande du temps au téléphone.'), ('Les clients qui n’attendent pas', 'Un projet de salle de bains non rappelé dans la journée part souvent chez un autre artisan.')],
  does=['Qualifie les demandes : pièce, surface approximative, sol ou mur, format souhaité', 'Demande l’état du support et s’il faut déposer l’ancien revêtement', 'Note si le carrelage est fourni par le client ou par vous', 'Propose un rendez-vous de métré selon vos règles', 'Répond aux questions courantes avec vos informations'],
  ex=[('Client', 'Bonjour, je voudrais un devis pour refaire le carrelage de ma salle de bains.'), ('Tarrelo', 'Avec plaisir. C’est pour le sol, les murs, ou les deux ? Et quelle surface environ ?'), ('Client', 'Les deux, la pièce fait à peu près six mètres carrés.'), ('Tarrelo', 'C’est noté. Faut-il déposer l’ancien carrelage, et avez-vous déjà choisi vos carreaux ?')],
  sms='Devis salle de bains · M. Petit · sol + murs · env. 6 m² · dépose de l’ancien carrelage · carreaux à choisir · métré à caler',
  appels=[('Salle de bains complète', 'Demande la surface, sol et murs, la dépose éventuelle et la douche à l’italienne.', 'Demande de devis qualifiée'), ('Carrelage de sol', 'Note la pièce, la surface, le format souhaité et l’état du support.', 'Demande prête à chiffrer'), ('Terrasse extérieure', 'Recueille la surface, le support (dalle, plots) et l’accès au chantier.', 'Visite technique à caler'), ('Faïence de cuisine', 'Note le linéaire de crédence et le type de carreaux.', 'Demande complète'), ('Carreau cassé ou joint à refaire', 'Demande le nombre de carreaux, si le client en a en réserve et l’urgence.', 'Petite intervention à planifier'), ('Relance d’un devis envoyé', 'Prend le nom et la référence, et vous transmet la question.', 'Client chaud à rappeler en priorité')],
  questions=['Quelle pièce, et s’agit-il du sol, des murs ou des deux ?', 'Quelle surface approximative ?', 'Faut-il déposer l’ancien revêtement ?', 'Avez-vous déjà choisi vos carreaux, et quel format ?', 'Êtes-vous en maison ou en appartement, et à quel étage ?', 'Pour quand souhaitez-vous les travaux ?'],
  urgences=['Infiltration sous une douche ou un carrelage', 'Carrelage décollé ou cassé présentant un danger', 'Chantier en cours avec une question bloquante', 'Remise en état urgente avant une location ou une vente'],
  saison='Les projets de salle de bains et de terrasse se décident souvent au printemps et à la rentrée, et les appels arrivent pendant que vous êtes en pose. L’assistant recueille tout ce qu’il faut pour le métré, et vous rappelez avec un dossier clair.',
  faq=[('Peut-il prendre une demande de devis complète ?', 'Oui : pièce, surface, sol ou murs, dépose, format des carreaux, logement et délai.'), ('Annonce-t-il des prix ?', 'Seulement ceux que vous lui donnez. Sinon, il propose un rendez-vous de métré.'), ('Combien ça coûte ?', 'Standard à 69 €/mois, Premium à 99 €/mois, 30 minutes d’appels offertes, sans engagement (carte demandée).')],
)
new_page('carreleurs', d)
dd = '<a href="/carreleurs">Carreleurs</a>'
ft = '<a href="/carreleurs" style="color: #E8DFD3; text-decoration: none">Carreleurs</a>'
n = 0
for f in glob.glob('*.html') + glob.glob('ressources/*.html') + glob.glob('ressources/**/*.html', recursive=True):
    t = open(f, encoding='utf-8').read(); o = t
    if '<a href="/carreleurs">' not in t:
        t = t.replace('<a href="/menuisiers">Menuisiers</a>', '<a href="/menuisiers">Menuisiers</a>' + dd)
    if 'href="/carreleurs" style="color: #E8DFD3' not in t:
        t = t.replace('<a href="/menuisiers" style="color: #E8DFD3; text-decoration: none">Menuisiers</a>', '<a href="/menuisiers" style="color: #E8DFD3; text-decoration: none">Menuisiers</a>' + ft)
    if t != o:
        open(f, 'w', encoding='utf-8').write(t); n += 1
print('menus', n)
sm = open('sitemap.xml', encoding='utf-8').read()
if '/carreleurs<' not in sm:
    sm = sm.replace('</urlset>', '  <url><loc>https://tarrelo.com/carreleurs</loc><lastmod>2026-12-16</lastmod><priority>0.9</priority></url>\n</urlset>')
    open('sitemap.xml', 'w', encoding='utf-8').write(sm)
