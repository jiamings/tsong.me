// Start at (0, 0) with velocity (1, 0.8x). Both methods use the same
// interval and units, so the distance between endpoints is the y error.
export function compareSteps(s: number, steps: number) {
  const h = s / steps;
  const points = [{ x: 0, y: 0 }];
  for (let i = 0; i < steps; i++) {
    const { x, y } = points[i];
    points.push({ x: x + h, y: y + h * 0.8 * x });
  }
  const target = { x: s, y: 0.4 * s * s };
  return { points, target, error: target.y - points[steps].y };
}

export function setupFlowComparison(figure: HTMLElement) {
  const slider = figure.querySelector("input")!;
  const play = figure.querySelector<HTMLButtonElement>(".animate")!;
  const choices = figure.querySelectorAll<HTMLButtonElement>("[aria-pressed]");
  const time = figure.querySelector("[data-time]")!;
  const error = figure.querySelector("[data-error]")!;
  const local = figure.querySelector(".local")!;
  const direct = figure.querySelector(".direct")!;
  const gap = figure.querySelector(".gap")!;
  const estimate = figure.querySelector(".estimate")!;
  const target = figure.querySelector(".target")!;
  const dots = figure.querySelector(".evaluations")!;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let steps = 1;
  let active = !motion.matches;
  let visible = false;
  let frame = 0;
  let last = 0;
  const duration = 7000;
  const min = Number(slider.min);
  let elapsed = active ? 0 : duration;

  // The SVG uses 500 units per state unit, with y increasing upward.
  const project = ({ x, y }: { x: number; y: number }) => [70 + x * 500, 250 - y * 500];

  function draw(s: number) {
    const result = compareSteps(s, steps);
    const path = result.points.map(project);
    const end = project(result.target);
    direct.setAttribute("d", "M" + path[0] + "L" + end);
    local.setAttribute("d", "M" + path.join("L"));
    gap.setAttribute("d", "M" + end + "L" + path[steps]);
    estimate.setAttribute("transform", "translate(" + path[steps] + ")");
    target.setAttribute("transform", "translate(" + end + ")");
    for (let i = 1; i < steps; i++) {
      dots.children[i - 1].setAttribute("transform", "translate(" + path[i] + ")");
    }
    slider.valueAsNumber = s;
    time.textContent = s.toFixed(2);
    error.textContent = result.error.toFixed(3);
    slider.setAttribute("aria-valuetext", s.toFixed(2) + ", DDIM error " + error.textContent);
  }

  function tick(now: number) {
    elapsed = Math.min(duration, elapsed + (last ? now - last : 0));
    last = now;
    draw(min + (1 - min) * elapsed / duration);
    if (elapsed < duration) frame = requestAnimationFrame(tick);
    else {
      active = false;
      sync();
    }
  }

  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    const action = active ? "Pause" : elapsed >= duration ? "Replay" : "Play";
    play.textContent = action;
    play.setAttribute("aria-label", action + " comparison");
    if (visible && !document.hidden && active) frame = requestAnimationFrame(tick);
  }

  play.addEventListener("click", () => {
    if (elapsed >= duration) elapsed = 0;
    active = !active;
    sync();
  });
  function pauseAtSlider() {
    active = false;
    elapsed = duration * (slider.valueAsNumber - min) / (1 - min);
    sync();
    draw(slider.valueAsNumber);
  }
  slider.addEventListener("input", pauseAtSlider);
  choices.forEach(button => button.addEventListener("click", () => {
    choices.forEach(other => other.setAttribute("aria-pressed", String(button === other)));
    steps = Number(button.textContent);
    dots.replaceChildren();
    for (let i = 1; i < steps; i++) {
      const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      dot.setAttribute("r", "4.5");
      dots.append(dot);
    }
    pauseAtSlider();
  }));

  figure.querySelector<HTMLElement>(".flow-tools")!.hidden = false;
  draw(active ? min : 1);
  sync();
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= 0.35;
    sync();
  }, { threshold: 0.35 }).observe(figure);
  document.addEventListener("visibilitychange", sync);
  motion.addEventListener("change", () => {
    if (motion.matches) {
      active = false;
      sync();
    }
  });
}
