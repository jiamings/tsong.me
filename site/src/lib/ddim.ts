// The target is an equal-weight mixture of small Gaussians along two arcs.
const centers = Array.from({ length: 64 }, (_, i) => {
  const angle = Math.PI * (i % 32) / 31;
  const sign = i < 32 ? 1 : -1;
  return [sign * (2 * Math.cos(angle) - 1), sign * (2 * Math.sin(angle) - 0.5)];
});
const cleanVariance = 0.13 ** 2;

function gaussianNoise(count: number) {
  const points = new Float32Array(2 * count);
  // The same Box–Muller samples start every comparison.
  let seed = 42;
  function uniform() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return (seed + 0.5) / 2 ** 32;
  }
  for (let i = 0; i < points.length; i += 2) {
    const radius = Math.sqrt(-2 * Math.log(uniform()));
    const angle = 2 * Math.PI * uniform();
    points[i] = radius * Math.cos(angle);
    points[i + 1] = radius * Math.sin(angle);
  }
  return points;
}

// x(theta) = a * data + b * noise, with a = sin(theta), b = cos(theta).
// The probability flow velocity is E[b * data - a * noise | x(theta)].
function velocity(x: number, y: number, a: number, b: number) {
  const variance = b * b + a * a * cleanVariance;
  let mx = 0, my = 0, sum = 0;
  for (const center of centers) {
    const u = x - a * center[0], v = y - a * center[1];
    const w = Math.exp(-(u * u + v * v) / (2 * variance));
    mx += w * center[0];
    my += w * center[1];
    sum += w;
  }
  // Conditional means given the noisy point, averaged over mixture components.
  mx /= sum;
  my /= sum;
  const rx = (x - a * mx) / variance, ry = (y - a * my) / variance;
  const cleanX = mx + a * cleanVariance * rx, cleanY = my + a * cleanVariance * ry;
  return [b * cleanX - a * b * rx, b * cleanY - a * b * ry];
}

export function sampleMoons(count: number, steps: number, solver: "ddim" | "ode" = "ddim") {
  const frames = [gaussianNoise(count)];
  const delta = Math.PI / (2 * steps);
  const cos = Math.cos(delta), sin = Math.sin(delta);
  for (let k = 0; k < steps; k++) {
    const a = Math.sin(k * delta), b = Math.cos(k * delta);
    const midA = Math.sin((k + 0.5) * delta), midB = Math.cos((k + 0.5) * delta);
    const prev = frames[k];
    const next = new Float32Array(prev.length);
    for (let i = 0; i < prev.length; i += 2) {
      const x = prev[i], y = prev[i + 1];
      const [vx, vy] = velocity(x, y, a, b);
      if (solver === "ddim") {
        // Deterministic DDIM written in velocity form, equivalent to reusing
        // the current clean and noise estimates at the next noise level.
        next[i] = cos * x + sin * vx;
        next[i + 1] = cos * y + sin * vy;
      } else {
        // Explicit midpoint integration of the same continuous velocity field.
        const [ux, uy] = velocity(x + delta * vx / 2, y + delta * vy / 2, midA, midB);
        next[i] = x + delta * ux;
        next[i + 1] = y + delta * uy;
      }
    }
    frames.push(next);
  }
  return frames;
}
