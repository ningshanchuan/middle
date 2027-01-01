/* Part 5: Boy's surface, from the formulas of Robert Bryant and Rob Kusner. Every point comes from a point w of a round disk, |w| <= 1;
   opposite points of the rim are one and the same point. The ring next to the rim is a strip with three half twists, the middle is the round lid.
   LINE is the line where the surface passes through itself: one closed line with three loops, all through the triple point. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const readings = [];
  const pair = (en, zh) => { const words = { en, zh }; readings.push(words); return words; };
  const live = (en, zh) => ({ en, zh });   // state labels: browser voice only
  const L = words => Lab.L(words);
  const put = (id, words) => { const node = $(id), text = L(words); if (node.dataset.shown !== text) { node.dataset.shown = text; node.textContent = text; } };
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const TAU = 2 * Math.PI, S5 = Math.sqrt(5), LIFT = .78;

  // ---------- Geometry (y is up, the dome is on top) ----------
  function raw(x, y, from) {
    const x2 = x * x - y * y, y2 = 2 * x * y, x3 = x2 * x - y2 * y, y3 = x2 * y + y2 * x, x4 = x2 * x2 - y2 * y2, y4 = 2 * x2 * y2, x6 = x3 * x3 - y3 * y3, y6 = 2 * x3 * y3;
    const dx = x6 + S5 * x3 - 1, dy = y6 + S5 * y3, d = dx * dx + dy * dy;
    const ax = x * (1 - x4) + y * y4, ay = y * (1 - x4) - x * y4, bx = x * (1 + x4) - y * y4, by = y * (1 + x4) + x * y4;
    const a = -1.5 * (ay * dx - ax * dy) / d, b = -1.5 * (bx * dx + by * dy) / d, c = (y6 * dx - (1 + x6) * dy) / d - from, q = a * a + b * b + c * c;
    return [-a / q, -c / q, b / q];
  }
  const point = (x, y) => { const p = raw(x, y, .5); p[1] -= LIFT; return p; };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
  const H = 1e-4, turn = (x, y, at = point) => unit(cross(sub(at(x, y + H), at(x, y - H)), sub(at(x + H, y), at(x - H, y))));
  const FACE = turn(0, 0)[1] > 0 ? 1 : -1, normal = (x, y) => turn(x, y).map(v => v * FACE);   // points up, out of the dome, in the middle of the disk
  const RINGS = 72, SPOKES = 216, at = (i, j) => i ? 1 + (i - 1) * (SPOKES + 1) + j : 0;
  const disk = [[0, 0]];
  for (let i = 1; i <= RINGS; i++) for (let j = 0; j <= SPOKES; j++) { const t = TAU * j / SPOKES; disk.push([i / RINGS * Math.cos(t), i / RINGS * Math.sin(t)]); }
  const places = disk.map(([x, y]) => point(x, y)), faces = [];
  for (let j = 0; j < SPOKES; j++) { faces.push(0, at(1, j), at(1, j + 1)); for (let i = 1; i < RINGS; i++) faces.push(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j), at(i + 1, j + 1), at(i, j + 1)); }
  for (let i = 0; i < faces.length; i += 3) [faces[i + 1], faces[i + 2]] = [faces[i + 2], faces[i + 1]];   // front sides face away from the room under the dome
  // the same place has one name, also across the joined rim
  const name = k => { if (!k) return 0; const i = Math.floor((k - 1) / (SPOKES + 1)) + 1, j = (k - 1) % (SPOKES + 1) % (i === RINGS ? SPOKES / 2 : SPOKES); return at(i, j); };
  const names = disk.map((_, k) => name(k));
  const LINE = [[-0.376,0.699,0.097],[-0.353,0.646,0.125],[-0.327,0.591,0.147],[-0.299,0.536,0.163],[-0.27,0.479,0.172],[-0.24,0.423,0.175],[-0.209,0.366,0.172],[-0.178,0.311,0.163],[-0.147,0.256,0.148],[-0.117,0.203,0.128],[-0.087,0.152,0.104],[-0.059,0.102,0.075],[-0.031,0.054,0.042],[-0.004,0.008,0.006],[0.021,-0.037,-0.032],[0.046,-0.08,-0.073],[0.07,-0.121,-0.116],[0.094,-0.162,-0.16],[0.117,-0.201,-0.205],[0.14,-0.24,-0.251],[0.165,-0.279,-0.296],[0.19,-0.317,-0.341],[0.217,-0.355,-0.386],[0.247,-0.392,-0.429],[0.28,-0.428,-0.47],[0.319,-0.462,-0.509],[0.363,-0.491,-0.545],[0.415,-0.513,-0.576],[0.472,-0.527,-0.601],[0.534,-0.532,-0.619],[0.597,-0.528,-0.631],[0.659,-0.516,-0.636],[0.721,-0.498,-0.634],[0.78,-0.473,-0.625],[0.835,-0.444,-0.611],[0.886,-0.411,-0.59],[0.932,-0.375,-0.563],[0.972,-0.337,-0.53],[1.005,-0.298,-0.491],[1.031,-0.259,-0.447],[1.048,-0.222,-0.398],[1.058,-0.187,-0.345],[1.058,-0.155,-0.289],[1.049,-0.127,-0.232],[1.032,-0.103,-0.175],[1.007,-0.082,-0.119],[0.975,-0.065,-0.067],[0.936,-0.051,-0.018],[0.891,-0.04,0.027],[0.841,-0.03,0.066],[0.787,-0.023,0.1],[0.729,-0.017,0.128],[0.669,-0.012,0.149],[0.607,-0.008,0.164],[0.543,-0.006,0.173],[0.479,-0.004,0.175],[0.415,-0.002,0.171],[0.351,-0.001,0.161],[0.289,-0.001,0.146],[0.228,0,0.126],[0.169,0,0.101],[0.111,0,0.071],[0.056,0,0.038],[0.003,0,0.002],[-0.048,0,-0.037],[-0.097,0,-0.078],[-0.145,0,-0.121],[-0.192,0,-0.165],[-0.238,-0.001,-0.21],[-0.283,-0.002,-0.256],[-0.329,-0.003,-0.301],[-0.374,-0.006,-0.346],[-0.421,-0.011,-0.39],[-0.468,-0.019,-0.433],[-0.516,-0.03,-0.474],[-0.564,-0.047,-0.513],[-0.612,-0.073,-0.548],[-0.657,-0.107,-0.579],[-0.697,-0.15,-0.603],[-0.731,-0.202,-0.621],[-0.758,-0.259,-0.632],[-0.779,-0.32,-0.636],[-0.793,-0.382,-0.633],[-0.8,-0.445,-0.624],[-0.802,-0.508,-0.609],[-0.798,-0.568,-0.587],[-0.789,-0.626,-0.56],[-0.776,-0.679,-0.526],[-0.758,-0.726,-0.487],[-0.737,-0.767,-0.442],[-0.713,-0.801,-0.393],[-0.687,-0.825,-0.339],[-0.66,-0.84,-0.283],[-0.631,-0.846,-0.226],[-0.602,-0.842,-0.169],[-0.572,-0.83,-0.114],[-0.541,-0.809,-0.061],[-0.509,-0.782,-0.013],[-0.476,-0.748,0.031],[-0.443,-0.709,0.07],[-0.409,-0.665,0.103],[-0.375,-0.618,0.13],[-0.341,-0.568,0.151],[-0.307,-0.515,0.165],[-0.273,-0.462,0.173],[-0.239,-0.407,0.175],[-0.206,-0.352,0.17],[-0.173,-0.298,0.16],[-0.141,-0.244,0.144],[-0.111,-0.192,0.123],[-0.081,-0.14,0.098],[-0.053,-0.091,0.068],[-0.025,-0.044,0.035],[0.001,0.002,-0.002],[0.027,0.046,-0.041],[0.051,0.089,-0.083],[0.075,0.13,-0.126],[0.098,0.171,-0.17],[0.121,0.211,-0.215],[0.142,0.25,-0.261],[0.164,0.291,-0.306],[0.184,0.332,-0.351],[0.203,0.375,-0.395],[0.22,0.42,-0.438],[0.233,0.467,-0.479],[0.242,0.518,-0.517],[0.243,0.572,-0.552],[0.234,0.628,-0.582],[0.216,0.685,-0.606],[0.187,0.74,-0.623],[0.151,0.792,-0.633],[0.108,0.839,-0.636],[0.06,0.882,-0.633],[0.009,0.92,-0.623],[-0.045,0.952,-0.607],[-0.099,0.978,-0.585],[-0.153,0.998,-0.556],[-0.205,1.012,-0.522],[-0.255,1.02,-0.482],[-0.301,1.022,-0.437],[-0.341,1.017,-0.387],[-0.374,1.006,-0.333],[-0.4,0.989,-0.277],[-0.418,0.967,-0.22],[-0.429,0.939,-0.163],[-0.433,0.906,-0.108],[-0.43,0.868,-0.056],[-0.421,0.827,-0.008],[-0.408,0.781,0.036],[-0.39,0.733,0.074]];
  const crossing = LINE.map(([x, y, z]) => [-x, -z - LIFT, y]), TRIPLE = [0, -LIFT, 0];

  // from = .5 is the surface the ant walks on; a larger value makes the dome smaller and the feet larger. Same size and middle each time.
  // move() carries a point of the ant's surface to the same point of the new one.
  function proportions(from) {
    let wide = 0, top = -9, low = 9;
    for (let i = 0; i <= 24; i++) for (let j = 0; j < 72; j++) { const t = TAU * j / 72, [x, y, z] = raw(i / 24 * Math.cos(t), i / 24 * Math.sin(t), from); wide = Math.max(wide, Math.hypot(x, z)); top = Math.max(top, y); low = Math.min(low, y); }
    const size = 1.34 / wide, middle = (top + low) / 2;
    const at = (x, y) => { const [a, b, c] = raw(x, y, from); return [a * size, (b - middle) * size, c * size]; };
    at.move = ([x, y, z]) => { y += LIFT; let q = x * x + y * y + z * z; if (q < 1e-12) return [0, -middle * size, 0]; const m = [x / q, y / q + from - .5, z / q]; q = m[0] * m[0] + m[1] * m[1] + m[2] * m[2]; return [m[0] / q * size, (m[1] / q - middle) * size, m[2] / q * size]; };
    return at;
  }
  const front = proportions(.84), frontPlaces = disk.map(([x, y]) => front(x, y));   // the surface of the first picture and of the slices

  // the closed outlines of a level cut, each a list of [x, z]
  function outlines(h) {
    h += 1.37e-6; const next = new Map(), where = new Map();
    for (let f = 0; f < faces.length; f += 3) {
      const ends = [];
      for (let e = 0; e < 3; e++) {
        const a = faces[f + e], b = faces[f + (e + 1) % 3], p = frontPlaces[a], q = frontPlaces[b];
        if (p[1] > h === q[1] > h) continue;
        const m = names[a], n = names[b], key = m < n ? m * 1e5 + n : n * 1e5 + m, k = (h - p[1]) / (q[1] - p[1]);
        where.set(key, [p[0] + (q[0] - p[0]) * k, p[2] + (q[2] - p[2]) * k]); ends.push(key);
      }
      if (ends.length === 2) for (const [s, t] of [ends, [ends[1], ends[0]]]) { const list = next.get(s); if (list) list.push(t); else next.set(s, [t]); }
    }
    const loops = [], used = new Set();
    for (const start of next.keys()) { if (used.has(start)) continue; const loop = []; let now = start; while (now !== undefined && !used.has(now)) { used.add(now); loop.push(where.get(now)); now = next.get(now).find(k => !used.has(k)); } loops.push(loop); }
    return loops;
  }

  // the ant's round: down the dome along one spoke, over the joined rim, back up the opposite spoke
  const ROUTE = 18 * Math.PI / 180, route = [];
  for (let i = 0; i <= 600; i++) { const s = i / 300 - 1, r = 1 - Math.abs(s), back = s > 0, t = ROUTE + (back ? Math.PI : 0), x = (back ? 1 - s : 1 + s) * Math.cos(t), y = (back ? 1 - s : 1 + s) * Math.sin(t); const n = normal(x, y); route.push({ p: point(x, y), n: back ? n.map(v => -v) : n, r }); }
  const way = [0]; for (let i = 1; i < route.length; i++) way.push(way[i - 1] + Math.hypot(...sub(route[i].p, route[i - 1].p)));
  const ROUND = way[way.length - 1];
  function stand(s) {   // s counts rounds
    const lap = Math.floor(s), want = (s - lap) * ROUND; let lo = 0, hi = way.length - 1;
    while (hi - lo > 1) { const mid = lo + hi >> 1; if (way[mid] <= want) lo = mid; else hi = mid; }
    const k = (want - way[lo]) / (way[hi] - way[lo]), a = route[lo], b = route[hi], side = lap % 2 ? -1 : 1;
    return { p: a.p.map((v, i) => v + (b.p[i] - v) * k), n: unit(a.n.map((v, i) => side * (v + (b.n[i] - v) * k))), dir: unit(sub(b.p, a.p)) };
  }
  // in the room or outside: count the walls straight above a point
  function inRoom([x, y, z]) {
    let walls = 0;
    for (let f = 0; f < faces.length; f += 3) {
      const a = places[faces[f]], b = places[faces[f + 1]], c = places[faces[f + 2]], d = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]);
      const u = ((x - a[0]) * (c[2] - a[2]) - (z - a[2]) * (c[0] - a[0])) / d, v = ((b[0] - a[0]) * (z - a[2]) - (b[2] - a[2]) * (x - a[0])) / d;
      if (u >= 0 && v >= 0 && u + v <= 1 && a[1] + (b[1] - a[1]) * u + (c[1] - a[1]) * v > y) walls++;
    }
    return walls % 2 === 1;
  }
  let gate = 0;   // where on the round the ant walks through the other wall
  for (let i = 1, before = false; i < 60; i++) { const { p, n } = stand(i / 60), now = inRoom(p.map((v, k) => v + n[k] * .012 + k * 1e-5)); if (now && !before && !gate) gate = (i - .5) / 60; before = now; }

  // ---------- State ----------
  const START = 0, PITCH = 1.05;
  const S = {
    grow: { p: calm.matches ? 1 : 0, run: !calm.matches, wait: 0, yaw: START, pitch: PITCH, seen: false, held: false },
    ant: { s: calm.matches ? 1 : 0, run: !calm.matches, yaw: -2, pitch: .15, seen: false, zoom: 1, want: 1, follow: true, spot: [0, 0, 0] },
    cut: { mode: 'slice', h: calm.matches ? .4 : 0, t: 0, run: !calm.matches, yaw: START, pitch: PITCH, seen: false }
  };
  window.BoyState = Object.assign(S, { outlines, inRoom, stand, gate, point });
  const PLAY = pair('▶ Play', '▶ 播放'), PAUSE = pair('Ⅱ Pause', 'Ⅱ 暂停');
  const STAGES = [
    pair('Start with a strip that has three half twists. It has one side and one edge, drawn in red.', '先拿一条扭了三个半圈的纸带。它只有一个面，也只有一条边，就是红色的那条。'),
    pair('Make the strip wider and wider. Soon there is no room left, and the strip passes through itself.', '把纸带一点点加宽。很快就没有地方了，纸带只好从自己身上穿过去。'),
    pair('The red edge is now the rim of one wavy hole. A lid grows in from the rim until the hole is closed. Spread out flat, the lid would be a round disk.', '红色的边现在围着一个弯弯曲曲的洞。盖子从洞边往里长，直到把洞补好。盖子摊平了，就是一个圆。'),
    pair('This is Boy’s surface, seen from above. No edge is left, and it still has only one side. Drag it to look around. In the picture with the ant, the dome is taller and the three feet are smaller, but it is the same surface.', '这就是博伊曲面，现在是从上往下看。边没有了，面还是只有一个。拖动它，从各个方向看看。有蚂蚁的那幅图里，圆顶高一些，三只脚小一些，其实是同一个曲面。')
  ];
  const WALK = [
    pair('The ant starts on top of the dome, outside. It walks straight ahead and never turns around.', '蚂蚁从圆顶上面出发，这时它在外面。它一直往前走，不回头。'),
    pair('The ant has just walked through another wall. That wall was the border, so now it is in the closed room.', '它刚刚穿过了另一面墙。那面墙就是里外的分界，所以它现在到了封闭的房间里。'),
    pair('One round is done. The ant is back at the start, but on the other side of the wall: it hangs under the dome.', '走完一圈，它回到了出发的地方，却在墙的另一面：它倒挂在圆顶下面。'),
    pair('On the second round the ant walks through the wall once more, and then it is outside again.', '走第二圈时，它又穿过那面墙一次，就回到了外面。')
  ];
  const SLICES = [
    pair('Near the top, the slice is one simple ring, like a slice through a ball.', '靠近顶上，切口是一个简单的圈，和切开一个球差不多。'),
    pair('Farther down, the ring bends in at three places.', '再往下切，圈在三个地方往里弯。'),
    pair('Now the lines cross each other. At every crossing, two walls pass through each other.', '现在线条互相交叉了。每个交叉点上，都有两面墙互相穿过。'),
    pair('Near the bottom, three separate rings are left, one for each foot.', '靠近底部，只剩下三个分开的圈，每只“脚”一个。')
  ];
  const LOOPS = pair('Here only the crossing line is solid. It has three loops, like a propeller. Two walls meet along the line. At the white ball all three loops meet, and there three walls pass through one point.', '这里只把墙互相穿过的那条线画实。它有三个圈，像一个螺旋桨。线上的每一处都有两面墙相交。三个圈都经过白色小球，那里有三面墙穿过同一个点。');
  const FAR = live('The picture needs an internet connection to load.', '图形需要联网才能显示。'), OUT = live('outside', '外面'), ROOM = live('in the closed room', '封闭的房间里');
  const TOP = .84, LOW = -.86, CLOSE = 8, FOLLOW = pair('Follow the ant', '跟着蚂蚁'), NEARER = live('Zoom in', '放大'), FARTHER = live('Zoom out', '缩小');
  const inside = s => { const lap = Math.floor(s), k = s - lap; return (k >= gate) !== (lap % 2 === 1); };

  function labels() {
    const { grow: g, ant: a, cut: c } = S;
    put('by-grow-play', g.run ? PAUSE : PLAY); put('by-ant-play', a.run ? PAUSE : PLAY); put('by-cut-play', c.run ? PAUSE : PLAY);
    $('by-grow-range').value = g.p * 100; $('by-ant-range').value = a.s * 100; $('by-cut-range').value = c.h * 100;
    put('by-grow-note', STAGES[g.p < .25 ? 0 : g.p < .56 ? 1 : g.p < .9 ? 2 : 3]);
    put('by-ant-where', inside(a.s) ? ROOM : OUT); put('by-ant-follow', FOLLOW); $('by-ant-follow').setAttribute('aria-pressed', a.follow);
    $('by-ant-in').disabled = a.want >= CLOSE; $('by-ant-out').disabled = a.want <= 1; for (const [id, words] of [['in', NEARER], ['out', FARTHER]]) { $('by-ant-' + id).setAttribute('aria-label', L(words)); $('by-ant-' + id).title = L(words); }
    put('by-ant-note', WALK[a.s < gate ? 0 : a.s < .97 ? 1 : a.s < 1 + gate * .5 ? 2 : 3]);
    put('by-cut-note', c.mode === 'line' ? LOOPS : SLICES[c.h > .61 ? 0 : c.h > .27 ? 1 : c.h > -.635 ? 2 : 3]);
    for (const key of ['slice', 'line']) $('by-cut-' + key).setAttribute('aria-pressed', key === c.mode);
    $('by-cut-range').disabled = c.mode === 'line'; $('by-cut-row').hidden = c.mode === 'line';
  }

  // ---------- 3D ----------
  let T = null, renderer = null;
  const views = {};
  let shape = null;
  function body() {
    if (shape) return shape;
    shape = new T.BufferGeometry();
    shape.setAttribute('position', new T.Float32BufferAttribute(places.flat(), 3));
    shape.setAttribute('normal', new T.Float32BufferAttribute(disk.flatMap(([x, y]) => normal(x, y)), 3));
    shape.setAttribute('disk', new T.Float32BufferAttribute(disk.flat(), 2)); shape.setIndex(faces);
    return shape;
  }
  let second = null;
  function frontBody() {   // the same net of points in the proportions of the first picture
    if (second) return second;
    second = body().clone(); const P = second.attributes.position, N = second.attributes.normal;
    disk.forEach(([x, y], i) => { P.setXYZ(i, ...frontPlaces[i]); N.setXYZ(i, ...turn(x, y, front).map(v => v * FACE)); });
    return second;
  }
  /* hole: how much of the middle is missing; shown: how far around the strip is drawn; level: height of the cut */
  function skin(options = {}, settings = {}) {
    const set = { hole: { value: 0 }, shown: { value: 1 }, sharp: { value: 0 }, level: { value: 9 }, look: { value: 0 } };
    for (const key in settings) set[key].value = settings[key];
    const m = new T.MeshStandardMaterial({ roughness: .5, side: T.DoubleSide, ...options });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, set);
      s.vertexShader = 'attribute vec2 disk; varying vec2 vDisk; varying float vHigh;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvDisk = disk; vHigh = position.y;');
      s.fragmentShader = 'varying vec2 vDisk; varying float vHigh; uniform float hole, shown, sharp, level, look;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        float r = length(vDisk), round1 = fract(atan(vDisk.y, vDisk.x) / 3.14159265 + 1.0);
        if (r < hole || round1 > shown) discard;
        vec2 cell = abs(fract(vec2(round1 * 18.0, r * 9.0) + .5) - .5);
        float band = max(step(cell.x, .15), step(cell.y, .13));
        vec3 strip = vec3(.045, .42, .46), lid = vec3(.86, .5, .1), rose = vec3(.62, .12, .2);
        vec3 smoothly = r < .55 ? mix(lid, rose, r / .55) : mix(rose, strip, smoothstep(.55, .95, r));
        diffuseColor.rgb = mix(smoothly, r < .5 ? lid : strip, sharp) * (1.0 - .2 * band);
        if (abs(vHigh - level) < .018) diffuseColor.rgb = vec3(1.0, .93, .7);`).replace('#include <opaque_fragment>', `
        if (look > 0.0) {   // the finished surface: colored lamps from three sides and thin black grid lines
          vec3 n = normalize(normal), e = normalize(vViewPosition);
          float up = max(0.0, dot(n, normalize(vec3(-.45, .75, .42)))), low = max(0.0, dot(n, normalize(vec3(-.15, -.85, .42)))), side = max(0.0, dot(n, normalize(vec3(.9, .15, .42))));
          vec3 c = vec3(.25, .22, .38) + up * vec3(.02, .32, .64) + low * vec3(.74, .3, .1) + side * vec3(.46, .62, .4);
          c += vec3(.34) * pow(max(0.0, dot(n, normalize(e + normalize(vec3(-.2, .35, .8))))), 26.0);
          float far1 = length(vDisk), step1 = length(fwidth(vDisk)) * .6; vec2 spot = vec2(atan(vDisk.y, vDisk.x) / 6.2831853 * 30.0, far1 * 12.0), wide = vec2(4.77 * step1 / max(far1, .001), 12.0 * step1);
          vec2 far = abs(fract(spot + .5) - .5) / max(wide, vec2(1e-5));
          float ink = (1.0 - smoothstep(.3, .95, min(far.x, far.y))) * .8 * smoothstep(.0, .035, far1);
          c = mix(min(c, vec3(1.0)), vec3(.05, .05, .1), ink);
          outgoingLight = mix(outgoingLight, pow(c, vec3(2.2)), look);
        }
        #include <opaque_fragment>`);
    };
    m.set = set;
    return m;
  }
  // clear glass with bright rims, the same as the Klein bottle in Part 2
  function glass(side) {
    return new T.ShaderMaterial({ side, transparent: true, depthWrite: false,
      vertexShader: 'varying vec3 n, eye; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); n = normalMatrix * normal; eye = -p.xyz; gl_Position = projectionMatrix * p; }',
      fragmentShader: `varying vec3 n, eye; void main() {
        vec3 nn = normalize(n); float rim = pow(1.0 - abs(dot(nn, normalize(eye))), 2.7), soft = pow(abs(dot(nn, normalize(vec3(-.45, .7, 1.0)))), 15.0), strip = pow(abs(dot(nn, normalize(vec3(.8, .15, .5)))), 35.0);
        gl_FragColor = vec4(vec3(.28, .66, .70) + vec3(.58, .64, .64) * (soft * .45 + rim * .52) + vec3(.42) * strip, .07 + rim * .35 + soft * .08 + strip * .15); }` });
  }
  function tube(points, radius, material, closed, pieces = 240) { return new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)), closed), pieces, radius, 8, closed), material); }
  function lights(scene) {
    scene.add(new T.HemisphereLight(0xffffff, 0x4a4058, 1.9));
    const sun = new T.DirectionalLight(0xffffff, 2.2); sun.position.set(4, 7, 5); scene.add(sun);
    const rear = new T.DirectionalLight(0xbfd4ff, .8); rear.position.set(-5, 1, -4); scene.add(rear);
  }
  const look = (far, mid) => (camera, view) => {
    far = Math.max(1, 1.2 / camera.aspect) * 6.1 * (view.near || 1);
    camera.position.set(far * Math.sin(view.yaw) * Math.cos(view.pitch), mid + far * Math.sin(view.pitch), far * Math.cos(view.yaw) * Math.cos(view.pitch)); camera.lookAt(0, mid, 0);
  };
  const camera = () => new T.PerspectiveCamera(32, 1, .1, 60);

  const TOPVIEW = 1.5, over = look(6.1, 0);
  function makeGrow() {
    const scene = new T.Scene(); lights(scene);
    const cover = skin({}, { look: 1 }), at = front; scene.add(new T.Mesh(frontBody(), cover));
    const red = new T.MeshStandardMaterial({ color: 0xd8342a, emissive: 0x5a0d08 }); let rim = null, drawn = '';
    return { scene, camera: camera(), update() {
      const p = S.grow.p, shown = clamp(p / .2, 0, 1), a = clamp((p - .25) / .3, 0, 1), b = clamp((p - .58) / .26, 0, 1), ease = k => k * k * (3 - 2 * k);
      const edge = .87 - .37 * ease(a), lid = b > 0 ? .5 * (1 - ease(b)) : edge;
      cover.set.shown.value = shown >= 1 ? 2 : shown; cover.set.hole.value = lid; 
      const key = shown.toFixed(3) + lid.toFixed(3); if (key === drawn) return; drawn = key;
      if (rim) { scene.remove(rim); rim.traverse(o => o.geometry && o.geometry.dispose()); rim = null; }
      if (lid < .02) return;
      rim = new T.Group(); const arc = from => Array.from({ length: 121 }, (_, i) => { const t = from + Math.PI * shown * i / 120; return at(lid * Math.cos(t), lid * Math.sin(t)); });
      if (shown >= 1) rim.add(tube([...arc(0).slice(0, 120), ...arc(Math.PI).slice(0, 120)], .024, red, true, 420)); else if (shown > .02) rim.add(tube(arc(0), .024, red, false, 160), tube(arc(Math.PI), .024, red, false, 160));
      scene.add(rim);
    }, aim(camera, view) {   // once the lid closes, the camera climbs until it looks down on the dome, unless the reader has turned the model
      const k = view.held ? 0 : clamp((S.grow.p - .68) / .32, 0, 1), rise = k * k * (3 - 2 * k);
      over(camera, { yaw: view.yaw, pitch: view.pitch + (TOPVIEW - view.pitch) * rise, near: .85 });
    } };
  }
  function makeAnt() {
    const scene = new T.Scene(), around = look(6.1, 0), walls = []; lights(scene);
    for (const [side, order] of [[T.BackSide, 1], [T.FrontSide, 2]]) { const wall = new T.Mesh(body(), glass(side)); wall.renderOrder = order; scene.add(wall); walls.push(wall); }
    const seam = tube(crossing, .007, new T.MeshBasicMaterial({ color: 0xcdeef0, transparent: true, opacity: .55, depthWrite: false }), true, 600); seam.renderOrder = 3; scene.add(seam);   // where walls pass through each other
    const trails = [0xffd766, 0xc9a2ff].map(c => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .35 }));
    // the trail of two rounds, cut where the ant walks through the wall
    const paths = [[0, gate, 0], [gate, 1 + gate, 1], [1 + gate, 2, 0]].map(([from, to, tint]) => { const n = Math.round((to - from) * 200), m = tube(Array.from({ length: n + 1 }, (_, i) => { const { p, n: up } = stand(from + (to - from) * i / n * .99999); return p.map((v, k) => v + up[k] * .035); }), .028, trails[tint], false, n); scene.add(m); return { m, from, to, n }; });
    const ant = new T.Group(), m = new T.MeshStandardMaterial({ color: 0xff6a3c, emissive: 0x7a1e08, roughness: .5 });
    const limb = (points, r) => { ant.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p))), 16, r, 12), m)); const tip = new T.Mesh(new T.SphereGeometry(r, 14, 10), m); tip.position.set(...points[2]); ant.add(tip); };   // round ends, for the close view
    for (const [x, r, l] of [[-.13, .062, 1.35], [0, .042, 1.2], [.105, .05, 1]]) { const ball = new T.Mesh(new T.SphereGeometry(r, 40, 28), m); ball.scale.x = l; ball.position.set(x, .06, 0); ant.add(ball); }
    for (const side of [-1, 1]) { for (const x of [-.05, 0, .05]) limb([[x * .6, .06, 0], [x * 1.4, .085, side * .07], [x * 2, .008, side * .125]], .008); limb([[.13, .09, side * .015], [.175, .13, side * .04], [.21, .12, side * .06]], .006); }
    const eye = new T.MeshStandardMaterial({ color: 0x2a0f12, roughness: .2 }); for (const side of [-1, 1]) { const ball = new T.Mesh(new T.SphereGeometry(.011, 16, 12), eye); ball.position.set(.135, .078, side * .032); ant.add(ball); }
    ant.scale.setScalar(1.35); ant.matrixAutoUpdate = true; scene.add(ant);
    const V = a => new T.Vector3(...a), turned = new T.Matrix4();
    return { scene, camera: camera(), update() {
      const s = S.ant.s, { p, n, dir } = stand(Math.min(s, 1.99999)), flat = unit(sub(dir, n.map(v => v * (dir[0] * n[0] + dir[1] * n[1] + dir[2] * n[2]))));
      ant.position.set(...p); turned.makeBasis(V(flat), V(n), V(cross(flat, n))); ant.quaternion.setFromRotationMatrix(turned);
      for (const { m, from, to, n: count } of paths) m.geometry.setDrawRange(0, Math.round(clamp((s - from) / (to - from), 0, 1) * count) * 48);
    }, aim(camera, view) { around(camera, view); camera.position.add(V(middle())); }, reach(x, y, camera) {   // the point of the surface under the pointer (x and y from -1 to 1)
      const ray = new T.Raycaster(); ray.setFromCamera(new T.Vector2(x, y), camera); const hit = ray.intersectObjects(walls)[0]; return hit ? hit.point.toArray() : null;
    } };
  }
  function makeCut() {
    const scene = new T.Scene(); lights(scene);
    const plane = new T.Plane(new T.Vector3(0, -1, 0), 0), solid = new T.Mesh(frontBody(), skin({ clippingPlanes: [plane] }, { look: 1 })); scene.add(solid);
    const sheet = document.createElement('canvas'); sheet.width = sheet.height = 900; const g = sheet.getContext('2d'), picture = new T.CanvasTexture(sheet); picture.colorSpace = T.SRGBColorSpace; picture.anisotropy = 4;
    const SIDE = 3, cap = new T.Mesh(new T.PlaneGeometry(SIDE, SIDE), new T.MeshBasicMaterial({ map: picture, transparent: true, side: T.DoubleSide, toneMapped: false })); cap.rotation.x = -Math.PI / 2; scene.add(cap);
    const thin = new T.Mesh(frontBody(), skin({ transparent: true, opacity: .3, depthWrite: false }, { look: 1 })); scene.add(thin);
    const loops = new T.Group(); loops.add(tube(crossing.map(front.move), .03, new T.MeshStandardMaterial({ color: 0xd8342a, emissive: 0x5a0d08, roughness: .4 }), true, 600));
    const ball = new T.Mesh(new T.SphereGeometry(.085, 24, 16), new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0x666666 })); ball.position.set(...front.move(TRIPLE)); loops.add(ball);
    const ring = new T.Mesh(new T.SphereGeometry(.1, 24, 16), new T.MeshBasicMaterial({ color: 0x2c1d55, side: T.BackSide })); ring.position.copy(ball.position); loops.add(ring); scene.add(loops);   // with a dark outline
    let drawn = null;
    return { scene, camera: camera(), update() {
      const { mode, h } = S.cut, slice = mode === 'slice';
      solid.visible = cap.visible = slice; loops.visible = thin.visible = !slice; if (!slice || drawn === h) return; drawn = h;
      plane.constant = h; cap.position.y = h;
      const k = 900 / SIDE, draw = new Path2D();
      for (const loop of outlines(h)) { loop.forEach(([x, z], i) => draw[i ? 'lineTo' : 'moveTo'](450 + x * k, 450 + z * k)); draw.closePath(); }
      g.clearRect(0, 0, 900, 900); g.fillStyle = 'rgb(150 120 214 / .85)'; g.fill(draw, 'evenodd'); g.strokeStyle = '#2c1d55'; g.lineWidth = 9; g.lineJoin = 'round'; g.stroke(draw); picture.needsUpdate = true;
    }, aim(camera, view) { over(camera, { yaw: view.yaw, pitch: view.pitch, near: .85 }); } };
  }
  // the point the ant picture is turned around: the middle of the surface, and closer up the ant or a chosen spot
  function middle() { const a = S.ant, k = clamp((a.zoom - 1) / .8, 0, 1); return (a.follow ? stand(Math.min(a.s, 1.99999)).p : a.spot).map(v => v * k); }
  function zoomAnt(want, x, y) {   // with x and y: that spot stays under the pointer
    const a = S.ant; want = clamp(want, 1, CLOSE);
    if (x === undefined || !views.ant) { a.want = want; if (calm.matches) a.zoom = want; }
    else {
      const spot = views.ant.reach(x, y, views.ant.camera), from = middle();
      if (spot || !a.follow) { const k = clamp((want - 1) / .8, .001, 1), to = spot ? spot.map((v, i) => v + (from[i] - v) * a.zoom / want) : from; a.spot = to.map(v => clamp(v / k, -1.6, 1.6)); a.follow = false; }
      a.zoom = a.want = want;
    }
    labels(); show('ant');
  }
  function show(name) {
    const canvas = $(`by-${name}-canvas`), w = canvas.clientWidth, h = canvas.clientHeight, made = views[name];
    if (!made || !w || !h) return;
    const dense = Math.min(2, devicePixelRatio || 1), wide = Math.round(w * dense), high = Math.round(h * dense);
    if (canvas.width !== wide || canvas.height !== high) { canvas.width = wide; canvas.height = high; }
    renderer.setSize(wide, high, false);
    made.camera.aspect = w / h; made.camera.zoom = S[name].zoom || 1; made.camera.updateProjectionMatrix(); made.update(); made.aim(made.camera, S[name]);
    renderer.render(made.scene, made.camera);
    const g = canvas.getContext('2d'); g.clearRect(0, 0, wide, high); g.drawImage(renderer.domElement, 0, 0);
  }
  let loading = false;
  async function load() {
    if (loading) return; loading = true;
    try {
      T = await import('../mobius-strip/three.module.js');
      renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power', preserveDrawingBuffer: true });
      renderer.setPixelRatio(1); renderer.setClearColor(0, 0); renderer.outputColorSpace = T.SRGBColorSpace; renderer.localClippingEnabled = true;
      views.grow = makeGrow(); views.ant = makeAnt(); views.cut = makeCut(); redraw(); S.ready = true;
    } catch (error) { console.warn('Boy surface view:', error); for (const id of ['by-grow-miss', 'by-ant-miss', 'by-cut-miss']) { $(id).hidden = false; put(id, FAR); } }
  }
  function redraw() { labels(); show('grow'); show('ant'); show('cut'); }

  // ---------- Controls ----------
  function drag(name, low, high) {
    const canvas = $(`by-${name}-canvas`), view = S[name], hands = new Map(); let from = null;
    const spin = (dx, dy) => { if (name === 'grow' && !view.held) { if (view.p > .68) { const k = clamp((view.p - .68) / .32, 0, 1); view.pitch += (1.5 - view.pitch) * k * k * (3 - 2 * k); } view.held = true; } view.yaw -= dx; view.pitch = clamp(view.pitch + dy, low, high); show(name); };
    canvas.addEventListener('pointerdown', e => { hands.set(e.pointerId, [e.clientX, e.clientY]); from = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', e => {
      if (name === 'ant' && hands.size === 2 && hands.has(e.pointerId)) {   // two fingers: zoom at the point between them
        const gap = () => { const [p, q] = [...hands.values()]; return Math.hypot(p[0] - q[0], p[1] - q[1]) || 1; }, old = gap(); hands.set(e.pointerId, [e.clientX, e.clientY]);
        const [p, q] = [...hands.values()], b = canvas.getBoundingClientRect(); zoomAnt(view.zoom * gap() / old, ((p[0] + q[0]) / 2 - b.left) / b.width * 2 - 1, 1 - ((p[1] + q[1]) / 2 - b.top) / b.height * 2); from = null; return;
      }
      if (!from) return; hands.set(e.pointerId, [e.clientX, e.clientY]); const slow = 1 / Math.sqrt(view.zoom || 1); spin((e.clientX - from[0]) * .008 * slow, (e.clientY - from[1]) * .006 * slow); from = [e.clientX, e.clientY]; });
    for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, e => { hands.delete(e.pointerId); from = null; });
    canvas.addEventListener('keydown', e => { const step = { ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, .1], ArrowDown: [0, -.1] }[e.key]; if (step) { e.preventDefault(); spin(...step); } });
  }
  function controls() {
    const { grow: g, ant: a, cut: c } = S;
    $('by-grow-play').onclick = () => { g.run = !g.run; g.wait = 0; if (g.run && g.p >= 1) g.p = 0; redraw(); };
    $('by-ant-play').onclick = () => { a.run = !a.run; if (a.run && a.s >= 2) a.s = 0; redraw(); };
    $('by-ant-in').onclick = () => zoomAnt(a.want * 1.5); $('by-ant-out').onclick = () => zoomAnt(a.want / 1.5 < 1.1 ? 1 : a.want / 1.5);
    $('by-ant-follow').onclick = () => { if (a.follow) a.spot = middle(); a.follow = !a.follow; if (a.follow && a.want < 1.1) a.want = 2.25; if (calm.matches) a.zoom = a.want; labels(); show('ant'); };
    $('by-ant-canvas').addEventListener('wheel', e => {   // once the picture has been clicked; otherwise the page scrolls
      if (document.activeElement !== e.currentTarget && !e.ctrlKey || e.deltaY > 0 && a.zoom <= 1) return; e.preventDefault(); const b = e.currentTarget.getBoundingClientRect();
      zoomAnt(a.zoom * Math.exp(-clamp(e.deltaY * (e.deltaMode ? 16 : 1), -120, 120) * .0022), (e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2);
    }, { passive: false });
    $('by-cut-play').onclick = () => { c.run = !c.run; if (c.run) c.t = Math.acos(clamp((c.h - (TOP + LOW) / 2) / ((TOP - LOW) / 2), -1, 1)); redraw(); };
    $('by-grow-range').oninput = e => { g.run = false; g.p = e.target.value / 100; labels(); show('grow'); };
    $('by-ant-range').oninput = e => { a.run = false; a.s = e.target.value / 100; labels(); show('ant'); };
    $('by-cut-range').oninput = e => { c.run = false; c.h = e.target.value / 100; labels(); show('cut'); };
    for (const key of ['slice', 'line']) $('by-cut-' + key).onclick = () => { c.mode = key; labels(); show('cut'); };
    drag('grow', -1.5, 1.5); drag('ant', -1.4, 1.4); drag('cut', -1.4, 1.5);
    for (const name of ['grow', 'ant', 'cut']) { const canvas = $(`by-${name}-canvas`); new IntersectionObserver(([e]) => { S[name].seen = e.isIntersecting; }).observe(canvas); new ResizeObserver(() => show(name)).observe(canvas); }
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); load(); } }, { rootMargin: '900px' }); near.observe($('boy'));
  }
  let last = 0;
  function tick(now) {
    const dt = Math.min(60, now - last); last = now;
    const { grow: g, ant: a, cut: c } = S;
    if (T && !document.hidden) {
      if (g.run && g.seen) { if (g.p < 1) g.p = Math.min(1, g.p + dt / 15000); else { g.wait += dt; if (g.wait > 3000) g.yaw += dt * .0005; if (g.wait > 12000) { g.wait = 0; g.p = 0; g.yaw = START; } } labels(); show('grow'); }
      if (a.zoom !== a.want) { a.zoom += (a.want - a.zoom) * Math.min(1, dt / 140); if (Math.abs(a.want - a.zoom) < .004) a.zoom = a.want; if (!a.run) show('ant'); }
      if (a.run && a.seen) { a.s += dt / 14000; if (a.s >= 2) a.s -= 2; labels(); show('ant'); }
      if (c.run && c.seen) { if (c.mode === 'slice') { c.t += dt / 3200; c.h = Math.round(((TOP + LOW) / 2 + (TOP - LOW) / 2 * Math.cos(c.t)) * 250) / 250; } else c.yaw += dt * .0005; labels(); show('cut'); }
    }
    requestAnimationFrame(tick);
  }

  // ---------- Quiz ----------
  const ask = (q, right, a, b, c, explain) => ({ q, options: [right, a, b, c], answer: 0, explain });
  const QUIZ = [
    ask(pair('Which two pieces make Boy’s surface?', '博伊曲面由哪两块拼成？'),
      pair('A strip with three half twists and a round lid', '一条扭了三个半圈的纸带，和一个圆盖子'), pair('Two balls', '两个球'), pair('Two crossed circles', '两个交叉的圆'), pair('A horn and a lid', '一只号角和一个盖子'),
      pair('The strip has a single edge, and that edge closes into one loop. A round lid also has one edge, so the two can be joined.', '纸带只有一条边，这条边首尾相接，围成一个圈。圆盖子的边也是一个圈，所以两者能接起来。')),
    ask(pair('How many edges does Boy’s surface have?', '博伊曲面有几条边？'),
      pair('None', '一条也没有'), pair('One', '一条'), pair('Two', '两条'), pair('Three', '三条'),
      pair('The lid used up the only edge of the strip. Nothing is left open.', '盖子把纸带唯一的那条边补上了，没有地方再敞开着。')),
    ask(pair('The ant starts on top of the dome, outside. Where is it after one round?', '蚂蚁从圆顶外面出发。走完一圈，它在哪里？'),
      pair('At the same spot, but inside the closed room', '同一个地方，不过在封闭的房间里'), pair('At the same spot, still outside', '同一个地方，还在外面'), pair('At the bottom of a foot', '在一只脚的底部'), pair('On an edge', '在一条边上'),
      pair('The surface has only one side. After one round the ant stands on the other face of the same wall, and that face looks into the room.', '这个曲面只有一个面。走完一圈，它站在同一面墙的另一侧，那一侧朝着房间里面。')),
    ask(pair('How many walls pass through the white ball, where all three loops meet?', '三个圈都经过白色小球。那里有几面墙穿过同一个点？'),
      pair('Three', '三面'), pair('One', '一面'), pair('Two', '两面'), pair('Six', '六面'),
      pair('Think of a corner of your room: the floor and two walls meet there. At this point all three would continue on the other side.', '想想房间的墙角：地面和两面墙在那里相遇。在这个点上，三面都会继续往前穿过去。')),
    ask(pair('Why must a closed surface with only one side pass through itself?', '一个封闭的曲面如果只有一个面，为什么一定会穿过自己？'),
      pair('Without a crossing, one side would face in and the other out', '如果不穿过自己，它就会一面朝里，一面朝外'), pair('Because it is made of paper', '因为它是纸做的'), pair('Because it is too heavy', '因为它太重了'), pair('Because it has three feet', '因为它有三只脚'),
      pair('A closed surface that never meets itself, like a balloon, separates inside from outside. That gives it two sides.', '不和自己相交的封闭曲面，就像气球，会把里面和外面隔开。这样它就有两个面。'))
  ];
  function register() {
    const plain = html => { const box = document.createElement('template'); box.innerHTML = html; return box.content.textContent; };
    const fixed = [...document.querySelectorAll('.by-part :is(.gh-hero, .by-main) :is([data-zh], [data-zh-html])')].map(el => ({
      en: el.dataset.enHtml ? plain(el.dataset.enHtml) : el.dataset.en || el.textContent, zh: el.dataset.zhHtml ? plain(el.dataset.zhHtml) : el.dataset.zh }));
    const list = texts => texts.flatMap(({ en, zh }) => [[en.trim(), 'en'], [zh.trim(), 'zh']]);
    Lab.readAll(() => list([...fixed, ...readings]));
    if (Lab.collectAll) Lab.registerPool(list(QUIZ.map(({ options }) => ({ en: Lab.UI.wrong.en + options[0].en, zh: Lab.UI.wrong.zh + options[0].zh }))));
  }
  Lab.ready(() => {
    register(); controls();
    Lab.quiz($('by-quiz'), QUIZ, { count: QUIZ.length });
    Lab.onLang(redraw);
    requestAnimationFrame(tick);
  });
})();
