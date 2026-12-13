/* Mandelbrot explorer: progressive worker rendering, exact BigInt centre, perturbation for deep zoom (mandel-core.js).
   The picture on screen is always the last finished image, moved and scaled at once; sharp strips replace it as they arrive. */
(function(){
  const { $, T, S } = IF;
  const stage = $('mbStage'), cv = $('mbCv'), ctx = cv.getContext('2d');
  const PM = 512, TWO = Math.pow(2, PM);                        // centre: fixed point with 512 fractional bits
  const toFix = x => BigInt(Math.round(x * TWO)), fromFix = b => Number(b) / TWO;
  const HOME = { x: -0.6, y: 0, span: 3.4 }, CAP = 100; let MINSPAN = 3.4e-100, atHome = true;   // deepest view: about 10^100 times
  const BUDGET = 820000;                                         // backing pixels at most
  let cx = toFix(HOME.x), cy = toFix(HOME.y), span = HOME.span;  // span: width of the view in the plane
  let bw = 0, bh = 0, visible = false, boost = 1, gen = 0, dirty = true;
  const mk = () => { const c = document.createElement('canvas'); return { cv: c, g: c.getContext('2d'), cx, cy, span, ok: false }; };
  let base = mk(), work = mk(), tmp = mk();
  let job = null;                                                // the render in progress
  let dive = null, atomic = false;                               // dive: {rate, cap}
  const tmpCv = document.createElement('canvas'), tmpG = tmpCv.getContext('2d');

  /* ---------- workers (made when the section first comes near the screen) ---------- */
  let workers = null, idle = [], refCache = null;
  function boot(){
    if (workers) return;
    workers = [];
    const n = Math.max(1, Math.min(6, (navigator.hardwareConcurrency || 4) - 1));
    try { for (let i = 0; i < n; i++){ const w = new Worker('fractals/mandel-worker.js'); w.onmessage = e => onMsg(w, e.data); w.onerror = () => {
        if (!workers.includes(w)) return;
        workers.forEach(item => item.terminate());
        workers = []; idle = [];
        startRender();
      }; workers.push(w); } } catch(e){ workers = []; }
    idle = workers.slice();
  }
  /* ---------- drawing the layers ---------- */
  function place(g, L){
    const s = L.span / span; if (s > 400 || s < 1 / 400) return;
    const dx = fromFix(L.cx - cx) / span * bw, dy = -fromFix(L.cy - cy) / span * bw, w = bw * s, h = bh * s;
    g.drawImage(L.cv, bw / 2 + dx - w / 2, bh / 2 + dy - h / 2, w, h);
  }
  function paintTo(g){
    g.fillStyle = '#090e2c'; g.fillRect(0, 0, bw, bh);
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    if (base.ok) place(g, base);
    if (work.ok && (!atomic || ready())) place(g, work);
  }
  // in a dive a finished frame is held back until the view has zoomed in far enough to match it
  const ready = () => work.done && work.span >= span * .985;
  let raf = 0;
  const show = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; paintTo(ctx); }); };

  /* ---------- rendering ---------- */
  const maxIterFor = () => Math.min(400000, Math.round((320 + 150 * Math.max(0, Math.log2(HOME.span / span))) * boost));
  function startRender(){
    if (!bw || !visible || document.hidden){ dirty = true; return; }
    clearTimeout(renderT); boot(); gen++; dirty = false;
    // keep what is on screen as the new base layer, in the coordinates of this view
    tmp.cv.width = bw; tmp.cv.height = bh; paintTo(tmp.g); [base, tmp] = [tmp, base]; base.cx = cx; base.cy = cy; base.span = span; base.ok = true;
    // while a dive is moving, frames may be drawn a little smaller so that they keep up; a still view is always full size
    const q = dive && frameMs > 420 ? Math.max(.55, Math.sqrt(420 / frameMs)) : 1, rw = Math.max(64, Math.round(bw * q)), rh = Math.max(36, Math.round(bh * q));
    // a dive frame is computed for where the zoom will be when the frame is finished, so it arrives sharp
    const rs = dive ? Math.max(HOME.span / 10**dive.cap, span * Math.exp(-dive.rate * Math.min(1.5, (lastJob ? lastJob.ms : 300) / 1000 + .05))) : span;
    work.cv.width = rw; work.cv.height = rh; work.cx = cx; work.cy = cy; work.span = rs; work.ok = true; work.done = false;
    const px = rs / rw, pert = px < 4e-13, maxIter = maxIterFor();
    const strips = [], hgt = pert || maxIter > 3000 ? 8 : 16;
    for (let y = 0; y < rh; y += hgt) strips.push({ y0: y, y1: Math.min(rh, y + hgt), step: 1 });
    strips.sort((a, b) => Math.abs(a.y0 + hgt / 2 - rh / 2) - Math.abs(b.y0 + hgt / 2 - rh / 2));
    const coarse = [];
    if (!atomic) for (let y = 0; y < rh; y += 64) coarse.push({ y0: y, y1: Math.min(rh, y + 64), step: 4 });
    job = { gen, px, pert, maxIter, w: rw, h: rh, q, queue: coarse.concat(strips), total: strips.length, got: 0, maxed: 0, rows: new Uint8Array(rh), t0: performance.now(), cx: fromFix(cx), cy: fromFix(cy) };
    status();
    if (pert){
      const P = Math.min(PM, 64 + 32 * Math.ceil(Math.log2(1 / px) / 32));
      const key = cx + '|' + cy;
      if (refCache && refCache.key === key && refCache.P >= P && (refCache.len > maxIter || refCache.len < refCache.maxIter)){ job.ref = refCache; sendRef(); probeFirst(); }
      else if (workers.length) workers[0].postMessage({ type: 'ref', gen, cx: cx.toString(), cy: cy.toString(), PM, P, maxIter });
      else { const sh = BigInt(PM - P), o = MBCore.refOrbit(cx >> sh, cy >> sh, P, maxIter); refCache = Object.assign(o, { key, P, maxIter }); job.ref = refCache; probeFirst(); }
    } else probeFirst();
  }
  // a sparse sample of the view first: it sets the colour scale for this picture
  const tileJob = s => ({ w: job.w, h: job.h, y0: s.y0, y1: s.y1, step: s.step, px: job.px, maxIter: job.maxIter, pert: job.pert, cx: job.cx, cy: job.cy, base: job.base, spread: job.spread, probe: s.probe });
  function probeFirst(){
    const s = { y0: 0, y1: job.h, step: Math.max(8, Math.round(job.w / 44)), probe: true };
    if (workers.length && idle.length){ const w = idle.pop(); job.probing = w; w.postMessage({ type: 'tile', gen: job.gen, job: tileJob(s) }); }
    else if (!workers.length) scale(MBCore.tile(tileJob(s), job.ref).nus);
    else { const g0 = job.gen; setTimeout(() => { if (job && job.gen === g0 && job.base == null && !job.probing) probeFirst(); }, 8); }
  }
  function scale(nus){
    const v = Array.from(nus).filter(x => x >= 0).sort((a, b) => a - b);
    if (v.length){ job.base = v[Math.floor(v.length * .04)]; job.spread = Math.max(1.5, v[Math.floor(v.length * .5)] - job.base); } else { job.base = 0; job.spread = 8; }
    pump();
  }
  function sendRef(){ for (const w of workers) w.postMessage({ type: 'setref', zr: job.ref.zr, zi: job.ref.zi, len: job.ref.len }); }
  function pump(){
    if (!job || job.base == null) return;
    if (!workers.length){ slice(); return; }
    while (idle.length && job.queue.length){ const w = idle.pop(), s = job.queue.shift();
      w.postMessage({ type: 'tile', gen: job.gen, job: tileJob(s) }); }
  }
  function onMsg(w, m){
    if (m.type === 'ref'){
      if (!job || m.gen !== job.gen) return;
      refCache = { zr: m.zr, zi: m.zi, len: m.len, key: cx + '|' + cy, P: Math.min(PM, 64 + 32 * Math.ceil(Math.log2(1 / job.px) / 32)), maxIter: job.maxIter };
      job.ref = refCache; sendRef(); probeFirst(); return;
    }
    if (m.type === 'probe'){ idle.push(w); if (job && m.gen === job.gen) scale(m.nus); else if (job) pump(); return; }
    if (m.type === 'tile'){ idle.push(w); if (job && m.gen === job.gen){ land(m); pump(); } else if (job) pump(); }
  }
  function land(m){
    const img = new ImageData(m.buf, m.cols, m.rows);
    if (m.step === 1){ work.g.putImageData(img, 0, m.y0); job.rows.fill(1, m.y0, m.y1); job.got++; job.maxed += m.maxed; }
    else {
      let fresh = false; for (let y = m.y0; y < m.y1; y++) if (!job.rows[y]){ fresh = true; break; }
      if (fresh){ tmpCv.width = m.cols; tmpCv.height = m.rows; tmpG.putImageData(img, 0, 0);
        work.g.save(); work.g.beginPath(); for (let y = m.y0; y < m.y1; y++) if (!job.rows[y]) work.g.rect(0, y, job.w, 1); work.g.clip();
        work.g.imageSmoothingEnabled = true; work.g.drawImage(tmpCv, 0, m.y0, m.cols * 4, m.rows * 4); work.g.restore(); }
    }
    if (job.got >= job.total){
      work.done = true; const j = job; job = null; j.ms = performance.now() - j.t0; lastJob = j; frameMs = j.ms / (j.q * j.q);
      // a dive target has no interior near it: pixels that ran out of steps mean the picture needs more of them
      if (dive && Math.log10(HOME.span / span) > 5 && j.maxed > j.w * j.h * .004 && boost < 16){ boost *= 2; startRender(); }
    }
    show(); status();
  }
  /* main-thread fallback when workers are unavailable: a few rows at a time */
  let slicing = false;
  function slice(){
    if (slicing || !job) return; slicing = true;
    const run = () => { slicing = false; if (!job || job.base == null || !job.queue.length) return;
      const s = job.queue.shift(), g0 = job.gen, rows = s.step === 1 ? 2 : 16;
      if (s.y1 - s.y0 > rows){ job.queue.unshift({ y0: s.y0 + rows, y1: s.y1, step: s.step }); s.y1 = s.y0 + rows; if (s.step === 1) job.total++; }
      const t = MBCore.tile(tileJob(s), job.ref);
      if (job && job.gen === g0) land({ buf: t.buf, cols: t.cols, rows: t.rows, y0: s.y0, y1: s.y1, step: s.step, maxed: t.maxed });
      if (job && job.base != null){ slicing = true; setTimeout(run, 0); } };
    setTimeout(run, 0);
  }
  let lastJob = null, renderT = 0, frameMs = 0;
  const later = (ms = 90) => { clearTimeout(renderT); renderT = setTimeout(startRender, ms); };

  /* ---------- view changes ---------- */
  function setView(nx, ny, ns, now){
    cx = nx; cy = ny; span = Math.max(MINSPAN, Math.min(HOME.span, ns)); atHome = false;
    show(); readout();
    if (now) startRender(); else { if (job){ gen++; job = null; } later(); }
  }
  // zoom by f about the backing pixel (sx, sy)
  function zoomAt(sx, sy, f, now){
    const px = span / bw, ns = Math.max(MINSPAN, Math.min(HOME.span, span / f)), k = 1 - ns / span;
    setView(cx + toFix((sx - bw / 2) * px * k), cy - toFix((sy - bh / 2) * px * k), ns, now);
  }
  const panBy = (dx, dy) => { const px = span / bw; setView(cx - toFix(dx * px), cy + toFix(dy * px), span); };
  let anim = 0;
  function glide(sx, sy, f){                                     // short eased zoom, then render
    cancelAnimationFrame(anim); stopDive();
    if (IF.reduced() || !visible){ zoomAt(sx, sy, f, true); return; }
    const t0 = performance.now(), lf = Math.log(f); let done = 0;
    const step = t => { if (!visible) return; const u = Math.min(1, (t - t0) / 260), e = u * (2 - u), d = e - done; done = e; zoomAt(sx, sy, Math.exp(lf * d)); if (u < 1) anim = requestAnimationFrame(step); else { clearTimeout(renderT); startRender(); } };
    anim = requestAnimationFrame(step);
  }

  /* ---------- readouts ---------- */
  const magEl = $('mbMag'), statEl = $('mbStatus'), scaleEl = $('mbScale');
  const ST = { sharp: S('Sharp.', '画面已清晰。'), work: S('Sharpening…', '正在变清晰……'), dive: S('Diving along the boundary.', '正在沿边界下潜。'), cap: S('This is as deep as the page goes. The set itself has no bottom.', '页面只能放大到这里。集合本身没有尽头。') };
  const BIGS = [[Math.log10(9.46e20), 'wider than the Milky Way, about 100,000 light-years across', '比银河系还宽。银河系的直径约 10 万光年'],
    [Math.log10(9.46e15), 'wider than a light-year', '比 1 光年还宽'],
    [-9, '', '']];
  let shown = '';
  function readout(){
    const lg = Math.log10(HOME.span / span), key = lg.toFixed(lg < 6 ? 2 : 1) + Lab.lang;
    if (key === shown) return; shown = key;
    magEl.textContent = '×' + (lg < 6 ? Number(Math.pow(10,lg).toPrecision(3)).toLocaleString('en-US') : IF.sci(lg));
    const m = lg - 1, row = BIGS.find(r => m >= r[0]);
    scaleEl.textContent = lg < .02 ? T('Imagine the original window is 10 cm wide.', '假设最初的视野宽 10 厘米。')
      : T('The first 10 cm picture would now be ' + IF.length(m) + ' wide' + (row[1] ? ', ' + row[1] : '') + '.', '最初 10 厘米宽的图，现在会有 ' + IF.length(m) + ' 宽' + (row[2] ? '，' + row[2] : '') + '。');
  }
  function status(){
    const deep = span <= MINSPAN * 1.01;
    if (dive){ statEl.textContent = Lab.L(ST.dive); return; }
    if (job) statEl.textContent = Lab.L(ST.work) + ' ' + Math.round(job.got / job.total * 100) + '%';
    else statEl.textContent = Lab.L(deep ? ST.cap : ST.sharp) + (lastJob ? T(' Up to ' + IF.group(lastJob.maxIter) + ' steps per point.', '每个点最多算 ' + IF.group(lastJob.maxIter) + ' 步。') : '');
  }

  /* ---------- dives: endless zoom on a point where the pattern repeats ---------- */
  // Complex fixed-point Newton's method for a Misiurewicz point (z_{k+p} = z_k) or the centre of a small copy (z_p = 0).
  function refine(t){
    if (t.c) return t.c;
    const P = BigInt(PM), mul = (a, b) => (a * b) >> P;
    let cr = toFix(t.guess[0]), ci = toFix(t.guess[1]);
    const one = 1n << P;
    for (let it = 0; it < 12; it++){
      let zr = 0n, zi = 0n, dr = 0n, di = 0n, kr = 0n, ki = 0n, kdr = 0n, kdi = 0n;
      const n = (t.k || 0) + t.p;
      for (let i = 0; i < n; i++){
        if (i === t.k){ kr = zr; ki = zi; kdr = dr; kdi = di; }
        const ndr = 2n * (mul(zr, dr) - mul(zi, di)) + one, ndi = 2n * (mul(zr, di) + mul(zi, dr));
        const nzr = mul(zr, zr) - mul(zi, zi) + cr, nzi = 2n * mul(zr, zi) + ci;
        zr = nzr; zi = nzi; dr = ndr; di = ndi;
      }
      const fr = zr - kr, fi = zi - ki, gr = dr - kdr, gi = di - kdi, den = mul(gr, gr) + mul(gi, gi);
      if (den === 0n) break;
      cr -= ((mul(fr, gr) + mul(fi, gi)) << P) / den; ci -= ((mul(fi, gr) - mul(fr, gi)) << P) / den;
    }
    return t.c = [cr, ci];
  }
  const TOURS = window.IF_TOURS = {
    pinwheel: { k: 14, p: 2, guess: [-0.8295904472270412, 0.2359104574698496], cap: 30 },
    seahorse: { k: 23, p: 2, guess: [-0.77568377, 0.13646737], cap: 30 },
    baby: { k: 0, p: 3, guess: [-1.7548776662466927, 0], cap: 1.72 }
  };
  const loop = { id: 0, last: 0 };
  let paused = null, inView = false, initial = true;
  const next = { pinwheel:'seahorse', seahorse:'baby', baby:'pinwheel' };
  function diveStep(t){
    loop.id = 0; if (!dive || !visible || document.hidden) return;
    const dt = loop.last ? Math.min(.05, (t - loop.last) / 1000) : 0; loop.last = t;
    if (visible && !document.hidden){
      const best = ready() ? work.span : base.span, blur = best / span, brake = Math.max(0, Math.min(1, (2.6 - blur) / .8));
      const lg = Math.log10(HOME.span / span);
      if (lg >= dive.cap - 1e-10) {
        dive.hold += dt;
        if (dive.hold >= 3) { startDive(next[dive.id]); return; }
        loop.id = requestAnimationFrame(diveStep); return;
      }
      span = Math.max(HOME.span / 10**dive.cap, span * Math.exp(-dive.rate * brake * dt));
      paintTo(ctx); readout();
      if (!job && (!work.done || ready() && work.span / span > 1.04)) startRender();
    }
    loop.id = requestAnimationFrame(diveStep);
  }
  function resume(config) {
    dive = config; paused = null; atomic = true; loop.last = 0;
    if (visible && !loop.id) loop.id = requestAnimationFrame(diveStep);
    buttons(); status();
  }
  function startDive(id){
    const t = TOURS[id], c = refine(t);
    cancelAnimationFrame(anim); clearTimeout(renderT); boost = 1;
    atomic = false; atHome = false; cx = c[0]; cy = c[1];
    span = HOME.span * (id === 'baby' ? 1 : .6);
    dive = null; startRender(); readout();
    resume({rate: Math.log(2)/1.25, cap:t.cap, hold:0, id});
  }
  function stopDive(remember = false){
    paused = remember ? dive || paused : null;
    if (!dive) { buttons(); return; }
    dive = null; atomic = false; cancelAnimationFrame(loop.id); loop.id = 0;
    startRender(); buttons();
  }
  function buttons(){
    IF.playLabel($('mbStop'),!!dive,'Play','播放');
    document.querySelectorAll('[data-tour]').forEach(b => { const on = !!dive && dive.id === b.dataset.tour; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
  }

  /* ---------- input ---------- */
  const toB = (e, r) => [(e.clientX - r.left) / r.width * bw, (e.clientY - r.top) / r.height * bh];
  const ptrs = new Map(); let gesture = null, moveMode = false;
  const canDrag = e => e.pointerType !== 'touch' || moveMode || stage.classList.contains('lab-fs-active');
  cv.addEventListener('pointerdown', e => {
    if (e.button) return;
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.size === 1) gesture = { x0: e.clientX, y0: e.clientY, t0: performance.now(), moved: false, drag: canDrag(e) };
    else if (gesture) gesture.moved = true;
    if (gesture && gesture.drag){ try { cv.setPointerCapture(e.pointerId); } catch(_){} }
  });
  cv.addEventListener('pointermove', e => {
    const p = ptrs.get(e.pointerId); if (!p || !gesture) return;
    const r = cv.getBoundingClientRect(), k = bw / r.width;
    if (ptrs.size === 1){
      if (!gesture.moved && Math.hypot(e.clientX - gesture.x0, e.clientY - gesture.y0) > 6){ gesture.moved = true; if (gesture.drag) stopDive(); }
      if (gesture.moved && gesture.drag) panBy((e.clientX - p.x) * k, (e.clientY - p.y) * k);
    } else if (ptrs.size === 2 && gesture.drag){
      const o = [...ptrs.entries()].find(([id]) => id !== e.pointerId)[1];
      const d0 = Math.hypot(p.x - o.x, p.y - o.y), d1 = Math.hypot(e.clientX - o.x, e.clientY - o.y);
      const mx = ((e.clientX + o.x) / 2 - r.left) * k, my = ((e.clientY + o.y) / 2 - r.top) * k;
      stopDive(); panBy((e.clientX - p.x) * k / 2, (e.clientY - p.y) * k / 2); if (d0 > 8) zoomAt(mx, my, d1 / d0);
    }
    p.x = e.clientX; p.y = e.clientY;
  });
  const up = e => {
    if (!ptrs.has(e.pointerId)) return; ptrs.delete(e.pointerId);
    if (e.type === 'pointerup' && gesture && !gesture.moved && ptrs.size === 0 && performance.now() - gesture.t0 < 500){ const b = toB(e, cv.getBoundingClientRect()); glide(b[0], b[1], 2.5); }
    if (ptrs.size === 0) gesture = null;
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => {                              // the wheel zooms only after the picture has been clicked (focused)
    if (document.activeElement !== cv) return;
    e.preventDefault(); stopDive(); const b = toB(e, cv.getBoundingClientRect()); zoomAt(b[0], b[1], Math.exp(-e.deltaY * (e.deltaMode ? .05 : .0016)));
  }, { passive: false });
  cv.addEventListener('keydown', e => {
    const k = e.key, s = bw * .12;
    if (k === 'ArrowLeft') panBy(s, 0); else if (k === 'ArrowRight') panBy(-s, 0); else if (k === 'ArrowUp') panBy(0, s); else if (k === 'ArrowDown') panBy(0, -s);
    else if (k === '+' || k === '=') glide(bw / 2, bh / 2, 2); else if (k === '-' || k === '_') glide(bw / 2, bh / 2, .5);
    else if (k === 'Home') home(); else if (k === 'Escape') stopDive(true); else return;
    if (k.startsWith('Arrow')) stopDive();
    e.preventDefault();
  });
  function home(){ stopDive(); cancelAnimationFrame(anim); boost = 1; setView(toFix(HOME.x), toFix(HOME.y), HOME.span, true); atHome = true; }
  $('mbIn').onclick = () => glide(bw / 2, bh / 2, 2);
  $('mbOut').onclick = () => glide(bw / 2, bh / 2, .5);
  $('mbHome').onclick = home;
  $('mbStop').onclick = () => dive ? stopDive(true) : paused ? resume(paused) : startDive('pinwheel');
  // GPT's spiral is specified as a decimal. Preserve the digits beyond double precision.
  const spiral = [-7612293320658461318000061237131164n * (1n<<512n) / 10n**34n,
                    8478575570271180804397307886021084n * (1n<<512n) / 10n**35n];
  function bookmark(x,y,mag) {
    stopDive(); cancelAnimationFrame(anim); clearTimeout(renderT); boost = 1;
    setView(x,y,HOME.span/mag,true);
  }
  document.querySelectorAll('[data-book]').forEach(b => b.onclick = () => {
    if (b.dataset.book === 'valley') bookmark(toFix(-.745),toFix(.113),155);
    else bookmark(...spiral,b.dataset.book === 'deep' ? 1e13 : 1000);
  });
  $('mbLimit').onclick = () => bookmark(...refine(TOURS.pinwheel),1e100);
  IF.motion.addEventListener('change', () => stopDive(true));
  $('mbDetail').onclick = () => { stopDive(true); boost = Math.min(64, boost * 2); startRender(); };
  const mv = $('mbMove');
  mv.onclick = () => { moveMode = !moveMode; stage.classList.toggle('grab', moveMode); mv.setAttribute('aria-pressed', String(moveMode)); mv.classList.toggle('on', moveMode); };
  document.querySelectorAll('[data-tour]').forEach(b => b.onclick = () => { if (dive && dive.id === b.dataset.tour) stopDive(true); else startDive(b.dataset.tour); });

  /* ---------- size and visibility ---------- */
  function fit(){
    const r = cv.getBoundingClientRect(); if (r.width < 2) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5), q = Math.min(1, Math.sqrt(BUDGET / (r.width * r.height * dpr * dpr)));
    const w = Math.round(r.width * dpr * q), h = Math.round(r.height * dpr * q);
    if (w === bw && h === bh) return;
    bw = w; bh = h; cv.width = w; cv.height = h; base.ok = work.ok = false;
    const mag = atHome ? 1 : HOME.span/span;
    HOME.span = Math.max(3.3, 2.75*w/h); MINSPAN = HOME.span * 1e-100;
    span = Math.max(MINSPAN, HOME.span/mag); shown = ''; readout();
    paintTo(ctx); later(60);
  }
  new ResizeObserver(() => requestAnimationFrame(fit)).observe(cv);
  function visibility() {
    visible = inView && !document.hidden;
    if (!visible) {
      cancelAnimationFrame(loop.id); loop.id = 0;
      cancelAnimationFrame(anim); clearTimeout(renderT);
      if (job || !work.done || span !== work.span) { gen++; job = null; dirty = true; }
      return;
    }
    fit();
    if (initial) {
      initial = false;
      if (!IF.reduced()) { startDive('pinwheel'); return; }
    }
    if (dirty || !work.ok) startRender();
    if (dive && !loop.id) { loop.last = 0; loop.id = requestAnimationFrame(diveStep); }
  }
  new IntersectionObserver(es => {
    inView = es[es.length-1].isIntersecting; visibility();
  }).observe(cv);
  document.addEventListener('visibilitychange',visibility);
  IF.aria(cv, 'The Mandelbrot set. Click to zoom in. With the picture focused: arrow keys move, plus and minus zoom, Home resets.', '曼德博集合。点击可以放大。选中画面后：方向键移动，加减号缩放，Home 键复位。');
  Lab.onLang(() => { shown = ''; readout(); status(); buttons(); });
  window.IF_MB = { state: () => ({ span, lg: Math.log10(HOME.span / span), job: !!job, last: lastJob && { ms: Math.round(lastJob.ms), maxIter: lastJob.maxIter, maxed: lastJob.maxed, pert: lastJob.pert }, bw, bh, workers: workers ? workers.length : 0, boost }),
    go: (x, y, lg) => { stopDive(); setView(toFix(x), toFix(y), HOME.span / Math.pow(10, lg), true); }, dive: startDive, tour: (id, lg) => { const c = refine(TOURS[id]); stopDive(); setView(c[0], c[1], HOME.span / Math.pow(10, lg), true); } };
})();
