// Run with node --test astronomy/three-body/physics.test.cjs.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');

const window = {};
runInNewContext(readFileSync(join(__dirname, 'physics.js'), 'utf8'), { window });
const P = window.ThreeBodyPhysics;

const state = (...bodies) => Float64Array.from(bodies.flat());
const checkMomentum = event => {
  const error = Math.hypot(...event.after.p.map((p, axis) => p - event.energyBefore.p[axis]));
  assert.ok(error <= 1e-12, 'merge momentum error: ' + error);
};

test('merging conserves 3D momentum, mass and volume and removes relative kinetic energy', () => {
  const s = state([1, 2, 3, 1, -2, 3], [1.1, 2.1, 3, -2, 3, 1], [7, -4, 3, 2, 3, -4]);
  const solver = P.integrator([2, 3, 5], P.SOFTENING, [0.1, 0.2, 0.1]);
  const events = [];
  solver.advance([s], 0, 0, 4, (_, event) => events.push(event));
  assert.equal(events.length, 1);
  const [event] = events;
  checkMomentum(event);
  assert.equal(event.masses[0], 5);
  assert.equal(event.active[1], false);
  assert.ok(Math.abs(event.radii[0] ** 3 - (0.1 ** 3 + 0.2 ** 3)) < 1e-16);
  assert.ok(Math.hypot(s[0] - 1.06, s[1] - 2.06, s[2] - 3) < 1e-14);
  assert.ok(Math.abs(event.energyBefore.kinetic - event.after.kinetic - event.heat) < 1e-12);
  assert.ok(event.heat > 0);
});

test('a fast grazing pass enters and exits contact inside one accepted RK45 step', () => {
  const y = 0.199999, x = -0.012, speed = 10, h = 0.003, radius = 0.2;
  const s = state([0, 0, 0, 0, 0, 0], [x, y, 0, speed, 0, 0], [10, 3, -4, 0, 0, 0]);
  const masses = [1e-20, 1e-20, 1e-20];
  const accepted = [];
  const pointMassState = s.slice();
  P.integrator(masses, P.SOFTENING).advance([pointMassState], 0, h, 4, t => accepted.push(t));
  assert.deepEqual(accepted, [h]);
  assert.ok(Math.hypot(x, y) > radius && Math.hypot(pointMassState[6], pointMassState[7]) > radius);
  const events = [];
  P.integrator(masses, P.SOFTENING, [0.1, 0.1, 0]).advance([s], 0, h, 4, (_, event) => {
    if (event) events.push(event);
  });
  assert.equal(events.length, 1);
  assert.ok(Math.abs(events[0].time - (-x - Math.sqrt(radius ** 2 - y ** 2)) / speed) < 1e-12);
});

test('a close miss keeps all three bodies', () => {
  const s = state([0, 0, 0, 0, 0, 0], [-0.012, 0.200001, 0, 10, 0, 0], [10, 3, -4, 0, 0, 0]);
  const solver = P.integrator([1e-20, 1e-20, 1e-20], P.SOFTENING, [0.1, 0.1, 0]);
  assert.equal(solver.advance([s], 0, 0.003, 4, (_, event) => assert.equal(event, undefined)), 0.003);
});

test('the remaining pair completes a circular Kepler orbit after an initial merge', () => {
  const speed = Math.sqrt(6) / 2, period = Math.PI / speed;
  const s = state([-0.52, 0, 0, 0, -speed, 0], [-0.49, 0, 0, 0, -speed, 0], [0.5, 0, 0, 0, speed, 0]);
  const solver = P.integrator([1, 2, 3], P.SOFTENING, [0.02, 0.02, 0.02]);
  let count = 0;
  const end = solver.advance([s], 0, period, 4000, (_, event) => {
    if (event) { checkMomentum(event); count++; }
  });
  assert.equal(count, 1);
  assert.equal(end, period);
  assert.ok(Math.hypot(s[0] + 0.5, s[1], s[12] - 0.5, s[13]) < 1e-9);
});

test('the Burrau collision preset merges twice and the final body coasts', () => {
  const { s, masses, eps, radii } = P.preset('burrauCollision');
  const solver = P.integrator(masses, eps, radii);
  const events = [];
  const end = solver.advance([s], 0, 4, 4000, (t, event) => {
    if (event) { checkMomentum(event); events.push({ event, s: s.slice(), t }); }
  });
  assert.equal(end, 4);
  assert.equal(events.length, 2);
  const first = events[0].event;
  assert.ok(Math.abs(first.time - 1.83714627292) < 1e-9);
  const offset = [first.a * 6, first.b * 6];
  const separation = Math.hypot(...[0, 1, 2].map(i => first.before[offset[0] + i] - first.before[offset[1] + i]));
  assert.ok(Math.abs(separation - radii[first.a] - radii[first.b]) < 1e-11);
  const last = events[1];
  assert.equal(last.event.active.filter(Boolean).length, 1);
  const k = 6 * last.event.a;
  for (let i = 0; i < 3; i++) {
    assert.ok(Math.abs(s[k + i] - last.s[k + i] - (end - last.t) * last.s[k + i + 3]) < 1e-12);
    assert.equal(s[k + i + 3], last.s[k + i + 3]);
  }
});
