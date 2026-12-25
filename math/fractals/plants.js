import { $, animation, background, clamp, digits, fit, growth, listenRange, localize, reduced, surface, text, words } from './core.js?v=15';
import { branchSegments, line } from './geometry.js?v=15';
import { zoomView } from './zoom-view.js?v=19';

const radians = degrees => degrees * Math.PI / 180;

export function setupPlants() {
  setupPythagoras();
  setupFern();
  setupLSystem();
  setupTree();
}

function setupPythagoras() {
  const scene = surface('pyth-view');
  const { g, w, h } = scene;
  const angle = $('pyth-angle');
  const ratio = $('pyth-ratio');
  const colors = ['#98675d','#b58667','#bda473','#98ad73','#7db990','#69bba3','#6ac6ad','#86d6ae','#a5dfb6','#c8edb3','#e6f3bd'];
  let depth, lastAngle, shapes;
  function buildSquares() {
    const a = radians(angle.valueAsNumber);
    const squares = [];
    function square([x, y], [u, v], level) {
      const dx = u - x, dy = v - y;
      const left = [x + dy, y - dx], right = [u + dy, v - dx];
      squares.push({ level, points: [[x, y], [u, v], right, left] });
      if (level === 10) return;
      const apex = [left[0] + dx * Math.cos(a) ** 2 + dy * Math.sin(a) * Math.cos(a),
        left[1] + dy * Math.cos(a) ** 2 - dx * Math.sin(a) * Math.cos(a)];
      square(left, apex, level + 1);
      square(apex, right, level + 1);
    }
    square([-.5, 0], [.5, 0], 0);
    const project = fit(squares.flatMap(s => s.points), w, h, 26);
    // Keep the drawing order where branches overlap. Only the angle changes the paths.
    return squares.map(({level,points}) => {
      const outline = new Path2D();
      outline.moveTo(...project(points[0]));
      for (let i=1; i<points.length; ++i) outline.lineTo(...project(points[i]));
      outline.closePath();
      return {level, outline};
    });
  }
  function render() {
    if (angle.value !== lastAngle) {
      shapes = buildSquares();
      lastAngle = angle.value;
    }
    background(scene, '#274646', '#0b1c26');
    for (const { level, outline } of shapes) {
      if (level > depth) continue;
      g.fillStyle = colors[level];
      g.fill(outline);
      if (level < 6) { g.strokeStyle = '#23353ea8'; g.lineWidth = .75; g.stroke(outline); }
    }
    const degrees = angle.value + '°';
    const sides = (ratio.valueAsNumber / 100).toFixed(2);
    text('pyth-angle-value', degrees);
    text('pyth-ratio-value', sides);
    angle.setAttribute('aria-valuetext', degrees);
    ratio.setAttribute('aria-valuetext', sides);
  }
  angle.addEventListener('input', () => {
    ratio.value = Math.round(100 * Math.tan(radians(Math.min(angle.valueAsNumber, 90 - angle.valueAsNumber))));
    render();
  });
  ratio.addEventListener('input', () => {
    const degrees = Math.round(Math.atan(ratio.valueAsNumber / 100) * 180 / Math.PI);
    angle.value = angle.valueAsNumber > 45 ? 90 - degrees : degrees;
    render();
  });
  growth('pyth', step => { depth = step; render(); }, 370);
}

export const fernMaps = [
  { chance: 1, color: '#ffe1a3', en: 'Stem', zh: '叶柄', coefficients: [0,0,0,.16,0,0], note: ['Set x to zero and shrink y to sixteen percent.', '横坐标变为零，纵坐标缩为原来的百分之十六。'] },
  { chance: 85, color: '#7be6af', en: 'Smaller frond', zh: '缩小的全叶', coefficients: [.85,.04,-.04,.85,0,1.6], note: ['Shrink the frond, turn it a little and shift it up.', '把蕨叶缩小，转一点，再向上移动。'] },
  { chance: 7, color: '#caec86', en: 'Left leaflet', zh: '左侧小叶', coefficients: [.2,-.26,.23,.22,0,1.6], note: ['Shrink and turn a copy to make the left leaflet.', '缩小并转动一份，画出左侧小叶。'] },
  { chance: 7, color: '#71cce6', en: 'Right leaflet', zh: '右侧小叶', coefficients: [-.15,.28,.26,.24,0,.44], note: ['Shrink, flip and turn a copy to make the right leaflet.', '缩小、翻转再转动一份，画出右侧小叶。'] }
];

// A rule [a, b, c, d, e, f] moves (x, y) to (ax + by + e, cx + dy + f). This does the inner one first.
const combine = ([a, b, c, d, e, f], [p, q, r, s, u, v]) => [a*p + b*r, a*q + b*s, c*p + d*r, c*q + d*s, a*u + b*v + e, c*u + d*v + f];

function setupFern() {
  const scene = surface('fern-view');
  const { canvas, g, w, h } = scene;
  const [, frondRule, leftRule, rightRule] = fernMaps.map(map => map.coefficients);
  const place = [30, 0, 0, -31, w * .48, h - 25];   // from fern units (10 tall) to the picture
  // for each of the four parts: leaves on the left, leaves on the right, stalks
  const paints = [['#ffe1a3','#ecc987','#ffe1a3'], ['#86ecb6','#55bf8c','#c9f6d8'], ['#d2f192','#a3cb62','#eefac9'], ['#85daf2','#4fadcb','#c8effa']];
  let rounds = 0, goal = 0, view = { x: w / 2, y: h / 2, z: 1 }, ready = false;
  const fmt = value => String(value).replace('-', '−');
  const factor = (n, variable) => n ? (n < 0 ? '− ' : '+ ') + fmt(Math.abs(n)) + variable : '';
  const expression = (m, n, off) => [factor(m, 'x'), factor(n, 'y'), factor(off, '')].filter(Boolean).join(' ').replace(/^\+ /, '').replace(/^− /, '−') || '0';
  const controls = fernMaps.map((info, map) => {
    const label = document.createElement('label');
    const input = document.createElement('input');
    const mark = document.createElement('span');
    const caption = localize(document.createElement('span'), info.en, info.zh);
    input.type = 'checkbox';
    input.checked = true;
    input.dataset.map = map;
    mark.className = 'fr-dot';
    mark.style.setProperty('--map-color', info.color);
    mark.setAttribute('aria-hidden', 'true');
    label.append(input, mark, caption);
    $('fern-maps').append(label);

    const li = document.createElement('li'), rule = document.createElement('span');
    const [a, b, c, d, e, f] = info.coefficients;
    rule.setAttribute('aria-hidden','true');
    rule.textContent = '  x′ = ' + expression(a,b,e) + ',  y′ = ' + expression(c,d,f);
    li.append(localize(document.createElement('span'), info.en + '. ' + info.note[0], info.zh + '。' + info.note[1]), rule);
    $('fern-formulas').append(li);
    return input;
  });
  // A point inside a leaflet of a leaflet of a leaflet ...: however far we zoom in, there is a small fern here.
  let aim = [0, 5];
  for (let i = 0; i < 40; i++) {
    const [a, b, c, d, e, f] = [frondRule, frondRule, frondRule, leftRule].reduce(combine);
    aim = [a * aim[0] + b * aim[1] + e, c * aim[0] + d * aim[1] + f];
  }
  aim = [place[0] * aim[0] + place[4], place[3] * aim[1] + place[5]];
  let near = aim;

  // the last round whose leaves are still easy to see at this zoom
  const finest = () => 3 + Math.floor(Math.log(view.z) / Math.log(3.1) + 1e-6);

  function draw() {
    const { z } = view;
    // A leaf this many pixels long starts to show its own leaflets. Zoomed in, leaves fill the picture, so they are drawn a little larger.
    const opens = 15 + 8 * clamp(z - 1, 0, 1), smallest = opens * .46;
    const leaves = paints.map(() => [[], []]), stalks = paints.map(() => new Path2D()), veins = new Path2D();
    let count = 0, best = Infinity;

    const length = T => 10 * Math.hypot(T[1], T[3]);
    const at = (T, x, y) => [T[0] * x + T[1] * y + T[4], T[2] * x + T[3] * y + T[5]];
    function hidden(T, long) {
      const [x, y] = at(T, .24, 5), r = .57 * long;
      return x + r < 0 || x - r > w || y + r < 0 || y - r > h;
    }
    // One plain leaf, drawn along the bent line that a whole frond follows.
    function leaf(T, wide, part, side) {
      const long = length(T);
      if (hidden(T, long)) return;
      const pile = leaves[part][side], tip = at(T, 2.66, 9.96), base = at(T, 0, .15);
      if (!pile.length || pile.at(-1).size === 120) pile.push({ size: 0, path: new Path2D() });   // small piles fill much faster
      const { path } = pile.at(-1);
      pile.at(-1).size++;
      path.moveTo(...base);
      if (long < 9) {
        path.lineTo(...at(T, .1 - 2 * wide, 3.6));
        path.lineTo(...tip);
        path.lineTo(...at(T, .1 + 2.2 * wide, 3.4));
      } else {
        path.bezierCurveTo(...at(T, -3.1 * wide, 1.9), ...at(T, .7 - 2.1 * wide, 7.4), ...tip);
        path.bezierCurveTo(...at(T, .7 + 2.5 * wide, 6.6), ...at(T, 3.2 * wide, 1.4), ...base);
      }
      path.closePath();
      if (long > 26 && wide > .5) {
        veins.moveTo(...base);
        veins.quadraticCurveTo(...at(T, .15, 6), ...at(T, 2.2, 9));
      }
      count++;
      const away = Math.hypot(base[0] - w / 2, base[1] - h / 2);
      if (away < best) { best = away; near = [view.x + (base[0] - w / 2) / z, view.y + (base[1] - h / 2) / z]; }
    }
    // A frond: a stalk with pairs of leaflets. After the first pair, the rest is the same frond, a little smaller.
    function frond(T, left, part, side, top) {
      const long = length(T);
      if (hidden(T, long)) return;
      const shown = Math.min(left, (long - opens) / 10);
      if (shown <= 0) { if (!top || controls[1].checked) leaf(T, 1, part, side); return; }
      const open = Math.min(1, shown);              // between two rounds the leaf narrows while its leaflets come out
      if (open < 1 && (!top || controls[1].checked)) leaf(T, 1 - open, part, side);
      let M = T;
      for (let pair = 0; ; pair++) {
        const size = length(M), rest = top && pair ? 1 : part;
        if (top && pair === 1 && !controls[1].checked) return;
        if (hidden(M, size)) return;
        if (size < smallest) { leaf(M, 1, rest, side); return; }
        const own = rule => top && !pair ? rule : rest;
        if (!top || pair || controls[0].checked) {
          const thick = Math.max(.075, 3.5 / size), corners = [[-thick, 0], [thick, 0], [thick * .85, 1.62], [-thick * .85, 1.62]];
          corners.forEach(([x, y], i) => i ? stalks[own(0)].lineTo(...at(M, x, y)) : stalks[own(0)].moveTo(...at(M, x, y)));
          stalks[own(0)].closePath();
        }
        for (const [rule, map] of [[2, leftRule], [3, rightRule]]) {
          if (top && !pair && !controls[rule].checked) continue;
          const L = combine(M, map);
          if (open < 1) for (let i = 0; i < 4; i++) L[i] *= open;
          frond(L, open < 1 ? 0 : left - 1, own(rule), rule - 2, false);
        }
        M = combine(M, frondRule);
      }
    }
    const whole = combine([z, 0, 0, z, w / 2 - view.x * z, h / 2 - view.y * z], place);
    if (rounds < 0) for (let i = 0; i < 4; i++) whole[i] *= 1 + rounds;   // the very first leaf comes out of the ground
    if (rounds > -1) frond(whole, rounds, 1, 0, true);

    background(scene, '#1f4540', '#0c1c25');
    g.lineJoin = 'round';
    g.strokeStyle = '#0f2b2c66';
    g.lineWidth = .8;
    leaves.forEach((sides, part) => sides.forEach((pile, side) => {
      g.fillStyle = paints[part][side];
      for (const { path } of pile) { g.fill(path); if (count < 1500) g.stroke(path); }
    }));
    g.strokeStyle = '#0f2b2c59';
    g.lineWidth = 1;
    g.stroke(veins);
    stalks.forEach((path, part) => { g.fillStyle = paints[part][2]; g.fill(path); });
    text('fern-count', digits.format(count));
    const zoom = $('fern-zoom');
    zoom.hidden = z === 1;
    text(zoom, '×' + (z < 9.95 && Math.abs(z - Math.round(z)) > .04 ? z.toFixed(1) : digits.format(Math.round(z))));
    // one of three hints
    const hint = z > 1.5 && goal < finest() - 1 ? 'fern-more' : goal > finest() ? 'fern-tiny' : 'fern-look';
    for (const id of ['fern-more', 'fern-tiny', 'fern-look']) $(id).hidden = id !== hint;
  }

  let from = 0, elapsed = 0;
  const unfolding = animation(canvas.parentElement, dt => {
    elapsed += dt;
    const u = clamp(elapsed / 1000, 0, 1);
    rounds = from + (goal - from) * u * u * (3 - 2 * u);
    if (u === 1) unfolding.playing = false;
    draw();
  });
  const steps = growth('fern', (step, playing) => {
    // while playing, start over once new leaves are too small to see
    if (playing && step > finest() && step !== Number($('fern-step').min)) { steps.set(0); return; }
    goal = step;
    from = step ? Math.min(rounds, finest() + 1) : playing ? -1 : Math.min(rounds, 1);
    if (!ready || reduced.matches || Math.min(step, finest() + 1) === from) { rounds = step; unfolding.playing = false; }
    else { elapsed = 0; rounds = from; unfolding.playing = true; }
    if (ready) draw();
  }, 900);
  for (const control of controls) control.addEventListener('change', draw);
  ready = true;
  let queued = 0;
  zoomView({
    canvas, w, h, zoomIn: $('fern-in'), zoomOut: $('fern-out'), whole: $('fern-whole'),
    factor: 2, max: 2 ** 17, reachX: 100, reachY: 165, aim, hold: false, near: () => near,
    change(next) { view = next; queued ||= requestAnimationFrame(() => { queued = 0; draw(); }); }
  });
}

const plants = {
  stem: { rule: 'F[+F]F[-F]F', angle: 26, en: 'Draw forward, branch right, draw forward, branch left, then draw forward.', zh: '前进画线，向右分枝，再前进，向左分枝，最后再前进。' },
  fork: { rule: 'F[+F][-F]F', angle: 35, en: 'Draw forward, branch right, branch left from the same spot, then draw forward.', zh: '前进画线，在同一点向右、向左各分一枝，再前进。' },
  bush: { rule: 'FF[-F][+F][F]', angle: 23, en: 'Draw two steps forward. From that spot, branch left, right and straight.', zh: '向前画两步，从那里向左、向右和向前各分一枝。' }
};

function plantSpeech({ en, zh }) {
  return ['Replace F with these instructions. ' + en, '把 F 换成这串指令。' + zh];
}
export function plantNarration() {
  return [treeGoal, treeComplete, ...Object.values(plants).map(preset => {
    const [en, zh] = plantSpeech(preset);
    return { en, zh };
  })];
}

function setupLSystem() {
  const scene = surface('plant-view');
  const { g, w, h } = scene;
  let current;
  const generations = new Map();
  const colors = ['#ffd7a0','#b8e288','#8bd5a3','#63b295','#5caa91','#81c4a0','#a4c4a5'];
  function trace({rule, angle}) {
    let symbols = 'F';
    for (let i = 0; i < current; i++) symbols = symbols.replaceAll('F', rule);
    const stack = [], segments = [];
    let x = 0, y = 0, heading = -Math.PI / 2;
    for (const s of symbols) {
      switch (s) {
        case '+': heading += radians(angle); break;
        case '-': heading -= radians(angle); break;
        case '[': stack.push([x, y, heading]); break;
        case ']': [x, y, heading] = stack.pop(); break;
        case 'F': {
          const a = [x, y];
          x += Math.cos(heading); y += Math.sin(heading);
          segments.push({ a, b: [x, y], depth: stack.length });
          break;
        }
      }
    }
    const project = fit(segments.flatMap(({ a, b }) => [a, b]), w, h, 32);

    // Group segments of the same color. The final leafy pass has 15,625 strokes.
    const layers = colors.map(() => new Path2D());
    for (const {a,b,depth} of segments) {
      layers[depth].moveTo(...project(a));
      layers[depth].lineTo(...project(b));
    }
    return layers;
  }
  function render() {
    const preset = plants[$('plant-preset').value];
    text('plant-rule', 'F → ' + preset.rule.replaceAll('-', '−'));
    localize($('plant-spoken'), ...plantSpeech(preset));
    if (!generations.has(current)) generations.set(current, trace(preset));
    background(scene, '#254941', '#0b1926');
    g.lineCap = 'round';
    generations.get(current).forEach((layer,depth) => {
      g.strokeStyle = colors[depth];
      g.lineWidth = clamp(4.2 - current*.37 - depth*.43,.7,5);
      g.stroke(layer);
    });
  }
  $('plant-preset').addEventListener('change', () => { generations.clear(); render(); });
  growth('plant', step => { current = step; render(); }, 510);
}

const treeGoal = words('Try a branch angle of 20° or less.', '试试把分枝角度调到 20° 或更小。');
const treeComplete = words('★ Tall tree complete. The branches stay close to the trunk.',
  '★ 高瘦的树完成了。树枝现在更贴近树干。');

function setupTree() {
  const scene = surface('tree-view');
  const { g, w, h } = scene;
  const angle = $('tree-angle');
  const ratio = $('tree-ratio');
  const status = $('tree-feedback');
  const space = status.previousElementSibling;
  for (const { en, zh } of [treeGoal, treeComplete]) {
    space.append(localize(document.createElement('p'), en, zh));
  }
  let reachedGoal;
  let depth;
  function draw(target = scene) {
    const full = branchSegments(11, radians(angle.valueAsNumber), ratio.valueAsNumber / 100);
    const project = fit(full.flatMap(({ a, b }) => [a,b]), w, h, 30);
    background(target, '#254c46', '#0c1b26');
    const ctx = target.g;
    ctx.lineCap = 'round';
    const palette = ['#dcac87','#d5aa80','#c5b385','#a8c294','#9cd49b','#8fd6a9','#7fccaa','#8bddbc','#a8e9c1','#c7efc5','#dff4bf'];
    for (let level = 1; level <= depth; level++) {
      ctx.beginPath();
      for (const branch of full) {
        if (branch.level !== level) continue;
        ctx.moveTo(...project(branch.a));
        ctx.lineTo(...project(branch.b));
      }
      ctx.strokeStyle = palette[level - 1];
      ctx.lineWidth = Math.max(.88, 11 * .71 ** (level - 1));
      ctx.stroke();
    }
    text('tree-tips', digits.format(2 ** (depth - 1)));
  }
  function updateGoal() {
    const reached = angle.valueAsNumber <= 20;
    if (reached === reachedGoal) return;
    reachedGoal = reached;
    const { en, zh } = reached ? treeComplete : treeGoal;
    localize(status, en, zh);
  }
  updateGoal();
  const angleControl = listenRange('tree-angle', () => { draw(); updateGoal(); }, value => value + '°');
  const ratioControl = listenRange('tree-ratio', () => draw(), value => (value / 100).toFixed(2));
  const tree = growth('tree', step => { depth = step; draw(); }, 300);
  function configure(angleValue, ratioValue, depthValue) {
    tree.stop();
    angle.value = angleValue;
    ratio.value = ratioValue;
    tree.set(depthValue);
    angleControl.update();
    ratioControl.update();
  }
  $('tree-example').addEventListener('click', () => configure(18, 70, 8));
  $('tree-reset').addEventListener('click', () => configure(angle.defaultValue, ratio.defaultValue, Number($('tree-step').defaultValue)));
  $('tree-save').addEventListener('click', () => {
    const image = document.createElement('canvas');
    image.width = 2 * w; image.height = 2 * h;
    const context = image.getContext('2d');
    context.scale(2, 2);
    draw({ g: context, w, h });
    image.toBlob(blob => {
      if (!blob) return;
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'fractal-tree.png';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    }, 'image/png');
  });
}
