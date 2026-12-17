// Deterministic DDIM (eta = 0) with an analytic noise predictor.
// The target is an equal-weight mixture of small Gaussians along two arcs.
export function sampleMoons(count: number, steps: number) {
  const centers = Array.from({ length: 64 }, (_, i) => {
    const angle = Math.PI * (i % 32) / 31;
    const sign = i < 32 ? 1 : -1;
    return [sign * (Math.cos(angle) - 0.5), sign * (Math.sin(angle) - 0.25)];
  });
  const frames = [new Float32Array(2 * count)];
  // Reproducible Gaussian starting points using Box–Muller.
  let seed = 42;
  function uniform() {
    seed = Math.imul(1664525, seed) + 1013904223 >>> 0;
    return (seed + 0.5) / 2 ** 32;
  }
  for (let i = 0; i < 2 * count; i += 2) {
    const radius = Math.sqrt(-2 * Math.log(uniform()));
    const angle = 2 * Math.PI * uniform();
    frames[0][i] = radius * Math.cos(angle);
    frames[0][i + 1] = radius * Math.sin(angle);
  }

  const delta = Math.PI / (2 * steps);
  for (let k = 0; k < steps; k++) {
    // x_t = a x_0 + b epsilon, with a increasing from 0 to 1.
    const a = Math.sin(k * delta), b = Math.cos(k * delta);
    const nextA = Math.sin((k + 1) * delta), nextB = Math.cos((k + 1) * delta);
    const cleanVariance = 0.065 ** 2;
    const variance = b * b + a * a * cleanVariance;
    const prev = frames[k];
    const next = new Float32Array(prev.length);
    for (let i = 0; i < prev.length; i += 2) {
      const x = prev[i], y = prev[i + 1];
      let mx = 0, my = 0, sum = 0;
      for (const center of centers) {
        const u = x - a * center[0], v = y - a * center[1];
        const w = Math.exp(-(u * u + v * v) / (2 * variance));
        mx += w * center[0];
        my += w * center[1];
        sum += w;
      }
      // Posterior means of the center, clean point, and noise under the mixture.
      mx /= sum;
      my /= sum;
      const rx = (x - a * mx) / variance, ry = (y - a * my) / variance;
      const cleanX = mx + a * cleanVariance * rx, cleanY = my + a * cleanVariance * ry;
      // DDIM reuses the predicted noise at the next signal-to-noise ratio.
      next[i] = nextA * cleanX + nextB * b * rx;
      next[i + 1] = nextA * cleanY + nextB * b * ry;
    }
    frames.push(next);
  }
  return frames;
}
