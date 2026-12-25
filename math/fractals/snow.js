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
      tiny: S('The newest bumps are too small to see here. Zoom in to find them.', '新长出的小尖角太小，这里看不见。放大就能找到。'),
      again: S('Look closely. The bumps carry smaller copies of themselves.', '仔细看，每个尖角上还有更小的尖角。'),
      flat: S('Up close, the edge at this step is made of straight lines. Grow more steps to add smaller bumps.', '放大后可以看到，这一步的边是一段段直线。再长几步，会出现更小的尖角。'),
      px: S('The drawing has reached its detail limit. The numbers keep changing.', '图形已经画到显示精度的极限。只有数字还在变。'),
      moon: S('The edge is now longer than the distance to the Moon, 384,400 km. The area is still under 1.6.', '周长已经超过地月距离 384,400 千米。面积仍然小于 1.6。') };
    /* the view: middle of the picture in snowflake units (dashed circle = radius 1), and how many times it is enlarged */
    const MAXZ = 1e11, HOME = { x:0, y:0, z:1 }, L3 = Math.log(3);
    let view = { ...HOME }, box = null, near = null, glideId = 0;
    // one edge A→B subdivided to depth d; the last level's apex is raised by g. Parts outside the picture stay a plain line.
    function edge(out, ax, ay, bx, by, d, g){
      if (d === 0){ out.push(bx, by); return; }
      const hx = (ax + bx) / 2, hy = (ay + by) / 2, reach = Math.hypot(bx - ax, by - ay) * .6;
      if (hx + reach < box.l || hx - reach > box.r || hy + reach < box.t || hy - reach > box.b){ out.push(bx, by); return; }
      const tx = (bx - ax) / 3, ty = (by - ay) / 3, p1x = ax + tx, p1y = ay + ty, p3x = ax + 2 * tx, p3y = ay + 2 * ty;
      const k = d === 1 ? g : 1, mx = (p1x + p3x) / 2, my = (p1y + p3y) / 2;
      const qx = mx + (p1x + tx * .5 + ty * S60 - mx) * k, qy = my + (p1y - tx * S60 + ty * .5 - my) * k;
      edge(out, ax, ay, p1x, p1y, d - 1, g); edge(out, p1x, p1y, qx, qy, d - 1, g); edge(out, qx, qy, p3x, p3y, d - 1, g); edge(out, p3x, p3y, bx, by, d - 1, g);
    }
    // cut the outline to the box around the picture: far-off corners would be too big for the canvas to place exactly
    function clip(pts){
      for (const [k, at, sign] of [[0, box.l, 1], [0, box.r, -1], [1, box.t, 1], [1, box.b, -1]]){
        const cut = [], m = pts.length; if (!m) break;
        let px = pts[m - 2], py = pts[m - 1], pin = ((k ? py : px) - at) * sign >= 0;
        for (let i = 0; i < m; i += 2){
          const x = pts[i], y = pts[i + 1], inside = ((k ? y : x) - at) * sign >= 0;
          if (inside !== pin){ const u = k ? (at - py) / (y - py) : (at - px) / (x - px); cut.push(k ? px + (x - px) * u : at, k ? at : py + (y - py) * u); }
          if (inside) cut.push(x, y);
          px = x; py = y; pin = inside;
        }
        pts = cut;
      }
      return pts;
    }
    const radius = st => Math.min(st.w, st.h) * .395;
    const short = v => v < 9.95 ? String(+v.toFixed(1)) : IF.group(v);
    const zoomText = () => view.z >= 1e6 ? (Lab.lang === 'zh' ? (view.z >= 1e8 ? short(view.z / 1e8) + ' 亿' : short(view.z / 1e4) + ' 万') : view.z >= 1e9 ? short(view.z / 1e9) + ' billion' : short(view.z / 1e6) + ' million') : view.z < 9.95 && Math.abs(view.z - Math.round(view.z)) > .04 ? view.z.toFixed(1) : IF.group(view.z);
    function draw(st){
      const g = st.ctx, W = st.w, H = st.h, z = view.z;
      g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
      const R = radius(st) * z, X = x => W / 2 + (x - view.x) * R, Y = y => H / 2 + (y - view.y) * R, side = R * Math.sqrt(3);
      const deep = Math.log(z) / L3, maxD = Math.max(1, Math.min(Math.floor(7 + deep), Math.floor(Math.log(side / 1.1) / L3)));
      drawn = Math.min(n, maxD);
      box = { l:view.x - (W / 2 + 30) / R, r:view.x + (W / 2 + 30) / R, t:view.y - (H / 2 + 30) / R, b:view.y + (H / 2 + 30) / R };
      // only the part of the dashed circle that is in the picture
      const reach = Math.min(Math.PI, 1.6 * Math.hypot(W, H) / R), mid = z > 1 ? Math.atan2(view.y, view.x) : 0;
      g.strokeStyle = 'rgba(147,164,204,.55)'; g.lineWidth = 1.5; g.setLineDash([5, 6]); g.beginPath();
      for (let i = 0; i <= 180; i++){ const a = mid + reach * (i / 90 - 1); g.lineTo(X(Math.cos(a)), Y(Math.sin(a))); }
      g.stroke(); g.setLineDash([]);
      const P = [0, 1, 2].map(i => { const a = -Math.PI / 2 + i * 2 * Math.PI / 3; return [i ? Math.cos(a) : 0, i ? Math.sin(a) : -1]; });
      let pts = [];
      for (let i = 0; i < 3; i++){ const a = P[i], b = P[(i + 1) % 3]; edge(pts, a[0], a[1], b[0], b[1], drawn, n <= maxD ? grow : 1); }
      // the corner nearest to the middle: where the + button heads
      near = null; let best = Infinity;
      for (let i = 0; i < pts.length; i += 2){ const d = Math.hypot(pts[i] - view.x, pts[i + 1] - view.y); if (d < best){ best = d; near = [pts[i], pts[i + 1]]; } }
      pts = clip(pts);
      if (pts.length){
        g.beginPath(); for (let i = 0; i < pts.length; i += 2) g.lineTo(X(pts[i]), Y(pts[i + 1])); g.closePath();
        const shade = g.createLinearGradient(0, Y(1), 0, Y(-1));
        shade.addColorStop(0, '#3661ad'); shade.addColorStop(.58, '#7ccfe0'); shade.addColorStop(1, '#eff8d5');
        g.fillStyle = shade; g.fill(); g.lineJoin = 'round'; g.strokeStyle = C.gold; g.lineWidth = drawn - deep > 4 ? 1.2 : 2; g.stroke();
      }
      const say = z > 1.01 ? T('Zoom ×', '放大 ×') + zoomText() : T('Inside the dashed circle', '始终在虚线圆内');
      g.font = IF.font(14, z > 1.01 ? 800 : 600); g.textAlign = 'center'; g.textBaseline = 'middle';
      if (z > 1.01){ const w = g.measureText(say).width + 22; g.fillStyle = 'rgba(8,21,29,.86)'; g.beginPath(); g.roundRect(W / 2 - w / 2, H - 34, w, 26, 13); g.fill(); }
      g.fillStyle = z > 1.01 ? C.ink : C.dim; g.fillText(say, W / 2, H - (z > 1.01 ? 20 : 15), W - 12);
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
      const flat = view.z > 1.5 && radius(st) * view.z * Math.sqrt(3) / 3 ** n > 90;       // the straight pieces are long on the screen
      const say = Lab.L(flat ? SAY.flat : view.z >= 2.9 ? SAY.again : n === 0 ? SAY[0] : n >= MOON ? SAY.moon : n > drawn ? (n <= 28 ? SAY.tiny : SAY.px) : SAY.mid);
      if ($('kochSay').textContent !== say) $('kochSay').textContent = say;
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

    /* ---------- zoom: buttons, wheel, pinch, drag, keys ---------- */
    const inBtn = $('kochIn'), outBtn = $('kochOut'), allBtn = $('kochAll');
    function look(x, y, z){                                          // keep the snowflake in the picture; at ×1 it sits in the middle
      z = Math.max(1, Math.min(MAXZ, z)); if (z < 1.02 && z < view.z) z = 1;
      const far = Math.hypot(x, y), most = 1.12 * (1 - 1 / z), k = far > most ? most / far : 1;
      view = { x:x * k, y:y * k, z };
      inBtn.disabled = z >= MAXZ; outBtn.disabled = z === 1; allBtn.hidden = z === 1; cv.classList.toggle('zoomed', z > 1);
      st.redraw(); requestAnimationFrame(out);
    }
    const stop = () => { cancelAnimationFrame(glideId); glideId = 0; }, free = () => { stop(); aim = null; };
    const spot = e => { const b = cv.getBoundingClientRect(), R = radius(st) * view.z; return [view.x + (e.clientX - b.left - b.width / 2) / R, view.y + (e.clientY - b.top - b.height / 2) / R]; };
    const about = (p, f) => { const z = Math.max(1, Math.min(MAXZ, view.z * f)), k = view.z / z; look(p[0] + (view.x - p[0]) * k, p[1] + (view.y - p[1]) * k, z); };   // p stays where it is on the screen
    function glide(f, to){                                           // to: this point moves to the middle on the way
      stop(); const from = view, z1 = Math.max(1, Math.min(MAXZ, from.z * f)), t0 = performance.now(), ms = IF.reduced() ? 0 : 520;
      const step = t => {
        const u = ms ? Math.min(1, Math.max(0, t - t0) / ms) : 1, e = u * u * (3 - 2 * u), z = from.z * (z1 / from.z) ** e;
        const k = to ? from.z / z * (1 - e) : 1;
        look(to ? to[0] + (from.x - to[0]) * k : from.x, to ? to[1] + (from.y - to[1]) * k : from.y, u === 1 ? z1 : z);
        glideId = u < 1 ? requestAnimationFrame(step) : 0;
      };
      glideId = requestAnimationFrame(step);
    }
    let aim = null, goal = 1;                                                    // quick presses add up instead of restarting the same step
    const press = f => { const from = glideId ? goal : view.z; goal = Math.max(1, Math.min(MAXZ, from * f)); if (view.z === 1) aim = [0, -1]; glide(goal / view.z, f > 1 ? (aim ||= near) : null); };
    inBtn.onclick = () => press(3); outBtn.onclick = () => press(1 / 3);
    allBtn.onclick = () => { goal = 1; glide(1 / view.z); inBtn.focus({ preventScroll:true }); };
    cv.addEventListener('wheel', e => {
      if (e.deltaY > 0 && view.z === 1) return;                       // nothing left to zoom out: let the page scroll
      e.preventDefault(); free(); const d = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
      about(spot(e), Math.exp(-Math.max(-240, Math.min(240, d)) * .0032));
    }, { passive:false });
    const hands = new Map();
    const grip = () => { const v = [...hands.values()]; return v.length < 2 ? null : { clientX:(v[0].clientX + v[1].clientX) / 2, clientY:(v[0].clientY + v[1].clientY) / 2, d:Math.max(8, Math.hypot(v[0].clientX - v[1].clientX, v[0].clientY - v[1].clientY)) }; };
    cv.addEventListener('pointerdown', e => { if (e.button || hands.size > 1) return; free(); hands.set(e.pointerId, { clientX:e.clientX, clientY:e.clientY }); try { cv.setPointerCapture(e.pointerId); } catch(_){} });
    cv.addEventListener('pointermove', e => {
      const old = hands.get(e.pointerId); if (!old) return;
      const two = grip(), was = spot(two || old); hands.set(e.pointerId, { clientX:e.clientX, clientY:e.clientY });
      const now = grip() || e; if (two) about(was, now.d / two.d);
      if (view.z === 1) return; const p = spot(now); look(view.x + was[0] - p[0], view.y + was[1] - p[1], view.z);
    });
    for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(k, e => hands.delete(e.pointerId));
    cv.addEventListener('dblclick', e => { const p = spot(e); free(); glide(3, p); });
    cv.addEventListener('keydown', e => {
      const by = 40 / (radius(st) * view.z), go = { ArrowLeft:[-by, 0], ArrowRight:[by, 0], ArrowUp:[0, -by], ArrowDown:[0, by] }[e.key];
      if (go && view.z > 1){ free(); look(view.x + go[0], view.y + go[1], view.z); }
      else if (e.key === '+' || e.key === '=') press(3); else if (e.key === '-') press(1 / 3); else if (e.key === 'Home' && view.z > 1) glide(1 / view.z); else return;
      e.preventDefault();
    });
    IF.aria(inBtn, 'Zoom in on the snowflake', '放大雪花'); IF.aria(outBtn, 'Zoom out', '缩小雪花');
    look(0, 0, 1);

    IF.aria(cv, 'The Koch snowflake at the chosen step, inside a dashed circle. Plus and minus zoom, arrow keys move.', '所选步数的科赫雪花，外面是一个虚线圆。加减号缩放，方向键移动。');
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
