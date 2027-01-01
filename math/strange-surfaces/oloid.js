/* Part 4: the oloid. Two circles of radius 1, one in the plane z = 0 around (0, -1/2), one in the plane x = 0 around (0, 1/2).
   Straight lines of length √3 join them; together they are the whole skin. The same lines, laid flat one after another,
   give the print on the floor, so the rolling, the print and the area all come from one calculation. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const readings = [];
  const pair = (en, zh) => { const words = { en, zh }; readings.push(words); return words; };
  const live = (en, zh) => ({ en, zh });   // numbers that change: browser voice only
  const L = words => Lab.L(words);
  const put = (id, words) => { const node = $(id), text = L(words); if (node.dataset.shown !== text) { node.dataset.shown = text; node.textContent = text; } };
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const TAU = 2 * Math.PI, LONG = Math.sqrt(3);

  // ---------- Geometry ----------
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const l = Math.hypot(...a); return a.map(v => v / l); };
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  // line number f of the skin, f from 0 to 1 once around
  function line(f) {
    const t = -TAU / 3 * Math.cos(TAU * f), c = Math.cos(t), q = Math.sqrt(Math.max(0, 1 + 2 * c)) / (1 + c);
    const a = [Math.sin(t), -.5 - c, 0], b = [0, .5 - c / (1 + c), Math.sin(TAU * f) < 0 ? -q : q], along = unit(sub(b, a));
    let out = unit(cross(along, [Math.cos(t), Math.sin(t), 0]));
    if (dot(out, a) < 0) out = out.map(v => -v);
    return { a, b, along, out };
  }
  const N = 720, lines = Array.from({ length: N + 1 }, (_, i) => line(i / N));
  const gap = (p, q) => Math.hypot(...sub(p, q));
  const tri = (p, q, r) => Math.hypot(...cross(sub(q, p), sub(r, p))) / 2;
  // the same lines laid flat on the floor, [x, z]
  function beside(p, q, dp, dq) {
    const dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz), x = (dp * dp - dq * dq + l * l) / (2 * l), h = Math.sqrt(Math.max(0, dp * dp - x * x));
    return [p[0] + (dx * x + dz * h) / l, p[1] + (dz * x - dx * h) / l];
  }
  const flat = [{ a: [0, 0], b: [LONG, 0], done: 0 }];
  for (let i = 0; i < N; i++) {
    const r = lines[i], s = lines[i + 1], { a: p, b: q, done } = flat[i];
    const a = beside(p, q, gap(s.a, r.a), gap(s.a, r.b)), b = beside(a, q, gap(s.b, s.a), gap(s.b, r.b));
    flat.push({ a, b, done: done + tri(r.a, r.b, s.a) + tri(r.b, s.a, s.b) });
  }
  const SKIN = flat[N].done, STEP = -flat[N].a[1];   // 4π, and how far one turn goes

  // one color wheel for the skin and for its print
  const wheel = [[86, 190, 184], [244, 200, 104], [235, 128, 96], [158, 128, 206], [86, 190, 184]].map(c => c.map(v => v / 255));
  const color = f => { const k = clamp(f, 0, 1) * 4, i = Math.min(3, Math.floor(k)); return mix(wheel[i], wheel[i + 1], k - i); };
  const css = (f, alpha = 1) => `rgb(${color(f).map(v => Math.round(v * 255)).join(' ')} / ${alpha})`;

  // ---------- State ----------
  const S = {
    build: { p: calm.matches ? 1 : 0, run: !calm.matches, wait: 0, yaw: .62, pitch: .32, seen: false },
    roll: { shape: 'oloid', f: calm.matches ? 1 : 0, run: !calm.matches, wait: 0, yaw: 0, pitch: .5, seen: false }
  };
  window.OloidState = S;
  const PLAY = pair('▶ Play', '▶ 播放'), PAUSE = pair('Ⅱ Pause', 'Ⅱ 暂停');
  const STAGES = [
    pair('Two circles of the same size. Each one will pass through the center of the other.', '两个一样大的圆。每个圆都要穿过另一个圆的圆心。'),
    pair('Stretch straight strings from one circle to the other. Every string has the same length.', '从一个圆拉直线到另一个圆。每根线都一样长。'),
    pair('Cover the strings with a tight skin.', '沿着这些线，紧紧包上一层皮。'),
    pair('This is an oloid. Drag it to look from every side.', '这就是奥洛德体。拖动它，从各个方向看看。')
  ];
  const NOTES = {
    oloid: pair('The oloid lies on a whole straight line. As it rolls, the next line comes down, then the next. After one turn every line has had its turn, so the whole skin is printed on the floor.', '奥洛德体用一整条直线贴着地面。滚动时，下一条线接着贴上去，再下一条又贴上去。滚完一圈，每条线都轮到了，整张皮都印在地上。'),
    ball: pair('A ball is round in every direction, so it rests on a single point. One turn prints only a thin line. The rest of its skin never touches the floor.', '球往哪个方向都是弯的，只用一个点碰地。滚一圈只印出一条细线，其余的皮都没有碰到地面。'),
    can: pair('The side of a can lies on a straight line too, and one turn prints it all. Its two round ends never touch the floor. They are one third of the skin of this can.', '罐子的侧面也是用一条直线贴着地面，滚一圈就全印出来。两个圆底一直碰不到地面，它们占这个罐子表面的三分之一。')
  };
  const FAR = live('The picture needs an internet connection to load.', '图形需要联网才能显示。');
  const turnOf = { oloid: STEP, ball: TAU, can: TAU };
  const printed = (shape, f) => {
    if (shape === 'ball') return 0;
    if (shape === 'can') return f * 2 / 3;
    const k = f * N, i = Math.min(N - 1, Math.floor(k));
    return (flat[i].done + (flat[i + 1].done - flat[i].done) * (k - i)) / SKIN;
  };

  function labels() {
    const { build: b, roll: r } = S;
    put('ol-build-play', b.run ? PAUSE : PLAY); put('ol-roll-play', r.run ? PAUSE : PLAY);
    $('ol-build-range').value = b.p * 100; $('ol-roll-range').value = r.f * 100;
    put('ol-build-note', STAGES[b.p < .25 ? 0 : b.p < .58 ? 1 : b.p < .97 ? 2 : 3]);
    const part = Math.round(printed(r.shape, r.f) * 100);
    put('ol-roll-part', r.shape === 'ball' ? live('a thin line', '一条细线') : live(part + '%', part + '%'));
    put('ol-roll-note', NOTES[r.shape]);
    for (const key of Object.keys(NOTES)) $('ol-shape-' + key).setAttribute('aria-pressed', key === r.shape);
  }

  // ---------- 3D ----------
  let T = null, renderer = null, build = null, roll = null;
  const views = {};
  function mesh(points, normals, colors, index, material) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(points.flat(), 3));
    if (normals) g.setAttribute('normal', new T.Float32BufferAttribute(normals.flat(), 3));
    if (colors) g.setAttribute('color', new T.Float32BufferAttribute(colors.map(c => new T.Color().setRGB(...c, T.SRGBColorSpace).toArray()).flat(), 3));
    if (index) g.setIndex(index);
    return new T.Mesh(g, material);
  }
  const strip = (count, solid) => Array.from({ length: count }, (_, i) => solid ? [2 * i, 2 * i + 2, 2 * i + 1, 2 * i + 1, 2 * i + 2, 2 * i + 3] : [2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2]).flat();   // solid: the front of each triangle faces outward
  function skin(material) {
    return mesh(lines.flatMap(l => [l.a, l.b]), lines.flatMap(l => [l.out, l.out]), lines.flatMap((_, i) => [color(i / N), color(i / N)]), strip(N, true), material);
  }
  const arcs = [0, 1].map(k => Array.from({ length: 121 }, (_, i) => { const t = (i / 120 - .5) * TAU * 2 / 3; return k ? [0, .5 + Math.cos(t), Math.sin(t)] : [Math.sin(t), -.5 - Math.cos(t), 0]; }));
  function tube(points, radius, material, closed) { return new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)), closed), 160, radius, 8, closed), material); }

  function lights(scene, shadow) {
    scene.add(new T.HemisphereLight(0xffffff, 0x3a4a58, 1.7));
    const sun = new T.DirectionalLight(0xffffff, 2.3); sun.position.set(5, 9, 1.5); scene.add(sun);
    if (shadow) { sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 25 }); sun.shadow.bias = -.002; scene.add(sun.target); }
    return sun;
  }
  function makeBuild() {
    const scene = new T.Scene(), all = new T.Group(); lights(scene); scene.add(all); all.rotation.z = -Math.PI / 2;
    const ring = k => Array.from({ length: 120 }, (_, i) => { const t = TAU * i / 120; return k ? [0, .5 + Math.cos(t), Math.sin(t)] : [Math.sin(t), -.5 - Math.cos(t), 0]; });
    const pieces = [0, 1].map(k => {
      const g = new T.Group(), tint = k ? 0xf4c868 : 0x7fd6d0;
      const disc = new T.Mesh(new T.CircleGeometry(1, 72), new T.MeshStandardMaterial({ color: tint, transparent: true, opacity: .34, side: T.DoubleSide, depthWrite: false, roughness: .7 }));
      if (k) disc.rotation.y = Math.PI / 2; disc.position.y = k ? .5 : -.5;
      const center = new T.Mesh(new T.SphereGeometry(.05, 16, 12), new T.MeshStandardMaterial({ color: tint })); center.position.y = k ? .5 : -.5;
      g.add(disc, tube(ring(k), .022, new T.MeshStandardMaterial({ color: tint, roughness: .5 }), true), center); all.add(g);
      return g;
    });
    const every = 10, ends = []; for (let i = 0; i < N; i += every) ends.push(...lines[i].a, ...lines[i].b);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(ends, 3));
    const strings = new T.LineSegments(g, new T.LineBasicMaterial({ color: 0xf3f7fa, transparent: true, opacity: .8 })); all.add(strings);
    const cover = skin(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .55, transparent: true, opacity: .9 })); all.add(cover);
    return { scene, camera: new T.PerspectiveCamera(32, 1, .1, 60), update() {
      const p = S.build.p, join = clamp(p / .22, 0, 1), e = join * join * (3 - 2 * join);
      pieces[1].position.y = 1.5 * (1 - e); pieces[0].position.y = -.5 * (1 - e);
      strings.geometry.setDrawRange(0, 2 * Math.round(clamp((p - .25) / .33, 0, 1) * N / every));
      strings.visible = p > .25 && p < .99;
      const k = clamp((p - .58) / .38, 0, 1); cover.visible = k > 0; cover.geometry.setDrawRange(0, 6 * Math.round(k * N));
    }, aim(camera, view) {
      const far = 5.9 * Math.max(1, 1.25 / camera.aspect);
      camera.position.set(far * Math.sin(view.yaw) * Math.cos(view.pitch), far * Math.sin(view.pitch), far * Math.cos(view.yaw) * Math.cos(view.pitch)); camera.lookAt(0, 0, 0);
    } };
  }
  function makeRoll() {
    const scene = new T.Scene(); const sun = lights(scene, true);
    const floor = new T.Mesh(new T.PlaneGeometry(60, 60), new T.MeshStandardMaterial({ color: 0x2a4052, roughness: 1 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -.012; floor.receiveShadow = true; scene.add(floor);
    const paper = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshStandardMaterial({ color: 0xf2eee2, roughness: 1 })); paper.rotation.x = -Math.PI / 2; paper.position.y = -.006; paper.receiveShadow = true; scene.add(paper);
    const up = n => Array.from({ length: n }, () => [0, 1, 0]);
    const ink = () => new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: T.DoubleSide });
    const printOf = (edge, count) => { const m = mesh(edge.flatMap(([a, b]) => [[a[0], 0, a[1]], [b[0], 0, b[1]]]), up(2 * count + 2), edge.flatMap((_, i) => [color(i / count), color(i / count)]), strip(count), ink()); m.receiveShadow = true; scene.add(m); return m; };
    const straight = half => Array.from({ length: 121 }, (_, i) => [[-half, -TAU * i / 120], [half, -TAU * i / 120]]);
    const solid = new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, side: T.DoubleSide }), plain = new T.MeshStandardMaterial({ color: 0xc9d3da, roughness: .6 });
    const cast = o => { o.traverse(m => { m.castShadow = true; }); scene.add(o); return o; };

    const oloid = new T.Group(); oloid.add(skin(solid)); arcs.forEach(a => oloid.add(tube(a, .012, new T.MeshStandardMaterial({ color: 0x3b4a55 }))));
    oloid.matrixAutoUpdate = false; cast(oloid);
    // ball and can turn around the x axis; the color tells when a place touches the floor
    const around = (half, r) => { const pts = [], nor = [], col = []; for (let i = 0; i <= 120; i++) { const t = TAU * i / 120, n = [0, -Math.cos(t), -Math.sin(t)]; for (const x of [-half, half]) { pts.push([x, r * n[1], r * n[2]]); nor.push(n); col.push(color(i / 120)); } } return mesh(pts, nor, col, strip(120, true), solid); };
    const ball = new T.Group(); ball.add(new T.Mesh(new T.SphereGeometry(1, 64, 40), plain), around(.035, 1.003)); cast(ball);
    const can = new T.Group(); can.add(around(1, 1)); for (const s of [1, -1]) { const end = new T.Mesh(new T.CircleGeometry(1, 72), plain); end.rotation.y = s * Math.PI / 2; end.position.x = s; can.add(end); } cast(can);
    const bodies = { oloid, ball, can }, prints = { oloid: printOf(flat.map(({ a, b }) => [a, b]), N), ball: printOf(straight(.035), 120), can: printOf(straight(1), 120) };

    const place = new T.Matrix4(), body = new T.Matrix4(), V = a => new T.Vector3(...a);
    function setOloid(f) {
      const { a, along, out } = line(Math.min(f, .999999)), k = f * N, i = Math.min(N - 1, Math.floor(k)), p = mix(flat[i].a, flat[i + 1].a, k - i), q = mix(flat[i].b, flat[i + 1].b, k - i);
      const dir = unit([q[0] - p[0], 0, q[1] - p[1]]), down = [0, -1, 0];
      place.makeBasis(V(dir), V(down), V(cross(dir, down)));
      body.makeBasis(V(along), V(out), V(cross(along, out))).transpose();
      place.multiply(body); const at = V(a).applyMatrix4(place); place.setPosition(p[0] - at.x, -at.y, p[1] - at.z);
      oloid.matrix.copy(place); oloid.matrixWorldNeedsUpdate = true;
    }
    return { scene, camera: new T.PerspectiveCamera(32, 1, .1, 80), update() {
      const { shape, f } = S.roll;
      for (const key in bodies) { bodies[key].visible = prints[key].visible = key === shape; }
      if (shape === 'oloid') setOloid(f); else { bodies[shape].position.set(0, 1, -TAU * f); bodies[shape].rotation.x = -TAU * f; }
      const count = shape === 'oloid' ? N : 120; prints[shape].geometry.setDrawRange(0, 6 * Math.round(f * count));
      const long = turnOf[shape]; paper.scale.set(4.2, long + 2.6, 1); paper.position.set(.1, -.006, -long / 2);
      sun.position.set(5, 9, 1.5 - long / 2); sun.target.position.set(0, 0, -long / 2);
    }, aim(camera, view) {
      const long = turnOf[S.roll.shape], far = (long + 2.8) / 2 / Math.tan(16 * Math.PI / 180) / Math.min(camera.aspect, 2.1) + .9, c = [.1, .35, -long / 2];
      camera.position.set(c[0] + far * Math.cos(view.yaw) * Math.cos(view.pitch), c[1] + far * Math.sin(view.pitch), c[2] + far * Math.sin(view.yaw) * Math.cos(view.pitch)); camera.lookAt(...c);
    } };
  }
  function show(name) {
    const canvas = $(`ol-${name}-canvas`), w = canvas.clientWidth, h = canvas.clientHeight, made = views[name];
    if (!made || !w || !h) return;
    const dense = Math.min(2, devicePixelRatio || 1), wide = Math.round(w * dense), high = Math.round(h * dense);
    if (canvas.width !== wide || canvas.height !== high) { canvas.width = wide; canvas.height = high; }
    renderer.setPixelRatio(1); renderer.setSize(wide, high, false);
    made.camera.aspect = w / h; made.camera.updateProjectionMatrix(); made.update(); made.aim(made.camera, S[name]);
    renderer.render(made.scene, made.camera);
    const g = canvas.getContext('2d'); g.clearRect(0, 0, wide, high); g.drawImage(renderer.domElement, 0, 0);
  }
  let loading = false;
  async function load() {
    if (loading) return; loading = true;
    try {
      T = await import('../mobius-strip/three.module.js');
      renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power', preserveDrawingBuffer: true });
      renderer.setClearColor(0, 0); renderer.outputColorSpace = T.SRGBColorSpace; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
      views.build = makeBuild(); views.roll = makeRoll(); redraw();
    } catch (error) { console.warn('Oloid view:', error); for (const id of ['ol-build-miss', 'ol-roll-miss']) { $(id).hidden = false; put(id, FAR); } }
  }
  function redraw() { labels(); show('build'); show('roll'); drawFlat(); }

  // ---------- The skin laid flat, and four circles ----------
  function drawFlat() {
    const canvas = $('ol-flat-canvas'), w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    const dense = Math.min(2, devicePixelRatio || 1); canvas.width = Math.round(w * dense); canvas.height = Math.round(h * dense);
    const g = canvas.getContext('2d'); g.setTransform(dense, 0, 0, dense, 0, 0); g.clearRect(0, 0, w, h);
    const tall = w < 520;   // phone: circles below the skin
    const k = tall ? Math.min(w / 5.4, h / 8.4) : Math.min(w / 10.6, h / 4.5), cx = tall ? w / 2 : w / 2 - 2.35 * k, cy = tall ? 1.75 * k : h / 2;
    const at = ([x, z]) => [cx + (-z - STEP / 2) * k, cy + (x - .156) * k];
    for (let i = 0; i < N; i += 4) { const p = [flat[i].a, flat[i].b, flat[i + 4].b, flat[i + 4].a].map(at); g.fillStyle = g.strokeStyle = css((i + 2) / N); g.lineWidth = .8; g.beginPath(); p.forEach(([x, y], j) => j ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); g.stroke(); }
    const ox = tall ? w / 2 : w / 2 + 3.05 * k, oy = tall ? 6.15 * k : h / 2, r = k;
    g.fillStyle = '#f4f7fb'; g.font = `800 ${Math.round(.6 * k)}px Nunito, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (tall) g.fillText('=', w / 2, 3.74 * k); else g.fillText('=', w / 2 + .62 * k, h / 2);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, y], i) => { g.fillStyle = css(i / 4); g.beginPath(); g.arc(ox + x * r * 1.04, oy + y * r * 1.04, r, 0, TAU); g.fill(); });
  }
  const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
  function sizes() {
    const r = $('ol-radius').valueAsNumber, cm2 = v => live(number.format(v) + ' cm²', number.format(v) + ' 平方厘米'), cm3 = v => live(number.format(v) + ' cm³', number.format(v) + ' 立方厘米');
    put('ol-radius-value', live(r + ' cm', r + ' 厘米'));
    put('ol-skin-o', cm2(4 * Math.PI * r * r)); put('ol-skin-b', cm2(4 * Math.PI * r * r));
    put('ol-space-o', cm3(3.0524184684 * r ** 3)); put('ol-space-b', cm3(4 / 3 * Math.PI * r ** 3));
  }

  // ---------- Controls ----------
  function drag(name, low, high) {
    const canvas = $(`ol-${name}-canvas`), view = S[name]; let from = null;
    const turn = (dx, dy) => { view.yaw += name === 'build' ? -dx : dx; view.pitch = clamp(view.pitch + dy, low, high); show(name); };
    canvas.addEventListener('pointerdown', e => { from = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', e => { if (!from) return; turn((e.clientX - from[0]) * .008, (e.clientY - from[1]) * .006); from = [e.clientX, e.clientY]; });
    for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, () => { from = null; });
    canvas.addEventListener('keydown', e => { const step = { ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, .1], ArrowDown: [0, -.1] }[e.key]; if (step) { e.preventDefault(); turn(...step); } });
  }
  function controls() {
    const { build: b, roll: r } = S;
    $('ol-build-play').onclick = () => { b.run = !b.run; b.wait = 0; if (b.run && b.p >= 1) b.p = 0; redraw(); };
    $('ol-roll-play').onclick = () => { r.run = !r.run; r.wait = 0; if (r.run && r.f >= 1) r.f = 0; redraw(); };
    $('ol-build-range').oninput = e => { b.run = false; b.p = e.target.value / 100; labels(); show('build'); };
    $('ol-roll-range').oninput = e => { r.run = false; r.f = e.target.value / 100; labels(); show('roll'); };
    for (const key of Object.keys(NOTES)) $('ol-shape-' + key).onclick = () => { r.shape = key; r.f = calm.matches ? 1 : 0; r.run = !calm.matches; r.wait = 0; labels(); show('roll'); };
    $('ol-radius').oninput = sizes;
    drag('build', -1.4, 1.4); drag('roll', .12, 1.45);
    for (const name of ['build', 'roll']) { const canvas = $(`ol-${name}-canvas`); new IntersectionObserver(([e]) => { S[name].seen = e.isIntersecting; }).observe(canvas); new ResizeObserver(() => show(name)).observe(canvas); }
    new ResizeObserver(drawFlat).observe($('ol-flat-canvas'));
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); load(); } }, { rootMargin: '900px' }); near.observe($('oloid'));
  }
  let last = 0;
  function tick(now) {
    const dt = Math.min(60, now - last); last = now;
    const { build: b, roll: r } = S;
    if (T && !document.hidden) {
      if (b.run && b.seen) { if (b.p < 1) b.p = Math.min(1, b.p + dt / 9000); else { b.wait += dt; b.yaw += dt * .0006; if (b.wait > 6000) { b.wait = 0; b.p = 0; } } labels(); show('build'); }
      if (r.run && r.seen) { if (r.f < 1) r.f = Math.min(1, r.f + dt / 7500); else { r.wait += dt; if (r.wait > 3500) { r.wait = 0; r.f = 0; } } labels(); show('roll'); }
    }
    requestAnimationFrame(tick);
  }

  // ---------- Quiz ----------
  const ask = (q, right, a, b, c, explain) => ({ q, options: [right, a, b, c], answer: 0, explain });
  const QUIZ = [
    ask(pair('Two circles make an oloid. Where does each circle pass?', '奥洛德体由两个圆做成。每个圆从哪里穿过？'),
      pair('Through the center of the other circle', '穿过另一个圆的圆心'), pair('Only along the edge of the other circle', '只碰到另一个圆的边'), pair('Far outside the other circle', '远在另一个圆外面'), pair('It lies flat on the other circle', '平放在另一个圆上'),
      pair('The centers are one radius apart, so each rim runs through the other center.', '两个圆心相距一个半径，所以每个圆的边正好经过另一个圆心。')),
    ask(pair('Which shape prints its whole skin on the floor in one turn?', '哪个形状滚一圈，就把整张皮都印在地上？'),
      pair('The oloid', '奥洛德体'), pair('The ball', '球'), pair('The can', '罐子'), pair('None of them', '都不行'),
      pair('The oloid’s skin is made of straight lines, and each line gets its turn on the floor.', '奥洛德体的皮由许多直线组成，每条线都会轮流贴到地面。')),
    ask(pair('Why does a ball print only a thin line?', '球为什么只印出一条细线？'),
      pair('It rests on a single point', '它只用一个点碰地'), pair('It is too heavy', '它太重了'), pair('It rolls too fast', '它滚得太快'), pair('It has no skin', '它没有表面'),
      pair('A ball curves in every direction, so only one point touches at a time.', '球往哪个方向都是弯的，每一刻只有一个点碰地。')),
    ask(pair('One circle has an area of 20 square centimeters. How large is the skin of the oloid made from two such circles?', '一个圆的面积是 20 平方厘米。用两个这样的圆做出的奥洛德体，表面积是多少？'),
      pair('80 cm²', '80 平方厘米'), pair('40 cm²', '40 平方厘米'), pair('20 cm²', '20 平方厘米'), pair('160 cm²', '160 平方厘米'),
      pair('The skin is as large as four of the circles: 4 × 20 = 80.', '表面积等于四个圆的面积：4 × 20 = 80。')),
    ask(pair('An oloid and a ball have the same radius. What is true?', '一个奥洛德体和一个球半径相同。下面哪句话对？'),
      pair('Same skin, but the ball has more space inside', '表面积一样大，球里面的空间更多'), pair('Same skin and same space inside', '表面积和里面的空间都一样'), pair('The oloid has more skin', '奥洛德体的表面积更大'), pair('The oloid has more space inside', '奥洛德体里面的空间更多'),
      pair('Both skins are 4πr². The oloid holds about 3.05 × r³ and the ball about 4.19 × r³.', '两者的表面积都是 4πr²。奥洛德体的体积约 3.05 × r³，球约 4.19 × r³。'))
  ];
  function register() {
    const plain = html => { const box = document.createElement('template'); box.innerHTML = html; return box.content.textContent; };
    const fixed = [...document.querySelectorAll('.ol-part :is(.gh-hero, .ol-main) :is([data-zh], [data-zh-html])')].map(el => ({
      en: el.dataset.enHtml ? plain(el.dataset.enHtml) : el.dataset.en || el.textContent, zh: el.dataset.zhHtml ? plain(el.dataset.zhHtml) : el.dataset.zh }));
    const list = texts => texts.flatMap(({ en, zh }) => [[en.trim(), 'en'], [zh.trim(), 'zh']]);
    Lab.readAll(() => list([...fixed, ...readings]));
    if (Lab.collectAll) Lab.registerPool(list(QUIZ.map(({ options }) => ({ en: Lab.UI.wrong.en + options[0].en, zh: Lab.UI.wrong.zh + options[0].zh }))));
  }
  Lab.ready(() => {
    register(); controls();
    Lab.quiz($('ol-quiz'), QUIZ, { count: QUIZ.length });
    Lab.onLang(() => { sizes(); redraw(); });
    requestAnimationFrame(tick);
  });
})();
