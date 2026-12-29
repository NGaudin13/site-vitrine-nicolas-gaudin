(() => {
  "use strict";
  const routes = {
    "#expertise": "savoir-faire/index.html#expertise",
    "#projets": "realisations/index.html#projets",
    "#preetl": "realisations/preetl-dqc.html#preetl",
    "#suivi": "realisations/suivi-dossiers.html#suivi",
    "#autres-realisations": "realisations/index.html#autres-realisations",
    "#parcours": "parcours/index.html#parcours",
    "#travaux": "recherche-formation/index.html#travaux",
    "#resultats": "recherche-formation/index.html#resultats"
  };
  // Only for links entering the former one-page site, not normal internal clicks.
  const path = routes[location.hash];
  if (path) location.replace(path);
})();
