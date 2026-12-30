import json, re, glob, html as H, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from metiers_data import M, NEW

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
e = lambda s: H.escape(s, quote=False)

def guide_section(slug, d):
    rows = ''.join('<tr><td><strong>%s</strong></td><td>%s</td><td>%s</td></tr>' % (e(a), e(b), e(c)) for a, b, c in d['appels'])
    qs = ''.join('<li>%s</li>' % e(q) for q in d['questions'])
    urg = ''.join('<li>%s</li>' % e(u) for u in d['urgences'])
    s, p = d['sing'], d['plur']
    return ('<section style="padding: 72px 0; background: #FFFFFF; border-top: 1px solid #E8DFD3; border-bottom: 1px solid #E8DFD3"><div class="wrap prose" style="max-width: 900px">'
        '<p class="eyebrow">Guide pratique · %s</p>' % e(p.capitalize()) +
        '<h2 style="margin-top: 8px">Les appels que vous recevez, et ce que l’assistant en fait</h2>'
        '<p>Chaque métier a ses appels types. Voici ceux que reçoivent le plus souvent les %s, et la façon dont votre assistant les traite pendant que vous travaillez. Tout est configuré avec vos propres informations : prestations, zone, horaires, tarifs que vous acceptez de communiquer.</p>' % e(p) +
        '<div style="overflow-x: auto"><table><thead><tr><th>Appel</th><th>Ce que fait l’assistant</th><th>Ce que vous recevez</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
        '<h2>Les questions qu’il pose à vos clients</h2>'
        '<p>Un bon accueil téléphonique, c’est surtout les bonnes questions, posées une par une. L’assistant les pose pour vous et les adapte à la demande :</p><ul>' + qs + '</ul>'
        '<p>Vous pouvez ajouter vos propres questions depuis votre espace client. Les réponses arrivent dans le récap SMS envoyé après chaque appel, avec le nom et le numéro de l’appelant.</p>'
        '<h2>Les urgences : ce qui vous est transféré tout de suite</h2>'
        '<p>Vous définissez ce qui est urgent pour vous. Par défaut, l’assistant repère notamment :</p><ul>' + urg + '</ul>'
        '<p>Dans ces cas, l’appel vous est transféré vers le numéro de votre choix ou vous recevez une alerte immédiate. Le reste attend tranquillement votre récap, et vous rappelez quand vous le décidez.</p>'
        '<h2>Les moments où le téléphone sonne le plus</h2><p>%s</p>' % e(d['saison']) +
        '<h2>Mise en place en quatre étapes</h2><ol>'
        '<li><strong>Écoutez votre démo</strong> : un assistant préparé au nom de votre entreprise, gratuit, sur <a href="/demo">la page démo</a>.</li>'
        '<li><strong>Choisissez votre formule</strong> : Standard ou Premium, avec <a href="/tarifs">30 minutes d’appels offertes, sans engagement</a> (carte demandée).</li>'
        '<li><strong>Renseignez vos informations</strong> dans votre espace client : prestations, zone, horaires, urgences, ton de l’accueil.</li>'
        '<li><strong>Activez le renvoi d’appel</strong> sur votre numéro actuel : <a href="/ressources/renvoi-appel">le guide pas à pas</a>. Vous gardez votre numéro.</li></ol>'
        '<h2>Pour aller plus loin</h2><ul>'
        '<li><a href="/calculateur">Calculer ce que vous coûtent vos appels manqués</a></li>'
        '<li><a href="/test-accueil">Tester votre accueil téléphonique actuel</a></li>'
        '<li><a href="/ressources/message-accueil-telephonique">Écrire un bon message d’accueil</a></li>'
        '<li><a href="/ressources/cout-appel-manque">Combien coûte un appel manqué</a></li>'
        '<li><a href="/comparatif-secretariat">Assistant IA ou secrétariat téléphonique : le comparatif</a></li></ul>'
        '<div class="card" style="margin-top: 32px; background: #FFF1EC; border-color: #FFC9B8"><p style="font-family: \'Plus Jakarta Sans\', system-ui, sans-serif; font-size: 22px; font-weight: 800; color: #14213D">Entendez votre propre assistant avant de décider</p>'
        '<p style="margin-top: 8px">Nous préparons gratuitement un assistant au nom de votre entreprise, avec vos prestations. Appelez-le comme un client : vous saurez en trois minutes si c’est fait pour vous.</p>'
        '<p style="margin-top: 16px"><a href="/demo" class="btn" style="background: #FF6B4A; color: #14213D">Créer ma démo gratuite</a></p></div>'
        '</div></section>')

def details(q, a):
    return ('<details style="border-bottom: 1px solid #E8DFD3"><summary style="display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 22px 0; font-size: 18px; font-weight: 600; cursor: pointer">%s<span class="plus" aria-hidden="true" style="flex: none; font-size: 26px; font-weight: 400; color: #B83A1E">+</span></summary><p style="font-size: 16px; line-height: 1.6; color: #4A5568; padding-bottom: 22px">%s</p></details>' % (e(q), e(a)))

def fix_ld(page, add_faq, crumb_name=None, slug=None, service_name=None):
    m = re.search(r'(<script type="application/ld\+json">)([\s\S]*?)(</script>)', page)
    raw = m.group(2)
    raw = re.sub(r'href="([^"]*)"', r'href=\\"\1\\"', raw)
    data = json.loads(raw)
    for node in data['@graph']:
        if node['@type'] == 'FAQPage':
            node['mainEntity'] += [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in add_faq]
        if crumb_name and node['@type'] == 'BreadcrumbList':
            node['itemListElement'][1]['name'] = crumb_name
            node['itemListElement'][1]['item'] = 'https://tarrelo.com/' + slug
        if service_name and node['@type'] == 'Service':
            node['name'] = service_name
    return page[:m.start(2)] + '\n' + json.dumps(data, ensure_ascii=False, indent=2) + '\n' + page[m.end(2):]

def enrich(slug, d):
    f = slug + '.html'
    page = open(f, encoding='utf-8').read()
    if 'Guide pratique ·' in page:
        print('déjà enrichi', f); return
    i = page.index('Questions fréquentes</h2>')
    s = page.rfind('<section', 0, i)
    page = page[:s] + guide_section(slug, d) + page[s:]
    i = page.index('Questions fréquentes</h2>')
    j = page.index('</div></div></section>', i)
    page = page[:j] + ''.join(details(q, a) for q, a in d['faq']) + page[j:]
    page = fix_ld(page, d['faq'])
    open(f, 'w', encoding='utf-8').write(page)
    print('enrichi', f)

def new_page(slug, d):
    tpl = open('plombiers.html', encoding='utf-8').read()
    tpl = tpl.replace('<title>Réceptionniste IA pour plombiers et chauffagistes | Tarrelo</title>', '<title>' + e(d['title']) + '</title>')
    old_desc = re.search(r'<meta name="description" content="([^"]*)">', tpl).group(1)
    tpl = tpl.replace(old_desc, H.escape(d['desc']))
    tpl = tpl.replace('https://tarrelo.com/plombiers', 'https://tarrelo.com/' + slug)
    tpl = tpl.replace('content="Réceptionniste IA pour plombiers et chauffagistes"', 'content="' + H.escape(d['title'].replace(' | Tarrelo', '')) + '"')
    # JSON-LD : FAQ remplacée par celle du métier
    m = re.search(r'(<script type="application/ld\+json">)([\s\S]*?)(</script>)', tpl)
    raw = re.sub(r'href="([^"]*)"', r'href=\\"\1\\"', m.group(2)); data = json.loads(raw)
    for node in data['@graph']:
        if node['@type'] == 'FAQPage':
            node['mainEntity'] = [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in d['faq']]
        if node['@type'] == 'BreadcrumbList':
            node['itemListElement'][1]['name'] = d['menu']; node['itemListElement'][1]['item'] = 'https://tarrelo.com/' + slug
        if node['@type'] == 'Service':
            node['name'] = d['title'].replace(' | Tarrelo', '')
    tpl = tpl[:m.start(2)] + '\n' + json.dumps(data, ensure_ascii=False, indent=2) + '\n' + tpl[m.end(2):]
    tpl = re.sub(r'<span aria-current="page">[^<]*</span>', '<span aria-current="page">' + e(d['menu']) + '</span>', tpl, count=1)
    pains = ''.join('<div class="card" style="display: flex; flex-direction: column; gap: 8px"><h3 style="font-size: 19px; font-weight: 700">%s</h3><p style="font-size: 15px; line-height: 1.6; color: #4A5568">%s</p></div>' % (e(a), e(b)) for a, b in d['pains'])
    does = ''.join('<p class="chk">%s</p>' % e(x) for x in d['does'])
    ex = ''.join('<div class="bubble%s"><p class="who">%s</p><p>%s</p></div>' % (' me' if w == 'Tarrelo' else '', e(w), e(t)) for w, t in d['ex'])
    faq = ''.join(details(q, a) for q, a in d['faq'])
    main = ('<main id="contenu">'
      '<section style="padding: 40px 0 56px"><div class="wrap"><div style="display: flex; flex-direction: column; gap: 16px; max-width: 880px">'
      '<p class="eyebrow">' + e(d['eyebrow']) + '</p><h1 class="h1x" style="font-size: 52px; line-height: 1.06; font-weight: 800; letter-spacing: -1.6px">' + e(d['h1']) + '</h1>'
      '<p class="lead">' + e(d['lead']) + '</p><div style="display: flex; gap: 12px; flex-wrap: wrap; margin-top: 8px"><a href="/demo" class="btn" style="background: #FF6B4A; color: #14213D">Créer ma démo gratuite</a><a href="/tarifs" class="btn" style="border: 1.5px solid #14213D; color: #14213D">Profiter des 30 minutes offertes</a></div>'
      '<div style="display: flex; gap: 10px 22px; flex-wrap: wrap; font-size: 14px; color: #4A5568; margin-top: 4px"><span class="chk" style="font-size: 14px">Sans engagement</span><span class="chk" style="font-size: 14px">Vous gardez votre numéro</span><span class="chk" style="font-size: 14px">Paramétré par vous, en ligne</span></div></div></div></section>'
      '<section style="padding: 56px 0; background: #FFFFFF; border-top: 1px solid #E8DFD3; border-bottom: 1px solid #E8DFD3"><div class="wrap" style="display: flex; flex-direction: column; gap: 28px"><h2 class="h2x" style="font-size: 36px; font-weight: 800; letter-spacing: -1px">Ce que vous perdez aujourd’hui</h2><div class="g3">' + pains + '</div></div></section>'
      '<section style="padding: 72px 0"><div class="wrap g2" style="gap: 48px; align-items: start"><div style="display: flex; flex-direction: column; gap: 16px"><p class="eyebrow">Votre assistant</p><h2 class="h2x" style="font-size: 36px; line-height: 1.15; font-weight: 800; letter-spacing: -1px">Ce qu’il fait pour les ' + e(d['plur']) + '</h2><div style="display: flex; flex-direction: column; gap: 12px">' + does + '</div><p style="font-size: 15px; color: #4A5568; margin-top: 8px">Il parle avec votre ton, votre vocabulaire et votre nom d’entreprise. Il annonce qu’il est un assistant IA.</p></div>'
      '<div style="background: #FFE3DA; border-radius: 20px; padding: 24px; display: flex; flex-direction: column; gap: 10px"><p style="font-size: 13px; font-weight: 700; color: #B83A1E">Exemple d’appel</p>' + ex + '<div style="margin-top: 8px; background: #14213D; color: #FFF8F1; border-radius: 12px; padding: 12px 14px; font-size: 14px; line-height: 1.5"><strong style="color: #FF6B4A">SMS reçu ·</strong> ' + e(d['sms']) + '</div></div></div></section>'
      + guide_section(slug, d) +
      '<section style="padding: 72px 0"><div class="wrap" style="display: flex; flex-direction: column; gap: 24px; max-width: 860px"><h2 class="h2x" style="font-size: 36px; line-height: 1.12; font-weight: 800; letter-spacing: -1px">Questions fréquentes</h2><div style="border-top: 1px solid #E8DFD3">' + faq + '</div></div></section>'
      '<section style="padding: 0 0 88px"><div class="wrap"><div style="background: #FF6B4A; border-radius: 24px; padding: 56px 40px; display: flex; flex-direction: column; align-items: center; gap: 18px; text-align: center"><h2 class="h2x" style="font-size: 40px; line-height: 1.12; font-weight: 800; letter-spacing: -1px; color: #14213D; max-width: 720px">Votre prochain client appelle peut-être en ce moment.</h2><p style="font-size: 18px; color: #14213D">30 minutes d’appels offertes, sans engagement (carte demandée). Vous gardez votre numéro.</p><div style="display: flex; gap: 12px; flex-wrap: wrap; justify-content: center"><a href="/demo" class="btn" style="background: #14213D; color: #FFF8F1">Créer ma démo gratuite</a><a href="/tarifs" class="btn" style="border: 1.5px solid #14213D; color: #14213D">Voir les offres</a></div></div></div></section>'
      '</main>')
    tpl = re.sub(r'<main id="contenu">[\s\S]*?</main>', lambda _: main, tpl, count=1)
    open(slug + '.html', 'w', encoding='utf-8').write(tpl)
    print('créé', slug + '.html')

for slug, d in M.items():
    enrich(slug, d)
for slug, d in NEW.items():
    new_page(slug, d)

# Menus : ajouter les nouveaux métiers partout
add_dd = ''.join('<a href="/%s">%s</a>' % (s, e(d['menu'])) for s, d in NEW.items())
add_ft = ''.join('<a href="/%s" style="color: #E8DFD3; text-decoration: none">%s</a>' % (s, e(d['menu'])) for s, d in NEW.items())
for f in glob.glob('*.html') + glob.glob('ressources/*.html'):
    t = open(f, encoding='utf-8').read(); o = t
    if '<a href="/climatisation">' not in t:
        t = t.replace('<a href="/autres-metiers">Autres métiers</a>', add_dd + '<a href="/autres-metiers">Autres métiers</a>')
        t = t.replace('<a href="/autres-metiers" style="color: #E8DFD3; text-decoration: none">Autres métiers</a>', add_ft + '<a href="/autres-metiers" style="color: #E8DFD3; text-decoration: none">Autres métiers</a>')
    if t != o:
        open(f, 'w', encoding='utf-8').write(t)

# Sitemap
sm = open('sitemap.xml', encoding='utf-8').read()
today = '2026-12-04'
for s in list(M.keys()) + list(NEW.keys()):
    loc = '<loc>https://tarrelo.com/%s</loc>' % s
    if loc in sm:
        sm = re.sub(re.escape(loc) + r'<lastmod>[^<]*</lastmod>', loc + '<lastmod>' + today + '</lastmod>', sm)
    else:
        sm = sm.replace('</urlset>', '  <url>%s<lastmod>%s</lastmod><priority>0.9</priority></url>\n</urlset>' % (loc, today))
open('sitemap.xml', 'w', encoding='utf-8').write(sm)
print('ok')
