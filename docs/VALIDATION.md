# Liste de validation avant de remplacer la V2

## Contrôles réalisés sur les fichiers

- [x] Arborescence à sept pages de contenu, mentions et 404.
- [x] Layout, header, footer, sections et CSS source séparés.
- [x] Les pages locales fonctionnent avec des chemins relatifs ; les fichiers
  et les ancres existants sont vérifiés.
- [x] Les fichiers de la version publique sont générés et vérifiés.
- [x] Les ressources originales (22 fichiers) sont conservées sans modification.
- [x] Le CSS historique global assemblé, mobile et desktop est identique à la V2.
- [x] Les scripts sont vérifiés syntaxiquement ; le schéma reprend le calcul V2.
- [x] Google Analytics : identifiant, consentement et événements conservés ;
  routes multipages vérifiées par simulation sans envoi externe.
- [x] Titre, description et URL canonique par page ; sitemap actualisé.
- [x] Les contenus substantiels de la V2 sont transférés dans la V3.
- [x] L'archive est indépendante du dépôt en production.
- [x] Révision de l’accueil : cinq bénéfices sous la présentation, six compétences
  visibles sur l’accueil et dans Savoir-faire, deux cartes projet partagées avec le catalogue.
- [x] Cartes projet : finalité distincte et deux paragraphes, sur les deux pages.
- [x] Règles CSS locales : justification des descriptions sur grand écran,
  alignement à gauche sur tablette et téléphone ; CSS V2 conservé.
- [x] Les anciens liens vers les bénéfices et les compétences restent valides.

## Validation réelle à faire dans la prévisualisation

- [ ] Chrome et Edge à 100 %, à 1920 et 1440 px : vérifier la densité et les flèches.
- [ ] Tablette (768 et 1024 px) : menu, lisibilité, diagramme.
- [ ] Téléphone (360 et 390 px) : pas de débordement horizontal ni de trous dans les textes.
- [ ] Démonstration vidéo, PDF, galerie, modal, menu et détails des compétences.
- [ ] Navigation depuis les anciennes URL à fragment V2.
- [ ] URL finales, canonicals, sitemap et 404 servie depuis un chemin inconnu.
- [ ] Refus Analytics : aucun script Google ; acceptation puis retrait.
- [ ] Vérifier le temps réel GA4 sur un environnement autorisé.
- [ ] Déploiement sur une branche de validation ; contrôle complet avant main.

Le navigateur réel n'a pas été accessible lors de cette livraison.
Ne pas marquer les vérifications visuelles ou GA4 en production comme réussies
sans les avoir réalisées.
