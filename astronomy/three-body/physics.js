/* Three point masses, with G = 1. State layout per body: x, y, z, vx, vy, vz. */
window.ThreeBodyPhysics = (() => {
  'use strict';

  const SOFTENING = 1e-9;
  const pair = (a, b) => [[a, b, 0], [a, b, 0], [-2 * a, -2 * b, 0]];
  const state = (positions, velocities) => Float64Array.from(
    positions.flatMap((position, i) => [...position, ...velocities[i]])
  );

  function center(s, masses, offset = 0) {
    const total = masses[0] + masses[1] + masses[2];
    return [0, 1, 2].map(k =>
      (masses[0] * s[offset + k] + masses[1] * s[6 + offset + k] + masses[2] * s[12 + offset + k]) / total
    );
  }

  function barycentric(s, masses) {
    for (const offset of [0, 3]) {
      const mean = center(s, masses, offset);
      for (let i = 0; i < 18; i += 6) {
        for (let axis = 0; axis < 3; axis++) s[i + offset + axis] -= mean[axis];
      }
    }
    return s;
  }

  function circularTriangle(masses, angle = Math.PI / 3) {
    const omega = Math.sqrt((masses[0] + masses[1] + masses[2]) / (1 + SOFTENING ** 2) ** 1.5);
    const positions = [[0, 0, 0], [1, 0, 0], [Math.cos(angle), Math.sin(angle), 0]];
    return barycentric(state(positions, positions.map(([x, y]) => [-omega * y, omega * x, 0])), masses);
  }

  const sunGM = 132712440041.27942; // km³/s², JPL DE440
  const moonDistance = 384400 / 149597870.7; // AU
  function solarLunar(masses) {
    const [sun, earth, moon] = masses;
    const inner = earth + moon, outerSpeed = Math.sqrt(sun + inner);
    const innerSpeed = Math.sqrt(inner / moonDistance), tilt = 5.145 * Math.PI / 180;
    const moonShare = moon / inner, earthShare = earth / inner;
    // Earth–Moon center starts one AU from the Sun; inner and outer prograde circles
    // are initialized at their ascending-node alignment. Every body then feels both others.
    return barycentric(state(
      [[0, 0, 0], [1 - moonShare * moonDistance, 0, 0], [1 + earthShare * moonDistance, 0, 0]],
      [[0, 0, 0],
        [0, outerSpeed - moonShare * innerSpeed * Math.cos(tilt), -moonShare * innerSpeed * Math.sin(tilt)],
        [0, outerSpeed + earthShare * innerSpeed * Math.cos(tilt), earthShare * innerSpeed * Math.sin(tilt)]]
    ), masses);
  }

  function preset(key) {
    let masses = [1, 1, 1], s;
    switch (key) {
      // Moore (1993); Chenciner–Montgomery (2000), Fig. 1: Simó's published digits.
      // r1 = (0.97000436,-0.24308753), r2 = -r1, r3 = 0;
      // v1 = v2 = (0.466203685,0.43236573), v3 = -2v1, T = 6.32591398.
      case 'eight':
        s = state([[0.97000436, -0.24308753, 0], [-0.97000436, 0.24308753, 0], [0, 0, 0]],
          pair(0.466203685, 0.43236573));
        break;
      // Šuvakov–Dmitrašinović (2013), Table I: r1=(-1,0), r2=(1,0), r3=0,
      // v2=v1, v3=-2v1. Higher-precision v1 and T supplied by Šuvakov and
      // published in Liao's comment, arXiv:1312.6796, Table I.
      case 'butterfly':
        s = state([[-1, 0, 0], [1, 0, 0], [0, 0, 0]], pair(0.306892758965492, 0.125506782829762));
        break;
      case 'moth':
        s = state([[-1, 0, 0], [1, 0, 0], [0, 0, 0]], pair(0.383443534851074, 0.377363693237305));
        break;
      case 'yin':
        s = state([[-1, 0, 0], [1, 0, 0], [0, 0, 0]], pair(0.282698682308198, 0.327208786129952));
        break;
      // Lagrange's circular central configuration, side 1, v = ω × r after
      // centering. Gascheau's ratio is below 1/27 for [1,.01,.01], above for [1,1,1].
      case 'triangle':
        masses = [1, 0.01, 0.01];
        s = circularTriangle(masses);
        break;
      case 'equalTriangle':
        s = circularTriangle(masses);
        break;
      // Euler's symmetric circular central configuration: x = [-1,0,1].
      // Outer acceleration at unit radius is 1 + 1/4 in the Newtonian limit.
      case 'euler': {
        const omega = Math.sqrt(1 / (1 + SOFTENING ** 2) ** 1.5 + 2 / (4 + SOFTENING ** 2) ** 1.5);
        s = state([[-1, 0, 0], [0, 0, 0], [1, 0, 0]], [[0, -omega, 0], [0, 0, 0], [0, omega, 0]]);
        break;
      }
      // Idealized Sun–Jupiter restricted problem, separation 1. JPL DE440
      // Jupiter-system GM 126712764.1 / solar GM; massless tracer launched
      // 4° beyond the analytic L4/L5 position with local corotation velocity.
      case 'trojan4':
      case 'trojan5':
        masses = [1, 126712764.1 / sunGM, 0];
        s = circularTriangle(masses, (key === 'trojan4' ? 1 : -1) * 64 * Math.PI / 180);
        break;
      // Burrau (1913), as tabulated in Harries (2015), §6:
      // m = (3,4,5), r = ((1,3),(-2,-1),(1,-1)), all at rest.
      case 'burrau':
        masses = [3, 4, 5];
        s = state([[1, 3, 0], [-2, -1, 0], [1, -1, 0]], [[0, 0, 0], [0, 0, 0], [0, 0, 0]]);
        break;
      // JPL DE440 GM ratios; one AU outer radius, NASA mean lunar radius
      // 384400 km and 5.145° inclination. Circular two-body speeds at t=0.
      case 'moon':
        masses = [1, 398600.435507 / sunGM, 4902.800118 / sunGM];
        s = solarLunar(masses);
        break;
      default:
        throw new Error('Unknown orbit: ' + key);
    }
    return { s, masses, eps: SOFTENING };
  }

  function derivative(s, masses, eps2, out) {
    for (let i = 0; i < 18; i += 6) {
      out[i] = s[i + 3];
      out[i + 1] = s[i + 4];
      out[i + 2] = s[i + 5];
      out[i + 3] = out[i + 4] = out[i + 5] = 0;
    }
    for (let i = 0; i < 12; i += 6) {
      for (let j = i + 6; j < 18; j += 6) {
        const x = s[j] - s[i], y = s[j + 1] - s[i + 1], z = s[j + 2] - s[i + 2];
        const r2 = x * x + y * y + z * z + eps2;
        const inv = 1 / (r2 * Math.sqrt(r2));
        const a = masses[j / 6] * inv, b = masses[i / 6] * inv;
        out[i + 3] += x * a;
        out[i + 4] += y * a;
        out[i + 5] += z * a;
        out[j + 3] -= x * b;
        out[j + 4] -= y * b;
        out[j + 5] -= z * b;
      }
    }
  }

  function closeStep(s, masses, eps2) {
    let limit = Infinity;
    for (let i = 0; i < 12; i += 6) {
      for (let j = i + 6; j < 18; j += 6) {
        const x = s[j] - s[i], y = s[j + 1] - s[i + 1], z = s[j + 2] - s[i + 2];
        const u = s[j + 3] - s[i + 3], v = s[j + 4] - s[i + 4], w = s[j + 5] - s[i + 5];
        const r2 = x * x + y * y + z * z + eps2, r = Math.sqrt(r2);
        limit = Math.min(limit, 0.12 * Math.sqrt(r2 * r / (masses[i / 6] + masses[j / 6])),
          0.18 * r / Math.sqrt(u * u + v * v + w * w));
      }
    }
    return limit;
  }

  // Dormand–Prince embedded RK5(4). Only accepted steps are copied into the
  // live states. Comparisons share the stricter step/error limit of either run.
  const coefficients = [
    [1 / 5], [3 / 40, 9 / 40], [44 / 45, -56 / 15, 32 / 9],
    [19372 / 6561, -25360 / 2187, 64448 / 6561, -212 / 729],
    [9017 / 3168, -355 / 33, 46732 / 5247, 49 / 176, -5103 / 18656],
    [35 / 384, 0, 500 / 1113, 125 / 192, -2187 / 6784, 11 / 84]
  ];
  const fourth = [5179 / 57600, 0, 7571 / 16695, 393 / 640, -92097 / 339200, 187 / 2100, 1 / 40];
  const errorWeights = fourth.map((weight, i) => (coefficients[5][i] || 0) - weight);

  function integrator(masses, eps) {
    const eps2 = eps * eps, stages = Array.from({ length: 7 }, () => new Float64Array(18));
    const work = new Float64Array(18), candidates = [new Float64Array(18), new Float64Array(18)];
    let nextStep = 0.01;

    function estimate(s, h, candidate) {
      derivative(s, masses, eps2, stages[0]);
      for (let n = 0; n < coefficients.length; n++) {
        const row = coefficients[n];
        for (let k = 0; k < 18; k++) {
          let sum = 0;
          for (let j = 0; j < row.length; j++) sum += row[j] * stages[j][k];
          work[k] = s[k] + h * sum;
        }
        derivative(work, masses, eps2, stages[n + 1]);
      }
      candidate.set(work);
      let error = 0;
      for (let k = 0; k < 18; k++) {
        let sum = 0;
        for (let j = 0; j < stages.length; j++) sum += errorWeights[j] * stages[j][k];
        const tolerance = 2e-13 + 2e-12 * Math.max(Math.abs(s[k]), Math.abs(candidate[k]));
        error = Math.max(error, Math.abs(h * sum) / tolerance);
      }
      return error;
    }

    return {
      advance(runs, from, target, budget = 400) {
        let time = from, attempts = 0;
        while (target - time > 1e-13 && attempts++ < budget) {
          let h = Math.min(target - time, nextStep, 0.075);
          for (const s of runs) h = Math.min(h, closeStep(s, masses, eps2));
          if (!(h > 0) || time + h === time) break;
          let error = 0;
          for (let i = 0; i < runs.length; i++) error = Math.max(error, estimate(runs[i], h, candidates[i]));
          if (!Number.isFinite(error)) break;
          if (error <= 1) {
            for (let i = 0; i < runs.length; i++) runs[i].set(candidates[i]);
            time += h;
          }
          const factor = Math.max(0.2, Math.min(4, 0.9 * error ** -0.2));
          const proposed = h * factor;
          // The output sample grid can truncate a step without permanently lowering the cap.
          nextStep = time === target && error < 0.5 ? Math.max(nextStep, proposed) : proposed;
        }
        return target - time <= 1e-13 ? target : time;
      }
    };
  }

  function totals(s, masses, eps) {
    let kinetic = 0, potential = 0;
    const p = [0, 0, 0];
    for (let i = 0; i < 3; i++) {
      const k = 6 * i, m = masses[i];
      for (let axis = 0; axis < 3; axis++) {
        const v = s[k + 3 + axis];
        kinetic += 0.5 * m * v * v;
        p[axis] += m * v;
      }
      for (let j = i + 1; j < 3; j++) {
        const q = 6 * j;
        potential -= m * masses[j] / Math.hypot(s[q] - s[k], s[q + 1] - s[k + 1], s[q + 2] - s[k + 2], eps);
      }
    }
    return { energy: kinetic + potential, p };
  }

  function gap(a, b) {
    return Math.max(...[0, 6, 12].map(i => Math.hypot(a[i] - b[i], a[i + 1] - b[i + 1], a[i + 2] - b[i + 2])));
  }

  function triangleDistortion(s) {
    const lengths = [0, 6, 12].map(i => {
      const j = (i + 6) % 18;
      return Math.hypot(s[j] - s[i], s[j + 1] - s[i + 1], s[j + 2] - s[i + 2]);
    });
    return Math.max(...lengths) / Math.max(1e-15, Math.min(...lengths)) - 1;
  }

  return { preset, center, integrator, totals, gap, triangleDistortion };
})();
