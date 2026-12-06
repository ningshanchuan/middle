import { $, animation, background, clamp, digits, fit, growth, listenRange, path, playState, reduced, rng, surface, text, words } from './core.js';
import { SQRT3, drawSierpinski, koch, line, triangle } from './geometry.js';
import { predict } from './predict.js';

const mint = '#9ce3bd';
const gold = '#ffdda3';

function kochValues(step) {
  return [(9 * (4 / 3) ** step).toFixed(2), (1.6 - .6 * (4 / 9) ** step).toFixed(3)];
}
function kochSpeech(step) {
  const [perimeter, area] = kochValues(step);
  return words(`Step ${step}. The perimeter is ${perimeter} centimeters. The area is ${area} times the starting area.`,
    `第 ${step} 轮。周长是 ${perimeter} 厘米，面积是初始面积的 ${area} 倍。`);
}
export function constructionNarration() {
  return Array.from({ length: 7 }, (_, step) => kochSpeech(step));
}

export function setupConstruction() {
  setupCorner();
  setupCutout();
  setupChaos();
  setupPascal();
  setupDragon();
  setupKoch();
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
    phase = (phase + dt / 3600) % 1;
    const readout = now >= nextReadout;
    if (readout) nextReadout = now + 120;
    zoom(2 ** phase, readout, true);
  });
  function play(on) {
    timer.playing = on;
    const start = reduced.matches ? words('Zoom one step', '逐步放大') : words('Loop the zoom', '循环放大顶角');
    playState(button, on, start, words('Pause zoom', '暂停放大'));
    if (!on) zoom(2 ** phase);
  }
  button.addEventListener('click', () => {
    if (reduced.matches) { $('scale-step').click(); return; }
    play(!timer.playing);
  });
  $('scale-step').addEventListener('click', () => {
    const view = $('scale-zoom').valueAsNumber < 150 ? 2 : 1;
    show(view);
  });
  function show(view) {
    play(false);
    phase = Math.log2(view);
    zoom(view);
  }
  listenRange('scale-zoom', percent => {
    timer.playing = false;
    phase = Math.log2(percent / 100);
    play(false);
  }, value => (value / 100).toFixed(2) + '×');
  reduced.addEventListener('change', () => play(false));
  predict('scale', {
    answer: 0, test: () => show(2), resetView: () => show(1),
    confirm: words('The gaps line up at 2×. This repeating look is called self-similarity.',
      '放大到两倍，空隙的位置就对上了。小部分像整体，这叫自相似。'),
    rethink: words('Look again at 2×. The gaps line up with the whole. That’s self-similarity.',
      '放大到两倍再看看。空隙的位置和整体一样，这就叫自相似。')
  });
  play(false);
}

function setupCutout() {
  const scene = surface('sier-view');
  const { g, w, h } = scene;
  const [x, y, side] = [w / 2, 31, 344];
  growth('sier', depth => {
    background(scene, '#234a48');
    const fill = g.createLinearGradient(0, 30, 0, h);
    fill.addColorStop(0, '#f2ffe0');
    fill.addColorStop(.44, mint);
    fill.addColorStop(1, '#43aa94');
    g.fillStyle = fill;
    drawSierpinski(g, x, y, side, depth);
    const corners = triangle(x, y, side);
    line(g, [...corners, corners[0]], '#a4e6c779', 1);
    text('sier-count', digits.format(3 ** depth));
  });
}

function setupChaos() {
  const scene = surface('chaos-view');
  const { canvas, g, w } = scene;
  const corners = triangle(w / 2, 31, 344);
  const button = $('chaos-play');
  const limit = 34000;
  let random, x, y, count, quota = 0, nextReadout = 0;
  let speed = $('chaos-speed').valueAsNumber;
  function add(n) {
    for (let i = 0; i < n; i++) {
      const [cx, cy] = corners[Math.floor(random() * 3)];
      x = (x + cx) / 2;
      y = (y + cy) / 2;
      g.fillStyle = cy < 40 ? '#e8f6ab95' : '#84e4c483';
      g.fillRect(x, y, 1.36, 1.36);
    }
    count += n;
  }
  function reset(seedCount) {
    random = rng(6121);
    [x, y] = corners[0];
    count = quota = 0;
    background(scene, '#204642');
    line(g, [...corners, corners[0]], '#a4e6c75a');
    for (const [px, py] of corners) {
      g.beginPath(); g.arc(px, py, 4, 0, Math.PI * 2); g.fillStyle = gold; g.fill();
    }
    add(seedCount);
    text('chaos-count', digits.format(count));
  }
  const timer = animation(canvas, (dt, now) => {
    quota += dt * speed / 1000;
    const n = Math.min(Math.floor(quota), 210, limit - count);
    if (n > 0) { add(n); quota -= n; }
    if (now >= nextReadout || count >= limit) {
      text('chaos-count', digits.format(count));
      nextReadout = now + 180;
    }
    if (count >= limit) play(false);
  });
  function play(on) {
    timer.playing = on;
    const start = reduced.matches ? words('Add 250 dots', '再画 250 个点') : words('Play dots', '开始画点');
    playState(button, on, start, words('Pause dots', '暂停画点'));
    if (!on) text('chaos-count', digits.format(count));
  }
  button.addEventListener('click', () => {
    if (count >= limit) reset(0);
    if (reduced.matches) {
      add(Math.min(250, limit - count));
      text('chaos-count', digits.format(count));
      return;
    }
    play(!timer.playing);
  });
  $('chaos-reset').addEventListener('click', () => { play(false); reset(0); });
  listenRange('chaos-speed', value => { speed = value; }, value => digits.format(value)).update();
  reduced.addEventListener('change', () => play(false));
  reset(0);
  play(false);
  predict('chaos', {
    answer: 1,
    test: () => { play(false); reset(2500); },
    resetView: () => { play(false); reset(0); },
    confirm: words('Gaps stay empty. The halfway jumps keep the center empty, even with random corners.',
      '空隙还在。即使顶点是随机选的，每次只跳一半也会让中央空着。'),
    rethink: words('See the hole in the middle? Every halfway jump lands in a corner triangle.',
      '看到中间的洞了吗？每次朝顶点跳一半，都会落在角上的小三角形里。')
  });
}

function setupPascal() {
  const scene = surface('pascal-view');
  const { canvas, g, w, h } = scene;
  const stepInput = $('pascal-step');
  let showOdds = false;
  stepInput.addEventListener('input', () => { showOdds = true; });
  $('pascal-play').addEventListener('click', () => { showOdds = true; });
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
  const pascal = growth('pascal', render);
  new ResizeObserver(() => render(stepInput.valueAsNumber)).observe(canvas);
  predict('pascal', {
    answer: 0,
    test: () => { showOdds = true; pascal.stop(); pascal.set(5); },
    resetView: () => { showOdds = false; pascal.stop(); pascal.set(Number(stepInput.min)); },
    confirm: words('There are holes! Above a hole, two odd numbers can add to an even number.',
      '果然有空洞！空洞上方的两个奇数相加，可以得到一个偶数。'),
    rethink: words('See the gaps? Two odd numbers add to an even number, so those spots stay hollow.',
      '看到空隙了吗？两个奇数相加会得到偶数，所以那些位置没有填满。')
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
  growth('dragon', (level, playing) => {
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
  listenRange('dragon-open', angle => { unfolding.playing = false; opening = angle; draw(); }, value => value + '°');
  reduced.addEventListener('change', () => { if (reduced.matches) { unfolding.playing = false; opening = 90; draw(); } });
}

function setupKoch() {
  const scene = surface('koch-view');
  const { g, w, h } = scene;
  const corners = triangle(w / 2, 42, 250);
  const original = [...corners, corners[0]];
  const center = h * .49;
  $('koch-read').addEventListener('click', () => Lab.speak(Lab.L(kochSpeech($('koch-step').valueAsNumber))));
  const rows = Array.from({ length: 7 }, (_, step) => {
    const row = $('koch-rows').insertRow();
    const values = [step, ...kochValues(step)];
    for (const value of values) row.insertCell().textContent = value;
    return row;
  });
  const snowflake = growth('koch', step => {
    background(scene, '#2b3a5c');
    const shift = center - (42 + 250 * SQRT3 / 3);
    const points = koch(original, step).map(([x, y]) => [x, y + shift]);
    const shade = g.createLinearGradient(w * .29, h * .8, w * .7, 40);
    shade.addColorStop(0, '#5070bd');
    shade.addColorStop(.6, '#88d1e6');
    shade.addColorStop(1, '#f0f1d1');
    g.lineJoin = 'round';
    path(g, points, true);
    g.fillStyle = shade;
    g.fill();
    g.strokeStyle = '#d6f7ffd9';
    g.lineWidth = 1.35;
    g.shadowColor = '#9adfed88';
    g.shadowBlur = 12;
    g.stroke();
    g.shadowBlur = 0;
    rows.forEach((row, i) => {
      row.classList.toggle('on', i === step);
      if (i === step) row.setAttribute('aria-current', 'step');
      else row.removeAttribute('aria-current');
    });
    const [perimeter, area] = kochValues(step);
    text('koch-perimeter', perimeter + ' cm');
    text('koch-area', area + '×');
  }, 620);
  function show(step) {
    snowflake.stop();
    snowflake.set(step);
  }
  predict('koch', {
    answer: 1, test: () => show(1), resetView: () => show(0),
    confirm: words('The string grows from 9 cm to 12 cm. Three equal pieces become four.',
      '细绳从 9 厘米变成 12 厘米。三个等长小段变成了四个。'),
    rethink: words('Trace the detour. The bump adds one more piece per side: 12 cm altogether.',
      '沿着尖角绕一绕。每条边多走一小段，周长就变成了 12 厘米。')
  });
}
