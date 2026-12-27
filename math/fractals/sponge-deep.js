// The sponge has far too many walls for a mesh (round 6: over 100 million, round 15: more than a computer can hold).
// Nothing is built here: every pixel follows its line of sight through the tunnels until it meets a wall.
//
// The computer's processor does this in several threads (sponge-worker.js), not the graphics card: a graphics card
// that works too long on one picture hangs, and the browser then turns 3D off.
// The cube is described from the point being looked at: for every round, the nearest cut (a multiple of 1/3, 1/9,
// 1/27 ...) and the numbers beside it.
export const MAX_ROUNDS = 15;
const FINE = 3 ** 20;   // the point of view is tied to this fine grid, whose whole numbers are exact
const tangent = Math.tan(20 * Math.PI / 180);   // the picture is 40 degrees high

const add = (a, b, k) => a.map((value, i) => value + b[i] * k);

// The cube reaches from 0 to 1. Where is the eye, and which way are back, right and up?
export function camera({ focus, yaw, pitch }, distance) {
  const sy = Math.sin(yaw), cy = Math.cos(yaw), sp = Math.sin(pitch), cp = Math.cos(pitch);
  const back = [sy * cp, sp, cy * cp];
  return { focus, eye: add(focus, back, distance), back, right: [cy, 0, -sy], up: [-sp * sy, cp, -sp * cy], distance };
}
// the hole around a point: its place in the grid of its round, or null in the solid part
function hole(q, rounds) {
  for (let k = 1, side = 3; k <= rounds; k++, side *= 3) {
    const cell = q.map(value => Math.floor(value * side));
    if (cell.filter(value => value % 3 === 1).length > 1) return { cell, side };
  }
  return null;
}
export const solid = (q, rounds) => q.every(value => value > 0 && value < 1) && !hole(q, rounds);

// Follow the line of sight through a place in the picture (-1 to 1 both ways). Gives the point on the wall, or null.
export function meet({ eye, back, right, up, distance }, x, y, aspect, rounds) {
  let ray = back.map((value, i) => -value + right[i] * x * tangent * aspect + up[i] * y * tangent);
  const length = Math.hypot(...ray);
  ray = ray.map(value => Math.abs(value) < 1e-9 ? 1e-9 : value / length);
  let t = 0, end = Infinity, entry = -1;
  ray.forEach((value, i) => {
    const a = ((value > 0 ? 0 : 1) - eye[i]) / value;
    if (a > t) { t = a; entry = i; }
    end = Math.min(end, ((value > 0 ? 1 : 0) - eye[i]) / value);
  });
  if (t >= end) return null;
  for (let step = 0; step < 400; step++) {
    const tiny = Math.max(t, distance * 1e-3) * 1e-4;
    const q = add(eye, ray, t).map((value, i) => i === entry ? value + Math.sign(ray[i]) * tiny : value);
    if (step && (q[entry] <= 0 || q[entry] >= 1)) return null;
    // holes too small to see do not count
    const visible = Math.floor(-Math.log(.001 * Math.max(t, distance * 1e-3)) / Math.log(3));
    const gap = hole(q.map(value => Math.min(1 - 1e-13, Math.max(1e-13, value))), Math.min(rounds, Math.max(0, visible)));
    if (!gap) return add(eye, ray, t);
    t = Infinity;
    gap.cell.forEach((cell, i) => {
      const reach = ((cell + (ray[i] > 0 ? 1 : 0)) / gap.side - eye[i]) / ray[i];
      if (reach < t) { t = reach; entry = i; }
    });
  }
  return null;
}

// Light on the walls that face right, left, up, down, front and back: outer faces first, then tunnels.
const shades = [
  [.2894, .5108, .4805], [.374, .5456, .4562], [.5519, .7812, .6284], [.1263, .2462, .2904], [.485, .67, .5398], [.2963, .5265, .4979],
  [.161, .3644, .3686], [.2141, .3902, .3494], [.3257, .5648, .4856], [.0587, .1682, .2182], [.2837, .4824, .4155], [.1653, .376, .3824]
];
const line = [0x16 / 255, 0x3d / 255, 0x4b / 255];

// Everything a thread needs to draw. view: see camera(). All lengths are multiples of the viewing distance.
function describe({ focus, eye, back, right, up, distance }, rounds, aspect) {
  const middle = focus.map(value => Math.round(value * FINE));
  const cut = middle.map(value => -value / FINE / distance), digit = [0, 0, 0], side = [1 / distance];
  for (let k = 1; k <= rounds; k++) {
    const size = FINE / 3 ** k, cuts = middle.map(value => Math.round(value / size));
    cut.push(...cuts.map((value, i) => (value * size - middle[i]) / FINE / distance));
    digit.push(...cuts.map(value => value % 3));
    side.push(1 / 3 ** k / distance);
  }
  // If the eye is inside a solid piece (it can be while backing out of a tunnel), start seeing where the air begins.
  let start = 0;
  if (solid(eye, rounds)) do start += .02; while (start < .98 && solid(add(eye, back, -start * distance), rounds));
  return { rounds, start, shades, line, cut, digit, side, high: 2 * tangent,
    eye: eye.map((value, i) => (value - middle[i] / FINE) / distance), far: middle.map(value => (FINE - value) / FINE / distance),
    right: right.map(value => value * tangent * aspect), up: up.map(value => value * tangent), forward: back.map(value => -value) };
}

const MOVING = 34, TURNING = 60;   // milliseconds for a picture while a reader moves the cube, and while it turns slowly by itself
const LARGEST = 1.4e6;  // pixels
const shrink = [1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6.5, 8];

// Draws the sponge on a canvas. While the cube moves, slow computers get a coarser picture; at rest it is made fine.
export function spongePainter(canvas) {
  const g = canvas.getContext('2d'), sheet = document.createElement('canvas'), ink = sheet.getContext('2d');
  const threads = [], idle = [];
  let speed = 1500;     // samples per millisecond, measured again with every picture
  let wanted = null, picture = null, count = 0, rest = 0, shrunk = 2;

  function hire() {
    const many = Math.min(6, Math.max(1, (navigator.hardwareConcurrency || 4) - 1));
    while (threads.length < many) {
      const thread = new Worker(new URL('./sponge-worker.js?v=24', import.meta.url));
      thread.onmessage = ({ data }) => { idle.push(thread); collect(data); hand(); };
      threads.push(thread);
      idle.push(thread);
    }
  }
  function begin(quick) {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const density = Math.min(Math.min(2, devicePixelRatio || 1), Math.sqrt(LARGEST / (box.width * box.height)));
    const wide = Math.round(box.width * density), high = Math.round(box.height * density);
    let samples = 4, by = 1;
    if (quick) {
      const affordable = speed * (wanted.slowly ? TURNING : MOVING);
      if (wide * high * 4 > affordable) {
        samples = 1;
        by = shrink.find(value => wide * high / value ** 2 <= affordable * (value === shrunk ? 1.2 : 1)) || 8;
        shrunk = by;
      }
    }
    const width = Math.round(wide / by), height = Math.round(high / by);
    picture = { id: ++count, quick, full: samples === 4 && by === 1, wide, high, width, height, samples, bands: [], next: 0, began: performance.now(),
      tall: quick ? Math.ceil(height / threads.length / 3) : 10, view: describe(wanted.view, wanted.rounds, box.width / box.height) };
    picture.left = Math.ceil(height / picture.tall);
    wanted = null;
    hand();
  }
  function hand() {
    while (picture && idle.length && picture.next < picture.height) {
      const { id, width, height, samples, view, tall, next } = picture;
      picture.next = Math.min(height, next + tall);
      idle.pop().postMessage({ picture: id, width, height, samples, view, from: next, to: picture.next });
    }
  }
  function collect({ picture: id, from, colors }) {
    if (!picture || id !== picture.id) return;   // this picture was given up
    picture.bands.push({ from, colors });
    if (--picture.left) return;
    const { wide, high, width, height, samples, bands, began, full } = picture;
    speed = speed * .6 + .4 * width * height * samples / Math.max(1, performance.now() - began);
    if (sheet.width !== width || sheet.height !== height) { sheet.width = width; sheet.height = height; }
    for (const band of bands) ink.putImageData(new ImageData(band.colors, width), 0, band.from);
    if (canvas.width !== wide || canvas.height !== high) { canvas.width = wide; canvas.height = high; }
    g.clearRect(0, 0, wide, high);
    g.imageSmoothingQuality = 'high';
    g.drawImage(sheet, 0, 0, wide, high);
    const { view, rounds } = picture.source;
    picture = null;
    canvas.dataset.drawn = full ? 'fine' : 'coarse';
    if (wanted) start(true);
    else if (!full) rest = setTimeout(() => { wanted = { view, rounds }; start(false); }, 110);
  }
  function start(quick) {
    const source = wanted;
    begin(quick);
    if (picture) picture.source = source;
  }
  return (view, rounds, slowly) => {
    hire();
    clearTimeout(rest);
    wanted = { view, rounds, slowly };
    if (!picture || !picture.quick) { picture = null; start(true); }   // a moving picture is finished first
  };
}
