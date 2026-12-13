import { qs, qsa, prefersReducedMotion } from "./lib/env";
import { animateRoad } from "./road-scene";

const gallery = qs<HTMLElement>(".demo-scenes");
const dialog = qs<HTMLDialogElement>(".road dialog");
if (gallery && dialog) {
  const player = qs<HTMLVideoElement>("video", dialog)!;
  const zoom = qs<HTMLButtonElement>(".magnify", dialog)!;
  function setZoom(enabled: boolean) {
    dialog!.classList.toggle("zoomed", enabled);
    zoom.setAttribute("aria-pressed", String(enabled));
    zoom.textContent = enabled ? "Fit to screen" : "Zoom in";
  }
  zoom.addEventListener("click", () =>
    setZoom(!dialog.classList.contains("zoomed")),
  );
  const demos = qsa<HTMLAnchorElement>("[data-demo]", gallery);
  // Run each muted preview once when it enters the viewport. Respect
  // reduced motion and keep the manual player available on every device.
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const link = entry.target as HTMLAnchorElement;
        const clip = qs<HTMLVideoElement>("video", link)!;
        if (
          entry.intersectionRatio < 0.35 ||
          prefersReducedMotion() ||
          dialog.open
        ) {
          clip.pause();
          continue;
        }
        if (!clip.src) clip.src = link.href;
        if (!clip.ended) {
          clip.playbackRate = 1.3;
          clip.play().catch(() => {
            /* The poster remains available if autoplay is blocked. */
          });
        }
      }
    },
    { threshold: 0.35 },
  );
  for (const link of demos) {
    observer.observe(link);
  }
  const heroDemo = qs<HTMLAnchorElement>(".road .cinema .watch");
  const triggers = heroDemo ? [...demos, heroDemo] : demos;
  for (const trigger of triggers) {
    const link = demos.find((demo) => demo.href === trigger.href);
    if (!link) continue;
    trigger.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      event.preventDefault();
      qsa<HTMLVideoElement>("video", gallery).forEach((v) => v.pause());
      qs("#demo-title", dialog)!.textContent = link.dataset.title!;
      qs("#demo-description", dialog)!.textContent = link.dataset.description!;
      player.poster = qs<HTMLVideoElement>("video", link)!.poster;
      dialog.classList.toggle("phone", link.classList.contains("driver"));
      setZoom(false);
      player.src = link.href;
      dialog.showModal();
      player.play().catch(() => {
        /* Native controls provide manual playback. */
      });
    });
  }
  dialog.addEventListener("close", () => {
    player.pause();
    player.removeAttribute("src");
    player.load();
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}
const landscape = qs<HTMLElement>(".landscape");
if (landscape) animateRoad(landscape);

// Touch browsers may defer :active until a tap is recognised. Show the
// press immediately without intercepting scrolling or link navigation.
for (const link of qsa<HTMLElement>(
  ".road .action, .road .watch, .road .film",
)) {
  link.addEventListener("pointerdown", (event) => {
    if (event.isPrimary && event.pointerType === "touch")
      link.classList.add("is-pressed");
  });
  for (const type of ["pointerup", "pointercancel", "pointerleave"]) {
    link.addEventListener(type, () => link.classList.remove("is-pressed"));
  }
}
