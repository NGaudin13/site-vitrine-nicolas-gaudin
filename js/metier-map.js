(() => {
"use strict";
/* ============================================================
   4. SCHÉMA MÉTIER (trace les flèches entre les blocs)
   ============================================================ */
(() => {
  const f = document.querySelector(".metier-map-flow");
  const q = (s) => f.querySelector(s);
  function draw() {
    const b = f.getBoundingClientRect();
    // Échelle d'affichage (1 = normal, 0.85 = site réduit à 85 % sur grand écran).
    const k = b.width / f.offsetWidth || 1;
    const r = (s) => {
      const a = q(s).getBoundingClientRect();
      return {
        l: (a.left - b.left) / k,
        r: (a.right - b.left) / k,
        t: (a.top - b.top) / k,
        b: (a.bottom - b.top) / k,
        x: (a.left - b.left + a.width / 2) / k,
        y: (a.top - b.top + a.height / 2) / k,
      };
    };
    const ref = r(".metier-reference"),
      eng = r(".metier-engine"),
      label = r(".metier-branch-label"),
      last = r(".metier-loop-stage:last-child"),
      loop = r(".metier-loop"),
      ret = r(".metier-return");
    const mobile = matchMedia("(max-width:800px)").matches;
    const lane = -14;
    const bottom = ret.b + 8;
    // Flèche verte de retour : sur téléphone, elle part du texte « Enrichissement… »
    q(".metier-wire-return").setAttribute(
      "d",
      mobile
        ? `M ${ret.l + 40} ${ret.b} V ${ret.b + 12} H ${lane} V ${ref.y} H ${ref.l - 2}`
        : `M ${last.x} ${loop.b} V ${bottom} H ${lane} V ${ref.y} H ${ref.l - 2}`,
    );
    // Flèches orange : droites et centrées (bloc noir -> « incertaine » -> boucle)
    q(".metier-wire-branch").setAttribute("d", mobile ? "" : `M ${eng.x} ${eng.b} V ${label.t - 2}`);
    q(".metier-wire-next").setAttribute("d", `M ${label.x} ${label.b} V ${loop.t - 2}`);
  }
  new ResizeObserver(draw).observe(f);
  window.addEventListener("load", draw);
  draw();
})();
})();
