import { $, animation, background, clamp, digits, growth, listenRange, path, playState, reduced, surface, text, words } from './core.js?v=15';
import { SQRT3, drawSierpinski, line, sierpinski, triangle } from './geometry.js?v=15';
import { zoomView } from './zoom-view.js?v=22';

const mint = '#9ce3bd';
const gold = '#ffdda3';

export function setupConstruction() {
  setupCorner();
  setupCutout();
  setupPascal();
  setupDragon();
}

function setupCorner() {
  const scene = surface('scale-view');
  const { canvas, g, w, h } = scene;
  const side = h * .91, top = h * .10, bottom = top + side * SQRT3 / 2;
  const button = $('scale-in');
  let phase = 0;
  let nextReadout = 0;
  function draw(zoom, moving) {
    background(scene, '#22504b', '#091a22');
    g.save();
    g.beginPath();
    g.rect(0, 0, w, bottom + .25);
    g.clip();
    const fill = g.createLinearGradient(w * .36, bottom, w * .58, top);
    fill.addColorStop(0, '#4db69a');
    fill.addColorStop(.65, mint);
    fill.addColorStop(1, '#fff1bb');
    g.fillStyle = fill;
    drawSierpinski(g, w / 2, top, side * zoom, 7 + (zoom >= 1.6 ? 1 : 0), {w, h: bottom});
    const corners = triangle(w / 2, top, side * zoom / 2);
    path(g, [...corners, corners[0]]);
    g.strokeStyle = 'rgba(255,226,164,' + (.8 * (moving ? Math.sin(Math.PI * (zoom - 1)) : 2 - zoom)) + ')';
    g.lineWidth = 1.2;
    g.stroke();
    g.restore();
  }
  function zoom(z, readout = true, moving = false) {
    draw(z, moving);
    if (readout) {
      const slider = $('scale-zoom');
      slider.value = z * 100;
      const value = z.toFixed(2) + '×';
      slider.setAttribute('aria-valuetext', value);
      text('scale-zoom-value', value);
    }
  }
  const timer = animation(canvas, (dt, now) => {
    phase = (phase + dt / 3300) % 2;
    const readout = now >= nextReadout;
    if (readout) nextReadout = now + 120;
    zoom(2 ** ((1 - Math.cos(phase * Math.PI)) / 2), readout, true);
  });
  function play(on) {
    timer.playing = on;
    const start = words('Play zoom', '播放顶角放大动画');
    playState(button, on, start, words('Pause zoom', '暂停放大'));
    if (!on) zoom(2 ** ((1 - Math.cos(phase * Math.PI)) / 2));
  }
  button.addEventListener('click', () => {
    play(!timer.playing);
  });
  $('scale-step').addEventListener('click', () => {
    const view = $('scale-zoom').valueAsNumber < 150 ? 2 : 1;
    show(view);
  });
  function show(view) {
    phase = Math.acos(1 - 2 * Math.log2(view)) / Math.PI;
    play(false);
  }
  listenRange('scale-zoom', percent => show(percent / 100), value => (value / 100).toFixed(2) + '×');
  reduced.addEventListener('change', () => play(false));
  play(!reduced.matches);
}

function setupCutout() {
  const scene = surface('sier-view');
  const { canvas, g, w, h } = scene;
  const [x, y, side] = [w / 2, 31, 344];
  let depth = 0, view = { x: w / 2, y: h / 2, z: 1 }, near = [x, y], ready = false;
  // the last step whose triangles are still easy to see at this zoom
  const finest = () => 7 + Math.floor(Math.log2(view.z) + 1e-6);
  // Cut a very large triangle to the picture: canvas coordinates lose accuracy far outside it.
  function trim(points) {
    for (const [axis, edge, sign] of [[0, -40, 1], [0, w + 40, -1], [1, -40, 1], [1, h + 40, -1]]) {
      const kept = [];
      points.forEach((point, i) => {
        const last = points.at(i - 1), inside = (point[axis] - edge) * sign >= 0;
        if (inside !== ((last[axis] - edge) * sign >= 0)) {
          const t = (edge - last[axis]) / (point[axis] - last[axis]), other = last[1 - axis] + (point[1 - axis] - last[1 - axis]) * t;
          kept.push(axis ? [other, edge] : [edge, other]);
        }
        if (inside) kept.push(point);
      });
      points = kept;
    }
    return points;
  }
  function render() {
    const { z } = view, X = w / 2 + (x - view.x) * z, Y = h / 2 + (y - view.y) * z, size = side * z;
    const shown = Math.min(depth, finest());
    background(scene, '#234a48');
    const fill = g.createLinearGradient(0, Y - z, 0, Y - z + (h - 30) * z);
    fill.addColorStop(0, '#f2ffe0');
    fill.addColorStop(.44, mint);
    fill.addColorStop(1, '#43aa94');
    g.fillStyle = fill;
    let best = Infinity;
    g.beginPath();
    sierpinski(X, Y, size, shown, (cx, cy, length) => {
      let points = triangle(cx, cy, length);
      for (const [px, py] of points) {
        const away = Math.hypot(px - w / 2, py - h / 2);
        if (away < best) { best = away; near = [view.x + (px - w / 2) / z, view.y + (py - h / 2) / z]; }
      }
      if (length > 1500) points = trim(points);
      points.forEach((point, i) => i ? g.lineTo(...point) : g.moveTo(...point));
      if (points.length) g.closePath();
    }, { w, h });
    g.fill();
    const corners = trim(triangle(X, Y, size));
    if (corners.length) line(g, [...corners, corners[0]], '#a4e6c779', 1);
    const left = 100 * .75 ** depth;
    text('sier-area', (left < .1 ? left.toFixed(4) : left.toFixed(2)) + '%');
    text('sier-count', digits.format(3 ** depth));
    const zoom = $('sier-zoom');
    zoom.hidden = z === 1;
    text(zoom, '×' + (z < 9.95 && Math.abs(z - Math.round(z)) > .04 ? z.toFixed(1) : digits.format(Math.round(z))));
    // one of three hints
    const hint = z > 1.5 && size / 2 ** depth > 120 ? 'sier-more' : depth > finest() ? 'sier-tiny' : 'sier-look';
    for (const id of ['sier-more', 'sier-tiny', 'sier-look']) $(id).hidden = id !== hint;
  }
  const steps = growth('sier', (step, playing) => {
    // while playing, start over once new holes are too small to see
    if (playing && step > finest() && step !== Number($('sier-step').min)) { steps.set(0); return; }
    depth = step;
    if (ready) render();
  });
  ready = true;
  let queued = 0;
  zoomView({
    canvas, w, h, zoomIn: $('sier-in'), zoomOut: $('sier-out'), whole: $('sier-whole'),
    factor: 2, max: 2 ** 24, reachX: side / 2 + 8, reachY: h / 2 - 25, aim: [x, y], near: () => near,
    change(next) { view = next; queued ||= requestAnimationFrame(() => { queued = 0; render(); }); }
  });
}

function setupPascal() {
  const scene = surface('pascal-view');
  const { canvas, g, w, h } = scene;
  const stepInput = $('pascal-step');
  const odds = $('pascal-odds');
  let showOdds = true;
  function render(step) {
    const n = 2 ** step, dy = (h - 52) / n, dx = dy * 1.09;
    background(scene, '#1c413f');
    let last = [];
    for (let row = 0; row < n; row++) {
      const current = [];
      for (let col = 0; col <= row; col++) {
        // Keep the exact values for the small, numbered rows. Else add remainders.
        const value = row === 0 ? 1 : (last[col - 1] || 0) + (last[col] || 0);
        const odd = value % 2 === 1;
        current.push(n <= 8 ? value : value % 2);
        const x = w / 2 + (col - row / 2) * dx;
        const y = 30 + (row + .4) * dy;
        const r = Math.max(.75, Math.min(22, dy * .47));
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        const filled = !showOdds || odd;
        if (filled) {
          g.fillStyle = showOdds ? (n <= 16 ? gold : mint) : '#c8dedb';
          g.fill();
        } else if (n <= 32) {
          g.strokeStyle = '#a6c1bcaa';
          g.lineWidth = 1.2;
          g.stroke();
        }
        if (n <= 8) {
          g.fillStyle = filled ? '#132631' : '#e1f0ed';
          g.font = `700 ${Math.max(27, 14 * w / (canvas.clientWidth || w))}px system-ui`;
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText(value, x, y);
        }
      }
      last = current;
    }
    text('pascal-rows', n);
  }
  growth('pascal', render);
  new ResizeObserver(() => render(stepInput.valueAsNumber)).observe(canvas);
  odds.addEventListener('click', () => {
    showOdds = !showOdds;
    odds.setAttribute('aria-pressed', String(showOdds));
    render(stepInput.valueAsNumber);
  });
}

// A strip folded n times is two halves, each folded n - 1 times, with a crease between them.
// The creases in the first and second half turn opposite ways. For each number of folds this keeps,
// for both ways, the arrow from end to end and a circle around the whole piece.
function dragonParts(folds, turn) {
  const parts = [[1, -1].map(() => ({ x: 1, y: 0, turn: 0, cx: .5, cy: 0, r: .5 }))];
  for (let n = 1; n <= folds; n++) {
    const [a, b] = parts[n - 1];
    parts.push([1, -1].map(way => {
      const angle = a.turn + way * turn, c = Math.cos(angle), s = Math.sin(angle);
      const bx = a.x + b.cx * c - b.cy * s, by = a.y + b.cx * s + b.cy * c, gap = Math.hypot(bx - a.cx, by - a.cy);
      let circle = { cx: a.cx, cy: a.cy, r: a.r };
      if (gap + a.r <= b.r) circle = { cx: bx, cy: by, r: b.r };
      else if (gap + b.r > a.r) {
        const r = (gap + a.r + b.r) / 2, k = (r - a.r) / gap;
        circle = { cx: a.cx + (bx - a.cx) * k, cy: a.cy + (by - a.cy) * k, r };
      }
      return { x: a.x + b.x * c - b.y * s, y: a.y + b.x * s + b.y * c, turn: angle + b.turn, ...circle };
    }));
  }
  return parts;
}
function setupDragon() {
  const scene = surface('dragon-view');
  const { canvas, g, w, h } = scene;
  // Both ends stay in place at every number of folds, so more folds only add detail.
  const size = 258, start = [381, 94], end = 135 * Math.PI / 180;
  let folds = 0, opening = 90, elapsed = 0, parts, view = { x: w / 2, y: h / 2, z: 1 }, near = start, ready = false;
  const openingControl = $('dragon-open');
  const unfolding = animation(canvas.parentElement, dt => {
    elapsed += dt;
    const t = clamp(elapsed / 405, 0, 1);
    opening = 90 * t * (2 - t);
    draw();
    if (t >= 1) unfolding.playing = false;
  });
  // how many folds are still easy to see at this zoom
  const finest = () => 2 * Math.log2(size * view.z / 5.6);

  // The visible part of the strip, as separate runs of points. Pieces too small to see are drawn as one bend.
  // Gives up when there would be too much to draw: a half-open strip can lie over itself many times.
  function trace(depth) {
    const { z } = view, unit = size * z / 2 ** (folds / 2), pad = 30;
    const last = folds - Math.ceil(depth), part = 1 - (Math.ceil(depth) - depth);
    const runs = [];
    let run, work = 0;
    function piece(n, way, x, y, angle) {
      if (++work > 60000) return false;
      const p = parts[n][way], c = Math.cos(angle) * unit, s = Math.sin(angle) * unit;
      const cx = x + p.cx * c - p.cy * s, cy = y + p.cx * s + p.cy * c, r = p.r * unit + pad;
      if (cx + r < 0 || cx - r > w || cy + r < 0 || cy - r > h) { run = null; return true; }
      if (n > last + 1 || (n === last + 1 && part === 1)) {
        const a = parts[n - 1][0];
        return piece(n - 1, 0, x, y, angle)
          && piece(n - 1, 1, x + a.x * c - a.y * s, y + a.x * s + a.y * c, angle + a.turn + (way ? -1 : 1) * bend);
      }
      if (!run) runs.push(run = [[x, y]]);
      const to = [x + p.x * c - p.y * s, y + p.x * s + p.y * c];
      if (n === last + 1) {   // the finest bend grows out of a straight line while zooming
        const a = parts[n - 1][0], mx = x + a.x * c - a.y * s, my = y + a.x * s + a.y * c;
        run.push([(x + to[0]) / 2 * (1 - part) + mx * part, (y + to[1]) / 2 * (1 - part) + my * part]);
      }
      run.push(to);
      return true;
    }
    const bend = (180 - opening) * Math.PI / 180;
    // the first piece keeps its direction while the strip opens
    const first = end - folds * Math.PI / 4;
    return piece(folds, 0, w / 2 + (start[0] - view.x) * z, h / 2 + (start[1] - view.y) * z, first) && runs;
  }
  function draw() {
    const { z } = view;
    parts = dragonParts(folds, (180 - opening) * Math.PI / 180);
    let depth = Math.min(folds, Math.max(0, finest())), runs;
    while (!(runs = trace(depth))) depth = Math.ceil(depth) - 1;
    background(scene, '#2b3d60');
    const at = (x, y) => [w / 2 + (x - view.x) * z, h / 2 + (y - view.y) * z];
    const shade = g.createLinearGradient(...at(w * .27, h * .7), ...at(w * .76, h * .25));
    shade.addColorStop(0, '#c38cfe');
    shade.addColorStop(.5, '#b8c9ff');
    shade.addColorStop(1, '#fbe0a4');
    g.lineJoin = g.lineCap = 'round';
    const strip = new Path2D();
    let best = Infinity;
    for (const run of runs) run.forEach(([x, y], i) => {
      if (i) strip.lineTo(x, y); else strip.moveTo(x, y);
      const away = Math.hypot(x - w / 2, y - h / 2);
      if (away < best) { best = away; near = [view.x + (x - w / 2) / z, view.y + (y - h / 2) / z]; }
    });
    const length = size * z / 2 ** (depth / 2), thick = clamp(length * .3, 1.75, 4);
    g.strokeStyle = '#a4aaf04d';
    g.lineWidth = thick * 2.6;
    g.stroke(strip);
    g.strokeStyle = shade;
    g.lineWidth = thick;
    g.stroke(strip);
    if (depth === folds && length > 45) {   // the creases
      const tips = [start, [start[0] + size * Math.cos(end), start[1] + size * Math.sin(end)]].map(tip => at(...tip));
      g.fillStyle = '#fff0c3';
      for (const [x, y] of runs.flat()) {
        if (opening > 89 && tips.some(tip => Math.hypot(x - tip[0], y - tip[1]) < 1)) continue;
        g.beginPath(); g.arc(x, y, 2.5, 0, Math.PI * 2); g.fill();
      }
    }
    openingControl.value = Math.round(opening);
    const value = Math.round(opening) + '°';
    openingControl.setAttribute('aria-valuetext', value);
    text('dragon-open-value', value);
    const zoom = $('dragon-zoom');
    zoom.hidden = z === 1;
    text(zoom, '×' + (z < 9.95 && Math.abs(z - Math.round(z)) > .04 ? z.toFixed(1) : digits.format(Math.round(z))));
    // one of three hints
    const hint = z > 1.5 && size * z / 2 ** (folds / 2) > 60 ? 'dragon-more' : folds > finest() + .5 ? 'dragon-tiny' : 'dragon-look';
    for (const id of ['dragon-more', 'dragon-tiny', 'dragon-look']) $(id).hidden = id !== hint;
  }
  const growthControl = growth('dragon', (level, playing) => {
    // while playing, start over once new folds are too small to see
    if (playing && level > finest() && level !== Number($('dragon-step').min)) { growthControl.set(0); return; }
    folds = level;
    if (playing && !reduced.matches && level) {
      elapsed = opening = 0;
      unfolding.playing = true;
    } else {
      unfolding.playing = false;
      opening = 90;
    }
    if (ready) draw();
  }, 690);
  $('dragon-play').addEventListener('click', () => { unfolding.playing = false; });
  listenRange('dragon-open', angle => { growthControl.stop(); unfolding.playing = false; opening = angle; draw(); }, value => value + '°');
  reduced.addEventListener('change', () => { if (reduced.matches) { unfolding.playing = false; opening = 90; draw(); } });
  ready = true;
  let queued = 0;
  zoomView({
    canvas, w, h, zoomIn: $('dragon-in'), zoomOut: $('dragon-out'), whole: $('dragon-whole'),
    factor: 2, max: 2 ** 12, reachX: 205, reachY: 160, aim: start, hold: false, near: () => near,
    change(next) { view = next; queued ||= requestAnimationFrame(() => { queued = 0; draw(); }); }
  });
}
