import { $, animation, background, clamp, digits, fit, growth, listenRange, path, playState, reduced, surface, text, words } from './core.js?v=15';
import { SQRT3, drawSierpinski, line, sierpinski, triangle } from './geometry.js?v=15';
import { zoomView } from './zoom-view.js?v=18';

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

function dragonTurns(level) {
  let folds = [];
  for (let i = 0; i < level; i++) folds = [...folds, 1, ...folds.slice().reverse().map(turn => -turn)];
  return folds;
}
function dragonPoints(turns, opening) {
  let heading = 0;
  const points = [[0, 0], [1, 0]];
  for (const turn of turns) {
    heading += turn * (180 - opening) * Math.PI / 180;
    const [x, y] = points.at(-1);
    points.push([x + Math.cos(heading), y + Math.sin(heading)]);
  }
  return points;
}
function setupDragon() {
  const scene = surface('dragon-view');
  const { canvas, g, w, h } = scene;
  let folds = 0, opening = 90, elapsed = 0, fitAngle, turns;
  const openingControl = $('dragon-open');
  const unfolding = animation(canvas.parentElement, dt => {
    elapsed += dt;
    const t = clamp(elapsed / 405, 0, 1);
    opening = 90 * t * (2 - t);
    draw();
    if (t >= 1) unfolding.playing = false;
  });
  function draw() {
    background(scene, '#2b3d60');
    const points = dragonPoints(turns, opening).map(fitAngle);
    const shade = g.createLinearGradient(w * .27, h * .7, w * .76, h * .25);
    shade.addColorStop(0, '#c38cfe');
    shade.addColorStop(.5, '#b8c9ff');
    shade.addColorStop(1, '#fbe0a4');
    g.lineJoin = g.lineCap = 'round';
    line(g, points, '#a4aaf04d', folds < 8 ? 10 : 5);
    line(g, points, shade, folds < 8 ? 4 : 1.75);
    if (folds <= 5) {
      g.fillStyle = '#fff0c3';
      for (const [x,y] of points.slice(1, -1)) { g.beginPath(); g.arc(x, y, 2.5, 0, Math.PI * 2); g.fill(); }
    }
    openingControl.value = Math.round(opening);
    const value = Math.round(opening) + '°';
    openingControl.setAttribute('aria-valuetext', value);
    text('dragon-open-value', value);
  }
  const growthControl = growth('dragon', (level, playing) => {
    folds = level;
    turns = dragonTurns(level);
    const envelopes = [0, 22.5, 45, 67.5, 90].flatMap(angle => dragonPoints(turns, angle));
    fitAngle = fit(envelopes, w, h, 34);
    if (playing && !reduced.matches && level) {
      elapsed = opening = 0;
      unfolding.playing = true;
    } else {
      unfolding.playing = false;
      opening = 90;
    }
    draw();
  }, 690);
  $('dragon-play').addEventListener('click', () => { unfolding.playing = false; });
  listenRange('dragon-open', angle => { growthControl.stop(); unfolding.playing = false; opening = angle; draw(); }, value => value + '°');
  reduced.addEventListener('change', () => { if (reduced.matches) { unfolding.playing = false; opening = 90; draw(); } });
}
