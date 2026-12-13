import { $, background, clamp, digits, fit, growth, listenRange, localize, rng, surface, text, words } from './core.js?v=15';
import { branchSegments, line } from './geometry.js?v=15';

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

function setupFern() {
  const scene = surface('fern-view');
  const { g, w, h } = scene;
  const random = rng(4381);
  const thresholds = [1, 86, 93, 100];
  const totals = [90, 650, 2200, 6800, 18000];
  const samples = fernMaps.map(() => []);
  const counts = totals.map(() => new Array(4).fill(0));
  let x = 0, y = 0, batch = 0;
  for (let i = -24; i < totals.at(-1); i++) {
    const pick = 100 * random();
    const map = thresholds.findIndex(threshold => threshold > pick);
    const [a, b, c, d, e, f] = fernMaps[map].coefficients;
    [x, y] = [a * x + b * y + e, c * x + d * y + f];
    if (i < 0) continue;
    if (i === totals[batch]) { counts[batch + 1] = counts[batch].slice(); batch++; }
    samples[map].push([w * .48 + x * 30, h - 25 - y * 31]);
    counts[batch][map]++;
  }

  const fmt = value => String(value).replace('-', '−');
  const factor = (n, variable) => n ? (n < 0 ? '− ' : '+ ') + fmt(Math.abs(n)) + variable : '';
  const expression = (m, n, off) => [factor(m, 'x'), factor(n, 'y'), factor(off, '')].filter(Boolean).join(' ').replace(/^\+ /, '').replace(/^− /, '−') || '0';
  const controls = fernMaps.map((info, map) => {
    const label = document.createElement('label');
    const input = document.createElement('input');
    const mark = document.createElement('span');
    const caption = localize(document.createElement('span'), info.en + ' · ' + info.chance + '%', info.zh + ' · ' + info.chance + '%');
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
  // Reuse the full 18,000-point view on subsequent loops. Partial maps still redraw independently.
  let current = 5, fullFern;
  function draw() {
    const complete = current === totals.length && controls.every(control => control.checked);
    if (complete && fullFern) {
      g.drawImage(fullFern,0,0);
      text('fern-count', digits.format(totals.at(-1)));
      return;
    }
    background(scene, '#1f4540', '#0c1c25');
    let visible = 0;
    controls.forEach((toggle, map) => {
      if (!toggle.checked) return;
      const count = counts[current - 1][map];
      g.fillStyle = fernMaps[map].color + '93';
      const s = current <= 2 ? 2.3 : 1.35;
      for (let i = 0; i < count; i++) {
        const [px, py] = samples[map][i];
        g.fillRect(px, py, s, s);
      }
      visible += count;
    });
    if (complete) {
      fullFern = document.createElement('canvas');
      fullFern.width = w;
      fullFern.height = h;
      fullFern.getContext('2d').drawImage(scene.canvas,0,0);
    }
    text('fern-count', digits.format(visible));
  }
  for (const control of controls) control.addEventListener('change', draw);
  growth('fern', step => { current = step; draw(); }, 520);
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
