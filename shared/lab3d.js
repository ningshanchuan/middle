/* Science Lab — shared Three.js helper (classic script; THREE is passed in from the page's module script).
   Usage in a page:
     <script type="module">
       import * as THREE from 'three';
       import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
       const ctx = Lab3D.stage('#stage', { THREE, OrbitControls, camera:[0,4,14], autoRotate:true });
       ...build into ctx.scene...
     </script>
   ctx: { THREE, scene, camera, renderer, controls, el, onFrame(fn(dt,t)), pickable(obj,key), onPick(fn(key,hit)),
          hoverText(fn(key)->string), flyTo(target,dist,ms), home(), label(textOrFn, objOrVec, {cls}), caption(text),
          mat(color, opacity, extra), setHover(enabled) }
   Optional: ctx.follow(pointOrObject, halfLifeSeconds = .18) tracks a moving target without changing zoom.
   Pass null to stop. OrbitControls interaction and explicit flights also stop follow.
   With renderOnDemand:true, call ctx.invalidate() after changes made outside onFrame (including async assets).
   Lab3D.readout(el) returns update(text, immediate = false). Use with the opt-in readout styles in lab.css.
   Lab3D.story(stageEl, steps, onStep(i, step), onEnd) -> {start(), stop(), go(i)} ; step = {en, zh, ...} */
(function(){
  const Lab3D = window.Lab3D = {};
  const q = s => typeof s === 'string' ? document.querySelector(s) : s;
  const asText = value => value == null ? '' : String(value);
  // The text without the pinyin that pinyin.js adds, so an unchanged label is not written again and again.
  function plainText(el){
    if (!el.querySelector('ruby.lpy')) return el.textContent;
    const c = el.cloneNode(true); c.querySelectorAll('ruby.lpy rt').forEach(r => r.remove()); return c.textContent;
  }
  function writeText(el, value){
    const text = asText(value);
    if (plainText(el) === text) return false;
    el.textContent = text;
    return true;
  }

  Lab3D.readout = el => {
    el = q(el);
    let next, timer = 0, lastWrite = -Infinity;
    function flush(){
      timer = 0;
      if (writeText(el, next)) lastWrite = performance.now();
    }
    return (value, immediate = false) => {
      next = asText(value);
      const wait = 250 - (performance.now() - lastWrite);
      if (immediate || wait <= 0){ clearTimeout(timer); flush(); }
      else if (!timer && plainText(el) !== next) timer = setTimeout(flush, wait);
    };
  };

  Lab3D.stage = (el, o = {}) => {
    el = q(el);
    const THREE = o.THREE;
    const renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true, preserveDrawingBuffer: !!o.preserve });
    renderer.localClippingEnabled = true;
    el.prepend(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(o.fov || 40, 1, o.near || .1, o.far || 2000);
    const HOME = new THREE.Vector3(...(o.camera || [0, 4, 14])), HOME_T = new THREE.Vector3(...(o.target || [0,0,0]));
    camera.position.copy(HOME);
    const controls = new o.OrbitControls(camera, renderer.domElement);
    Object.assign(controls, { enableDamping:true, dampingFactor:.08, autoRotate: !!o.autoRotate, autoRotateSpeed: o.autoRotateSpeed || .7,
      minDistance: o.minDistance || 2, maxDistance: o.maxDistance || 60, enablePan: o.pan !== false });
    controls.target.copy(HOME_T);
    if (o.lights !== false){
      scene.add(new THREE.HemisphereLight(0xffffff, 0x7799bb, 1.3));
      const d = new THREE.DirectionalLight(0xffffff, 1.6); d.position.set(6, 10, 8); scene.add(d);
      const r = new THREE.DirectionalLight(0x99ccff, .6); r.position.set(-8, -4, -6); scene.add(r);
    }
    const frames = [], picks = [], pickFns = [];
    let hoverFn = null, hoverOn = true, fly = null, follow = null;
    let width = 0, height = 0, pixelRatio = 0;
    const renderSize = new THREE.Vector2();
    const ctx = { THREE, scene, camera, renderer, controls, el };
    ctx.onFrame = fn => { const count = frames.push(fn); schedule(); return count; };
    ctx.invalidate = () => { dirty = true; schedule(); };
    function resize(){
      const bounds = el.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const dpr = Math.min(devicePixelRatio, 2);
      if (bounds.width === width && bounds.height === height && dpr === pixelRatio) return;
      width = bounds.width;
      height = bounds.height;
      const w = Math.max(1, Math.round(width)), h = Math.max(1, Math.round(height));
      pixelRatio = dpr;
      renderer.getSize(renderSize);
      // Update size and DPR together so a DPR change allocates the backing store once.
      if (pixelRatio !== renderer.getPixelRatio()) renderer.setDrawingBufferSize(w, h, pixelRatio);
      else if (w !== renderSize.x || h !== renderSize.y) renderer.setSize(w, h, false);
      const aspect = width / height;
      if (camera.aspect !== aspect){ camera.aspect = aspect; camera.updateProjectionMatrix(); }
      ctx.invalidate();
    }
    ctx.pickable = (obj, key) => { obj.traverse ? obj.traverse(c => { if (c.isMesh || c.isInstancedMesh || c.isPoints) { c.userData.pickKey = key; picks.push(c); } }) : null; return obj; };
    ctx.unpickable = obj => obj.traverse(c => { const i = picks.indexOf(c); if (i >= 0) picks.splice(i, 1); });
    ctx.onPick = fn => pickFns.push(fn);
    ctx.hoverText = fn => hoverFn = fn;
    ctx.setHover = on => hoverOn = on;
    ctx.mat = (color, opacity = 1, extra = {}) => new THREE.MeshPhysicalMaterial({ color, roughness:.45, clearcoat:.4, clearcoatRoughness:.4, transparent: opacity < 1, opacity, ...extra });

    /* camera flights */
    function startFlight(pos, target, ms){
      follow = null;
      fly = { elapsed:0, dur:ms, fT:controls.target.clone(), tT:target, fP:camera.position.clone(), tP:pos };
      ctx.invalidate();
    }
    ctx.flyTo = (target, dist, ms = 1100) => {
      const t = Array.isArray(target) ? new THREE.Vector3(...target) : target.clone();
      const dir = camera.position.clone().sub(controls.target).normalize();
      startFlight(t.clone().add(dir.multiplyScalar(dist ?? camera.position.distanceTo(controls.target))), t, ms);
    };
    ctx.flyToPose = (pos, target, ms = 1100) => startFlight(new THREE.Vector3(...pos), new THREE.Vector3(...target), ms);
    ctx.home = () => startFlight(HOME, HOME_T, 1100);
    const followDelta = new THREE.Vector3();
    ctx.follow = (target, halfLife = .18) => {
      follow = target ? { target, halfLife } : null;
      if (follow) fly = null;
      ctx.invalidate();
    };
    controls.addEventListener('start', () => { follow = null; });
    controls.addEventListener('change', ctx.invalidate);

    /* picking */
    const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
    ctx.raycast = e => {
      const b = renderer.domElement.getBoundingClientRect();
      ptr.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
      ray.setFromCamera(ptr, camera);
      return ray.intersectObjects(picks.filter(p => { let v = true; p.traverseAncestors(a => { if (!a.visible) v = false; }); return v && p.visible; }), false);
    };
    const cv = renderer.domElement; let down = null, pend = false;
    const tag = document.createElement('div'); tag.className = 'lab-hover'; el.appendChild(tag);
    cv.addEventListener('pointerdown', e => down = { x:e.clientX, y:e.clientY });
    cv.addEventListener('pointerup', e => {
      if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6){
        const h = ctx.raycast(e)[0]; pickFns.forEach(fn => fn(h ? h.object.userData.pickKey : null, h || null, e));
      }
      down = null;
    });
    cv.addEventListener('pointermove', e => {
      if (pend || e.pointerType === 'touch' || !hoverOn) return; pend = true;
      requestAnimationFrame(() => {
        pend = false; const h = down ? null : ctx.raycast(e)[0], key = h ? h.object.userData.pickKey : null;
        ctx.hoverKey = key;
        const txt = key != null && hoverFn ? hoverFn(key, h) : '';
        const b = el.getBoundingClientRect();
        tag.style.left = (e.clientX - b.left) + 'px'; tag.style.top = (e.clientY - b.top) + 'px';
        writeText(tag, txt || ''); tag.style.opacity = txt ? 1 : 0; cv.style.cursor = key != null ? 'pointer' : 'grab';
      });
    });
    cv.addEventListener('pointerleave', () => { tag.style.opacity = 0; ctx.hoverKey = null; });

    /* HTML labels that follow 3D points */
    const labels = [];
    ctx.label = (text, at, opt = {}) => {
      const d = document.createElement('div'); d.className = 'lab-label3d ' + (opt.cls || ''); el.appendChild(d);
      d.style.left = d.style.top = '0';
      const L = { el:d, text, at, visible:true, offset: opt.offset ? new THREE.Vector3(...opt.offset) : null };
      L.set = t => { L.text = t; if (writeText(L.el, typeof t === 'function' ? t() : (window.Lab ? Lab.L(t) : t))) ctx.invalidate(); };
      L.set(text); labels.push(L);
      L.remove = () => { d.remove(); labels.splice(labels.indexOf(L), 1); };
      return L;
    };
    if (window.Lab) Lab.onLang(() => labels.forEach(L => L.set(L.text)));
    const tmp = new THREE.Vector3();
    function placeLabels(){
      for (const L of labels){
        let show = L.visible && L.at.visible !== false;
        if (show && L.at.isObject3D) L.at.traverseAncestors(a => { if (!a.visible) show = false; });
        if (show){
          if (L.at.isObject3D) L.at.getWorldPosition(tmp); else tmp.copy(L.at);
          if (L.offset) tmp.add(L.offset);
          tmp.project(camera);
          show = tmp.z < 1 && Math.abs(tmp.x) < 1.1 && Math.abs(tmp.y) < 1.1;
        }
        const display = show ? '' : 'none';
        if (L.el.style.display !== display) L.el.style.display = display;
        if (show){
          // The independent translate property leaves the label's CSS centering transform intact.
          const translation = `${(tmp.x + 1) / 2 * width}px ${(1 - tmp.y) / 2 * height}px`;
          if (L.translation !== translation){ L.el.style.translate = translation; L.translation = translation; }
        }
      }
    }

    /* caption */
    let cap = el.querySelector('.lab-caption'); if (!cap){ cap = document.createElement('div'); cap.className = 'lab-caption'; el.appendChild(cap); }
    ctx.caption = t => { writeText(cap, t ? (window.Lab ? Lab.L(t) : t) : ''); cap.classList.toggle('show', !!t); ctx._cap = t; };
    if (window.Lab) Lab.onLang(() => { if (ctx._cap) ctx.caption(ctx._cap); });

    /* loop */
    let inView = typeof IntersectionObserver === 'undefined';
    let raf = null, last = null, first = true, dirty = true, paused = false, moving = false;
    Object.defineProperty(ctx, 'paused', {
      enumerable:true, configurable:true,
      get:() => paused,
      set:value => { paused = value; ctx.invalidate(); }
    });
    function schedule(){
      const active = !paused && frames.length > 0;
      const needsFrame = active || fly || (inView && (!o.renderOnDemand || dirty || moving || follow || controls.autoRotate));
      if (!document.hidden && needsFrame){
        if (raf === null) raf = requestAnimationFrame(loop);
      } else {
        if (raf !== null) cancelAnimationFrame(raf);
        raf = last = null;
      }
    }
    function loop(now){
      raf = null;
      if (document.hidden){ last = null; return; }
      const dt = last === null ? 0 : Math.max(0, Math.min(.05, (now - last) / 1000));
      last = now;
      if (inView && pixelRatio !== Math.min(devicePixelRatio, 2)) resize();
      if (fly){
        fly.elapsed += dt * 1000;
        const u = fly.dur > 0 ? Math.min(1, fly.elapsed / fly.dur) : 1;
        const e = u < .5 ? 2*u*u : 1 - Math.pow(-2*u + 2, 2) / 2;
        controls.target.lerpVectors(fly.fT, fly.tT, e); camera.position.lerpVectors(fly.fP, fly.tP, e); if (u >= 1) fly = null;
        dirty = true;
      }
      // OrbitControls' damping factor is defined per update; normalize it to the 60 Hz cadence.
      const damping = controls.dampingFactor;
      if (controls.enableDamping) controls.dampingFactor = 1 - Math.pow(1 - damping, dt * 60);
      moving = controls.update(dt);
      controls.dampingFactor = damping;
      // Existing callbacks can also drive lesson controls or another canvas outside this stage.
      if (!paused) for (const f of frames) f(dt, now / 1000);
      if (inView && follow){
        const target = follow.target;
        if (target.isObject3D) target.getWorldPosition(followDelta); else followDelta.copy(target);
        followDelta.sub(controls.target);
        if (followDelta.lengthSq() > 1e-6 && dt > 0){
          followDelta.multiplyScalar(-Math.expm1(-Math.LN2 * dt / follow.halfLife));
          controls.target.add(followDelta);
          camera.position.add(followDelta);
          dirty = true;
        }
      }
      if (inView && (!o.renderOnDemand || dirty || moving || (!paused && frames.length))){
        dirty = false;
        renderer.render(scene, camera);
        placeLabels();
        if (first){ first = false; const l = el.querySelector('.lab-loading'); if (l) l.remove(); el.dataset.ready = '1'; }
      }
      schedule();
    }
    if (!inView) new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      ctx.invalidate();
    }).observe(el);
    document.addEventListener('visibilitychange', () => { last = null; schedule(); });
    window.addEventListener('resize', resize);
    new ResizeObserver(resize).observe(el);
    resize();
    el._lab3d = ctx;
    return ctx;
  };

  /* Texture loader with graceful fallback (returns null texture on failure; call cb(tex) when loaded) */
  Lab3D.texture = (THREE, url, cb) => {
    const l = new THREE.TextureLoader(); l.setCrossOrigin('anonymous');
    return l.load(url, t => { t.colorSpace = THREE.SRGBColorSpace; cb && cb(t); }, undefined, () => cb && cb(null));
  };
  Lab3D.TEX = 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r160/examples/textures/';  // planets/earth_atmos_2048.jpg, planets/moon_1024.jpg, etc.

  /* Guided story bar: Back / step / Next / Replay / Close, with caption */
  Lab3D.story = (stageEl, steps, onStep, onEnd) => {
    stageEl = q(stageEl);
    let bar = stageEl.querySelector('.storybar');
    if (!bar){ bar = document.createElement('div'); bar.className = 'storybar'; stageEl.appendChild(bar); }
    let cap = stageEl.querySelector('.lab-caption'); if (!cap){ cap = document.createElement('div'); cap.className = 'lab-caption'; stageEl.appendChild(cap); }
    const zh = () => window.Lab && Lab.lang === 'zh';
    const S = { i:0, on:false };
    function render(){
      const last = S.i === steps.length - 1;
      const markup = `<button data-a="prev">${zh() ? '◀ 上一步' : '◀ Back'}</button><span>${S.i + 1}/${steps.length}</span><button data-a="next">${last ? (zh() ? '完成 ✓' : 'Finish ✓') : (zh() ? '下一步 ▶' : 'Next ▶')}</button><button data-a="replay" title="Replay">↺</button><button data-a="close" title="Close">✕</button>`;
      if (bar.innerHTML !== markup) bar.innerHTML = markup;
      bar.querySelectorAll('button').forEach(b => b.onclick = () => act(b.dataset.a));
      writeText(cap, window.Lab ? Lab.L(steps[S.i]) : steps[S.i].en); cap.classList.add('show');
    }
    function go(i){ S.i = Math.max(0, Math.min(steps.length - 1, i)); S.on = true; bar.classList.add('show'); render(); onStep && onStep(S.i, steps[S.i]); }
    function stop(){ if (!S.on) return; S.on = false; bar.classList.remove('show'); cap.classList.remove('show'); onEnd && onEnd(); }
    function act(a){ if (a === 'prev') go(S.i - 1); if (a === 'next') S.i < steps.length - 1 ? go(S.i + 1) : stop(); if (a === 'replay') go(S.i); if (a === 'close') stop(); }
    if (window.Lab) Lab.onLang(() => { if (S.on) render(); });
    return { start:() => go(0), go, stop, get active(){ return S.on; }, get index(){ return S.i; } };
  };

  /* Offline / slow-network fallback for every .stage */
  function watch(){
    document.querySelectorAll('.stage[data-3d]').forEach(st => {
      if (!st.querySelector('.lab-loading')){ const d = document.createElement('div'); d.className = 'lab-loading'; d.textContent = (window.Lab && Lab.lang === 'zh') ? '正在加载 3D 场景…' : 'Loading 3D scene…'; st.appendChild(d); }
      setTimeout(() => { const l = st.querySelector('.lab-loading'); if (l && !st._lab3d && !st.dataset.ready) writeText(l, window.Lab ? Lab.L(Lab.UI.need3d) : 'The 3D scene needs an internet connection.'); }, 15000);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
})();
