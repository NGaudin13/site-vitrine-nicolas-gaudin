/* ============================================================
   Script unique du site (tous les scripts sont ici).
   1. Menu mobile  2. Galerie des résultats
   3. Agrandissement des images  4. Schéma métier (flèches)
   ============================================================ */
"use strict";

/* ============================================================
   1. MENU MOBILE (ouvrir / fermer)
   ============================================================ */
document.documentElement.classList.add("js");
const menu = document.querySelector(".menu-toggle");
const links = document.getElementById("navigation");
function closeMenu() {
  menu.setAttribute("aria-expanded", "false");
  links.classList.remove("open");
}
menu.addEventListener("click", () => {
  const opening = menu.getAttribute("aria-expanded") !== "true";
  menu.setAttribute("aria-expanded", String(opening));
  links.classList.toggle("open", opening);
});
links.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeMenu();
});

/* ============================================================
   2. GALERIE DES RÉSULTATS (précédent / suivant / compteur)
   ============================================================ */
const gallery = document.getElementById("gallery");
const cards = [...gallery.querySelectorAll(".graph")];
const count = document.getElementById("gallery-count");
const prev = document.getElementById("prev"),
  next = document.getElementById("next");
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function metrics() {
  const gap = parseFloat(getComputedStyle(gallery).columnGap) || 0;
  const step = cards[0].getBoundingClientRect().width + gap;
  const index = Math.max(0, Math.min(cards.length - 1, Math.round(gallery.scrollLeft / step)));
  const visible = Math.max(1, Math.floor((gallery.clientWidth + gap + 2) / step));
  return { step, index, visible };
}
function update() {
  const { index, visible } = metrics();
  const last = Math.min(index + visible, cards.length);
  count.textContent = (visible > 1 ? index + 1 + "–" + last : index + 1) + " / " + cards.length;
  prev.disabled = gallery.scrollLeft < 3;
  next.disabled = gallery.scrollLeft + gallery.clientWidth >= gallery.scrollWidth - 3;
}
function move(direction) {
  const { step, index } = metrics();
  gallery.scrollTo({
    left: Math.max(0, Math.min(gallery.scrollWidth - gallery.clientWidth, (index + direction) * step)),
    behavior: reduced ? "auto" : "smooth",
  });
}
prev.addEventListener("click", () => move(-1));
next.addEventListener("click", () => move(1));
gallery.addEventListener("scroll", update, { passive: true });
gallery.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    e.preventDefault();
    move(e.key === "ArrowRight" ? 1 : -1);
  }
});
window.addEventListener("resize", update);
update();

/* ============================================================
   3. AGRANDISSEMENT DES IMAGES (fenêtre lightbox)
   ============================================================ */
const modal = document.getElementById("lightbox");
const large = document.getElementById("lightbox-image");
const caption = document.getElementById("lightbox-caption");
let trigger = null;
document.querySelectorAll("[data-zoom]").forEach((button) =>
  button.addEventListener("click", () => {
    trigger = button;
    large.src = button.dataset.zoom;
    large.alt = button.querySelector("img").alt;
    caption.textContent = button.dataset.caption;
    if (typeof modal.showModal === "function") modal.showModal();
    else window.open(large.src, "_blank", "noopener");
  }),
);
document.getElementById("close-lightbox").addEventListener("click", () => modal.close());
modal.addEventListener("click", (e) => {
  if (e.target === modal) modal.close();
});
modal.addEventListener("close", () => {
  large.removeAttribute("src");
  if (trigger) trigger.focus();
});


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
