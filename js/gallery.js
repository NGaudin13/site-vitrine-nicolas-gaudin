(() => {
"use strict";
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
  const step = (cards.length > 1 ? Math.abs(cards[1].offsetLeft - cards[0].offsetLeft) : 0) || cards[0].offsetWidth + gap;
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
})();
