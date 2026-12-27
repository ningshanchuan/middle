// Draws bands of the sponge picture, away from the page so that it stays quick. See sponge-deep.js.
// Every pixel follows its line of sight through the tunnels until it meets a wall.
// All lengths are multiples of the viewing distance, measured from the point looked at.
let view;
let eyeX, eyeY, eyeZ, cut, digit, side, rounds, pixel;
let lowX = 0, lowY = 0, lowZ = 0, size = 0;   // the hole found last
let red = 0, green = 0, blue = 0;             // the colour found last
const THIRDS = 3 ** 17;                       // a large multiple of three keeps the remainders positive

// Is this point inside a hole cut in the first n rounds?
function hollow(x, y, z, n) {
  for (let k = 1, i = 3; k <= n; k++, i += 3) {
    const s = side[k];
    const a = Math.floor((x - cut[i]) / s), b = Math.floor((y - cut[i + 1]) / s), c = Math.floor((z - cut[i + 2]) / s);
    const p = (digit[i] + a + THIRDS) % 3 === 1, q = (digit[i + 1] + b + THIRDS) % 3 === 1;
    if (p ? q || (digit[i + 2] + c + THIRDS) % 3 === 1 : q && (digit[i + 2] + c + THIRDS) % 3 === 1) {
      lowX = cut[i] + a * s; lowY = cut[i + 1] + b * s; lowZ = cut[i + 2] + c * s; size = s;
      return true;
    }
  }
  return false;
}
function open(x, y, z, n) {
  const { far } = view;
  return x < cut[0] || y < cut[1] || z < cut[2] || x > far[0] || y > far[1] || z > far[2] || hollow(x, y, z, n);
}
function roundsWiderThan(width) {
  let n = 0;
  while (n < rounds && side[n + 1] >= width) n++;
  return n;
}
const within = (value, a, b) => value < a ? a : value > b ? b : value;

// px and py: place in the picture, -1 to 1. True if there is a wall; its colour is then in red, green, blue.
function look(px, py) {
  const { right, up, forward, far, start, shades, line } = view;
  let rx = forward[0] + right[0] * px + up[0] * py, ry = forward[1] + right[1] * px + up[1] * py, rz = forward[2] + right[2] * px + up[2] * py;
  const length = Math.sqrt(rx * rx + ry * ry + rz * rz);
  rx /= length; ry /= length; rz /= length;
  if (Math.abs(rx) < 1e-9) rx = 1e-9;
  if (Math.abs(ry) < 1e-9) ry = 1e-9;
  if (Math.abs(rz) < 1e-9) rz = 1e-9;
  const px1 = rx > 0, py1 = ry > 0, pz1 = rz > 0;
  const minX = cut[0], minY = cut[1], minZ = cut[2], maxX = far[0], maxY = far[1], maxZ = far[2];
  const inX = ((px1 ? minX : maxX) - eyeX) / rx, inY = ((py1 ? minY : maxY) - eyeY) / ry, inZ = ((pz1 ? minZ : maxZ) - eyeZ) / rz;
  let t = Math.max(inX, inY, inZ);
  const last = Math.min(((px1 ? maxX : minX) - eyeX) / rx, ((py1 ? maxY : minY) - eyeY) / ry, ((pz1 ? maxZ : minZ) - eyeZ) / rz);
  if (t > last || last < start) return false;

  const near = pixel * .1;   // a tenth of a pixel, at distance 1
  let inner = t < start, axis;
  if (inner) {
    t = Math.max(start, 1e-3);
    const a = Math.abs(forward[0]), b = Math.abs(forward[1]), c = Math.abs(forward[2]);
    axis = a > b && a > c ? 0 : b > c ? 1 : 2;
  } else axis = inX === t ? 0 : inY === t ? 1 : 2;
  let e = near * t;
  let x = eyeX + rx * t, y = eyeY + ry * t, z = eyeZ + rz * t;
  if (!inner) {
    if (axis === 0) x = (px1 ? minX : maxX) + (px1 ? e : -e);
    else if (axis === 1) y = (py1 ? minY : maxY) + (py1 ? e : -e);
    else z = (pz1 ? minZ : maxZ) + (pz1 ? e : -e);
  }
  x = within(x, minX + e, maxX - e); y = within(y, minY + e, maxY - e); z = within(z, minZ + e, maxZ - e);

  // First find the wall with its large holes only. Its slant then tells which smaller holes can still be seen;
  // holes thinner than a pixel only darken the wall.
  let hit = false, fine = false, hole = inner ? side[0] : 0, least = 8, n = 0;
  for (let i = 0; i < 160; i++) {
    n = roundsWiderThan(least * pixel * t);
    if (!hollow(x, y, z, n)) {
      if (fine) { hit = true; break; }
      fine = true;
      least = .8 / Math.max(.1, Math.abs(axis === 0 ? rx : axis === 1 ? ry : rz));
      continue;
    }
    hole = size;
    const wallX = px1 ? lowX + size : lowX, wallY = py1 ? lowY + size : lowY, wallZ = pz1 ? lowZ + size : lowZ;
    const toX = (wallX - eyeX) / rx, toY = (wallY - eyeY) / ry, toZ = (wallZ - eyeZ) / rz;
    axis = toX < toY && toX < toZ ? 0 : toY < toZ ? 1 : 2;
    t = axis === 0 ? toX : axis === 1 ? toY : toZ;
    e = near * t;
    x = within(eyeX + rx * t, minX + e, maxX - e); y = within(eyeY + ry * t, minY + e, maxY - e); z = within(eyeZ + rz * t, minZ + e, maxZ - e);
    if (axis === 0) { x = wallX + (px1 ? e : -e); if (x <= minX || x >= maxX) return false; }
    else if (axis === 1) { y = wallY + (py1 ? e : -e); if (y <= minY || y >= maxY) return false; }
    else { z = wallZ + (pz1 ? e : -e); if (z <= minZ || z >= maxZ) return false; }
    inner = true;
  }
  if (!hit) return false;

  // The walls of a tunnel are dark. Once the tunnel is wider than the picture, its wall looks like an outer face.
  const outX = axis === 0 ? (px1 ? -1 : 1) : 0, outY = axis === 1 ? (py1 ? -1 : 1) : 0, outZ = axis === 2 ? (pz1 ? -1 : 1) : 0;
  const face = axis * 2 + (outX + outY + outZ > 0 ? 0 : 1);
  const u = within((hole / t - .45) / 1.05, 0, 1), dark = inner ? 1 - u * u * (3 - 2 * u) : 0;
  const hidden = Math.min(rounds - n, 3), dim = .62 + .38 * (hidden === 0 ? 1 : hidden === 1 ? 8 / 9 : hidden === 2 ? 64 / 81 : 512 / 729);
  const light = shades[face], shadow = shades[face + 6];
  red = (light[0] + (shadow[0] - light[0]) * dark) * dim;
  green = (light[1] + (shadow[1] - light[1]) * dark) * dim;
  blue = (light[2] + (shadow[2] - light[2]) * dark) * dim;

  // Thin outline wherever the wall ends or meets another wall
  const dot = Math.abs(axis === 0 ? rx : axis === 1 ? ry : rz), wide = pixel * t;
  const m = Math.min(n, roundsWiderThan(5 * wide / Math.max(.12, dot)));   // no outlines where a slanted wall would drown in them
  const airX = x + outX * 2 * e, airY = y + outY * 2 * e, airZ = z + outZ * 2 * e;
  if (open(airX, airY, airZ, m)) {
    for (let k = 0; k < 3; k++) {
      if (k === axis) continue;
      const d = k === 0 ? rx : k === 1 ? ry : rz, step = .5 * wide / Math.max(.2, Math.sqrt(1 - d * d));
      const sx = k === 0 ? step : 0, sy = k === 1 ? step : 0, sz = k === 2 ? step : 0;
      if (open(x + sx, y + sy, z + sz, m) || open(x - sx, y - sy, z - sz, m) ||
          !open(airX + sx, airY + sy, airZ + sz, m) || !open(airX - sx, airY - sy, airZ - sz, m)) {
        red += (line[0] - red) * .43; green += (line[1] - green) * .43; blue += (line[2] - blue) * .43;
        break;
      }
    }
  }
  return true;
}

const four = [[.125, .375], [-.375, .125], [-.125, -.375], [.375, -.125]], one = [[0, 0]];
onmessage = ({ data }) => {
  const { picture, band, width, height, from, to, samples } = data;
  view = data.view;
  ({ cut, digit, side, rounds } = view);
  [eyeX, eyeY, eyeZ] = view.eye;
  pixel = view.high / height;
  const began = performance.now(), places = samples === 4 ? four : one;
  const colors = new Uint8ClampedArray(width * (to - from) * 4);
  for (let row = from, at = 0; row < to; row++) for (let column = 0; column < width; column++, at += 4) {
    let r = 0, g = 0, b = 0, count = 0;
    for (const [dx, dy] of places) {
      if (!look((column + .5 + dx) / width * 2 - 1, 1 - (row + .5 - dy) / height * 2)) continue;
      r += red; g += green; b += blue; count++;
    }
    if (!count) continue;
    colors[at] = r / count * 255; colors[at + 1] = g / count * 255; colors[at + 2] = b / count * 255;
    colors[at + 3] = 255 * count / places.length;
  }
  postMessage({ picture, band, from, colors, time: performance.now() - began }, [colors.buffer]);
};
