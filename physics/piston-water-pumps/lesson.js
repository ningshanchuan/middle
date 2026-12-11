(() => {
  'use strict';

  const text = (en, zh) => ({ en, zh });
  const copy = {
    up: text('Upstroke', '提活塞'),
    down: text('Downstroke', '压活塞'),
    fill: text('Water enters below the piston. Water already above it spills from the spout.', '水进入活塞下方，活塞上方已有的水从水嘴流出。'),
    transfer: text('Water passes through the piston valve to the space above it.', '水穿过活塞阀，流到活塞上方。'),
    leakUp: text('Some water slips back through the piston valve during the lift.', '提活塞时，一部分水从活塞阀漏回下方。'),
    leakDown: text('Some water leaks past the inlet valve and flows back toward the well.', '一部分水从进水阀漏回井中。'),
    partial: text('The spout still flows, but less water reaches it each cycle.', '水嘴仍然出水，但每个循环的出水量变少了。'),
    reverseIn: text('The reversed inlet blocks refill and can let water drain back down.', '装反的进水阀挡住了进水，还可能让水倒流。'),
    reversePiston: text('The reversed piston valve blocks the transfer and lets water slip back on the lift.', '装反的活塞阀挡住了向上的水流，提活塞时还会让水倒流。'),
    reverseBoth: text('Both reversed valves favor downward flow. The pump cannot keep delivering water.', '两个阀门都装反了，只允许向下流动，泵无法持续出水。'),
    stalled: text('The water column falls short of the cylinder. Water stops reaching the spout.', '水柱够不到泵筒，水嘴停止出水。'),
    open: text('Open upward ↑', '向上开启 ↑'),
    shut: text('Closed', '关闭'),
    leaks: text('↓ Leaking back', '↓ 向下漏水'),
    back: text('↓ Opens backward', '↓ 向下开启'),
    blocked: text('Reversed · closed', '装反 · 关闭'),
    below: text('At this height, air pressure can support the water column in the ideal model.', '在理想模型中，大气压能把水托到这个高度。'),
    above: text('This water column would need more than the available air pressure.', '水柱达到这个高度所需的压强差超过了大气压。'),
    top: text('The piston is at the top. Lower it to start another cycle.', '活塞已到顶部。压下活塞就能开始下一轮。'),
    bottom: text('The piston is at the bottom. Lift it to move water to the spout.', '活塞已到底部。提起活塞就能把水送到出水口。'),
    pause: text('Pause', '暂停'),
    play: text('Auto pump', '自动抽水'),
    empty: text('Cup emptied.', '量杯已倒空。'),
    full: text('One liter collected! Empty the cup to try again.', '装满一升了！倒空量杯就能再试。')
  };
  const trace = [
    { name: text('Handle', '手柄'), note: text('The handle pivots at the surface.', '手柄绕地面上的支点转动。'), x: 59, y: 9 },
    { name: text('Rod', '长杆'), note: text('The long rod carries the motion down the well.', '长杆把手柄的运动传到井下。'), x: 50.5, y: 49 },
    { name: text('Cylinder', '泵筒'), note: text('The cylinder sits underwater. The piston lifts water up the delivery pipe.', '泵筒浸在井水里。活塞把水沿出水管提到地面。'), x: 50.5, y: 70 }
  ];
  const $ = id => document.getElementById(id);
  const canvas = $('pumpCanvas');
  const ctx = canvas.getContext('2d');
  const grip = $('pumpGrip');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const scene = { width: 400, height: 415 };
  const pressurePerMeter = 9.8;
  const seaLevel = 101.325;
  const idealLift = seaLevel / pressurePerMeter;
  const collectorSize = 1000;
  const volumePerStroke = 120;
  const state = { p: 0.24, up: true, height: 4, inlet: 'good', piston: 'good', volume: 0, auto: !motion.matches };
  let visible = false;
  let lastFrame = 0;
  let frameId = 0;
  let cycle = Math.acos(1 - 2 * state.p) / Math.PI;
  let step = null;
  let gesture = null;
  let dragged = false;
  let drawScale = 1;
  let previousReadout = '';
  let strokeLimit = '';
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const eased = v => (1 - Math.cos(Math.PI * v)) / 2;
  const meters = n => text(`${n.toFixed(1)} m`, `${n.toFixed(1)} 米`);
  const pressure = n => text(`${n.toFixed(1)} kPa`, `${n.toFixed(1)} 千帕`);
  const centimeters = n => text(`${n} cm`, `${n} 厘米`);
  const milliliters = n => text(`${n} mL`, `${n} 毫升`);
  const numberFormat = new Intl.NumberFormat('en-US');
  const cupAmount = n => {
    const shown = Math.min(n >= collectorSize ? collectorSize : collectorSize - 10, Math.floor((n + 1e-8) / 10) * 10);
    const amount = numberFormat.format(shown);
    return text(`${amount} / 1,000 mL`, `${amount} / 1,000 毫升`);
  };
  const display = (id, value) => {
    const el = $(id);
    if (el.textContent !== value) el.textContent = value;
  };
  const bilingual = (id, value) => {
    const el = $(id);
    const key = `${Lab.lang}:${value.en}`;
    if (el.dataset.copy === key) return;
    el.dataset.copy = key;
    el.textContent = Lab.L(value);
    if (Lab.lang === 'zh') window.LabPinyin?.annotate(el);
  };

  function valveState(install, wouldOpen) {
    if (install === 'reverse') return wouldOpen ? 'blocked' : 'back';
    if (wouldOpen) return 'open';
    return install === 'leak' ? 'leaks' : 'shut';
  }

  function flowState() {
    const inlet = valveState(state.inlet, state.up);
    const piston = valveState(state.piston, !state.up);
    const stalled = state.height > idealLift;
    const reversed = state.inlet === 'reverse' || state.piston === 'reverse';
    const leakCount = Number(state.inlet === 'leak') + Number(state.piston === 'leak');
    const efficiency = stalled || reversed ? 0 : 0.55 ** leakCount;
    let message = state.up ? 'fill' : 'transfer';
    if (inlet === 'leaks') message = 'leakDown';
    else if (piston === 'leaks') message = 'leakUp';
    else if (state.up && efficiency > 0 && efficiency < 1) message = 'partial';
    if (reversed) {
      message = state.inlet === 'reverse' ? 'reverseIn' : 'reversePiston';
      if (state.inlet === 'reverse' && state.piston === 'reverse') message = 'reverseBoth';
    }
    if (stalled) message = 'stalled';
    else if (strokeLimit && !reversed) message = strokeLimit;
    return { inlet, piston, stalled, efficiency, message };
  }

  function updateReadout(flow) {
    const key = [Lab.lang, state.up, state.auto, flow.inlet, flow.piston, flow.message].join('/');
    if (key !== previousReadout) {
      previousReadout = key;
      bilingual('pumpPhase', copy[state.up ? 'up' : 'down']);
      bilingual('pumpFlow', copy[flow.message]);
      bilingual('pumpPlay', copy[state.auto ? 'pause' : 'play']);
      for (const [id, condition] of [['inletState', flow.inlet], ['pistonState', flow.piston]]) {
        bilingual(id, copy[condition]);
        $(id).toggleAttribute('data-fault', condition !== 'open' && condition !== 'shut');
      }
    }
    display('pumpVolume', Lab.L(cupAmount(state.volume)));
    $('pumpFill').style.width = `${state.volume / 10}%`;
    $('pumpFull').hidden = state.volume < collectorSize;
  }

  function movePiston(position) {
    const delta = position - state.p;
    if (Math.abs(delta) < 0.000001) return;
    state.up = delta > 0;
    state.p = position;
    if (state.up) {
      const wasFull = state.volume >= collectorSize;
      state.volume = Math.min(collectorSize, state.volume + delta * volumePerStroke * flowState().efficiency);
      if (!wasFull && state.volume >= collectorSize) announce(copy.full);
    }
  }

  function renderHeight() {
    const height = state.height;
    const column = Math.min(height, idealLift);
    const heightText = Lab.L(meters(height));
    display('heightValue', heightText);
    display('targetHeight', heightText);
    display('columnHeight', Lab.L(meters(column)));
    display('headPressure', Lab.L(pressure(height * pressurePerMeter)));
    $('pumpHeight').setAttribute('aria-valuetext', heightText);
    $('columnWater').style.height = `${column / 12 * 100}%`;
    $('liftMarker').style.bottom = `${height / 12 * 100}%`;
    bilingual('liftStatus', copy[height > idealLift ? 'above' : 'below']);
  }

  function renderCompare() {
    const travel = Number($('strokeLength').value);
    const length = Lab.L(centimeters(travel));
    display('strokeValue', length);
    $('strokeLength').setAttribute('aria-valuetext', length);
    display('narrowVolume', Lab.L(milliliters(12 * travel)));
    display('wideVolume', Lab.L(milliliters(24 * travel)));
    document.querySelectorAll('.sweep-tube i').forEach(el => { el.style.height = `${travel / 16 * 100}%`; });
  }

  function renderTrace() {
    const part = trace[Number($('tracePart').value)];
    $('pumpTrace').style.setProperty('--trace-x', `${part.x}%`);
    $('pumpTrace').style.setProperty('--trace-y', `${part.y}%`);
    $('tracePart').setAttribute('aria-valuetext', Lab.L(part.name));
    bilingual('traceValue', part.name);
    bilingual('traceText', part.note);
  }

  // The drawing uses schematic coordinates. Pressure and delivery use the model values above.
  function box(x, y, w, h, radius, fill, border, lineWidth = 1) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fillStyle = fill;
    ctx.fill();
    if (border) {
      ctx.strokeStyle = border;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  }

  function line(points, color, width = 1) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function gradient(x, y, xx, yy, ...colors) {
    const g = ctx.createLinearGradient(x, y, xx, yy);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }

  function arrow(x, y, dir, color, size = 6) {
    line([[x, y - dir * size], [x, y + dir * size]], color, 2);
    line([[x - size * 0.6, y + dir * size * 0.35], [x, y + dir * size], [x + size * 0.6, y + dir * size * 0.35]], color, 2);
  }

  function valve(x, y, status) {
    line([[x - 22, y], [x - 9, y]], '#e6af68', 4);
    line([[x + 9, y], [x + 22, y]], '#e6af68', 4);
    const offset = { open: -10, back: 10, leaks: 2, shut: 0, blocked: 0 }[status];
    line([[x - 9, y], [x + 11, y + offset]], offset > 0 ? '#ffd18b' : '#fff1ce', 5);
    box(x - 11, y - 2, 4, 4, 2, '#cc8a45');
  }

  function wellAndTank(y, time) {
    box(50, 328, 210, 77, 14, '#0d2129', '#47727a', 2);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(52, 330, 206, 73, 12);
    ctx.clip();
    const water = gradient(0, y, 0, 408, '#297e9e', '#173f64');
    ctx.beginPath();
    ctx.moveTo(48, y);
    for (let x = 48; x <= 263; x += 4) ctx.lineTo(x, y + 1.8 * Math.sin(x * 0.08 + time));
    ctx.lineTo(266, 410);
    ctx.lineTo(48, 410);
    ctx.closePath();
    ctx.fillStyle = water;
    ctx.fill();
    ctx.strokeStyle = '#70dfe7';
    ctx.stroke();
    ctx.restore();

    box(292, 302, 80, 87, 9, '#152e3c', '#79b6b9', 2);
    const fill = 75 * state.volume / collectorSize;
    if (fill > 0) box(296, 384 - fill, 72, fill, Math.min(5, fill / 2), gradient(296, 0, 368, 0, '#267fac', '#70e4de'));
    for (let i = 0; i < 4; i++) line([[356, 320 + i * 17], [368, 320 + i * 17]], '#a2cfd0', 1.2);
    line([[289, 303], [374, 303]], '#b2d2d4', 3);
  }

  function jet(amount, time) {
    const path = () => {
      ctx.beginPath();
      ctx.moveTo(306, 150);
      ctx.bezierCurveTo(346, 156, 339, 245, 335, 305);
    };
    path();
    ctx.strokeStyle = '#18c5ec35';
    ctx.lineWidth = 16 * amount + 3;
    ctx.stroke();
    path();
    ctx.strokeStyle = gradient(310, 153, 340, 303, '#acfcf4', '#5cdecf', '#4aa8de');
    ctx.lineWidth = 8 * amount + 2;
    ctx.stroke();
    for (let i = 0; i < 7; i++) {
      const t = (i / 7 + time * 0.34) % 1;
      const x = 306 * (1 - t) ** 3 + 3 * 346 * (1 - t) ** 2 * t + 3 * 339 * (1 - t) * t ** 2 + 335 * t ** 3;
      const y = 150 * (1 - t) ** 3 + 3 * 156 * (1 - t) ** 2 * t + 3 * 245 * (1 - t) * t ** 2 + 305 * t ** 3;
      box(x - 1.5, y, 3, 5, 1.5, '#d4fffa');
    }
    for (let i = 0; i < 3; i++) {
      const spread = 12 + i * 5;
      ctx.beginPath();
      ctx.ellipse(335, 311, spread, 2 + i * 1.6, 0, 0, Math.PI * 2);
      ctx.strokeStyle = ['#b4f7efb0', '#8cece67a', '#87e3e343'][i];
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    if (state.volume >= collectorSize) {
      ctx.beginPath();
      ctx.moveTo(369, 304);
      ctx.bezierCurveTo(383, 311, 377, 353, 386, 383);
      ctx.strokeStyle = '#74e8e0';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }

  function draw(flow) {
    if (!ctx) return;
    ctx.setTransform(drawScale, 0, 0, drawScale, 0, 0);
    ctx.clearRect(0, 0, scene.width, scene.height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const pistonY = 229 - 40 * state.p;
    const gripY = 38 + 101 * state.p;
    const sine = (gripY - 81) / 101;
    const cosine = Math.sqrt(1 - sine * sine);
    const gripX = 147 - cosine * 101;
    const linkX = 147 + cosine * 45;
    const linkY = 81 - sine * 45;
    const waterY = 332 + 3.3 * state.height;
    const phase = state.p * (state.up ? 1 : -1);
    const brass = gradient(0, 60, 0, 113, '#f7dba0', '#ca8a47', '#ebbe7b');
    const bodyWater = gradient(151, 0, 227, 0, '#1e779b', '#56c1ca', '#20739b');
    const air = '#d8f6f2';

    grip.style.left = `${gripX / scene.width * 100}%`;
    grip.style.top = `${gripY / scene.height * 100}%`;
    line([[30, 391], [378, 391]], '#386065', 1);
    wellAndTank(waterY, phase * 2);

    // Glass inlet pipe and spout, with the broken column visible above the lift limit.
    box(176, 264, 25, 124, 4, '#244a53', '#7fa5a8', 2);
    const pipeTop = flow.stalled ? 266 + (waterY - 266) * (1 - idealLift / state.height) : 267;
    box(180, pipeTop, 17, 117 + 267 - pipeTop, 3, bodyWater);
    line([[181, 278], [181, 384]], '#c6eeee58', 1);
    line([[215, 150], [266, 150], [275, 145], [304, 145]], '#8baaae', 21);
    line([[215, 150], [266, 150], [275, 145], [304, 145]], '#274b54', 17);
    if (!flow.stalled) line([[218, 151], [265, 151], [276, 146], [304, 146]], bodyWater, 8);
    line([[308, 134], [308, 156]], '#d0a46e', 4);

    box(147, 105, 82, 163, 15, '#204650', '#87b5b6', 2);
    if (!flow.stalled) {
      box(152, 144, 72, 119, 9, bodyWater);
      line([[156, 145], [219, 145]], '#9ff8f0', 2);
    }
    box(153, 112, 7, 143, 3, '#e1ffff39');
    box(218, 112, 4, 143, 2, '#e1ffff3b');
    box(141, 106, 94, 10, 4, brass, '#f5cf8d');
    box(141, 261, 94, 10, 4, brass, '#f5cf8d');

    // Pivot, moving lever, rod and the valve in the piston face.
    line([[147, 111], [147, 81]], '#b98342', 10);
    line([[linkX, linkY], [188, pistonY - 1]], '#b6c3b9', 8);
    line([[linkX + 2, linkY + 2], [190, pistonY - 1]], '#e3e9ce', 2);
    line([[gripX, gripY + 3], [147, 84], [linkX, linkY + 3]], '#081b22', 16);
    line([[gripX, gripY], [147, 81], [linkX, linkY]], brass, 12);
    line([[gripX - 11 * cosine, gripY + 11 * sine], [gripX + 16 * cosine, gripY - 16 * sine]], '#f7cc87', 17);
    box(141, 75, 12, 12, 6, '#fbe1a9', '#9f6630', 2);
    box(linkX - 4, linkY - 4, 8, 8, 4, '#fbe1a9', '#9f6630');
    box(150, pistonY - 6, 76, 13, 4, '#274c52', '#d2a96a', 2);
    valve(188, pistonY, flow.piston);
    valve(188, 270, flow.inlet);

    if (!flow.stalled) {
      const show = (status, x, y, span) => {
        const backwards = status === 'back' || status === 'leaks';
        if (!backwards && status !== 'open') return;
        const travel = (state.up ? state.p : 1 - state.p) * (backwards ? 1 : -1);
        arrow(x, y + travel * span, backwards ? 1 : -1, backwards ? '#ffda9a' : '#b9fffd');
      };
      show(flow.inlet, 189, 305, 18);
      show(flow.piston, 205, pistonY - 17, 11);
      if (state.up && flow.inlet === 'open') {
        arrow(96, waterY - 34, 1, air, 5);
        arrow(126, waterY - 28, 1, air, 5);
      }
      if (state.up && flow.efficiency && (state.auto || step || gesture?.moved || motion.matches)) {
        jet(flow.efficiency, motion.matches && !state.auto ? 0 : phase * 5);
      }
    }

    line([[127, 161], [138, 161], [147, 149]], '#8bb4b7', 1);
    line([[118, 218], [132, 218], [150, pistonY]], '#8bb4b7', 1);
    line([[240, 216], [230, 216], [205, pistonY + 2]], '#8bb4b7', 1);
    line([[131, 281], [156, 281], [177, 269]], '#8bb4b7', 1);
  }

  function paint() {
    const flow = flowState();
    updateReadout(flow);
    draw(flow);
  }

  function requestFrame() {
    if (!frameId && (step || state.auto && visible)) frameId = requestAnimationFrame(tick);
  }

  function tick(now) {
    frameId = 0;
    const dt = lastFrame ? Math.min(45, now - lastFrame) : 0;
    lastFrame = now;
    if (step) {
      const progress = Math.min(1, (now - step.start) / 530);
      movePiston(step.from + (step.to - step.from) * eased(progress));
      if (progress === 1) step = null;
    } else if (state.auto && visible) {
      const next = (cycle + dt / 1750) % 2;
      // Visit the turning point before moving in the other direction.
      if (cycle < 1 && next >= 1) movePiston(1);
      if (next < cycle) movePiston(0);
      cycle = next;
      movePiston(eased(cycle < 1 ? cycle : 2 - cycle));
    }
    paint();
    requestFrame();
  }

  function pause() {
    state.auto = false;
    step = null;
    lastFrame = 0;
  }

  function announce(message = copy[flowState().message]) {
    display('pumpAnnouncement', Lab.L(message));
  }

  function runStroke(target) {
    pause();
    strokeLimit = state.p === target ? (target === 1 ? 'top' : 'bottom') : '';
    state.up = target === 1;
    if (motion.matches) movePiston(target);
    else if (!strokeLimit) step = { from: state.p, to: target, start: performance.now() };
    paint();
    if (state.volume < collectorSize) announce();
    requestFrame();
  }

  $('pumpPlay').addEventListener('click', () => {
    strokeLimit = '';
    if (state.auto) pause();
    else {
      pause();
      const half = Math.acos(1 - 2 * state.p) / Math.PI;
      cycle = state.up ? half : 2 - half;
      state.auto = true;
    }
    paint();
    requestFrame();
  });
  $('pumpUp').addEventListener('click', () => runStroke(1));
  $('pumpDown').addEventListener('click', () => runStroke(0));
  $('pumpEmpty').addEventListener('click', () => {
    state.volume = 0;
    paint();
    announce(copy.empty);
  });
  $('pumpHeight').addEventListener('input', event => {
    state.height = Number(event.target.value);
    renderHeight();
    paint();
  });
  $('strokeLength').addEventListener('input', renderCompare);
  $('tracePart').addEventListener('input', renderTrace);
  for (const key of ['inlet', 'piston']) {
    $(`${key}Valve`).addEventListener('change', event => {
      state[key] = event.target.value;
      strokeLimit = '';
      paint();
      announce();
    });
  }
  grip.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    dragged = false;
    strokeLimit = '';
    pause();
    gesture = { y: event.clientY, from: state.p, scale: canvas.clientHeight / scene.height, moved: false };
    grip.setPointerCapture(event.pointerId);
    paint();
  });
  grip.addEventListener('pointermove', event => {
    if (!gesture || !grip.hasPointerCapture(event.pointerId)) return;
    if (!gesture.moved && Math.abs(event.clientY - gesture.y) < 4) return;
    gesture.moved = dragged = true;
    movePiston(clamp(gesture.from + (event.clientY - gesture.y) / (101 * gesture.scale), 0, 1));
    paint();
  });
  grip.addEventListener('lostpointercapture', () => {
    gesture = null;
    paint();
    if (dragged && state.volume < collectorSize) announce();
  });
  grip.addEventListener('click', event => {
    if (!dragged || event.detail === 0) runStroke(state.p < 0.5 ? 1 : 0);
  });
  grip.addEventListener('keydown', event => {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    runStroke(event.key === 'ArrowDown' ? 1 : 0);
  });

  new ResizeObserver(() => {
    drawScale = canvas.clientWidth / scene.width * Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.round(scene.width * drawScale));
    canvas.height = Math.max(1, Math.round(scene.height * drawScale));
    paint();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    lastFrame = 0;
    requestFrame();
  }).observe(canvas);
  motion.addEventListener('change', event => { if (event.matches) { pause(); paint(); } });

  const question = (q, options, explain) => ({ q, options, answer: 0, explain });
  const quiz = [
    question(text('Which part slides back and forth inside the cylinder?', '哪个部件在圆筒里来回滑动？'),
      [text('The piston', '活塞'), text('The spout', '水嘴'), text('The handle pivot', '手柄支点')],
      text('The piston fits snugly and changes the space below it as it moves.', '活塞紧贴筒壁。它移动时，下方空间的大小也随之改变。')),
    question(text('A sealed pump is primed. What happens as its piston rises?', '密封的泵已灌好引水。活塞上升时会怎样？'),
      [text('The inlet opens and the piston valve closes.', '进水阀打开，活塞阀关闭。'), text('The inlet closes and the piston valve opens.', '进水阀关闭，活塞阀打开。'), text('Both valves open.', '两个阀门同时打开。')],
      text('Low pressure beneath the piston lets water enter. The closed piston valve holds water above it.', '活塞下方压强降低，水进入圆筒。关闭的活塞阀托住上方的水。')),
    question(text('Where does water go as the piston moves down?', '活塞下压时，水流到哪里？'),
      [text('Through the piston valve to the upper chamber.', '穿过活塞阀，进入活塞上方。'), text('Back into the well through the sealed inlet.', '穿过关闭的进水阀，流回水井。'), text('Straight up the outside of the rod.', '沿杆的外侧直接上升。')],
      text('Pressure below the piston closes the inlet and opens the piston valve.', '活塞下方的压强升高，使进水阀关闭、活塞阀打开。')),
    question(text('What pushes well water into the low-pressure pump?', '什么把井水推向压强较低的泵筒？'),
      [text('Air pressure acting on the water surface', '作用在井水表面的大气压'), text('The weight of water in the spout', '水嘴里水的重力'), text('The weight of the handle', '手柄的重力')],
      text('The piston lowers pressure in the pump. Air pressing on the well surface pushes water upward.', '活塞使泵内压强降低。井水表面受到大气压的作用，水被推上来。')),
    question(text('Can sea-level air pressure support a 12-meter water column in this model?', '在这个模型中，海平面的大气压能托住 12 米高的水柱吗？'),
      [text('No. It would need about 118 kPa of pressure difference.', '不能。它约需要 118 千帕的压强差。'), text('Yes. The water needs only 12 kPa.', '能。水柱只需要 12 千帕。'), text('Yes. Pumping faster raises air pressure.', '能。抽得越快，大气压越高。')],
      text('Each meter needs about 9.8 kPa. Sea-level air supplies at most about 101 kPa in the ideal model.', '水柱每高 1 米约需 9.8 千帕。理想情况下，海平面大气压最多能提供约 101 千帕。')),
    question(text('A cylinder has area 24 cm² and a 5 cm stroke. What is its ideal delivery per cycle?', '泵筒截面积为 24 平方厘米，行程为 5 厘米。每个循环的理想排水量是多少？'),
      [text('120 mL', '120 毫升'), text('29 mL', '29 毫升'), text('240 mL', '240 毫升')],
      text('Multiply 24 by 5 to get 120 cubic centimeters. One cubic centimeter equals one milliliter.', '24 乘 5 得 120 立方厘米。1 立方厘米等于 1 毫升。')),
    question(text('Water leaks back toward the well on the downstroke. Which part should you inspect first?', '下压活塞时，水漏回井里。先检查哪个部件？'),
      [text('The inlet valve', '进水阀'), text('The spout', '水嘴'), text('The handle grip', '手柄握把')],
      text('A sealed inlet valve closes on the downstroke. A leak or wrong orientation can let water go backward.', '下压活塞时，正常的进水阀会关闭。漏水或装反都可能导致水倒流。')),
    question(text('At the same lift, both pumps have the same stroke. How does a wider piston compare?', '两台泵的提升高度和行程相同。用较宽的活塞会怎样？'),
      [text('It delivers more water and takes more piston force.', '提水更多，活塞也需要更大的力。'), text('It delivers more water with less piston force.', '提水更多，活塞需要的力却更小。'), text('It delivers the same amount and takes the same force.', '提水量和所需的力都相同。')],
      text('A wider piston sweeps more volume. The same pressure difference acts on a larger area.', '较宽的活塞扫过的体积更大。同样的压强差作用在更大的面积上。'))
  ];

  const quizHost = $('pumpQuiz');
  Lab.quiz(quizHost, quiz, { count: quiz.length, pool: quiz });
  const prompt = quizHost.querySelector('.qtext');
  const feedback = quizHost.querySelector('.feedback');
  const explanation = quizHost.querySelector('.explain');
  const next = quizHost.querySelector('.qnext');
  prompt.tabIndex = -1;
  feedback.id = 'quizFeedback';
  explanation.id = 'quizExplanation';
  next.setAttribute('aria-describedby', 'quizFeedback quizExplanation');

  $('quizStart').addEventListener('click', () => {
    $('quizIntro').hidden = true;
    quizHost.hidden = false;
    prompt.focus();
  });
  quizHost.addEventListener('click', event => {
    if (event.target.closest('.opt') && !next.disabled && next.style.display !== 'none') next.focus();
    else if (event.target === next) prompt.focus();
  });

  const pairs = values => values.flatMap(item => [[item.en, 'en'], [item.zh, 'zh']]);
  const staticCopy = [...document.querySelectorAll('.pump-intro [data-zh], main [data-zh]')]
    .map(el => text((el.dataset.en ?? el.textContent).trim(), el.dataset.zh));
  const htmlText = html => new DOMParser().parseFromString(html, 'text/html').body.textContent.trim();
  const heading = document.querySelector('.pump-intro h1');
  staticCopy.push(text(htmlText(heading.dataset.enHtml), htmlText(heading.dataset.zhHtml)));
  const volumeStates = Array.from({ length: 101 }, (_, i) => cupAmount(i * 10));
  const heights = Array.from({ length: 23 }, (_, i) => 1 + i / 2);
  const travelStates = Array.from({ length: 15 }, (_, i) => i + 2);
  const levelReadouts = heights.flatMap(n => [meters(n), pressure(n * pressurePerMeter)]);
  const benchReadouts = travelStates.flatMap(n => [centimeters(n), milliliters(12 * n), milliliters(24 * n)]);
  const quizText = (item, values) => text(...['en', 'zh'].map(lang => Object.entries(values)
    .reduce((message, [key, value]) => message.replace(`{${key}}`, value), item[lang])));
  const quizControls = [
    Lab.UI.nextQ, Lab.UI.again, Lab.UI.right,
    ...quiz.flatMap((item, i) => [
      text(Lab.UI.wrong.en + item.options[item.answer].en, Lab.UI.wrong.zh + item.options[item.answer].zh),
      quizText(Lab.UI.q, { n: i + 1, t: quiz.length })
    ]),
    ...Array.from({ length: quiz.length + 1 }, (_, s) => quizText(Lab.UI.done, { s, t: quiz.length }))
  ];
  const unit = text('Textbook unit: Grade 8, Volume 2 · Pressure · Piston water pumps', '对应教材：人教版八年级下册第九章《压强》· 制作简易活塞式抽水机');
  Lab.readAll(() => pairs([
    ...staticCopy, ...Object.values(copy), ...trace.flatMap(part => [part.name, part.note]),
    ...volumeStates, ...levelReadouts, meters(idealLift), ...benchReadouts, ...quizControls, unit
  ]));
  Lab.registerPool(pairs(quiz.flatMap(item => [item.q, ...item.options, item.explain])));

  Lab.onLang(() => {
    previousReadout = '';
    display('pumpAnnouncement', '');
    document.querySelectorAll('[data-alt-zh]').forEach(img => {
      img.dataset.altEn ??= img.alt;
      img.alt = Lab.lang === 'zh' ? img.dataset.altZh : img.dataset.altEn;
    });
    const theme = document.querySelector('.lab-theme');
    const voice = document.querySelector('.lab-voice');
    theme.title = Lab.L(Lab.UI.theme);
    theme.setAttribute('aria-label', theme.title);
    voice.title = Lab.L(text('Read-aloud voice', '朗读声音'));
    voice.setAttribute('aria-label', voice.title);
    const footer = document.querySelector('.lab-footer > p');
    if (footer) footer.textContent = Lab.L(unit);
    document.title = Lab.L(text('Lift Water With a Piston Pump', '用活塞把水提上来')) + ' · ' + Lab.L(Lab.UI.home);
    grip.setAttribute('aria-label', Lab.L(text('Pump handle', grip.dataset.labelZh)));
    renderHeight();
    renderCompare();
    renderTrace();
    paint();
    requestFrame();
  });
})();
