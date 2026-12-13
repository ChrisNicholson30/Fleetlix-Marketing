import { qs, qsa, prefersReducedMotion } from "./lib/env";
const menu = qs("button.menu")!;
const links = qs("#links")!;
function openMenu(open: boolean) {
  menu.setAttribute("aria-expanded", String(open));
  links.classList.toggle("open", open);
}
menu.addEventListener("click", () =>
  openMenu(!links.classList.contains("open")),
);
links.addEventListener("click", () => openMenu(false));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && links.classList.contains("open")) {
    openMenu(false);
    (menu as HTMLElement).focus();
  }
});
for (const deck of qsa("[data-deck]")) {
  const pages = qsa<HTMLElement>("article", deck);
  const tabs = qsa("[data-select]", deck);
  let index = 0;
  for (const button of qsa<HTMLElement>("button", deck)) {
    button.addEventListener("click", () => {
      index =
        button.dataset.select !== undefined
          ? Number(button.dataset.select)
          : (index + Number(button.dataset.step) + pages.length) % pages.length;
      pages.forEach((page, i) => (page.hidden = i !== index));
      tabs.forEach((tab, i) =>
        tab.setAttribute("aria-pressed", String(i === index)),
      );
    });
  }
}
const reveal = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    target.classList.add("is-visible");
    if (!prefersReducedMotion() && target.closest(".story")) {
      target.animate(
        [
          { opacity: 0, transform: "translateY(32px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 750, easing: "cubic-bezier(.2,.75,.2,1)" },
      );
    }
    reveal.unobserve(target);
  }
});
qsa("[data-reveal],.story h2,.chapters article").forEach((el) =>
  reveal.observe(el),
);
