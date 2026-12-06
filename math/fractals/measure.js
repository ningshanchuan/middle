import { $, background, digits, listenRange, path, rng, surface, text, words } from './core.js';
import { branchSegments, drawSierpinski, koch, line, sierpinski, triangle } from './geometry.js';
import { predict } from './predict.js';

const coastTurn = (level, index) => ((Math.imul(index + 7, 17431) ^ (index >>> 1) ^ (level * 59)) & 4) ? 1 : -1;
const modelCoast = depth => koch([[.07,.50],[.93,.50]], depth, coastTurn);

export function setupMeasure() {
  setupCoast();
  setupBoxes();
  setupApplications();
}

function coastPicture(scene, level, rulers) {
  const { g, w, h } = scene;
  const project = ([x, y]) => [x * w, h / 2 + (y - .5) * w];
  const shore = modelCoast(rulers ? 6 : level).map(project);
  const sea = g.createLinearGradient(0, 0, 0, h);
  sea.addColorStop(0, '#18323d');
  sea.addColorStop(1, '#0a2132');
  g.fillStyle = sea;
  g.fillRect(0, 0, w, h);
  const [left, y] = shore[0], [right] = shore.at(-1);
  const fill = g.createLinearGradient(0, 0, 0, h);
  fill.addColorStop(0, '#447b69');
  fill.addColorStop(.8, '#244b4b');
  path(g, [[0,0],[w,0],[w,y],[right,y],...shore.slice().reverse(),[left,y],[0,y]], true);
  g.fillStyle = fill;
  g.fill();
  const extended = [[0,y], ...shore, [w,y]];
  line(g, extended, '#b0dfb9', 1.35);
  if (rulers) {
    const route = modelCoast(level).map(project);
    line(g, route, '#f9d18d', level < 4 ? 2.6 : 1.5);
    const dot = Math.max(.7, 4 - .58 * level);
    g.fillStyle = '#fff2cb';
    for (const [px,py] of route) {
      g.beginPath(); g.arc(px,py,dot,0,Math.PI * 2); g.fill();
    }
  }
}
function setupCoast() {
  const scene = surface('coast-view');
  const ruler = listenRange('coast-level', level => {
    const size = 243 / 3 ** level;
    const count = 4 ** level;
    coastPicture(scene, level, true);
    text('coast-ruler', size);
    text('coast-count', digits.format(count));
    text('coast-length', digits.format(size * count));
  }, level => String(243 / 3 ** level));
  ruler.update();
  function show(level) {
    ruler.input.value = level;
    ruler.update();
  }
  predict('coast', {
    answer: 1, test: () => show(1), resetView: () => show(0),
    confirm: words('The total grows from 243 to 324 units. The short ruler follows more bends.',
      '总长从 243 增加到 324 个模型单位。短尺能沿着更多弯道量。'),
    rethink: words('Follow the ruler marks. Four short steps go around bends that one long step skips.',
      '沿着尺子的标记看看。四段短尺绕进了长尺一跨就过去的弯道。')
  });
}

const boxSizes = [4, 8, 16, 32, 64, 128];
const kochOutline = koch([[.063, .703], [.938, .703]], 6);
const lineOutline = [[0,.515],[1,.515]];
const trianglePieces = [];
sierpinski(.501, .078, .936, 7, (x,y,side) => {
  const [a,b,c] = triangle(x,y,side);
  trianglePieces.push([a,b,c,a]);
});

// Split a segment at each grid line. Its midpoint between crossings identifies the occupied cell.
function markSegment(touched, n, [x, y], [u, v]) {
  const dx = u - x, dy = v - y;
  const crossings = [0, 1];
  function cut(a, b, delta) {
    for (let i = Math.floor(n * Math.min(a,b)) + 1; i < n * Math.max(a,b); i++) {
      crossings.push((i / n - a) / delta);
    }
  }
  cut(x, u, dx);
  cut(y, v, dy);
  crossings.sort((a,b) => a - b);
  for (let i = 1; i < crossings.length; i++) {
    const t = (crossings[i - 1] + crossings[i]) / 2;
    const cx = Math.min(n - 1, Math.floor((x + dx * t) * n));
    const cy = Math.min(n - 1, Math.floor((y + dy * t) * n));
    touched.add(cy * n + cx);
  }
}
function boxes(shape, n) {
  if (shape === 'square') return new Set(Array.from({length:n*n}, (_,i) => i));
  const paths = shape === 'line' ? [lineOutline] : shape === 'koch' ? [kochOutline] : trianglePieces;
  const touched = new Set();
  for (const outline of paths) {
    for (let i = 1; i < outline.length; i++) markSegment(touched, n, outline[i - 1], outline[i]);
  }
  return touched;
}
function fitSlope(samples) {
  const avgX = samples.reduce((s,p) => s+p.x,0) / samples.length;
  const avgY = samples.reduce((s,p) => s+p.y,0) / samples.length;
  const slope = samples.reduce((s,p) => s+(p.x-avgX)*(p.y-avgY),0) / samples.reduce((s,p) => s+(p.x-avgX)**2,0);
  return { slope, offset: avgY - slope * avgX };
}
function setupBoxes() {
  const scene = surface('box-view');
  const chart = surface('box-plot');
  const input = $('box-shape');
  let level = $('box-level').valueAsNumber;
  const cache = new Map();
  function render() {
    const shape = input.value;
    if (!cache.has(shape)) cache.set(shape, boxSizes.map(n => {
      const cells = boxes(shape, n);
      return { n, cells, x: Math.log2(n), y: Math.log2(cells.size) };
    }));
    const samples = cache.get(shape);
    const current = samples[level - 2];
    const lineFit = fitSlope(samples);
    drawBoxes(scene, shape, current);
    drawChart(chart, samples, lineFit, level - 2);
    text('box-size', '1/' + current.n);
    text('box-count', digits.format(current.cells.size));
    text('box-slope', lineFit.slope.toFixed(2));
  }
  input.addEventListener('change', render);
  listenRange('box-level', value => { level = value; render(); }, value => String(2 ** value)).update();
  new ResizeObserver(render).observe(chart.canvas);
}

function drawBoxes(scene, shape, {n, cells}) {
  const {g,w,h} = scene;
  background(scene, '#1d4541');
  const size = h - 52, left = (w - size) / 2, top = 26, block = size / n;
  g.fillStyle = shape === 'square' ? '#65be9a91' : '#e9bb638a';
  for (const i of cells) g.fillRect(left + (i % n) * block, top + Math.floor(i / n) * block, block, block);
  g.strokeStyle = '#b2ddd858'; g.lineWidth = n > 32 ? .55 : .85;
  g.beginPath();
  for (let i = 0; i <= n; i++) {
    const k = i * block;
    g.moveTo(left + k, top); g.lineTo(left + k, top + size);
    g.moveTo(left, top + k); g.lineTo(left + size, top + k);
  }
  g.stroke();
  const project = ([x,y]) => [left + size * x, top + size * y];
  if (shape === 'koch' || shape === 'line') line(g, (shape === 'koch' ? kochOutline : lineOutline).map(project), '#f4f5d9', n < 32 ? 2 : 1.2);
  if (shape === 'sier') {
    g.fillStyle = '#e6f3dc';
    drawSierpinski(g, left + .501 * size, top + .078 * size, .936 * size, 7);
  }
}

function drawChart(scene, samples, { slope, offset }, active) {
  const {canvas,g,w,h} = scene;
  if (!canvas.clientWidth) return;
  background(scene, '#293c59');
  const left = 74, right = w - 42, top = 25, bottom = h - 63;
  const sx = n => left + (n - 1) / 7 * (right - left);
  const sy = n => bottom - n / 15 * (bottom - top);
  const size = Math.max(16, 14 * w / canvas.clientWidth);
  g.font = `${size}px system-ui`; g.fillStyle = '#e0e9f6';
  g.textBaseline = 'middle';
  for (let n = 0; n <= 14; n += 2) {
    line(g, [[left,sy(n)],[right,sy(n)]], '#c0d4f12b');
    g.textAlign = 'right'; g.fillText(n, left - 9, sy(n));
  }
  g.textAlign = 'center';
  for (const {x} of samples) {
    line(g, [[sx(x),top],[sx(x),bottom]], '#c0d4f12b');
    g.fillText(x, sx(x), bottom + 17);
  }
  line(g, [[left,top],[left,bottom],[right,bottom]], '#dce7f8a8', 1.2);
  g.font = `bold ${Math.max(18, size)}px system-ui`;
  g.fillText('log₂(1/s)', (left + right) / 2, h - 18);
  g.save(); g.translate(22, (top + bottom) / 2); g.rotate(-Math.PI / 2);
  g.fillText('log₂ N(s)', 0, 0); g.restore();
  line(g, [[sx(2),sy(2 * slope + offset)],[sx(7),sy(7 * slope + offset)]], '#9adccb', 2);
  samples.forEach(({x,y},i) => {
    g.fillStyle = i === active ? '#ffe0a2' : '#a9bce9';
    g.beginPath(); g.arc(sx(x),sy(y),i === active ? 7 : 4,0,Math.PI * 2); g.fill();
  });
}

function setupApplications() {
  document.querySelectorAll('[data-use]').forEach(button => {
    const type = button.dataset.use;
    const scene = surface('use-' + type + '-view');
    function draw(on) {
      const {g,w,h} = scene;
      if (type === 'coast') { coastPicture(scene, on ? 5 : 2, false); return; }
      background(scene, '#284950', '#0c1d2b');
      if (type === 'antenna') {
        g.fillStyle = on ? '#ffd09a' : '#9ce2c4';
        drawSierpinski(g, w / 2, 16, 132, on ? 5 : 2);
        line(g, [[w / 2, 130], [w / 2, 144]], '#e4f4c7', 2);
      } else if (type === 'lungs') {
        line(g, [[w / 2, 16],[w / 2, 41]], '#f5a996', 5);
        for (const sign of [-1, 1]) {
          const branches = branchSegments(on ? 8 : 5, .56, .72, [w / 2, 41], Math.PI / 2 + sign * .75, 34);
          for (const {a,b,level} of branches) line(g, [a,b], level <= 3 ? '#ffb49f' : '#e8c9bd', Math.max(1, 5 / level));
        }
      } else {
        const random = rng(9123);
        for (let ridge = 0; ridge < 4; ridge++) {
          let points = [[0,73 + ridge * 15],[w*.31,37 + ridge*20],[w*.58,65 + ridge*18],[w*.81,35 + ridge*25],[w,72 + ridge*18]];
          for (let level = 0; level < (on ? 6 : 2); level++) {
            points = points.flatMap(([x,y], i) => i === points.length - 1 ? [[x,y]] :
              [[x,y], [(x + points[i+1][0]) / 2,(y + points[i+1][1]) / 2 + (random() - .56) * 52 * .53 ** level]]);
          }
          path(g, [...points,[w,h],[0,h]], true);
          g.fillStyle = ['#65818f','#52777d','#396472','#254958'][ridge]; g.fill();
          line(g, points, ['#bfa8bd','#9bbeb4','#73b1a9','#6ea49d'][ridge], 1.1);
        }
      }
    }
    draw(false);
    button.addEventListener('click', () => {
      const on = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', String(on));
      draw(on);
    });
  });
}
