(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const $$ = selector => Array.from(document.querySelectorAll(selector));
  const pair = (en, zh) => ({ en, zh });
  const words = {
    pause: pair('Pause walk', '暂停步行'),
    play: pair('Play walk', '播放步行'),
    addHint: pair('Move a marker sideways to make room for a new point.', '横向挪动路线点，就能腾出位置添加新点。'),
    maxPoints: pair('The plaza can hold up to four waypoints.', '广场路线最多可设四个路线点。'),
    lastPoint: pair('Select a numbered waypoint to edit the path.', '选中带编号的路线点，就能修改路线。'),
    left: pair('Move waypoint left', '路线点左移'),
    up: pair('Move waypoint up', '路线点上移'),
    down: pair('Move waypoint down', '路线点下移'),
    right: pair('Move waypoint right', '路线点右移'),
    move: pair('Move selected waypoint', '移动选中的路线点'),
    routeChoice: pair('Choose a proposed route', '选择推荐路线'),
    a: pair('A · Plaza walk', 'A · 广场路线'),
    b: pair('B · Garden walk', 'B · 花园路线'),
    end: pair('Bus stop · final segment', '公交站 · 最后一段'),
    pin: pair('＋ Pin note', '＋ 选用记录'),
    pinned: pair('✓ Pinned', '✓ 已选'),
    empty: pair('Choose a field note above.', '从上方选一条记录。'),
    progress: pair('Pin two notes and add your explanation.', '选两条记录，再写下你的理由。'),
    complete: pair('★ Design draft ready', '★ 方案草稿已完成'),
    within: pair('Within the cap', '未超预算'),
    over: pair('Over the cap', '超出预算'),
    equalFits: pair('Both fit the cap at the crossing.', '交点处，两条路线都未超预算。'),
    equalOver: pair('Both exceed the cap at the crossing.', '交点处，两条路线都超出预算。'),
    offGraph: pair('Beyond the 12-month graph.', '超出图上的 12 个月范围。'),
    cheaperA: pair('At the selected month, A costs less.', '在所选月份，A 线费用较低。'),
    cheaperB: pair('At the selected month, B costs less.', '在所选月份，B 线费用较低。'),
    tie: pair('At the selected month, both cost the same.', '在所选月份，两条路线费用相同。'),
    triangle: pair('The gold triangle measures the segment leading to the selected point.', '金色三角形用来测量通向所选点的那一段。'),
    horizontal: pair('This segment runs straight across. The vertical change is zero.', '这段路线是水平的，纵向变化为零。')
  };
  const waypointNames = [1, 2, 3, 4].map(n => pair('Waypoint ' + n, '路线点 ' + n));
  const observations = [
    { route: 0, icon: 'steps', title: pair('A · Plaza gate', 'A · 广场入口'),
      text: pair('2 steps at the plaza entrance.', '广场入口有 2 级台阶。') },
    { route: 0, icon: 'clock', title: pair('A · Plaza crossing', 'A · 广场路口'),
      text: pair('Three waits at the crossing: 18, 22 and 20 seconds.', '在过街处等了三次信号灯：18 秒、22 秒、20 秒。') },
    { route: 1, icon: 'ramp', title: pair('B · Garden entrance', 'B · 花园入口'),
      text: pair('No steps at the garden entrance.', '花园入口没有台阶。') },
    { route: 1, icon: 'bench', title: pair('B · Rest spots', 'B · 休息处'),
      text: pair('3 benches along the garden entrance path.', '通往花园入口的小路上有 3 张长椅。') }
  ];
  const en = () => Lab.lang !== 'zh';
  const L = p => Lab.L(p);
  const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
  const n = value => number.format(Math.abs(value) < 1e-9 ? 0 : value);
  const rounded = value => Math.abs(Number(value.toFixed(2)) - value) > 1e-9;
  const approx = value => (rounded(value) ? '≈ ' : '') + n(value);
  const spokenNumber = value => (rounded(value) ? (en() ? 'about ' : '约 ') : '') + n(value);
  const meters = value => approx(value) + (en() ? ' m' : ' 米');
  const credits = value => approx(value) + (en() ? (value === 1 ? ' credit' : ' credits') : ' 个单位');
  const months = value => approx(value) + (en() ? (value === 1 ? ' month' : ' months') : ' 个月');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const theme = matchMedia('(prefers-color-scheme: dark)');
  const start = [1, 5];
  const stop = [13, 5];
  const starters = () => [[5, 2], [9, 2]];
  const garden = [[4, 9], [10, 9]];
  const gardenDetour = [[4, 9], [6, 9], [6, 11], [9, 11], [9, 9], [10, 9]];
  const map = $('#route-map');
  const designMap = $('#design-map');
  const graph = $('#budget-graph');
  const mapStage = $('#map-stage');
  const waypointLayer = $('#waypoint-layer');
  const waypointSelect = $('#waypoint-select');
  const walkProgress = $('#walk-progress');
  const sliders = ['setup-b', 'cap', 'month'].map(id => $('#' + id));
  const directionButtons = $$('[data-move]');
  const directions = [words.left, words.up, words.down, words.right];
  const state = {
    points: starters(), index: 0, detour: false, running: !motion.matches,
    proposal: 1, pinned: []
  };
  let model;
  let palette;
  let mapView;
  let scene;
  let visible = false;
  let frame = 0;
  let lastTime = 0;
  let clock = 1.35;
  let drag = null;

  function path(points) {
    const nodes = [start, ...points, stop];
    const segments = nodes.slice(1).map((to, i) => {
      const from = nodes[i];
      const dx = Math.abs(to[0] - from[0]) * 10;
      const dy = Math.abs(to[1] - from[1]) * 10;
      return { from, to, dx, dy, length: Math.hypot(dx, dy) };
    });
    return { nodes, segments, length: segments.reduce((total, s) => total + s.length, 0) };
  }

  function calculate() {
    const paths = [path(state.points), path(state.detour ? gardenDetour : garden)];
    const [setupB, cap, month] = sliders.map(input => Number(input.value));
    const setup = [20, setupB];
    const rates = [paths[0].length / 10, paths[1].length / 20];
    const totals = setup.map((fee, i) => fee + rates[i] * month);
    const crossingX = (setupB - setup[0]) / (rates[0] - rates[1]);
    const crossingY = setup[0] + rates[0] * crossingX;
    return { paths, setup, rates, totals, cap, month, crossingX, crossingY };
  }

  function box(canvas) {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return null;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(width * ratio);
    const h = Math.round(height * ratio);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(w / width, 0, 0, h / height, 0, 0);
    ctx.clearRect(0, 0, width, height);
    return { ctx, width, height };
  }

  function sheet(box) {
    const scale = Math.min(box.width / 16, box.height / 12.25);
    const left = (box.width - 14.8 * scale) / 2;
    const top = (box.height - 11 * scale) / 2;
    return { ...box, scale, left, top, project: ([x, y]) => [left + x * scale, top + y * scale] };
  }

  function stroke(ctx, coords, color, width, dash = []) {
    ctx.beginPath();
    coords.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function dot(ctx, x, y, r, color, outline = '') {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    if (outline) {
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  function roundRect(ctx, x, y, width, height, radius, color) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function getPalette() {
    const root = document.documentElement;
    const css = getComputedStyle(root);
    const dark = root.dataset.theme ? root.dataset.theme === 'dark' : theme.matches;
    const read = name => css.getPropertyValue('--route-' + name).trim();
    return {
      dark, a: read('a'), b: read('b'), paper: read('paper'), ink: read('ink'),
      muted: read('muted'), grid: read('border'), gold: read('gold'),
      grass: dark ? '#233d36' : '#dce7ce',
      lawn: dark ? '#2e5040' : '#c6dcb4',
      plaza: dark ? '#4a4234' : '#efe1bf',
      mapGrid: dark ? '#83938233' : '#667d552c',
      asphalt: dark ? '#3b5050' : '#a7b6ac',
      curb: dark ? '#718279' : '#f7f5e4',
      water: dark ? '#173840' : '#8fc6be',
      wave: dark ? '#7ab6b06b' : '#f1f8dfb0',
      tree: dark ? ['#496652', '#69896a', '#394e42'] : ['#719a67', '#93b77c', '#588257'],
      roof: dark ? '#886354' : '#bc8d72'
    };
  }

  const grove = [
    [-.15, 1.1, .33], [.8, .18, .37], [1.54, 1.3, .29], [2.23, .08, .32],
    [11.6, .2, .37], [12.3, .75, .32], [13.2, .25, .38], [13.45, 1.2, .29],
    [.6, 7.41, .45], [1.33, 8.1, .36], [2.06, 7.56, .33], [2.22, 9.1, .43],
    [3.03, 10.42, .37], [3.88, 10.78, .34], [4.24, 9.84, .28], [4.88, 10.23, .44],
    [10.58, 10.2, .43], [11.35, 10.64, .44], [11.75, 9.63, .32], [12.43, 9.15, .48],
    [13.36, 8.29, .43], [12.95, 9.94, .36], [4.33, 7.28, .34], [9.92, 6.65, .35]
  ];

  function terrain(view) {
    const { ctx, width, height, scale: s, project: p } = view;
    const c = palette;
    ctx.fillStyle = c.grass;
    ctx.fillRect(0, 0, width, height);
    const tile = document.createElement('canvas');
    tile.width = tile.height = 24;
    const texture = tile.getContext('2d');
    [[3, 5], [16, 12], [7, 20]].forEach(([x, y]) => dot(texture, x, y, .65, c.mapGrid));
    ctx.fillStyle = ctx.createPattern(tile, 'repeat');
    ctx.fillRect(0, 0, width, height);
    const rect = (x, y, w, h, r, color) => roundRect(ctx, ...p([x, y]), w * s, h * s, r * s, color);
    const line = (points, color, w, dash) => stroke(ctx, points.map(p), color, w, dash);

    rect(1.7, .2, 10.6, 4.03, .65, c.plaza);
    rect(2.2, 7.55, 9.7, 4.03, .68, c.lawn);
    for (let x = 0; x <= 14; x++) line([[x, 0], [x, 11]], c.mapGrid, 1);
    for (let y = 0; y <= 11; y++) line([[0, y], [14, y]], c.mapGrid, 1);
    const roadLeft = p([13.82, 0])[0];
    ctx.fillStyle = c.curb;
    ctx.fillRect(roadLeft - 3, 0, width - roadLeft + 3, height);
    ctx.fillStyle = c.asphalt;
    ctx.fillRect(roadLeft + 1, 0, width - roadLeft - 1, height);
    stroke(ctx, [[p([15.15, 0])[0], 0], [p([15.15, 0])[0], height]], c.curb, 1.8, [7, 9]);
    rect(11.89, 4.28, 2, 1.42, .33, c.curb);
    rect(12.46, 4.53, 1.14, .75, .12, c.b);
    rect(.24, 4.33, .99, 1.36, .22, c.curb);

    const [lakeX, lakeY] = p([7, 6]);
    ctx.beginPath();
    ctx.ellipse(lakeX + 2, lakeY + 3, 1.7 * s, 1.49 * s, -.2, 0, 2 * Math.PI);
    ctx.fillStyle = c.lawn;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(lakeX, lakeY, 1.59 * s, 1.34 * s, -.2, 0, 2 * Math.PI);
    ctx.fillStyle = c.water;
    ctx.fill();
    line([[5.95, 5.66], [6.39, 5.58], [6.67, 5.62]], c.wave, 1.35);
    line([[7.46, 6.67], [7.8, 6.59], [8.04, 6.63]], c.wave, 1.35);
    line([[6.02, 6.61], [6.3, 6.68]], c.wave, 1.35);
    line([[7.55, 5.31], [7.97, 5.38]], c.wave, 1.35);

    for (const [x, y, radius] of grove) {
      const [cx, cy] = p([x, y]);
      dot(ctx, cx + .09 * s, cy + .14 * s, radius * s, c.tree[2]);
      dot(ctx, cx, cy, radius * s, c.tree[0]);
      dot(ctx, cx - .1 * s, cy - .075 * s, radius * s * .56, c.tree[1]);
    }
    for (const [x, y, w, h] of [[-.61, 2.08, 1.37, 1.17], [.93, 2.07, .77, 1.08], [-.53, 8.5, .71, 1.64]]) {
      rect(x + .09, y + .12, w, h, .11, c.tree[2]);
      rect(x, y, w, h, .11, c.roof);
      line([[x + .09, y + .32], [x + w - .12, y + .32]], c.curb, 1);
    }
    for (const x of [4.5, 6.85, 9.4]) {
      rect(x, 8.33, .52, .19, .06, c.roof);
    }
  }

  function drawTrails(view, mini = false) {
    const { ctx, project: p, scale: s } = view;
    const c = palette;
    if (!mini) {
      const { from, to, dy } = model.paths[0].segments[state.index];
      const elbow = [to[0], from[1]];
      stroke(ctx, [from, to].map(p), c.dark ? '#f9cf7c56' : '#a875254a', 17);
      if (dy) {
        const triangle = [from, elbow, to].map(p);
        ctx.beginPath();
        triangle.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
        ctx.closePath();
        ctx.fillStyle = c.dark ? '#f9cf7c26' : '#bd7b192b';
        ctx.fill();
        stroke(ctx, triangle, c.gold, 2, [4, 4]);
        const corner = Math.min(10, .25 * s);
        const [ex, ey] = p(elbow);
        const sign = Math.sign(to[1] - from[1]);
        stroke(ctx, [[ex - corner, ey], [ex - corner, ey + corner * sign], [ex, ey + corner * sign]], c.gold, 1.3);
      }
    }
    const onTop = mini ? state.proposal : 0;
    [1 - onTop, onTop].forEach(i => {
      const selected = !mini || state.proposal === i;
      const route = model.paths[i].nodes.map(p);
      ctx.globalAlpha = selected ? 1 : .48;
      stroke(ctx, route, c.paper, selected ? 10 : 5);
      stroke(ctx, route, i ? c.b : c.a, selected ? 5 : 2.5, i ? [8, 8] : []);
      ctx.globalAlpha = 1;
    });
    if (state.detour) {
      const [x, y] = p([7.5, 9]);
      stroke(ctx, [[x - 5, y - 5], [x + 5, y + 5]], c.a, 2.5);
      stroke(ctx, [[x + 5, y - 5], [x - 5, y + 5]], c.a, 2.5);
    }
    dot(ctx, ...p(start), 7, c.paper, c.ink);
    dot(ctx, ...p(stop), 7, c.ink, c.paper);
  }

  const background = document.createElement('canvas');
  function rebuildScene(refreshTerrain = false) {
    if (!mapView) return;
    if (refreshTerrain || !scene) {
      background.width = map.width;
      background.height = map.height;
      const ctx = background.getContext('2d');
      ctx.setTransform(map.width / mapView.width, 0, 0, map.height / mapView.height, 0, 0);
      terrain({ ...mapView, ctx });
    }
    scene = scene || document.createElement('canvas');
    if (scene.width !== map.width || scene.height !== map.height) {
      scene.width = map.width;
      scene.height = map.height;
    }
    const ctx = scene.getContext('2d');
    ctx.resetTransform();
    ctx.drawImage(background, 0, 0);
    ctx.setTransform(map.width / mapView.width, 0, 0, map.height / mapView.height, 0, 0);
    drawTrails({ ...mapView, ctx });
    paintMap();
  }

  function location(route, progress) {
    let remaining = Math.min(route.length, Math.max(0, progress));
    for (const segment of route.segments) {
      if (remaining <= segment.length) {
        const t = remaining / segment.length;
        return segment.from.map((v, i) => v + (segment.to[i] - v) * t);
      }
      remaining -= segment.length;
    }
    return stop;
  }

  function walker(ctx, x, y, color, phase) {
    ctx.save();
    ctx.translate(x, y);
    stroke(ctx, [[-2, 2], [-4 + phase, 8], [-5 + phase, 10]], '#fbf5dc', 2.5);
    stroke(ctx, [[2, 2], [4 - phase, 8], [5 - phase, 10]], '#fbf5dc', 2.5);
    roundRect(ctx, -5, -8, 10, 14, 4, '#fbf5dc');
    roundRect(ctx, -4, -7, 8, 12, 3, color);
    dot(ctx, 0, -9, 4.5, '#f8d9a5', '#442e2a');
    ctx.restore();
  }

  const walkSpeed = 28;
  const lastArrival = () => Math.max(model.paths[0].length, model.paths[1].length) / walkSpeed;
  const walkDuration = () => lastArrival() + 2;
  const ease = value => {
    const t = Math.min(1, Math.max(0, value));
    return t * t * (3 - 2 * t);
  };

  function paintMap() {
    if (!mapView || !scene) return;
    const { ctx, width, height, project: p } = mapView;
    ctx.drawImage(scene, 0, 0, width, height);
    const ready = lastArrival();
    const busY = 5 + 6.3 * (1 - ease(clock / (ready - .3))) - 12 * ease((clock - ready - .7) / 1.3);
    const [bx, by] = p([14.47, busY]);
    for (const x of [bx - 9, bx + 7]) {
      roundRect(ctx, x - 1, by - 12, 4, 7, 1, '#233d39');
      roundRect(ctx, x - 1, by + 6, 4, 7, 1, '#233d39');
    }
    roundRect(ctx, bx - 9, by - 19, 18, 38, 4, '#233d39');
    roundRect(ctx, bx - 8, by - 18, 16, 34, 3, '#f2c27d');
    roundRect(ctx, bx - 6, by - 15, 12, 7, 2, '#254b50');
    roundRect(ctx, bx - 5, by - 4, 10, 14, 2, '#fff5d4');
    const doorsOpen = clock >= ready - .3 && clock < ready + .7;
    if (doorsOpen) {
      roundRect(ctx, bx - 8, by - 4, 5, 8, 1, '#233d39');
      const [x, y] = p(stop);
      stroke(ctx, [[x, y], [bx - 8, y]], palette.gold, 2, [3, 4]);
    }
    const shades = ['#983b24', '#076960'];
    model.paths.forEach((route, i) => {
      const progress = clock * walkSpeed;
      const sinceArrival = (progress - route.length) / walkSpeed;
      const [x, y] = p(location(route, progress));
      if (sinceArrival >= 0) {
        if (sinceArrival < .55) {
          ctx.globalAlpha = 1 - sinceArrival / .55;
          ctx.beginPath();
          ctx.arc(x, y, 7 + sinceArrival * 22, 0, Math.PI * 2);
          ctx.strokeStyle = palette.gold;
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
        const boarding = ease((clock - ready - .05) / .6);
        if (boarding < 1) {
          const waitY = y + (i ? 6 : -6);
          walker(ctx, x + (i ? 4 : -4) + (bx - x) * boarding,
            waitY + (by - waitY) * boarding, shades[i], Math.sin(boarding * 16) * 2);
        }
        return;
      }
      walker(ctx, x, y, shades[i], motion.matches && !state.running ? 0 : Math.sin(clock * 18) * 2);
    });
    const percent = String(Math.round(100 * clock / walkDuration()));
    const spokenPercent = en() ? percent + '%' : '百分之 ' + percent;
    if (walkProgress.getAttribute('aria-valuetext') !== spokenPercent) {
      walkProgress.value = percent;
      $('#walk-value').textContent = percent + '%';
      walkProgress.setAttribute('aria-valuetext', spokenPercent);
    }
  }

  function position(element, xy) {
    const [x, y] = mapView.project(xy);
    element.style.left = x + 'px';
    element.style.top = y + 'px';
  }

  function positionMapLabels() {
    if (!mapView) return;
    position($('#map-gate'), [.8, 4.12]);
    position($('#map-stop'), [13.05, 3.88]);
    position($('#map-pond'), [7, 6]);
    [...waypointLayer.children].forEach((button, i) => position(button, state.points[i]));
  }

  function refreshMapSize() {
    const area = box(map);
    if (!area) return;
    mapView = sheet(area);
    positionMapLabels();
    rebuildScene(true);
  }

  const designTerrain = document.createElement('canvas');
  function paintDesign(refreshTerrain = false) {
    const area = box(designMap);
    if (!area) return;
    const view = sheet(area);
    if (refreshTerrain || designTerrain.width !== designMap.width || designTerrain.height !== designMap.height) {
      designTerrain.width = designMap.width;
      designTerrain.height = designMap.height;
      const ctx = designTerrain.getContext('2d');
      ctx.setTransform(designMap.width / view.width, 0, 0, designMap.height / view.height, 0, 0);
      terrain({ ...view, ctx });
    }
    view.ctx.drawImage(designTerrain, 0, 0, view.width, view.height);
    drawTrails(view, true);
  }

  function animate(now) {
    frame = 0;
    if (!visible || !state.running || document.hidden) {
      lastTime = 0;
      return;
    }
    if (lastTime) clock = (clock + Math.min((now - lastTime) / 1000, .05)) % walkDuration();
    lastTime = now;
    paintMap();
    frame = requestAnimationFrame(animate);
  }

  function syncMotion() {
    $('#motion-label').textContent = L(state.running ? words.pause : words.play);
    $('#motion-icon').textContent = state.running ? 'Ⅱ' : '▷';
    if (state.running && visible && !document.hidden && !frame) frame = requestAnimationFrame(animate);
    if ((!state.running || !visible || document.hidden) && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
    }
  }

  function drawGraph() {
    const area = box(graph);
    if (!area) return;
    const { ctx, width, height } = area;
    const { setup, rates, totals, cap, month, crossingX, crossingY } = model;
    const c = palette;
    const left = 39;
    const right = width - 18;
    const top = 12;
    const bottom = height - 28;
    const max = Math.ceil(Math.max(...setup.map((fee, i) => fee + 12 * rates[i]), cap) / 50) * 50;
    const x = time => left + (right - left) * time / 12;
    const y = value => bottom - (bottom - top) * value / max;
    ctx.fillStyle = c.dark ? '#78dfc710' : '#2c80690e';
    ctx.fillRect(left, y(cap), right - left, bottom - y(cap));
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    for (let value = 0; value <= max; value += 50) {
      stroke(ctx, [[left, y(value)], [right, y(value)]], c.grid, 1);
      ctx.fillStyle = c.muted;
      ctx.textAlign = 'right';
      ctx.fillText(value, left - 7, y(value));
    }
    for (let t = 0; t <= 12; t += 2) {
      stroke(ctx, [[x(t), top], [x(t), bottom]], c.grid, 1);
      ctx.fillStyle = c.muted;
      ctx.textAlign = 'center';
      ctx.fillText(t, x(t), bottom + 16);
    }
    stroke(ctx, [[left, top], [left, bottom], [right, bottom]], c.muted, 1.4);
    stroke(ctx, [[left, y(cap)], [right, y(cap)]], c.muted, 1.8, [1.5, 4]);
    const pairColors = [c.a, c.b];
    setup.forEach((fee, i) => stroke(ctx, [[left, y(fee)], [right, y(fee + 12 * rates[i])]], pairColors[i], 3.3, i ? [7, 5] : []));
    stroke(ctx, [[x(month), top], [x(month), bottom]], c.muted, 1.5, [6, 4]);
    totals.forEach((total, i) => dot(ctx, x(month), y(total), 4.5, pairColors[i], c.paper));
    if (crossingX <= 12) {
      const cx = x(crossingX);
      const cy = y(crossingY);
      stroke(ctx, [[cx, cy - 7], [cx + 7, cy], [cx, cy + 7], [cx - 7, cy], [cx, cy - 7]], c.paper, 6);
      stroke(ctx, [[cx, cy - 7], [cx + 7, cy], [cx, cy + 7], [cx - 7, cy], [cx, cy - 7]], c.gold, 2.5);
    }
  }

  function drawIcon(canvas, icon) {
    const area = box(canvas);
    if (!area) return;
    const { ctx } = area;
    const c = palette;
    roundRect(ctx, 1, 1, 60, 37, 12, c.dark ? '#36534b' : '#e6ebd4');
    const accent = icon === 'steps' || icon === 'clock' ? c.a : c.b;
    if (icon === 'steps') {
      stroke(ctx, [[10, 30], [22, 30], [22, 22], [32, 22], [32, 14], [48, 14]], accent, 3.5);
    } else if (icon === 'clock') {
      dot(ctx, 31, 20, 13, c.paper, accent);
      stroke(ctx, [[31, 11], [31, 20], [37, 22]], accent, 2.5);
    } else if (icon === 'ramp') {
      stroke(ctx, [[9, 29], [20, 29], [43, 15], [52, 15]], accent, 3.5);
      stroke(ctx, [[17, 22], [40, 8], [49, 8]], accent, 1.5);
    } else {
      stroke(ctx, [[12, 22], [48, 22]], accent, 4);
      stroke(ctx, [[16, 18], [44, 18]], accent, 3);
      stroke(ctx, [[16, 22], [16, 31]], accent, 2.5);
      stroke(ctx, [[44, 22], [44, 31]], accent, 2.5);
    }
  }

  function insertion() {
    const point = state.points[state.index];
    if (!point || state.points.length === 4) return null;
    const next = state.points[state.index + 1] || stop;
    const upper = Math.min(11, next[0] - 2);
    const lower = point[0] + 2;
    if (lower > upper) return null;
    return [Math.round((lower + upper) / 2), point[1]];
  }

  function moveTo(i, x, y) {
    const point = state.points[i];
    if (!point) return;
    const lower = (state.points[i - 1] || start)[0] + 2;
    const upper = (state.points[i + 1] || stop)[0] - 2;
    const newPoint = [Math.min(upper, Math.max(lower, Math.round(x))), Math.min(3, Math.max(0, Math.round(y)))];
    if (newPoint[0] === point[0] && newPoint[1] === point[1]) return;
    state.points[i] = newPoint;
    positionMapLabels();
    update(true);
  }

  function nudge(dx, dy) {
    const point = state.points[state.index];
    if (point) moveTo(state.index, point[0] + dx, point[1] + dy);
  }

  function setSelection(index) {
    if (state.index === index) return;
    state.index = index;
    updatePointControls();
    renderSegment();
    rebuildScene();
  }

  function buildWaypoints() {
    waypointLayer.replaceChildren();
    state.points.forEach((_, i) => {
      const button = document.createElement('button');
      button.className = 'waypoint';
      button.type = 'button';
      button.setAttribute('aria-describedby', 'move-hint');
      const label = document.createElement('span');
      label.textContent = i + 1;
      label.setAttribute('aria-hidden', 'true');
      button.append(label);
      button.addEventListener('click', () => setSelection(i));
      button.addEventListener('pointerdown', event => {
        if (event.button !== 0 || !event.isPrimary) return;
        setSelection(i);
        const [x, y] = mapView.project(state.points[i]);
        const bound = map.getBoundingClientRect();
        drag = { id: event.pointerId, dx: event.clientX - bound.left - x, dy: event.clientY - bound.top - y };
        button.setPointerCapture(event.pointerId);
      });
      button.addEventListener('pointermove', event => {
        if (drag?.id !== event.pointerId) return;
        const bound = map.getBoundingClientRect();
        moveTo(i, (event.clientX - bound.left - mapView.left - drag.dx) / mapView.scale,
          (event.clientY - bound.top - mapView.top - drag.dy) / mapView.scale);
      });
      button.addEventListener('lostpointercapture', event => {
        if (drag?.id === event.pointerId) drag = null;
      });
      button.addEventListener('keydown', event => {
        const direction = ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight'].indexOf(event.key);
        if (direction < 0) return;
        event.preventDefault();
        setSelection(i);
        nudge(...directionButtons[direction].dataset.move.split(',').map(Number));
      });
      waypointLayer.append(button);
    });
    renderWaypointNames();
    positionMapLabels();
  }

  function renderWaypointNames() {
    const options = waypointNames.slice(0, state.points.length).concat(words.end);
    waypointSelect.replaceChildren(...options.map((label, i) => new Option(L(label), i)));
    [...waypointLayer.children].forEach((button, i) => button.setAttribute('aria-label', L(waypointNames[i])));
    updatePointControls();
  }

  function updatePointControls() {
    const point = state.points[state.index];
    waypointSelect.value = state.index;
    [...waypointLayer.children].forEach((button, i) => button.setAttribute('aria-pressed', state.index === i));
    const previous = state.points[state.index - 1] || start;
    const next = state.points[state.index + 1] || stop;
    const canMove = point ? [point[0] > previous[0] + 2, point[1] > 0, point[1] < 3, point[0] < next[0] - 2] : [];
    directionButtons.forEach((button, i) => button.setAttribute('aria-disabled', !canMove[i]));
    const canInsert = insertion();
    $('#add-point').disabled = !canInsert;
    $('#remove-point').disabled = !point || state.points.length === 1;
    const hint = !point ? words.lastPoint : state.points.length === 4 ? words.maxPoints : words.addHint;
    const text = canInsert ? '' : L(hint);
    const status = $('#edit-hint');
    if (status.textContent !== text) status.textContent = text;
  }

  function renderSegment() {
    const segment = model.paths[0].segments[state.index];
    const { dx, dy, length } = segment;
    const hint = $('#segment-hint');
    const description = L(dy ? words.triangle : words.horizontal);
    if (hint.textContent !== description) hint.textContent = description;
    $('#run').textContent = meters(dx);
    $('#rise').textContent = meters(dy);
    $('#hypotenuse').textContent = meters(length);
    $('#triangle-formula').textContent = '√(' + dx + '² + ' + dy + '²) ' + (rounded(length) ? '≈ ' : '= ') +
      n(length) + (en() ? ' m' : ' 米');
  }

  function renderBudgets() {
    const { setup, cap, month, rates, totals, crossingX, crossingY } = model;
    $('#setup-value').textContent = credits(setup[1]);
    $('#cap-value').textContent = credits(cap);
    $('#month-value').textContent = n(month);
    [credits(setup[1]), credits(cap), months(month)].forEach((value, i) => sliders[i].setAttribute('aria-valuetext', value));
    const barMax = Math.max(cap, ...totals);
    ['a', 'b'].forEach((name, i) => {
      $('#equation-' + name).textContent = 'y ' + (rounded(rates[i]) ? '≈' : '=') + ' ' + setup[i] + ' + ' + n(rates[i]) + 'x';
      const bar = $('.cost-row.route-' + name + ' .cost-bar');
      bar.style.setProperty('--cap-position', 100 * cap / barMax + '%');
      const parts = bar.children;
      parts[0].style.width = 100 * setup[i] / barMax + '%';
      parts[1].style.width = 100 * rates[i] * month / barMax + '%';
      const relation = totals[i] <= cap + 1e-9 ? words.within : words.over;
      $('#total-' + name).textContent = credits(totals[i]) + ' · ' + L(relation);
    });
    const capStatus = L(crossingY <= cap + 1e-9 ? words.equalFits : words.equalOver);
    $('#intersection-text').textContent = months(crossingX) + ' · ' + credits(crossingY) + ' · ' + capStatus +
      (crossingX > 12 ? ' ' + L(words.offGraph) : '');
    const difference = totals[0] - totals[1];
    const comparison = L(Math.abs(difference) < 1e-9 ? words.tie : difference < 0 ? words.cheaperA : words.cheaperB);
    $('#month-comparison').textContent = comparison;
    drawGraph();
  }

  const tray = $('#observation-tray');
  const evidenceButtons = observations.map((item, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'route-button evidence-card route-' + (item.route ? 'b' : 'a');
    button.innerHTML = '<canvas aria-hidden="true"></canvas><strong class="evidence-title"></strong><span class="evidence-text"></span><span class="pin-label" aria-hidden="true"></span>';
    button.addEventListener('click', () => {
      if (state.pinned.includes(i)) state.pinned = state.pinned.filter(index => index !== i);
      else state.pinned = [...state.pinned.slice(-1), i];
      renderNotes();
    });
    tray.append(button);
    return button;
  });
  const picks = $$('[data-route]');

  function renderNotes() {
    evidenceButtons.forEach((button, i) => {
      const pinned = state.pinned.includes(i);
      button.setAttribute('aria-pressed', pinned);
      button.querySelector('.pin-label').textContent = L(pinned ? words.pinned : words.pin);
    });
    const slots = [0, 1].map(index => {
      const line = document.createElement('li');
      const item = observations[state.pinned[index]];
      line.textContent = item ? L(item.title) + ' · ' + L(item.text) : L(words.empty);
      return line;
    });
    $('#pins').replaceChildren(...slots);
    renderDesignStatus();
  }

  function renderDesignStatus() {
    const complete = state.pinned.length === 2 && $('#case-note').value.trim().length > 0;
    const text = L(complete ? words.complete : words.progress);
    const status = $('#design-status');
    if (status.textContent !== text) status.textContent = text;
  }

  function renderProposal(redraw = false) {
    picks.forEach((button, i) => button.setAttribute('aria-pressed', state.proposal === i));
    const { paths, cap, month, totals } = model;
    const i = state.proposal;
    const budget = en() ? `Month ${n(month)}: ${credits(totals[i])} of ${n(cap)}`
      : `第 ${n(month)} 个月：花费 ${credits(totals[i])}，上限 ${n(cap)}`;
    $('#design-numbers').textContent = [meters(paths[i].length), budget,
      L(totals[i] <= cap + 1e-9 ? words.within : words.over)].join(' · ');
    if (redraw) paintDesign();
  }

  function update(geometryChanged = false) {
    model = calculate();
    $('#length-a').textContent = meters(model.paths[0].length);
    $('#length-b').textContent = meters(model.paths[1].length);
    $('#detour').setAttribute('aria-pressed', state.detour);
    updatePointControls();
    renderSegment();
    if (geometryChanged) {
      clock = Math.min(clock, walkDuration());
      rebuildScene();
    }
    renderBudgets();
    renderProposal(geometryChanged);
  }

  function readMap() {
    const { dx, dy, length } = model.paths[0].segments[state.index];
    const [a, b] = model.paths;
    Lab.speak(en()
      ? `Route A is ${spokenNumber(a.length)} meters. Route B is ${spokenNumber(b.length)} meters. The selected segment goes ${n(dx)} meters across and ${n(dy)} vertically. Its length is ${spokenNumber(length)} meters.`
      : `A 线全长 ${spokenNumber(a.length)} 米。B 线全长 ${spokenNumber(b.length)} 米。所选路段横向 ${n(dx)} 米，纵向 ${n(dy)} 米，长 ${spokenNumber(length)} 米。`);
  }

  function readBudget() {
    const { cap, month, setup, rates, totals, crossingX, crossingY } = model;
    const [feeA, feeB] = setup.map(n);
    const [rateA, rateB] = rates.map(spokenNumber);
    const [costA, costB] = totals.map(spokenNumber);
    const details = en()
      ? `A starts at ${feeA} credits and adds ${rateA} per month. B starts at ${feeB} and adds ${rateB} per month. At month ${n(month)}, A costs ${costA} credits and B costs ${costB}. The cap is ${n(cap)} credits. At ${spokenNumber(crossingX)} months, each costs ${spokenNumber(crossingY)} credits.`
      : `A 线开工费是 ${feeA} 个单位，每月增加 ${rateA} 个。B 线开工费是 ${feeB} 个单位，每月增加 ${rateB} 个。第 ${n(month)} 个月，A 线花费 ${costA} 个单位，B 线花费 ${costB} 个。预算上限是 ${n(cap)}。两线费用相等时，已经过了 ${spokenNumber(crossingX)} 个月，各花费 ${spokenNumber(crossingY)} 个单位。`;
    Lab.speak([details, $('#month-comparison').textContent,
      L(crossingY <= cap + 1e-9 ? words.equalFits : words.equalOver),
      crossingX > 12 ? L(words.offGraph) : ''].filter(Boolean).join(' '));
  }

  function setPalette() {
    palette = getPalette();
    rebuildScene(true);
    drawGraph();
    paintDesign(true);
    evidenceButtons.forEach((button, i) => drawIcon(button.querySelector('canvas'), observations[i].icon));
  }

  waypointSelect.addEventListener('change', () => setSelection(Number(waypointSelect.value)));
  directionButtons.forEach(button => button.addEventListener('click', () => nudge(...button.dataset.move.split(',').map(Number))));
  $('#add-point').addEventListener('click', () => {
    const point = insertion();
    if (!point) return;
    state.points.splice(++state.index, 0, point);
    buildWaypoints();
    update(true);
    waypointSelect.focus();
  });
  $('#remove-point').addEventListener('click', () => {
    state.points.splice(state.index, 1);
    state.index = Math.min(state.index, state.points.length - 1);
    buildWaypoints();
    update(true);
    waypointSelect.focus();
  });
  $('#reset-map').addEventListener('click', () => {
    state.points = starters();
    state.index = 0;
    buildWaypoints();
    update(true);
  });
  sliders.forEach(input => input.addEventListener('input', () => update()));
  $('#motion').addEventListener('click', () => {
    state.running = !state.running;
    if (state.running && clock >= walkDuration()) clock = 0;
    syncMotion();
    paintMap();
  });
  walkProgress.addEventListener('input', () => {
    state.running = false;
    clock = Number(walkProgress.value) / 100 * walkDuration();
    syncMotion();
    paintMap();
  });
  $('#detour').addEventListener('click', () => {
    state.detour = !state.detour;
    update(true);
  });
  $('#read-map').addEventListener('click', readMap);
  $('#read-budget').addEventListener('click', readBudget);
  $('#read-design').addEventListener('click', () => {
    const i = state.proposal;
    const { paths, month, totals, cap } = model;
    const route = L(i ? words.b : words.a);
    const length = spokenNumber(paths[i].length);
    const cost = spokenNumber(totals[i]);
    const details = en() ? `. Length ${length} meters. At month ${n(month)}, the cost is ${cost} credits. The cap is ${n(cap)} credits.`
      : `。全长 ${length} 米。第 ${n(month)} 个月的费用为 ${cost} 个单位，预算上限为 ${n(cap)}。`;
    Lab.speak(route + details + ' ' + L(totals[i] <= cap + 1e-9 ? words.within : words.over));
  });
  picks.forEach((button, i) => button.addEventListener('click', () => {
    state.proposal = i;
    renderProposal(true);
  }));
  $('#case-note').addEventListener('input', renderDesignStatus);
  motion.addEventListener('change', event => {
    state.running = !event.matches;
    syncMotion();
    paintMap();
  });
  theme.addEventListener('change', setPalette);
  window.addEventListener('labtheme', setPalette);
  document.addEventListener('visibilitychange', syncMotion);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncMotion();
  }).observe(mapStage);

  const quiz = [
    {
      q: pair('On the map, one square is 10 m. A diagonal spans 4 squares across and 3 up. How long is it?',
        '地图上每格代表 10 米。一段斜路横向跨 4 格、纵向跨 3 格。这段路有多长？'),
      options: [pair('50 m', '50 米'), pair('70 m', '70 米'), pair('7 m', '7 米'), pair('140 m', '140 米')], answer: 0,
      explain: pair('The legs are 40 m and 30 m. The diagonal is √(40² + 30²) = 50 m.', '两条直角边分别长 40 米和 30 米，斜边长 √(40²＋30²)＝50 米。')
    },
    {
      q: pair('The starting plaza walk has straight segments of 50 m, 40 m and 50 m. What is its walking distance?',
        '起始的广场路线有三段，分别长 50 米、40 米和 50 米。沿这条路线一共走多少米？'),
      options: [pair('120 m', '120 米'), pair('50 m', '50 米'), pair('140 m', '140 米'), pair('90 m', '90 米')], answer: 2,
      explain: pair('Add the three segments. The 120 m straight line between the endpoints crosses the pond.', '把三段长度相加即可。两端之间那条 120 米的直线穿过池塘。')
    },
    {
      q: pair('A route costs y = 20 + 14x credits after x months. What does 14 describe?',
        '一条路线在 x 个月后的费用为 y＝20＋14x。式中的 14 表示什么？'),
      options: [pair('The one-time setup cost', '一次性开工费'), pair('The monthly upkeep cost', '每月养护费'),
        pair('The walking distance in meters', '步行路程的米数'), pair('The budget cap', '预算上限')], answer: 1,
      explain: pair('Each extra month adds 14 credits. The 20 credits are paid once at setup.', '每多一个月，费用增加 14 个预算单位。开工时一次付 20 个单位。')
    },
    {
      q: pair('Use y = 20 + 14x and y = 50 + 8x. At which point are the two costs equal?',
        '两条路线的费用分别是 y＝20＋14x 和 y＝50＋8x。两条费用线在哪一点相交？'),
      options: [pair('(0, 20)', '（0，20）'), pair('(4, 82)', '（4，82）'), pair('(5, 100)', '（5，100）'), pair('(5, 90)', '（5，90）')], answer: 3,
      explain: pair('Equating the expressions gives 6x = 30, so x = 5. Both totals are 90 credits.', '令两个费用式相等，得 6x＝30，因此 x＝5。两条路线的费用都是 90 个预算单位。')
    },
    {
      q: pair('Two route costs meet at 90 credits. The cap is 80. Which fits the cap at the crossing?',
        '两条路线的费用在 90 个单位时相等，预算上限是 80 个单位。交点处，哪条路线符合预算？'),
      options: [pair('Neither route', '两条都不符合'), pair('Both routes', '两条都符合'), pair('Only A', '只有 A 线'), pair('Only B', '只有 B 线')], answer: 0,
      explain: pair('The intersection shows equal costs. Each is 10 credits over the cap.', '交点表示费用相等。两条路线都超出上限 10 个预算单位。')
    },
    {
      q: pair('A walker wants to avoid steps. Which observation supports using the garden entrance?',
        '一位行人希望避开台阶。哪条观察支持选择花园入口？'),
      options: [pair('The plaza signal wait was 22 seconds once.', '广场路口有一次等了 22 秒。'),
        pair('The garden has 3 benches.', '花园里有 3 张长椅。'), pair('The garden entrance has 0 steps.', '花园入口有 0 级台阶。'),
        pair('The bus stop is the same.', '两条路线到达同一个公交站。')], answer: 2,
      explain: pair('The garden entrance has no steps. You can also check the slope and walking surface in person.', '花园入口没有台阶。还可以实地查看坡度和路面。')
    },
    {
      q: pair('Three signal waits were 18, 22 and 20 seconds. What is a fair summary?',
        '过街信号灯的三次等待分别是 18、22 和 20 秒。怎样概括最合理？'),
      options: [pair('Every wait is exactly 20 seconds.', '每次都正好等 20 秒。'), pair('The three waits average 20 seconds.', '这三次平均等了 20 秒。'),
        pair('The longest possible wait is 22 seconds.', '最长只会等 22 秒。'), pair('The other route has the same wait.', '另一条路线的等待时间相同。')], answer: 1,
      explain: pair('(18 + 22 + 20) ÷ 3 = 20. More visits at other times would show how much waits vary.', '（18＋22＋20）÷3＝20。换几个时段观察，才能进一步了解等待时间的变化。')
    },
    {
      q: pair('B adds 60 m with the same setup cost. Upkeep is 1 credit per 20 m each month. How does its line change?',
        'B 线多走 60 米，开工费不变。每月养护费为每 20 米 1 个预算单位。费用线怎样变化？'),
      options: [pair('It starts 60 credits higher.', '起点高 60 个单位。'), pair('It rises 20 fewer credits per month.', '每月少增加 20 个单位。'),
        pair('Its slope stays the same.', '斜率不变。'), pair('It rises 3 more credits per month.', '每月多增加 3 个单位。')], answer: 3,
      explain: pair('The extra monthly upkeep is 60 ÷ 20 = 3 credits. The setup cost stays fixed.', '每月多出的养护费为 60÷20＝3 个预算单位。开工费保持不变。')
    }
  ];

  model = calculate();
  palette = getPalette();
  buildWaypoints();
  refreshMapSize();
  const quizBox = $('#route-quiz');
  Lab.quiz(quizBox, quiz, { count: quiz.length });
  const question = quizBox.querySelector('.qtext');
  question.tabIndex = -1;
  const nextQuestion = quizBox.querySelector('.qnext');
  const feedback = quizBox.querySelector('.feedback');
  feedback.classList.add('pline');
  const explanation = quizBox.querySelector('.explain');
  const answerStatus = document.createElement('div');
  answerStatus.setAttribute('role', 'status');
  feedback.before(answerStatus);
  answerStatus.append(feedback, explanation);
  quizBox.addEventListener('click', event => {
    if (event.target.closest('.opt')) nextQuestion.focus({ preventScroll: true });
    if (event.target === nextQuestion) question.focus();
  });
  Lab.onLang(() => {
    $('#nudge-group').setAttribute('aria-label', L(words.move));
    $('#route-choices').setAttribute('aria-label', L(words.routeChoice));
    directionButtons.forEach((button, i) => button.setAttribute('aria-label', L(directions[i])));
    evidenceButtons.forEach((button, i) => {
      button.querySelector('.evidence-title').textContent = L(observations[i].title);
      button.querySelector('.evidence-text').textContent = L(observations[i].text);
      drawIcon(button.querySelector('canvas'), observations[i].icon);
    });
    syncMotion();
    walkProgress.removeAttribute('aria-valuetext');
    paintMap();
    renderWaypointNames();
    renderNotes();
    update();
  });
  const resize = new ResizeObserver(entries => {
    entries.forEach(({ target }) => {
      if (target === map) refreshMapSize();
      else if (target === graph) drawGraph();
      else paintDesign();
    });
  });
  [map, graph, designMap].forEach(canvas => resize.observe(canvas));

  function readRows(items) {
    return items.flatMap(item => [[item.en, 'en'], [item.zh, 'zh']]);
  }
  const pinnedText = item => pair(item.title.en + ' · ' + item.text.en, item.title.zh + ' · ' + item.text.zh);
  const labelText = el => pair(el.dataset.en ?? el.textContent, el.dataset.zh ?? el.textContent);
  Lab.readAll(() => readRows([
    ...Object.values(words), ...waypointNames,
    ...observations.flatMap(item => [item.title, item.text]),
    ...observations.map(pinnedText),
    ...$$('[data-nav]').map(el => pair(el.dataset.nav, el.dataset.navZh)),
    ...$$('[data-read-label], .route-detail [data-zh], .source-links a').map(labelText)
  ]));
  if (Lab.collectAll) {
    // Record the exact feedback spoken by the shared quiz for each possible correct answer.
    Lab.registerPool(readRows([
      pair('Correct!', '答对了！'),
      pair('Next question ▶', '下一题 ▶'),
      pair('Play again ↺', '再来一轮 ↺'),
      ...quiz.flatMap(item => {
        const correct = item.options[item.answer];
        const correction = pair('Not quite. Answer: ' + correct.en, '不对，正确答案：' + correct.zh);
        return [item.q, ...item.options, item.explain, correction];
      })
    ]));
  }
})();
