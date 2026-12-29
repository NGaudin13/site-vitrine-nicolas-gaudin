# NG DataIA — V3

Vitrine professionnelle de Nicolas Gaudin (Data Engineering · AI Engineering ·
Software Engineering), issue de la V2 fournie. Projet statique complet, indépendant
du site en production.

## 1. Ouvrir et relire le site

Décompresser l'archive dans un **nouveau dossier** et ouvrir **index.html** à la racine.
Les pages sont déjà construites : aucun framework, serveur, Node.js ou installation
de dépendances n'est nécessaire pour parcourir le site.

Pour tester les cookies et les pages avec un serveur HTTP, lancer depuis ce dossier :

```powershell
python -m http.server 8000
```

Ouvrir http://localhost:8000. Google Analytics ne contacte pas Google en local.

## 2. Pages

| Page | Rôle |
|---|---|
| Accueil | Positionnement, bandeau des cinq bénéfices de l’IA, six contributions à une équipe, deux applications, preuves et accès aux ressources |
| Savoir-faire | Data Engineering & IA, Software Engineering & IA, copilotes, schéma et six contributions à une équipe |
| Réalisations | Les deux applications principales et les quatre autres projets visibles |
| PreETL-DQC | Besoin, difficulté, solution, architecture, résultat, technologies et article |
| Suivi de dossiers | Besoin, difficulté, solution, vidéo, résultat, technologies et évaluation |
| Recherche & formation | Projet d'article, cours, intervention en entreprise, résultats et galerie |
| Parcours | Expériences, diplômes, publications, CV et outils techniques |
| Mentions légales | Texte original et réglage des cookies |
| 404 | Retour vers l'accueil |

## 3. Architecture

```text
index.html                     # Accueil généré, ouvrable directement
savoir-faire/index.html
realisations/
  index.html
  preetl-dqc.html
  suivi-dossiers.html
recherche-formation/index.html
parcours/index.html
mentions-legales.html
404.html

src/
  layouts/                     # Squelette, métadonnées et modèle de page
  components/                  # Menu, footer, visionneuse, cartes, indicateurs
  sections/                    # Le contenu métier, un fichier par section
  styles/                      # ARCHIVE (ancien découpage du CSS) : ne plus modifier
  pages/                       # Mentions légales source
  pages.json                   # Composition, titre, description, URL et aperçu social

css/
  style.css                    # Le CSS principal : à modifier directement
  mobile.css                   # Responsive V2 (inchangé)
  desktop.css                  # Échelle 85 % V2 (inchangée)
  pages.css                    # Compléments de mise en page V3
js/                            # Menu, galerie, agrandissement, schéma, liens V2
assets/                        # Ressources originales
analytics.js / analytics.css   # Mesure d'audience avec consentement
tools/build.py                 # Génération statique, bibliothèque standard Python
tests/                         # Contrôles de liens, d'ancres, JS et navigateur
docs/                          # Cahier des charges, cartographie et liste de validation
```

## 4. Modifier et reconstruire

**Les fichiers dans src/ sont les sources de référence.** Le header et le footer sont
partagés. Les cartes des deux projets et leurs indicateurs expérimentaux sont
réutilisés sur plusieurs pages sans duplication des sources.

Modifier uniquement les fragments de contenu concernés, puis régénérer :

```powershell
python tools/build.py
python tests/check_site.py
node tests/check_analytics.js
```

Le build ne modifie pas les textes source, ne télécharge rien, ne nécessite aucune
dépendance externe et génère toutes les pages locales à partir des fragments.
Le build ne touche pas aux CSS : css/style.css, mobile.css, desktop.css et pages.css
sont de vrais fichiers, à modifier directement. Le dossier src/styles est une
archive de l'ancien découpage : il n'est plus utilisé.

Pour tout lancer d'un coup sous Windows : double-clic sur construire.bat.

Les liens CSS/JS contiennent une empreinte de leur contenu. Un changement de fichier
produit une nouvelle URL, ce qui évite de réutiliser un ancien fichier en cache.

### Où modifier quoi ?

- Identité, introduction et boutons de l'accueil : `src/sections/hero.html`.
- Les cinq bénéfices de l’IA à l’accueil : `src/sections/valeur-ajoutee.html`.
- Ce que j'apporte à une équipe, sur l'accueil et dans Savoir-faire : `src/sections/competences.html`.
- Les deux axes et le schéma : `src/sections/expertise.html`.
- Teasers projets : `src/components/project-cards.html`.
- Détails des applications : `src/sections/preetl.html`, `src/sections/suivi.html`.
- Indicateurs et graphiques : `src/components/evaluation.html`,
  `src/sections/resultats.html`.
- Article, cours et conférences : `src/sections/recherche.html`.
- CV, diplômes, expériences, compétences : `src/sections/parcours.html`.
- Navigation : `tools/build.py` (liste NAV), et `src/components/header.html`.
- SEO propre à chaque page : `src/pages.json`.
- Style : `css/style.css` (général), `css/pages.css` (pages V3), `css/mobile.css`, `css/desktop.css`.
- Zoom grand écran : `css/desktop.css` (85 %, comme sur la V2).
- Analytics : `analytics.js`.

## 5. Préparer une publication Cloudflare

D'abord utiliser une branche ou un déploiement de prévisualisation, **pas main**.

```powershell
python tools/build.py --out dist
python tests/check_site.py --out dist
```

Le dossier **dist/** contient uniquement la version publique, sans les fragments
source, tests ou documentation. Les chemins publics sont absolus depuis la racine
du domaine ; les pages locales à la racine du dépôt utilisent des chemins relatifs
pour le double-clic dans Explorer. Le sitemap et les URL canoniques sont propres
à chaque page.

Configurer le build avec Python et le répertoire de sortie `dist`, ou publier son
contenu avec le processus habituel. Aucun changement de compte, de DNS, de
configuration Cloudflare ou de déploiement n'a été exécuté.

Vérifier sur la prévisualisation que les URL canoniques correspondent bien aux URL
finales servies par Cloudflare, en particulier les deux pages de détail sans
extension. Les liens HTML pointent vers des fichiers existants. Ne publier sur
ngdataia.com qu'après contrôle.

## 6. Analytics et confidentialité

- Même identifiant GA4 : celui présent dans la V2.
- Même clé, durée et logique de consentement ; mêmes événements existants.
- La V3 identifie désormais chaque page séparément (routes connues seulement,
  sans query string ni fragments).
- Aucun chargement de Google sur le domaine local ou avant accord.
- Liens des mentions légales corrects depuis les sous-pages.
- Les tests Analytics sont simulés localement, sans aucun trafic envoyé à Google.
  Vérifier la remontée réelle dans GA4 en préproduction / production autorisée.

## 7. Validation

Contrôles exécutés sur cette version :
- 9 pages locales et 9 pages publiables : titres, identifiants, ancres, liens,
  fichiers, médias et sitemap.
- Tests simulés du consentement Analytics, du refus, de la révocation,
  des événements et des routes.
- Syntaxe des scripts JavaScript et du code Python.
- Vérification des 22 fichiers de ressources originaux et des trois CSS historiques.
- Relecture comparative des contenus de la V2 : aucune suppression des explications
  des projets, des résultats expérimentaux ou du parcours. Les textes de l'accueil
  et certains libellés ont été resserrés.

Le moteur Chromium local n'était pas disponible, et le navigateur distant ne
pouvait pas accéder au serveur de prévisualisation. Le rendu réellement affiché
sur les différentes tailles d'écran n'a donc pas été validé dans un navigateur
durant cette livraison. Un contrôle navigateur facultatif est fourni :

```powershell
python -m pip install playwright
python -m playwright install chromium
python tests/check_browser.py
```

Il contrôle les pages, les débordements horizontaux à plusieurs largeurs,
la navigation, le carrousel, l'agrandissement et les détails de compétences,
et produit des captures locales dans tests/captures. Ce contrôle reste à exécuter
sur une machine équipée d'un navigateur. Voir aussi `docs/VALIDATION.md`.
