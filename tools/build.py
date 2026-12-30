#!/usr/bin/env python3
"""Build a static, offline-friendly site. Python standard library only."""
import argparse, hashlib, html, json, re, shutil
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "src"
BASE = "https://ngdataia.com"
NAV = [
    ("home", "Accueil", "index.html"),
    ("expertise", "Savoir-faire", "savoir-faire/index.html"),
    ("projects", "Réalisations", "realisations/index.html"),
    ("research", "Recherche & formation", "recherche-formation/index.html"),
    ("career", "Parcours", "parcours/index.html"),
]
def read(path): return (SRC / path).read_text(encoding="utf-8").strip()
def substitute(template, **parts):
    return re.sub(r"\{\{([A-Z_]+)\}\}", lambda m: parts.get(m[1], m[0]), template)
def version_url(match, prefix):
    file = match[1]
    full = ROOT / file
    if not full.is_file(): raise FileNotFoundError(file)
    version = hashlib.sha256(full.read_bytes()).hexdigest()[:12]
    return prefix + file + "?v=" + version
def urls(content, path, public=False):
    prefix = "/" if public else "../" * (len(Path(path).parts) - 1)
    # Fingerprint CSS/JS independently so a Cloudflare deploy cannot load an old script for a new page.
    content = re.sub(r"@/((?:css|js)/[^\s\"'<>]+?\.(?:css|js)|analytics\.(?:css|js)|mentions-legales\.css)(?=[\"'])", lambda m: version_url(m, prefix), content)
    content = content.replace("@/", prefix)
    if public:
        content = re.sub(r'href="(/(?:[^"?#]*/)?)(?:index\.html)(?=[#"\?])', r'href="\1', content)
    return content
def render(page, public=False):
    nav = "\n          ".join(f'<a href="@/{path}"' + (' aria-current="page"' if key == page["active"] else '') + f'>{html.escape(label)}</a>' for key, label, path in NAV)
    scripts = "\n    ".join(f'<script defer src="@/js/{name}.js"></script>' for name in page["scripts"])
    head = substitute(read("layouts/head.html"), TITLE=html.escape(page["title"]), DESCRIPTION=html.escape(page["description"],quote=True), CANONICAL=BASE + page["canonical"], SCRIPTS=scripts, SOCIAL_IMAGE=BASE+"/"+page["social_image"], SOCIAL_ALT=html.escape(page["social_alt"],quote=True), SOCIAL_CARD=page["social_card"])
    if page["path"] == "realisations/index.html":
        head = head.replace("</head>", '<link rel="stylesheet" href="@/css/expertise-flow.css" />\n</head>')
    if page["active"] == "none":
        head = head.replace('index, follow, max-image-preview:large','noindex, follow')
    header = substitute(read("components/header.html"), NAV=nav)
    if page["path"] == "index.html": body_class = "home"
    else: body_class = "inner-page " + page["active"]+"-page"
    layout = read("layouts/page.html")
    if page["hero"]: layout = layout.replace(' id="accueil"', '')
    content = substitute(layout, HEAD=head, HEADER=header, FOOTER=read("components/footer.html"),
        BODY_CLASS=body_class, HERO=read("sections/" + page["hero"] + ".html") if page["hero"] else "",
        CONTENT="\n\n".join(read("sections/"+section+".html") for section in page["sections"]),
        LIGHTBOX=read("components/lightbox.html") if page["lightbox"] else "")
    content = substitute(
        content,
        EXPERTISE_FLOW=read("components/expertise-flow.html"),
        PROJECT_CARDS=read("components/project-cards.html"),
        EVALUATION=read("components/evaluation.html"),
        DEMONSTRATION_METIER=read("components/demonstration-metier.html"),
        GALERIE_RESULTATS=read("components/galerie-resultats.html"),
        REFERENCES=read("components/references.html"),
    )
    if re.search(r"\{\{[A-Z_]+\}\}",content): raise ValueError("Unresolved template placeholder")
    return urls(content,page["path"],public) + "\n"
def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", default=".", help="Output folder, default: project root; use dist for a deployable copy.")
    args=parser.parse_args()
    # Le CSS n'est plus fabriqué ici : css/style.css est un vrai fichier, à modifier directement.
    output=(ROOT/args.out).resolve()
    if output != ROOT:
        if output != ROOT/"dist": raise SystemExit("Use --out dist (or omit --out for the local site).")
        output.mkdir(exist_ok=True)
        for directory in ("assets","css","js"):
            # Copy only publicly intended folders.
            shutil.copytree(ROOT/directory, output/directory, dirs_exist_ok=True)
        for filename in ("analytics.js","analytics.css","mentions-legales.css","robots.txt"):
            shutil.copy2(ROOT/filename,output/filename)
    pages=json.loads(read("pages.json"))
    for page in pages:
        dest=output/page["path"];dest.parent.mkdir(exist_ok=True,parents=True)
        dest.write_text(render(page, output != ROOT),encoding="utf-8")
        print("OK",dest.relative_to(output))
    legal=urls(read("pages/mentions-legales.html"),"mentions-legales.html", output != ROOT)
    (output/"mentions-legales.html").write_text(legal+"\n",encoding="utf-8")
    (output/"sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'  <url><loc>{BASE}{page["canonical"]}</loc></url>\n' for page in pages if page["active"]!="none")+'</urlset>\n',encoding="utf-8")
if __name__=="__main__":main()
