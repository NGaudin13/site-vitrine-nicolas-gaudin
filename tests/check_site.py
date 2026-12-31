"""Contrôles structurels, sans dépendance ni réseau. Racine ou sortie dist."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
from collections import Counter
import argparse,json,re,xml.etree.ElementTree as ET
PROJECT=Path(__file__).resolve().parents[1]
PAGES=json.loads((PROJECT/'src/pages.json').read_text(encoding="utf-8"))
class Parser(HTMLParser):
    def __init__(self):super().__init__(convert_charrefs=True);self.ids=[];self.links=[];self.h1=0;self.titles=0
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if 'id' in a:self.ids.append(a['id'])
        if tag=='h1':self.h1+=1
        if tag=='title':self.titles+=1
        for key in ('href','src','poster','data-zoom'):
            if a.get(key):self.links.append((tag,key,a[key]))
def parse(p):
    x=Parser();x.feed(p.read_text(encoding="utf-8"));return x
def check(root):
    files=[root/p["path"] for p in PAGES]+[root/'mentions-legales.html']
    parsed={}; errors=[]
    for f in files:
        x=parse(f);parsed[f]=x;rel=f.relative_to(root)
        if x.h1!=1:errors.append(f"{rel}: {x.h1} H1")
        if x.titles!=1:errors.append(f"{rel}: {x.titles} title")
        for name,n in Counter(x.ids).items():
            if n>1:errors.append(f"{rel}: duplicate id {name}")
        for tag,key,value in x.links:
            u=urlsplit(value)
            if u.scheme or u.netloc:continue
            if u.path:
                p=(root/unquote(u.path).lstrip('/')).resolve() if u.path.startswith('/') else (f.parent/unquote(u.path)).resolve()
                if p.is_dir():p=p/'index.html'
                if not p.is_file():errors.append(f"{rel}: missing {value}");continue
                if not p.is_relative_to(root):errors.append(f"{rel}: link outside site {value}");continue
            else:p=f
            if u.fragment and p.suffix=='.html' and unquote(u.fragment) not in parse(p).ids:
                errors.append(f"{rel}: anchor missing {value}")
        if re.search(r'\{\{[A-Z_]+\}\}|@/(?:assets|css|js|index)',f.read_text(encoding="utf-8")):errors.append(f"{rel}: build placeholder")
    # Preserve both sections on the home page, in the intended reading order.
    home=(root/'index.html').read_text(encoding="utf-8")
    expertise=(root/'savoir-faire/index.html').read_text(encoding="utf-8")
    home_ids=parsed[root/'index.html'].ids
    expertise_ids=parsed[root/'savoir-faire/index.html'].ids
    expected_order=('accueil','valeur-ajoutee','ia-outils','resultats','projets','competences','travaux','contact')
    if not all(name in home_ids for name in expected_order) or [home_ids.index(name) for name in expected_order]!=sorted(home_ids.index(name) for name in expected_order):
        errors.append('Accueil : ordre des sections incorrect')
    if 'competences' in expertise_ids or 'valeur-ajoutee' in expertise_ids:
        errors.append('Savoir-faire : répartition des sections incorrecte')
    if home.count('class="value-band-card"')!=5 or home.count('class="skill"')!=6 or expertise.count('class="skill"')!=0:
        errors.append('Accueil / Savoir-faire : bénéfices ou compétences manquants')
    # Both projects must retain the readable purpose + two-paragraph structure.
    for name in ('index.html','realisations/index.html'):
        page=(root/name).read_text(encoding="utf-8")
        expected_counts={'project-preview':2,'project-purpose':2,'project-summary':2,'project-intro':4}
        for css_class,count in expected_counts.items():
            if page.count(f'class="{css_class}"')!=count:
                errors.append(f'{name}: nombre de {css_class} incorrect')
    urls=[e.text for e in ET.parse(root/'sitemap.xml').getroot().iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
    expected=['https://ngdataia.com'+p['canonical'] for p in PAGES if p['active']!='none']
    if urls!=expected:errors.append('sitemap does not match pages')
    if errors:raise SystemExit('\n'.join(errors))
    print(f"OK — {root.name}, {len(files)} pages : titres, identifiants, ressources, liens, ancres, sitemap")
if __name__=='__main__':
    arg=argparse.ArgumentParser();arg.add_argument('--out',choices=['.','dist'],default='.')
    check((PROJECT/arg.parse_args().out).resolve())
