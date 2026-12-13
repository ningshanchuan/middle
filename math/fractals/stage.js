/* Infinity & Fractals — small shared helpers for the page's benches (classic script; needs ../shared/lab.js). */
(function(){
  const IF = window.IF = {};
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  IF.motion = mq;
  IF.reduced = () => mq.matches;
  IF.T = (en, zh) => (Lab.lang === 'zh' ? zh : en);
  IF.$ = id => document.getElementById(id);
  /* fixed status sentences (no changing numbers): registered so the read-aloud pool can record them */
  IF.fixed = [];
  IF.S = (en, zh) => { const o = { en, zh }; IF.fixed.push(o); return o; };
  Lab.readAll(() => IF.fixed.map(o => [Lab.L(o), Lab.lang]));

  /* numbers */
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  IF.sup = n => String(n).replace(/-/g, '⁻').replace(/\d/g, d => SUP[d]);
  IF.sci = (log10, digits = 1) => {              // "3.2 × 10⁴⁷" from a base-10 logarithm (works far beyond the double range)
    let e = Math.floor(log10), m = +Math.pow(10, log10 - e).toFixed(digits);
    if (m >= 10){ m /= 10; e++; }
    return m.toFixed(digits) + ' × 10' + IF.sup(e);
  };
  IF.group = n => Math.round(n).toLocaleString('en-US');
  IF.big = (log10, digits = 1) => log10 < 6 ? IF.group(Math.pow(10, log10)) : IF.sci(log10, digits);   // plain digits while short
  IF.fix = (x, d) => x.toFixed(d);
  /* a length in metres, with a unit a 12-year-old knows */
  IF.length = log10m => {
    const zh = Lab.lang === 'zh';
    const U = [[3, 'km', '千米'], [0, 'm', '米'], [-2, 'cm', '厘米'], [-3, 'mm', '毫米'], [-6, 'µm', '微米'], [-9, 'nm', '纳米']];
    if (log10m >= 6 || log10m < -10) return IF.sci(log10m) + (zh ? ' 米' : ' m');
    const u = U.find(u => log10m >= u[0]) || U[U.length - 1];
    const v = Math.pow(10, log10m - u[0]);
    return (v >= 100 ? IF.group(v) : v >= 10 ? v.toFixed(1) : v.toFixed(2)) + ' ' + (zh ? u[2] : u[1]);
  };

  /* canvases: device-pixel ratio capped at 1.5, redraw on resize inside rAF, know when they are on screen */
  IF.C = { bg:'#0b1b29', bg2:'#102734', ink:'#eef3ff', dim:'#b4cbd6', faint:'#3a4a78', gold:'#f2c14e', cyan:'#72d6ea', coral:'#ff9a85', green:'#7fdcae' };
  IF.font = (px, w = 600) => w + ' ' + px + 'px Nunito, "PingFang SC", "Microsoft YaHei", system-ui, sans-serif';
  IF.stage = (cv, draw) => {
    const st = { cv, ctx: cv.getContext('2d'), w: 0, h: 0, dpr: 1, visible: false, shows: [], raf: 0 };
    const fit = () => {
      const r = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
      if (w !== st.w || h !== st.h || dpr !== st.dpr){ st.w = w; st.h = h; st.dpr = dpr; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); if (st.onsize) st.onsize(st); }
      st.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    st.fit = fit;
    st.now = () => { if (!st.w) fit(); draw(st); };                       // draw at once (inside an animation frame)
    st.redraw = () => { if (!st.raf) st.raf = requestAnimationFrame(() => { st.raf = 0; fit(); draw(st); }); };
    new ResizeObserver(() => st.redraw()).observe(cv);
    new IntersectionObserver(es => { st.visible = es[es.length - 1].isIntersecting; if (st.visible){ st.redraw(); st.shows.forEach(f => f()); } }).observe(cv.closest(".if-two") || cv);
    Lab.onLang(() => st.redraw());
    return st;
  };
  /* an animation loop that only runs while its canvas is on screen and the tab is visible */
  IF.loop = (st, step) => {
    const L = { on: false };
    let id = 0, last = 0;
    const tick = t => {
      id = 0;
      if (!L.on || !st.visible || document.hidden){ last = 0; return; }
      const dt = last ? Math.min(.05, (t - last) / 1000) : 0; last = t;
      step(dt, t);
      if (L.on) id = requestAnimationFrame(tick);
    };
    const kick = () => { if (L.on && !id && st.visible && !document.hidden) id = requestAnimationFrame(tick); };
    L.start = () => { L.on = true; kick(); };
    L.stop = () => { L.on = false; last = 0; };
    st.shows.push(kick); document.addEventListener('visibilitychange', kick);
    return L;
  };
  /* bilingual aria-label / button text that follows the language switch */
  IF.aria = (el, en, zh) => Lab.onLang(() => el.setAttribute('aria-label', IF.T(en, zh)));
  /* play / pause button label */
  IF.playLabel = (btn, on, enPlay, zhPlay, enPause = 'Pause', zhPause = '暂停') => { btn.dataset.en = on ? enPause : enPlay; btn.dataset.zh = on ? zhPause : zhPlay; btn.textContent = on ? IF.T(enPause, zhPause) : IF.T(enPlay, zhPlay); btn.setAttribute('aria-pressed', String(on)); };
  // One play intent per bench. A manual step or slider takes control.
  IF.auto = (st, id, step) => {
    const loop = IF.loop(st, step), button = IF.$(id);
    const label = () => IF.playLabel(button, loop.on, 'Play', '播放');
    const set = on => { on ? loop.start() : loop.stop(); label(); };
    button.onclick = () => set(!loop.on);
    mq.addEventListener('change', () => set(false));
    Lab.onLang(label);
    set(!mq.matches);
    return () => set(false);
  };
  /* least-squares slope of y against x */
  IF.slope = pts => { const n = pts.length; if (n < 2) return null; let sx = 0, sy = 0, sxx = 0, sxy = 0; for (const [x, y] of pts){ sx += x; sy += y; sxx += x * x; sxy += x * y; }
    const d = n * sxx - sx * sx; return d ? { m: (n * sxy - sx * sy) / d, b: (sy * sxx - sx * sxy) / d } : null; };
})();
