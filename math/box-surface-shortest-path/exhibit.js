(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const title = {
    pause: pair('Pause animation', '暂停动画'),
    play: pair('Play animation', '播放动画'),
    replay: pair('Replay unfolding', '重播展开动画'),
    resetView: pair('Reset box view', '重置盒子视图'),
    open: pair('Open flat', '完全展开'),
    close: pair('Fold box', '折回盒子'),
    inside: pair('Show space diagonal', '显示体对角线'),
    surface: pair('Hide space diagonal', '隐藏体对角线'),
    best: pair('This unfolding gives the shortest distance.', '这种展开方式给出了最短路程。'),
    tie: pair('This unfolding ties for the shortest distance.', '这种展开方式也能得到最短路程。'),
    longer: pair('This unfolding gives a longer route.', '这种展开方式得到的路程更长。'),
    straight: pair('Straight through P', '路径在 P 处是直的'),
    bent: pair('Bends at P on the net', '展开后路径在 P 处有折角'),
    bothBest: pair('Both routes shown are shortest for their boxes.', '图中两条路线都是各自盒子的最短路线。'),
    cubeBest: pair('The flat box route changes. The cube’s route stays the same.', '扁盒的路程变了，正方体的路程不变。'),
    speechUnavailable: pair('The browser could not read these measurements.', '浏览器无法朗读这些测量值。'),
    fullscreen: pair('Full screen', '全屏'),
    exitFullscreen: pair('Exit full screen', '退出全屏'),
    voice: pair('Read-aloud voice', '朗读声音'),
    readout: pair('Horizontal leg {x} centimeters. Vertical leg {y} centimeters. Straight path {d} centimeters. Distance via P {p} centimeters.', '横向直角边 {x} 厘米。纵向直角边 {y} 厘米。拉直后长 {d} 厘米。经过当前交点 P 的路程是 {p} 厘米。'),
    insideReadout: pair('Space diagonal {d} centimeters.', '体对角线长 {d} 厘米。')
  };
  const presets = [[8, 4, 2], [8, 8, 2], [4, 4, 4]];
  const dimensions = ['a', 'b', 'c'];
  const routeChoices = $$('.route-choice');
  const presetButtons = $$('[data-preset]');
  const dimensionInputs = $$('.box-dimension');
  const foldInput = $('#fold');
  const crossInput = $('#crossing');
  const canvas = $('#box-canvas');
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const sampleButtons = $$('[data-sample]');
  const samples = $$('.volume-case');
  const state = {
    lengths: presets[0].slice(), route: 0, preset: 0, fold: 0, shownFold: 0, yaw: .51, shownYaw: .51,
    crossing: null, inside: false, playing: !reduced.matches, intro: !reduced.matches, elapsed: 0, pulse: 0,
    sampleRoute: 0
  };

  const bounds = (value, min, max) => Math.min(max, Math.max(min, value));
  const ease = value => value * value * (3 - 2 * value);
  const mix = (a, b, t) => a + (b - a) * t;
  const number = value => String(Math.round(value * 100) / 100);
  const length = value => number(value) + L(pair(' cm', ' 厘米'));
  const approx = value => Number.isInteger(value) ? length(value) : '≈ ' + length(value);
  function output(selector, content) {
    const element = $(selector);
    if (element.textContent !== content) element.textContent = content;
  }
  const route = (index, lengths = state.lengths) => {
    const seam = lengths[index];
    const lower = lengths[(index + 1) % 3];
    const upper = lengths[(index + 2) % 3];
    return { seam, lower, upper, rise: lower + upper, square: seam ** 2 + (lower + upper) ** 2 };
  };
  const getCrossing = ({ lower, rise }) => state.crossing ?? lower / rise;
  const via = ({ seam, lower, upper, rise }) => {
    const offset = seam * getCrossing({ lower, rise });
    return Math.hypot(offset, lower) + Math.hypot(seam - offset, upper);
  };

  function updateReadouts() {
    const routes = dimensions.map((_, index) => route(index));
    const seen = routes[state.route];
    const shortest = Math.min(...routes.map(item => item.square));
    const ties = routes.filter(item => item.square === shortest).length;
    routeChoices.forEach((button, index) => {
      $('[data-noread]', button).textContent = approx(Math.sqrt(routes[index].square));
      $('.route-best', button).hidden = routes[index].square !== shortest;
      button.setAttribute('aria-pressed', String(index === state.route));
    });
    dimensionInputs.forEach((input, index) => {
      input.value = state.lengths[index];
      output(`#dim-${dimensions[index]}-value`, length(state.lengths[index]));
      input.setAttribute('aria-valuetext', length(state.lengths[index]));
    });
    presetButtons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === state.preset)));
    output('#horizontal-value', length(seen.seam));
    output('#vertical-value', length(seen.rise));
    const distance = Math.sqrt(seen.square);
    const equality = Number.isInteger(distance) ? ' = ' : ' ≈ ';
    output('#route-formula', `√(${seen.seam}² + ${seen.rise}²)${equality}${length(distance)}`);
    output('#route-status', L(seen.square > shortest ? title.longer : ties > 1 ? title.tie : title.best));
    output('#inside-length', approx(Math.hypot(...state.lengths)));
    $('#inside-note').hidden = !state.inside;
    $('#inside-key').hidden = !state.inside;
    output('#inside', L(state.inside ? title.surface : title.inside));
    updateCrossing();
    updateFold(state.fold);
  }

  function updateCrossing() {
    const seen = route(state.route);
    const percent = Math.round(100 * getCrossing(seen));
    crossInput.value = percent;
    crossInput.setAttribute('aria-valuetext', `${percent}%`);
    output('#cross-value', `${percent}%`);
    const straight = Math.abs(getCrossing(seen) - seen.lower / seen.rise) < 1e-9;
    output('#path-length', approx(straight ? Math.sqrt(seen.square) : via(seen)));
    output('#cross-status', L(straight ? title.straight : title.bent));
  }

  function updateFold(value) {
    const percent = Math.round(value * 100);
    foldInput.value = percent;
    foldInput.setAttribute('aria-valuetext', `${percent}%`);
    output('#fold-value', `${percent}%`);
    output('#fold-toggle', L(percent >= 50 ? title.close : title.open));
  }

  function updateTurnLimits() {
    $('#turn-left').setAttribute('aria-disabled', String(state.yaw === -.88));
    $('#turn-right').setAttribute('aria-disabled', String(state.yaw === .88));
  }

  function updateMotion() {
    output('#motion', L(state.playing ? title.pause : title.play));
    output('#replay', L(reduced.matches ? title.resetView : title.replay));
  }

  function updateSamples(animate = false) {
    sampleButtons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === state.sampleRoute)));
    samples.forEach((sample, index) => {
      const { seam, rise, upper, square } = route(state.sampleRoute, presets[index === 0 ? 0 : 2]);
      const diagram = $('.paper-sample', sample);
      diagram.style.setProperty('--net-x', seam);
      diagram.style.setProperty('--net-y', rise);
      diagram.style.setProperty('--crease', `${100 * upper / rise}%`);
      diagram.style.setProperty('--angle', `${-Math.atan2(rise, seam)}rad`);
      diagram.style.setProperty('--diagonal', Math.sqrt(square));
      $('[data-sample-legs]', sample).textContent = `${seam} × ${length(rise)}`;
      $('[data-sample-length]', sample).textContent = approx(Math.sqrt(square));
      if (animate && index === 0 && !reduced.matches) {
        diagram.animate?.([{ opacity: .5 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
      }
    });
    output('#sample-status', L(state.sampleRoute === 0 ? title.bothBest : title.cubeBest));
  }

  function syncLanguage() {
    $$('[data-en-label]').forEach(element => element.setAttribute('aria-label', Lab.lang === 'zh' ? element.dataset.zhLabel : element.dataset.enLabel));
    $$('[data-en-alt]').forEach(element => { element.alt = Lab.lang === 'zh' ? element.dataset.zhAlt : element.dataset.enAlt; });
    const heading = $('.box-hero h1').textContent;
    document.title = `${heading} · ${L(Lab.UI.home)}`;
    const crumbTitle = $('.lab-nav .crumb .t [data-zh]');
    if (crumbTitle) crumbTitle.textContent = heading;
    const navLabels = [['.lab-voice', title.voice], ['.lab-theme', Lab.UI.theme]];
    navLabels.forEach(([selector, label]) => {
      const button = $(selector);
      if (button) {
        button.title = L(label);
        button.setAttribute('aria-label', button.title);
      }
    });
    $('.lab-nav .home')?.setAttribute('aria-label', L(Lab.UI.home));
    $('.lab-nav .crumb a')?.setAttribute('aria-label', L(Lab.subject));
    $$('.lab-lang button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang)));
    speechRequest++;
    $('#speech-status').hidden = true;
    updateMotion();
    updateReadouts();
    updateSamples();
    updateTurnLimits();
    schedule();
  }

  let width = 0, height = 0, pixelRatio = 1, frame = 0, lastTime = 0, visible = true, points = null, speechRequest = 0;

  function resize() {
    const box = canvas.getBoundingClientRect();
    width = box.width;
    height = box.height;
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    schedule();
  }

  function schedule() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function tick(time) {
    frame = 0;
    if (!visible || document.hidden) { lastTime = 0; return; }
    const elapsed = lastTime ? Math.min(36, time - lastTime) : 16;
    lastTime = time;
    let targetFold = state.fold;
    if (state.intro && state.playing) {
      state.elapsed += elapsed;
      const step = bounds((state.elapsed - 430) / 2300, 0, 1);
      targetFold = ease(step);
      state.fold = targetFold;
      if (Math.round(targetFold * 100) !== Number(foldInput.value)) updateFold(targetFold);
      if (step === 1) state.intro = false;
    }
    const easing = reduced.matches ? 1 : 1 - Math.exp(-elapsed / 65);
    state.shownFold = Math.abs(targetFold - state.shownFold) < .002 ? targetFold : mix(state.shownFold, targetFold, easing);
    state.shownYaw = Math.abs(state.yaw - state.shownYaw) < .002 ? state.yaw : mix(state.shownYaw, state.yaw, easing);
    if (state.playing) state.pulse = (state.pulse + elapsed / 3200) % 1;
    draw();
    if (state.playing || state.shownFold !== state.fold || state.shownYaw !== state.yaw) schedule();
    else lastTime = 0;
  }

  function geometry({ seam, lower, upper }, unfold, yaw) {
    // Local axes run along the seam, across the stationary face, and up the box.
    // Turning the second face about the x axis keeps its dimensions and its route lengths fixed.
    const angle = (1 - unfold) * Math.PI / 2;
    const tilt = (1 - unfold) * .83;
    const cosine = Math.cos(yaw * (1 - unfold));
    const sine = Math.sin(yaw * (1 - unfold));
    const eye = ([x, y, z]) => [cosine * x + sine * y, -Math.cos(tilt) * (cosine * y - sine * x) - Math.sin(tilt) * z];
    const corners = Array.from({ length: 8 }, (_, i) => [i & 1 ? seam : 0, i & 2 ? 0 : -lower, i & 4 ? upper : 0]);
    const a = corners[0], left = corners[2], right = corners[3], xEnd = corners[1];
    const wingTip = [0, upper * Math.cos(angle), upper * Math.sin(angle)];
    const b = [seam, wingTip[1], wingTip[2]];
    const boxVisibility = 1 - ease(bounds(unfold / .63, 0, 1));
    const outline = [a, xEnd, left, right, wingTip, b].map(eye);
    const silhouette = corners.map(eye);
    const range = axis => {
      const low = Math.min(...outline.map(point => point[axis]));
      const high = Math.max(...outline.map(point => point[axis]));
      return [mix(low, Math.min(low, ...silhouette.map(point => point[axis])), boxVisibility),
        mix(high, Math.max(high, ...silhouette.map(point => point[axis])), boxVisibility)];
    };
    const [minX, maxX] = range(0), [minY, maxY] = range(1);
    const scale = Math.min((width - 75) / (maxX - minX), (height - 64) / (maxY - minY));
    const project = point => {
      const [x, y] = eye(point);
      return [width / 2 + (x - (minX + maxX) / 2) * scale, height / 2 + (y - (minY + maxY) / 2) * scale];
    };
    return { a, b, left, right, xEnd, wingTip, corners, boxVisibility, project };
  }

  const lerpPoint = (a, b, t) => a.map((value, index) => mix(value, b[index], t));
  function path(vertices, close = false) {
    ctx.beginPath();
    ctx.moveTo(...vertices[0]);
    vertices.slice(1).forEach(point => ctx.lineTo(...point));
    if (close) ctx.closePath();
  }
  function line(vertices, color, weight = 1, dashes = []) {
    ctx.setLineDash(dashes);
    path(vertices);
    ctx.lineWidth = weight;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  function dot(point, radius, fill, stroke) {
    ctx.beginPath();
    ctx.arc(...point, radius, 0, 2 * Math.PI);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); }
  }
  function write(point, text, color) {
    ctx.font = '800 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#102937';
    ctx.strokeText(text, ...point);
    ctx.fillStyle = color;
    ctx.fillText(text, ...point);
  }

  function writeLabels(labels) {
    const used = [];
    labels.forEach(([anchor, offsets, text, color]) => {
      const candidates = offsets.map(([dx, dy]) => [
        bounds(anchor[0] + dx, 10, width - 10),
        bounds(anchor[1] + dy, 10, height - 10)
      ]);
      const point = candidates.find(([x, y]) => used.every(([px, py]) => Math.abs(x - px) > 15 || Math.abs(y - py) > 18))
        ?? candidates[0];
      write(point, text, color);
      used.push(point);
    });
  }

  function face(vertices, units, light, dark) {
    const gradient = ctx.createLinearGradient(...vertices[1], ...vertices[3]);
    gradient.addColorStop(0, light);
    gradient.addColorStop(1, dark);
    path(vertices, true);
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.lineWidth = 1.25;
    ctx.strokeStyle = '#7eabb4';
    ctx.stroke();
    for (let axis = 0; axis < 2; axis++) {
      const [a, b, c, d] = axis === 0 ? vertices : [vertices[1], vertices[2], vertices[3], vertices[0]];
      for (let cell = 1; cell < units[axis]; cell++) {
        const t = cell / units[axis];
        line([lerpPoint(a, b, t), lerpPoint(d, c, t)], '#d4fbf522', 1);
      }
    }
  }

  function draw() {
    if (!ctx || width < 76 || height < 65) return;
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const shape = route(state.route);
    const { a, b, left, right, xEnd, wingTip, corners, boxVisibility, project } = geometry(shape, state.shownFold, state.shownYaw);
    const start = project(a), end = project(b), hinge = project(left), hingeEnd = project(right);
    const p = getCrossing(shape);
    const crossing = lerpPoint(hinge, hingeEnd, p);
    points = { hinge, hingeEnd, crossing };

    if (boxVisibility > .01) {
      ctx.save();
      ctx.globalAlpha = boxVisibility;
      path([0, 1, 5, 4].map(i => project(corners[i])), true);
      ctx.fillStyle = '#284659';
      ctx.fill();
      const box = corners.map(project);
      box.forEach((point, index) => {
        [1, 2, 4].filter(axis => !(index & axis)).forEach(axis => line([point, box[index | axis]], '#83a9bb', 1.3, [4, 5]));
      });
      ctx.restore();
    }
    face([start, project(xEnd), hingeEnd, hinge], [shape.seam, shape.lower], '#337382', '#194754');
    face([hinge, hingeEnd, end, project(wingTip)], [shape.seam, shape.upper], '#3d9380', '#225b60');
    line([hinge, hingeEnd], '#dbeef3', 1.8, [5, 5]);

    const guides = ease(bounds((state.shownFold - .82) / .16, 0, 1));
    const edge = project(xEnd);
    if (guides > 0) {
      ctx.save();
      ctx.globalAlpha = guides;
      line([start, edge], '#a5f6d8', 3.5);
      line([edge, hingeEnd, end], '#a7cbff', 3.5);
      line([[edge[0] - 10, edge[1]], [edge[0] - 10, edge[1] - 10], [edge[0], edge[1] - 10]], '#edf9ff', 1.5);
      ctx.restore();
    }

    if (state.inside) {
      ctx.save();
      ctx.globalAlpha = boxVisibility;
      line([start, project(corners[7])], '#f0d6ff', 3, [7, 6]);
      ctx.restore();
    }
    const track = [start, crossing, end];
    line(track, '#0d3038', 7);
    ctx.shadowColor = '#ffc053aa';
    ctx.shadowBlur = 10;
    line(track, '#ffe18c', 3.5);
    ctx.shadowBlur = 0;

    const first = Math.hypot(shape.seam * p, shape.lower);
    const split = first / via(shape);
    const trail = progress => progress < split ? lerpPoint(start, crossing, progress / split) : lerpPoint(crossing, end, (progress - split) / (1 - split));
    for (let i = 4; i > 0; i--) {
      const previous = state.pulse - i * .012;
      if (previous > 0) dot(trail(previous), 4 - i * .58, '#fff4c3a6');
    }
    ctx.shadowColor = '#ffe18c';
    ctx.shadowBlur = 17;
    dot(trail(state.pulse), 5.5, '#fff8d9');
    ctx.shadowBlur = 0;
    dot(start, 4, '#fff5d6', '#173c49');
    dot(end, 4, '#fff5d6', '#173c49');
    dot(crossing, 7, '#153d4a', '#ffe18c');
    const labels = [
      [start, [[-14, 12], [-15, -11]], 'A', '#fff8e4'],
      [end, [[14, -12], [15, 11]], 'B', '#fff8e4'],
      [crossing, [[-14, -13], [15, 14], [-19, 13], [18, -14]], 'P', '#ffe18c']
    ];
    if (guides > .65) {
      labels.push(
        [lerpPoint(start, edge, .5), [[0, 16], [0, 26], [-17, 17]], 'X', '#c5f6e5'],
        [lerpPoint(edge, end, .5), [[17, 0], [23, -15], [23, 15]], 'Y', '#c4dbff']
      );
    }
    writeLabels(labels);
  }

  function setFold(value) {
    state.intro = false;
    state.fold = value;
    if (value > 0) state.inside = false;
    updateReadouts();
    schedule();
  }
  function turn(delta) {
    const yaw = bounds(state.yaw + delta, -.88, .88);
    if (yaw === state.yaw) return;
    state.yaw = yaw;
    updateTurnLimits();
    if (state.fold > .9) setFold(0);
    else { state.intro = false; schedule(); }
  }
  function chooseRoute(index) {
    state.route = index;
    state.crossing = null;
    updateReadouts();
    schedule();
  }
  function choosePreset(index) {
    state.preset = index;
    state.lengths = presets[index].slice();
    chooseRoute(0);
  }

  foldInput.addEventListener('input', () => setFold(Number(foldInput.value) / 100));
  $('#fold-toggle').addEventListener('click', () => setFold(state.fold >= .5 ? 0 : 1));
  $('#turn-left').addEventListener('click', () => turn(-.32));
  $('#turn-right').addEventListener('click', () => turn(.32));
  $('#motion').addEventListener('click', () => {
    state.playing = !state.playing;
    updateMotion();
    schedule();
  });
  $('#replay').addEventListener('click', () => {
    state.crossing = null;
    state.yaw = .51;
    updateTurnLimits();
    if (reduced.matches) {
      state.inside = false;
      setFold(0);
      return;
    }
    state.inside = false;
    state.shownFold = state.fold = state.elapsed = state.pulse = 0;
    state.intro = state.playing = true;
    updateMotion();
    updateReadouts();
    schedule();
  });
  routeChoices.forEach(button => button.addEventListener('click', () => chooseRoute(Number(button.dataset.route))));
  presetButtons.forEach(button => button.addEventListener('click', () => choosePreset(Number(button.dataset.preset))));
  sampleButtons.forEach(button => button.addEventListener('click', () => {
    const index = Number(button.dataset.sample);
    if (index === state.sampleRoute) return;
    state.sampleRoute = index;
    updateSamples(true);
  }));
  dimensionInputs.forEach((input, index) => input.addEventListener('input', () => {
    state.lengths[index] = Number(input.value);
    state.preset = presets.findIndex(preset => preset.every((value, axis) => value === state.lengths[axis]));
    updateReadouts();
    schedule();
  }));
  crossInput.addEventListener('input', () => {
    state.crossing = Number(crossInput.value) / 100;
    setFold(1);
  });
  $('#straighten').addEventListener('click', () => {
    state.crossing = null;
    setFold(1);
  });
  $('#inside').addEventListener('click', () => {
    state.inside = !state.inside;
    setFold(0);
  });
  $('#listen-measure').addEventListener('click', event => {
    // Measurement speech is requested by the learner and stays out of the clip collector.
    const seen = route(state.route);
    const read = Lab.fmt(title.readout, { x: seen.seam, y: seen.rise, d: number(Math.sqrt(seen.square)), p: number(via(seen)) });
    const status = $('#speech-status');
    const request = ++speechRequest;
    status.hidden = true;
    function showUnavailable() {
      output('#speech-status', L(title.speechUnavailable));
      status.hidden = false;
    }
    if (!window.speechSynthesis) {
      showUnavailable();
      return;
    }
    speakLiveValue(state.inside ? `${read} ${Lab.fmt(title.insideReadout, { d: number(Math.hypot(...state.lengths)) })}` : read, {
      onend(ok) {
        if (!ok && request === speechRequest) showUnavailable();
      }
    });
  });

  let drag = null;
  canvas.addEventListener('pointerdown', event => {
    if (!points || !event.isPrimary || event.button !== 0) return;
    const rect = canvas.getBoundingClientRect();
    const offset = event.clientX - rect.left - points.crossing[0];
    const nearCrossing = Math.hypot(offset, event.clientY - rect.top - points.crossing[1]) < 24;
    drag = { id: event.pointerId, x: event.clientX, yaw: state.yaw, crossing: state.shownFold > .98 && nearCrossing, offset, moved: false };
    if (event.isTrusted) canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) < 3) return;
    drag.moved = true;
    canvas.classList.add('dragging');
    state.intro = false;
    if (drag.crossing) {
      const x = event.clientX - canvas.getBoundingClientRect().left - drag.offset;
      state.crossing = bounds((x - points.hinge[0]) / (points.hingeEnd[0] - points.hinge[0]), 0, 1);
      updateCrossing();
    } else {
      state.yaw = bounds(drag.yaw + dx * .009, -.88, .88);
      updateTurnLimits();
      if (state.fold > .9) setFold(0);
    }
    schedule();
  });
  function endDrag(event) {
    if (drag?.id !== event.pointerId) return;
    drag = null;
    canvas.classList.remove('dragging');
  }
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => canvas.addEventListener(type, endDrag));

  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      state.playing = false;
      state.intro = false;
    }
    updateMotion();
    schedule();
  });
  document.addEventListener('visibilitychange', () => { lastTime = 0; schedule(); });
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    lastTime = 0;
    schedule();
  }).observe(canvas);

  const quiz = [
    {
      q: pair('Which route obeys the rule to stay on the surface?', '哪条路径始终沿着长方体的表面？'),
      options: [pair('A path over two faces that crosses their shared edge', '经过两个相邻面并跨过公共棱的路径'), pair('The space diagonal from A to B', '从 A 到 B 的体对角线'), pair('A jump above the box', '从盒子上方跳过'), pair('A line through the box’s center', '穿过盒子中心的线段')],
      answer: 0, explain: pair('Crossing an edge keeps you on the box. The space diagonal runs through its interior.', '跨过棱时，仍在盒子表面上。体对角线穿过盒子内部。')
    },
    {
      q: pair('How do you make the two-face net used in the exhibit?', '怎样得到模型里的两面展开图？'),
      options: [pair('Rotate two adjacent faces flat along their shared edge', '让相邻两面沿公共棱摊平'), pair('Stack two opposite faces', '把两个相对面叠起来'), pair('Stretch the faces until their corners touch', '拉伸两个面，让顶点相碰'), pair('Join two faces at only one corner', '只在一个顶点接起两个面')],
      answer: 0, explain: pair('The shared edge keeps the faces joined. Each face keeps its size and shape.', '公共棱连接着两个面。展开时，两个面的形状和大小都不变。')
    },
    {
      q: pair('A box measures 8 × 4 × 2 cm. Using the 8 cm seam, what are the net’s legs?', '长方体的长、宽、高分别为 8、4、2 厘米。以 8 厘米的棱为公共棱，展开后的两条直角边各多长？'),
      options: [pair('8 cm and 6 cm', '8 厘米和 6 厘米'), pair('8 cm and 4 cm', '8 厘米和 4 厘米'), pair('12 cm and 2 cm', '12 厘米和 2 厘米'), pair('8 cm and 2 cm', '8 厘米和 2 厘米')],
      answer: 0, explain: pair('One leg follows the seam direction. The other spans both faces, so it measures 4 + 2 = 6 cm.', '一条直角边与公共棱平行，另一条跨过两个面，长为 4 + 2 = 6 厘米。')
    },
    {
      q: pair('A straight net path has legs of 8 cm and 6 cm. How long is it?', '展开图上的直角三角形两条直角边长为 8 厘米和 6 厘米。斜边上的路径有多长？'),
      options: [pair('10 cm', '10 厘米'), pair('14 cm', '14 厘米'), pair('7 cm', '7 厘米'), pair('100 cm', '100 厘米')],
      answer: 0, explain: pair('The square of the distance is 8² + 6² = 100. Its positive square root is 10 cm.', '路程的平方为 8² + 6² = 100。取正平方根，得到 10 厘米。')
    },
    {
      q: pair('A box measures 8 × 4 × 2 cm. Which three numbers go under the square roots?', '长方体的长、宽、高为 8、4、2 厘米。求三种展开路线的长度时，根号里的数分别是多少？'),
      options: [pair('100, 116, and 148', '100、116、148'), pair('14, 14, and 14', '14、14、14'), pair('84, 84, and 84', '84、84、84'), pair('64, 16, and 4', '64、16、4')],
      answer: 0, explain: pair('The nets have legs 8 and 6, 4 and 10, and 2 and 12. Square and add each pair.', '三组直角边分别为 8 和 6、4 和 10、2 和 12。分别求每一组的平方和。')
    },
    {
      q: pair('A box measures 9 × 9 × 2 cm. How many of the three seam choices tie for shortest?', '长方体的棱长为 9、9、2 厘米。三种公共棱的选法中，有几种并列最短？'),
      options: [pair('Two', '两种'), pair('One', '一种'), pair('Three', '三种'), pair('Zero', '零种')],
      answer: 0, explain: pair('Both 9 cm seam choices make a 9 × 11 net. The 2 cm seam makes a longer diagonal.', '选任一条 9 厘米的棱，得到的展开图都是 9 × 11 的长方形。选 2 厘米的棱，斜边更长。')
    },
    {
      q: pair('On a flat net, moving P makes the route bend. How does the length change?', '在展开图上移动 P，使路线由直变弯。路程怎样变化？'),
      options: [pair('It gets longer', '变长'), pair('It gets shorter', '变短'), pair('It stays the same', '保持不变'), pair('It becomes the space diagonal', '变成体对角线')],
      answer: 0, explain: pair('A straight segment is the shortest path between two points in a plane.', '在平面上，两点之间线段最短。')
    },
    {
      q: pair('Two boxes have equal volume. What can you conclude about their shortest surface walks?', '两个盒子的体积相等。它们的最短表面路程一定怎样？'),
      options: [pair('They can have different lengths', '可能不相等'), pair('They must have the same length', '一定相等'), pair('Both must equal the space diagonal', '一定各等于盒子的体对角线'), pair('Both must follow three edges', '一定各沿三条棱走')],
      answer: 0, explain: pair('The edge proportions affect the route. A 4 cm cube and an 8 × 4 × 2 cm box show this.', '棱长的比例会影响路程。边长 4 厘米的正方体和 8 × 4 × 2 厘米的扁盒就是一对例子。')
    }
  ];

  const rows = items => items.flatMap(({ en, zh }) => [[Lab.speechNorm(en), 'en'], [Lab.speechNorm(zh), 'zh']]);
  const localizedCopy = element => {
    const { en, enHtml, enLabel, zhLabel, enAlt, zhAlt, zh, zhHtml } = element.dataset;
    return pair(enLabel ?? enAlt ?? en ?? enHtml ?? element.textContent, zhLabel ?? zhAlt ?? zh ?? zhHtml);
  };
  const fixedCopy = $$('main :is([data-zh], [data-zh-html], [data-en-label], [data-en-alt])').map(localizedCopy);
  const { readout, insideReadout, ...fixedUI } = title;
  Lab.readAll(() => {
    const sharedCopy = $$(':is(.lab-nav, .lab-footer .pn) [data-zh]').map(localizedCopy);
    return rows([...fixedCopy, ...sharedCopy, ...Object.values(fixedUI), Lab.UI.theme, Lab.UI.right, Lab.UI.nextQ, Lab.UI.again]);
  });
  if (Lab.collectAll) {
    Lab.registerPool(rows(quiz.flatMap(item => {
      const answer = item.options[item.answer];
      const feedback = pair(Lab.UI.wrong.en + answer.en, Lab.UI.wrong.zh + answer.zh);
      return [item.q, ...item.options, item.explain, feedback];
    })));
  }
  Lab.ready(() => {
    const quizHost = $('#quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const question = $('.qtext', quizHost);
    const next = $('.qnext', quizHost);
    question.tabIndex = -1;
    question.setAttribute('role', 'heading');
    question.setAttribute('aria-level', '3');
    $('.feedback', quizHost).id = 'box-quiz-feedback';
    $('.explain', quizHost).id = 'box-quiz-explanation';
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) {
        next.setAttribute('aria-describedby', 'box-quiz-feedback box-quiz-explanation');
        next.focus();
      } else if (event.target === next) {
        next.removeAttribute('aria-describedby');
        question.focus();
      }
    });
  });
  Lab.onLang(syncLanguage);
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
