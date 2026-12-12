/* Up to three gravitating bodies, with G = 1. State layout per body: x, y, z, vx, vy, vz. */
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

  function inclinedTriple(masses) {
    const [a, b, c] = masses, inner = a + b;
    // Jacobi elements: inner a = 1, e = .3, i = 64°, ω = 90° at apoapsis;
    // outer a = 5, e = 0 in the reference plane. See Naoz et al. (2013).
    const tilt = 64 * Math.PI / 180, speed = Math.sqrt(inner * 0.7 / 1.3);
    const r = [0, -1.3 * Math.cos(tilt), -1.3 * Math.sin(tilt)];
    const v = [speed, 0, 0];
    return barycentric(state(
      [r.map(x => -b / inner * x), r.map(x => a / inner * x), [5, 0, 0]],
      [v.map(x => -b / inner * x), v.map(x => a / inner * x), [0, Math.sqrt((inner + c) / 5), 0]]
    ), masses);
  }

  function spatialOrbit(z, vx, vy, vz) {
    // Li & Liao, arXiv:2508.08568v1, supplementary tables S2 and S4, equal unit masses.
    return state([[-1, 0, 0], [1, 0, 0], [0, 0, z]], [[vx, vy, vz], [vx, vy, -vz], [-2 * vx, -2 * vy, 0]]);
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
      case 'spatial':
        s = spatialOrbit(0.47687826428031155, 0.40213691007472375, 0.18035695128625867, 0.21044512813787312); // O₃(1.0)
        break;
      case 'choreography':
        s = spatialOrbit(0.13449345804, 0.33746407711, 0.53495391505, 0.0017586983000); // O₂₃₁(1.0)
        break;
      case 'kozai':
        masses = [1, 0.05, 2];
        s = inclinedTriple(masses);
        break;
      case 'inclined':
        masses = [3, 4, 5];
        // A classroom example derived from the Burrau triangle, with a transverse
        // launch. The initial position and velocity vectors span three dimensions.
        s = barycentric(state([[1, 3, 0.48], [-2, -1, -0.27], [1, -1, 0.12]],
          [[0.08, -0.05, -0.25], [0, 0.1, 0.33], [-0.05, 0, -0.12]]), masses);
        break;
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
      case 'burrauCollision':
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
    // These three choreographies make especially tight passes even on their published paths.
    const tightPass = key === 'butterfly' || key === 'moth' || key === 'yin';
    const radiusScale = key === 'burrauCollision' ? 0.12 : key === 'moon' ? 0.00465 : tightPass ? 0.0025 : 0.045;
    return { s, masses, eps: SOFTENING, radiusScale, radii: masses.map(m => radiusScale * Math.cbrt(m)) };
  }

  function derivative(s, masses, eps2, out, active) {
    for (let i = 0; i < 18; i += 6) {
      const moving = !active || active[i / 6];
      out[i] = moving ? s[i + 3] : 0;
      out[i + 1] = moving ? s[i + 4] : 0;
      out[i + 2] = moving ? s[i + 5] : 0;
      out[i + 3] = out[i + 4] = out[i + 5] = 0;
    }
    for (let i = 0; i < 12; i += 6) {
      for (let j = i + 6; j < 18; j += 6) {
        const x = s[j] - s[i], y = s[j + 1] - s[i + 1], z = s[j + 2] - s[i + 2];
        if (active && (!active[i / 6] || !active[j / 6])) continue;
        const distance2 = x * x + y * y + z * z;
        // Use Newtonian gravity in collision mode outside the tiny overlap regularization.
        const r2 = active ? Math.max(distance2, eps2) : distance2 + eps2;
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

  function closeStep(s, masses, eps2, active) {
    let limit = Infinity;
    for (let i = 0; i < 12; i += 6) {
      for (let j = i + 6; j < 18; j += 6) {
        const x = s[j] - s[i], y = s[j + 1] - s[i + 1], z = s[j + 2] - s[i + 2];
        if (active && (!active[i / 6] || !active[j / 6])) continue;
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

  // Shampine's quartic continuous extension of Dormand–Prince RK45.
  // Columns are the weights of u, u², u³ and u⁴; u ranges from 0 to 1.
  const denseWeights = [
    [1, -8048581381 / 2820520608, 8663915743 / 2820520608, -12715105075 / 11282082432],
    [0, 0, 0, 0],
    [0, 131558114200 / 32700410799, -68118460800 / 10900136933, 87487479700 / 32700410799],
    [0, -1754552775 / 470086768, 14199869525 / 1410260304, -10690763975 / 1880347072],
    [0, 127303824393 / 49829197408, -318862633887 / 49829197408, 701980252875 / 199316789632],
    [0, -282668133 / 205662961, 2019193451 / 616988883, -1453857185 / 822651844],
    [0, 40617522 / 29380423, -110615467 / 29380423, 69997945 / 29380423]
  ];
  const bodyPairs = [[0, 1], [0, 2], [1, 2]];
  const axes = [0, 1, 2];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

  // A Bézier curve lies within its control points' convex hull. Project onto
  // the nearest point of its chord to rule out an entire interval, then split
  // ambiguous intervals left first. This also finds passes with both ends outside.
  function firstContact(points, radius, lo = 0, hi = 1) {
    const a = points[0], b = points[4], radius2 = radius * radius;
    if (dot(a, a) < radius2) return lo;
    const direction = b.map((v, i) => v - a[i]), length2 = dot(direction, direction);
    if (!length2 && points.every(point => point.every((v, i) => v === a[i]))) return null;
    const u = length2 ? Math.max(0, Math.min(1, -dot(a, direction) / length2)) : 0;
    const nearest = a.map((v, i) => v + u * direction[i]);
    const bound = radius * Math.sqrt(dot(nearest, nearest));
    if (points.every(point => dot(point, nearest) >= bound) && bound > 0) return null;
    if (hi - lo <= 2 ** -40) {
      if (dot(nearest, nearest) < radius2) return lo + u * (hi - lo);
      return dot(b, b) < radius2 ? hi : null;
    }
    const left = [a], right = [b];
    let row = points;
    while (row.length > 1) {
      row = row.slice(1).map((point, i) => point.map((v, k) => (v + row[i][k]) / 2));
      left.push(row[0]);
      right.unshift(row.at(-1));
    }
    const mid = (lo + hi) / 2;
    return firstContact(left, radius, lo, mid) ?? firstContact(right, radius, mid, hi);
  }

  // The timeline always advances. A negative direction integrates physical
  // time backwards without flipping the velocities used for diagnostics.
  function integrator(masses, eps, radii, direction = 1) {
    if (radii && direction < 0) throw new Error('Mergers are irreversible');
    if (radii) masses = masses.slice();
    const active = radii ? [true, true, true] : null;
    if (radii) radii = radii.slice();
    const eps2 = eps * eps, stages = Array.from({ length: 7 }, () => new Float64Array(18));
    const work = new Float64Array(18), candidates = [new Float64Array(18), new Float64Array(18)];
    let nextStep = 0.01;

    function estimate(s, h, candidate) {
      derivative(s, masses, eps2, stages[0], active);
      for (let n = 0; n < coefficients.length; n++) {
        const row = coefficients[n];
        for (let k = 0; k < 18; k++) {
          let sum = 0;
          for (let j = 0; j < row.length; j++) sum += row[j] * stages[j][k];
          work[k] = s[k] + h * sum;
        }
        derivative(work, masses, eps2, stages[n + 1], active);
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

    function contact(s, candidate, h) {
      let hit = null;
      for (const [a, b] of bodyPairs) {
        const radius = radii[a] + radii[b];
        if (!active[a] || !active[b] || !radius) continue;
        const start = relative(s, a, b, 0), end = relative(candidate, a, b, 0);
        const before = relative(s, a, b, 3), after = relative(candidate, a, b, 3);
        const middle = axes.map(k => {
          let quadratic = 0;
          for (let i = 0; i < stages.length; i++) {
            quadratic += denseWeights[i][1] * (stages[i][b * 6 + k] - stages[i][a * 6 + k]);
          }
          return start[k] + h * (before[k] / 2 + quadratic / 6);
        });
        const u = firstContact([
          start, start.map((v, k) => v + h * before[k] / 4), middle,
          end.map((v, k) => v - h * after[k] / 4), end
        ], radius);
        if (u !== null && (!hit || u < hit.u)) hit = { a, b, u };
      }
      return hit;
    }

    function arrive(s, candidate, h, u) {
      if (u === 1) { s.set(candidate); return; }
      for (let k = 0; k < s.length; k++) {
        let sum = 0;
        for (let i = 0; i < stages.length; i++) {
          const [a, b, c, d] = denseWeights[i];
          sum += stages[i][k] * (a + u * (b + u * (c + u * d)));
        }
        s[k] += h * u * sum;
      }
    }

    function merge(s, a, b, time) {
      const before = s.slice(), energyBefore = totals(s, masses, eps, true);
      const ma = masses[a], mb = masses[b], total = ma + mb;
      const speed = Math.hypot(...relative(s, a, b, 3));
      const heat = total ? 0.5 * (ma * mb / total) * speed ** 2 : 0;
      for (let k = 0; k < 6; k++) {
        s[a * 6 + k] = total ? (ma * s[a * 6 + k] + mb * s[b * 6 + k]) / total
          : (s[a * 6 + k] + s[b * 6 + k]) / 2;
      }
      masses[a] = total;
      masses[b] = 0;
      radii[a] = Math.cbrt(radii[a] ** 3 + radii[b] ** 3);
      radii[b] = 0;
      active[b] = false;
      return {
        time, a, b, before, energyBefore, heat, after: totals(s, masses, eps, true),
        masses: masses.slice(), radii: radii.slice(), active: active.slice()
      };
    }

    return {
      advance(runs, from, target, budget = 400, accepted) {
        let time = from, attempts = 0;
        if (radii && runs.length !== 1) throw new Error('Collision mode advances one run at a time.');
        while (attempts++ < budget) {
          if (active) {
            const overlap = bodyPairs.find(([a, b]) => active[a] && active[b]
              && Math.hypot(...relative(runs[0], a, b, 0)) < radii[a] + radii[b]);
            if (overlap) {
              const event = merge(runs[0], ...overlap, time);
              if (accepted) accepted(time, event);
              continue;
            }
          }
          if (target - time <= 1e-13) break;
          let h = Math.min(target - time, nextStep, 0.075);
          for (const s of runs) h = Math.min(h, closeStep(s, masses, eps2, active));
          if (!(h > 0) || time + h === time) break;
          let error = 0;
          for (let i = 0; i < runs.length; i++) error = Math.max(error, estimate(runs[i], direction * h, candidates[i]));
          if (!Number.isFinite(error)) break;
          if (error <= 1) {
            const hit = active && contact(runs[0], candidates[0], h);
            if (hit) {
              arrive(runs[0], candidates[0], h, hit.u);
              time += h * hit.u;
              const event = merge(runs[0], hit.a, hit.b, time);
              if (accepted) accepted(time, event);
              nextStep = h;
              continue;
            }
            for (let i = 0; i < runs.length; i++) runs[i].set(candidates[i]);
            time += h;
            if (accepted) accepted(time);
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

  function totals(s, masses, eps, physical = false) {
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
        if (!m || !masses[j]) continue;
        const q = 6 * j;
        const distance = Math.hypot(s[q] - s[k], s[q + 1] - s[k + 1], s[q + 2] - s[k + 2], physical ? 0 : eps);
        // The quadratic core matches the value and slope of -1/r at r = eps.
        potential -= physical && distance < eps
          ? m * masses[j] * (1.5 - 0.5 * (distance / eps) ** 2) / eps
          : m * masses[j] / distance;
      }
    }
    return { energy: kinetic + potential, kinetic, p };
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

  const cross = ([x, y, z], [a, b, c]) => [y * c - z * b, z * a - x * c, x * b - y * a];

  function relative(s, a, b, k) {
    return [0, 1, 2].map(i => s[b * 6 + k + i] - s[a * 6 + k + i]);
  }

  function innerElements(s, masses, moon = false) {
    const [a, b, c] = moon ? [1, 2, 0] : [0, 1, 2];
    const mu = masses[a] + masses[b];
    const r = relative(s, a, b, 0), v = relative(s, a, b, 3);
    const h = cross(r, v), radius = Math.hypot(...r);
    if (!mu || !radius) return null;
    const e = Math.hypot(...cross(v, h).map((value, i) => value / mu - r[i] / radius));
    const outer = k => relative(s, a, c, k).map((value, i) =>
      value - masses[b] / mu * (k ? v[i] : r[i]));
    const outerH = cross(outer(0), outer(3));
    if (!Math.hypot(...h) || !Math.hypot(...outerH)) return null;
    const inclination = Math.atan2(Math.hypot(...cross(h, outerH)), h.reduce((dot, value, i) => dot + value * outerH[i], 0));
    // Ascending node in the (fixed) initial ecliptic plane.
    const node = Math.hypot(h[0], h[1]) > 1e-12 * Math.hypot(...h) ? Math.atan2(h[0], -h[1]) : undefined;
    return { e, inclination: inclination * 180 / Math.PI, node };
  }

  // Cubic Hermite between consecutive accepted RK steps. Position and velocity
  // match at both ends. This interpolation is used for display only.
  function interpolate(a, b, h, u, out) {
    for (let i = 0; i < a.length; i += 6) {
      for (let j = i; j < i + 3; j++) {
        const delta = (b[j] - a[j]) / h, v0 = a[j + 3], v1 = b[j + 3];
        const quadratic = 3 * delta - 2 * v0 - v1, cubic = v0 + v1 - 2 * delta;
        out[j] = a[j] + h * u * (v0 + u * (quadratic + u * cubic));
        out[j + 3] = v0 + u * (2 * quadratic + u * 3 * cubic);
      }
    }
  }

  function diameter(s) {
    return Math.max(...bodyPairs.map(([i,j]) => Math.hypot(...relative(s,i,j,0))));
  }

  // Two initially circular Jacobi orbits. The outer velocity is relative
  // to the inner barycentre. All three bodies subsequently interact.
  function hierarchy(ratio) {
    const masses = [1, 1, 1], v = Math.sqrt(0.5);
    const s = barycentric(state([[-0.5,0,0], [0.5,0,0], [ratio,0,0]],
      [[0,-v,0], [0,v,0], [0,Math.sqrt(3 / ratio),0]]), masses);
    return {s, masses, eps: SOFTENING};
  }

  // Circular restricted Earth–Moon problem. Separation, total GM and
  // rotation rate are all 1. The probe has zero mass. State: x,y,dx,dy.
  const mu = 4902.800118 / (398600.435507 + 4902.800118);
  function potential(x, y) {
    return -(x*x + y*y)/2 - (1-mu)/Math.hypot(x+mu,y) - mu/Math.hypot(x+mu-1,y);
  }
  function field([x,y,u,v]) {
    const a = (1-mu) / Math.hypot(x+mu,y)**3, b = mu / Math.hypot(x+mu-1,y)**3;
    return [u,v,x+2*v-(x+mu)*a-(x+mu-1)*b,y-2*u-y*(a+b)];
  }
  function root(lo, hi) {
    for (let i=0; i<60; i++) {
      const mid = (lo+hi)/2;
      if (field([mid,0,0,0])[2] > 0) hi = mid;
      else lo = mid;
    }
    return [lo,0];
  }
  const points = [root(-mu,1-mu),root(1-mu,2),root(-2,-mu),
    [0.5-mu,Math.sqrt(0.75)], [0.5-mu,-Math.sqrt(0.75)]];
  function probeStep(s, h) {
    const step = (k,f) => s.map((x,i) => x+h*f*k[i]);
    const a = field(s), b = field(step(a,0.5)), c = field(step(b,0.5)), d = field(step(c,1));
    return s.map((x,i) => x+h*(a[i]+2*b[i]+2*c[i]+d[i])/6);
  }
  const lunar = {mu, potential, points, probeStep};
  return { SOFTENING, preset, center, integrator, totals, gap, triangleDistortion, innerElements, interpolate,
    diameter, hierarchy, lunar };
})();
