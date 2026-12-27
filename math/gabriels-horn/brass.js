// The brass horn of the first picture, calculated pixel by pixel: where the line of sight meets the surface y = 1/x turned around
// the axis, and what polished brass mirrors there. The result is kept as two pictures, so this runs only when the size changes.
// Lengths are in mouth radii. t runs along the axis from the mouth (x = 1 + t), w across it towards the viewer, y up.
(() => {
  'use strict';
  const BEAD = .024;                              // radius of the rolled rim
  const TINT = [1, .63, .2];                   // what brass does to white light
  const smooth = (a, b, x) => { x = (x - a) / (b - a); return x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x); };
  const band = (a, b, soft, x) => smooth(a - soft, a + soft, x) * (1 - smooth(b - soft, b + soft, x));
  const light = [0, 0, 0];
  // The studio around the horn: a big window lamp above on the left, a narrow lamp on the right, a cool light behind, a warm floor
  function studio(x, y, z, soft = .035) {   // soft: after a bounce inside the horn the lamps look blurred
    const flat = Math.hypot(x, z) || 1e-6, side = x / flat;
    const ahead = smooth(-.75, .15, z);            // behind the horn the room is dark
    const wall = (.03 + .16 * smooth(-.05, .9, y)) * (.25 + .75 * ahead), floor = .2 * smooth(.02, -.8, y) * (.2 + .8 * ahead);
    const lamp = 3.6 * band(.4, .8, soft, y) * smooth(-.65, -.2, z) * smooth(1.02, .8, side);
    const strip = 1.5 * band(.1, .17, .02, y) * smooth(-.2, .15, z);
    const back = smooth(-.3, -.6, z) * (1.5 * band(.36, .52, .05, y) + .5 * band(-.56, -.4, .06, y));
    const glow = .55 * band(-.62, -.3, .14, y) * smooth(-.35, .5, z);
    light[0] = wall * .85 + floor * 1.1 + lamp + strip + back * .9 + glow * 1.15;
    light[1] = wall * .95 + floor * .85 + lamp * .97 + strip * .95 + back * .8 + glow * .8;
    light[2] = wall * 1.25 + floor * .6 + lamp * .88 + strip * .85 + back * .7 + glow * .5;
    return light;
  }
  const byte = v => 255 * Math.pow(1 - Math.exp(-1.25 * v), 1 / 2.2);

  window.brassHorn = function brassHorn({ w, h, left, middle, unit, tilt, density }) {
    const S = tilt, C = Math.sqrt(1 - S * S), W = Math.ceil(w * density), H = Math.ceil(h * density);
    const sheet = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
    const outer = sheet(), front = sheet(), scale = 1 / (unit * density);
    const paint = (canvas, x0, x1, color) => {
      const g = canvas.getContext('2d'), a = Math.max(0, Math.floor(x0 * density)), b = Math.min(W, Math.ceil(x1 * density));
      const top = Math.max(0, Math.floor((middle - unit * 1.05) * density)), low = Math.min(H, Math.ceil((middle + unit * 1.05) * density));
      if (b <= a || low <= top) return;
      const picture = g.createImageData(b - a, low - top), data = picture.data;
      for (let px = a; px < b; px++) {
        const X = (px + .5) * scale - left / unit;
        for (let py = top; py < low; py++) {
          const c = color(X, middle / unit - (py + .5) * scale); if (!c) continue;
          const at = 4 * ((py - top) * (b - a) + px - a);
          data[at] = byte(c[0]); data[at + 1] = byte(c[1]); data[at + 2] = byte(c[2]); data[at + 3] = 255;
        }
      }
      g.putImageData(picture, a, top);
    };
    // brass seen along the view direction, with the normal given as (t, w, y)
    const out = [0, 0, 0];
    const metal = (nt, nw, ny, dark = 1) => {
      const size = Math.hypot(nt, nw, ny); nt /= size; nw /= size; ny /= size;
      const nx = nt * C + nw * S, nz = nw * C - nt * S, m = studio(2 * nz * nx, 2 * nz * ny, 2 * nz * nz - 1), edge = .55 * Math.pow(1 - clamp(nz), 5);
      for (let i = 0; i < 3; i++) out[i] = dark * (TINT[i] + (1 - TINT[i]) * edge) * (m[i] + .035);
      return out;
    };
    const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;

    // outside: the first place where the line of sight reaches the wall
    paint(outer, left, w, (X, Y) => {
      const first = Math.max(0, (X - S) / C), widest = 1 / (1 + first); if (Math.abs(Y) > widest) return null;
      const last = X / C, miss = t => { const a = (X - t * C) / S, r = 1 / (1 + t); return a * a + Y * Y - r * r; };
      let lo = Math.max(0, (X - widest * S) / C), hi = -1; if (miss(lo) < 0) return null;      // looks into the mouth
      for (let i = 1, step = (last - lo) / 18; i <= 18; i++) { const t = lo + step; if (miss(t) < 0) { hi = t; break; } lo = t; }
      if (hi < 0) return null;
      for (let i = 0; i < 12; i++) { const t = (lo + hi) / 2; if (miss(t) < 0) hi = t; else lo = t; }
      const a = (X - hi * C) / S, r = 1 / (1 + hi), ripple = .011 * Math.sin(2.3 * hi + 1.7 * Math.sin(1.1 * hi)) + .006 * Math.sin(7.1 * hi + 3 * Y / r);   // hand-made brass is never perfectly even
      return metal(r * r * r + ripple * r, a, Y + ripple * r, .72 + .28 * smooth(0, .22, hi));
    });

    // the mouth: follow the light from wall to wall until it leaves the horn
    let seed = 7;
    const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - .5;
    const RAYS = 4, sum = [0, 0, 0];
    const inside = (X, Y) => {
      sum[0] = sum[1] = sum[2] = 0;
      for (let i = 0; i < RAYS; i++) ray(X, Y, i % 2 ? .055 : .025);
      for (let i = 0; i < 3; i++) out[i] = sum[i] / RAYS;
      return out;
    };
    const ray = (X, Y, rough) => {
      let deep = 1, t = 0, a = X / S, y = Y, dt = S, da = -C, dy = 0, red = 1, green = 1, blue = 1;
      for (let bounce = 0; bounce < 8; bounce++) {
        let room = 1;
        for (let i = 0; i < 80; i++) {
          room = 1 / (1 + Math.max(0, t)) - Math.sqrt(a * a + y * y); if (i && room < .002) break;
          const s = Math.max(.004, .7 * room); t += dt * s; a += da * s; y += dy * s;
          if (t < 0) {
            const m = studio(dt * C + da * S, dy, da * C - dt * S, .16);
            sum[0] += m[0] * red * deep; sum[1] += m[1] * green * deep; sum[2] += m[2] * blue * deep; return;
          }
        }
        if (t > 9) return;
        if (!bounce) deep = Math.exp(-1.3 * t);   // less light gets far down the tube
        const r = 1 / (1 + t); let nt = -r * r * r, na = -a, ny = -y; const size = r / Math.hypot(nt, na, ny);
        nt = nt * size / r + rough * chance(); na = na * size / r + rough * chance(); ny = ny * size / r + rough * chance();
        const one = Math.hypot(nt, na, ny); nt /= one; na /= one; ny /= one;
        const k = 2 * (dt * nt + da * na + dy * ny); if (k > 0) return;
        const edge = .55 * Math.pow(1 - clamp(-k / 2), 5); dt -= k * nt; da -= k * na; dy -= k * ny;
        red *= .94 * (TINT[0] + (1 - TINT[0]) * edge); green *= .94 * (TINT[1] + (1 - TINT[1]) * edge); blue *= .94 * (TINT[2] + (1 - TINT[2]) * edge);
        t = Math.max(0, t); a *= .997; y *= .997;   // back off the wall a little
      }
    };
    paint(front, left - unit * (S + BEAD * 2), left + unit * (S + BEAD * 2), (X, Y) => {
      const round = Math.hypot(X / S, Y);
      if (round > 1 - BEAD * 4 / S && round < 1 + BEAD * 4 / S) {                                   // the rolled rim
        let z = X * C / S + .3;
        for (let i = 0; i < 40; i++) {
          const t = X * C - z * S, a = X * S + z * C, ring = Math.hypot(a, Y), d = Math.hypot(ring - 1, t) - BEAD;
          if (d < .0012) return metal(t, (ring - 1) * a / ring, (ring - 1) * Y / ring);
          z -= d * .95; if (z < X * C / S - .4) break;
        }
      }
      return round < 1 ? inside(X, Y) : null;
    });
    return { outer, front, hole: 1 - BEAD };
  };
})();
