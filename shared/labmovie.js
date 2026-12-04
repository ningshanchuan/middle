/* LabMovie — our own narrated animations that play like a short video (canvas scenes + bilingual captions + the site's read-aloud voice).
   Use it when no real video explains an idea well enough: a 45–120 s "explainer" made of 5–10 scenes.
   ------------------------------------------------------------------------------------------------------------
   <div id="movie1"></div>
   LabMovie.create('#movie1', {
     title:{en:'How oxygen reaches your cells', zh:'氧气怎样到达细胞'},
     scenes:[
       { dur:7,                                           // seconds (the scene also waits until its narration has finished)
         cap:{en:'You breathe in. Air rushes down into millions of tiny sacs called alveoli.', zh:'你吸气，空气冲进成千上万个叫“肺泡”的小囊里。'},
         draw:(g, p, W, H, M) => { … }                    // p = 0…1 progress through this scene; W×H canvas size in CSS px (16:9);
       }, …                                               // M = helpers: M.t (seconds into scene), M.ease(x), M.lerp(a,b,x), M.text(str,x,y,{s,c,a,w}), M.css('--brand')
     ],
     poster:{en:'▶ Watch the 1-minute animation', zh:'▶ 看 1 分钟动画'}   // optional label on the start screen
   });
   Controls: big ▶ / ⏸, a scene timeline you can tap (jump to any scene), ⟲ replay, CC captions (always on), 🔊 narration on/off
   (default on: each caption is read with Lab.speak, so it uses the pre-recorded OpenAI voice when one exists), fullscreen ⤢.
   Nothing autoplays. Draw only with the canvas (no DOM in scenes); use the site's CSS colours via M.css() so dark mode works.
   The TTS collector records every caption automatically (window.__cap hook below). */
(function(){
  if (window.LabMovie) return;
  const LMV = window.LabMovie = {};
  const L = o => window.Lab ? Lab.L(o) : (o && o.en) || '';
  const T = (en, zh) => ({ en, zh });
  const UI = { play:T('Play', '播放'), pause:T('Pause', '暂停'), replay:T('Replay', '重播'), voice:T('Narration on/off', '旁白开/关'), scene:T('Scene', '第'), start:T('▶ Watch the animation', '▶ 观看动画') };
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const STYLE = `
.lmv{display:flex;flex-direction:column;gap:8px}
.lmv-stage{position:relative;aspect-ratio:16/9;border-radius:var(--radius,16px);overflow:hidden;background:var(--stage-2,#e1ebf3);border:1px solid var(--line)}
.lmv-stage canvas{display:block;width:100%;height:100%}
.lmv-start{position:absolute;inset:0;display:grid;place-items:center;background:rgba(10,20,40,.28);cursor:pointer;border:0;width:100%;color:#fff;font:800 20px Nunito,sans-serif}
.lmv-start span{background:var(--brand);color:var(--brand-ink);padding:12px 22px;border-radius:999px;box-shadow:0 8px 24px rgba(0,0,0,.25)}
.lmv-caption,.lmv-cap-sizer{display:grid;grid-template-columns:minmax(0,1fr)}
.lmv-cap,.lmv-cap-sizer{grid-area:1/1;min-height:3.2em;font-size:17px;line-height:1.5;padding:8px 14px;border-radius:12px;background:var(--surface);border:1px solid var(--line)}
.lmv-cap-sizer{visibility:hidden;pointer-events:none}
.lmv-cap-sizer>span{grid-area:1/1}
.lmv-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.lmv-bar button{border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:12px;min-width:42px;height:40px;font-size:17px;cursor:pointer}
.lmv-pp{inline-size:42px}
.lmv-bar button.on{background:var(--brand);color:var(--brand-ink);border-color:var(--brand)}
.lmv-tl{flex:1;display:flex;gap:3px;min-width:160px;height:14px;cursor:pointer}
.lmv-tl i{flex:1;border-radius:4px;background:var(--surface-2);position:relative;overflow:hidden;border:1px solid var(--line)}
.lmv-tl i b{position:absolute;inset:0 auto 0 0;width:100%;background:var(--brand);transform:scaleX(0);transform-origin:left}
.lmv-n{font-size:13px;color:var(--ink-2);font-weight:800;font-variant-numeric:tabular-nums;flex:none;inline-size:max(3.5em,var(--lmv-counter-width));white-space:nowrap;text-align:right}`;
  const addStyle = () => { if (document.getElementById('lmv-style')) return; const s = document.createElement('style'); s.id = 'lmv-style'; s.textContent = STYLE; document.head.appendChild(s); };
  const writtenText = new WeakMap();
  const setText = (node, value) => {
    // The pinyin helper can add ruby text after this write.
    if (writtenText.get(node) === value) return;
    writtenText.set(node, value);
    node.textContent = value;
  };

  LMV.create = (host, opt = {}) => {
    addStyle();
    const el = typeof host === 'string' ? document.querySelector(host) : host;
    const scenes = opt.scenes || [];
    el.classList.add('lmv');
    el.innerHTML = `${opt.title ? `<b class="lmv-title" style="font:700 18px Fredoka,Nunito,sans-serif"></b>` : ''}<div class="lmv-stage" data-fs><canvas></canvas><button type="button" class="lmv-start"><span></span></button></div>
      <div class="lmv-caption"><div class="lmv-cap-sizer" aria-hidden="true">${scenes.map(() => '<span></span>').join('')}</div><div class="lmv-cap" aria-live="polite"></div></div>
      <div class="lmv-bar"><button type="button" class="lmv-pp">▶</button><button type="button" class="lmv-re">⟲</button><div class="lmv-tl">${scenes.map(() => '<i><b></b></i>').join('')}</div><span class="lmv-n"></span><button type="button" class="lmv-vo on">🔊</button></div>`;
    const cv = el.querySelector('canvas'), g = cv.getContext('2d'), cap = el.querySelector('.lmv-cap'), start = el.querySelector('.lmv-start');
    const pp = el.querySelector('.lmv-pp'), replay = el.querySelector('.lmv-re'), voice = el.querySelector('.lmv-vo');
    const title = el.querySelector('.lmv-title'), poster = start.querySelector('span'), counter = el.querySelector('.lmv-n');
    const captionSizes = el.querySelectorAll('.lmv-cap-sizer > span'), fills = el.querySelectorAll('.lmv-tl i b');
    const progress = Array(scenes.length).fill(0);
    counter.style.setProperty('--lmv-counter-width', `${2 * String(scenes.length).length + 1}ch`);
    writtenText.set(pp, '▶');
    const S = { i:0, t:0, playing:false, voice:true, speech:null, last:null, raf:0, started:false };
    let W = 0, H = 0;
    let inView = true, needsDraw = true;
    // the TTS collector (tools/tts/pre.js) defines window.__cap: hand it every caption so the narration gets recorded
    try { if (window.__cap && __cap.add) scenes.forEach(s => __cap.add(L(s.cap), (window.Lab && Lab.lang) || 'en', 'movie')); } catch(e){}
    const M = { ease:x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2, lerp:(a, b, x) => a + (b - a) * x, css,
      text:(t, x, y, o = {}) => { g.font = `${o.w || 800} ${o.s || 16}px Nunito, "PingFang SC", "Microsoft YaHei", sans-serif`; g.textAlign = o.a || 'center'; g.textBaseline = 'middle';
        if (o.halo !== false){ g.lineWidth = 4; g.strokeStyle = o.halo || css('--surface') || '#fff'; g.lineJoin = 'round'; g.strokeText(t, x, y); } g.fillStyle = o.c || css('--ink'); g.fillText(t, x, y); } };
    const canDraw = () => inView && !document.hidden;
    function size(){
      const { width, height } = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      if (!width || !height) return;
      const bw = Math.max(1, Math.round(width * d)), bh = Math.max(1, Math.round(height * d));
      if (width === W && height === H && cv.width === bw && cv.height === bh) return;
      W = width;
      H = height;
      if (cv.width !== bw) cv.width = bw;
      if (cv.height !== bh) cv.height = bh;
      g.setTransform(bw / W, 0, 0, bh / H, 0, 0);
      draw();
    }
    function fill(i, value){
      if (progress[i] === value) return;
      progress[i] = value;
      fills[i].style.transform = `scaleX(${value})`;
    }
    function draw(){
      const sc = scenes[S.i];
      if (!W || !sc || !canDraw()){ needsDraw = true; return; }
      needsDraw = false;
      const p = Math.min(1, S.t / (sc.dur || 6));
      g.save(); g.clearRect(0, 0, W, H); g.fillStyle = css('--stage-2') || '#e1ebf3'; g.fillRect(0, 0, W, H);
      M.t = S.t; try { sc.draw(g, p, W, H, M); } catch(e){ console.error(e); if (Array.isArray(window.__labErr)) window.__labErr.push('movie: ' + e.message); }
      g.restore();
      fill(S.i, p);
    }
    function sceneLabels(){
      const sc = scenes[S.i];
      setText(cap, sc ? L(sc.cap) : '');
      setText(counter, sc ? `${S.i + 1}/${scenes.length}` : '');
    }
    function stopSpeech(){
      S.speech = null;
      if (window.Lab && Lab.stopSpeech) Lab.stopSpeech();
    }
    function speak(){
      if (!S.voice || !window.Lab || !Lab.speak || S.speech) return;
      const speech = S.speech = { doneAt:null };
      const fin = () => { if (S.speech === speech && speech.doneAt === null) speech.doneAt = performance.now(); };
      Lab.speak(L(scenes[S.i].cap), { onend: fin });
      // safety net: whenSpoken waits while the read-aloud bar is paused and gives up only after its long cap
      if (Lab.whenSpoken) setTimeout(() => { if (S.speech === speech) Lab.whenSpoken().then(fin); }, 300); else setTimeout(fin, 30000);
    }
    function go(i, keepPlaying){
      if (!scenes.length) return;
      S.i = Math.max(0, Math.min(scenes.length - 1, i));
      S.t = 0;
      S.last = null;
      stopSpeech();
      sceneLabels();
      fills.forEach((b, k) => fill(k, k < S.i ? 1 : 0));
      draw();
      if (keepPlaying && S.playing) speak();
    }
    function queueFrame(){
      if (!S.raf && S.playing && canDraw()) S.raf = requestAnimationFrame(tick);
    }
    function stopFrames(){
      cancelAnimationFrame(S.raf);
      S.raf = 0;
      S.last = null;
    }
    function tick(now){
      S.raf = 0;
      if (!S.playing || !canDraw()) return;
      if (S.last !== null) S.t += (now - S.last) / 1000;
      S.last = now;
      const dur = scenes[S.i].dur || 6;
      const speech = S.speech;
      // next scene: after the scene's time and, with narration on, about 2.5 s after the narration ended (user rule)
      if (S.t >= dur && (!S.voice || !speech || (speech.doneAt !== null && now - speech.doneAt >= 2500))){
        if (S.i < scenes.length - 1){
          go(S.i + 1, true);
          S.last = now;
          queueFrame();
          return;
        }
        S.t = dur;
        pause();
      }
      draw();
      queueFrame();
    }
    function play(){
      if (!scenes.length) return;
      if (!S.started){ S.started = true; start.hidden = true; }
      if (S.i === scenes.length - 1 && S.t >= (scenes[S.i].dur || 6)) go(0);
      S.playing = true;
      setText(pp, '⏸');
      pp.title = L(UI.pause);
      speak();
      queueFrame();
    }
    function pause(){
      S.playing = false;
      stopFrames();
      setText(pp, '▶');
      pp.title = L(UI.play);
      stopSpeech();
    }
    start.onclick = play;
    pp.onclick = () => S.playing ? pause() : play();
    replay.onclick = () => { go(0); play(); };
    voice.onclick = () => { S.voice = !S.voice; voice.classList.toggle('on', S.voice); if (!S.voice) stopSpeech(); else if (S.playing) speak(); };
    el.querySelectorAll('.lmv-tl i').forEach((n, k) => n.onclick = () => { if (!S.started){ S.started = true; start.hidden = true; } go(k, true); });
    function labels(){
      if (title) setText(title, L(opt.title));
      setText(poster, L(opt.poster || UI.start));
      replay.title = L(UI.replay);
      voice.title = L(UI.voice);
      // Every localized caption wraps at the live caption width, including after a font load.
      captionSizes.forEach((node, i) => setText(node, L(scenes[i].cap)));
      sceneLabels();
      draw();
    }
    function visibility(){
      if (!canDraw()){ stopFrames(); return; }
      if (needsDraw) draw();
      queueFrame();
    }
    if (window.ResizeObserver) new ResizeObserver(size).observe(cv);
    addEventListener('resize', size);
    if (window.IntersectionObserver) new IntersectionObserver(entries => {
      inView = entries[entries.length - 1].isIntersecting;
      // Scrolling away keeps the existing pause and narration behavior.
      if (!inView && S.playing) pause();
      visibility();
    }).observe(el);
    document.addEventListener('visibilitychange', visibility);
    labels();
    size();
    if (window.Lab && Lab.onLang) Lab.onLang(() => { if (S.playing){ stopSpeech(); speak(); } labels(); });
    return { play, pause, go, el };
  };
})();
