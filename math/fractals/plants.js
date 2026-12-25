import { $, animation, background, clamp, digits, fit, growth, listenRange, localize, reduced, surface, text, words } from './core.js?v=15';
import { branchSegments, line } from './geometry.js?v=15';
import { zoomView } from './zoom-view.js?v=23';

const radians = degrees => degrees * Math.PI / 180;

export function setupPlants() {
  setupPythagoras();
  setupFern();
  setupLSystem();
  setupTree();
}

// The two squares on top of a square. Each one is [x, y, dx, dy]: where its bottom edge starts, and that edge.
function nextSquares([x, y, dx, dy], cos, sin) {
  const left = [x + dy, y - dx], ex = (dx * cos + dy * sin) * cos, ey = (dy * cos - dx * sin) * cos;
  return [[...left, ex, ey], [left[0] + ex, left[1] + ey, dx - ex, dy - ey]];
}

function setupPythagoras() {
  const scene = surface('pyth-view');
  const { canvas, g, w, h } = scene;
  const angle = $('pyth-angle');
  const ratio = $('pyth-ratio');
  const colors = ['#98675d','#b58667','#bda473','#98ad73','#7db990','#69bba3','#6ac6ad','#86d6ae','#a5dfb6','#c8edb3','#e6f3bd'];
  // after the lightest green the colors run back again, so the smallest squares do not all look alike
  const paint = level => colors[10 - Math.abs(10 - level % 20)];
  const aim = [w / 2, h / 2];
  let depth, lastAngle, cos, sin, trunk, middle, view = { x: w / 2, y: h / 2, z: 1 }, near = aim, ready = false, eye;

  // Place the whole tree in the picture. Only the angle changes this, so more steps never move the tree.
  function plant() {
    cos = Math.cos(radians(angle.valueAsNumber));
    sin = Math.sin(radians(angle.valueAsNumber));
    const corners = [];
    let squares = [[0, 0, 1, 0]];
    while (squares.length) squares = squares.flatMap(square => {
      const [x, y, dx, dy] = square;
      corners.push([x, y], [x + dx, y + dy], [x + dy, y - dx], [x + dx + dy, y + dy - dx]);
      return Math.hypot(dx, dy) < .025 ? [] : nextSquares(square, cos, sin);
    });
    const project = fit(corners, w, h, 26), [x, y] = project([0, 0]);
    trunk = [x, y, project([1, 0])[0] - x, 0];
    // a circle around the whole tree, measured from its trunk: the same one fits around every branch
    const xs = corners.map(corner => corner[0]), ys = corners.map(corner => corner[1]);
    const u = (Math.min(...xs) + Math.max(...xs)) / 2, v = -(Math.min(...ys) + Math.max(...ys)) / 2;
    middle = { u, v, r: 1.03 * Math.max(...corners.map(corner => Math.hypot(corner[0] - u, corner[1] + v))) };
    // the end of the curl made by always taking the left branch
    let square = trunk;
    for (let i = 0; i < 300; i++) [square] = nextSquares(square, cos, sin);
    aim[0] = square[0];
    aim[1] = square[1];
  }
  // the last step whose squares are still easy to see at this zoom
  const finest = () => Math.floor(Math.log(trunk[2] * view.z / 2.2) / -Math.log(Math.max(cos, sin)) + 1e-6);

  function render() {
    if (angle.value !== lastAngle) {
      const x = view.x - aim[0], y = view.y - aim[1];
      plant();
      lastAngle = angle.value;
      // Zoomed in, the tree would slide out of the picture: follow the curl, or go back to the whole tree.
      if (view.z > 1) {
        if (Math.hypot(x, y) * view.z < w) eye.look(aim[0] + x, aim[1] + y, view.z);
        else eye.look(w / 2, h / 2, 1);
      }
    }
    const { z } = view, smallest = 1.2 + .8 * clamp(z - 1, 0, 1);
    background(scene, '#274646', '#0b1c26');
    let best = Infinity;
    let squares = [[(trunk[0] - view.x) * z + w / 2, (trunk[1] - view.y) * z + h / 2, trunk[2] * z, 0]];
    for (let level = 0; level <= depth && squares.length; level++) {
      const plain = [], outlined = new Path2D(), next = [];
      let filled = 0;
      for (const square of squares) {
        const [x, y, dx, dy] = square, side = Math.hypot(dx, dy);
        const cx = x + dx * middle.u + dy * middle.v, cy = y + dy * middle.u - dx * middle.v, r = side * middle.r;
        if (side < smallest || cx + r < 0 || cx - r > w || cy + r < 0 || cy - r > h) continue;
        next.push(...nextSquares(square, cos, sin));
        const mx = x + (dx + dy) / 2, my = y + (dy - dx) / 2;
        if (Math.abs(mx - w / 2) > w / 2 + side || Math.abs(my - h / 2) > h / 2 + side) continue;
        let path = outlined;
        if (side < 11) {   // small piles of squares fill much faster than one big pile
          if (filled++ % 150 === 0) plain.push(new Path2D());
          path = plain.at(-1);
        }
        path.moveTo(x, y);
        path.lineTo(x + dx, y + dy);
        path.lineTo(x + dx + dy, y + dy - dx);
        path.lineTo(x + dy, y - dx);
        path.closePath();
        const away = Math.hypot(mx - w / 2, my - h / 2);
        if (away < best) { best = away; near = [view.x + (mx - w / 2) / z, view.y + (my - h / 2) / z]; }
      }
      g.fillStyle = paint(level);
      g.fill(outlined);
      for (const path of plain) g.fill(path);
      g.strokeStyle = '#23353ea8';
      g.lineWidth = .75;
      g.stroke(outlined);
      squares = next;
    }
    const degrees = angle.value + '°';
    const sides = (ratio.valueAsNumber / 100).toFixed(2);
    text('pyth-angle-value', degrees);
    text('pyth-ratio-value', sides);
    angle.setAttribute('aria-valuetext', degrees);
    ratio.setAttribute('aria-valuetext', sides);
    const zoom = $('pyth-zoom');
    zoom.hidden = z === 1;
    text(zoom, '×' + (z < 9.95 && Math.abs(z - Math.round(z)) > .04 ? z.toFixed(1) : digits.format(Math.round(z))));
    // one of three hints
    const hint = z > 1.5 && depth < Math.min(Number($('pyth-step').max), finest() - 4) ? 'pyth-more' : depth > finest() ? 'pyth-tiny' : 'pyth-look';
    for (const id of ['pyth-more', 'pyth-tiny', 'pyth-look']) $(id).hidden = id !== hint;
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
  plant();
  const steps = growth('pyth', (step, playing) => {
    // while playing, start over once new squares are too small to see
    if (playing && step > finest() && step !== Number($('pyth-step').min)) { steps.set(0); return; }
    depth = step;
    if (ready) render();
  }, 370);
  ready = true;
  let queued = 0;
  eye = zoomView({
    canvas, w, h, zoomIn: $('pyth-in'), zoomOut: $('pyth-out'), whole: $('pyth-whole'),
    factor: 2, max: 2 ** 12, reachX: w / 2 - 20, reachY: h / 2 - 20, aim, hold: false, near: () => near,
    change(next) { view = next; queued ||= requestAnimationFrame(() => { queued = 0; render(); }); }
  });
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
