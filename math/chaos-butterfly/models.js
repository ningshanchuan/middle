(() => {
  'use strict';

  // Fixed-step Runge–Kutta integration. Sampled paths make scrubbing and replay exact.
  function integrate(derivative, start, dt, stride, samples) {
    const path = [start];
    let state = start;
    for (let i = 1; i < samples; i++) {
      for (let sub = 0; sub < stride; sub++) {
        const k1 = derivative(state);
        const k2 = derivative(state.map((v, j) => v + dt * k1[j] / 2));
        const k3 = derivative(state.map((v, j) => v + dt * k2[j] / 2));
        const k4 = derivative(state.map((v, j) => v + dt * k3[j]));
        state = state.map((v, j) => v + dt * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]) / 6);
      }
      path.push(state);
    }
    return path;
  }

  const RAD = Math.PI / 180;
  const L = 0.65; // metres, for each massless rod
  const SWING_HZ = 120;
  const SWING_END = 20;

  function swingRates([a, b, da, db]) {
    // Equal point masses, equal rods, angles measured from straight down.
    const d = a - b, c = Math.cos(d), s = Math.sin(d), g = 9.81 / L;
    const forceA = -db * db * s - 2 * g * Math.sin(a);
    const forceB = da * da * s - g * Math.sin(b);
    const accelerationA = (forceA - c * forceB) / (2 - c * c);
    return [da, db, accelerationA, forceB - c * accelerationA];
  }

  function pendulum(angleA, angleB) {
    return integrate(swingRates, [angleA * RAD, angleB * RAD, 0, 0],
      1 / (SWING_HZ * 4), 4, SWING_END * SWING_HZ + 1).map(([a, b]) => {
      const x = L * Math.sin(a), y = L * Math.cos(a);
      return [x, y, x + L * Math.sin(b), y + L * Math.cos(b)];
    });
  }

  function nextPopulation(x, r) {
    return r * x * (1 - x);
  }

  function lorenzRates([x, y, z]) {
    return [10 * (y - x), x * (28 - z) - y, x * y - (8 / 3) * z];
  }

  window.ChaosButterfly = { models: Object.freeze({
    integrate, lorenzRates, nextPopulation, pendulum, swingRates, RAD, L, SWING_END, SWING_HZ
  }) };
})();
