/* Fractals built by repeating one step: the Koch snowflake and the Sierpiński triangle (chaos game). */
(function(){
  const { $, T, C, S } = IF;
  const S60 = Math.sqrt(3) / 2, L43 = Math.log10(4 / 3), L4 = Math.log10(4);

  /* ================= Koch snowflake ================= */
  (function(){
    const cv = $('kochCv'), chart = $('kochChart'), nEl = $('kochN');
    let n = IF.reduced() ? 3 : 0, grow = 1, drawn = 2;                       // grow: 0 → 1 while the newest bumps rise
    const MOON = 73;                                      // first step whose edge (10 cm sides) passes 384,400 km
    const SAY = { 0: S('A plain triangle: 3 sides, 30 cm around.', '一个普通的三角形：3 条边，周长 30 厘米。'),
      mid: S('The perimeter grows faster than the area.', '周长增长得比面积快。'),
      px: S('The drawing has reached its detail limit. The numbers keep changing.', '图形已经画到显示精度的极限。只有数字还在变。'),
      moon: S('The edge is now longer than the distance to the Moon, 384,400 km. The area is still under 1.6.', '周长已经超过地月距离 384,400 千米。面积仍然小于 1.6。') };
    // one edge A→B subdivided to depth d; the last level's apex is raised by g
    function edge(out, ax, ay, bx, by, d, g){
      if (d === 0){ out.push(bx, by); return; }
      const tx = (bx - ax) / 3, ty = (by - ay) / 3, p1x = ax + tx, p1y = ay + ty, p3x = ax + 2 * tx, p3y = ay + 2 * ty;
      const k = d === 1 ? g : 1, mx = (p1x + p3x) / 2, my = (p1y + p3y) / 2;
      const qx = mx + (p1x + tx * .5 + ty * S60 - mx) * k, qy = my + (p1y - tx * S60 + ty * .5 - my) * k;
      edge(out, ax, ay, p1x, p1y, d - 1, g); edge(out, p1x, p1y, qx, qy, d - 1, g); edge(out, qx, qy, p3x, p3y, d - 1, g); edge(out, p3x, p3y, bx, by, d - 1, g);
    }
    function draw(st){
      const g = st.ctx, W = st.w, H = st.h;
      g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
      const R = Math.min(W, H) * .395, cx = W / 2, cy = H / 2 + R * .0, side = R * Math.sqrt(3);
      const maxD = Math.max(1, Math.min(7, Math.floor(Math.log(side / 1.1) / Math.log(3))));
      drawn = Math.min(n, maxD);
      g.strokeStyle = 'rgba(147,164,204,.55)'; g.lineWidth = 1.5; g.setLineDash([5, 6]); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke(); g.setLineDash([]);
      const P = [0, 1, 2].map(i => { const a = -Math.PI / 2 + i * 2 * Math.PI / 3; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; });
      const pts = [P[0][0], P[0][1]];
      for (let i = 0; i < 3; i++){ const a = P[i], b = P[(i + 1) % 3]; edge(pts, a[0], a[1], b[0], b[1], drawn, n <= maxD ? grow : 1); }
      g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath();
      const shade = g.createLinearGradient(0, cy+R, 0, cy-R);
      shade.addColorStop(0, '#3661ad'); shade.addColorStop(.58, '#7ccfe0'); shade.addColorStop(1, '#eff8d5');
      g.fillStyle = shade; g.fill(); g.lineJoin = 'round'; g.strokeStyle = C.gold; g.lineWidth = drawn > 4 ? 1.2 : 2; g.stroke();
      g.fillStyle = C.dim; g.font = IF.font(14); g.textAlign = 'center'; g.textBaseline = 'bottom';
      g.fillText(T('Inside the dashed circle', '始终在虚线圆内'), cx, H - 8, W - 12);
    }
    function drawChart(st){
      const g = st.ctx, W = st.w, H = st.h, l = 46, r = 16, t = 30, b = 40, pw = W - l - r, ph = H - t - b;
      g.fillStyle = C.bg2; g.fillRect(0, 0, W, H);
      const lo = 0, hi = lo + 12, YM = 6, X = s => l + (s - lo) / (hi - lo) * pw, Y = v => t + ph - v / YM * ph;
      g.font = IF.font(14); g.textBaseline = 'middle'; g.textAlign = 'right';
      for (let v = 0; v <= YM; v += 2){ g.strokeStyle = 'rgba(58,74,120,.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(l, Y(v)); g.lineTo(l + pw, Y(v)); g.stroke(); g.fillStyle = C.dim; g.fillText('×' + v, l - 6, Y(v)); }
      g.textAlign = 'center'; g.textBaseline = 'top';
      for (let s = lo; s <= hi; s += 3) g.fillText(s, X(s), t + ph + 6);
      g.fillText(T('first 12 steps', '前 12 步'), l + pw / 2, t + ph + 22);
      g.strokeStyle = C.cyan; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(l, Y(1.6)); g.lineTo(l + pw, Y(1.6)); g.stroke(); g.setLineDash([]);
      g.save(); g.beginPath(); g.rect(l - 8, t - 12, pw + 16, ph + 20); g.clip();
      const per = s => Math.pow(4 / 3, s), ar = s => 1.6 - .6 * Math.pow(4 / 9, s);
      for (const [f, col, sq] of [[ar, C.cyan, false], [per, C.gold, true]]){
        g.strokeStyle = col; g.lineWidth = 2; g.beginPath();
        for (let s = lo; s <= Math.min(n, hi); s++){ const x = X(s), y = Y(f(s)); s === lo ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
        g.fillStyle = col; for (let s = lo; s <= Math.min(n, hi); s++){ const x = X(s), v = f(s), y = Y(v); if (v > YM * 1.15) continue; g.beginPath(); sq ? g.rect(x - 4, y - 4, 8, 8) : g.arc(x, y, 4.5, 0, 7); g.fill(); }
      }
      g.restore();
      g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = IF.font(W < 320 ? 12 : 14, 700);
      g.fillStyle = C.gold; g.fillRect(l + 4, 10, 9, 9); g.fillText(T('edge length', '周长') + (per(n) > YM ? ' ↑' : ''), l + 19, 15);
      const w1 = g.measureText(T('edge length', '周长') + ' ↑').width + 36;
      g.fillStyle = C.cyan; g.beginPath(); g.arc(l + w1 + 4, 15, 4.5, 0, 7); g.fill(); g.fillText(T('area · limit ×1.6', '面积 · 极限 ×1.6'), l + w1 + 14, 15);
    }
    const st = IF.stage(cv, draw), ct = IF.stage(chart, drawChart);
    function out(){
      $('kochStep').textContent = n;
      $('kochSides').textContent = IF.big(Math.log10(3) + n * L4);
      $('kochPer').textContent = n >= 26 ? IF.group(.0003 * (4/3) ** n) + ' km' : IF.length(Math.log10(.3) + n * L43);
      $('kochArea').textContent = n >= 18 ? '≈ 1.6×' : (1.6 - .6 * Math.pow(4 / 9, n)).toFixed(6) + '×';
      $('kochSay').textContent = Lab.L(n === 0 ? SAY[0] : n >= MOON ? SAY.moon : n > drawn ? SAY.px : SAY.mid);
      nEl.value = n; nEl.setAttribute('aria-valuetext', T('step ' + n, '第 ' + n + ' 步'));
    }
    const rows = Array.from({length:7}, (_,i) => {
      const row = $('koch-rows').insertRow();
      for (const value of [i, (30*(4/3)**i).toFixed(2), (1.6-.6*(4/9)**i).toFixed(4)]) row.insertCell().textContent = value;
      return row;
    });
    function set(v, animate=false) {
      n = v;
      grow = animate && v > 0 && v <= 5 ? 0 : 1;
      st.now(); ct.redraw(); out();
      rows.forEach((row,i) => row.classList.toggle('on', i === n));
    }
    let elapsed = 0;
    const pause = IF.auto(st, 'kochPlay', dt => {
      elapsed += dt;
      if (grow < 1) { grow = Math.min(1, grow + dt*1.65); st.now(); }
      if (elapsed < (n === MOON ? 4.5 : n < 7 ? 1.65 : n <= 12 ? .8 : .95)) return;
      elapsed = 0;
      set(n >= MOON ? 0 : n < 12 || n === 72 ? n+1 : Math.min(72, n+10), true);
    });
    $('kochPlay').addEventListener('click', () => { if (grow < 1) { grow = 1; st.redraw(); } });
    function seek(v){ pause(); elapsed = 0; set(v); }
    nEl.oninput = () => seek(+nEl.value);
    $('kochNext').onclick = () => seek(n === 100 ? 0 : n+1);
    $('kochReset').onclick = () => seek(0);
    $('kochMoon').onclick = () => seek(MOON);
    set(n);
    IF.aria(cv, 'The Koch snowflake at the chosen step, inside a dashed circle.', '所选步数的科赫雪花，外面是一个虚线圆。');
    IF.aria(chart, 'Chart: the edge length keeps rising, the area levels off at 1.6 times the first triangle.', '图表：周长不断上升，面积在最初三角形的 1.6 倍处趋于平稳。');
    Lab.onLang(out);
  })();

  /* ================= Sierpiński triangle: the chaos game ================= */
  (function(){
    const cv = $('chaosCv'), box = $('chaosBox'), playBtn = $('chaosPlay'), speedEl = $('chaosSpeed'), cutEl = $('chaosCut');
    const grips = ['A', 'B', 'C'].map(k => $('corner' + k));
    const COL = [C.gold, C.cyan, C.coral], MAX = 30000;
    let trailAt = 0, corners = [[.5, .1], [.08, .89], [.92, .89]], p = [.4, .5], count = 0, playing = !IF.reduced(), cut = 0, trail = [], acc = 0;
    const dots = document.createElement('canvas'), dg = dots.getContext('2d');
    function clear(){ dg.clearRect(0, 0, dots.width, dots.height); count = 0; trailAt = 0; trail = [p.slice()]; }
    function jump(k){
      const W = dots.width, H = dots.height, ds = Math.max(1.6, W / 420);
      for (let i = 0; i < k && count < MAX; i++){
        const c = Math.random() * 3 | 0; p = [(p[0] + corners[c][0]) / 2, (p[1] + corners[c][1]) / 2]; count++;
        if (trail.length && trail.length < 9) trail.push(p.slice());
        dg.fillStyle = COL[c]; dg.fillRect(p[0] * W - ds / 2, p[1] * H - ds / 2, ds, ds);
      }
    }
    function holes(g, a, b, c, d, W, H){
      if (!d) return;
      const ab = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], bc = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2], ca = [(c[0] + a[0]) / 2, (c[1] + a[1]) / 2];
      g.moveTo(ab[0] * W, ab[1] * H); g.lineTo(bc[0] * W, bc[1] * H); g.lineTo(ca[0] * W, ca[1] * H); g.closePath();
      holes(g, a, ab, ca, d - 1, W, H); holes(g, ab, b, bc, d - 1, W, H); holes(g, ca, bc, c, d - 1, W, H);
    }
    function draw(st){
      const g = st.ctx, W = st.w, H = st.h;
      g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
      g.strokeStyle = C.faint; g.lineWidth = 1.5; g.beginPath(); corners.forEach((c, i) => i ? g.lineTo(c[0] * W, c[1] * H) : g.moveTo(c[0] * W, c[1] * H)); g.closePath(); g.stroke();
      if (cut){ g.beginPath(); holes(g, corners[0], corners[1], corners[2], cut, W, H); g.fillStyle = 'rgba(5,9,26,.82)'; g.fill(); if (cut < 5){ g.strokeStyle = 'rgba(238,243,255,.5)'; g.lineWidth = 1; g.stroke(); } }
      g.drawImage(dots, 0, 0, W, H);
      if (trail.length > 1 && count - trailAt < 600){
        g.strokeStyle = 'rgba(238,243,255,.75)'; g.lineWidth = 1.2; g.beginPath(); trail.forEach((q, i) => i ? g.lineTo(q[0] * W, q[1] * H) : g.moveTo(q[0] * W, q[1] * H)); g.stroke();
        g.fillStyle = C.ink; trail.forEach((q, i) => { g.beginPath(); g.arc(q[0] * W, q[1] * H, i ? 2.5 : 5, 0, 7); g.fill(); });
      }
      grips.forEach((b, i) => { b.style.left = corners[i][0] * 100 + '%'; b.style.top = corners[i][1] * 100 + '%'; });
    }
    const st = IF.stage(cv, draw);
    st.onsize = () => { dots.width = cv.width; dots.height = cv.height; const k = count; clear(); jump(k); out(); };
    function out(){
      $('chaosCount').textContent = IF.group(count);
      $('chaosCutN').textContent = cut;
      const rate = IF.group(10 ** +speedEl.value);
      $('chaosRate').textContent = rate;
      speedEl.setAttribute('aria-valuetext', rate);
      cutEl.setAttribute('aria-valuetext', T('cut ' + cut + ' times', '挖 ' + cut + ' 次'));
    }
    let hold = 0, lastUpdate = 0;
    const loop = IF.loop(st, (dt,now) => {
      if (count >= MAX) {
        hold += dt;
        if (hold < 2.5) return;
        hold = 0; clear();
      }
      acc += dt * Math.pow(10, +speedEl.value); const k = Math.floor(acc); acc -= k;
      if (k) jump(Math.min(k, 4000));
      if (k) st.now();
      if (now >= lastUpdate || count === MAX) { out(); lastUpdate = now + 150; }
    });
    function setPlay(on){ playing = on; IF.playLabel(playBtn, playing, 'Play', '播放'); playing ? loop.start() : loop.stop(); }
    playBtn.onclick = () => setPlay(!playing);
    $('chaosOne').onclick = () => { setPlay(false); if (count >= MAX) clear(); if (!trail.length || trail.length >= 9 || count - trailAt >= 600){ trail = [p.slice()]; trailAt = count; } jump(1); st.redraw(); out(); };
    IF.motion.addEventListener('change', () => setPlay(false));
    speedEl.oninput = out;
    $('chaosBatch').onclick = () => { setPlay(false); if (count >= MAX) clear(); jump(2500); st.redraw(); out(); };
    $('chaosClear').onclick = () => { setPlay(false); clear(); st.redraw(); out(); };
    cutEl.oninput = () => { cut = +cutEl.value; st.redraw(); out(); };
    // tap the picture: drop the jumping point there
    cv.addEventListener('click', e => { const r = cv.getBoundingClientRect(); p = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; clear(); jump(1); st.redraw(); out(); });
    // corners: drag, or focus and use the arrow keys
    grips.forEach((b, i) => {
      let id = null;
      const move = (x, y) => { corners[i] = [Math.max(.08, Math.min(.92, x)), Math.max(.1, Math.min(.9, y))]; clear(); if (!playing) jump(8000); st.redraw(); out(); };
      b.addEventListener('pointerdown', e => { id = e.pointerId; try { b.setPointerCapture(id); } catch(_){} e.preventDefault(); });
      b.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const r = box.getBoundingClientRect(); move((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); });
      const end = e => { if (e.pointerId === id) id = null; };
      b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
      b.addEventListener('keydown', e => { const d = { ArrowLeft: [-.02, 0], ArrowRight: [.02, 0], ArrowUp: [0, -.02], ArrowDown: [0, .02] }[e.key]; if (!d) return; e.preventDefault(); move(corners[i][0] + d[0], corners[i][1] + d[1]); });
      IF.aria(b, 'Corner ' + b.textContent + '. Drag it, or use the arrow keys.', '顶点 ' + b.textContent + '。可以拖动，也可以用方向键移动。');
    });
    IF.aria(cv, 'Dots jumping halfway toward random corners build the Sierpiński triangle. Click to choose the starting point.', '点不断朝随机顶点跳一半，渐渐拼出谢尔宾斯基三角形。点击画面可以选起点。');
    Lab.onLang(() => { out(); IF.playLabel(playBtn, playing, 'Play', '播放'); });
    st.fit(); clear(); if (!playing) jump(12000); st.redraw(); out(); setPlay(playing);
  })();
})();
