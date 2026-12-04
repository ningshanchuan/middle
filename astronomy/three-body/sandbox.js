(() => {
  'use strict';

  const P = ThreeBodyPhysics, { L, presets } = ThreeBodyLesson;
  const el = id => document.getElementById(id);
  const colors = ['#ffc27e', '#75e8f2', '#d8a4ff'];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const stabilityPresets = ['eight', 'triangle', 'equalTriangle'];
  const fields = [
    L('Mass', '质量'), L('Position x', '位置 x'), L('Position y', '位置 y'), L('Position z', '位置 z'),
    L('Velocity x', '速度 x'), L('Velocity y', '速度 y'), L('Velocity z', '速度 z')
  ];
  const text = {
    play: L('Play', '播放'), pause: L('Pause', '暂停'),
    webgl: L('3D view', '3D 视图'), flat: L('2D view', '2D 视图'),
    edit: L('Drag a body or an arrow tip to edit.', '拖动天体或箭头尖端即可编辑。'),
    orbit: L('Drag to rotate. Scroll or pinch to zoom.', '拖动旋转，滚动或双指缩放。'),
    editOrbit: L('Drag bodies or arrow tips to edit. Drag empty space to rotate.', '拖动天体或箭头尖端编辑，在空白处拖动旋转。'),
    flatZoom: L('Scroll or pinch to zoom.', '滚动或双指缩放。'),
    visual: L('Three colored bodies and their orbital trails', '三种颜色的天体及其运行轨迹'),
    plot: L('Logarithmic graph of the largest separation between matching bodies versus model time', '对应天体最大间距随模拟时间变化的对数图'),
    relativeDrift: L('Relative drift', '相对偏差'), absoluteDrift: L('Absolute drift', '绝对偏差'),
    earthView: L('Follow Earth', '跟随地球'),
    jupiterView: L('Rotate with Jupiter', '跟随木星旋转'),
    earthFrame: L('Earth close-up · the Sun is outside the view.', '地球特写 · 太阳在画面之外。'),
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
    time: L('Model time', '模拟时间')
  };
  const genericNames = [L('Body 1', '1 号天体'), L('Body 2', '2 号天体'), L('Body 3', '3 号天体')];
  const solarNames = [L('Sun', '太阳'), L('Earth', '地球'), L('Moon', '月球')];
  const jupiterNames = [solarNames[0], L('Jupiter', '木星'), L('Asteroid', '小行星')];
  const galleryKeys = Object.keys(presets).filter(key => key !== 'equalTriangle');
  const rateChoices = [0.25, 0.5, 1, 2, 4];
  const maxTrail = 380;
  const stage = el('orbitStage'), fallback = el('orbitFallback'), editor = el('orbitEditor');
  const chart = el('gapChart'), com = el('orbitCom'), special = el('specialView');
  const chartContext = chart.getContext('2d');
  let key = 'eight', definition = presets[key], selected = 0, experiment = '';
  let start, live, ghost, solver, time, requested, nextSample, sampleEvery, baseline, presetPositions;
  let span, editing = null, view3d = null, playing = !reduced.matches, modified = false, visible = true;
  let nextPlot, plotEvery, plotPoints, histories, comparisonHistories, reference;
  let lastRead = -Infinity, lastFallback = 0, dirty = true, status = null, blocked = false;

  const tr = Lab.L;
  const label = (id, message) => { el(id).textContent = message ? tr(message) : ''; };
  const aria = (node, message) => node.setAttribute('aria-label', tr(message));
  const scientific = n => n === 0 ? '0' : n.toExponential(2).replace('e-', 'e−').replace('e+', 'e+');
  const precise = n => n === 0 ? '0' : Number(n.toPrecision(7)).toString().replace('e-', 'e−');
  const isTriangle = orbit => orbit === 'triangle' || orbit === 'equalTriangle';
  const isTrojan = orbit => orbit === 'trojan4' || orbit === 'trojan5';
  const names = () => key === 'moon' ? solarNames : isTrojan(key) ? jupiterNames : genericNames;
  const massSlider = m => m === 0 ? -10 : Math.log10(m);
  const nudge = () => 10 ** Number(el('orbitNudge').value);
  const defaultSpan = () => key === 'moon' && special.checked ? 0.00185 : definition.span;

  function frameFor(s, masses, earth, rotating, centered) {
    const origin = earth ? [s[6], s[7], s[8]] : centered ? P.center(s, masses) : [0, 0, 0];
    const velocity = earth ? [s[9], s[10], s[11]] : centered ? P.center(s, masses, 3) : [0, 0, 0];
    const angle = rotating ? Math.atan2(s[7] - s[1], s[6] - s[0]) : 0;
    return { origin, velocity, c: Math.cos(angle), s: Math.sin(angle) };
  }

  function coordinates(s, body, frame) {
    const i = body * 6;
    const x = s[i] - frame.origin[0], y = s[i + 1] - frame.origin[1];
    return [frame.c * x + frame.s * y, -frame.s * x + frame.c * y, s[i + 2] - frame.origin[2]];
  }

  const currentFrame = () => frameFor(live, start.masses, key === 'moon' && special.checked,
    isTrojan(key) && special.checked, com.checked);

  // Trails use fixed-size circular buffers in display coordinates. Camera zoom,
  // including the automatic zoom on escape, leaves their geometry intact.
  function trail() {
    const values = new Float32Array(maxTrail * 3);
    let head = 0, count = 0;
    return {
      values,
      get head() { return head; },
      get count() { return count; },
      add(point) {
        values.set(point, head * 3);
        head = (head + 1) % maxTrail;
        count = Math.min(count + 1, maxTrail);
      }
    };
  }

  function addTrails() {
    const frame = currentFrame();
    histories.forEach((history, i) => history.add(coordinates(live, i, frame)));
    if (ghost) comparisonHistories.forEach((history, i) => history.add(coordinates(ghost, i, frame)));
  }

  function clearTrails() {
    histories = Array.from({ length: 3 }, trail);
    comparisonHistories = Array.from({ length: 3 }, trail);
    addTrails();
    dirty = true;
  }

  function restart(preserveScale = false) {
    live = start.s.slice();
    ghost = experiment ? live.slice() : null;
    if (ghost) ghost[experiment === 'stability' ? 13 : 12] += experiment === 'stability' ? nudge() : 1e-6;
    solver = P.integrator(start.masses, start.eps);
    baseline = P.totals(live, start.masses, start.eps);
    time = requested = 0;
    sampleEvery = Math.max(0.003, definition.duration / (key === 'burrau' ? 820 : 230));
    nextSample = sampleEvery;
    plotEvery = Math.max(0.025, Math.min(sampleEvery, 0.12));
    nextPlot = plotEvery;
    plotPoints = ghost ? [[0, P.gap(live, ghost)]] : [];
    if (!preserveScale) span = defaultSpan();
    status = null;
    blocked = false;
    clearTrails();
    refresh();
    updateReadouts();
  }

  function choose(orbit, mode = experiment, run = !reduced.matches) {
    key = orbit;
    definition = presets[key];
    experiment = mode === 'stability' && !stabilityPresets.includes(key) ? '' : mode;
    selected = 0;
    playing = run;
    modified = false;
    special.checked = key === 'moon' || isTrojan(key);
    start = P.preset(key);
    presetPositions = start.s.slice();
    reference = key === 'eight' ? preview(key) : null;
    restart();
    setEditorValues();
    home();
  }

  function setExperiment(mode, orbit = key) {
    if (mode && orbit !== key) {
      choose(orbit, mode);
      return;
    }
    experiment = mode;
    restart();
  }

  function editStart() {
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

  function escapeDetected() {
    const s = live, m = start.masses;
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

  function advance(target) {
    const deadline = performance.now() + 5;
    const runs = ghost ? [live, ghost] : [live];
    while (target - time > 1e-13 && performance.now() < deadline) {
      const end = Math.min(target, nextSample, ghost ? nextPlot : Infinity);
      const previous = time;
      time = solver.advance(runs, time, end, 90);
      if (time === previous) {
        playing = false;
        blocked = true;
        status = text.close;
        refresh();
        break;
      }
      if (time >= nextSample) {
        addTrails();
        nextSample += sampleEvery;
      }
      if (ghost && time >= nextPlot) {
        plotPoints.push([time, P.gap(live, ghost)]);
        if (plotPoints.length > 450) {
          plotPoints = plotPoints.filter((_, i) => i % 2 === 0);
          plotEvery *= 2;
        }
        nextPlot += plotEvery;
      }
    }
    dirty = true;
  }

  function tick(dt, timestamp) {
    if (!visible || document.hidden) return;
    if (playing) requested += dt * definition.rate * rateChoices[Number(el('orbitRate').value)];
    const needsStep = !blocked && requested - time > 1e-13;
    if (needsStep) {
      advance(requested);
      // Slow the model clock if a difficult encounter exhausts the frame budget.
      if (playing) requested = Math.min(requested, time + 0.25 * definition.rate);
    }
    if ((playing || needsStep) && timestamp - lastRead >= 100) {
      updateReadouts();
      lastRead = timestamp;
    }
  }

  function picture() {
    const frame = editing?.frame ?? currentFrame();
    const positions = names().map((_, i) => coordinates(live, i, frame));
    if (!editing && !(key === 'moon' && special.checked)) {
      const extent = Math.max(...positions.map(p => Math.hypot(...p)));
      const fit = Math.max(defaultSpan(), extent / 1.43);
      if (fit > span * 1.02) {
        span += (fit - span) * 0.13;
        dirty = true;
      }
    }
    const normalize = p => p.map(v => v / span);
    const points = positions.map(normalize);
    const showHandles = editor.open && !playing;
    const handles = showHandles ? points.map((p, i) => {
      const k = 6 * i + 3;
      const x = live[k] - frame.velocity[0], y = live[k + 1] - frame.velocity[1], z = live[k + 2] - frame.velocity[2];
      const speed = Math.hypot(x, y, z), atRest = speed < 1e-10;
      const timeScale = atRest ? definition.arrowTime
        : Math.max(0.24 * span / speed, Math.min(definition.arrowTime, 0.85 * span / speed));
      const scale = timeScale / span;
      const delta = atRest ? [0.24, 0, 0] : [(frame.c * x + frame.s * y) * scale, (-frame.s * x + frame.c * y) * scale, z * scale];
      return { tip: p.map((v, axis) => v + delta[axis]), timeScale, atRest };
    }) : null;
    let landmark = null;
    if (isTrojan(key) && special.checked) {
      const [sun, jupiter] = points;
      const dx = jupiter[0] - sun[0], dy = jupiter[1] - sun[1];
      const half = (key === 'trojan4' ? 1 : -1) * Math.sqrt(3) / 2;
      landmark = [sun[0] + 0.5 * dx - half * dy, sun[1] + 0.5 * dy + half * dx, sun[2]];
    }
    return {
      span, points, selected, handles, landmark, landmarkName: key === 'trojan4' ? 'L4' : 'L5',
      ghost: ghost && points.map((_, i) => normalize(coordinates(ghost, i, frame))),
      trails: histories, comparisonTrails: comparisonHistories,
      trailCount: Math.round(maxTrail * Number(el('orbitTrail').value) / 100),
      reference: !modified && time < definition.duration ? reference : null,
      edge: isTriangle(key) ? 'triangle' : key === 'euler' || landmark ? 'line' : '',
      radii: key === 'moon' ? [1.2, 0.95, 0.68] : isTrojan(key) ? [1.25, 0.87, 0.62] : [1, 1, 1]
    };
  }

  function setupDrag(canvas, renderer) {
    let drag = null;
    canvas.addEventListener('pointerdown', event => {
      if (!editor.open || playing || drag || event.button !== 0 || !event.isPrimary) return;
      const drawing = picture(), rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left, y = event.clientY - rect.top;
      let closest = null;
      drawing.points.forEach((point, body) => {
        for (const [kind, candidate] of [['position', point], ['velocity', drawing.handles[body].tip]]) {
          const p = renderer.project(candidate);
          const distance = p && Math.hypot(x - p[0], y - p[1]);
          if (p && distance < (kind === 'position' ? 16 : 14) && (!closest || distance < closest.distance)) {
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
      selected = closest.body;
      setEditorValues();
      drag = { ...closest, delta, id: event.pointerId, initial: live.slice(), x, y, span, moved: false };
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
      start.s = drag.initial.slice();
      start.s[k] += drag.factor * (c * change[0] - s * change[1]);
      start.s[k + 1] += drag.factor * (s * change[0] + c * change[1]);
      start.s[k + 2] += drag.factor * change[2];
      editStart();
      setEditorValues();
    }, true);
    const finish = event => {
      if (!drag || event.pointerId !== drag.id) return;
      const moved = drag.moved;
      drag = null;
      editing = null;
      if (moved) clearTrails();
      dirty = true;
    };
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(type, finish, true);
  }

  function refresh() {
    label('orbitName', definition.name);
    label('orbitHint', definition.story);
    label('orbitPlay', playing ? text.pause : text.play);
    el('orbitPlay').disabled = blocked;
    el('orbitStep').disabled = blocked;
    label('renderMode', view3d ? text.webgl : text.flat);
    label('viewHelp', editor.open && !playing ? (view3d ? text.editOrbit : text.edit) : (view3d ? text.orbit : text.flatZoom));
    el('orbitPreset').value = key;
    el('stabilityPreset').value = stabilityPresets.includes(key) ? key : 'triangle';
    el('specialViewRow').hidden = key !== 'moon' && !isTrojan(key);
    label('specialViewLabel', key === 'moon' ? text.earthView : text.jupiterView);
    com.disabled = key === 'moon' && special.checked;
    label('frameNote', key === 'moon' && special.checked ? text.earthFrame : isTrojan(key) && special.checked ? text.jupiterFrame : null);
    el('orbitCompare').setAttribute('aria-pressed', experiment === 'butterfly');
    el('orbitStability').setAttribute('aria-pressed', experiment === 'stability');
    el('gapPanel').hidden = !experiment;
    el('stabilityFields').hidden = experiment !== 'stability';
    el('compareBurrau').hidden = experiment !== 'butterfly' || key === 'burrau';
    el('shapeReadout').hidden = !isTriangle(key);
    label('comparisonNote', experiment === 'stability' ? text.stability : text.butterfly);
    label('stabilityNote', modified ? text.editedStability : key === 'eight' ? text.eight : key === 'triangle' ? text.stable : text.unstable);
    label('experimentStatus', status || (modified ? text.edited : null));
    el('nudgeValue').textContent = scientific(nudge());
    el('rateText').textContent = rateChoices[Number(el('orbitRate').value)] + '×';
    el('trailText').textContent = el('orbitTrail').value + '%';
    for (const button of el('orbitGallery').querySelectorAll('button')) button.setAttribute('aria-pressed', button.dataset.orbit === key);
    const bodies = names();
    el('bodyKey').querySelectorAll('span').forEach((node, i) => { node.textContent = tr(bodies[i]); });
    el('editorBodies').querySelectorAll('button').forEach((node, i) => {
      node.textContent = tr(bodies[i]);
      node.setAttribute('aria-pressed', selected === i);
    });
    dirty = true;
  }

  function updateReadouts() {
    const now = P.totals(live, start.masses, start.eps);
    const absolute = Math.abs(baseline.energy) < 1e-10;
    const energyDrift = now.energy - baseline.energy;
    el('orbitClock').textContent = time.toFixed(2);
    el('orbitEnergy').textContent = Math.abs(now.energy) >= 0.001 ? now.energy.toFixed(6) : scientific(now.energy);
    el('orbitEnergyDrift').textContent = absolute ? scientific(Math.abs(energyDrift)) : scientific(100 * Math.abs(energyDrift / baseline.energy)) + '%';
    label('energyDriftLabel', absolute ? text.absoluteDrift : text.relativeDrift);
    el('orbitMomentum').textContent = scientific(Math.hypot(...now.p));
    el('orbitMomentumDrift').textContent = scientific(Math.hypot(...now.p.map((p, i) => p - baseline.p[i])));
    if (!status && key === 'burrau' && !modified && escapeDetected()) {
      status = text.escape;
      label('experimentStatus', status);
    }
    if (ghost) {
      el('gapValue').textContent = scientific(P.gap(live, ghost));
      if (isTriangle(key)) el('shapeValue').textContent = (1 + P.triangleDistortion(ghost)).toFixed(5);
      drawChart();
    }
  }

  function canvasSize(canvas, ctx, cap = 1.5) {
    const w = canvas.clientWidth, h = canvas.clientHeight, ratio = Math.min(devicePixelRatio || 1, cap);
    if (!w || !h || !ctx) return null;
    const width = Math.round(w * ratio), height = Math.round(h * ratio);
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    return [w, h];
  }

  function drawChart() {
    const g = chartContext, size = canvasSize(chart, g);
    if (!size || !plotPoints.length) return;
    const [w, h] = size, left = 42, top = 10, bottom = h - 29, right = w - 10;
    const log = gap => Math.log10(Math.max(1e-14, gap));
    const upper = Math.max(-3, Math.ceil(Math.max(...plotPoints.map(point => log(point[1])))));
    const lower = Math.min(-6, Math.floor(Math.min(...plotPoints.map(point => log(point[1])))));
    const end = Math.max(8, Math.ceil(time / 8) * 8);
    const x = t => left + t / end * (right - left);
    const y = exponent => top + (upper - exponent) / (upper - lower) * (bottom - top);
    const superscripts = '⁰¹²³⁴⁵⁶⁷⁸⁹';
    g.clearRect(0, 0, w, h);
    g.lineWidth = 1;
    g.font = '11px Nunito, sans-serif';
    g.textBaseline = 'middle';
    for (let exponent = lower; exponent <= upper; exponent++) {
      const line = y(exponent);
      g.strokeStyle = '#283650';
      g.beginPath(); g.moveTo(left, line); g.lineTo(right, line); g.stroke();
      g.fillStyle = '#b5c3db';
      if ((exponent - lower) % Math.ceil((upper - lower) / 7) === 0) {
        const power = String(Math.abs(exponent)).split('').map(digit => superscripts[Number(digit)]).join('');
        g.fillText('10' + (exponent < 0 ? '⁻' : '') + power, 3, line);
      }
    }
    g.textAlign = 'center';
    for (let i = 0; i <= 4; i++) g.fillText(String(i * end / 4), x(i * end / 4), bottom + 8);
    g.fillText(tr(text.time), (left + right) / 2, h - 5);
    g.textAlign = 'start';
    g.strokeStyle = '#9ceedd'; g.lineWidth = 1.8;
    g.beginPath();
    plotPoints.forEach(([t, gap], i) => i ? g.lineTo(x(t), y(log(gap))) : g.moveTo(x(t), y(log(gap))));
    g.stroke();
    const [lastT, lastGap] = plotPoints.at(-1);
    g.fillStyle = '#9ceedd'; g.beginPath(); g.arc(x(lastT), y(log(lastGap)), 2.5, 0, Math.PI * 2); g.fill();
  }

  function setEditorValues() {
    const index = selected * 6;
    const bodyFields = el('bodyFields').querySelectorAll('input');
    bodyFields.forEach((input, i) => {
      const value = i === 0 ? start.masses[selected] : start.s[index + i - 1];
      const sliderValue = i === 0 ? massSlider(value) : value;
      if (i !== 0) {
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
      const chip = document.createElement('span'), button = document.createElement('button');
      chip.style.setProperty('--body-color', colors[i]);
      button.style.setProperty('--body-color', colors[i]);
      button.type = 'button';
      button.className = 'three-control';
      button.onclick = () => { selected = i; setEditorValues(); };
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
      output.setAttribute('data-noread', '');
      label.append(title, input, output);
      output.style.gridArea = '1 / 2';
      el('bodyFields').append(label);
      input.addEventListener('input', () => {
        const value = Number(input.value);
        if (i === 0) {
          const mass = value <= -10 ? 0 : 10 ** value;
          if (mass === 0 && start.masses.every((m, j) => j === selected || m === 0)) {
            input.value = massSlider(start.masses[selected]);
            return;
          }
          start.masses[selected] = mass;
        } else {
          start.s[selected * 6 + i - 1] = value;
        }
        const display = precise(i === 0 ? start.masses[selected] : value);
        output.textContent = display;
        input.setAttribute('aria-valuetext', display);
        editStart();
      });
    });
  }

  const previews = new Map();
  function buildPreview(orbit) {
    const setup = P.preset(orbit), { s, masses } = setup;
    const integrator = P.integrator(masses, setup.eps);
    const paths = [[], [], []];
    let t = 0, i = 0;
    return count => {
      const last = Math.min(301, i + count);
      for (; i < last; i++) {
        t = integrator.advance([s], t, presets[orbit].duration * i / 300, 1200);
        const a = frameFor(s, masses, orbit === 'moon', isTrojan(orbit), true);
        paths.forEach((path, b) => path.push(coordinates(s, b, a)));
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

  function preview(orbit) {
    return previews.get(orbit) ?? buildPreview(orbit)(301);
  }

  function drawTile(canvas, orbit) {
    const ctx = canvas.getContext('2d'), size = canvasSize(canvas, ctx);
    if (!size) return;
    const [w, h] = size, paths = preview(orbit), points = paths.flat();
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
      ctx.beginPath(); ctx.arc(x(path[0]), y(path[0]), 2.6, 0, Math.PI * 2); ctx.fill();
    });
    ctx.shadowBlur = 0;
  }

  function buildGallery() {
    const idle = callback => window.requestIdleCallback ? requestIdleCallback(callback, { timeout: 500 }) : setTimeout(callback, 0);
    const near = new IntersectionObserver((entries, observer) => {
      for (const item of entries) if (item.isIntersecting) {
        const tile = item.target;
        observer.unobserve(tile);
        const canvas = tile.querySelector('canvas'), orbit = tile.dataset.orbit;
        const advancePreview = previews.has(orbit) ? () => true : buildPreview(orbit);
        const render = () => {
          if (advancePreview(36)) drawTile(canvas, orbit);
          else idle(render);
        };
        idle(render);
        tileResize.observe(canvas);
      }
    }, { rootMargin: '140px' });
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
    requestAnimationFrame(drawFallback);
    if (!start || view3d) return;
    const dt = lastFallback ? Math.min(0.05, (timestamp - lastFallback) / 1000) : 0;
    lastFallback = timestamp;
    tick(dt, timestamp);
    if (visible && dirty) {
      dirty = false;
      flatView.draw(picture());
    }
  }

  window.ThreeBodySandbox = {
    colors, maxTrail,
    use3d(renderer) {
      view3d = renderer;
      fallback.hidden = !!renderer;
      if (renderer) aria(renderer.canvas, text.visual);
      lastFallback = 0;
      if (start) refresh();
    },
    setupDrag,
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
    requestAnimationFrame(drawFallback);
    const observer = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; dirty = true; });
    observer.observe(stage.closest('.three-lab'));
    new ResizeObserver(() => { dirty = true; }).observe(stage);
    new ResizeObserver(drawChart).observe(chart);
  });

  Lab.onLang(() => {
    if (!start) return;
    options('orbitPreset', [...galleryKeys, 'equalTriangle'], key);
    options('stabilityPreset', stabilityPresets, stabilityPresets.includes(key) ? key : 'triangle');
    aria(fallback, text.visual);
    aria(chart, text.plot);
    aria(el('editorBodies'), text.bodyGroup);
    el('alphaImage').alt = tr(text.photo);
    if (view3d) aria(view3d.canvas, text.visual);
    refresh();
    drawChart();
  });

  el('orbitPreset').onchange = event => choose(event.target.value);
  el('orbitPlay').onclick = () => { playing = !playing; if (!playing) requested = time; refresh(); };
  el('orbitStep').onclick = () => {
    playing = false;
    requested = time + sampleEvery;
    advance(requested);
    refresh();
    updateReadouts();
  };
  el('orbitReset').onclick = () => restart();
  el('restorePreset').onclick = () => { choose(key, experiment, false); };
  el('cameraHome').onclick = home;
  el('orbitRate').oninput = refresh;
  el('orbitTrail').oninput = refresh;
  for (const control of [com, special]) control.onchange = () => { span = defaultSpan(); clearTrails(); home(); refresh(); };
  editor.addEventListener('toggle', () => {
    if (editor.open) { playing = false; requested = time; }
    refresh();
  });
  el('orbitCompare').onclick = () => setExperiment(experiment === 'butterfly' ? '' : 'butterfly');
  el('compareBurrau').onclick = () => { choose('burrau', 'butterfly'); el('orbitCompare').focus({ preventScroll: true }); };
  el('orbitStability').onclick = () => setExperiment(experiment === 'stability' ? '' : 'stability',
    stabilityPresets.includes(key) ? key : 'triangle');
  el('stabilityPreset').onchange = event => choose(event.target.value, 'stability');
  el('orbitNudge').oninput = () => restart();
  el('tryChaos').onclick = () => { choose('burrau', 'butterfly'); goToLab(); };
  el('tryStability').onclick = () => { choose('triangle', 'stability'); goToLab(); };
  el('labListen').onclick = () => Lab.speak(tr(definition.story));
})();
