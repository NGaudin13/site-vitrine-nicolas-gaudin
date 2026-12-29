# Cahier des charges V3

## Positionnement retenu

Une vitrine d'expertise Data & IA destinée à la fois aux entreprises, aux recruteurs
et aux profils techniques. Nicolas Gaudin associe l'ingénierie des données,
l'intelligence artificielle et le développement logiciel, avec une démarche
scientifique de contrôle et d'évaluation. La transmission de connaissances
renforce cette identité.

Le lecteur doit comprendre immédiatement :
- les problématiques métier que Nicolas sait résoudre ;
- la manière dont il intègre réellement l'IA et les copilotes dans des applications ;
- le rôle des connaissances métier, des vérifications et de la maîtrise humaine ;
- les preuves apportées par les réalisations et l'expérimentation ;
- le parcours scientifique et informatique, les diplômes et les publications.

## Arborescence et hiérarchie éditoriale

L'accueil est une synthèse, pas un CV complet ni un article scientifique.
Le bandeau des cinq bénéfices métier de l’IA apparaît juste après la présentation,
sans accordéon. Les six contributions à une équipe suivent immédiatement ce bandeau
et restent également accessibles dans Savoir-faire, depuis le même fragment source.
Les deux applications sont au premier plan. Les résultats sélectionnés sont
accompagnés de leur périmètre et renvoient vers les détails.

Savoir-faire expose la démarche générale et son schéma. Réalisations présente
les applications et les autres projets ; les deux études de cas ont des
pages autonomes. Recherche & formation regroupe l'article (projet d'article,
pas un article annoncé comme publié), le support de cours, les conférences
et les cinq résultats graphiques. Parcours présente la trajectoire, les
diplômes obtenus, le CV et les technologies. Contact et mentions légales
restent accessibles depuis toutes les pages principales.

## Cartographie des contenus V2

| Contenu | Destination V3 |
|---|---|
| Présentation et portrait | Accueil |
| 6 contributions à une équipe | Accueil et Savoir-faire, toutes visibles |
| 5 bénéfices métier | Accueil, immédiatement après la présentation |
| 2 axes Data & Software Engineering et schéma | Savoir-faire |
| PreETL-DQC, détails, architecture | Fiche projet dédiée |
| Suivi de dossiers, détails, vidéo, copilote | Fiche projet dédiée |
| Conception de bases, laboratoire, BI, calcul scientifique | Catalogue Réalisations, tous visibles |
| 3 indicateurs expérimentaux (avec contexte) | Accueil et Recherche & formation |
| 5 graphiques et limites | Recherche & formation |
| Projet d'article et PDF | Recherche & formation, lien depuis PreETL-DQC |
| Cours en 5 modules, support, conférences | Recherche & formation |
| Expériences, diplômes, publications, compétences | Parcours |
| CV PDF | Accueil et Parcours |
| Mentions et consentement | Toutes les pages principales et mentions légales |

## Design et développement

Conserver le bleu profond, le vert, le doré, la typographie, les vrais visuels
de la V2, le zoom desktop et ses choix responsive. Conserver les explications
métier, éviter les sigles inexpliqués dans les résumés, et ne pas généraliser
des résultats à toute situation métier.

Les composants de présentation sont partagés ; les contenus sont séparés des
mises en page. Les pages sont statiques, disponibles hors ligne, et ne
dépendent pas d'une injection JavaScript pour la navigation ou les textes.
La construction est volontairement simple (bibliothèque standard Python).
Le responsive V2 n'est pas réécrit à l'aveugle : les nouveaux composants
ont une feuille séparée.
