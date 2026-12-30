(() => {
"use strict";
/* ============================================================
   1. MENU MOBILE (ouvrir / fermer)
   ============================================================ */
document.documentElement.classList.add("js");
const menu = document.querySelector(".menu-toggle");
const links = document.getElementById("navigation");
menu.setAttribute("aria-expanded", "true");
links.classList.add("open");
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
})();
