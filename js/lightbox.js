(() => {
"use strict";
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
})();
