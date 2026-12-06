import { $, animation, background, clamp, digits, listenRange, playState, reduced, surface, text, watch, words } from './core.js';
import { orbit } from './escape.js';
import { line } from './geometry.js';
import { createRenderer } from './renderer.js';

const home = { x: -.54, y: 0, span: 2.64 };
const sea = { x: -.743643887037151, y: .13182590420533, span: .13, iterations: 390 };
const places = {
  seahorse: sea,
  elephant: { x: .2825, y: .009, span: .065, iterations: 370 },
  mini: { x: -1.7549, y: 0, span: .075, iterations: 360 },
  spiral: { x: -.0894, y: .6543, span: .008, iterations: 530 }
};
// From J. O. Linton's The Mandelbrot Map, “Delving deeper” (lobe 3)2⁴).
const diveTarget = { x: -.722316754550125, y: .299224925775106, span: home.span / 1e9 };
// Even near |c| = 2.45, settled explorer pixels are several JS-double steps apart.
const minSpan = home.span / 1e12;
const maxSpan = 4.8;
const distanceUnits = [[1000, 'km'], [1, 'm'], [.01, 'cm'], [.001, 'mm'], [1e-6, 'µm'], [1e-9, 'nm']];
const juliaHome = { x: 0, y: 0, span: 2.72 };
const inside = { x: -.12256, y: .74486 };
const outside = { x: .36, y: .51 };
const noEscape = words('Still nearby at the step limit.', '算到步数上限时，轨道仍未逃远。');
const didEscape = words('The orbit crossed the escape circle.', '轨道已越过逃逸圆。');
const orbitStep = words('Next orbit step', '查看轨道下一步');
const startDiveLabel = words('Deep dive', '深入探索');
const stopDiveLabel = words('Stop dive', '停止探索');

export function explorerNarration() { return [noEscape, didEscape, orbitStep, startDiveLabel, stopDiveLabel]; }

export function setupComplex() {
  setupHero();
  setupExplorer();
}

function setupHero() {
  const stage = $('hero-stage');
  const button = $('hero-play');
  const slider = $('hero-depth');
  const zoomLimit = 300000;
  const playLabel = words('Play zoom', '播放放大动画');
  const pauseLabel = words('Pause zoom', '暂停放大');
  const stepLabel = words('Zoom one step', '逐步放大');
  let depth = slider.valueAsNumber / 1000;
  let phase = Math.acos(1 - 2 * depth) / Math.PI;
  let renderer, readAt = 0, nextDraw = 0, settle;
  let sampleTime = 0, sampleCount = 0, quality = .85;
  const duration = 20500;
  const timer = animation(stage, (dt, now) => {
    phase = (phase + dt / duration) % 2;
    depth = (1 - Math.cos(phase * Math.PI)) / 2;
    if (dt && !renderer?.cpu) {
      sampleTime += dt;
      sampleCount++;
      if (sampleTime > 470) {
        const average = sampleTime / sampleCount;
        if (average > 20) quality = Math.max(.47, quality * .85);
        if (average < 17.5) quality = Math.min(1, quality + .02);
        sampleCount = sampleTime = 0;
      }
    }
    if (now >= nextDraw && !renderer?.busy) {
      nextDraw = now + (renderer?.cpu ? 80 : 0);
      render(true);
    }
    if (now >= readAt) { readAt = now + 180; read(); }
  }, !reduced.matches);
  function view() {
    const start = { x: -.65, y: .045, span: 2.35 };
    // Frame the spiral first, then follow the adjacent chain of smaller curls.
    const tail = { x: -.7453, y: .1127 };
    const branch = { x: -.74529, y: .113075 };
    const move = clamp((depth - .60) / .18, 0, 1);
    const along = move * move * (3 - 2 * move);
    const blend = 1 - (1 - depth) ** 15;
    return { x: start.x + (tail.x + (branch.x - tail.x) * along - start.x) * blend,
      y: start.y + (tail.y + (branch.y - tail.y) * along - start.y) * blend,
      span: start.span / zoomLimit ** depth };
  }
  function render(moving) {
    if (!renderer) return;
    renderer.draw({ view: view(), palette: 'tide', colorScale: 1 / (1 + 8 * depth),
      iterations: Math.round(128 + (moving ? 450 : 570) * depth),
      moving, quality: moving ? quality : 1, maxWidth: 950 });
  }
  function read() {
    const value = magnification(zoomLimit ** depth);
    slider.value = Math.round(depth * 1000);
    slider.setAttribute('aria-valuetext', value);
    text('hero-scale', value);
  }
  function play(on) {
    timer.playing = on;
    playState(button, on, reduced.matches ? stepLabel : playLabel, pauseLabel);
    if (!on) { render(false); read(); }
  }
  function seek(value, moving = false) {
    depth = value;
    phase = Math.acos(1 - 2 * depth) / Math.PI;
    render(moving);
    read();
  }
  slider.addEventListener('input', () => {
    timer.playing = false;
    playState(button, false, reduced.matches ? stepLabel : playLabel, pauseLabel);
    seek(slider.valueAsNumber / 1000, true);
    clearTimeout(settle);
    settle = setTimeout(() => { if (!timer.playing) render(false); }, 160);
  });
  button.addEventListener('click', () => {
    if (reduced.matches) seek(depth >= 1 ? 0 : Math.min(1, depth + .2));
    else play(!timer.playing);
  });
  reduced.addEventListener('change', () => play(false));
  watch($('hero-view'), visible => {
    if (visible && !renderer) renderer = createRenderer($('hero-view'));
    if (!renderer) return;
    renderer.visible = visible;
    if (visible) { render(timer.playing); read(); }
  });
  play(timer.playing);
  read();
}

function magnification(scale) {
  return digits.format(Number(scale.toFixed(scale < 10 ? 2 : scale < 100 ? 1 : 0))) + '×';
}

function distance(scale) {
  const meters = 100000 / scale;
  const [factor, unit] = distanceUnits.find(([factor]) => meters >= factor);
  return Number((meters / factor).toPrecision(3)) + ' ' + unit;
}

function setupExplorer() {
  const stage = $('mandel-stage');
  const marker = $('mandel-marker');
  const mandelCanvas = $('mandel-view');
  const juliaCanvas = $('julia-view');
  const orbitScene = surface('orbit-view');
  let view = { ...home }, c = inside, hovered = null, selectedPlace = null, pickMode = false;
  const iterationInput = $('iterations');
  const autoButton = $('iterations-auto');
  const diveButton = $('mandel-dive');
  let iterations = iterationInput.valueAsNumber, manualIterations = false;
  let palette = $('palette').value;
  let mandel, julia, frame = 0, pendingM = false, pendingJ = false, moving = false, settle = 0;
  let response = orbit(c, iterations), orbitIterations = iterations;
  let orbitElapsed = 0, orbitStepIndex = -1;
  let diveElapsed, diveLastDraw;
  const dive = animation(stage, (dt, now) => {
    if (!mandel || mandel.busy) return;
    diveElapsed += dt;
    const progress = Math.min(1, diveElapsed / 8400);
    if (progress === 1) { finishDive(); return; }
    if (now - diveLastDraw < (view.span < .0001 ? 64 : 32)) return;
    diveLastDraw = now;
    const t = progress * progress * (3 - 2 * progress);
    const zoomRatio = (diveTarget.span / home.span) ** t;
    const remaining = zoomRatio ** 1.4;
    view = { x: diveTarget.x + (home.x - diveTarget.x) * remaining,
      y: diveTarget.y + (home.y - diveTarget.y) * remaining, span: home.span * zoomRatio };
    syncIterations();
    drawMandel(true);
    syncMarker();
  });
  const orbitButton = $('orbit-play');
  const orbitAnimation = animation(orbitScene.canvas, dt => {
    orbitElapsed += dt;
    const steps = Math.min(response.points.length - 1, 38);
    const shown = Math.floor(orbitElapsed / (1400 / Math.max(steps, 1)));
    drawOrbit(orbitScene, response, shown);
    if (shown >= steps) { playOrbit(false); drawOrbit(orbitScene, response); }
  });
  function playOrbit(on) {
    orbitAnimation.playing = on;
    const start = reduced.matches ? orbitStep : words('Replay orbit', '重播轨道');
    playState(orbitButton, on, start, words('Pause orbit', '暂停轨道'));
  }
  orbitButton.addEventListener('click', () => {
    if (reduced.matches) {
      const end = response.escaped ? response.points.length - 1 : Math.min(response.points.length - 1, 64);
      orbitStepIndex = orbitStepIndex < end ? orbitStepIndex + 1 : 0;
      drawOrbit(orbitScene, response, orbitStepIndex);
      return;
    }
    if (!orbitAnimation.playing) orbitElapsed = 0;
    playOrbit(!orbitAnimation.playing);
  });
  reduced.addEventListener('change', () => {
    playOrbit(false);
    drawOrbit(orbitScene, response);
  });

  function showOrbit() {
    playOrbit(false);
    orbitStepIndex = -1;
    orbitIterations = iterations;
    response = orbit(c, iterations);
    drawOrbit(orbitScene, response);
    refreshStatus();
  }
  function refreshStatus() {
    text('orbit-status', Lab.L(response.escaped ? didEscape : noEscape));
  }
  Lab.onLang(refreshStatus);

  function queue(m, j, live = false) {
    pendingM ||= m;
    pendingJ ||= j;
    moving = live;
    if (!frame) frame = requestAnimationFrame(draw);
    clearTimeout(settle);
    if (live) settle = setTimeout(() => queue(m || pendingM, true), 150);
  }
  function draw() {
    frame = 0;
    if (pendingM && mandel) drawMandel(moving);
    if (pendingJ && julia) {
      const liveIterations = moving && !manualIterations ? Math.min(iterations, 210) : iterations;
      julia.draw({ view: juliaHome, julia: hovered || c, iterations: liveIterations, palette, moving,
        maxWidth: moving ? 470 : 920 });
    }
    if (!moving && !dive.playing && iterations !== orbitIterations) showOrbit();
    pendingM = pendingJ = false;
    syncMarker();
  }
  function drawMandel(live) {
    const depth = Math.max(0, Math.log10(home.span / view.span));
    // Stretch the palette across the longer escape times in the deeper views.
    const colorScale = 1 / (1 + .44 * Math.max(0, depth - 3) ** 2);
    mandel.draw({ view, iterations, palette, moving: live, colorScale,
      maxWidth: live ? depth > 4 ? 330 : 520 : 920 });
  }
  function syncMarker() {
    const active = hovered || c, r = stage.getBoundingClientRect();
    const x = .5 + (active.x - view.x) * r.height / (view.span * r.width);
    const y = .5 - (active.y - view.y) / view.span;
    marker.hidden = x < 0 || x > 1 || y < 0 || y > 1;
    if (!marker.hidden) marker.style.transform = `translate(${x * r.width}px, ${y * r.height}px)`;
    const fixed = n => (n < 0 ? '−' : '+') + Math.abs(n).toFixed(5);
    text('c-real', fixed(active.x));
    text('c-imag', fixed(active.y));
    const scale = home.span / view.span;
    text('mandel-scale', magnification(scale));
    text('mandel-distance', distance(scale));
    $('mandel-limit').hidden = view.span > minSpan;
    $('mandel-in').disabled = view.span <= minSpan;
    $('mandel-out').disabled = view.span >= maxSpan;
  }
  function syncIterations() {
    if (!manualIterations) {
      const depth = Math.max(0, Math.log10(home.span / view.span));
      const budget = Math.min(1200, Math.round((240 + 65 * depth) / 5) * 5);
      iterations = Math.max(budget, places[selectedPlace]?.iterations || 0);
      iterationInput.value = iterations;
    }
    text('iterations-value', iterations);
    iterationInput.setAttribute('aria-valuetext', String(iterations));
    autoButton.setAttribute('aria-pressed', String(!manualIterations));
  }
  function stopDive() {
    if (!dive.playing) return;
    dive.playing = false;
    playState(diveButton, false, startDiveLabel, stopDiveLabel);
    queue(true, false);
  }
  function finishDive() {
    stopDive();
    view = { ...diveTarget };
    syncIterations();
    choose({ ...diveTarget });
    queue(true, true);
  }
  diveButton.addEventListener('click', () => {
    if (dive.playing) { stopDive(); return; }
    const bounds = stage.getBoundingClientRect();
    if (bounds.bottom <= 0 || bounds.top >= innerHeight) stage.scrollIntoView({ block: 'nearest' });
    setPlace(null);
    hovered = null;
    if (reduced.matches) { finishDive(); return; }
    view = { ...home };
    syncIterations();
    queue(true, false);
    diveElapsed = 0;
    diveLastDraw = -Infinity;
    dive.playing = true;
    playState(diveButton, true, startDiveLabel, stopDiveLabel);
  });
  function setPlace(id) {
    selectedPlace = id;
    document.querySelectorAll('[data-place]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.place === selectedPlace));
    });
  }
  function choose(point) {
    c = point;
    hovered = null;
    showOrbit();
    queue(false, true);
  }
  function zoom(factor, anchor = { x: view.x, y: view.y }, current = anchor) {
    stopDive();
    const span = clamp(view.span * factor, minSpan, maxSpan);
    const ratio = span / view.span;
    view = { x: clamp(anchor.x - (current.x - view.x) * ratio, -2.45, 1.35),
      y: clamp(anchor.y - (current.y - view.y) * ratio, -1.7, 1.7), span };
    setPlace(null);
    syncIterations();
    queue(true, false, true);
  }
  function pointAt(clientX, clientY) {
    const rect = stage.getBoundingClientRect(), unit = view.span / rect.height;
    return { x: view.x + (clientX - rect.left - rect.width / 2) * unit,
      y: view.y - (clientY - rect.top - rect.height / 2) * unit, span: view.span };
  }
  function reset(point = inside) {
    stopDive();
    view = { ...home };
    setPlace(null);
    syncIterations();
    choose(point);
    syncMarker();
    queue(true, true);
  }
  $('mandel-home').addEventListener('click', () => reset());
  $('mandel-in').addEventListener('click', () => zoom(.55));
  $('mandel-out').addEventListener('click', () => zoom(1 / .55));
  $('julia-in').addEventListener('click', () => reset(inside));
  $('julia-out').addEventListener('click', () => reset(outside));
  $('julia-pick').addEventListener('click', event => {
    pickMode = !pickMode;
    event.currentTarget.setAttribute('aria-pressed', String(pickMode));
  });
  document.querySelectorAll('[data-place]').forEach(button => button.addEventListener('click', () => {
    stopDive();
    const id = button.dataset.place, place = places[id];
    view = { ...place };
    setPlace(id);
    syncIterations();
    choose({ x: place.x, y: place.y, span: place.span });
    queue(true, true);
  }));
  listenRange('iterations', value => {
    manualIterations = true;
    iterations = value;
    syncIterations();
    showOrbit();
    queue(true, true);
  });
  autoButton.addEventListener('click', () => {
    manualIterations = false;
    syncIterations();
    showOrbit();
    queue(true, true);
  });
  $('palette').addEventListener('change', event => { palette = event.target.value; queue(true, true); });

  const points = new Map();
  let dragStart, pinched = false, moved = false;
  function touchGeometry() {
    const [[x, y], [xx, yy]] = points.values();
    return { center: [(x + xx) / 2, (y + yy) / 2], distance: Math.hypot(x - xx, y - yy) };
  }
  stage.addEventListener('pointerdown', event => {
    if (event.button !== 0 || points.size >= 2) return;
    stopDive();
    if (!points.size) { dragStart = [event.clientX, event.clientY]; pinched = moved = false; }
    points.set(event.pointerId, [event.clientX, event.clientY]);
    stage.setPointerCapture(event.pointerId);
    if (points.size === 2) { pinched = true; hovered = null; queue(false, true); }
  });
  stage.addEventListener('pointermove', event => {
    const coords = [event.clientX, event.clientY];
    const before = points.get(event.pointerId);
    if (!before) {
      if (!dive.playing && !points.size && event.pointerType === 'mouse') {
        hovered = pointAt(...coords);
        queue(false, true, true);
      }
      return;
    }
    const pinch = points.size === 2 ? touchGeometry() : null;
    points.set(event.pointerId, coords);
    if (pinch) {
      const after = touchGeometry();
      zoom(pinch.distance / Math.max(2, after.distance), pointAt(...pinch.center), pointAt(...after.center));
      return;
    }
    if (pinched) return;
    moved ||= Math.hypot(coords[0] - dragStart[0], coords[1] - dragStart[1]) > 3;
    if (!moved) return;
    if (pickMode) {
      hovered = pointAt(...coords);
      queue(false, true, true);
    } else {
      hovered = null;
      zoom(1, pointAt(...before), pointAt(...coords));
    }
  });
  function finish(event) {
    if (!points.delete(event.pointerId) || points.size) return;
    if (event.type === 'pointerup' && !pinched && (!moved || pickMode)) choose(pointAt(event.clientX, event.clientY));
    else { hovered = null; queue(true, true); }
  }
  stage.addEventListener('pointerup', finish);
  stage.addEventListener('pointercancel', finish);
  stage.addEventListener('lostpointercapture', finish);
  stage.addEventListener('pointerleave', () => { if (!points.size) { hovered = null; queue(false, true); } });
  stage.addEventListener('dblclick', event => zoom(.47, pointAt(event.clientX, event.clientY)));
  stage.addEventListener('wheel', event => {
    event.preventDefault();
    const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 400 : 1;
    zoom(Math.exp(clamp(event.deltaY * units, -240, 240) * .0021), pointAt(event.clientX, event.clientY));
  }, { passive: false });
  stage.addEventListener('keydown', event => {
    const shift = view.span * .10;
    const keys = { ArrowLeft: [-shift, 0], ArrowRight: [shift, 0], ArrowUp: [0, shift], ArrowDown: [0, -shift] };
    if (event.key in keys) {
      const [dx,dy] = keys[event.key];
      zoom(1, { x: view.x + dx, y: view.y + dy });
    } else if (event.key === '+' || event.key === '=') zoom(.55);
    else if (event.key === '-') zoom(1 / .55);
    else if (event.key === 'Enter' || event.key === ' ') {
      stopDive();
      choose({ ...view });
    }
    else return;
    event.preventDefault();
  });

  const onCPU = active => { $('fr-render-note').hidden = !active; };
  watch(mandelCanvas, visible => {
    if (visible && !mandel) mandel = createRenderer(mandelCanvas, onCPU);
    if (!mandel) return;
    mandel.visible = visible;
    if (visible) queue(true, false);
  });
  watch(juliaCanvas, visible => {
    if (visible && !julia) julia = createRenderer(juliaCanvas);
    if (!julia) return;
    julia.visible = visible;
    if (visible) queue(false, true);
  });
  reduced.addEventListener('change', () => { if (reduced.matches && dive.playing) finishDive(); });
  new ResizeObserver(syncMarker).observe(stage);
  showOrbit();
}

function drawOrbit(scene, response, shown = Infinity) {
  const { g, w, h } = scene;
  background(scene, '#263d50');
  const points = response.escaped ? response.points : response.points.slice(0, 65);
  const bound = Math.max(2.48, ...points.map(([x,y]) => Math.max(Math.abs(x), Math.abs(y)) + .27));
  const scale = h * .45 / bound;
  const sx = x => w / 2 + x * scale, sy = y => h / 2 - y * scale;
  for (let i = -Math.ceil(w / scale / 2); i <= w / scale / 2; i++) line(g, [[sx(i),13],[sx(i),h - 13]], i ? '#a7c8df1b' : '#a7c8df69');
  for (let i = -Math.floor(bound); i <= bound; i++) line(g, [[22,sy(i)],[w - 22,sy(i)]], i ? '#a7c8df1b' : '#a7c8df69');
  g.save();
  g.setLineDash([5, 6]);
  g.beginPath(); g.arc(sx(0), sy(0), 2 * scale, 0, Math.PI * 2);
  g.strokeStyle = '#86cbb3a6'; g.lineWidth = 1.5; g.stroke();
  g.restore();
  const trace = points.slice(0, shown + 1).map(([x,y]) => [sx(x),sy(y)]);
  line(g, trace, '#c1eddbb0', 2);
  trace.forEach(([x,y], i) => {
    const escaped = response.escaped === i && i !== 0;
    const last = i === trace.length - 1;
    g.fillStyle = escaped ? '#ffae90' : last || i === 0 ? '#ffe1ab' : '#86dcca';
    g.beginPath(); g.arc(x, y, escaped || last ? 4.5 : 2.6, 0, Math.PI * 2); g.fill();
  });
}
