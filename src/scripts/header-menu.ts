import { qs } from "./lib/env";

const menu = qs<HTMLButtonElement>("button.menu")!;
const links = qs<HTMLElement>("#links")!;
const header = menu.closest("header")!;

function setOpen(open: boolean) {
  menu.setAttribute("aria-expanded", String(open));
  links.classList.toggle("open", open);
  if (open) links.querySelector("a")?.focus({ preventScroll: true });
}

menu.addEventListener("click", () => setOpen(!links.classList.contains("open")));
document.addEventListener("click", (event) => {
  if (!menu.contains(event.target as Node)) setOpen(false);
});
header.addEventListener("focusout", (event) => {
  if (event.relatedTarget && !header.contains(event.relatedTarget as Node)) setOpen(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && links.classList.contains("open")) {
    setOpen(false);
    menu.focus();
  }
});
matchMedia("(max-width: 1100px)").addEventListener("change", () => setOpen(false));
