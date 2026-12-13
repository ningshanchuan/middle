(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const pair = (en, zh) => ({en, zh});
  const renderedText = new WeakMap();
  const setText = (element, text) => {
    const line = Lab.L(text);
    if (renderedText.get(element) === line) return;
    if (element.hasAttribute('data-zh')) {
      element.dataset.en = text.en;
      element.dataset.zh = text.zh;
    }
    element.textContent = line;
    renderedText.set(element, line);
  };
  const digits = value => Number(value.toFixed(2)).toString();
  const meters = value => pair(`${value} m`, `${value} 米`);
  const speed = value => pair(`${digits(value)} m/s`, `${digits(value)} 米/秒`);
  const clamp = (number, low, high) => Math.min(high, Math.max(low, number));
  const mix = (a, b, fraction) => a + (b - a) * fraction;
  const discharge = 4;
  const pulseLength = 17;
  const referenceWidth = 4;
  const incomingUnits = 24;
  const bedUnits = 8;

  const playCopy = pair('Play model', '播放演示');
  const pauseCopy = pair('Pause model', '暂停演示');
  const phaseCopy = [
    pair('Grains at the inlet', '泥沙在进水口'),
    pair('Grains on the move', '泥沙正在移动'),
    pair('Settling in the basin', '泥沙在池中沉降'),
    pair('This run is complete', '本轮结束')
  ];
  const depthCopy = [
    pair('B has a smaller area and a higher average speed.', 'B 的断面面积较小，平均流速较快。'),
    pair('Both areas are 4 m². The average speeds match.', '两槽的面积都是 4 平方米，平均流速相同。'),
    pair('B has a larger area and a lower average speed.', 'B 的断面面积较大，平均流速较慢。')
  ];
  const spotCopy = {
    river: pair('Runoff can erode fine soil on the Loess Plateau. The Yellow River carries sediment downstream. Follow the pale channel to the sea.', '流水冲蚀黄土高原的细土。黄河把泥沙带向下游。沿图中浅黄色的河道找到入海口。'),
    mouth: pair('At the river mouth, water spreads out. Some sediment settles and builds the delta, the low land near the mouth.', '河水在入海口散开，一部分泥沙沉下来。泥沙逐渐堆成河口低地，也就是三角洲。'),
    plume: pair('The pale fan is a plume of sediment in the Bohai Sea. Waves and currents can carry grains along the coast.', '渤海中的浅黄色扇形是泥沙扩散形成的。海浪和海流还能沿海岸搬运这些颗粒。')
  };
  const photoAlt = pair('A pale river bends across dark green land into turquoise sea, where a tan plume fans out.', '浅黄色的河道穿过深绿的陆地，汇入蓝绿色的海，泥沙在那里向外散开。');
  const spotLabel = pair('Explore the satellite image', '观察卫星影像');

  // Four destinations track the same 24 inlet units and 8 original bed units in each run.
  // The fractions and thresholds below are illustrative, rather than a calibrated transport law.
  function makeRun(width, fine) {
    const velocity = discharge / width;
    const localCount = Math.max(0, Math.round(fine ? 5 - 3.5 * velocity : 11 - 5.2 * velocity));
    const lifted = clamp(Math.round((velocity - (fine ? 0.7 : 0.85)) * (fine ? 7 : 6)), 0, bedUnits);
    const basinCount = Math.round((incomingUnits - localCount) * (fine ? 0.38 : 0.68));
    const reachRate = velocity * 0.091;
    const entryTime = 0.28 / 0.112;
    const basinTime = entryTime + (0.63 - 0.28) / reachRate;
    const timeAt = (x) => {
      if (x < 0.28) return x / 0.112;
      if (x < 0.63) return entryTime + (x - 0.28) / reachRate;
      return basinTime + (x - 0.63) / 0.046;
    };
    const positionAt = (t) => {
      if (t < entryTime) return Math.max(0, t * 0.112);
      if (t < basinTime) return 0.28 + (t - entryTime) * reachRate;
      return 0.63 + (t - basinTime) * 0.046;
    };

    const grains = Array.from({length: incomingUnits + bedUnits}, (_, index) => {
      const original = index >= incomingUnits;
      const slot = original ? index - incomingUnits : index;
      const rank = (slot * 11 + 7) % incomingUnits;
      const lateral = ((index * 17 + 7) % 31) / 30 * 1.53 - 0.765;
      const origin = 0.36 + slot * 0.028;
      if (original && slot >= lifted) return {original, origin, lateral, static: true};

      const release = original ? 3.25 + slot * 0.24 : 0.95 + slot % 6 * 0.14 + Math.floor(slot / 6) * 0.16;
      const departs = original ? timeAt(origin) : 0;
      let fate = 'out';
      let end = 1;
      if (!original && rank < localCount) {
        fate = 'local';
        end = 0.41 + (slot % 9) * 0.017;
      } else if (original ? slot % 3 < (fine ? 1 : 2) : rank < localCount + basinCount) {
        fate = 'basin';
        end = 0.72 + ((slot * 5) % 13) * 0.017;
      }
      return {original, origin, lateral, release, departs, index, end, fate, finish: timeAt(end) - departs};
    });
    return {positionAt, grains, velocity, transit: timeAt(1)};
  }

  function sample(run, time) {
    const tally = {water: 0, local: 0, basin: 0, out: 0};
    let lifted = 0;
    const points = [];
    for (const grain of run.grains) {
      const elapsed = time - grain.release;
      if (grain.static || (grain.original && elapsed < 0)) {
        tally.local++;
        points.push({...grain, x: grain.origin, settle: 1});
        continue;
      }
      if (grain.original) lifted++;
      if (elapsed >= grain.finish) {
        tally[grain.fate]++;
        if (grain.fate !== 'out') points.push({...grain, x: grain.end, settle: 1});
      } else {
        tally.water++;
        const settle = grain.fate === 'out' ? 0 : 0.99 * clamp(1 - (grain.finish - elapsed) / 1.65, 0, 1);
        const hover = Math.max(settle, grain.original ? clamp(1 - elapsed / 0.7, 0, 1) : 0);
        const x = elapsed < 0 ? 0.01 + grain.index % 8 * 0.004 : run.positionAt(elapsed + grain.departs);
        points.push({...grain, x, settle: hover});
      }
    }
    return {tally, points, lifted};
  }

  const xCoord = x => 20 + x * 430;
  const centerY = x => 53 + x * 15 + 3 * Math.sin(x * Math.PI * 1.65);
  const smooth = x => {
    const fraction = clamp(x, 0, 1);
    return fraction ** 2 * (3 - 2 * fraction);
  };
  const halfWidth = (x, width) => {
    const pinch = smooth((x - 0.16) / 0.12) * (1 - smooth((x - 0.59) / 0.14));
    const spread = smooth((x - 0.61) / 0.23);
    return 25 - pinch * 25 * (1 - width / referenceWidth) + 17 * spread;
  };
  const outlineSamples = Array.from({length: 39}, (_, index) => index / 38);
  const pathFrom = (context, points, close = false) => {
    context.beginPath();
    context.moveTo(...points[0]);
    points.slice(1).forEach(point => context.lineTo(...point));
    if (close) context.closePath();
  };
  function polygon(context, points, fill, stroke) {
    pathFrom(context, points, true);
    context.fillStyle = fill;
    context.fill();
    if (stroke) {
      context.strokeStyle = stroke;
      context.stroke();
    }
  }
  function line(context, points, stroke, width = 1) {
    pathFrom(context, points);
    context.strokeStyle = stroke;
    context.lineWidth = width;
    context.stroke();
    context.lineWidth = 1;
  }
  function gradient(context, top, bottom, stops) {
    const paint = context.createLinearGradient(0, top, 0, bottom);
    stops.forEach(([fraction, color]) => paint.addColorStop(fraction, color));
    return paint;
  }

  // The drawing is in a fixed coordinate system. The backing canvas follows its CSS size and DPI.
  function draw(channel, scene, clock, fine) {
    const {canvas, context, shownWidth: width, run, adjustable} = channel;
    if (!context || !canvas.width || !canvas.height) return;
    context.setTransform(canvas.width / 470, 0, 0, canvas.height / 171, 0, 0);
    context.clearRect(0, 0, 470, 171);
    context.lineJoin = 'round';
    context.lineCap = 'round';

    const {points, tally, lifted} = scene;
    const back = x => [xCoord(x), centerY(x) - halfWidth(x, width)];
    const front = x => [xCoord(x), centerY(x) + halfWidth(x, width)];
    const wallDepth = 30;
    const bedEdge = x => {
      const [cx, cy] = front(x);
      const scour = Math.max(0, 1 - Math.abs(x - 0.45) / 0.15) * lifted * 1.2;
      const dune = Math.max(0, 1 - Math.abs(x - 0.83) / 0.19) * Math.min(15, tally.basin * 0.69);
      const localDeposit = Math.max(0, 1 - Math.abs(x - 0.49) / 0.19) * Math.max(0, tally.local - bedUnits + lifted) * 0.9;
      return [cx, cy + wallDepth - 8 + scour - dune - localDeposit];
    };
    const lip = outlineSamples.map(front);
    const far = outlineSamples.map(back);
    const ground = lip.map(([x, y]) => [x, y + wallDepth + 7]);
    const bed = outlineSamples.map(bedEdge);

    context.fillStyle = '#061b20';
    context.beginPath();
    context.ellipse(239, 137, 212, 20, 0, 0, 2 * Math.PI);
    context.fill();
    polygon(context, [...far, ...lip.slice().reverse()], gradient(context, 25, 120, [
      [0, '#4f9e89'], [0.27, '#2a7367'], [0.68, '#2b645a'], [1, '#214c47']
    ]), '#7fb6a3');
    polygon(context, [...lip, ...ground.slice().reverse()], gradient(context, 75, 149, [
      [0, '#5ca394ad'], [0.39, '#245955'], [1, '#193b38']
    ]), '#6b9c8a');
    polygon(context, [...bed, ...ground.slice().reverse()], gradient(context, 94, 166, [
      [0, '#e1ad5a'], [0.42, '#a36a38'], [1, '#68462f']
    ]), '#d0a567');
    for (const offset of [3, 7, 10]) {
      line(context, bed.map(([x, y]) => [x, y + offset]), '#f7c76a40');
    }
    line(context, far.map(([x, y]) => [x, y - 5]), '#b1dec8a3');
    line(context, lip.map(([x, y]) => [x, y - 1]), '#d0f4dea0');

    // A bright transverse line marks the section where the speed is measured.
    const section = 0.37;
    const [sectionX, sectionTop] = back(section);
    const [, sectionBottom] = front(section);
    context.setLineDash([3, 4]);
    line(context, [[sectionX, sectionTop], [sectionX, sectionBottom]], '#d5ffebaf');
    context.setLineDash([]);
    if (adjustable) {
      const gateX = 0.28;
      const [px, top] = back(gateX);
      const [, bottom] = front(gateX);
      const gateFace = gradient(context, top - 18, bottom + 19, [[0, '#f3cd84'], [1, '#95603b']]);
      polygon(context, [[px - 9, top - 16], [px + 2, top - 19], [px + 2, top - 2], [px - 9, top + 2]], gateFace, '#edc486');
      polygon(context, [[px - 9, bottom - 2], [px + 2, bottom - 5], [px + 2, bottom + 14], [px - 9, bottom + 17]], gateFace, '#edc486');
      line(context, [[px - 19, bottom + 20], [px + 13, bottom + 20]], '#f3d39b');
      line(context, [[px - 15, bottom + 17], [px - 19, bottom + 20], [px - 15, bottom + 23]], '#f3d39b');
      line(context, [[px + 9, bottom + 17], [px + 13, bottom + 20], [px + 9, bottom + 23]], '#f3d39b');
    }

    // Cool strokes mark water movement. Warm points are the conserved sediment units.
    for (let index = 0; index < 25; index++) {
      const xStart = (index * 17 % 29) / 29;
      const lateral = ((index * 7 % 19) / 18 - 0.5) * 1.77;
      const x = run.positionAt((xStart * run.transit + clock) % run.transit);
      const localSpeed = x >= 0.28 && x <= 0.63 ? run.velocity : x > 0.63 ? 0.5 : 1.2;
      const length = (0.016 + index % 5 * 0.005) * localSpeed;
      const end = Math.min(1, x + length);
      if (x > 0.014 && x < 0.98) {
        line(context, [[xCoord(x), centerY(x) + lateral * halfWidth(x, width)],
          [xCoord(end), centerY(end) + lateral * halfWidth(end, width)]], index % 3 === 0 ? '#b6f7dfaa' : '#a2dec95b', index % 3 === 0 ? 1.4 : 0.8);
      }
    }

    for (const grain of points) {
      const {x, lateral, original, settle, index = 0} = grain;
      const jitter = Math.sin(index * 2.31 + clock * 4) * 2.1;
      const waterY = centerY(x) + lateral * halfWidth(x, width) * 0.87 + jitter;
      const cx = xCoord(x);
      const cy = mix(waterY, bedEdge(x)[1] + lateral * 7 - 3, settle);
      const radius = original ? 3 : fine ? 1.75 : 2.4;
      context.fillStyle = index % 3 === 0 ? '#ffe6a4' : '#f2b85c';
      context.strokeStyle = '#ffe0a0';
      context.lineWidth = 1;
      context.beginPath();
      if (original) {
        context.moveTo(cx, cy - radius);
        context.lineTo(cx + radius, cy);
        context.lineTo(cx, cy + radius);
        context.lineTo(cx - radius, cy);
        context.closePath();
        context.stroke();
      } else {
        context.arc(cx, cy, radius, 0, Math.PI * 2);
        context.fill();
      }
    }
    const [outX, outY] = front(1);
    line(context, [[outX - 2, outY + 36], [outX - 2, outY + 15], [outX - 2, outY]], '#9ac1ad95');
  }

  const movePreference = matchMedia('(prefers-reduced-motion: reduce)');
  const gate = byId('gate');
  const trail = byId('trail');
  const phaseRead = byId('phase');
  const progressRead = byId('progress');
  const motion = byId('motion');
  let fine = false;
  let time = 2.6;
  let playing = !movePreference.matches;
  let inView = true;
  let frame = 0;
  let previous = null;
  const channelList = ['A', 'B'].map((name, index) => {
    const canvas = byId(`water${name}`);
    const width = index === 0 ? referenceWidth : Number(gate.value);
    const counts = Object.fromEntries(['water', 'local', 'basin', 'out'].map(key => [key, byId(name.toLowerCase() + key[0].toUpperCase() + key.slice(1))]));
    return {canvas, context: canvas.getContext('2d'), width, shownWidth: width, counts, adjustable: index === 1, run: makeRun(width, fine)};
  });

  function updatePhase() {
    const percent = Math.min(100, Math.round(time / pulseLength * 100));
    const phase = percent < 12 ? 0 : percent < 48 ? 1 : percent < 100 ? 2 : 3;
    setText(phaseRead, phaseCopy[phase]);
    const valueText = `${percent}% · ${Lab.L(phaseCopy[phase])}`;
    if (trail.getAttribute('aria-valuetext') !== valueText) {
      trail.value = percent;
      trail.setAttribute('aria-valuetext', valueText);
      progressRead.textContent = `${percent}%`;
    }
  }
  function paint() {
    for (const channel of channelList) {
      const scene = sample(channel.run, time);
      for (const [key, value] of Object.entries(scene.tally)) {
        if (channel.counts[key].textContent !== String(value)) channel.counts[key].textContent = value;
      }
      draw(channel, scene, time, fine);
    }
    updatePhase();
  }
  function schedule() {
    if (!frame && inView && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function tick(stamp) {
    frame = 0;
    if (!inView || document.hidden) return;
    const delta = previous === null ? 0 : Math.min(0.05, (stamp - previous) / 1000);
    previous = stamp;
    if (playing) time = (time + delta) % (pulseLength + 3);
    let easing = false;
    for (const channel of channelList) {
      const gap = channel.width - channel.shownWidth;
      if (!movePreference.matches && Math.abs(gap) > 0.015) {
        channel.shownWidth += gap * (1 - Math.exp(-delta * 17));
        easing = true;
      } else {
        channel.shownWidth = channel.width;
      }
    }
    paint();
    if (playing || easing) schedule();
    else previous = null;
  }
  function setPlaying(next) {
    playing = next;
    previous = null;
    setText(motion, playing ? pauseCopy : playCopy);
    schedule();
  }
  function updateWidthReadouts() {
    setText(byId('speedA'), speed(channelList[0].run.velocity));
    setText(byId('speedB'), speed(channelList[1].run.velocity));
    setText(byId('widthRead'), meters(gate.value));
    gate.setAttribute('aria-valuetext', Lab.L(meters(gate.value)));
  }

  const finalBins = [
    {key: 'local', cells: byId('finalBed'), count: byId('finalBedCount')},
    {key: 'basin', cells: byId('finalBasin'), count: byId('finalBasinCount')},
    {key: 'out', cells: byId('finalOut'), count: byId('finalOutCount')}
  ];
  const finalSummary = ([bed, basin, out]) => pair(
    `${bed} on the local bed, ${basin} in the basin, and ${out} past the outlet.`,
    `试验段床面有 ${bed} 份，沉沙池底有 ${basin} 份，流出水槽 ${out} 份。`
  );
  const finalGrains = (run, key) => run.grains.filter(grain => (grain.static ? 'local' : grain.fate) === key);
  const finalButtons = [byId('finalA'), byId('finalB')];
  let finalChannel = 1;
  function updateSnapshot() {
    const counts = finalBins.map(({key, cells, count}) => {
      const grains = finalGrains(channelList[finalChannel].run, key);
      const dots = grains.map(({original}) => {
        const dot = document.createElement('span');
        if (original) dot.className = 'yr-original';
        return dot;
      });
      cells.replaceChildren(...dots);
      count.textContent = grains.length;
      return grains.length;
    });
    setText(byId('finalNote'), finalSummary(counts));
  }
  finalButtons.forEach((button, index) => button.addEventListener('click', () => {
    finalChannel = index;
    finalButtons.forEach((option, value) => option.setAttribute('aria-pressed', String(value === index)));
    updateSnapshot();
  }));

  function updateRuns() {
    channelList[1].width = Number(gate.value);
    channelList.forEach(channel => { channel.run = makeRun(channel.width, fine); });
    updateWidthReadouts();
    updateSnapshot();
    schedule();
  }
  function updateGrain(nextFine) {
    if (nextFine === fine) return;
    fine = nextFine;
    byId('sand').setAttribute('aria-pressed', String(!fine));
    byId('silt').setAttribute('aria-pressed', String(fine));
    updateRuns();
  }

  gate.addEventListener('input', updateRuns);
  byId('sand').addEventListener('click', () => updateGrain(false));
  byId('silt').addEventListener('click', () => updateGrain(true));
  motion.addEventListener('click', () => setPlaying(!playing));
  byId('pulse').addEventListener('click', () => {
    time = 0;
    updatePhase();
    setPlaying(playing || !movePreference.matches);
  });
  trail.addEventListener('focus', () => {
    if (playing) setPlaying(false);
  });
  trail.addEventListener('input', () => {
    time = Number(trail.value) * pulseLength / 100;
    updatePhase();
    setPlaying(false);
  });
  movePreference.addEventListener('change', event => {
    if (event.matches) setPlaying(false);
  });

  const gateCanvas = channelList[1].canvas;
  let drag = null;
  gateCanvas.addEventListener('pointerdown', event => {
    if (drag || event.button !== 0) return;
    const bounds = gateCanvas.getBoundingClientRect();
    const relativeX = (event.clientX - bounds.left) / bounds.width;
    if (relativeX < 0.21 || relativeX > 0.4) return;
    gateCanvas.setPointerCapture(event.pointerId);
    drag = {pointer: event.pointerId, x: event.clientX, width: Number(gate.value), distance: bounds.width * 0.27};
  });
  gateCanvas.addEventListener('pointermove', event => {
    if (drag?.pointer !== event.pointerId) return;
    const step = Math.round((drag.width + 2 * (event.clientX - drag.x) / drag.distance) * 2) / 2;
    const next = String(clamp(step, 2, 4));
    if (next !== gate.value) {
      gate.value = next;
      updateRuns();
    }
  });
  gateCanvas.addEventListener('lostpointercapture', () => { drag = null; });

  const resize = new ResizeObserver(entries => {
    for (const {target, contentRect} of entries) {
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      target.width = Math.max(1, Math.round(contentRect.width * ratio));
      target.height = Math.max(1, Math.round(contentRect.height * ratio));
    }
    paint();
  });
  channelList.forEach(({canvas}) => resize.observe(canvas));
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    previous = null;
    schedule();
  });
  observer.observe(byId('flume'));
  document.addEventListener('visibilitychange', () => {
    previous = null;
    schedule();
  });

  const depthInput = byId('depth');
  const dimensions = depth => pair(`2 m wide × ${depth} m deep`, `宽 2 米 × 深 ${depth} 米`);
  const depthEquation = depth => {
    const area = 2 * depth;
    const velocity = digits(discharge / area);
    const equals = Number(velocity) * area === discharge ? '=' : '≈';
    return pair(`4 m³/s ÷ ${area} m² ${equals} ${velocity} m/s`, `4 立方米/秒 ÷ ${area} 平方米 ${equals} ${velocity} 米/秒`);
  };
  function updateDepth() {
    const depth = Number(depthInput.value);
    const velocity = discharge / (2 * depth);
    byId('depthDrawing').style.setProperty('--d', depth);
    byId('depthTracer').style.setProperty('--yr-transit', `${1.8 / velocity}s`);
    setText(byId('depthRead'), meters(depth));
    setText(byId('depthSpeed'), speed(velocity));
    setText(byId('dimensionsB'), dimensions(depth));
    setText(byId('velocityB'), depthEquation(depth));
    setText(byId('depthResult'), depthCopy[Math.sign(depth - 2) + 1]);
    depthInput.setAttribute('aria-valuetext', Lab.L(meters(depth)));
  }
  depthInput.addEventListener('input', updateDepth);

  const crossSection = byId('cross-section');
  const crossObserver = new IntersectionObserver(([entry]) => {
    crossSection.classList.toggle('yr-flowing', entry.isIntersecting);
  });
  crossObserver.observe(crossSection.querySelector('.yr-cross-views'));

  const deltaImage = byId('deltaImage');
  const mapSpots = deltaImage.parentElement.querySelector('.yr-spots');
  const mapButtons = mapSpots.querySelectorAll('button');
  function showSpot(spot) {
    deltaImage.dataset.spot = spot;
    mapButtons.forEach(button => { button.setAttribute('aria-pressed', String(button.dataset.spot === spot)); });
    setText(byId('deltaNote'), spotCopy[spot]);
  }
  mapButtons.forEach(button => button.addEventListener('click', () => showSpot(button.dataset.spot)));

  const quiz = [
    {
      q: pair('What does a discharge of 4 m³/s tell you?', '流量为每秒 4 立方米，表示什么？'),
      options: [pair('4 cubic meters of water pass the section each second.', '每秒有 4 立方米的水通过断面。'), pair('Water moves 4 meters each second.', '水每秒流过 4 米。'), pair('The water surface is 4 meters wide.', '水面宽 4 米。')], answer: 0,
      explain: pair('Discharge is volume per time. Speed is distance per time.', '流量是单位时间内通过的水体体积。流速是水在单位时间内流过的距离。')
    },
    {
      q: pair('B narrows from 4 m to 2 m. Discharge and depth stay fixed. What happens to B’s average speed?', 'B 槽从 4 米变窄到 2 米。流量和水深不变。平均流速怎样变？'),
      options: [pair('It doubles.', '变为原来的两倍。'), pair('It halves.', '变为原来的一半。'), pair('It stays the same.', '保持不变。')], answer: 0,
      explain: pair('The flow area halves. To pass the same water volume each second, the average speed doubles.', '过水面积减半。单位时间内通过的水量相同，平均流速就变为原来的两倍。')
    },
    {
      q: pair('A is 4 m wide and 1 m deep. B is 2 m wide and 2 m deep. Both carry the same discharge. How do the speeds compare?', 'A 宽 4 米、深 1 米；B 宽 2 米、深 2 米。两者流量相同，平均流速怎样？'),
      options: [pair('B is twice as fast.', 'B 是 A 的两倍。'), pair('They match.', '两者相同。'), pair('A is twice as fast.', 'A 是 B 的两倍。')], answer: 1,
      explain: pair('Both flow areas are 4 m², so equal discharge gives equal average speed.', '两者的过水面积都是 4 平方米。流量相同，平均流速也相同。')
    },
    {
      q: pair('A grain lifts off the original bed, moves through the water, and stops in the basin. Which sequence fits?', '一个沙粒离开原有床面，随水前进，最后停在池底。哪组过程符合这个顺序？'),
      options: [pair('Deposition → scour → transport', '沉积 → 冲刷 → 搬运'), pair('Transport → deposition → scour', '搬运 → 沉积 → 冲刷'), pair('Scour → transport → deposition', '冲刷 → 搬运 → 沉积')], answer: 2,
      explain: pair('Flow removes the grain at the gap. It carries the grain downstream until the grain settles.', '水流先从窄口一带的床面带走沙粒，再把它搬运到下游。沙粒最终在池底沉积。')
    },
    {
      q: pair('All 32 sediment units are counted. Nine are on the local bed and 15 are on the basin bed. None are moving. How many left?', '共有 32 份泥沙。试验段床面有 9 份，沉沙池底有 15 份，水中没有剩余。流出了几份？'),
      options: [pair('8 units', '8 份'), pair('15 units', '15 份'), pair('24 units', '24 份')], answer: 0,
      explain: pair('The beds account for 24 units. Subtract 24 from 32 to get 8 at the outlet.', '两处床面合计有 24 份。32 减去 24，得到流出的 8 份。')
    },
    {
      q: pair('Fine silt and sand enter the same slow basin. Which is more likely to travel farther in the water?', '粉沙和沙粒进入同一个水流缓慢的沉沙池。哪种颗粒更可能随水走得更远？'),
      options: [pair('Sand, because it generally settles more slowly.', '沙粒，因为它通常沉得更慢。'), pair('Silt, because it generally settles more slowly.', '粉沙，因为它通常沉得更慢。'), pair('Both must settle at the same spot.', '两者一定在同一处沉积。')], answer: 1,
      explain: pair('Finer grains generally fall more slowly in water. That gives the flow more time to carry them.', '较细的颗粒通常在水中下沉得更慢，水流就有更多时间搬运它们。')
    },
    {
      q: pair('A river reach grows wider and deeper. Which two values let you calculate its average speed?', '一段河道变宽又变深。用哪两个量能算出平均流速？'),
      options: [pair('Flow area and discharge', '过水断面面积与流量'), pair('Bed color and width', '床面颜色与河宽'), pair('Grain shape and the river’s length', '颗粒形状与河流长度')], answer: 0,
      explain: pair('Divide discharge by flow area. Both width and depth can change the flow area.', '平均流速等于流量除以过水断面面积。河宽和水深都能影响断面面积。')
    },
    {
      q: pair('Why might a faster flow scour less at one site than expected?', '某处水流较快，冲刷却比预想的弱。哪种情况可能解释这一现象？'),
      options: [pair('Fast water makes sediment disappear.', '水流快会让泥沙消失。'), pair('Water always deposits grains at the fastest spot.', '水总在流速最快处沉积泥沙。'), pair('Coarse grains cover and protect finer bed material.', '较大的颗粒覆盖并保护下方较细的床沙。')], answer: 2,
      explain: pair('A coarse surface can shield the finer bed beneath it. Speed alone does not determine scour.', '床面粗颗粒可以保护下层细颗粒。冲刷强弱还受河床条件影响。')
    }
  ];

  const bothLanguages = ({en, zh}) => [[en, 'en'], [zh, 'zh']];
  const rangeValues = (input) => Array.from(
    {length: (input.max - input.min) / input.step + 1}, (_, index) => Number(input.min) + index * input.step
  );
  const widths = rangeValues(gate);
  const depths = rangeValues(depthInput);
  const unitCounts = Array.from({length: incomingUnits + bedUnits + 1}, (_, count) => pair(String(count), String(count)));
  const authored = [...document.querySelectorAll('.yr-hero [data-zh], .yr-section [data-zh]')]
    .map(element => pair(element.textContent.trim(), element.dataset.zh));
  const title = document.querySelector('.yr-hero h1');
  authored.push(pair(title.textContent.trim(), title.dataset.zhHtml.replace(/<\/?em>/g, '')));
  const textbook = pair('PEP Grade 8 Geography · Concentrating flow to move sediment', '人教版地理八年级上册 · 探究“束水攻沙”原理');

  const quizHost = byId('riverQuiz');
  Lab.ready(() => {
    Lab.quiz(quizHost, quiz, {count: quiz.length});
    const question = quizHost.querySelector('.qtext');
    const next = quizHost.querySelector('.qnext');
    question.tabIndex = -1;
    const feedback = quizHost.querySelector('.feedback');
    const explanation = quizHost.querySelector('.explain');
    feedback.tabIndex = -1;
    feedback.classList.add('pline');
    explanation.id = 'yr-quiz-explain';
    feedback.setAttribute('aria-describedby', explanation.id);
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) {
        feedback.focus();
      } else if (event.target === next) {
        question.focus();
      }
    });

    const footerStandard = document.querySelector('.lab-footer > p');
    if (footerStandard) {
      footerStandard.textContent = textbook.en;
      footerStandard.dataset.zh = textbook.zh;
    }
    const chrome = [...document.querySelectorAll('.lab-nav [data-zh], .lab-footer [data-zh]')]
      .map(element => pair(element.textContent.trim(), element.dataset.zh));
    const quizFeedback = answer => pair(Lab.UI.wrong.en + answer.en, Lab.UI.wrong.zh + answer.zh);
    const quizStates = Array.from({length: quiz.length + 1}, (_, index) => pair(
      Lab.UI.done.en.replace('{s}', index).replace('{t}', quiz.length),
      Lab.UI.done.zh.replace('{s}', index).replace('{t}', quiz.length)
    ));
    quiz.forEach((_, index) => quizStates.push(pair(
      Lab.UI.q.en.replace('{n}', index + 1).replace('{t}', quiz.length),
      Lab.UI.q.zh.replace('{n}', index + 1).replace('{t}', quiz.length)
    )));

    Lab.readAll(() => [
      ...authored, ...chrome, playCopy, pauseCopy, photoAlt, spotLabel, ...phaseCopy, ...depthCopy, ...Object.values(spotCopy),
      pair('Full screen', '全屏'), pair('Exit full screen', '退出全屏'),
      ...unitCounts, ...Array.from({length: 101}, (_, percent) => pair(`${percent}%`, `${percent}%`)),
      ...depths.flatMap(depth => [meters(depth), dimensions(depth), depthEquation(depth), speed(discharge / (2 * depth))]),
      ...widths.flatMap(width => [meters(width), speed(discharge / width)]),
      ...widths.flatMap(width => [false, true].map(isFine => {
        const run = makeRun(width, isFine);
        return finalSummary(finalBins.map(({key}) => finalGrains(run, key).length));
      })),
      ...quizStates, Lab.UI.right, Lab.UI.nextQ, Lab.UI.again
    ].flatMap(bothLanguages));
    if (Lab.collectAll) {
      Lab.registerPool(quiz.flatMap(item => [item.q, ...item.options, item.explain, quizFeedback(item.options[item.answer])]).flatMap(bothLanguages));
    }
  });

  Lab.onLang(() => {
    setText(motion, playing ? pauseCopy : playCopy);
    updateWidthReadouts();
    updateSnapshot();
    updateDepth();
    updatePhase();
    showSpot(deltaImage.dataset.spot);
    deltaImage.querySelector('img').alt = Lab.L(photoAlt);
    mapSpots.setAttribute('aria-label', Lab.L(spotLabel));
  });
  schedule();
})();
