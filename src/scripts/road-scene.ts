// Project the atmosphere onto the photograph's 2:1 coordinate space.
// Only the transparent effects layer is repainted. The hero is an ordinary
// responsive image and stays visible without scripting or motion.
export function animateRoad(scene: HTMLElement) {
  const canvas = scene.querySelector("canvas")!;
  const context = canvas.getContext("2d");
  const toggle = document.querySelector<HTMLButtonElement>(".motion-toggle")!;
  const picture = scene.querySelector("img")!;
  if (!context) return;
  const ctx = context;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = false,
    visible = false,
    frame = 0,
    clock = 0,
    last = 0;
  const rain = Array.from({ length: 185 }, () => ({
    x: Math.random() * 900,
    y: Math.random() * 450,
    depth: 0.24 + Math.random() ** 2,
  }));
  const spray = Array.from({ length: 140 }, () => ({
    wheel: [689, 767, 810, 850][Math.floor(Math.random() * 4)],
    seed: Math.random(),
    speed: 0.8 + Math.random(),
    height: 4 + Math.random() * 24,
  }));
  const glints = Array.from({ length: 80 }, () => ({
    seed: Math.random(),
    x: Math.random() * 1000,
    length: 6 + Math.random() * 35,
  }));
  function resize() {
    // Match object-fit:cover and the responsive focal point.
    const w = scene.clientWidth,
      h = scene.clientHeight;
    const width = Math.max(w, 2 * h);
    const anchor = parseFloat(getComputedStyle(picture).objectPosition) / 100;
    canvas.width = w;
    canvas.height = h;
    ctx.setTransform(
      width / 900,
      0,
      0,
      width / 900,
      (w - width) * anchor,
      (h - width / 2) / 2,
    );
  }
  function light(
    x: number,
    y: number,
    r: number,
    intensity: number,
    colour: string,
  ) {
    const halo = ctx.createRadialGradient(x, y, 0, x, y, r);
    halo.addColorStop(0, colour);
    halo.addColorStop(1, "transparent");
    ctx.fillStyle = halo;
    ctx.globalAlpha = intensity;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function draw(now: number) {
    frame = requestAnimationFrame(draw);
    if (now - last < 32) return;
    clock += Math.min(55, now - last) / 1000;
    last = now;
    const t = clock;
    ctx.clearRect(0, 0, 900, 450);
    ctx.globalCompositeOperation = "lighter";
    const beacon = (Math.cos(t * 4.2) * 0.5 + 0.5) ** 6;
    light(643, 82, 29, beacon * 0.82, "#ff891a");
    light(512, 103, 17, beacon * 0.56, "#ff971f");
    light(443, 194, 74, 0.13 + 0.04 * Math.sin(t * 0.83), "#ffa447");
    for (const [x, y] of [
      [487, 292],
      [649, 284],
    ]) {
      light(x, y, 39, 0.23, "#fff2d5");
      light(x, y, 12, 0.45, "#fff8d5");
    }
    // Mist lifts away from each wheel, fading as the droplets fall.
    for (const { wheel, seed, speed, height } of spray) {
      const age = (seed + t * speed) % 1;
      const y = 362 - (wheel - 689) * 0.25 - height * 4 * age * (1 - age);
      ctx.globalAlpha = 0.19 * (1 - age);
      ctx.fillStyle = "#cfdeeb";
      ctx.fillRect(wheel + age * speed * 90, y, 1 + age * 3, 0.7);
    }
    // Short specular streaks travel across the wet tarmac.
    for (const g of glints) {
      const z = (g.seed + t * 1.25) % 1;
      const x = ((g.x + z * 420) % 1000) - 50;
      const y = 383 + z * 92 - x * 0.032;
      const reflected = Math.min(Math.abs(x - 638), Math.abs(x - 478));
      ctx.strokeStyle = reflected < 44 ? "#ffeab4" : "#adc1d6";
      ctx.globalAlpha = Math.sin(z * Math.PI) * (reflected < 44 ? 0.16 : 0.055);
      ctx.lineWidth = 0.8 + z;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + g.length, y - g.length * 0.075);
      ctx.stroke();
    }
    ctx.strokeStyle = "#e4edff";
    for (const drop of rain) {
      const d = drop.depth;
      const x = (drop.x + t * d * 140) % 900,
        y = (drop.y + t * d * 204) % 450;
      ctx.globalAlpha = 0.12 * d;
      ctx.lineWidth = 0.6 * d;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 7 * d, y + 10 * d);
      ctx.stroke();
    }
  }
  function sync() {
    cancelAnimationFrame(frame);
    toggle.hidden = reduce.matches;
    if (reduce.matches) ctx.clearRect(0, 0, 900, 450);
    if (visible && !paused && !reduce.matches && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(draw);
    }
  }
  toggle.addEventListener("click", () => {
    paused = !paused;
    toggle.classList.toggle("paused", paused);
    toggle.setAttribute("aria-label", paused ? "Play scene" : "Pause scene");
    sync();
  });
  new ResizeObserver(resize).observe(scene);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(scene);
  reduce.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
}
