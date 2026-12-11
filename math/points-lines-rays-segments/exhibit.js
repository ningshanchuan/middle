(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const bilingual = (en, zh) => ({ en, zh });
  const setText = (node, text) => {
    const translated = Lab.L(text);
    if (node.textContent !== translated) node.textContent = translated;
  };
  const setAttrs = (node, attrs) => {
    for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
    return node;
  };
  const svg = (tag, attrs) =>
    setAttrs(document.createElementNS('http://www.w3.org/2000/svg', tag), attrs);
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  const reading = {
    compareAB: bilingual('The line goes both ways. The ray starts at A. The segment runs from A to B.', '直线向两边延伸。射线从 A 出发。线段连接 A 和 B。'),
    compareBA: bilingual('The line goes both ways. The ray starts at B. The segment runs from A to B.', '直线向两边延伸。射线从 B 出发。线段连接 A 和 B。'),
    point: bilingual('Point A marks one location.', '点 A 表示一个位置。'),
    line: bilingual('Line AB passes through both points and continues in both directions.', '直线 AB 经过这两个点，并向两端无限延伸。'),
    rayAB: bilingual('Ray AB starts at A and goes on past B.', '射线 AB 从 A 出发，经过 B 后继续延伸。'),
    rayBA: bilingual('Ray BA starts at B and goes on past A.', '射线 BA 从 B 出发，经过 A 后继续延伸。'),
    segment: bilingual('Segment AB begins and ends at the two marked points.', '线段 AB 的两个端点就是图中标出的两个点。'),
    inside: bilingual('C is between A and B. The two parts meet at C.', 'C 在 A 和 B 之间。两段在 C 处相接。'),
    atA: bilingual('C coincides with A. AC has length zero.', 'C 与 A 重合，AC 的长度为零。'),
    atB: bilingual('C coincides with B. CB has length zero.', 'C 与 B 重合，CB 的长度为零。'),
    beforeA: bilingual('C is left of A. The strips overlap from C to A.', 'C 在 A 的左边。两条带子在 C 到 A 之间重叠。'),
    pastB: bilingual('C is right of B. The strips overlap from B to C.', 'C 在 B 的右边。两条带子在 B 到 C 之间重叠。'),
    speechUnavailable: bilingual('A browser voice is needed to read these changing values.', '需要浏览器语音，才能朗读随时变化的数值。'),
  };
  const controlText = {
    glow: bilingual('Light motion', '光效动画'),
    frame: bilingual('Widen frame', '放大画框'),
    overlay: bilingual('Rail overlay', '铁轨标记'),
  };
  const accessible = {
    a: bilingual('Move point A', '移动点 A'),
    b: bilingual('Move point B', '移动点 B'),
    c: bilingual('Slide point C', '滑动点 C'),
    photo: bilingual('Railway tracks at Mellis, England, receding toward the horizon.', '英格兰梅利斯的铁轨向远处的地平线延伸。'),
    voice: bilingual('Read-aloud voice', '朗读声音'),
  };

  const kinds = ['line', 'ray', 'segment'];
  const stage = byId('light-stage');
  const drawing = byId('light-drawing');
  const viewButtons = [...document.querySelectorAll('[data-view]')];
  const flip = byId('flip-ray');
  const ends = byId('mark-ends');
  const widen = byId('widen-frame');
  const glow = byId('glow-control');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const defaultPoints = () => [{ x: .21, y: 82 }, { x: .79, y: 56 }];
  const panelHeight = 112;
  const minAnchorGap = 46;
  const anchorInset = 66;
  const state = {
    points: defaultPoints(),
    view: 'compare',
    reversed: false,
    rings: true,
    wide: false,
    pulses: true,
  };

  const lanes = Object.fromEntries(['point', ...kinds].map(kind => {
    const group = svg('g', { class: 'lane', 'data-kind': kind });
    const divider = svg('line', { class: 'lane-divider' });
    const frame = svg('rect', { class: 'view-frame', rx: 8 });
    const halo = svg('path', { class: 'beam-halo' });
    const beam = svg('path', { class: 'beam-line' });
    const pulse = svg('path', { class: 'beam-pulse', pathLength: 1 });
    const arrows = svg('path', { class: 'beam-arrow' });
    const dots = ['A', 'B'].map(name => {
      const ring = svg('circle', { class: 'end-ring', r: 11 });
      const dot = svg('circle', { class: 'geometry-dot', r: 5 });
      const button = document.createElement('button');
      button.className = 'anchor';
      button.type = 'button';
      button.dataset.point = name;
      button.dataset.lane = kind;
      button.setAttribute('aria-describedby', 'move-hint');
      const label = document.createElement('span');
      label.setAttribute('aria-hidden', 'true');
      label.textContent = name;
      button.append(label);
      stage.append(button);
      return { ring, dot, button };
    });
    group.append(divider, frame, halo, beam, pulse, arrows);
    for (const { ring, dot } of dots) group.append(ring, dot);
    drawing.append(group);
    return [kind, { group, divider, frame, halo, beam, pulse, arrows, dots, heading: byId(kind + '-lane') }];
  }));

  const position = (point, width, top = 0) => ({
    x: anchorInset + point.x * (width - 2 * anchorInset),
    y: point.y + top,
  });
  const xFraction = (x, width) => (x - anchorInset) / (width - 2 * anchorInset);
  const direction = (a, b) => {
    const distance = Math.hypot(b.x - a.x, b.y - a.y);
    return { x: (b.x - a.x) / distance, y: (b.y - a.y) / distance };
  };
  const onPath = (point, vector, distance) =>
    ({ x: point.x + vector.x * distance, y: point.y + vector.y * distance });
  const coord = point => `${point.x} ${point.y}`;

  // Follow the direction until it reaches the first side of the viewing window.
  function edge(point, vector, frame) {
    const x = vector.x === 0 ? Infinity : ((vector.x > 0 ? frame.right : frame.left) - point.x) / vector.x;
    const y = vector.y === 0 ? Infinity : ((vector.y > 0 ? frame.bottom : frame.top) - point.y) / vector.y;
    return onPath(point, vector, Math.min(x, y));
  }

  function arrow(tip, vector) {
    const base = onPath(tip, vector, -11);
    const across = { x: -vector.y, y: vector.x };
    return `M ${coord(onPath(base, across, 5))} L ${coord(tip)} L ${coord(onPath(base, across, -5))}`;
  }

  const laneTop = (index, height) => state.view === 'compare'
    ? index * panelHeight : (height - panelHeight) / 2;
  let frameAmount = 0;
  let frameTransition = null;

  function drawLane(kind, index, width, height) {
    const lane = lanes[kind];
    const top = laneTop(index, height);
    const yStart = state.view === 'compare' ? top : 0;
    const yEnd = state.view === 'compare' ? top + panelHeight : height;
    const inset = 44 - 35 * frameAmount;
    const frame = {
      left: inset,
      right: width - inset,
      top: yStart + 31 - 4 * frameAmount,
      bottom: yEnd - 8 + 3 * frameAmount,
    };
    const [a, b] = state.points.map(point => position(point, width, top));
    const [origin, through] = kind === 'ray' && state.reversed ? [b, a] : [a, b];
    const forward = direction(origin, through);
    const backward = { x: -forward.x, y: -forward.y };
    const side = a.x <= b.x ? -1 : 1;
    const letterGap = 21;

    lane.heading.style.setProperty('--lane-top', `${yStart + 7}px`);
    setAttrs(lane.frame, { x: frame.left, y: frame.top, width: frame.right - frame.left, height: frame.bottom - frame.top });
    setAttrs(lane.divider, { x1: 0, x2: width, y1: yStart, y2: yStart });
    lane.divider.toggleAttribute('hidden', index === 0);

    const start = kind === 'line' ? edge(a, backward, frame) : origin;
    const stop = kind === 'line' || kind === 'ray' ? edge(through, forward, frame) : b;
    const path = kind === 'point' ? '' : `M ${coord(start)} L ${coord(stop)}`;
    for (const stroke of [lane.halo, lane.beam, lane.pulse]) stroke.setAttribute('d', path);
    const leftArrow = kind === 'line' ? arrow(start, backward) : '';
    const rightArrow = kind === 'line' || kind === 'ray' ? arrow(stop, forward) : '';
    lane.arrows.setAttribute('d', leftArrow + rightArrow);

    for (const [i, point] of [a, b].entries()) {
      const { ring, dot, button } = lane.dots[i];
      const pointVisible = kind !== 'point' || i === 0;
      const endpoint = kind === 'segment' || (kind === 'ray' && point === origin);

      for (const circle of [ring, dot]) setAttrs(circle, { cx: point.x, cy: point.y });
      dot.toggleAttribute('hidden', !pointVisible);
      ring.toggleAttribute('hidden', !state.rings || !endpoint);
      button.hidden = !pointVisible;
      button.tabIndex = index === 0 ? 0 : -1;
      placeAnchor(button, point);
      button.style.setProperty('--letter-x', `${(i === 0 ? side : -side) * letterGap}px`);
    }
  }

  function placeAnchor(button, point) {
    button.style.setProperty('--anchor-x', `${point.x}px`);
    button.style.setProperty('--anchor-y', `${point.y}px`);
  }

  function paintDrawing() {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (width < 2 * anchorInset + minAnchorGap || !height) return;

    // Preserve separate touch targets when a wide window is resized to a phone.
    const [a, b] = state.points.map(point => position(point, width));
    if (Math.hypot(b.x - a.x, b.y - a.y) < minAnchorGap) {
      const halfGap = Math.sqrt(minAnchorGap ** 2 - (b.y - a.y) ** 2) / 2;
      const center = clamp((a.x + b.x) / 2, anchorInset + halfGap, width - anchorInset - halfGap);
      const side = a.x <= b.x ? -1 : 1;
      state.points[0].x = xFraction(center + side * halfGap, width);
      state.points[1].x = xFraction(center - side * halfGap, width);
    }

    const compare = state.view === 'compare';
    const shown = compare ? kinds : [state.view];
    drawing.setAttribute('viewBox', `0 0 ${width} ${height}`);
    for (const [kind, lane] of Object.entries(lanes)) {
      const index = shown.indexOf(kind);
      lane.heading.hidden = index < 0;
      lane.group.toggleAttribute('hidden', index < 0);
      if (index >= 0) drawLane(kind, index, width, height);
      else for (const { button } of lane.dots) button.hidden = true;
    }
  }

  function syncDrawing() {
    stage.toggleAttribute('data-single', state.view !== 'compare');
    for (const button of viewButtons) button.setAttribute('aria-pressed', button.dataset.view === state.view);
    flip.disabled = !['compare', 'ray'].includes(state.view);
    ends.disabled = ['point', 'line'].includes(state.view);
    ends.setAttribute('aria-pressed', state.rings);
    widen.setAttribute('aria-pressed', state.wide);
    const directional = ['ray', 'compare'].includes(state.view);
    const key = state.view + (directional ? (state.reversed ? 'BA' : 'AB') : '');
    setText(byId('drawing-reading'), reading[key]);
    paintDrawing();
  }

  let stageVisible = true;
  function syncMotion() {
    const enabled = state.pulses && !reducedMotion.matches;
    glow.hidden = reducedMotion.matches;
    glow.setAttribute('aria-pressed', enabled);
    stage.toggleAttribute('data-pulses', enabled && stageVisible);
  }
  new IntersectionObserver(([entry]) => {
    stageVisible = entry.isIntersecting;
    syncMotion();
  }).observe(stage);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      frameTransition = null;
      frameAmount = Number(state.wide);
      paintDrawing();
      if (document.activeElement === glow) viewButtons[0].focus();
    }
    syncMotion();
  });

  for (const button of viewButtons) button.addEventListener('click', () => {
    state.view = button.dataset.view;
    syncDrawing();
  });
  for (const [button, property] of [[flip, 'reversed'], [ends, 'rings']]) {
    button.addEventListener('click', () => {
      state[property] = !state[property];
      syncDrawing();
    });
  }
  widen.addEventListener('click', () => {
    state.wide = !state.wide;
    const target = Number(state.wide);
    if (reducedMotion.matches) frameAmount = target;
    else {
      frameTransition = { from: frameAmount, target, start: performance.now() };
      requestPaint();
    }
    syncDrawing();
  });
  glow.addEventListener('click', () => {
    state.pulses = !state.pulses;
    syncMotion();
  });
  byId('reset-drawing').addEventListener('click', () => {
    Object.assign(state, { points: defaultPoints(), view: 'compare', reversed: false, rings: true, wide: false });
    frameTransition = null;
    frameAmount = 0;
    syncDrawing();
  });

  const arrowKeys = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  let drawingFrame = 0;
  function requestPaint() {
    if (drawingFrame) return;
    drawingFrame = requestAnimationFrame(time => {
      drawingFrame = 0;
      if (frameTransition) {
        const { from, target, start } = frameTransition;
        const fraction = clamp((time - start) / 260, 0, 1);
        frameAmount = from + (target - from) * (1 - (1 - fraction) ** 3);
        if (fraction < 1) requestPaint();
        else frameTransition = null;
      }
      paintDrawing();
    });
  }

  function moveAnchor(i, x, y, width) {
    const next = { x: clamp(x, anchorInset, width - anchorInset), y: clamp(y, 41, 89) };
    const other = position(state.points[1 - i], width);
    if (Math.hypot(next.x - other.x, next.y - other.y) < minAnchorGap) return;
    state.points[i] = { x: xFraction(next.x, width), y: next.y };
    requestPaint();
  }

  function bindDrag(button, onMove) {
    let activePointer = null;
    let dx = 0;
    let dy = 0;
    button.addEventListener('pointerdown', event => {
      if (event.button !== 0 || activePointer !== null) return;
      activePointer = event.pointerId;
      const rect = button.getBoundingClientRect();
      dx = event.clientX - rect.left - rect.width / 2;
      dy = event.clientY - rect.top - rect.height / 2;
      button.setPointerCapture(activePointer);
    });
    button.addEventListener('pointermove', event => {
      if (event.pointerId === activePointer) onMove(event.clientX - dx, event.clientY - dy);
    });
    for (const type of ['pointerup', 'pointercancel']) button.addEventListener(type, event => {
      if (event.pointerId === activePointer) activePointer = null;
    });
    button.addEventListener('lostpointercapture', () => { activePointer = null; });
  }

  for (const [kind, lane] of Object.entries(lanes)) {
    lane.dots.forEach(({ button }, i) => {
      bindDrag(button, (x, y) => {
        const rect = stage.getBoundingClientRect();
        const top = laneTop(kinds.indexOf(kind), rect.height);
        moveAnchor(i, x - rect.left, y - rect.top - top, rect.width);
      });
      button.addEventListener('keydown', event => {
        const step = arrowKeys[event.key];
        if (!step) return;
        event.preventDefault();
        const width = stage.clientWidth;
        const current = position(state.points[i], width);
        moveAnchor(i, current.x + step[0] * 10, current.y + step[1] * 5, width);
      });
    });
  }

  const rulerStage = byId('ruler-stage');
  const ruler = byId('ruler-drawing');
  const anchorC = byId('anchor-c');
  const slider = byId('slide-c');
  const positionC = byId('position-c');
  const lengthAC = byId('length-ac');
  const lengthCB = byId('length-cb');
  const lengthAB = byId('length-ab');
  const equation = byId('ruler-equation');
  const rulerReading = byId('ruler-reading');
  const speechStatus = byId('speech-status');
  const whole = 12;
  const minPosition = Number(slider.min);
  const maxPosition = Number(slider.max);
  const span = maxPosition - minPosition;
  const rulerLeft = 60;
  const rulerRight = 25;
  const rulerY = 121;
  const rulerTicks = [minPosition, 0, 4, 8, whole, maxPosition];
  lengthAB.textContent = whole;

  function rulerX(unit, width) {
    return rulerLeft + (unit - minPosition) * (width - rulerLeft - rulerRight) / span;
  }

  const measures = c => ({ ac: Math.abs(c), cb: Math.abs(whole - c) });

  function drawRuler() {
    const width = rulerStage.clientWidth;
    const height = rulerStage.clientHeight;
    if (!width || !height) return;

    const c = Number(slider.value);
    const { ac, cb } = measures(c);
    const outside = c < 0 || c > whole;
    const x = unit => rulerX(unit, width);
    const line = (x1, y1, x2, y2, style) => svg('line', { x1, y1, x2, y2, class: style });
    const label = (text, cx, cy, style) => {
      const el = svg('text', { x: cx, y: cy, class: style, 'text-anchor': 'middle' });
      el.textContent = text;
      return el;
    };

    ruler.setAttribute('viewBox', `0 0 ${width} ${height}`);
    const elements = [line(x(minPosition), 161, x(maxPosition), 161, 'ruler-baseline')];
    for (let i = minPosition; i <= maxPosition; i++) {
      const major = rulerTicks.includes(i);
      elements.push(line(x(i), major ? 156 : 158, x(i), 166, 'ruler-tick'));
      if (major) elements.push(label(String(i).replace('-', '−'), x(i), 181, 'ruler-number'));
    }

    const nearestEnd = clamp(c, 0, whole);
    if (outside) elements.push(svg('rect', {
      x: Math.min(x(c), x(nearestEnd)), y: 63, width: Math.abs(x(c) - x(nearestEnd)), height: 43,
      class: 'ruler-overlap', rx: 4,
    }));
    for (const unit of new Set([0, whole, c])) elements.push(
      line(x(unit), unit === c && c !== 0 && c !== whole ? 66 : 38, x(unit), 156, 'ruler-guide')
    );
    const parts = [
      { name: 'AB', y: 43, from: 0, to: whole, style: 'ruler-part-ab' },
      { name: 'AC', y: 72, from: 0, to: c, style: 'ruler-part-ac' },
      { name: 'CB', y: 96, from: c, to: whole, style: 'ruler-part-cb' },
    ];
    for (const { name, y, from, to, style } of parts) {
      elements.push(label(name, 27, y, `ruler-letter ${style}-label`));
      if (from === to) continue;
      const left = x(Math.min(from, to));
      const right = x(Math.max(from, to));
      // End caps keep the limits visible even if the final dash stops short.
      const strip = svg('g', { class: 'ruler-strip' });
      strip.append(line(left, y, right, y, style),
        line(left, y - 4, left, y + 4, 'ruler-cap'),
        line(right, y - 4, right, y + 4, 'ruler-cap'));
      elements.push(strip);
    }
    for (const unit of new Set([0, whole, c])) elements.push(svg('circle', {
      cx: x(unit), cy: rulerY, r: 5, class: 'ruler-dot',
    }));
    elements.push(label('A', x(0), 23, 'ruler-letter'), label('B', x(whole), 23, 'ruler-letter'));
    ruler.replaceChildren(...elements);
    placeAnchor(anchorC, { x: x(c), y: rulerY });
    positionC.textContent = c;
    lengthAC.textContent = ac;
    lengthCB.textContent = cb;
    equation.textContent = `${ac} + ${cb} ${outside ? '>' : '='} ${whole}`;
    const relation = c < 0 ? 'beforeA' : c === 0 ? 'atA' : c === whole ? 'atB' : c > whole ? 'pastB' : 'inside';
    setText(rulerReading, reading[relation]);
  }

  let speechRequest = 0;
  const revealRuler = new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    if (reducedMotion.matches) return;
    ruler.querySelectorAll('.ruler-strip').forEach((strip, i) => {
      strip.animate?.(
        [{ opacity: .35, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }],
        { duration: 420, delay: i * 85, easing: 'ease-out', fill: 'backwards' },
      );
    });
  });
  revealRuler.observe(rulerStage);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) ruler.getAnimations?.({ subtree: true }).forEach(animation => animation.cancel());
  });

  function clearSpeechStatus() {
    speechRequest++;
    speechStatus.hidden = true;
  }
  slider.addEventListener('input', () => {
    clearSpeechStatus();
    drawRuler();
  });
  function moveC(value) {
    const next = clamp(value, minPosition, maxPosition);
    if (Number(slider.value) === next) return;
    slider.value = next;
    slider.dispatchEvent(new Event('input', { bubbles: true }));
  }
  bindDrag(anchorC, x => {
    const rect = rulerStage.getBoundingClientRect();
    moveC(Math.round(minPosition + (x - rect.left - rulerLeft) * span / (rect.width - rulerLeft - rulerRight)));
  });
  anchorC.addEventListener('keydown', event => {
    const step = arrowKeys[event.key];
    if (!step) return;
    event.preventDefault();
    moveC(Number(slider.value) + step[0] - step[1]);
  });
  byId('read-lengths').addEventListener('click', () => {
    const { ac, cb } = measures(Number(slider.value));
    const outside = ac + cb > whole;
    const text = Lab.lang === 'zh'
      ? `线段 A C 长 ${ac}，线段 C B 长 ${cb}，线段 A B 长 ${whole}。${ac} 加 ${cb}${outside ? '大于' : '等于'} ${whole}。`
      : `A C is ${ac} units. C B is ${cb} units. A B is ${whole} units. ${ac} plus ${cb} ${outside ? 'is greater than' : 'equals'} ${whole}.`;
    clearSpeechStatus();
    const request = speechRequest;
    const showUnavailable = () => {
      setText(speechStatus, reading.speechUnavailable);
      speechStatus.hidden = false;
    };
    if (!window.speechSynthesis) {
      showUnavailable();
      return;
    }
    Lab.speak(text, { inner: true, onend: ok => {
      if (!ok && request === speechRequest) showUnavailable();
    } });
  });

  const railOverlay = byId('rail-overlay');
  const photoMarks = byId('photo-marks');
  const railLetters = byId('rail-letters');
  const railPosition = byId('rail-position');
  const railValue = byId('rail-value');
  const railEnd = byId('rail-b');
  const railLines = railOverlay.querySelectorAll('line');
  const railBLabel = railLetters.querySelector('.rail-b');
  function showRail(show) {
    railOverlay.toggleAttribute('hidden', !show);
    railLetters.hidden = !show;
    photoMarks.setAttribute('aria-pressed', show);
  }
  function drawRail() {
    const progress = Number(railPosition.value);
    const x = 197 + progress * .69;
    const y = 315 - progress * 1.04;
    for (const line of railLines) setAttrs(line, { x2: x, y2: y });
    setAttrs(railEnd, { cx: x, cy: y });
    railBLabel.style.setProperty('--rail-x', `${100 * x / 640}%`);
    railBLabel.style.setProperty('--rail-y', `${100 * y / 480}%`);
    railValue.textContent = `${progress}%`;
    railPosition.setAttribute('aria-valuetext', `${progress}%`);
  }
  photoMarks.addEventListener('click', () => showRail(railOverlay.hasAttribute('hidden')));
  railPosition.addEventListener('input', () => {
    showRail(true);
    drawRail();
  });
  drawRail();

  const questions = [
    {
      q: bilingual('What does point A represent?', '点 A 表示什么？'),
      options: [bilingual('A location', '一个位置'), bilingual('A short length', '一小段长度'), bilingual('A direction', '一个方向'), bilingual('A tiny circle', '一个小圆')],
      answer: 0,
      explain: bilingual('A dot lets us see the location. The point it represents has no size.', '小圆点让我们看见这个位置。它所表示的点没有大小。'),
    }, {
      q: bilingual('A straight stroke has an arrowhead at each end. What figure does it show?', '图中一条笔直的线，两头各有一个箭头。它表示什么？'),
      options: [bilingual('A line', '一条直线'), bilingual('A ray', '一条射线'), bilingual('A segment', '一条线段'), bilingual('A point', '一个点')],
      answer: 0,
      explain: bilingual('The arrowheads show that the line extends forever in both directions. It has no endpoints.', '两个箭头表示直线向两端无限延伸。直线没有端点。'),
    }, {
      q: bilingual('A ray begins at M and passes through N. How do you name it?', '一条射线从 M 出发，经过 N。该怎样给它命名？'),
      options: [bilingual('Ray MN', '射线 MN'), bilingual('Ray NM', '射线 NM'), bilingual('Line MN', '直线 MN'), bilingual('Segment MN', '线段 MN')],
      answer: 0,
      explain: bilingual('The endpoint comes first. Ray MN begins at M and continues past N.', '射线的名字先写端点，再写经过的点。射线 MN 从 M 出发，经过 N 后继续延伸。'),
    }, {
      q: bilingual('A and B are different points. Which two names describe the same figure?', 'A 和 B 是两个不同的点。下面哪组名称表示同一个图形？'),
      options: [bilingual('Segment AB and segment BA', '线段 AB 和线段 BA'), bilingual('Ray AB and ray BA', '射线 AB 和射线 BA'), bilingual('Line AB and segment AB', '直线 AB 和线段 AB'), bilingual('Point A and ray AB', '点 A 和射线 AB')],
      answer: 0,
      explain: bilingual('Swapping the letters leaves the same endpoints and all the same points between them.', '交换字母顺序，线段的两个端点和它们之间的所有点都相同。'),
    }, {
      q: bilingual('The frame widens. The arrow on a ray moves outward. What stays fixed?', '画框放大后，射线上的箭头向外移了。什么没有变？'),
      options: [bilingual('The ray’s endpoint', '射线的端点'), bilingual('The place where the ray meets the frame', '射线与画框的交点'), bilingual('The amount of ray you can see', '射线可见部分的长度'), bilingual('The width of the frame', '画框的宽度')],
      answer: 0,
      explain: bilingual('The endpoint belongs to the ray. Widening the window just reveals more of the ray.', '端点是射线的一部分。放大画框，只是让我们看见射线的更多部分。'),
    }, {
      q: bilingual('C is between A and B. AC is 4 meters. AB is 11 meters. How long is CB?', 'C 在 A 和 B 之间。AC 长 4 米，AB 长 11 米。CB 长多少米？'),
      options: [bilingual('7 meters', '7 米'), bilingual('15 meters', '15 米'), bilingual('4 meters', '4 米'), bilingual('11 meters', '11 米')],
      answer: 0,
      explain: bilingual('The parts meet at C. Subtract AC from the whole length. Eleven minus four is seven.', '两小段在 C 处相接。从全长 AB 中减去 AC，得 11－4＝7（米）。'),
    }, {
      q: bilingual('A is at 0, B is at 12, and C is at 14. Why is AC plus CB greater than AB?', 'A、B、C 分别在刻度 0、12、14。为什么 AC 加 CB 大于 AB？'),
      options: [bilingual('The stretch from B to C is counted twice.', 'B 到 C 的部分被算了两次。'), bilingual('A and C mark the same location.', 'A 和 C 表示同一个位置。'), bilingual('The endpoints of AB have moved.', 'AB 的端点移动了。'), bilingual('AB extends forever.', 'AB 会无限延伸。')],
      answer: 0,
      explain: bilingual('AC includes all of AB and two more units. CB adds those two units again.', 'AC 包含整条 AB，还多出 2 个单位。加上 CB，就把这 2 个单位又算了一次。'),
    }, {
      q: bilingual('Two distinct points A and B are marked on paper. How many straight lines pass through both?', '纸上标出了两个不同的点 A 和 B。经过这两个点的直线有几条？'),
      options: [bilingual('Exactly one', '有且只有一条'), bilingual('Exactly two', '有且只有两条'), bilingual('None', '一条也没有'), bilingual('Infinitely many', '有无数条')],
      answer: 0,
      explain: bilingual('The two distinct points fix the position and direction of one straight line.', '两个不同的点确定一条直线。'),
    },
  ];
  const quiz = byId('line-quiz');
  Lab.quiz(quiz, questions, { count: questions.length });
  const quizQuestion = quiz.querySelector('.qtext');
  const quizNext = quiz.querySelector('.qnext');
  quizQuestion.tabIndex = -1;
  const quizFeedback = quiz.querySelector('.feedback');
  const quizExplanation = quiz.querySelector('.explain');
  quizFeedback.id = 'quiz-feedback';
  quizExplanation.id = 'quiz-explanation';
  quizFeedback.setAttribute('role', 'status');
  function syncQuizMetadata() {
    const quizComplete = quizQuestion.firstElementChild?.matches('span[data-noread]');
    if (quizFeedback.textContent) quizNext.setAttribute('aria-describedby', 'quiz-feedback quiz-explanation');
    else quizNext.removeAttribute('aria-describedby');
    if (!quizComplete) return;
    const star = document.createElement('span');
    star.className = 'quiz-star';
    star.setAttribute('aria-hidden', 'true');
    star.textContent = '★';
    quizQuestion.prepend(star);
  }
  quiz.addEventListener('click', event => {
    if (event.target.closest('.opt')) {
      syncQuizMetadata();
      if (event.detail === 0) quizNext.focus();
    } else if (event.target === quizNext) {
      syncQuizMetadata();
      quizQuestion.focus();
    }
  });

  const title = bilingual('One Line Drawing, Four Kinds of Marks', '一张图上，点、直线、射线和线段');
  Lab.ready(() => {
    // Shared navigation leaves unpublished catalog entries out of the breadcrumb.
    if (Lab.topic) return;
    const crumb = document.querySelector('.lab-nav .crumb');
    if (!crumb) return;
    const current = document.createElement('span');
    const label = document.createElement('span');
    current.className = 't';
    label.textContent = title.en;
    label.dataset.zh = title.zh;
    current.append('/ ', label);
    crumb.append(current);
  });

  function syncLanguage() {
    for (const lane of Object.values(lanes)) {
      for (const { button } of lane.dots) {
        button.setAttribute('aria-label', Lab.L(accessible[button.dataset.point.toLowerCase()]));
      }
    }
    anchorC.setAttribute('aria-label', Lab.L(accessible.c));
    for (const [selector, label] of [['.lab-voice', accessible.voice], ['.lab-theme', Lab.UI.theme]]) {
      const button = document.querySelector(selector);
      if (button) setAttrs(button, { title: Lab.L(label), 'aria-label': Lab.L(label) });
    }
    document.title = `${Lab.L(title)} · ${Lab.L(Lab.UI.home)}`;
    byId('rail-photo').alt = Lab.L(accessible.photo);
    setText(glow, controlText.glow);
    setText(widen, controlText.frame);
    setText(photoMarks, controlText.overlay);
    if (!speechStatus.hidden) setText(speechStatus, reading.speechUnavailable);
    speechRequest++;
    syncQuizMetadata();
    syncDrawing();
    drawRuler();
  }

  const speechPairs = texts => texts.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  // Capture the authored copy before the language switch or pinyin changes its markup.
  const labels = [...document.querySelectorAll(':is(.hero, main) :is([data-zh], [data-zh-html])')].map(node => {
    if (node.dataset.zh != null) return bilingual(node.textContent, node.dataset.zh);
    const markup = document.createElement('template');
    markup.innerHTML = node.dataset.zhHtml;
    return bilingual(node.textContent, markup.content.textContent);
  });
  const sectionLabels = [...document.querySelectorAll('[data-nav]')]
    .map(({ dataset }) => bilingual(dataset.nav, dataset.navZh));
  const credit = document.querySelector('.field-photo .credit');
  const creditText = bilingual(credit.textContent, [...credit.childNodes]
    .map(node => node.dataset?.zh ?? node.textContent).join(''));
  const fixedMarks = ['A', 'B', 'C', 'AB', 'AC', 'CB', ...rulerTicks.map(tick => String(tick).replace('-', '−')), 'CC BY-SA 2.0']
    .map(label => bilingual(label, label));
  Lab.readAll(() => speechPairs([
    title, creditText, ...sectionLabels, ...labels, ...fixedMarks, ...Object.values(accessible),
    ...Object.values(controlText), ...Object.values(reading),
    Lab.UI.theme, Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
  ]));
  if (Lab.collectAll) {
    const format = ({ en, zh }, fields) => bilingual(
      en.replace(/\{(\w+)\}/g, (_, key) => fields[key]),
      zh.replace(/\{(\w+)\}/g, (_, key) => fields[key]),
    );
    const rounds = questions.map((_, i) => format(Lab.UI.q, { n: i + 1, t: questions.length }));
    const scores = Array.from({ length: questions.length + 1 }, (_, s) =>
      format(Lab.UI.done, { s, t: questions.length }));
    const pool = questions.flatMap(({ q, options, explain, answer }) => [
      q, ...options, explain,
      bilingual(Lab.UI.wrong.en + options[answer].en, Lab.UI.wrong.zh + options[answer].zh),
    ]);
    Lab.registerPool(speechPairs([...pool, ...rounds, ...scores]));
  }

  const resize = new ResizeObserver(entries => {
    for (const { target } of entries) {
      if (target === stage) paintDrawing();
      else drawRuler();
    }
  });
  resize.observe(stage);
  resize.observe(rulerStage);
  Lab.onLang(syncLanguage);
  syncLanguage();
  syncMotion();
})();
