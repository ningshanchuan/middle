/* Hero: an endless dive into the Koch curve.
   The curve K is the union of four copies of itself; one of them is f(z) = 1/3 + b z with b = e^{iπ/3}/3.
   f has the fixed point p = (5/14, √3/14), which lies on K. Enlarging K by 1/b about p (×3 and a 60° turn) gives a set
   that contains K, so the union K∞ of all those enlargements is unchanged by one more enlargement. The camera sits on p
   and uses the scale s0·b^(−u): the picture at depth u + 1 is exactly the picture at depth u. Only the fraction of u is
   drawn; the whole number of u is the count of laps. Nothing is faked: every lap is a true ×3 magnification. */
(function(){
  const { $, C } = IF;
  const cv = $('heroCv'), magEl = $('heroMag'), lapEl = $('heroLap'), scaleEl = $('heroScale');
  const playBtn = $('heroPlay'), speedEl = $('heroSpeed');
  const PX = 5 / 14, PY = Math.sqrt(3) / 14, BIG = 729;              // b^(−6) = 729, no net turn
  const S60 = Math.sqrt(3) / 2;
  let u = 0.35, speed = +speedEl.value, playing = !IF.reduced();
  let ctx, W, H, pen, segs = 0, fine = 7;

  function seg(ax, ay, bx, by){
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy, r = Math.sqrt(L2) * .5, mx = (ax + bx) * .5, my = (ay + by) * .5;
    if (mx + r < -4 || mx - r > W + 4 || my + r < -4 || my - r > H + 4){ pen = false; return; }
    if (L2 < fine){ if (!pen){ ctx.moveTo(ax, ay); pen = true; } ctx.lineTo(bx, by); segs++; return; }
    const tx = dx / 3, ty = dy / 3, p1x = ax + tx, p1y = ay + ty, p3x = ax + 2 * tx, p3y = ay + 2 * ty;
    const qx = p1x + tx * .5 + ty * S60, qy = p1y - tx * S60 + ty * .5;   // apex: 60° turn (screen y points down)
    seg(ax, ay, p1x, p1y); seg(p1x, p1y, qx, qy); seg(qx, qy, p3x, p3y); seg(p3x, p3y, bx, by);
  }
  function draw(st){
    ctx = st.ctx; W = st.w; H = st.h;
    const g = ctx.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, Math.max(W, H) * .7);
    g.addColorStop(0, '#134452'); g.addColorStop(1, C.bg);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const f = u - Math.floor(u), s = Math.sqrt(W * H) * 1.7 * Math.pow(3, f), a = -Math.PI / 3 * f;
    const ca = Math.cos(a) * s, sa = Math.sin(a) * s, cx = W * .5, cy = H * (W < 520 ? .4 : .5);
    // endpoints of the big copy: p + (z − p)·729 for z = 0 and z = 1, then camera: rotate, scale, flip y
    const map = (zx, zy) => { const x = (zx - PX) * BIG, y = (zy - PY) * BIG; return [cx + x * ca - y * sa, cy - (x * sa + y * ca)]; };
    const A = map(0, 0), B = map(1, 0);
    ctx.lineJoin = 'bevel'; ctx.lineCap = 'butt';
    ctx.beginPath(); pen = false; fine = 90; seg(A[0], A[1], B[0], B[1]);            // soft glow: a coarse copy of the curve is enough
    ctx.strokeStyle = 'rgba(242,193,78,.15)'; ctx.lineWidth = 9; ctx.stroke();
    ctx.beginPath(); pen = false; segs = 0; fine = 7; seg(A[0], A[1], B[0], B[1]);
    // hairlines (one device pixel) are several times cheaper to draw than wide strokes: two of them, slightly apart, make the line
    ctx.strokeStyle = '#ffda8b'; ctx.lineWidth = 1 / st.dpr; ctx.stroke(); ctx.save(); ctx.translate(.8 / st.dpr, .5 / st.dpr); ctx.stroke(); ctx.restore();
    // the fixed point and the lap dial
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#092031'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, 5, 0, 7); ctx.fill(); ctx.stroke();
    const R = 17, dx = W - 36, dy = 36;
    ctx.fillStyle = '#0b1b29ed'; ctx.beginPath(); ctx.arc(dx,dy,R+6,0,7); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(147,164,204,.35)'; ctx.beginPath(); ctx.arc(dx, dy, R, 0, 7); ctx.stroke();
    ctx.strokeStyle = C.cyan; ctx.beginPath(); ctx.arc(dx, dy, R, -Math.PI / 2, -Math.PI / 2 + f * 2 * Math.PI); ctx.stroke();
    ctx.fillStyle = C.ink; ctx.font = IF.font(14, 800); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('×3', dx, dy + 1);
  }
  const st = IF.stage(cv, draw);

  /* readouts: the window on a 10 cm drawing, against things with a known size */
  const LADDER = [
    [Math.log10(1.6e-35), 'Below the Planck length (1.6 × 10⁻³⁵ m). This is a mathematical scale.', '小于普朗克长度（1.6 × 10⁻³⁵ 米）。这只是数学上的尺度。'],
    [Math.log10(1.7e-15), 'Below twice a proton’s charge radius (about 1.7 fm).', '小于质子电荷半径的两倍（约 1.7 飞米）。'],
    [-10, 'Smaller than an atom (0.1–0.5 nm). No ink line is this fine.', '比原子（0.1–0.5 纳米）还小。墨线画不了这么细。'],
    [Math.log10(7e-6), 'Smaller than a red blood cell (7–8 µm).', '比红细胞（7–8 微米）还小。'],
    [-4, 'Thinner than a hair (about 0.1 mm).', '比头发丝（约 0.1 毫米）还细。'],
    [9, 'Ink on paper could still show this.', '纸上的墨迹还画得出来。']
  ];
  let shown = '';
  function readout(){
    const lg = u * Math.log10(3), laps = Math.floor(u), w = -1 - lg;
    const key = lg.toFixed(lg < 6 ? 2 : 1) + '|' + laps + '|' + Lab.lang;
    if (key === shown) return; shown = key;
    magEl.textContent = '×' + (lg < 6 ? Number(Math.pow(10, lg).toPrecision(3)).toLocaleString('en-US') : IF.sci(lg));
    lapEl.textContent = IF.T('Full turns of the dial · ' + IF.group(laps), '重复 ' + IF.group(laps) + ' 次');
    const row = LADDER.find(r => w < r[0]);
    scaleEl.textContent = IF.T('On a 10 cm drawing this window is ' + IF.length(w) + ' wide. ' + row[1], '在 10 厘米宽的图上，这个窗口宽 ' + IF.length(w) + '。' + row[2]);
  }
  const loop = IF.loop(st, dt => { u = Math.max(0, u + speed * dt); st.now(); readout(); });
  function setPlay(on){ playing = on; IF.playLabel(playBtn, on, 'Play', '播放'); on ? loop.start() : loop.stop(); }
  function nudge(d){ u = Math.max(0, u + d); st.redraw(); readout(); }
  document.querySelectorAll('[data-lap]').forEach(btn => btn.onclick = () => {
    setPlay(false); nudge(Number(btn.dataset.lap) - u);
  });
  playBtn.onclick = () => setPlay(!playing);
  speedEl.oninput = () => { speed = +speedEl.value; if (!playing && speed) setPlay(true); };
  $('heroIn').onclick = () => { setPlay(false); nudge(1); };
  $('heroOut').onclick = () => { setPlay(false); nudge(-1); };
  /* drag sideways to dive or rise; vertical drags still scroll the page */
  let drag = null;
  cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, id: e.pointerId, was: playing }; try { cv.setPointerCapture(e.pointerId); } catch(_){} loop.stop(); });
  cv.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; nudge((e.clientX - drag.x) / 160); drag.x = e.clientX; });
  const end = e => { if (!drag || e.pointerId !== drag.id) return; const was = drag.was; drag = null; if (was && playing) loop.start(); };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  cv.addEventListener('keydown', e => {
    const k = e.key; let d = 0;
    if (k === 'ArrowRight' || k === 'ArrowUp' || k === '+' || k === '=') d = .1; else if (k === 'ArrowLeft' || k === 'ArrowDown' || k === '-') d = -.1;
    else if (k === ' ' || k === 'Enter'){ e.preventDefault(); setPlay(!playing); return; } else return;
    e.preventDefault(); setPlay(false); nudge(d);
  });
  IF.aria(cv, 'Endless zoom into the Koch curve. Arrow keys zoom, Space plays or pauses.', '不断放大科赫曲线。方向键缩放，空格键播放或暂停。');
  Lab.onLang(() => { shown = ''; readout(); IF.playLabel(playBtn, playing, 'Play', '播放'); });
  IF.motion.addEventListener('change', () => setPlay(false));
  setPlay(playing);
})();
