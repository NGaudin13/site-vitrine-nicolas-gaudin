"""Contrôles réels du navigateur, facultatifs (Playwright + Chromium).
Installation : python -m pip install playwright
               python -m playwright install chromium
Exécution    : python tests/check_browser.py
Les captures sont enregistrées dans tests/captures, jamais en production.
"""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
import subprocess,sys,json
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'dist'
subprocess.run([sys.executable,str(ROOT/'tools/build.py'),'--out','dist'],check=True)
SHOTS=ROOT/'tests/captures';SHOTS.mkdir(exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(OUT)))
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
pages=[p['path'] for p in json.loads((ROOT/'src/pages.json').read_text())]+['mentions-legales.html']
errors=[]
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch()
        context=browser.new_context()
        page=context.new_page()
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.on('response',lambda r: errors.append(f'HTTP {r.status} {r.url}') if r.status>=400 else None)
        def open_page(name):
            page.goto(base+name,wait_until='load')
            page.evaluate('document.fonts.ready')
            reject=page.get_by_role('button',name='Refuser',exact=True)
            if reject.is_visible():reject.click()
        for width in (360,390,768,1024,1440,1920):
            page.set_viewport_size({'width':width,'height':900})
            for name in pages:
                open_page(name)
                size=page.evaluate("""() => ({scroll:document.documentElement.scrollWidth,
                    client:document.documentElement.clientWidth})""")
                assert size['scroll']<=size['client']+3,(name,width,size)
                assert page.locator('h1').count()==1,(name,width)
                if name=='index.html':
                    assert page.locator('#valeur-ajoutee .value-band-card:visible').count()==5
                    assert page.locator('#competences .skill:visible').count()==6
                    expected=['accueil','valeur-ajoutee','ia-outils','resultats','projets','competences','travaux','contact']
                    positions=page.evaluate('(ids)=>ids.map(id=>document.getElementById(id).getBoundingClientRect().top)',expected)
                    assert positions==sorted(positions),(width,positions)
                if name in ('index.html','realisations/index.html'):
                    # The responsive alignment policy is checked in the computed style,
                    # not only by searching the stylesheet text.
                    align='justify' if width>=1200 else 'left'
                    paragraphs=page.locator('.project-summary .project-intro')
                    assert paragraphs.count()==4
                    for paragraph in paragraphs.all():
                        styles=paragraph.evaluate('(e)=>({align:getComputedStyle(e).textAlign,hyphens:getComputedStyle(e).hyphens})')
                        assert styles=={'align':align,'hyphens':'none'},(name,width,styles)
                    gap=page.locator('.project-summary').first.evaluate('(e)=>parseFloat(getComputedStyle(e).rowGap)')
                    assert gap>=12,(name,width,gap)
                    columns=page.locator('.project-preview-grid').evaluate('(e)=>getComputedStyle(e).gridTemplateColumns.split(" ").length')
                    assert columns==(1 if width<=1000 else 2),(name,width,columns)
                if width in (390,1920) and name in ('index.html','savoir-faire/index.html','realisations/preetl-dqc.html','recherche-formation/index.html'):
                    page.screenshot(path=str(SHOTS/f'{name.replace("/","-")}-{width}.png'),full_page=True)
                if name=='savoir-faire/index.html' and width==1920:
                    page.locator('.metier-map').screenshot(path=str(SHOTS/'schema-desktop.png'))
            print('Responsive OK',width)
        page.set_viewport_size({'width':390,'height':844})
        open_page('index.html');page.get_by_role('button',name='Menu').click()
        page.locator('#navigation a',has_text='Réalisations').click()
        assert '/realisations/' in page.url
        page.locator('.project-preview-body .text-link').first.click()
        assert 'preetl-dqc' in page.url
        page.locator('[data-zoom]').click()
        assert page.locator('#lightbox').evaluate('(d)=>d.open')
        page.keyboard.press('Escape')
        assert not page.locator('#lightbox').evaluate('(d)=>d.open')
        open_page('parcours/index.html')
        details=page.locator('.portfolio-disclosure')
        assert details.get_attribute('open') is None
        details.locator('summary').click()
        assert details.get_attribute('open') is not None
        page.set_viewport_size({'width':1920,'height':1080})
        open_page('recherche-formation/index.html')
        page.locator('#next').click()
        page.wait_for_function('document.getElementById("gallery").scrollLeft > 0')
        page.locator('#prev').click()
        page.wait_for_function('document.getElementById("gallery").scrollLeft < 3')
        page.locator('#gallery [data-zoom]').first.click()
        assert page.locator('#lightbox').evaluate('(d)=>d.open')
        page.locator('#close-lightbox').click()
        assert not page.locator('#lightbox').evaluate('(d)=>d.open')
        browser.close()
        assert not errors,errors
        print('OK — navigation, affichage, galerie, agrandissement, accordéon')
finally:
    server.shutdown()
