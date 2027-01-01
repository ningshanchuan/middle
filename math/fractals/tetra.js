import { $, animation, clamp, digits, listenRange, reduced, text, watch, words, playState } from './core.js?v=15';

// Every piece is the same solid at a smaller size and turned the same way, so four corner directions describe them all.
// Edge 1, center at the origin, one corner up. Pieces are drawn from far to near, and splitting stops at the size of a dot,
// so the picture stays quick at any zoom.
const MAX_ROUNDS = 12, MAX_ZOOM = 2 ** (MAX_ROUNDS - 1), TALL = Math.sqrt(2 / 3), REACH = TALL * .75;
const corners = [[0, REACH, 0], ...[90, 210, 330].map(a => [Math.cos(a * Math.PI / 180) / Math.sqrt(3), -TALL / 4, Math.sin(a * Math.PI / 180) / Math.sqrt(3)])];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const tangent = Math.tan(20 * Math.PI / 180);
const middle = [0, .1, 0];
const home = { yaw: .42, pitch: .2, zoom: 1 };
// The face opposite each corner, its corners counterclockwise from outside.
const faces = [[1, 2, 3], [0, 3, 2], [0, 1, 3], [0, 2, 1]].map((f, i) => {
  const [a, b, c] = f.map(k => corners[k]), u = b.map((v, k) => v - a[k]), w = c.map((v, k) => v - a[k]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  return dot(n, corners[i]) < 0 ? f : [f[0], f[2], f[1]];
});
const outward = corners.map(c => c.map(v => -v / REACH));
const tints = [[247, 150, 112], [126, 226, 184], [104, 176, 244], [250, 208, 112]];
const dark = [13, 33, 48];
// Seen along the line between the middles of two opposite edges, the solid fills a square. There are three such lines.
const squares = [1, 2, 3].flatMap(k => [1, -1].map(s => {
  const a = corners[0].map((v, i) => (v + corners[k][i]) * s), l = Math.hypot(...a);
  return a.map(v => v / l);
}));
const facing = ({ yaw, pitch }) => [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)];
const nearest = back => squares.reduce((best, s) => dot(s, back) > dot(best, back) ? s : best);

function painter(canvas) {
  const g = canvas.getContext('2d'), sheet = document.createElement('canvas'), ink = sheet.getContext('2d');
  let image = null, pixels = null, width = 0, height = 0;
  const qualities = [[2, 5], [2, 8], [1.4, 6], [1, 6], [1, 10]];   // dots per screen dot, smallest piece in dots
  let quality = 1, rest = 0;
  // Fill one triangle. Neighbors share their borders exactly, so no seams show.
  function fill(x0, y0, x1, y1, x2, y2, color) {
    let t;
    if (y0 > y1) { t = x0; x0 = x1; x1 = t; t = y0; y0 = y1; y1 = t; }
    if (y1 > y2) { t = x1; x1 = x2; x2 = t; t = y1; y1 = y2; y2 = t; }
    if (y0 > y1) { t = x0; x0 = x1; x1 = t; t = y0; y0 = y1; y1 = t; }
    const first = Math.max(0, Math.ceil(y0 - .5)), last = Math.min(height - 1, Math.ceil(y2 - .5) - 1);
    for (let y = first; y <= last; y++) {
      const m = y + .5;
      let a = x0 + (x2 - x0) * (m - y0) / (y2 - y0);
      let b = m < y1 ? x0 + (x1 - x0) * (m - y0) / (y1 - y0) : x1 + (x2 - x1) * (m - y1) / (y2 - y1);
      if (a > b) { t = a; a = b; b = t; }
      const from = y * width + Math.max(0, Math.ceil(a - .5)), to = y * width + Math.min(width, Math.ceil(b - .5));
      for (let i = from; i < to; i++) pixels[i] = color;
    }
  }
  function draw(view, rounds, [dots, least]) {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    dots = Math.min(dots, Math.sqrt(3.2e6 / (box.width * box.height)));
    const w = Math.round(box.width * dots), h = Math.round(box.height * dots);
    if (w !== width || h !== height || !image) { width = sheet.width = w; height = sheet.height = h; image = ink.createImageData(w, h); pixels = new Uint32Array(image.data.buffer); }
    pixels.fill(0);
    const { back, right, up, focus, distance, bend, zoom } = view, scale = h / 2 / (distance * tangent), lean = bend / distance;
    const eye = focus.map((v, i) => v + back[i] * distance / Math.max(bend, 1e-6));
    // Light comes from above the reader's left shoulder. Far pieces are darker; 24 steps of depth.
    const lamp = back.map((v, i) => v * .62 + up[i] * .62 - right[i] * .48), colors = [];
    faces.forEach((_, f) => { const light = .6 + .48 * Math.max(0, dot(outward[f], lamp));
      for (let d = 0; d < 24; d++) { const fog = 1 - .42 * d / 23, [r, gr, b] = tints[f].map((v, i) => Math.min(255, dark[i] + (v * light - dark[i]) * fog) | 0); colors.push((255 << 24 | b << 16 | gr << 8 | r) >>> 0); } });
    const ax = corners.map(c => dot(c, right)), ay = corners.map(c => dot(c, up)), az = corners.map(c => dot(c, back));
    const sx = [0, 0, 0, 0], sy = [0, 0, 0, 0];
    function piece(px, py, pz, size, left) {
      const qx = px - focus[0], qy = py - focus[1], qz = pz - focus[2];
      const x = qx * right[0] + qy * right[1] + qz * right[2], y = qx * up[0] + qy * up[1] + qz * up[2], z = qx * back[0] + qy * back[1] + qz * back[2];
      const reach = size * .613, front = 1 - (z + reach) * lean, here = Math.max(.02, 1 - z * lean);
      if (1 - (z - reach) * lean < .03) return;   // behind the reader
      const r = reach * scale / Math.max(.02, front), cx = w / 2 + x * scale / here, cy = h / 2 - y * scale / here;
      if (front > .05 && (cx + 1.5 * r < 0 || cx - 1.5 * r > w || cy + 1.5 * r < 0 || cy - 1.5 * r > h)) return;
      if (left && size * scale / here > least) {
        // The corner nearest the eye hides the others: draw it last.
        const ex = eye[0] - px, ey = eye[1] - py, ez = eye[2] - pz, order = [0, 1, 2, 3], key = corners.map(c => ex * c[0] + ey * c[1] + ez * c[2]);
        for (let i = 1; i < 4; i++) for (let j = i; j && key[order[j]] < key[order[j - 1]]; j--) { const t = order[j]; order[j] = order[j - 1]; order[j - 1] = t; }
        const half = size / 2;
        for (const i of order) { const c = corners[i]; piece(px + c[0] * half, py + c[1] * half, pz + c[2] * half, half, left - 1); }
        return;
      }
      if (front < .03) return;
      for (let i = 0; i < 4; i++) { const k = scale / (1 - (z + az[i] * size) * lean); sx[i] = w / 2 + (x + ax[i] * size) * k; sy[i] = h / 2 - (y + ay[i] * size) * k; }
      const d = clamp(Math.round((.5 - z * zoom / 1.1) * 23), 0, 23);
      for (let f = 0; f < 4; f++) { const [a, b, c] = faces[f];
        if ((sx[b] - sx[a]) * (sy[c] - sy[a]) - (sx[c] - sx[a]) * (sy[b] - sy[a]) < 0) fill(sx[a], sy[a], sx[b], sy[b], sx[c], sy[c], colors[f * 24 + d]); }
    }
    piece(0, 0, 0, 1, rounds);
    ink.putImageData(image, 0, 0);
    const density = Math.min(2, devicePixelRatio || 1), W = Math.round(box.width * density), H = Math.round(box.height * density);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    g.clearRect(0, 0, W, H);
    g.imageSmoothingQuality = 'high';
    g.drawImage(sheet, 0, 0, W, H);
  }
  return (view, rounds) => {
    clearTimeout(rest);
    const start = performance.now();
    draw(view, rounds, qualities[quality]);
    const spent = performance.now() - start;
    canvas.dataset.ms = spent.toFixed(1);
    if (spent > 26 && quality < qualities.length - 1) quality++; else if (spent < 6 && quality) quality--;
    // At rest the picture is drawn once more, finer.
    rest = setTimeout(() => draw(view, rounds, [2 * Math.min(2, devicePixelRatio || 1), 2.2]), 140);
  };
}

export function setupTetra() {
  const stage = $('tetra-stage'), canvas = $('tetra-view'), paint = painter(canvas);
  const zoomIn = $('tetra-in'), zoomOut = $('tetra-out'), whole = $('tetra-whole'), scale = $('tetra-scale');
  let pose = { ...home }, level = $('tetra-level').valueAsNumber, corner = corners[0];
  let ready = false, frame = 0, interacted = reduced.matches, sway = -1, sliding = false;

  const turntable = animation(canvas, dt => { if (!turn(sway * dt * .00016, 0)) sway = -sway; }, !reduced.matches);
  function updateRotation() {
    playState($('tetraPlay'), !interacted, words('Play rotation', '播放旋转'), words('Pause rotation', '暂停旋转'));
    turntable.playing = !interacted;
  }
  function stopRotation() { if (!interacted) { interacted = true; updateRotation(); } }
  $('tetraPlay').onclick = () => { interacted = !interacted; if (!interacted) release(); updateRotation(); };
  reduced.addEventListener('change', stopRotation);
  updateRotation();

  // Step back on tall, narrow stages so the whole solid fits.
  const homeDistance = () => 2.15 * Math.max(1, .95 * stage.clientHeight / stage.clientWidth);
  function viewOf(place) {
    const back = facing(place), { yaw, pitch, zoom } = place, sy = Math.sin(yaw), cy = Math.cos(yaw), sp = Math.sin(pitch), cp = Math.cos(pitch);
    // Near a square view the lines of sight become parallel, so the square closes up completely.
    const off = clamp(Math.acos(Math.min(1, dot(back, nearest(back)))) / .4, 0, 1);
    return { back, right: [cy, 0, -sy], up: [-sp * sy, cp, -sp * cy], zoom, distance: homeDistance() / zoom, bend: off * off * (3 - 2 * off), focus: corner.map((v, i) => v + (middle[i] - v) / zoom) };
  }
  const inside = place => { const { focus, back, distance } = viewOf(place), eye = focus.map((v, i) => v + back[i] * distance); return outward.every(n => dot(n, eye) < TALL / 4 + .02 / place.zoom); };
  const atSquare = () => { const back = facing(pose); return pose.zoom === 1 && dot(back, nearest(back)) > .9999; };
  function render() { frame = 0; if (ready) paint(viewOf(pose), level); }
  function schedule() { if (!frame) frame = requestAnimationFrame(render); }

  function move(next) {
    let zoom = clamp(next.zoom, 1, MAX_ZOOM);
    if (zoom < 1.01 && zoom < pose.zoom) zoom = 1;
    if (pose.zoom === 1 && zoom > 1) { const back = facing(next); corner = corners.reduce((best, c) => dot(c, back) > dot(best, back) + 1e-9 ? c : best); }   // the corner nearest the reader
    pose = { ...next, zoom };
    zoomIn.disabled = zoom >= MAX_ZOOM * .999;
    zoomOut.disabled = whole.hidden = zoom === 1;
    readout();
    schedule();
  }
  function readout() {
    const { zoom } = pose, label = $('tetra-zoom');
    const times = '×' + (zoom < 9.95 && Math.abs(zoom - Math.round(zoom)) > .04 ? zoom.toFixed(1) : digits.format(Math.round(zoom)));
    label.hidden = zoom === 1;
    text(label, times);
    text('tetra-scale-value', times);
    if (!sliding) scale.value = Math.log2(zoom);
    scale.setAttribute('aria-valuetext', times);
    const hint = atSquare() ? 'square' : level < MAX_ROUNDS && zoom * 2 ** -level > .45 && zoom > 1.5 ? 'solid' : zoom > 1.5 ? 'same' : 'turn';
    for (const name of ['turn', 'square', 'same', 'solid']) $('tetra-hint-' + name).hidden = name !== hint;
  }
  function turn(dx, dy) {
    const pitch = clamp(pose.pitch + dy, -1.4, 1.4);
    for (const next of [{ ...pose, yaw: pose.yaw + dx, pitch }, { ...pose, yaw: pose.yaw + dx }, { ...pose, pitch }]) {
      if (next.yaw === pose.yaw && next.pitch === pose.pitch) continue;
      if (pose.zoom > 1 && inside(next) && !inside(pose)) continue;   // do not turn into the solid
      move(next);
      return true;
    }
    return false;
  }

  let gliding = 0, goal = 1;
  function release() { cancelAnimationFrame(gliding); gliding = 0; sliding = false; }
  function glide({ zoom = pose.zoom, yaw = pose.yaw, pitch = pose.pitch }, length = 520) {
    cancelAnimationFrame(gliding);
    const from = pose, start = performance.now(), by = Math.atan2(Math.sin(yaw - from.yaw), Math.cos(yaw - from.yaw));
    goal = zoom = clamp(zoom, 1, MAX_ZOOM);
    if (reduced.matches) length = 0;
    function step(now) {
      const u = length ? clamp((now - start) / length, 0, 1) : 1, e = u * u * (3 - 2 * u);
      move({ yaw: from.yaw + by * e, pitch: from.pitch + (pitch - from.pitch) * e, zoom: u === 1 ? zoom : from.zoom * (zoom / from.zoom) ** e });
      gliding = u < 1 ? requestAnimationFrame(step) : 0;
      if (!gliding) sliding = false;
    }
    gliding = requestAnimationFrame(step);
  }
  const press = by => { stopRotation(); glide({ zoom: (gliding ? goal : pose.zoom) * by }); };
  zoomIn.addEventListener('click', () => press(2));
  zoomOut.addEventListener('click', () => press(1 / 2));
  whole.addEventListener('click', () => { stopRotation(); glide({ zoom: 1 }); zoomIn.focus({ preventScroll: true }); });
  scale.addEventListener('input', () => { stopRotation(); const zoom = 2 ** scale.valueAsNumber; release(); sliding = true; move({ ...pose, zoom }); sliding = false; });
  $('tetra-square').addEventListener('click', () => {
    stopRotation();
    const s = nearest([Math.sin(pose.yaw), .6, Math.cos(pose.yaw)]);
    glide({ zoom: 1, yaw: Math.atan2(s[0], s[2]), pitch: Math.asin(s[1]) }, 1500);
  });
  $('tetra-home').addEventListener('click', () => { stopRotation(); glide({ ...home }); });

  const touches = new Map(), onButton = event => event.target.closest('button');
  const span = () => { const [[x, y], [u, v]] = touches.values(); return Math.max(8, Math.hypot(x - u, y - v)); };
  stage.addEventListener('pointerdown', event => {
    if (event.button !== 0 || onButton(event)) return;
    stopRotation();
    release();
    if (touches.size >= 2) return;
    touches.set(event.pointerId, [event.clientX, event.clientY]);
    try { stage.setPointerCapture(event.pointerId); } catch { /* the pointer is already gone */ }
  });
  stage.addEventListener('pointermove', event => {
    const previous = touches.get(event.pointerId);
    if (!previous) return;
    const before = touches.size === 2 && span();
    touches.set(event.pointerId, [event.clientX, event.clientY]);
    if (before) move({ ...pose, zoom: pose.zoom * span() / before });
    else { const speed = 2 * Math.PI / Math.min(620, stage.clientHeight); turn((previous[0] - event.clientX) * speed, (event.clientY - previous[1]) * speed); }
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) stage.addEventListener(name, event => touches.delete(event.pointerId));
  stage.addEventListener('wheel', event => {
    if (event.deltaY > 0 && pose.zoom === 1) return;   // nothing left to zoom out: let the page scroll
    event.preventDefault();
    stopRotation();
    release();
    const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 400 : 1;
    move({ ...pose, zoom: pose.zoom * Math.exp(-clamp(event.deltaY * units, -240, 240) * .0026) });
  }, { passive: false });
  stage.addEventListener('dblclick', event => { if (!onButton(event)) press(2); });
  stage.addEventListener('keydown', event => {
    const way = { ArrowLeft: [-.17, 0], ArrowRight: [.17, 0], ArrowUp: [0, .17], ArrowDown: [0, -.17] }[event.key];
    if (way) { stopRotation(); release(); turn(...way); }
    else if (event.key === '+' || event.key === '=') press(2);
    else if (event.key === '-') press(1 / 2);
    else if (event.key === 'Home' && pose.zoom > 1) whole.click();
    else return;
    event.preventDefault();
  });

  listenRange('tetra-level', value => {
    level = value;
    text('tetra-count', (4 ** value).toLocaleString('en-US'));
    const part = 100 / 2 ** value;
    text('tetra-volume', (part >= 10 || Number.isInteger(part) ? +part.toFixed(1) : +part.toPrecision(2)) + '%');
    readout();
    schedule();
  }).update();
  watch(stage, visible => {
    if (!visible || ready) return;
    ready = true;
    new ResizeObserver(schedule).observe(stage);
    schedule();
  });
}
