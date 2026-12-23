(() => {
  'use strict';

  const P = ThreeBodyPhysics, { L, presets } = ThreeBodyLesson;
  const el = id => document.getElementById(id);
  const colors = ['#ffc27e', '#75e8f2', '#d8a4ff'];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const stabilityPresets = ['eight', 'triangle', 'equalTriangle'];
  const fields = [
    L('Mass', '质量'), L('Position x', '位置 x'), L('Position y', '位置 y'), L('Position z', '位置 z'),
    L('Velocity x', '速度 x'), L('Velocity y', '速度 y'), L('Velocity z', '速度 z'), L('Radius', '半径')
  ];
  const text = {
    play: ThreeBodyLesson.play, pause: ThreeBodyLesson.pause,
    no3d: L('3D unavailable · 2D fallback', '立体视图不可用，已切回平面视图'),
    position: L('Position shift', '位置改变量'), velocity: L('Velocity shift', '速度改变量'),
    webgl: L('3D view', '3D 视图'),
    edit: L('Drag a body or an arrow tip to edit.', '拖动天体或箭头尖端即可编辑。'),
    orbit: L('Drag to rotate. Scroll or pinch to zoom.', '拖动旋转，滚动或双指缩放。'),
    editOrbit: L('Drag bodies or arrow tips to edit. Drag empty space to rotate.', '拖动天体或箭头尖端编辑，在空白处拖动旋转。'),
    flatZoom: L('Scroll or pinch to zoom.', '滚动或双指缩放。'),
    visual: L('Colored bodies and their orbital trails', '不同颜色的天体及其运行轨迹'),
    waiting: L('Waiting for contact', '等待天体接触'),
    merged: L('Collision — merged!', '碰撞了！天体已合并！'),
    remnant: L('Merged body', '合并后的天体'),
    editAfterMerge: L('The sliders edit the saved starting conditions.', '滑块调整已保存的初始条件。'),
    plot: L('Logarithmic graph of the largest separation between matching bodies versus model time', '对应天体最大间距随模拟时间变化的对数图'),
    relativeDrift: L('Relative drift', '相对偏差'), absoluteDrift: L('Absolute drift', '绝对偏差'),
    earthView: L('Follow Earth', '跟随地球'),
    jupiterView: L('Rotate with Jupiter', '跟随木星旋转'),
    earthFrame: L('Earth close-up. The gold line marks the lunar nodes. The Sun is outside the view.', '地球特写。金色线段标出月球轨道的交点连线。太阳在画面之外。'),
    jupiterFrame: L('Rotating view · Jupiter stays in the same direction as the asteroid moves around L4 or L5.', '旋转视图中，木星始终处于同一方向，小行星在 L4 或 L5 附近摆动。'),
    butterfly: L('The faint copy starts with body 3 shifted by 0.000001 distance units along the positive x direction.', '半透明的对照模拟将 3 号天体的初始位置沿 x 轴正方向移动百万分之一个距离单位。'),
    stability: L('The faint copy starts with body 3 nudged in the positive y direction. Use the same nudge in each test.', '半透明的对照模拟将 3 号天体的初始位置沿 y 轴正方向移动。用相同的偏移量比较各条轨道。'),
    stable: L('One body has 100 times the mass of each companion. Look for a side ratio near 1.', '其中一个天体的质量是另外每个天体的 100 倍。观察边长比是否接近 1。'),
    unstable: L('All three masses are equal. Look for the side ratio to grow as the triangle changes shape.', '三个天体质量相同。观察三角形变形时，边长比是否增大。'),
    eight: L('Watch the paths as well as the gap. A change in timing can separate the copies even when both follow similar paths.', '除了间距，也要观察轨迹。即使轨迹相似，运行快慢略有差异也会拉开对应天体的距离。'),
    edited: L('Edited starting conditions', '已编辑初始条件'),
    editedStability: L('This run uses edited initial conditions. Restore the preset to test its original stability.', '本次模拟使用编辑过的起点。恢复预设即可测试原始轨道的稳定性。'),
    close: L('An extremely close pass reached the numerical resolution limit. Edit the starting conditions to continue.', '一次极近的交会达到了数值分辨率的极限。请调整初始条件后继续。'),
    escape: L('One body is receding from a bound pair.', '一个天体正在远离一对仍相互束缚的天体。'),
    photo: L('Hubble image of Alpha Centauri A and B', '哈勃拍摄的半人马座 α 星 A 和 B'),
    bodyGroup: L('Body to edit', '选择要编辑的天体'),
    time: L('Model time', '模拟时间'),
    elementsPlot: L('Inner eccentricity and mutual inclination over model time', '内轨道偏心率和两轨道夹角随模拟时间的变化')
  };
  const genericNames = [L('Body 1', '1 号天体'), L('Body 2', '2 号天体'), L('Body 3', '3 号天体')];
  const solarNames = [L('Sun', '太阳'), L('Earth', '地球'), L('Moon', '月球')];
  const jupiterNames = [solarNames[0], L('Jupiter', '木星'), L('Asteroid', '小行星')];
  const galleryKeys = Object.keys(presets).filter(key => key !== 'equalTriangle');
  const rateChoices = [0.25, 0.5, 1, 2, 4];
  const maxTrail = 380;
  const stage = el('orbitStage'), fallback = el('orbitFallback'), editor = el('orbitEditor');
  const chart = el('gapChart'), com = el('orbitCom'), special = el('specialView'), collision = el('orbitCollision');
  const slots = [0, 1, 2], initialActive = [true, true, true];
  const rate = el('orbitRate'), trailLength = el('orbitTrail'), rotate = el('orbitRotate');
  rotate.checked = !reduced.matches;
  const chartContext = chart.getContext('2d');
  const follow = el('follow');
  let direction = 1, epoch = 0, vector = null, flatFrame = 0, webglView, failed3d = false;
  let key = 'spatial', definition = presets[key], selected = 0, experiment = '';
  let start, live, ghost, solver, time, solved, nextSample, sampleEvery, baseline, presetPositions;
  let modelMasses, modelRadii, active, ancestry, frozenAngle, lastMerge, eps;
  let span, editing = null, view3d = null, playing = !reduced.matches, modified = false, visible = false;
  let nextPlot, plotEvery, plotPoints, histories, comparisonHistories, reference;
  let lastRead = -Infinity, lastFallback = 0, dirty = true, status = null, blocked = false;
  let gapSize, elementsSize;
  const shown = new Float64Array(18), shownGhost = new Float64Array(18);
  const checks = Array.from({ length: 1024 }, () => ({
    t: 0, event: null, state: new Float64Array(18), ghost: new Float64Array(18)
  }));
  let firstCheck, checkCount, stepTarget, playbackRate, lastTrail, smoothDrift, filteredMomentum, filteredDrift;
  const elementsCanvas = el('elementsChart'), elementsContext = elementsCanvas.getContext('2d');
  let elementsHistory, nextElement;

  const tr = Lab.L;
  const setText = (node, value) => { if (node.textContent !== value) node.textContent = value; };
  const label = (id, message) => setText(el(id), message ? tr(message) : '');
  const aria = (node, message) => node.setAttribute('aria-label', tr(message));
  const scientific = (n, digits = 2) => {
    if (!Number.isFinite(n)) return '—';
    const [mantissa, exponent] = n.toExponential(digits).split('e');
    return mantissa.replace('-', '−') + 'e' + (exponent[0] === '-' ? '−' : '+') + exponent.slice(1).padStart(2, '0');
  };
  const precise = n => n === 0 ? '0' : Number(n.toPrecision(7)).toString().replace('e-', 'e−');
  // Steady readouts (owner: "这个地方还在跳"): conserved totals show only the digits that cannot flicker, and tiny
  // drifts show as an order of magnitude (one significant digit, or "< 10^k" below the floor).
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const pow10 = k => '10' + String(k).split('').map(c => SUP[c]).join('');
  const steady = (n, digits = 5) => Number.isFinite(n) ? Number(n.toPrecision(digits)).toString().replace('-', '−') : '—';
  const magnitude = (x, floor) => {
    if (!Number.isFinite(x)) return '—';
    if (x < floor) return '< ' + pow10(Math.round(Math.log10(floor)));
    if (x >= 1e-3) return steady(x, 4);
    const k = Math.floor(Math.log10(x)), m = Math.round(x / 10 ** k);
    return m >= 10 ? '≈ ' + pow10(k + 1) : '≈ ' + (m === 1 ? '' : m + '×') + pow10(k);
  };
  const isTriangle = orbit => orbit === 'triangle' || orbit === 'equalTriangle';
  const isTrojan = orbit => orbit === 'trojan4' || orbit === 'trojan5';
  const names = () => key === 'moon' ? solarNames : isTrojan(key) ? jupiterNames : genericNames;
  const massSlider = m => m === 0 ? -10 : Math.log10(m);
  const nudge = () => 10 ** Number(el('orbitNudge').value);
  const defaultSpan = () => key === 'moon' && special.checked ? 0.00185 : definition.span;

  function frameFor(s, masses, earth, rotating, centered, bodies = slots, lockedAngle = 0) {
    const a = 6 * bodies[0], b = 6 * bodies[1];
    const origin = earth ? [s[b], s[b + 1], s[b + 2]] : centered ? P.center(s, masses) : [0, 0, 0];
    const velocity = earth ? [s[b + 3], s[b + 4], s[b + 5]] : centered ? P.center(s, masses, 3) : [0, 0, 0];
    const angle = rotating ? (a === b ? lockedAngle : Math.atan2(s[b + 1] - s[a + 1], s[b] - s[a])) : 0;
    return { origin, velocity, angle, c: Math.cos(angle), s: Math.sin(angle) };
  }

  function coordinates(s, body, frame) {
    const i = body * 6;
    const x = s[i] - frame.origin[0], y = s[i + 1] - frame.origin[1];
    return [frame.c * x + frame.s * y, -frame.s * x + frame.c * y, s[i + 2] - frame.origin[2]];
  }

  const currentFrame = () => {
    const frame = frameFor(shown, modelMasses, key === 'moon' && special.checked,
      isTrojan(key) && special.checked, com.checked, ancestry, frozenAngle);
    if (follow.value !== '') {
      const k = ancestry[Number(follow.value)] * 6;
      frame.origin = shown.slice(k,k+3);
      frame.velocity = shown.slice(k+3,k+6);
    }
    return frame;
  };

  // Store samples in the chosen reference frame, independently of camera zoom.
  function trail() {
    const values = new Float32Array(maxTrail * 3);
    let head = 0, count = 0;
    return {
      values,
      get head() { return head; },
      get count() { return count; },
      endedAt: null,
      add(point) {
        values.set(point, head * 3);
        head = (head + 1) % maxTrail;
        count = Math.min(count + 1, maxTrail);
      }
    };
  }

  function addTrails(t) {
    const frame = currentFrame();
    histories.forEach((history, i) => { if (active[i]) history.add(coordinates(shown, i, frame)); });
    if (ghost) comparisonHistories.forEach((history, i) => history.add(coordinates(shownGhost, i, frame)));
    lastTrail = t;
  }

  function clearTrails() {
    histories = Array.from({ length: 3 }, trail);
    comparisonHistories = Array.from({ length: 3 }, trail);
    addTrails(time);
    nextSample = time + sampleEvery;
    dirty = true;
  }

  function restart(preserveScale = false, turn = null) {
    if (!turn) { epoch = 0; direction = 1; }
    live = turn ? turn.state : start.s.slice();
    ghost = experiment ? live.slice() : null;
    if (turn) ghost = turn.ghost;
    else if (ghost) ghost[experiment === 'stability' ? 13 : 12] += experiment === 'stability' ? nudge() : 1e-6;
    active = initialActive;
    ancestry = slots;
    frozenAngle = 0;
    lastMerge = null;
    el('collisionFlash').getAnimations().forEach(animation => animation.cancel());
    modelMasses = start.masses;
    modelRadii = start.radii;
    eps = collision.checked ? P.SOFTENING : start.eps;
    solver = P.integrator(start.masses, eps, collision.checked ? start.radii : null, direction);
    if (!turn) baseline = P.totals(live, start.masses, eps, collision.checked);
    time = solved = 0;
    firstCheck = checkCount = 0;
    stepTarget = null;
    playbackRate = definition.rate * rateChoices[rate.value];
    capture(0);
    shown.set(live);
    if (ghost) shownGhost.set(ghost);
    sampleEvery = definition.trailInterval ?? Math.max(0.003, definition.duration / (key === 'burrau' ? 820 : 230));
    plotEvery = Math.max(0.025, Math.min(sampleEvery, 0.12));
    nextPlot = plotEvery;
    plotPoints = ghost ? [[0, P.gap(live, ghost)]] : [];
    const elements = key === 'kozai' && P.innerElements(live, start.masses);
    elementsHistory = elements ? [[0, elements.e, elements.inclination]] : [];
    nextElement = 0.5;
    smoothDrift = filteredDrift = 0;
    filteredMomentum = Math.hypot(...baseline.p);
    if (!preserveScale) span = defaultSpan();
    status = null;
    blocked = false;
    clearTrails();
    if (collision.checked) {
      solver.advance([live], 0, 0, 3, capture);
      sample(0);
    }
    refresh();
    updateReadouts(performance.now());
  }

  function choose(orbit, mode = experiment, run = !reduced.matches, withCollisions = !!presets[orbit].collision) {
    vector = null;
    follow.value = '';
    el('shareLink').hidden = true;
    key = orbit;
    definition = presets[key];
    collision.checked = withCollisions;
    experiment = withCollisions || (mode === 'stability' && !stabilityPresets.includes(key)) ? '' : mode;
    selected = 0;
    playing = run;
    modified = false;
    special.checked = key === 'moon' || isTrojan(key);
    start = P.preset(key);
    presetPositions = start.s.slice();
    reference = null;
    if (key === 'eight') schedulePreview(key);
    restart();
    setEditorValues();
    home();
  }

  function setExperiment(mode, orbit = key) {
    el('shareLink').hidden = true;
    if (mode && orbit !== key) {
      choose(orbit, mode);
      return;
    }
    experiment = mode;
    if (mode) collision.checked = false;
    restart();
  }

  function editStart() {
    el('shareLink').hidden = true;
    modified = true;
    playing = false;
    start.eps = key === 'moon' ? 1e-6 : 0.001;
    restart(true);
  }

  function home() {
    if (view3d) view3d.home();
    flatView.home();
    dirty = true;
  }

  function fitBodies() {
    const frame = currentFrame();
    const bodies = key === 'moon' && special.checked && !lastMerge ? [1, 2] : slots.filter(i => active[i]);
    span = Math.max(defaultSpan(), ...bodies.map(i =>
      (Math.hypot(...coordinates(shown, i, frame)) + (collision.checked ? modelRadii[i] : 0)) / 1.16));
    home();
  }

  function escapeDetected() {
    const s = shown, m = start.masses;
    const dist = (a, b) => Math.hypot(s[a] - s[b], s[a + 1] - s[b + 1], s[a + 2] - s[b + 2]);
    const pairs = [[0, 6, 12], [0, 12, 6], [6, 12, 0]];
    pairs.sort((a, b) => dist(a[0], a[1]) - dist(b[0], b[1]));
    const [a, b, c] = pairs[0];
    const innerMass = m[a / 6] + m[b / 6], innerDistance = dist(a, b);
    let innerSpeed2 = 0, radius2 = 0, speed2 = 0, outward = 0;
    for (let k = 0; k < 3; k++) {
      const relativePosition = s[c + k] - (m[a / 6] * s[a + k] + m[b / 6] * s[b + k]) / innerMass;
      const relativeVelocity = s[c + k + 3] - (m[a / 6] * s[a + k + 3] + m[b / 6] * s[b + k + 3]) / innerMass;
      innerSpeed2 += (s[a + k + 3] - s[b + k + 3]) ** 2;
      radius2 += relativePosition ** 2;
      speed2 += relativeVelocity ** 2;
      outward += relativePosition * relativeVelocity;
    }
    const radius = Math.sqrt(radius2);
    return radius > Math.max(7, 8 * innerDistance) && outward > 0
      && innerSpeed2 / 2 < innerMass / innerDistance && speed2 / 2 > (innerMass + m[c / 6]) / radius;
  }

  const checkpoint = index => checks[(firstCheck + index) % checks.length];

  function capture(t, event = null) {
    const next = checkpoint(checkCount++);
    next.t = t;
    next.event = event;
    next.state.set(live);
    if (ghost) next.ghost.set(ghost);
  }

  function fillTimeline(target) {
    const deadline = performance.now() + 3;
    const runs = ghost ? [live, ghost] : [live];
    // A frame budget can interrupt a fixed interval, never change its end.
    let cell = Math.floor((solved+1e-13)*40)+1;
    while (target - solved > 1e-13 && checkCount < checks.length && performance.now() < deadline) {
      const previous = solved;
      const attempts = Math.min(32, checks.length - checkCount);
      solved = solver.advance(runs, solved, cell/40, attempts, capture);
      if (solved >= cell/40) cell++;
      if (solved === previous && attempts === 32) {
        blocked = true;
        break;
      }
    }
  }

  function showMerge(event, state) {
    const { a, b } = event;
    shown.set(event.before);
    const before = currentFrame();
    histories[a].add(coordinates(shown, a, before));
    histories[b].add(coordinates(shown, b, before));
    histories[b].endedAt = event.time;
    if (ancestry[0] !== ancestry[1]) {
      frozenAngle = Math.atan2(shown[6 * ancestry[1] + 1] - shown[6 * ancestry[0] + 1],
        shown[6 * ancestry[1]] - shown[6 * ancestry[0]]);
    }
    active = event.active;
    ancestry = ancestry.map(i => i === b ? a : i);
    modelMasses = event.masses;
    modelRadii = event.radii;
    shown.set(state);
    histories[a].add(coordinates(shown, a, currentFrame()));
    lastTrail = event.time;
    lastMerge = event;
    vector = null;
    baseline = event.after;
    smoothDrift = filteredDrift = 0;
    filteredMomentum = Math.hypot(...baseline.p);
    lastRead = -Infinity;
    if (!reduced.matches) {
      el('collisionFlash').animate([{ opacity: 0.36 }, { opacity: 0 }], { duration: 540, easing: 'ease-out' });
    }
    refresh();
  }

  function sample(t) {
    while (checkCount > 1 && checkpoint(1).t <= t) {
      firstCheck = (firstCheck + 1) % checks.length;
      checkCount--;
      const next = checkpoint(0);
      if (next.event) showMerge(next.event, next.state);
    }
    const a = checkpoint(0);
    if (checkCount === 1 || t <= a.t) {
      shown.set(a.state);
      if (ghost) shownGhost.set(a.ghost);
      return;
    }
    const b = checkpoint(1), h = b.t - a.t, u = (t - a.t) / h;
    P.interpolate(a.state, b.event?.before ?? b.state, direction*h, u, shown);
    if (ghost) P.interpolate(a.ghost, b.ghost, direction*h, u, shownGhost);
  }

  function present(target) {
    // Every trail and chart sample uses the same timeline as the bodies.
    const nextTime = () => Math.min(nextSample, ghost ? nextPlot : Infinity, key === 'kozai' && !lastMerge ? nextElement : Infinity);
    for (let at = nextTime(); at <= target; at = nextTime()) {
      sample(at);
      if (at === nextSample) {
        addTrails(at);
        nextSample += sampleEvery;
      }
      if (ghost && at === nextPlot) {
        plotPoints.push([at, P.gap(shown, shownGhost)]);
        if (plotPoints.length > 450) {
          plotPoints = plotPoints.filter((_, i) => i % 2 === 0);
          plotEvery *= 2;
        }
        nextPlot += plotEvery;
      }
      if (key === 'kozai' && !lastMerge && at === nextElement) {
        const elements = P.innerElements(shown, modelMasses);
        if (elements) elementsHistory.push([at, elements.e, elements.inclination]);
        if (elementsHistory.length > 840) elementsHistory.shift();
        nextElement += 0.5;
      }
    }
    time = target;
    sample(time);
    dirty = true;
  }

  function tick(dt, timestamp) {
    if (!visible || document.hidden || !start) return;
    if (editing) return;
    if (playing) {
      const nominal = definition.rate * rateChoices[rate.value];
      // A close pass can need many tiny RK steps within a single display frame.
      // Keep a lead of accepted states and ease the clock only if that lead runs low.
      if (!blocked) fillTimeline(time + 0.15 * Math.max(nominal, playbackRate));
      const lead = checkpoint(checkCount - 1).t - time;
      const supported = Math.min(nominal, lead / 0.085);
      playbackRate += (supported - playbackRate) * -Math.expm1(-dt / (supported < playbackRate ? 0.12 : 0.38));
      // Ease into the last available sample if integration temporarily falls behind.
      present(time + Math.min(dt * playbackRate, lead * -Math.expm1(-dt / 0.045)));
      if (blocked && lead <= 1e-9) stopAtLimit(timestamp);
    } else if (stepTarget !== null) {
      finishStep(timestamp);
    }
    if (playing && timestamp - lastRead >= 250) updateReadouts(timestamp);
  }

  function stopAtLimit(timestamp) {
    playing = false;
    stepTarget = null;
    status = text.close;
    refresh();
    updateReadouts(timestamp);
  }

  function finishStep(timestamp) {
    if (!blocked) fillTimeline(stepTarget);
    const end = checkpoint(checkCount - 1).t;
    // Free consumed checkpoints even when a close pass fills the buffer before the target.
    present(Math.min(end, stepTarget));
    if (end + 1e-13 >= stepTarget || blocked) {
      stepTarget = null;
      if (blocked) stopAtLimit(timestamp);
      else updateReadouts(timestamp);
    }
  }

  function picture() {
    const frame = editing?.frame ?? currentFrame();
    const positions = [0, 1, 2].map(i => coordinates(shown, i, frame));
    const normalize = p => p.map(v => v / span);
    const points = positions.map(normalize);
    const showHandles = editor.open && !playing && !lastMerge;
    const handles = showHandles ? points.map((p, i) => {
      const k = 6 * i + 3;
      const x = shown[k] - frame.velocity[0], y = shown[k + 1] - frame.velocity[1], z = shown[k + 2] - frame.velocity[2];
      const speed = Math.hypot(x, y, z), atRest = speed < 1e-10;
      const timeScale = atRest ? definition.arrowTime
        : Math.max(0.24 * span / speed, Math.min(definition.arrowTime, 0.85 * span / speed));
      const scale = timeScale / span;
      const delta = atRest ? [0.24, 0, 0] : [(frame.c * x + frame.s * y) * scale, (-frame.s * x + frame.c * y) * scale, z * scale];
      return { tip: p.map((v, axis) => v + delta[axis]), timeScale, atRest };
    }) : null;
    let landmark = null;
    if (isTrojan(key) && special.checked && !lastMerge) {
      const [sun, jupiter] = points;
      const dx = jupiter[0] - sun[0], dy = jupiter[1] - sun[1];
      const half = (key === 'trojan4' ? 1 : -1) * Math.sqrt(3) / 2;
      landmark = [sun[0] + 0.5 * dx - half * dy, sun[1] + 0.5 * dy + half * dx, sun[2]];
    }
    const lunar = key === 'moon' && special.checked && !lastMerge ? P.innerElements(shown, modelMasses, true) : null;
    return {
      span, points, selected, handles, glow: Number(el('orbitGlow').value)/100,
      vector: vector && vector.map(p => normalize(coordinates(p, selected, frame))), landmark, landmarkName: key === 'trojan4' ? 'L4' : 'L5',
      ghost: ghost && points.map((_, i) => normalize(coordinates(shownGhost, i, frame))),
      trails: histories, comparisonTrails: comparisonHistories, active,
      trailPhase: Math.min(1, (time - lastTrail) / sampleEvery),
      trailAges: histories.map(history => history.endedAt === null ? 0 : (time - history.endedAt) / sampleEvery),
      physicalRadii: collision.checked ? modelRadii.map(radius => radius / span) : null,
      trailCount: Math.round(maxTrail * trailLength.value / 100),
      reference: follow.value === '' && !modified && !lastMerge ? reference : null,
      node: lunar?.node,
      edge: lastMerge ? '' : isTriangle(key) ? 'triangle' : key === 'euler' || landmark ? 'line' : '',
      radii: key === 'moon' ? [1.2, 0.95, 0.68] : isTrojan(key) ? [1.25, 0.87, 0.62] : [1, 1, 1]
    };
  }

  function measureNudge(initial, kind, current = shown) {
    const k = selected*6, offset = kind === 'position' ? k : k+3;
    const delta = slots.map(i=>current[offset+i]-initial[offset+i]);
    const end = initial.slice();
    slots.forEach(i=>end[k+i] += delta[i]*(kind==='position' ? 1 : definition.arrowTime));
    vector = [initial,end];
    vector.kind = kind;
    el('lastNudge').parentNode.hidden = false;
    label('nudgeLabel',text[kind]);
    setText(el('lastNudge'), (kind==='position' ? 'Δr ' : 'Δv ')+steady(Math.hypot(...delta),4));
    dirty = true;
  }

  stage.addEventListener('keydown',event=>{
    if (editing || event.ctrlKey || event.metaKey) return;
    if (event.key==='Home' || event.key==='End') {
      event.preventDefault(); choose(key,experiment,playing); return;
    }
    const kbd = event.key.toLowerCase();
    if (['+','=','-','−'].includes(kbd)) {
      event.preventDefault();
      (view3d || flatView).zoom(['+','='].includes(kbd) ? 1.2 : 1/1.2);
      return;
    }
    if (view3d && ['w','a','s','d'].includes(kbd)) {
      event.preventDefault(); rotate.checked = false; view3d.turn(kbd); return;
    }
    const arrows = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,-1],ArrowUp:[0,1]};
    if (!Object.hasOwn(arrows,event.key) || lastMerge) return;
    event.preventDefault();
    const initial = shown.slice(), resume = playing;
    const [dx,dy] = arrows[event.key], {c,s} = currentFrame();
    const step = span*(event.altKey ? 0.001 : 0.01);
    const k = selected*6+(event.shiftKey ? 3 : 0);
    shown[k] += (dx*c-dy*s)*step;
    shown[k+1] += (dx*s+dy*c)*step;
    measureNudge(initial,event.shiftKey ? 'velocity' : 'position');
    start.s = shown.slice();
    editStart();
    playing = resume;
    setEditorValues();
  });

  function setupDrag(canvas, renderer) {
    let drag = null;
    // On touch devices only the star and arrow targets claim a vertical
    // drag. The rest of the flat sky remains available for page scrolling.
    const surface = canvas === fallback ? stage : canvas;
    surface.addEventListener('pointerdown', event => {
      if (canvas === fallback && view3d) return;
      if (editing || lastMerge || drag || event.button !== 0 || !event.isPrimary) return;
      const drawing = picture(), rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left, y = event.clientY - rect.top;
      let closest = null;
      drawing.points.forEach((point, body) => {
        for (const [kind, candidate] of [['position', point], ['velocity', drawing.handles?.[body].tip]]) {
          if (!candidate) continue;
          const p = renderer.project(candidate);
          const distance = p && Math.hypot(x - p[0], y - p[1]);
          if (p && distance <= 23 && (!closest || distance < closest.distance)) {
            closest = { kind, body, candidate, distance };
          }
        }
      });
      if (!closest) return;
      const delta = renderer.dragPlane(closest.candidate, event);
      if (!delta) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      canvas.setPointerCapture(event.pointerId);
      vector = null;
      stage.focus({preventScroll:true});
      selected = closest.body;
      setEditorValues();
      drag = { ...closest, delta, id: event.pointerId, resume:playing, initial: shown.slice(), x, y, span, moved: false };
      editing = { frame: currentFrame() };
      dirty = true;
    }, true);
    canvas.addEventListener('pointermove', event => {
      if (!drag || event.pointerId !== drag.id) return;
      event.stopImmediatePropagation();
      const rect = canvas.getBoundingClientRect();
      if (!drag.moved && Math.hypot(event.clientX - rect.left - drag.x, event.clientY - rect.top - drag.y) < 3) return;
      const change = drag.delta(event);
      if (!change) return;
      const { c, s } = editing.frame;
      if (!drag.moved) drag.factor = drag.span / (drag.kind === 'velocity' ? picture().handles[drag.body].timeScale : 1);
      drag.moved = true;
      const k = drag.body * 6 + (drag.kind === 'velocity' ? 3 : 0);
      shown.set(drag.initial);
      shown[k] += drag.factor * (c * change[0] - s * change[1]);
      shown[k + 1] += drag.factor * (s * change[0] + c * change[1]);
      shown[k + 2] += drag.factor * change[2];
      measureNudge(drag.initial,drag.kind);
    }, true);
    const finish = event => {
      if (!drag || event.pointerId !== drag.id) return;
      const last = drag;
      drag = editing = null;
      if (last.moved && event.type === 'pointerup') {
        start.s = shown.slice();
        editStart();
        playing = last.resume;
        setEditorValues();
      } else {
        shown.set(last.initial);
        vector = null;
        refresh();
      }
      if (canvas.hasPointerCapture(last.id)) canvas.releasePointerCapture(last.id);
      dirty = true;
    };
    const cancel = () => { if (drag) finish({pointerId:drag.id}); };
    new ResizeObserver(cancel).observe(canvas);
    document.addEventListener('visibilitychange',cancel);
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(type, finish, true);
  }

  function loadHash() {
    if (!location.hash.startsWith('#setup=') || location.hash.length>4096) return;
    let data;
    try { data = JSON.parse(decodeURIComponent(location.hash.slice(7))); } catch { return; }
    const valid = (a,n,min,max) => Array.isArray(a) && a.length===n &&
      a.every(v=>Number.isFinite(v) && v>=min && v<=max);
    if (!data || typeof data.key !== 'string' || !Object.hasOwn(presets,data.key) || !valid(data.s,18,-1e8,1e8) ||
        !valid(data.m,3,0,100) || !data.m.some(m=>m>=1e-10) || !valid(data.r,3,0,1e5)) return;
    const mode = ['butterfly','stability'].includes(data.experiment) ? data.experiment : '';
    choose(data.key,mode,false,!!data.c);
    if (Number.isFinite(data.nudge)) el('orbitNudge').value = data.nudge;
    if (Number.isInteger(data.speed)) rate.value = data.speed;
    if (Number.isFinite(data.trail)) trailLength.value = data.trail;
    if (typeof data.center === 'boolean') com.checked = data.center;
    if (['0','1','2'].includes(data.follow)) follow.value = data.follow;
    if (typeof data.special === 'boolean') special.checked = data.special && !follow.value;
    const originalMasses = start.masses;
    start.s.set(data.s);
    start.masses = data.m;
    start.radii = data.r;
    if (data.edited || data.s.some((v,i)=>v!==presetPositions[i]) ||
        data.m.some((v,i)=>v!==originalMasses[i])) editStart();
    else restart();
    fitBodies(); setEditorValues();
    el('orbit-lab').scrollIntoView({block:'start'});
  }
  window.addEventListener('hashchange',loadHash);
  el('shareStart').onclick = () => {
    const data = {
      key, s:[...start.s], m:start.masses, r:start.radii, c:collision.checked, edited:modified,
      experiment, nudge:Number(el('orbitNudge').value), speed:Number(rate.value),
      trail:Number(trailLength.value), center:com.checked, follow:follow.value, special:special.checked
    };
    history.replaceState(history.state,'','#setup='+encodeURIComponent(JSON.stringify(data)));
    el('shareLink').hidden = false;
    el('savedLink').value = location.href;
    el('savedLink').focus();
    el('savedLink').select();
  };

  function refresh() {
    label('orbitName', definition.name);
    label('orbitHint', definition.story);
    label('orbitPlay', playing ? text.pause : text.play);
    el('orbitPlay').disabled = blocked;
    el('orbitStep').disabled = blocked;
    label('renderMode', failed3d ? text.no3d : text.webgl);
    el('glowControl').hidden = !view3d;
    el('reverseNote').hidden = !collision.checked;
    el('reverse').disabled = collision.checked;
    el('reverse').setAttribute('aria-pressed',direction < 0);
    label('nudgeLabel',text[vector?.kind || 'position']);
    el('lastNudge').parentNode.hidden = !vector;
    if (!vector) setText(el('lastNudge'),'0');
    if (el('savedLink').value !== location.href) el('shareLink').hidden = true;
    el('cameraEdge').hidden = el('orbitRotateRow').hidden = el('depthNote').hidden = !view3d;
    const help = editor.open && !playing ? (lastMerge ? text.editAfterMerge : view3d ? text.editOrbit : text.edit)
      : view3d ? text.orbit : text.flatZoom;
    label('viewHelp', help);
    el('orbitPreset').value = key;
    el('stabilityPreset').value = stabilityPresets.includes(key) ? key : 'triangle';
    el('specialViewRow').hidden = key !== 'moon' && !isTrojan(key);
    label('specialViewLabel', key === 'moon' ? text.earthView : text.jupiterView);
    com.disabled = follow.value !== '' || (key === 'moon' && special.checked);
    label('frameNote', lastMerge ? null : key === 'moon' && special.checked ? text.earthFrame
      : isTrojan(key) && special.checked ? text.jupiterFrame : null);
    el('lunarReadout').hidden = key !== 'moon' || !special.checked || !!lastMerge;
    el('elementsPanel').hidden = key !== 'kozai' || !!lastMerge;
    el('collisionModeNote').hidden = el('collisionReport').hidden = !collision.checked;
    el('orbitField7').parentElement.hidden = !collision.checked;
    label('collisionEvent', lastMerge ? text.merged : text.waiting);
    el('collisionTimeLine').toggleAttribute('data-pending', !lastMerge);
    setText(el('collisionTime'), lastMerge ? lastMerge.time.toFixed(3) : '0.000');
    setText(el('collisionBefore'), steady(lastMerge?.energyBefore.energy));
    setText(el('collisionAfter'), steady(lastMerge?.after.energy));
    setText(el('collisionHeat'), steady(lastMerge ? lastMerge.heat : NaN));
    el('orbitCompare').setAttribute('aria-pressed', experiment === 'butterfly');
    el('orbitStability').setAttribute('aria-pressed', experiment === 'stability');
    el('gapPanel').hidden = !experiment;
    el('stabilityFields').hidden = experiment !== 'stability';
    el('compareBurrau').hidden = experiment !== 'butterfly' || key === 'burrau';
    el('shapeReadout').hidden = !isTriangle(key);
    label('comparisonNote', experiment === 'stability' ? text.stability : text.butterfly);
    label('stabilityNote', modified ? text.editedStability : key === 'eight' ? text.eight : key === 'triangle' ? text.stable : text.unstable);
    label('experimentStatus', status || (modified ? text.edited : null));
    el('experimentStatus').classList.toggle('reserve-status', key === 'burrau' || key === 'inclined' || modified);
    setText(el('nudgeValue'), scientific(nudge()));
    setText(el('rateText'), rateChoices[rate.value] + '×');
    setText(el('trailText'), trailLength.value + '%');
    for (const button of el('orbitGallery').querySelectorAll('button')) button.setAttribute('aria-pressed', button.dataset.orbit === key);
    const bodies = names();
    el('bodyKey').querySelectorAll('button').forEach((node, i) => {
      node.hidden = !active[i];
      node.setAttribute('aria-pressed',i===selected);
      setText(node, tr(lastMerge && ancestry.filter(slot => slot === i).length > 1 ? text.remnant : bodies[i]));
    });
    el('editorBodies').querySelectorAll('button').forEach((node, i) => {
      setText(node, tr(bodies[i]));
      node.setAttribute('aria-pressed', selected === i);
    });
    dirty = true;
  }

  // Owner: "点播放的时候跳". The metric cells changed height when playback started (the drift line re-wrapped),
  // which moved every section below. Keep each cell at the tallest height it has had, so play/pause never shifts layout.
  const holdMetricHeights = () => document.querySelectorAll('.orbit-metrics dt, .orbit-metrics dd').forEach(cell => {
    const h = cell.getBoundingClientRect().height;
    if (h > (parseFloat(cell.style.minHeight) || 0)) cell.style.minHeight = Math.ceil(h) + 'px';
  });
  function updateReadouts(timestamp) {
    const elapsed = Math.max(0, timestamp - lastRead);
    lastRead = timestamp;
    if (!editing) holdMetricHeights();
    // The conservation checks use an accepted RK state, never a display interpolation.
    const now = P.totals(checkpoint(0).state, modelMasses, eps, collision.checked);
    const absolute = Math.abs(baseline.energy) < 1e-10;
    const energyDrift = Math.abs(now.energy - baseline.energy) * (absolute ? 1 : 100 / Math.abs(baseline.energy));
    const dampTiny = (previous, value, floor) => {
      if (Math.max(previous, value) > 1000 * floor) return value;
      const average = previous + (value - previous) * -Math.expm1(-elapsed / 420);
      return average < floor ? 0 : average;
    };
    smoothDrift = dampTiny(smoothDrift, energyDrift, absolute ? 1e-14 : 1e-11);
    filteredMomentum = dampTiny(filteredMomentum, Math.hypot(...now.p), 2e-14);
    filteredDrift = dampTiny(filteredDrift, Math.hypot(...now.p.map((p, i) => p - baseline.p[i])), 2e-14);
    setText(el('orbitClock'), (epoch+direction*time).toFixed(2));
    setText(el('barycenter'), P.center(checkpoint(0).state,modelMasses)
      .map(x=>Math.abs(x)<1e-10 ? '0' : steady(x,3)).join(', '));
    setText(el('orbitEnergy'), steady(baseline.energy + Math.round((now.energy - baseline.energy) / Math.abs(baseline.energy || 1) * 1e5) / 1e5 * Math.abs(baseline.energy || 1)));
    setText(el('orbitEnergyDrift'), magnitude(smoothDrift, absolute ? 1e-12 : 1e-6) + (absolute ? '' : '%'));
    label('energyDriftLabel', absolute ? text.absoluteDrift : text.relativeDrift);
    setText(el('orbitMomentum'), magnitude(filteredMomentum, 1e-12));
    setText(el('orbitMomentumDrift'), magnitude(filteredDrift, 1e-12));
    if (!status && !lastMerge && (key === 'burrau' || key === 'inclined') && !modified && escapeDetected()) {
      status = text.escape;
      label('experimentStatus', status);
    }
    if (ghost) {
      setText(el('gapValue'), scientific(P.gap(checkpoint(0).state, checkpoint(0).ghost)));
      if (isTriangle(key)) setText(el('shapeValue'), (1 + P.triangleDistortion(checkpoint(0).ghost)).toFixed(5));
      drawChart();
    }
    if (key === 'kozai' && !lastMerge) {
      const elements = P.innerElements(checkpoint(0).state, modelMasses);
      setText(el('innerE'), elements ? elements.e.toFixed(3) : '—');
      setText(el('innerI'), elements ? elements.inclination.toFixed(1) + '°' : '—');
      drawElements();
    }
    if (key === 'moon' && special.checked && !lastMerge) {
      const elements = P.innerElements(checkpoint(0).state, modelMasses, true);
      const degrees = (elements?.node * 180 / Math.PI + 360) % 360;
      setText(el('lunarNode'), Number.isFinite(degrees) ? ((Math.round(degrees * 10) % 3600) / 10).toFixed(1) + '°' : '—');
    }
  }

  function sizeCanvas(canvas, ctx, w, h) {
    if (!w || !h || !ctx) return null;
    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    const width = Math.round(w * ratio), height = Math.round(h * ratio);
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    return [w, h];
  }

  function canvasSize(canvas, ctx) {
    return sizeCanvas(canvas, ctx, canvas.clientWidth, canvas.clientHeight);
  }

  function drawChart() {
    const g = chartContext;
    if (!gapSize || !plotPoints.length) return;
    const [w, h] = gapSize, left = 42, top = 10, bottom = h - 36, right = w - 20;
    const log = gap => Math.log10(Math.max(1e-14, gap));
    const logs = plotPoints.map(point => log(point[1]));
    const upper = Math.max(-3, Math.max(...logs) + 0.2);
    const lower = Math.min(-6, Math.min(...logs) - 0.2);
    const end = Math.max(8, time * 1.04);
    const x = t => left + t / end * (right - left);
    const y = exponent => top + (upper - exponent) / (upper - lower) * (bottom - top);
    const superscripts = '⁰¹²³⁴⁵⁶⁷⁸⁹';
    g.clearRect(0, 0, w, h);
    g.lineWidth = 1;
    g.font = '14px Nunito, sans-serif';
    g.textBaseline = 'middle';
    const firstTick = Math.ceil(lower), tickStride = Math.ceil((upper - lower) / 6);
    for (let exponent = firstTick; exponent <= upper; exponent++) {
      const line = y(exponent);
      g.strokeStyle = '#283650';
      g.beginPath(); g.moveTo(left, line); g.lineTo(right, line); g.stroke();
      g.fillStyle = '#b5c3db';
      if ((exponent - firstTick) % tickStride === 0) {
        const power = String(Math.abs(exponent)).split('').map(digit => superscripts[Number(digit)]).join('');
        g.fillText('10' + (exponent < 0 ? '⁻' : '') + power, 3, line);
      }
    }
    g.textAlign = 'center';
    for (let i = 0; i <= 4; i++) {
      const axisTime = i * end / 4;
      g.fillText(String(Number(axisTime.toFixed(1))), x(axisTime), bottom + 8);
    }
    g.fillText(tr(text.time), (left + right) / 2, h - 9);
    g.textAlign = 'start';
    g.strokeStyle = '#9ceedd'; g.lineWidth = 1.8;
    g.beginPath();
    plotPoints.forEach(([t, gap], i) => i ? g.lineTo(x(t), y(log(gap))) : g.moveTo(x(t), y(log(gap))));
    g.stroke();
    const [lastT, lastGap] = plotPoints.at(-1);
    g.fillStyle = '#9ceedd'; g.beginPath(); g.arc(x(lastT), y(log(lastGap)), 2.5, 0, Math.PI * 2); g.fill();
  }

  function drawElements() {
    const g = elementsContext;
    if (!elementsSize) return;
    const [w, h] = elementsSize, left = 43, right = w - 42, top = 10, bottom = h - 36;
    const begin = Math.max(0, time - 360), end = begin + 360;
    const x = t => left + (t - begin) / (end - begin) * (right - left);
    const y = v => bottom - v * (bottom - top);
    g.clearRect(0, 0, w, h);
    g.font = '14px ui-monospace, monospace';
    g.textBaseline = 'middle';
    g.lineWidth = 1;
    for (const fraction of [0, .25, .5, .75, 1]) {
      g.strokeStyle = '#283650';
      g.beginPath(); g.moveTo(left, y(fraction)); g.lineTo(right, y(fraction)); g.stroke();
      g.textAlign = 'right';
      g.fillStyle = colors[0]; g.fillText(String(fraction), left - 4, y(fraction));
      g.textAlign = 'left';
      g.fillStyle = colors[1]; g.fillText(fraction * 180 + '°', right + 4, y(fraction));
    }
    g.textAlign = 'center';
    g.fillStyle = '#b5c3db';
    for (let i = 0; i <= 4; i++) {
      const t = begin + i * (end - begin) / 4;
      g.fillText(String(Math.round(t)), x(t), bottom + 8);
    }
    g.fillText(tr(text.time), w / 2, h - 9);
    g.save();
    g.beginPath(); g.rect(left, top - 2, right - left, bottom - top + 4); g.clip();
    for (const [field, divisor] of [[1, 1], [2, 180]]) {
      g.strokeStyle = g.fillStyle = colors[field - 1];
      g.lineWidth = 1.8;
      g.beginPath();
      for (const [i, point] of elementsHistory.entries()) {
        (i ? g.lineTo(x(point[0]), y(point[field] / divisor)) : g.moveTo(x(point[0]), y(point[field] / divisor)));
      }
      g.stroke();
      const last = elementsHistory.at(-1);
      if (last) { g.beginPath(); g.arc(x(last[0]), y(last[field] / divisor), 2.7, 0, Math.PI * 2); g.fill(); }
    }
    g.restore();
  }

  function setEditorValues() {
    const index = selected * 6;
    const bodyFields = el('bodyFields').querySelectorAll('input');
    bodyFields.forEach((input, i) => {
      const isRadius = i === fields.length - 1;
      const value = i === 0 ? start.masses[selected] : isRadius ? start.radii[selected] : start.s[index + i - 1];
      const sliderValue = i === 0 ? massSlider(value) : value;
      if (isRadius) {
        const defaultRadius = start.radiusScale * Math.cbrt(start.masses[selected]);
        input.min = 0;
        input.max = Math.max(start.radiusScale * (key === 'moon' ? 0.002 : 5), 5 * defaultRadius, 1.2 * value);
        input.step = 'any';
      } else if (i !== 0) {
        const length = key === 'moon' ? (i < 4 ? 0.006 : 0.13) : (i < 4 ? Math.max(2, definition.span * 2) : 3);
        const mid = key === 'moon' ? presetPositions[index + i - 1] : 0;
        input.min = Math.min(mid - length, sliderValue - length * 0.1);
        input.max = Math.max(mid + length, sliderValue + length * 0.1);
        input.step = length / 1000;
      }
      input.value = sliderValue;
      input.nextElementSibling.textContent = precise(value);
      input.setAttribute('aria-valuetext', precise(value));
    });
    refresh();
  }

  function makeEditor() {
    for (let i = 0; i < 3; i++) {
      const chip = document.createElement('button'), button = document.createElement('button');
      chip.type = 'button';
      chip.onclick = () => { selected = i; vector = null; setEditorValues(); stage.focus({preventScroll:true}); };
      chip.style.setProperty('--body-color', colors[i]);
      button.style.setProperty('--body-color', colors[i]);
      button.type = 'button';
      button.className = 'three-control';
      button.onclick = () => { selected = i; vector = null; setEditorValues(); };
      el('bodyKey').append(chip);
      el('editorBodies').append(button);
    }
    fields.forEach((field, i) => {
      const label = document.createElement('label'), title = document.createElement('span');
      const input = document.createElement('input'), output = document.createElement('output');
      label.className = 'orbit-range';
      title.dataset.zh = field.zh;
      title.textContent = field.en;
      input.type = 'range';
      input.id = 'orbitField' + i;
      if (i === 0) { input.min = -10; input.max = 2; input.step = 0.01; }
      output.setAttribute('for', input.id);
      output.setAttribute('data-read-live', '');
      label.append(title, input, output);
      output.style.gridArea = '1 / 2';
      el('bodyFields').append(label);
      input.addEventListener('input', () => {
        vector = null;
        const value = Number(input.value);
        if (i === 0) {
          const mass = value <= -10 ? 0 : 10 ** value;
          if (mass === 0 && start.masses.every((m, j) => j === selected || m === 0)) {
            input.value = massSlider(start.masses[selected]);
            return;
          }
          const previousDefault = start.radiusScale * Math.cbrt(start.masses[selected]);
          if (start.radii[selected] === previousDefault) start.radii[selected] = start.radiusScale * Math.cbrt(mass);
          start.masses[selected] = mass;
        } else if (i === fields.length - 1) {
          start.radii[selected] = value;
        } else {
          const initial = start.s.slice();
          start.s[selected * 6 + i - 1] = value;
          measureNudge(initial, i < 4 ? 'position' : 'velocity', start.s);
        }
        const display = precise(i === 0 ? start.masses[selected] : value);
        output.textContent = display;
        input.setAttribute('aria-valuetext', display);
        editStart();
        if (i === 0) setEditorValues();
      });
    });
  }

  const previews = new Map(), scheduled = new Map();
  const idle = callback => window.requestIdleCallback ? requestIdleCallback(callback, { timeout: 500 }) : setTimeout(callback, 16);

  function buildPreview(orbit) {
    const setup = P.preset(orbit), { s, masses } = setup;
    const withCollisions = presets[orbit].collision;
    const integrator = P.integrator(masses, setup.eps, withCollisions ? setup.radii : null);
    const paths = [[], [], []];
    let t = 0, i = 0, previewActive = initialActive, previewMasses = masses;
    const recordMerge = (_, event) => {
      if (!event) return;
      const frame = frameFor(event.before, previewMasses, false, false, true);
      for (const body of [event.a, event.b]) paths[body].push(coordinates(event.before, body, frame));
      previewActive = event.active;
      previewMasses = event.masses;
      paths[event.a].push(coordinates(s, event.a, frameFor(s, previewMasses, false, false, true)));
    };
    const runs = [s];
    return () => {
      const deadline = performance.now() + 2;
      for (; i <= 300 && performance.now() < deadline; i++) {
        const target = presets[orbit].duration * i / 300;
        t = integrator.advance(runs, t, target, 70, withCollisions ? recordMerge : null);
        if (t < target) return null;
        const a = frameFor(s, previewMasses, orbit === 'moon', isTrojan(orbit), true);
        paths.forEach((path, b) => { if (previewActive[b]) path.push(coordinates(s, b, a)); });
      }
      if (i < 301) return null;
      if (isTrojan(orbit)) {
        // The Sun and Jupiter stay fixed in the corotating preview.
        paths[0] = [paths[0][0]];
        paths[1] = [paths[1][0]];
      }
      if (orbit === 'moon') paths[0] = [];
      previews.set(orbit, paths);
      return paths;
    };
  }

  const onscreen = new Set();
  let previewPending = false;
  function requestPreview() {
    if (document.hidden || previewPending || !scheduled.size) return;
    previewPending = true;
    idle(renderPreview);
  }
  document.addEventListener('visibilitychange',requestPreview);
  function schedulePreview(orbit, canvas) {
    const completed = previews.get(orbit);
    if (completed) {
      if (canvas) drawTile(canvas, orbit);
      if (key === 'eight' && orbit === key) { reference = completed; dirty = true; }
      return;
    }
    if (scheduled.has(orbit)) {
      if (canvas) scheduled.get(orbit).canvas = canvas;
      requestPreview();
      return;
    }
    scheduled.set(orbit, { canvas, advance: buildPreview(orbit) });
    requestPreview();
  }

  function renderPreview() {
    // A single slice per idle callback keeps visible gallery tiles from competing for a frame.
    previewPending = false;
    if (document.hidden) return;
    const orbit = [...scheduled.keys()].find(k =>
      (visible && k === key) || onscreen.has(scheduled.get(k).canvas?.parentNode));
    if (!orbit) return;
    const job = scheduled.get(orbit);
    if (job.advance()) {
      scheduled.delete(orbit);
      schedulePreview(orbit, job.canvas);
    }
    requestPreview();
  }

  function drawTile(canvas, orbit, phase = 0) {
    const ctx = canvas.getContext('2d'), size = canvasSize(canvas, ctx);
    if (!size) return;
    const [w, h] = size;
    const spatial = ['spatial', 'choreography', 'inclined', 'kozai', 'moon'].includes(orbit);
    const paths = previews.get(orbit).map(path => spatial ? path.map(([x, y, z]) =>
      [0.88 * x + 0.47 * y, -0.24 * x + 0.45 * y + 0.86 * z]) : path);
    const points = paths.flat();
    const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const scale = Math.min((w - 22) / Math.max(1e-8, maxX - minX), (h - 18) / Math.max(1e-8, maxY - minY));
    const x = p => w / 2 + (p[0] - (minX + maxX) / 2) * scale;
    const y = p => h / 2 - (p[1] - (minY + maxY) / 2) * scale;
    ctx.clearRect(0, 0, w, h);
    paths.forEach((path, i) => {
      if (!path.length) return;
      ctx.lineWidth = orbit === 'eight' ? 0.9 : 1.25;
      ctx.strokeStyle = ctx.fillStyle = ctx.shadowColor = colors[i];
      ctx.shadowBlur = 7;
      ctx.globalAlpha = orbit === 'eight' ? 0.6 : 0.8;
      ctx.beginPath();
      path.forEach((p, j) => j ? ctx.lineTo(x(p), y(p)) : ctx.moveTo(x(p), y(p)));
      ctx.stroke();
      ctx.globalAlpha = 1;
      const p = path.length===1 ? path[0] : path[Math.floor(phase*300)];
      if (!p) return;
      ctx.beginPath(); ctx.arc(x(p), y(p), 3.5, 0, Math.PI * 2); ctx.fill();
    });
    ctx.shadowBlur = 0;
  }

  function buildGallery() {
    const hot = new Set();
    let raf = 0, previous = 0, elapsed = 0;
    function animate(now) {
      raf = 0;
      if (previous) elapsed += Math.min(50,now-previous);
      previous = now;
      for (const tile of hot) {
        if (!onscreen.has(tile) || reduced.matches || document.hidden) continue;
        const key = tile.dataset.orbit;
        if (previews.has(key)) drawTile(tile.querySelector('canvas'),key,elapsed/5500%1);
        if (!raf) raf = requestAnimationFrame(animate);
      }
      if (!raf) previous = 0;
    }
    function wake() { if (!raf) raf = requestAnimationFrame(animate); }
    document.addEventListener('visibilitychange',wake);
    reduced.addEventListener('change',wake);
    const near = new IntersectionObserver(entries => {
      for (const item of entries) {
        if (!item.isIntersecting) { onscreen.delete(item.target); continue; }
        onscreen.add(item.target); wake();
        const tile = item.target;

        const canvas = tile.querySelector('canvas'), orbit = tile.dataset.orbit;
        schedulePreview(orbit, canvas);
        tileResize.observe(canvas);
      }
    });
    const tileResize = new ResizeObserver(entries => {
      for (const { target } of entries) if (previews.has(target.parentNode.dataset.orbit)) drawTile(target, target.parentNode.dataset.orbit);
    });
    for (const orbit of galleryKeys) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'orbit-tile';
      button.dataset.orbit = orbit;
      button.innerHTML = '<canvas aria-hidden="true"></canvas><span class="tile-copy"><strong></strong><small></small></span>';
      const [name, story] = button.querySelectorAll('strong,small');
      name.dataset.zh = presets[orbit].name.zh; name.textContent = presets[orbit].name.en;
      story.dataset.zh = presets[orbit].story.zh; story.textContent = presets[orbit].story.en;
      button.onclick = () => { choose(orbit); goToLab(); };
      el('orbitGallery').append(button);
      const focus = () => {
        if (button.matches(':hover,:focus-visible')) hot.add(button);
        else hot.delete(button);
        wake();
      };
      for (const type of ['pointerenter','pointerleave','focus','blur']) button.addEventListener(type,focus);
      near.observe(button);
    }
  }

  function options(id, keys, current) {
    const select = el(id);
    select.replaceChildren(...keys.map(orbit => {
      const option = document.createElement('option');
      option.value = orbit;
      option.textContent = tr(presets[orbit].name);
      return option;
    }));
    select.value = current;
  }

  function goToLab() {
    el('orbit-lab').scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth', block: 'start' });
    el('orbitPreset').focus({ preventScroll: true });
  }

  const flatView = ThreeBodyFlat.create(fallback, colors, maxTrail, canvasSize, () => { dirty = true; });
  function drawFallback(timestamp) {
    flatFrame = 0;
    if (!start || view3d || !visible || document.hidden) return;
    flatFrame = requestAnimationFrame(drawFallback);
    const dt = lastFallback ? Math.min(0.05, (timestamp - lastFallback) / 1000) : 0;
    lastFallback = timestamp;
    tick(dt, timestamp);
    if (visible && dirty) {
      dirty = false;
      flatView.draw(picture());
    }
  }

  function syncClock() {
    lastFallback = 0;
    cancelAnimationFrame(flatFrame);
    flatFrame = 0;
    const awake = visible && !document.hidden && (!!view3d || failed3d);
    if (webglView) webglView.active(awake && !!view3d);
    if (!view3d && awake) flatFrame = requestAnimationFrame(drawFallback);
  }
  document.addEventListener('visibilitychange',syncClock);
  window.ThreeBodySandbox = {
    colors, maxTrail,
    use3d(renderer, failed = false) {
      failed3d = failed;
      if (renderer) webglView = renderer;
      view3d = renderer;
      if (webglView) webglView.show(!!renderer);
      syncClock();
      fallback.hidden = !!renderer;
      if (renderer) aria(renderer.canvas, text.visual);
      lastFallback = 0;
      if (start) refresh();
    },
    setupDrag,
    canRotate: () => rotate.checked && !editing && !editor.open && visible && !document.hidden,
    picture: () => start ? picture() : null,
    tick
  };

  ThreeBodyLesson.registerNarration([...Object.values(text), ...fields, ...genericNames, ...solarNames, ...jupiterNames, L('L4', 'L4'), L('L5', 'L5')]);
  Lab.ready(() => {
    buildGallery();
    makeEditor();
    Lab.translate(el('orbitGallery'));
    Lab.translate(el('bodyFields'));
    choose(key);
    setupDrag(fallback, flatView);
    loadHash();
    const inView = new Set();
    const observer = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (e.isIntersecting) inView.add(e.target);
        else inView.delete(e.target);
      }
      visible = !!inView.size; dirty = true; syncClock(); requestPreview();
    });
    for (const node of [stage,chart,elementsCanvas]) observer.observe(node);
    new ResizeObserver(() => { dirty = true; }).observe(stage);
    new ResizeObserver(([{ contentRect }]) => {
      gapSize = sizeCanvas(chart, chartContext, contentRect.width, contentRect.height);
      drawChart();
    }).observe(chart);
    new ResizeObserver(([{ contentRect }]) => {
      elementsSize = sizeCanvas(elementsCanvas, elementsContext, contentRect.width, contentRect.height);
      drawElements();
    }).observe(elementsCanvas);
  });

  Lab.onLang(() => {
    if (!start) return;
    options('orbitPreset', [...galleryKeys, 'equalTriangle'], key);
    options('stabilityPreset', stabilityPresets, stabilityPresets.includes(key) ? key : 'triangle');
    aria(fallback, text.visual);
    aria(chart, text.plot);
    aria(elementsCanvas, text.elementsPlot);
    aria(el('editorBodies'), text.bodyGroup);
    el('alphaImage').alt = tr(text.photo);
    if (view3d) aria(view3d.canvas, text.visual);
    refresh();
    drawChart();
    drawElements();
  });

  el('reverse').onclick = () => {
    if (collision.checked || editing) return;
    // Turn at an accepted step so interpolation cannot inject energy.
    const last = checkpoint(0);
    epoch += direction*last.t;
    direction *= -1;
    vector = null;
    restart(true,{state:last.state.slice(), ghost:ghost && last.ghost.slice()});
  };
  el('challenge').onclick = () => {
    choose('equalTriangle','',false);
    selected = 2; setEditorValues(); editor.open = true; goToLab();
  };
  el('orbitPreset').onchange = event => choose(event.target.value);
  el('orbitPlay').onclick = () => {
    playing = !playing;
    stepTarget = null;
    if (!playing) updateReadouts(performance.now());
    refresh();
  };
  // A snapshot is always live. It is never part of the recording inventory.
  el('readMetrics').onclick = event => {
    const metrics = document.querySelector('.orbit-metrics').cloneNode(true);
    metrics.querySelectorAll('rt,rp').forEach(node=>node.remove());
    const readings = [...metrics.querySelectorAll('dt,dd')].map(node=>node.textContent.trim());
    speakLiveValue(readings.join(Lab.lang==='zh' ? '，' : ', '));
  };
  el('orbitStep').onclick = () => {
    playing = false;
    stepTarget = (stepTarget ?? time) + sampleEvery;
    finishStep(performance.now());
    refresh();
  };
  el('orbitReset').onclick = () => { vector = null; restart(); };
  el('restorePreset').onclick = () => { choose(key, experiment, false, collision.checked); };
  el('cameraHome').onclick = () => { span = defaultSpan(); home(); };
  el('cameraFit').onclick = fitBodies;
  el('cameraEdge').onclick = () => { rotate.checked = false; view3d?.edge(); };
  reduced.addEventListener('change', event => { if (event.matches) { playing = rotate.checked = false; refresh(); } });
  rate.oninput = () => setText(el('rateText'), rateChoices[rate.value] + '×');
  trailLength.oninput = () => {
    setText(el('trailText'), trailLength.value + '%');
    dirty = true;
  };
  collision.onchange = () => {
    el('shareLink').hidden = true;
    if (collision.checked) experiment = '';
    restart(true);
  };
  for (const control of [com, special, follow]) control.onchange = () => {
    if (control === follow && follow.value !== '') special.checked = false;
    if (control === special && special.checked) follow.value = '';
    span = defaultSpan();
    clearTrails();
    if (follow.value) fitBodies(); else home();
    refresh();
    updateReadouts(performance.now());
  };
  editor.addEventListener('toggle', () => {
    if (editor.open) {
      playing = false;
      stepTarget = null;
      updateReadouts(performance.now());
    }
    refresh();
  });
  el('orbitCompare').onclick = () => setExperiment(experiment === 'butterfly' ? '' : 'butterfly');
  el('compareBurrau').onclick = () => { choose('burrau', 'butterfly'); el('orbitCompare').focus({ preventScroll: true }); };
  el('orbitStability').onclick = () => setExperiment(experiment === 'stability' ? '' : 'stability',
    stabilityPresets.includes(key) ? key : 'triangle');
  el('stabilityPreset').onchange = event => choose(event.target.value, 'stability');
  el('orbitNudge').oninput = () => restart();
  for (const control of [el('orbitNudge'),rate,trailLength,com,special,follow]) {
    control.addEventListener('input',()=>{ el('shareLink').hidden = true; });
  }
  el('tryChaos').onclick = () => { choose('burrau', 'butterfly'); goToLab(); };
  el('tryStability').onclick = () => { choose('triangle', 'stability'); goToLab(); };
  el('labListen').onclick = () => Lab.speak(tr(definition.story));
})();

// Live values use the browser voice and never enter the recording inventory.
function speakLiveValue(text, options = {}) {
  if (Lab.collectAll || window.__cap) { options.onend?.(true); return null; }
  const synth = window.speechSynthesis;
  if (!synth || !window.SpeechSynthesisUtterance) { options.onend?.(false); return null; }
  Lab.stopSpeech();
  const utterance = new SpeechSynthesisUtterance(text);
  const lang = options.lang || Lab.lang;
  const voice = Lab.voiceFor?.(lang);
  utterance.lang = voice?.lang || (lang === 'zh' ? 'zh-CN' : 'en-US');
  if (voice) utterance.voice = voice;
  utterance.rate = (options.rate || .95) * (Lab.speakRate?.() || 1);
  utterance.onend = () => options.onend?.(true);
  utterance.onerror = () => options.onend?.(false);
  const speak = window.SpeechSynthesis?.prototype.speak || synth.speak;
  speak.call(synth, utterance);
  return utterance;
}
