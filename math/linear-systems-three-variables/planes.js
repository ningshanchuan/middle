(() => {
  'use strict';

  const $ = Lab.$;
  const $$ = Lab.$$;
  const L = Lab.L;
  const pair = (en, zh) => ({ en, zh });
  const same = text => pair(text, text);
  const number = value => String(value).replace('-', '−');
  const triple = values => '(' + values.map(number).join(', ') + ')';
  const names = ['A', 'B', 'C'];
  const planeNames = names.map(name => pair('Plane ' + name, '平面 ' + name));
  const axes = ['x', 'y', 'z'];
  const original = [
    { normal: [1, 1, 1], rhs: 9, equation: 'x + y + z = 9' },
    { normal: [1, -1, 1], rhs: 3, equation: 'x − y + z = 3' },
    { normal: [1, 1, -1], rhs: 1, equation: 'x + y − z = 1' }
  ];
  const cases = {
    cross: {
      title: pair('One solution', '唯一解'),
      message: pair('Plane C crosses the white line at one point.', '平面 C 与白色交线只交于一点。'),
      label: pair('Slide plane C', '平移平面 C'),
      hint: pair('Change the constant after the equals sign. Watch the gold point slide along the line.', '改变等号右边的常数。观察金点怎样沿交线移动。')
    },
    along: {
      title: pair('Infinitely many solutions', '无数个解'),
      message: pair('Plane C contains the whole white line.', '整条白色交线都在平面 C 内。'),
      label: pair('Slide plane C', '平移平面 C'),
      hint: pair('Raise the right side by one to move C off the line.', '把右边的数加一，平面 C 就会离开交线。')
    },
    away: {
      title: pair('No solution', '无解'),
      message: pair('Plane C stays parallel to the white line and misses every point on it.', '平面 C 与白线平行，没有经过线上的任何一点。'),
      label: pair('Slide plane C', '平移平面 C'),
      hint: pair('Lower the right side by one to bring C back to the line.', '把右边的数减一，让平面 C 回到交线处。')
    }
  };
  const copy = {
    pause: pair('Pause rotation', '暂停旋转'),
    play: pair('Start rotation', '开始旋转'),
    slice: pair('A slice at one height', '在一个高度切一层'),
    shadow: pair('Look straight down', '沿 z 轴俯看'),
    sliceCaption: pair('The traces show where each plane cuts the slice.', '各条截线显示对应平面与切片的交线。'),
    shadowCaption: pair('Look straight down along the z-axis. The shadows on the xy-plane are called projections.', '沿 z 轴俯看，两条交线在 xy 平面上的影子叫作投影。'),
    sliceCube: pair('The dashed frame marks the moving horizontal slice.', '虚线框标出可以上下移动的水平切片。'),
    lineCube: pair('Follow the A–B and A–C lines. They lie on plane A.', '沿着 A、B 与 A、C 的两条交线看。它们都在平面 A 上。'),
    pointCube: pair('The dashed guide joins the gold point to its projection.', '虚线把金色交点与它的投影连在一起。'),
    abShadow: pair('A–B shadow', 'A、B 交线投影'),
    acShadow: pair('A–C shadow', 'A、C 交线投影'),
    sameHeight: pair('A and C share a trace here. B crosses it at the gold point.', '在这个高度，A 与 C 的截线重合。B 的截线在金点处穿过它。'),
    otherHeight: pair('A and C leave separate lines here. Move the slice until they come together.', '此时 A 和 C 的截线分开了。上下移动切片，直到它们重合。'),
    twoLines: pair('The shadows cross at (2, 3). The height still needs a value.', '两条投影线交于（2，3）。还要进一步求出高度。'),
    pointProjection: pair('The point (2, 3, 4) projects to (2, 3).', '交点（2，3，4）投影到（2，3）。'),
    missing: pair('Compare each result with the number on the slip.', '把每一项结果与盘点条上的数字对照。'),
    packed: pair('All three slips match. The counts are the coordinates of the shared point.', '三张盘点条都对上了。三摞箱子的数量正好是交点的坐标。'),
    matches: pair('Matches', '相符'),
    differs: pair('Differs', '不符'),
    listenModel: pair('Listen to the model', '听模型解说'),
    listenStep: pair('Listen to this step', '听这一消元步骤'),
    listenCounts: pair('Read current counts', '朗读当前箱数'),
    listenGrain: pair('Read the grain records', '朗读谷物记录'),
    grainA: pair('3 top, 2 middle, 1 lower. Total 39 dou.', '上等 3 束，中等 2 束，下等 1 束。共 39 斗。'),
    grainB: pair('2 top, 3 middle, 1 lower. Total 34 dou.', '上等 2 束，中等 3 束，下等 1 束。共 34 斗。'),
    grainC: pair('1 top, 2 middle, 3 lower. Total 26 dou.', '上等 1 束，中等 2 束，下等 3 束。共 26 斗。'),
    bookAlt: pair('A woodblock-printed page with vertical columns of Chinese text', '木刻印刷的书页，上面竖排着汉字。'),
    fullScreen: pair('Full screen', '全屏'),
    exitFullScreen: pair('Exit full screen', '退出全屏'),
    heightReading: pair('Slice height: ', '切片高度：'),
    voice: pair('Read-aloud voice', '朗读声音'),
    textbook: pair('PEP Grade 7, Volume 2, Section 10.4', '人教版七年级下册第 10 章第 4 节')
  };

  const steps = [
    {
      title: pair('Start with three planes', '从三个平面开始'),
      text: pair('Each equation draws a plane. Tap a row to highlight one. Slide the cut to see where the planes pass through it.', '每个方程画出一个平面。点一行，突出对应的平面。移动切片，看看截线怎样变化。'),
      rows: original.map(({ equation }, i) => ({ label: same(names[i]), math: equation, tone: i, focus: i })),
      end: pair('A trace is the line where a plane cuts the slice. At z = 4, all three traces meet.', '平面与切片的交线叫作截线。在 z = 4 时，三条截线有一个公共点。')
    },
    {
      title: pair('Cancel the same variable twice', '两次消去同一个未知数'),
      text: pair('Elimination means combining equations to cancel a variable. Subtract B from A. Then add A and C. The z terms cancel in both steps.', '把方程两边分别相加或相减，让一个未知数消去，这就是加减消元。先用 A 减 B，再把 A 和 C 相加。两次都消去了 z。'),
      rows: [
        { label: pair('A minus B · A–B intersection', 'A 减 B · A 与 B 的交线'), math: '2y = 9 − 3 = 6  →  y = 3', tone: 1, focus: 0 },
        { label: pair('A plus C · A–C intersection', 'A 加 C · A 与 C 的交线'), math: '2x + 2y = 9 + 1 = 10  →  x + y = 5', tone: 2, focus: 1 }
      ],
      end: pair('Keep A. With A in place, the two new equations keep the same solutions as the original system.', '保留 A。联立 A 与这两个新方程，所得解与原方程组相同。')
    },
    {
      title: pair('Find x and y from the top view', '从俯视图求出 x 和 y'),
      text: pair('The new equations form a two-variable system. All points on the A–B line have y = 3. When we look down, its projection is the line y = 3.', '两个新方程组成二元一次方程组。A、B 交线上各点的 y 都是 3。沿 z 轴俯看，它的投影是直线 y = 3。'),
      rows: [
        { label: pair('Shadow of the A–B line', 'A、B 交线的投影'), math: 'y = 3', tone: 1, focus: 0 },
        { label: pair('Shadow of the A–C line', 'A、C 交线的投影'), math: 'x + y = 5  →  x + 3 = 5  →  x = 2', tone: 2, focus: 1 }
      ],
      end: pair('From above the point is at (2, 3). Its height is still unknown.', '俯视坐标是（2，3），高度还未知。')
    },
    {
      title: pair('Find the height by back-substitution', '回代求出高度'),
      text: pair('Back-substitution means plugging known values into an earlier equation. Use x = 2 and y = 3 in A to find z.', '回代就是把已求出的值代入前面的方程。把 x = 2、y = 3 代入 A，就能求出 z。'),
      rows: [
        { label: pair('Use the original A plane', '回到原来的平面 A'), math: '2 + 3 + z = 9  →  z = 4', tone: 0, focus: 0 },
        { label: pair('The shared point', '三个平面的交点'), math: '(x, y, z) = (2, 3, 4)', focus: 3 }
      ],
      end: pair('The dashed guide joins the gold point to its shadow.', '虚线把金色交点与它的投影连在一起。')
    },
    {
      title: pair('Check all three equations', '逐一检验三个方程'),
      text: pair('Replace x, y, and z in every original equation. The left side must equal the right side every time.', '把 x、y、z 的值代入每个原方程。每次都要检查左右两边是否相等。'),
      rows: [
        { label: same('A'), math: '2 + 3 + 4 = 9', tone: 0, focus: 0 },
        { label: same('B'), math: '2 − 3 + 4 = 3', tone: 1, focus: 1 },
        { label: same('C'), math: '2 + 3 − 4 = 1', tone: 2, focus: 2 }
      ],
      end: pair('The triple (2, 3, 4) makes all three equations true.', '三元组（2，3，4）使三个方程都成立。')
    }
  ];

  const state = {
    mode: 'cross', offset: 1, drawnOffset: 1, activePlane: null, stage: 0,
    row: null, slice: true, height: 4, drawnHeight: 4, yaw: -.61, pitch: .45,
    counts: [1, 3, 5]
  };
  const colors = ['#70eed6', '#c7b4ff', '#ffc084'];
  const fills = [[60, 210, 182], [165, 137, 244], [244, 152, 75]];
  const patterns = [[], [8, 5], [2, 4]];
  const reduction = matchMedia('(prefers-reduced-motion: reduce)');
  let spinning = !reduction.matches;
  let inView = false;
  let inFrame = false;
  let lastTime = 0;

  const dot = (u, v) => u.reduce((sum, x, i) => sum + x * v[i], 0);
  const subtract = (u, v) => u.map((x, i) => x - v[i]);
  const cross = (u, v) => [
    u[1] * v[2] - u[2] * v[1],
    u[2] * v[0] - u[0] * v[2],
    u[0] * v[1] - u[1] * v[0]
  ];
  const average = points => points[0].map((_, i) => points.reduce((sum, p) => sum + p[i], 0) / points.length);
  const clamp = (x, low, high) => Math.max(low, Math.min(high, x));
  const solution = offset => [(3 + offset) / 2, 3, (9 - offset) / 2];
  const startPoint = solution(original[2].rhs);
  const min = -1;
  const max = 7;
  const corners = [min, max].flatMap(x => [min, max].flatMap(y => [min, max].map(z => [x, y, z])));
  const edges = corners.flatMap((a, i) => corners.slice(i + 1)
    .filter(b => subtract(a, b).filter(d => d).length === 1).map(b => [a, b]));

  function planeFace(plane) {
    const { normal, rhs } = plane;
    const points = [];
    const add = p => {
      if (!points.some(q => subtract(p, q).every(d => Math.abs(d) < 1e-6))) points.push(p);
    };
    for (const [a, b] of edges) {
      const da = dot(a, normal) - rhs;
      const db = dot(b, normal) - rhs;
      if (da === 0) add(a);
      if (db === 0) add(b);
      if (da * db < 0) add(a.map((x, i) => x + (b[i] - x) * da / (da - db)));
    }
    if (points.length < 3) return [];
    const middle = average(points);
    const direction = subtract(points[0], middle);
    const perpendicular = cross(normal, direction);
    const magnitude = Math.hypot(...normal);
    function angle(p) {
      const delta = subtract(p, middle);
      return Math.atan2(dot(delta, perpendicular) / magnitude, dot(delta, direction));
    }
    return points.sort((a, b) => angle(a) - angle(b));
  }

  // Intersect the planes analytically, then clip the line to the displayed cube.
  function sharedLine(a, b) {
    const dir = cross(a.normal, b.normal);
    const denom = dot(dir, dir);
    if (denom === 0) return [];
    const u = cross(b.normal, dir);
    const v = cross(dir, a.normal);
    const root = u.map((x, i) => (x * a.rhs + v[i] * b.rhs) / denom);
    let enter = -Infinity;
    let exit = Infinity;
    for (const [i, d] of dir.entries()) {
      if (d === 0) {
        if (root[i] < min || root[i] > max) return [];
        continue;
      }
      const low = (min - root[i]) / d;
      const high = (max - root[i]) / d;
      enter = Math.max(enter, Math.min(low, high));
      exit = Math.min(exit, Math.max(low, high));
    }
    return enter <= exit ? [enter, exit].map(t => root.map((x, i) => x + t * dir[i])) : [];
  }

  const ab = sharedLine(original[0], original[1]);
  const ac = sharedLine(original[0], original[2]);
  const staticFaces = original.map(planeFace);
  function getSurface(canvas) {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return null;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const pixelsWide = Math.round(width * dpr);
    const pixelsHigh = Math.round(height * dpr);
    if (canvas.width !== pixelsWide || canvas.height !== pixelsHigh) {
      canvas.width = pixelsWide;
      canvas.height = pixelsHigh;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    return { ctx, width, height };
  }

  function path(ctx, points, stroke, width, dash = [], fill) {
    if (points.length < 2) return;
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    if (fill) {
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function diagramLabel(ctx, [x, y], text, ink, keyline) {
    ctx.font = '750 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 4;
    ctx.strokeStyle = keyline;
    ctx.strokeText(text, x, y);
    ctx.fillStyle = ink;
    ctx.fillText(text, x, y);
  }

  function jewel(ctx, [x, y], time = 0) {
    const glow = ctx.createRadialGradient(x, y, 2, x, y, 21);
    glow.addColorStop(0, '#ffdc8abf');
    glow.addColorStop(1, '#ffdc8a00');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 21, y - 21, 42, 42);
    const ring = 10 + 2.3 * Math.sin(time / 660);
    ctx.beginPath();
    ctx.arc(x, y, ring, 0, 2 * Math.PI);
    ctx.strokeStyle = '#ffe6a4c0';
    ctx.lineWidth = 1.3;
    ctx.stroke();
    path(ctx, [[x, y - 6], [x + 6, y], [x, y + 6], [x - 6, y]], '#744e14', 1.15, [], '#fff1ba');
  }

  function drawCube(canvas, hero, time) {
    const surface = getSurface(canvas);
    if (!surface) return;
    const { ctx, width, height } = surface;
    const yaw = hero ? state.yaw : -.59;
    const pitch = hero ? state.pitch : .53;
    const plotHeight = hero ? height - 66 : height;
    const scale = Math.min((width - 22) / 12.1, (plotHeight - 24) / 12.9);
    const screenY = plotHeight / 2 + (hero ? 14 : 0);
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);
    const project = ([x, y, z]) => {
      const side = (x - 3) * cy - (y - 3) * sy;
      const depth = (x - 3) * sy + (y - 3) * cy;
      const up = z - 3;
      return [width / 2 + side * scale, screenY + (depth * sp - up * cp) * scale, depth * cp + up * sp];
    };
    const canMove = hero && state.mode === 'cross';
    const third = canMove
      ? { normal: original[2].normal, rhs: state.drawnOffset }
      : { normal: [0, 1, 0], rhs: state.offset };
    const faces = hero
      ? [staticFaces[0], staticFaces[1], planeFace(third)]
      : staticFaces;
    const finalPoint = hero ? solution(state.drawnOffset) : startPoint;
    const showPoint = hero ? canMove : state.stage >= 3 || (state.slice && state.drawnHeight === 4);
    const lineStage = !hero && (state.stage === 1 || state.stage === 2);
    const selected = hero ? state.activePlane : lineStage ? null : state.row;
    const ground = [[min, min, min], [max, min, min], [max, max, min], [min, max, min]];
    path(ctx, ground.map(project), '#597d8e68', 1, [], '#071b2a35');
    for (let i = min; i <= max; i++) {
      path(ctx, [[i, min, min], [i, max, min]].map(project), '#7091a138', 1);
      path(ctx, [[min, i, min], [max, i, min]].map(project), '#7091a138', 1);
    }
    for (const edge of edges) path(ctx, edge.map(project), '#9ebacd66', 1);

    if (!hero && state.slice) {
      const cut = ground.map(([x, y]) => [x, y, state.drawnHeight]);
      path(ctx, cut.map(project), '#c8e2eb8f', 1.2, [4, 4], '#b9dfef16');
    }

    const projected = faces.map((face, i) => ({ i, p: face.map(project) })).filter(face => face.p.length);
    projected.sort((a, b) => average(a.p)[2] - average(b.p)[2]);
    for (const { i, p } of projected) {
      const faded = (selected !== null && selected !== i) || lineStage;
      path(ctx, p, colors[i] + (faded ? '56' : 'e0'), faded ? 1.2 : 1.7,
        patterns[i], `rgba(${fills[i].join(',')},${faded ? .10 : .29})`);
    }

    const labels = axes.map((axis, i) => {
      const from = [0, 0, 0];
      const to = [0, 0, 0];
      from[i] = min;
      to[i] = max + .23;
      path(ctx, [from, to].map(project), '#c7e0eb8a', 1.1);
      to[i] += .46;
      const [x, y] = project(to);
      return [[clamp(x, 10, width - 10), clamp(y, 10, plotHeight - 4)], axis, '#edf7ff'];
    });
    if (showPoint && (hero || state.stage === 3 || state.stage === 4)) {
      const [x, y] = finalPoint;
      path(ctx, [finalPoint, [x, y, 0]].map(project), '#fff0b7ad', 1.25, [4, 4]);
    }
    if (hero || lineStage || state.stage === 0 || state.stage === 4 || !state.slice) {
      const highlight = hero && state.mode === 'along';
      const showAB = hero || (lineStage ? state.row !== 1 : state.row !== 2);
      const showAC = !hero && (lineStage ? state.row !== 0 : !state.slice && state.row !== 1);
      if (showAB) {
        path(ctx, ab.map(project), highlight ? '#ffd280' : '#0a1d2a9b', 5);
        path(ctx, ab.map(project), '#effeff', 2.3);
      }
      if (showAC) {
        path(ctx, ac.map(project), '#0a1d2ab0', 5);
        path(ctx, ac.map(project), colors[2], 2.75, [7, 4]);
      }
    }
    const point = project(finalPoint);
    if (showPoint) jewel(ctx, point, time);
    const occupied = [...labels.map(([p]) => p), ...(showPoint ? [point] : [])];
    if (!lineStage) {
      for (const { i, p } of projected) {
        if (selected !== null && selected !== i) continue;
        const center = average(p);
        const candidates = p.map(vertex => vertex.map((value, dim) => value * .72 + center[dim] * .28));
        const clearance = ([x, y]) => Math.min(x, width - x, y, plotHeight - y,
          ...occupied.map(([xx, yy]) => Math.hypot(x - xx, y - yy)));
        const position = candidates.reduce((best, candidate) => clearance(candidate) > clearance(best) ? candidate : best);
        labels.push([position, names[i], colors[i]]);
        occupied.push(position);
      }
    }
    for (const [p, label, ink] of labels) diagramLabel(ctx, p, label, ink, '#102635');
  }

  function drawOverhead() {
    const surface = getSurface($('#slice-plot'));
    if (!surface) return;
    const { ctx, width, height } = surface;
    const style = getComputedStyle(document.body);
    const ink = style.getPropertyValue('--ink').trim();
    const back = style.getPropertyValue('--surface').trim();
    const grid = style.getPropertyValue('--line').trim();
    const dark = matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = document.documentElement.dataset.theme;
    const tints = (theme === 'dark' || (theme !== 'light' && dark))
      ? ['#61e3ce', '#c8b3ff', '#ffbc82'] : ['#086459', '#5c428c', '#94430c'];
    const scale = Math.min((width - 54) / 8, (height - 29) / 8);
    const plot = ([x, y]) => [width / 2 + (x - 3) * scale, height / 2 + (3 - y) * scale];
    for (let i = min; i <= max; i++) {
      path(ctx, [[i, min], [i, max]].map(plot), grid, 1);
      path(ctx, [[min, i], [max, i]].map(plot), grid, 1);
    }
    path(ctx, [[min, 0], [max, 0]].map(plot), ink, 1.2);
    path(ctx, [[0, min], [0, max]].map(plot), ink, 1.2);
    diagramLabel(ctx, plot([max + .59, 0]), 'x', ink, back);
    diagramLabel(ctx, plot([0, max + .52]), 'y', ink, back);
    diagramLabel(ctx, plot([-.43, -.4]), '0', ink, back);
    diagramLabel(ctx, plot([2, -.52]), '2', ink, back);
    diagramLabel(ctx, plot([-.52, 3]), '3', ink, back);

    if (state.slice) {
      const cut = { normal: [0, 0, 1], rhs: state.drawnHeight };
      original.forEach((plane, i) => {
        const trace = sharedLine(plane, cut);
        const lineStep = state.stage === 1 || state.stage === 2;
        const faded = state.row !== null && (lineStep ? i !== 0 && i !== state.row + 1 : state.row !== i);
        path(ctx, trace.map(plot), tints[i] + (faded ? '55' : ''), i === 0 ? 3.9 : 2.4, patterns[i]);
      });
      if (state.drawnHeight === 4) jewel(ctx, plot(startPoint));
    } else {
      const linked = state.stage === 1 || state.stage === 2;
      const fade = i => state.row !== null && (linked ? state.row !== i - 1 : state.row !== 0 && state.row !== i) ? '65' : '';
      path(ctx, [[min, 3], [max, 3]].map(plot), tints[1] + fade(1), 2.7);
      path(ctx, [[min, 6], [6, min]].map(plot), tints[2] + fade(2), 2.7, [7, 4]);
      jewel(ctx, plot(startPoint));
    }
  }

  function updateOrbit() {
    const spin = $('#spin');
    spin.firstElementChild.textContent = spinning ? 'Ⅱ' : '▷';
    $('#spin-label').textContent = L(spinning ? copy.pause : copy.play);
  }

  function orbitFrame(time) {
    inFrame = false;
    if (!inView) {
      lastTime = 0;
      return;
    }
    const dt = lastTime ? Math.min(32, time - lastTime) : 16;
    lastTime = time;
    if (spinning) state.yaw += dt * .00028;
    const gap = state.offset - state.drawnOffset;
    const easing = !reduction.matches && state.mode === 'cross' && Math.abs(gap) > .007;
    state.drawnOffset += easing ? gap * (1 - Math.exp(-dt / 76)) : gap;
    drawCube($('#cube'), true, spinning ? time : 0);
    if (spinning || easing) requestOrbit();
    else lastTime = 0;
  }

  function requestOrbit() {
    if (inFrame || !inView) return;
    inFrame = true;
    requestAnimationFrame(orbitFrame);
  }

  function changeView(dx, dy) {
    if (spinning) {
      spinning = false;
      updateOrbit();
    }
    state.yaw = (state.yaw + dx) % (2 * Math.PI);
    state.pitch = clamp(state.pitch + dy, .08, 1.15);
    requestOrbit();
  }

  const cube = $('#cube');
  let drag = null;
  cube.addEventListener('pointerdown', event => {
    if (event.button !== 0 || drag !== null) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    cube.setPointerCapture(event.pointerId);
  });
  cube.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    changeView((event.clientX - drag.x) * .011, (event.clientY - drag.y) * .008);
    drag.x = event.clientX;
    drag.y = event.clientY;
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    cube.addEventListener(type, event => { if (drag?.id === event.pointerId) drag = null; });
  }
  cube.addEventListener('keydown', event => {
    const turn = { ArrowLeft: [-.15, 0], ArrowRight: [.15, 0], ArrowUp: [0, .12], ArrowDown: [0, -.12] }[event.key];
    if (!turn) return;
    event.preventDefault();
    changeView(...turn);
  });
  $('#turn').addEventListener('click', () => changeView(Math.PI / 7, 0));
  $('#tilt').addEventListener('click', () => changeView(0, state.pitch >= .89 ? .25 - state.pitch : .24));
  $('#spin').addEventListener('click', () => {
    spinning = !spinning;
    updateOrbit();
    requestOrbit();
  });
  reduction.addEventListener('change', () => {
    if (reduction.matches) spinning = false;
    updateOrbit();
    requestOrbit();
  });
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView) requestOrbit();
  }).observe(cube);
  new ResizeObserver(() => { requestOrbit(); }).observe(cube);

  function renderHero() {
    const current = cases[state.mode];
    setText($('#outcome'), L(current.title));
    setText($('#outcome-copy'), L(current.message));
    $('#hero-answer').textContent = state.mode === 'cross' ? triple(solution(state.offset)) : '';
    $('#hero-answer').hidden = state.mode !== 'cross';
    setText($('#offset-label'), L(current.label));
    setText($('#offset-hint'), L(current.hint));
    $('#offset-value').textContent = number(state.offset);
    const offset = $('#offset');
    const crossCase = state.mode === 'cross';
    offset.min = crossCase ? -3 : 3;
    offset.max = crossCase ? 5 : 4;
    offset.step = crossCase ? .5 : 1;
    offset.value = state.offset;
    $('#plane-c').textContent = (crossCase ? 'x + y − z = ' : 'y = ') + number(state.offset);
    $$('[data-case]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.case === state.mode)));
    $$('[data-plane]').forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === state.activePlane));
      const name = L(planeNames[i]);
      button.setAttribute('aria-label', name + ', ' + $('.formula', button).textContent);
    });
    requestOrbit();
  }

  let crossingOffset = 1;
  $('#offset').addEventListener('input', event => {
    state.offset = Number(event.target.value);
    if (state.mode === 'cross') crossingOffset = state.offset;
    else state.mode = state.offset === 3 ? 'along' : 'away';
    renderHero();
  });
  $$('[data-case]').forEach(button => button.addEventListener('click', () => {
    state.mode = button.dataset.case;
    state.offset = { cross: crossingOffset, along: 3, away: 4 }[state.mode];
    state.drawnOffset = state.offset;
    state.activePlane = null;
    renderHero();
  }));
  $$('[data-plane]').forEach((button, i) => button.addEventListener('click', () => {
    state.activePlane = state.activePlane === i ? null : i;
    renderHero();
  }));

  function renderHeight() {
    $('#height').value = state.height;
    $('#height-value').textContent = state.height;
    const note = state.slice
      ? (state.height === 4 ? copy.sameHeight : copy.otherHeight)
      : (state.stage >= 3 ? copy.pointProjection : copy.twoLines);
    setText($('#slice-note'), L(note));
    drawOverhead();
    drawCube($('#step-cube'), false);
  }

  function renderOverhead() {
    $('#view-slice').setAttribute('aria-pressed', String(state.slice));
    $('#view-shadow').setAttribute('aria-pressed', String(!state.slice));
    $('#height-controls').hidden = !state.slice;
    $('#overhead-title').textContent = L(state.slice ? copy.slice : copy.shadow);
    $('#slice-caption').textContent = L(state.slice ? copy.sliceCaption : copy.shadowCaption);
    $('#step-3d-caption').textContent = L(state.slice ? copy.sliceCube : state.stage >= 3 ? copy.pointCube : copy.lineCube);
    const key = $('#plot-key');
    const labels = state.slice ? planeNames : [copy.abShadow, copy.acShadow];
    key.classList.toggle('is-shadow', !state.slice);
    key.innerHTML = labels.map((label, i) =>
      `<span class="tone-${'abc'[i + (state.slice ? 0 : 1)]}"><i aria-hidden="true"></i>${L(label)}</span>`).join('');
    renderHeight();
  }

  function highlightRows() {
    $$('#step-content [data-row]').forEach(button => {
      button.setAttribute('aria-pressed', String(Number(button.dataset.row) === state.row));
    });
    drawCube($('#step-cube'), false);
    drawOverhead();
  }

  function renderStep() {
    const step = steps[state.stage];
    $$('#step-buttons [data-step]').forEach((button, i) => button.setAttribute('aria-pressed', String(i === state.stage)));
    $('#step-content').innerHTML = `<h3>${L(step.title)}</h3><p>${L(step.text)}</p>
      <div class="linked-rows">${step.rows.map(row => {
        const classes = 'linked-row' + (row.tone === undefined ? '' : ' tone-' + 'abc'[row.tone]);
        const content = `<b>${L(row.label)}</b><span class="formula">${row.math}</span>`;
        return row.focus === undefined ? `<div class="${classes}">${content}</div>`
          : `<button type="button" class="${classes}" data-row="${row.focus}">${content}</button>`;
      }).join('')}</div>
      <p>${L(step.end)}</p><button type="button" id="say-step" class="speak">${L(copy.listenStep)}</button>`;
    $$('#step-content [data-row]').forEach(button => button.addEventListener('click', () => {
      const next = Number(button.dataset.row);
      state.row = state.row === next ? null : next;
      highlightRows();
    }));
    $('#say-step').addEventListener('click', () => {
      const series = [L(step.title), L(step.text), ...step.rows.flatMap(row => [L(row.label), row.math]),
        L(step.end), $('#step-3d-caption').textContent, $('#slice-caption').textContent, $('#slice-note').textContent];
      if (state.slice) series.push(L(copy.heightReading) + state.height);
      speakSeries(series);
    });
    highlightRows();
    renderOverhead();
  }

  $$('#step-buttons [data-step]').forEach((button, i) => button.addEventListener('click', () => {
    stopSweep();
    state.stage = i;
    state.row = null;
    state.slice = i === 0 || i === 4;
    if (i === 4) state.height = state.drawnHeight = 4;
    renderStep();
  }));
  $('#view-slice').addEventListener('click', () => { state.slice = true; renderOverhead(); });
  $('#view-shadow').addEventListener('click', () => { stopSweep(); state.slice = false; renderOverhead(); });
  $('#height').addEventListener('input', event => {
    const height = Number(event.target.value);
    stopSweep();
    state.height = state.drawnHeight = height;
    renderHeight();
  });
  const setText = (element, text) => {
    if (element.textContent !== text) element.textContent = text;
  };
  let sweepFrame = null;
  let introducedSlice = false;
  function stopSweep() {
    introducedSlice = true;
    if (sweepFrame === null) return;
    cancelAnimationFrame(sweepFrame);
    sweepFrame = null;
    state.drawnHeight = state.height;
    renderHeight();
  }
  function sweepToPoint() {
    stopSweep();
    if (reduction.matches) {
      state.height = state.drawnHeight = 4;
      renderHeight();
      return;
    }
    const from = state.height === 4 ? 2 : state.height;
    const began = performance.now();
    function frame(time) {
      const t = clamp((time - began) / 1350, 0, 1);
      state.drawnHeight = from + (4 - from) * (1 - (1 - t) ** 3);
      state.height = t === 1 ? 4 : from < 4 ? Math.floor(state.drawnHeight * 2) / 2 : Math.ceil(state.drawnHeight * 2) / 2;
      renderHeight();
      sweepFrame = t < 1 ? requestAnimationFrame(frame) : null;
    }
    sweepFrame = requestAnimationFrame(frame);
  }
  $('#height-reset').addEventListener('click', sweepToPoint);
  $('#height').addEventListener('focus', stopSweep);
  $('#height').addEventListener('pointerdown', stopSweep);
  reduction.addEventListener('change', () => { if (reduction.matches && sweepFrame !== null) sweepToPoint(); });
  const sliceIntro = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    sliceIntro.disconnect();
    if (!introducedSlice && !reduction.matches) sweepToPoint();
  }, { threshold: .55 });
  sliceIntro.observe($('#step-cube'));

  const benchResize = new ResizeObserver(() => {
    drawOverhead();
    drawCube($('#step-cube'), false);
  });
  benchResize.observe($('#step-cube'));
  benchResize.observe($('#slice-plot'));
  new MutationObserver(drawOverhead).observe(document.documentElement, {
    attributes: true, attributeFilter: ['data-theme']
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', drawOverhead);

  function renderCrates() {
    state.counts.forEach((count, i) => {
      const pile = $('#pile-' + i);
      while (pile.childElementCount > count) pile.lastElementChild.remove();
      while (pile.childElementCount < count) {
        const crate = document.createElement('span');
        crate.className = 'crate';
        pile.appendChild(crate);
      }
      $('#count-' + i).value = count;
      $('#count-out-' + i).textContent = count;
    });
    const [x, y, z] = state.counts;
    const values = [x + y + z, x - y + z, x + y - z];
    const expressions = [`${x} + ${y} + ${z}`, `${x} − ${y} + ${z}`, `${x} + ${y} − ${z}`];
    let allMatch = true;
    original.forEach(({ rhs }, i) => {
      const matches = values[i] === rhs;
      if (!matches) allMatch = false;
      $('#slip-' + i).textContent = `${expressions[i]} = ${number(values[i])}` + (matches ? '' : ` ≠ ${rhs}`);
      const status = $('#match-' + i);
      status.dataset.match = String(matches);
      setText(status, L(matches ? copy.matches : copy.differs));
    });
    const result = $('#packing-status');
    result.classList.toggle('all-match', allMatch);
    setText(result, L(allMatch ? copy.packed : copy.missing));
  }

  axes.forEach((_, i) => $('#count-' + i).addEventListener('input', event => {
    state.counts[i] = Number(event.target.value);
    renderCrates();
  }));
  $('#load-solution').addEventListener('click', () => {
    state.counts = [...startPoint];
    renderCrates();
  });
  $('#reset-crates').addEventListener('click', () => {
    state.counts = [1, 3, 5];
    renderCrates();
  });

  function speakSeries(texts) {
    const lang = Lab.lang;
    const next = index => {
      if (index === texts.length) return;
      Lab.speak(texts[index], { lang, onend: ok => { if (ok) next(index + 1); } });
    };
    next(0);
  }

  function addListen(where, label, handler) {
    const button = document.createElement('button');
    button.className = 'speak';
    button.type = 'button';
    button.textContent = L(label);
    button.addEventListener('click', handler);
    Lab.onLang(() => { button.textContent = L(label); });
    $(where).appendChild(button);
    return button;
  }
  addListen('.control-deck', copy.listenModel, () => {
    const current = cases[state.mode];
    const texts = [L(current.title), L(current.message), ...$$('#plane-buttons .formula').map(el => el.textContent)];
    if (state.mode === 'cross') texts.push($('#hero-answer').textContent);
    speakSeries(texts);
  });
  addListen('.packing-tools', copy.listenCounts, () => {
    const texts = state.counts.map((count, i) => `${$('#count-' + i).labels[0].querySelector('span').textContent}, ${count}`);
    const equations = original.flatMap((_, i) => [$('#slip-' + i).textContent, $('#match-' + i).textContent]);
    speakSeries([...texts, ...equations, $('#packing-status').textContent]);
  });
  const listenGrain = addListen('.history > div', copy.listenGrain, () => {
    speakSeries([copy.grainA, copy.grainB, copy.grainC].map(L));
  });
  $('.grain').after(listenGrain);

  function question(q, options, explain, answer = 0) {
    return { q, options, answer, explain };
  }
  const quiz = [
    question(pair('In (2, 3, 4), which number gives the height z?', '有序三元组（2，3，4）的高度 z 是哪个数？'),
      ['2', '3', '4', '9'].map(same),
      pair('Read the coordinates in x, y, z order. The third number gives z.', '坐标按 x、y、z 的顺序排列，第三个数就是 z。'), 2),
    question(pair('What is the graph of x + y + z = 9?', 'x + y + z = 9 的空间图象是什么？'),
      [pair('A point', '一个点'), pair('A plane', '一个平面'), pair('A line', '一条直线'), pair('A cube', '一个立方体')],
      pair('Every triple with sum 9 lies on the same flat surface, called a plane.', '和为 9 的所有三元组对应的点都在同一个平面上。'), 1),
    question(pair('How many points are on both A and B in the cube?', '在立方体中，同时位于 A 和 B 上的点有多少个？'),
      [pair('None', '没有'), pair('Exactly one', '恰好一个'), pair('Exactly two', '恰好两个'), pair('Infinitely many', '无数个')],
      pair('The planes meet along a line. Every point on that line satisfies both equations.', '两平面交于一条直线，线上每个点都同时满足两个方程。'), 3),
    question(pair('Subtract x − y + z = 3 from x + y + z = 9. What remains?', '用 x + y + z = 9 减去 x − y + z = 3，得到什么？'),
      ['2y = 6', '2z = 6', '2x = 12', 'y = 6'].map(same),
      pair('The x and z terms cancel. Subtracting negative y from y gives 2y, and 9 − 3 = 6.', 'x 项和 z 项都抵消了。y 减去 −y 得 2y，右边 9 − 3 = 6。')),
    question(pair('The overhead lines give x = 2 and y = 3. Find z using x + y + z = 9.', '俯视图给出 x = 2、y = 3。用 x + y + z = 9 求 z。'),
      ['2', '3', '4', '5'].map(same),
      pair('Back-substitute to get 2 + 3 + z = 9. Subtract 5 to find z = 4.', '回代得到 2 + 3 + z = 9。两边减去 5，得 z = 4。'), 2),
    question(pair('Planes A and B share a line. What if C contains the whole line?', 'A 和 B 有一条交线。如果 C 包含整条交线，方程组有几个解？'),
      [pair('Exactly one solution', '恰好一个解'), pair('Infinitely many solutions', '无数个解'), pair('Exactly three solutions', '恰好三个解'), pair('No solution', '无解')],
      pair('Every point on the line now satisfies all three equations.', '交线上的每一个点都同时满足三个方程。'), 1),
    question(pair('A and B together require y = 3. Now C requires y = 4. What follows?', 'A 和 B 要求 y = 3，C 却要求 y = 4。结果怎样？'),
      [pair('There are two solutions.', '有两个解。'), pair('Use y = 3.5.', '取 y = 3.5。'), pair('Any y works.', '任意 y 都可以。'), pair('The system has no solution.', '方程组无解。')],
      pair('A single y cannot be 3 and 4 at once. There is no point common to all three planes.', '同一个 y 不能既等于 3 又等于 4。三个平面没有公共点。'), 3),
    question(pair('Small and large crates together outnumber medium by 3. Which equation records this?', '小箱和大箱合起来比中箱多 3 个。哪个方程表示这个条件？'),
      ['x + y + z = 3', 'x + y − z = 3', 'x − y + z = 3', 'y − x − z = 3'].map(same),
      pair('Add small x and large z. Subtract medium y to get the difference of 3.', '先把小箱数 x 与大箱数 z 相加，再减中箱数 y，差为 3。'), 2),
    question(pair('The counts (1, 3, 5) satisfy slips A and B. Why are they not the solution?', '箱数（1，3，5）符合 A 和 B，为什么还不是方程组的解？'),
      [pair('They have a total above 9.', '总数超过 9。'), pair('They fail slip C.', '不符合盘点条 C。'), pair('Two counts must be equal.', '必须有两种箱子一样多。'), pair('A solution needs a negative count.', '解里必须有负数。')],
      pair('Slip C needs x + y − z = 1. With these counts, 1 + 3 − 5 = −1.', '盘点条 C 要求 x + y − z = 1。这组箱数算出来是 1 + 3 − 5 = −1。'), 1),
    question(pair('New inventory slips give x + y + z = 12, x − y + z = 4, and x + y − z = 2. Which triple fits all three?', '新的盘点条给出 x + y + z = 12，x − y + z = 4，x + y − z = 2。哪个三元组符合全部条件？'),
      ['(4, 3, 5)', '(5, 4, 3)', '(2, 4, 6)', '(3, 4, 5)'].map(same),
      pair('Subtract the second equation from the first to get 2y = 8. Add the first and third to get 2x + 2y = 14. Divide by 2 to get x + y = 7. Then y = 4 and x = 3. Use 3 + 4 + z = 12 to get z = 5.', '第一式减第二式，得 2y = 8。第一式加第三式，得 2x + 2y = 14。两边除以 2，得 x + y = 7。由此得 y = 4、x = 3。回代得 3 + 4 + z = 12，所以 z = 5。'), 3)
  ];
  const quizHost = $('#quiz');
  Lab.quiz(quizHost, quiz, { count: quiz.length });

  const spoken = value => Lab.speechNorm(value.replace(/[\p{Extended_Pictographic}️▶↺↗]/gu, ' '));
  const readParts = (element, parts) => { element.dataset.readPara = JSON.stringify(parts); };
  const quizProgress = document.createElement('small');
  quizProgress.className = 'quiz-progress';
  $('.qtext', quizHost).before(quizProgress);
  function markQuizReadouts() {
    const counter = $('.qtext > small', quizHost);
    if (counter) {
      quizProgress.textContent = counter.textContent;
      counter.remove();
    }
    quizProgress.hidden = !$('.opt', quizHost);
    $$('.quiz-progress, .qtext > span, .feedback', quizHost).forEach(element => {
      const content = spoken(element.textContent);
      if (content) {
        element.removeAttribute('data-noread');
        readParts(element, [content]);
      } else {
        element.removeAttribute('data-read-para');
      }
    });
  }
  $('.qtext', quizHost).tabIndex = -1;
  $('.feedback', quizHost).tabIndex = -1;
  $('.feedback', quizHost).setAttribute('role', 'status');
  quizHost.addEventListener('click', event => {
    if (event.target.closest('.opt')) {
      markQuizReadouts();
      $('.feedback', quizHost).focus({ preventScroll: true });
    } else if (event.target.closest('.qnext')) {
      markQuizReadouts();
      $('.qtext', quizHost).focus({ preventScroll: true });
    }
  });

  Lab.ready(() => {
    const nav = $('.lab-nav');
    document.body.addEventListener('focusin', event => {
      if (!nav || document.fullscreenElement || event.target.closest('.lab-fs-active')) return;
      if (!event.target.closest('.planes-hero, .planes-main')) return;
      const { top, bottom } = event.target.getBoundingClientRect();
      if (top < nav.getBoundingClientRect().bottom && bottom > 0) {
        event.target.scrollIntoView({ block: 'nearest' });
      }
    });
    const footerInfo = $('.lab-footer > p');
    if (footerInfo) {
      const caption = document.createElement('span');
      caption.dataset.en = copy.textbook.en;
      caption.dataset.zh = copy.textbook.zh;
      caption.textContent = L(copy.textbook);
      footerInfo.replaceChildren(caption);
    }
  });

  function renderLanguage() {
    const voiceControl = $('.lab-voice');
    if (voiceControl) {
      voiceControl.title = L(copy.voice);
      voiceControl.setAttribute('aria-label', L(copy.voice));
    }
    const themeControl = $('.lab-theme');
    if (themeControl) {
      themeControl.title = L(Lab.UI.theme);
      themeControl.setAttribute('aria-label', L(Lab.UI.theme));
    }
    $('#book-photo').alt = L(copy.bookAlt);
    updateOrbit();
    renderHero();
    renderStep();
    renderCrates();
    markQuizReadouts();
  }

  // Record fixed words and equations, including branches and folded content.
  // Values from a slider are read on demand and do not enter the prerecorded set.
  const entries = items => items.flatMap(item => [[item.en, 'en'], [item.zh, 'zh']]);
  const quizTexts = quiz.flatMap(item => [
    item.q, ...item.options, item.explain,
    pair(spoken(Lab.UI.wrong.en + item.options[item.answer].en), spoken(Lab.UI.wrong.zh + item.options[item.answer].zh))
  ]);
  const quizControl = values => Object.fromEntries(['en', 'zh'].map(lang => [
    lang, spoken(Object.entries(values.args ?? {}).reduce((text, [name, value]) =>
      text.replace('{' + name + '}', value), values.copy[lang]))
  ]));
  const total = quiz.length;
  const quizUI = [
    ...[Lab.UI.right, Lab.UI.nextQ, Lab.UI.again].map(copy => quizControl({ copy })),
    ...Array.from({ length: total }, (_, i) => quizControl({ copy: Lab.UI.q, args: { n: i + 1, t: total } })),
    ...Array.from({ length: total + 1 }, (_, s) => quizControl({ copy: Lab.UI.done, args: { s, t: total } }))
  ];
  const fixedMath = $$('[data-read-fixed], .grain td, .shelf label b').flatMap(el => {
    const parts = el.innerHTML.split(/<br\s*\/?>/i).map(Lab.speechNorm);
    if (el.matches('p')) readParts(el, parts);
    return parts.map(same);
  });
  const fixedTexts = [
    ...Object.values(copy), ...Object.values(cases).flatMap(Object.values),
    ...steps.flatMap(step => [step.title, step.text, step.end, ...step.rows.flatMap(row => [
      row.label, same(row.math), pair(row.label.en + ' ' + row.math, row.label.zh + ' ' + row.math)
    ])]),
    ...planeNames, ...[...names, ...axes, '0', '2', '3'].map(same), ...fixedMath, ...quizUI
  ];
  const plain = html => {
    const box = document.createElement('div');
    box.innerHTML = html;
    return box.textContent;
  };
  Lab.readAll(() => {
    const staticText = $$('header [data-zh], main [data-zh], .lab-footer [data-zh], header [data-zh-html], main [data-zh-html], [data-nav-zh]')
      .map(el => pair(el.dataset.en ?? plain(el.dataset.enHtml ?? el.dataset.nav ?? ''),
        el.dataset.zh ?? plain(el.dataset.zhHtml ?? el.dataset.navZh)));
    return entries([...staticText, ...fixedTexts]);
  });
  if (window.Lab && Lab.collectAll && Lab.registerPool) Lab.registerPool(entries(quizTexts));

  Lab.onLang(renderLanguage);
  renderLanguage();
})();
