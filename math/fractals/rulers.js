/* Measuring roughness: (1) walk a ruler round the coast of Great Britain (Richardson's dividers), (2) count boxes. */
(function(){
  const { $, T, C, S } = IF;
  const RAW = window.IF_COAST || [];
  let coast = []; for (let i = 0; i < RAW.length; i += 2) coast.push([RAW[i], RAW[i + 1]]);
  { let s = 0; coast.forEach((p, i) => { if (p[0] + p[1] < coast[s][0] + coast[s][1]) s = i; }); coast = coast.slice(s).concat(coast.slice(1, s + 1)); }   // start at the south-west tip
  const BX = [-205, 330], BY = [-510, 472];             // km box around the island

  /* log–log plot shared by both benches: pts = [[x, y, label]], fit = {m, b} */
  function plot(st, o){
    const g = st.ctx, W = st.w, H = st.h, l = 70, r = 16, t = 14, b = 44, pw = W - l - r, ph = H - t - b;
    g.fillStyle = C.bg2; g.fillRect(0, 0, W, H);
    const X = v => l + (v - o.x[0]) / (o.x[1] - o.x[0]) * pw, Y = v => t + ph - (v - o.y[0]) / (o.y[1] - o.y[0]) * ph;
    g.font = IF.font(14); g.lineWidth = 1;
    g.textAlign = 'center'; g.textBaseline = 'top';
    for (const [v, s] of o.xt){ g.strokeStyle = 'rgba(58,74,120,.7)'; g.beginPath(); g.moveTo(X(v), t); g.lineTo(X(v), t + ph); g.stroke(); g.fillStyle = C.dim; g.fillText(s, X(v), t + ph + 5); }
    g.fillText(o.xl, l + pw / 2, t + ph + 24);
    g.textAlign = 'right'; g.textBaseline = 'middle';
    for (const [v, s] of o.yt){ g.strokeStyle = 'rgba(58,74,120,.7)'; g.beginPath(); g.moveTo(l, Y(v)); g.lineTo(l + pw, Y(v)); g.stroke(); g.fillStyle = C.dim; g.fillText(s, l - 6, Y(v)); }
    g.save(); g.translate(10,t+ph/2); g.rotate(-Math.PI/2); g.textAlign='center'; g.fillStyle=C.ink;
    g.fillText(o.yl,0,0); g.restore();
    g.save(); g.beginPath(); g.rect(l, t, pw, ph); g.clip();
    if (o.fit){ g.strokeStyle = C.cyan; g.lineWidth = 2; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(X(o.x[0]), Y(o.fit.m * o.x[0] + o.fit.b)); g.lineTo(X(o.x[1]), Y(o.fit.m * o.x[1] + o.fit.b)); g.stroke(); g.setLineDash([]); }
    g.restore();
    for (const p of o.pts){ g.fillStyle = p[2] ? C.ink : C.gold; g.beginPath(); g.arc(X(p[0]), Y(p[1]), p[2] ? 7 : 5, 0, 7); g.fill(); if (p[2]){ g.fillStyle = C.gold; g.beginPath(); g.arc(X(p[0]), Y(p[1]), 4.5, 0, 7); g.fill(); } }
    if (!o.pts.length){ g.fillStyle = C.dim; g.textAlign = 'center'; g.fillText(o.empty, l + pw / 2, t + ph / 2, pw); }
  }

  /* ================= 1. the ruler walk ================= */
  (function(){
    const cv = $('coastCv'), pl = $('coastPlot'), rEl = $('coastRuler'), goBtn = $('coastWalk');
    const RULERS = [400, 200, 100, 50, 25, 12.5, 6.25];
    const done = {};                                       // ruler index → {steps, len, path}
    let ri = 0, path = null, shownSteps = 0, walking = false, hold = 0;
    const land = document.createElement('canvas');
    const SAY = { idle: S('The dashed circle marks one ruler length.', '虚线圆的半径就是尺长。'),
      more: S('Try a shorter ruler. Does the coast get longer?', '换一把更短的尺子。海岸线变长了吗？'),
      fit: S('The points lie near a line. Subtract the slope from 1 to estimate D.', '这些点大致落在一条直线上。用 1 减去斜率来估算维数。') };
    function walk(r){
      const out = [coast[0]]; let cur = coast[0], j = 0, t0 = 0, steps = 0; const r2 = r * r;
      for (;;){
        let hit = false;
        for (; j < coast.length - 1; j++, t0 = 0){
          const a = coast[j], b = coast[j + 1], dx = b[0] - a[0], dy = b[1] - a[1], fx = a[0] - cur[0], fy = a[1] - cur[1];
          const A = dx * dx + dy * dy; if (!A) continue;
          const B = 2 * (fx * dx + fy * dy), D = B * B - 4 * A * (fx * fx + fy * fy - r2); if (D < 0) continue;
          const t = (-B + Math.sqrt(D)) / (2 * A);          // where this segment leaves the circle of radius r round cur
          if (t > t0 + 1e-12 && t <= 1){ cur = [a[0] + t * dx, a[1] + t * dy]; out.push(cur); steps++; t0 = t; hit = true; break; }
        }
        if (!hit) break;
      }
      const e = coast[coast.length - 1], rem = Math.hypot(e[0] - cur[0], e[1] - cur[1]) / r; out.push(e);
      return { steps, len: (steps + rem) * r, path: out };
    }
    function draw(st){
      const g = st.ctx, W = st.w, H = st.h, pad = 16;
      g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
      const s = Math.min((W - 2 * pad) / (BX[1] - BX[0]), (H - 2 * pad) / (BY[1] - BY[0])), ox = (W - s * (BX[1] - BX[0])) / 2, oy = (H - s * (BY[1] - BY[0])) / 2;
      const X = x => ox + (x - BX[0]) * s, Y = y => oy + (BY[1] - y) * s;
      if (land.width !== cv.width || land.height !== cv.height){                      // the island is drawn once per size
        land.width = cv.width; land.height = cv.height; const lg2 = land.getContext('2d'); lg2.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
        lg2.beginPath(); coast.forEach((p, i) => i ? lg2.lineTo(X(p[0]), Y(p[1])) : lg2.moveTo(X(p[0]), Y(p[1]))); lg2.closePath();
        lg2.fillStyle = '#215262'; lg2.fill(); lg2.strokeStyle = 'rgba(147,164,204,.8)'; lg2.lineWidth = 1; lg2.stroke();
      }
      g.drawImage(land, 0, 0, W, H);
      if (path){
        const k = Math.min(path.length - 1, Math.floor(shownSteps));
        g.strokeStyle = C.gold; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath();
        for (let i = 0; i <= k; i++) i ? g.lineTo(X(path[i][0]), Y(path[i][1])) : g.moveTo(X(path[0][0]), Y(path[0][1]));
        g.stroke();
        if (path.length < 140){ g.fillStyle = C.gold; for (let i = 0; i <= k; i++){ g.beginPath(); g.arc(X(path[i][0]), Y(path[i][1]), 3, 0, 7); g.fill(); } }
        const c = path[k]; g.strokeStyle = C.ink; g.lineWidth = 1; g.setLineDash([3, 4]); g.beginPath(); g.arc(X(c[0]), Y(c[1]), RULERS[ri] * s, 0, 7); g.stroke(); g.setLineDash([]);
      }
      // scale bar = the ruler
      const bw = RULERS[ri] * s, bx = W - pad - Math.max(bw, 104), by = H - pad - 6;
      g.strokeStyle = C.gold; g.lineWidth = 3; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + bw, by); g.stroke();
      g.fillStyle = C.ink; g.font = IF.font(14, 700); g.textAlign = 'left'; g.textBaseline = 'bottom'; g.fillText(T('ruler ', '尺长 ') + RULERS[ri] + ' km', bx, by - 6);
      g.fillStyle = C.ink; g.beginPath(); g.arc(X(coast[0][0]), Y(coast[0][1]), 4, 0, 7); g.fill();
      g.fillStyle = C.dim; g.font = IF.font(14); g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(T('start', '起点'), X(coast[0][0]) + 8, Y(coast[0][1]) - 4);
    }
    const lg = Math.log10;
    function drawPlot(st){
      const pts = Object.keys(done).map(i => [lg(RULERS[i]), lg(done[i].len), +i === ri]);
      const fit = pts.length >= 3 ? IF.slope(pts) : null;
      plot(st, { x: [lg(4.5), lg(650)], y: [lg(1500), lg(9000)], pts, fit,
        xt: [[lg(6.25), '6.25'], [lg(25), '25'], [lg(100), '100'], [lg(400), '400']], yt: [[lg(2000), '2,000'], [lg(4000), '4,000'], [lg(8000), '8,000']],
        yl: T('length (km)', '总长（千米）'), xl: T('ruler length, km (log scale)', '尺长（千米，对数刻度）'), empty: T('Your measurements appear here', '你量出的结果会画在这里') });
    }
    const st = IF.stage(cv, draw), ps = IF.stage(pl, drawPlot);
    function out(){
      const d = done[ri], n = Object.keys(done).length;
      $('coastR').textContent = RULERS[ri] + ' km';
      $('coastSteps').textContent = path ? IF.group(Math.min(path.length-2, Math.floor(shownSteps))) : '–';
      $('coastLen').textContent = d && !walking ? IF.group(d.len) + ' km' : path ? IF.group(Math.floor(shownSteps)*RULERS[ri]) + ' km' : '–';
      const pts = Object.keys(done).map(i => [lg(RULERS[i]), lg(done[i].len)]), fit = pts.length >= 3 ? IF.slope(pts) : null;
      $('coastD').textContent = fit ? (1 - fit.m).toFixed(2) : T('needs 3 rulers', '需要 3 把尺子');
      $('coastSay').textContent = Lab.L(n === 0 ? SAY.idle : n < 3 ? SAY.more : SAY.fit);
      rEl.setAttribute('aria-valuetext', RULERS[ri] + ' km');
    }
    const walks = RULERS.map(walk);
    const reset = () => { for (const key in done) delete done[key]; };
    function select(index, animate) {
      ri = index; rEl.value = ri; hold = 0;
      path = walks[ri].path; walking = animate;
      shownSteps = walking ? 0 : path.length - 1;
      if (!walking) done[ri] = walks[ri];
      st.redraw(); ps.redraw(); out();
    }
    const pause = IF.auto(st, 'coastPlay', dt => {
      if (!path) select(0,true);
      if (!walking) {
        hold += dt;
        if (hold < (ri === 6 ? 4 : 1.4)) return;
        if (ri === 6) reset();
        select((ri+1)%7, true);
        return;
      }
      const last = Math.floor(shownSteps);
      shownSteps += dt * (path.length - 1) / 2.7;
      if (shownSteps >= path.length - 1) {
        shownSteps = path.length - 1; walking = false;
        done[ri] = walks[ri]; ps.redraw();
      }
      if (Math.floor(shownSteps) !== last) { st.now(); out(); }
    });
    const manual = index => { pause(); select(index,false); };
    rEl.oninput = () => manual(+rEl.value);
    goBtn.onclick = () => manual(ri);
    $('coastShorter').onclick = () => manual((ri+1)%7);
    $('coastClear').onclick = () => { pause(); reset(); path = null; walking = false; ri = 0; rEl.value = 0; st.redraw(); ps.redraw(); out(); };
    if (IF.reduced()) Object.assign(done,walks);
    select(IF.reduced() ? 4 : 0, !IF.reduced());
    IF.aria(cv, 'Outline of Great Britain. A ruler of the chosen length is stepped round the coast.', '大不列颠岛的轮廓。所选长度的尺子沿海岸一步步量过去。');
    IF.aria(pl, 'Chart of measured coast length against ruler length, both on log scales.', '图表：量出的海岸线长度随尺长的变化，两个坐标轴都是对数刻度。');
    Lab.onLang(out);
  })();

  /* ================= 2. box counting ================= */
  (function(){
    const cv = $('boxCv'), pl = $('boxPlot'), kEl = $('boxSize');
    const S60 = Math.sqrt(3) / 2, KMAX = 7;
    const SHAPES = {
      square: { exact: 2, poly: () => [] },
      line: { exact: 1, name: ['Straight line', '直线'], poly: () => [[[0,.515],[1,.515]]] },
      koch: { exact: Math.log(4) / Math.log(3), name: ['Koch curve', '科赫曲线'], poly: () => { const out = [[.02, .66]];
        (function seg(ax, ay, bx, by, d){ if (!d){ out.push([bx, by]); return; } const tx = (bx - ax) / 3, ty = (by - ay) / 3, p1x = ax + tx, p1y = ay + ty, p3x = ax + 2 * tx, p3y = ay + 2 * ty, qx = p1x + tx * .5 + ty * S60, qy = p1y - tx * S60 + ty * .5;
          seg(ax, ay, p1x, p1y, d - 1); seg(p1x, p1y, qx, qy, d - 1); seg(qx, qy, p3x, p3y, d - 1); seg(p3x, p3y, bx, by, d - 1); })(.02, .66, .98, .66, 6); return [out]; } },
      sier: { exact: Math.log(3) / Math.log(2), name: ['Sierpiński triangle', '谢尔宾斯基三角形'], poly: () => { const out = [];
        (function tri(a, b, c, d){ if (!d){ out.push([a, b, c, a]); return; } const ab = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], bc = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2], ca = [(c[0] + a[0]) / 2, (c[1] + a[1]) / 2];
          tri(a, ab, ca, d - 1); tri(ab, b, bc, d - 1); tri(ca, bc, c, d - 1); })([.5, .983 - .966 * S60], [.017, .983], [.983, .983], 7); return out; } },
      coast: { exact: null, name: ['Coast of Britain', '不列颠海岸'], poly: () => { const s = .96 / (BY[1] - BY[0]), ox = .5 - s * (BX[0] + BX[1]) / 2; return [coast.map(p => [ox + p[0] * s, .02 + (BY[1] - p[1]) * s])]; } }
    };
    // Split each segment at each grid line. Its midpoint between crossings identifies the occupied cell.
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
        if (crossings[i] === crossings[i-1]) continue;
        const t = (crossings[i - 1] + crossings[i]) / 2;
        const cx = Math.min(n - 1, Math.floor((x + dx * t) * n));
        const cy = Math.min(n - 1, Math.floor((y + dy * t) * n));
        touched.add(cy * n + cx);
      }
    }
    const cache = {};
    function build(id){
      if (cache[id]) return cache[id];
      const polys = SHAPES[id].poly(), grids = [];
      for (let k = 1; k <= KMAX; k++){ const n = 1 << k, cells = new Uint8Array(n * n); let N = 0;
        const touched = new Set();
        for (const p of polys) for (let i=1; i<p.length; i++) markSegment(touched,n,p[i-1],p[i]);
        for (const cell of touched) cells[cell] = 1;
        if (id === "square") cells.fill(1);
        N = id === "square" ? n*n : touched.size;
        grids[k] = { n, cells, N }; }
      return cache[id] = { polys, grids };
    }
    let shape = 'koch', k = 1;
    const seen = {};
    const SAY = { one: S('One size gives a rough answer. Measure more sizes for a slope.', '只量一种格子，结果很粗略。多量几种，才能求斜率。'),
      slope: S('The slope of the dashed line is the measured dimension.', '虚线的斜率，就是量出来的维数。') };
    function draw(st){
      const g = st.ctx, W = st.w, H = st.h, sz = Math.min(W, H) - 16, ox = (W - sz) / 2, oy = (H - sz) / 2, d = build(shape), G = d.grids[k], n = G.n, c = sz / n;
      g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(114,214,234,.26)';
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (G.cells[y * n + x]) g.fillRect(ox + x * c, oy + y * c, c, c);
      if (n <= 64){ g.strokeStyle = n <= 16 ? 'rgba(147,164,204,.45)' : 'rgba(147,164,204,.22)'; g.lineWidth = 1; g.beginPath();
        for (let i = 0; i <= n; i++){ const v = Math.round(i * c) + .5; g.moveTo(ox + v, oy); g.lineTo(ox + v, oy + sz); g.moveTo(ox, oy + v); g.lineTo(ox + sz, oy + v); } g.stroke(); }
      if (n <= 32){ g.strokeStyle = C.cyan; g.lineWidth = 1; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (G.cells[y * n + x]) g.strokeRect(ox + x * c + .5, oy + y * c + .5, c - 1, c - 1); }
      g.strokeStyle = C.gold; g.lineWidth = 1.4; g.lineJoin = 'round'; g.beginPath();
      for (const p of d.polys) p.forEach((q, i) => i ? g.lineTo(ox + q[0] * sz, oy + q[1] * sz) : g.moveTo(ox + q[0] * sz, oy + q[1] * sz));
      g.stroke();
      g.strokeStyle = C.dim; g.lineWidth = 1.5; g.strokeRect(ox + .5, oy + .5, sz - 1, sz - 1);
    }
    const fitOf = () => { const d = build(shape), pts = [...seen[shape]].sort((a, b) => a - b).map(i => [i, Math.log2(d.grids[i].N)]); return { pts, fit: pts.length >= 2 ? IF.slope(pts) : null }; };
    function drawPlot(st){
      const { pts, fit } = fitOf();
      plot(st, { x: [.4, 7.6], y: [0, 15], pts: pts.map(p => [p[0], p[1], p[0] === k]), fit,
        xt: [1, 3, 5, 7].map(i => [i, String(1 << i)]), yt: [[0, '1'], [5, '32'], [10, '1,024'], [15, '32,768']],
        yl:'N', xl: T('1/r (log scale)', '1/r（对数刻度）'), empty: '' });
    }
    const st = IF.stage(cv, draw), ps = IF.stage(pl, drawPlot);
    function out(){
      const d = build(shape), G = d.grids[k], { pts, fit } = fitOf(), ex = SHAPES[shape].exact;
      $('boxR').textContent = '1/' + G.n;
      $('boxN').textContent = IF.group(G.N);
      $('boxRatio').textContent = 'log ' + IF.group(G.N) + ' ÷ log ' + G.n + ' ≈ ' + (Math.log(G.N) / Math.log(G.n)).toFixed(2);
      $('boxD').textContent = fit ? fit.m.toFixed(2) + T(' from ' + pts.length + ' sizes', '（用了 ' + pts.length + ' 种格子）') : '–';
      $('boxExact').textContent = ex ? ex.toFixed(3) : T('Varies by scale', '随尺度而变');
      $('boxSay').textContent = Lab.L(fit ? SAY.slope : SAY.one);
      kEl.value = k; kEl.setAttribute('aria-valuetext', T('box size 1/' + G.n, '格子边长 1/' + G.n));
      document.querySelectorAll('[data-shape]').forEach(b => { const on = b.dataset.shape === shape; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    }
    const refresh = () => { st.redraw(); ps.redraw(); out(); };
    const all = () => new Set([1,2,3,4,5,6,7]);
    let elapsed = 0;
    function select(value, id=shape) {
      k = value; shape = id; elapsed = 0;
      (seen[shape] ||= new Set()).add(k);
      refresh();
    }
    const pause = IF.auto(st, 'boxPlay', dt => {
      elapsed += dt;
      if (elapsed < (k === KMAX ? 3.5 : 1.4)) return;
      if (k < KMAX) select(k+1);
      else {
        const ids = Object.keys(SHAPES);
        const id = ids[(ids.indexOf(shape)+1)%ids.length];
        seen[id] = new Set(); select(1,id);
      }
    });
    kEl.oninput = () => { pause(); select(+kEl.value); };
    $('boxHalve').onclick = () => { pause(); select(k%KMAX+1); };
    $('boxAll').onclick = () => { pause(); seen[shape] = all(); refresh(); };
    document.querySelectorAll('[data-shape]').forEach(b => b.onclick = () => {
      pause(); shape = b.dataset.shape; seen[shape] = all(); select(k);
    });
    seen[shape] = IF.reduced() ? all() : new Set();
    select(IF.reduced() ? 4 : 1);
    IF.aria(cv, 'A shape under a grid. Boxes that touch the shape are shaded.', '盖着方格的图形。碰到图形的格子被涂上了颜色。');
    IF.aria(pl, 'Chart of the number of boxes against magnification 1/r, both on log scales.', '图表：格子数随放大倍数 1/r 的变化，两个坐标轴都是对数刻度。');
    Lab.onLang(out);
  })();
})();
