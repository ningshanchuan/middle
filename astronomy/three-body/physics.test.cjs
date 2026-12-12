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


const maxDelta = (s, start) => Math.max(...s.map((x,i) => Math.abs(x-start[i])));
test('figure eight closes in position and velocity and reverses', () => {
  const {s, masses, eps} = P.preset('eight'), start = s.slice();
  const period = 6.32591398;
  assert.equal(P.integrator(masses,eps).advance([s],0,period,10000),period);
  const closure = maxDelta(s,start);
  console.log('Period',period,'closure',closure);
  assert.ok(closure < 1e-6);
  s.set(start);
  for (const direction of [1,-1]) {
    assert.equal(P.integrator(masses,eps,null,direction).advance([s],0,10,10000),10);
  }
  console.log('Reversal max component error', maxDelta(s,start));
  assert.ok(maxDelta(s,start) < 1e-8);
});

const durations = {eight:128, triangle:100, equalTriangle:10, euler:20, spatial:14, choreography:83,
  kozai:175, inclined:28, moon:6.3, butterfly:13, moth:26, yin:22, trojan4:90, trojan5:90,
  burrau:100, burrauCollision:5};
for (const [key,duration] of Object.entries(durations)) {
  test(key + ' conservation through t=' + duration, () => {
    const {s, masses, eps, radii} = P.preset(key);
    const merging = key === 'burrauCollision';
    const solver = P.integrator(masses,eps,merging ? radii : null);
    let m = masses, base = P.totals(s,m,eps,merging).energy;
    let peak = 0, shape = 0, t = 0;
    const record = energy => {
      if (Math.abs(base)>1e-10) peak = Math.max(peak, Math.abs((energy-base)/base));
      else assert.ok(Math.abs(energy-base)<1e-12);
    };
    const measure = (_,event) => {
      if (event) {
        record(event.energyBefore.energy);
        m = event.masses;
        base = event.after.energy;
      }
      record(P.totals(s,m,eps,merging).energy);
      if (key === 'triangle' || key === 'equalTriangle') shape = Math.max(shape,P.triangleDistortion(s));
    };
    for (let i=1; i<=duration*40; i++) {
      t = solver.advance([s],t,i/40,20000,measure);
      assert.equal(t,i/40);
    }
    console.log(key, 'peak |ΔE/E|',peak, shape ? 'peak side ratio minus one '+shape : '');
    assert.ok(peak < 1e-7);
    assert.ok(shape < 1e-6);
    if (key === 'burrau') {
      // Body 1 versus the 4+5 binary in Jacobi coordinates.
      const d = [0,1,2,3,4,5].map(i=>s[i]-(4*s[6+i]+5*s[12+i])/9);
      const R = Math.hypot(...d.slice(0,3));
      const outward = (d[0]*d[3]+d[1]*d[4]+d[2]*d[5])/R;
      const outer = Math.hypot(...d.slice(3))**2/2-12/R;
      const dist = i => Math.hypot(...[0,1,2].map(j=>s[6+i+j]-s[12+i+j]));
      const inner = dist(3)**2/2-9/dist(0);
      console.log({R,outward,outer,inner});
      assert.ok(R>50 && outward>0 && outer>0 && inner<0);
    }
  });
}

test('rotating equilibria and stability of small probe offsets', () => {
  const {points, probeStep} = P.lunar;
  points.forEach(([x,y],i)=>{
    const s = [x,y,0,0];
    assert.ok(maxDelta(probeStep(s,0.001),s)<1e-14);
    let p = [x+0.002,y,0,0], peak = 0;
    for (let j=0;j<80000 && peak<0.25;j++) {
      p = probeStep(p,0.0005);
      peak = Math.max(peak, Math.hypot(p[0]-x,p[1]-y));
    }
    console.log('L'+(i+1), peak);
    assert.ok(i<3 ? peak>=0.25 : peak<0.1);
  });
});


test('the twin experiment distinguishes close encounters from phase drift', () => {
  for (const key of ['burrau','eight','nested']) {
    const {s,masses,eps} = key === 'nested' ? P.hierarchy(6) : P.preset(key);
    const copy = s.slice(), width = P.diameter(s);
    copy[12] += width * 1e-6;
    const solver = P.integrator(masses,eps);
    let t = 0, horizon = null, peak = 0, at60;
    for (let i=1; i<=3200; i++) {
      const end = i/40;
      // The live chart yields to the renderer every 64 attempts.
      do {
        const previous = t;
        t = solver.advance([s,copy],t,end,64);
        assert.ok(t>previous);
      } while (t<end);
      const fraction = P.gap(s,copy)/width;
      if (fraction>=0.01 && horizon===null) horizon = t;
      if (t===60) at60 = fraction;
      peak = Math.max(peak,fraction);
    }
    console.log('twins',key,{horizon,peak,at60});
    if (key === 'burrau') assert.ok(horizon>40 && horizon<50 && at60>0.1);
    else assert.ok(horizon===null && peak<0.001);
  }
});
