/* A small glider model. Distances are in metres, time in seconds, and angles in radians. */
window.PaperFlight = (() => {
  const rad = degrees => degrees * Math.PI / 180;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const specs = [
    { area: .014, drag: .085, alpha: 5, span: .77, sweep: 1 },
    { area: .021, drag: .095, alpha: 5, span: 1.03, sweep: .74 },
    { area: .018, drag: .063, alpha: 5, span: .91, sweep: .82 }
  ];

  function integrate(settings) {
    const design = specs[settings.design];
    const area = design.area * settings.area;
    const mass = .0048 + settings.clips * .00045;
    const throwAngle = rad(settings.angle);
    const neutralAlpha = rad(design.alpha + settings.trim * 1.1 - settings.clips * 4.3);
    const step = 1 / 120;
    let state = {
      x: 0, h: 1.4, z: 0, t: 0, vx: settings.speed * Math.cos(throwAngle), vy: settings.speed * Math.sin(throwAngle),
      pitch: throwAngle + rad(design.alpha), pitchRate: 0, roll: 0, slip: 0
    };
    const points = [];
    let stall = false;
    let peak = state.h;
    for (let i = 0; i < 1200; i++) {
      const { x, h, z, t, vx, vy, pitch, pitchRate, roll, slip } = state;
      const flow = Math.atan2(vy, vx);
      const speed = Math.hypot(vx, vy);
      const alpha = pitch - flow;
      const stalled = alpha > rad(21) && t > .10 && h > .18;
      if (stalled) stall = true;
      const separated = clamp((alpha - rad(17)) / rad(22), 0, 1);
      const cl = clamp(.055 + 2.75 * alpha, -.52, 1.04) * (1 - .77 * separated);
      const cd = design.drag + .31 * cl * cl + .48 * separated;
      const dynamic = .5 * 1.225 * speed * speed * area;
      const lift = dynamic * cl;
      const drag = dynamic * cd;
      const ax = (-drag * Math.cos(flow) - lift * Math.sin(flow) * Math.cos(roll)) / mass;
      const ay = (-drag * Math.sin(flow) + lift * Math.cos(flow) * Math.cos(roll)) / mass - 9.81;
      const force = { flow, lift, drag, weight: mass * 9.81 };
      points.push({ ...state, ...force, stalled });
      const gust = t > .27 && t < .45 ? 3.4 : 0;
      const rollRate = gust - (.55 + settings.dihedral * .26) * roll;
      const aim = clamp(flow, -1.25, 1.25) + neutralAlpha - separated * .12;
      const pitchAcceleration = 75 * (aim - pitch) - 12 * pitchRate;
      state = {
        x: x + vx * step, h: h + vy * step, z: z + slip * step, t: t + step,
        vx: Math.max(.07, vx + ax * step), vy: vy + ay * step,
        pitch: pitch + pitchRate * step, pitchRate: pitchRate + pitchAcceleration * step,
        roll: roll + rollRate * step, slip: slip + (Math.sin(roll) * lift / mass - 2.5 * slip) * step
      };
      peak = Math.max(peak, state.h);
      if (state.h <= 0) {
        const fraction = h / (h - state.h);
        points.push({ ...state, ...force, x: x + (state.x - x) * fraction, h: 0,
          z: z + (state.z - z) * fraction, t: t + step * fraction, stalled: false });
        break;
      }
    }
    const end = points.at(-1);
    const outcome = stall ? 'stall' : (end.t < .75 || neutralAlpha < rad(0)) ? 'dive' : 'glide';
    return { design, settings:{ ...settings }, points, end, peak, outcome };
  }
  return { integrate, rad, specs, clamp };
})();
