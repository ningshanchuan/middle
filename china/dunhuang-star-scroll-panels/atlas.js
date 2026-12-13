(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const B = (en, zh) => ({en, zh});
  const T = Lab.L;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const radians = degrees => degrees * Math.PI / 180;
  const word = {
    play: B('Play preview', '播放预览'),
    pause: B('Pause', '暂停'),
    strip: B('Selected strip', '选中的天区'),
    cap: B('Polar region', '北天极附近'),
    equator: B('Celestial equator', '天赤道'),
    ring: B('Declination rings', '赤纬线'),
    scan: B('Manuscript scan', '纸本扫描图'),
    model: B('Simplified diagram', '星官示意图'),
    stripDetail: B('The model shows equal 30° strips. The widths on the scroll vary.', '模型的长条天区都宽 30°。原卷各幅宽度不同。'),
    orionDetail: B('Panel 5 contains the three stars of Orion’s Belt.', '第五幅可以找到参宿中央的三颗星。'),
    polarDetail: B('The cross marks the north celestial pole in the model.', '模型中的十字标出北天极。'),
    orion: B('The belt’s three stars form a short row between the long lines.', '两侧长线之间，有参宿中央的三颗星。'),
    dipper: B('Find the long handle and the bowl near the bottom of the polar chart.', '在圆图下部找一条长柄和一个斗形。'),
    diagram: B('The diagram keeps the same pattern and simplifies the spacing.', '示意图保留了星点的排列，简化了间距。'),
    missing: B('The scan is unavailable. The diagram is open.', '扫描图未能显示，已切换到示意图。'),
    matched: B('Every ring has a star.', '每个圆环都套住了星点。'),
    hidden: B('The tracing is hidden.', '描图纸已隐藏。')
  };

  // Pixel boundaries in the 3298 px Commons composite, in manuscript reading order.
  // The windows include the adjacent columns of text. They are guides to the scan.
  const crops = [
    [2990, 3211], [2760, 2990], [2581, 2760], [2374, 2581],
    [2134, 2374], [1903, 2134], [1702, 1903], [1492, 1702],
    [1264, 1492], [1051, 1264], [824, 1051], [636, 824], [345, 636]
  ];
  const startPanel = 4;
  const previewPanels = [startPanel, 5, 6, 13];
  const range = $('atlas-position');
  const theatre = document.querySelector('.atlas-theatre');
  let panel = startPanel;
  let lastStrip = startPanel;
  let playing = !motion.matches && !Lab.collectAll;
  let previewIndex = 0;
  let previewTimer = 0;
  let inView = false;
  let globeFrame = 0;
  let skyView;
  let scrub = null;

  // Approximate modern directions of a few recognizable stars, in degrees.
  // Only the two teaching examples are plotted. The outside speckles are decoration.
  const orionSky = [[89, 7], [81, 6], [83, 0], [84, -1], [85, -2], [79, -8], [87, -10]];
  const dipperSky = [[207, 49], [201, 55], [194, 56], [184, 57], [166, 62], [165, 56], [178, 54]];
  const orionLines = [[0, 4], [1, 2], [2, 3], [3, 4], [4, 6], [2, 5]];
  const dipperLines = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]];

  const svg = (name, attrs) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    return el;
  };
  const pointsBetween = (from, to, count, point) =>
    Array.from({length: count + 1}, (_, i) => point(from + (to - from) * i / count));
  function direction([lon, lat]) {
    const a = radians(lon), l = radians(lat);
    const cosLat = Math.cos(l);
    return [cosLat * Math.sin(a), Math.sin(l), cosLat * Math.cos(a)];
  }
  const latitudes = [-60, -30, 0, 30, 50, 70].map(lat => ({
    element: svg('path', {class: lat === 0 ? 'sky-equator' : 'sky-parallel'}),
    points: pointsBetween(0, 360, 72, lon => direction([lon, lat]))
  }));
  const meridians = Array.from({length: 12}, (_, i) => ({
    element: svg('path', {}),
    points: pointsBetween(-90, 90, 36, lat => direction([i * 30, lat]))
  }));
  const grids = [...latitudes, ...meridians];
  $('sky-grids').append(...grids.map(grid => grid.element));
  const starLines = svg('path', {});
  const globeAnchors = [...orionSky, ...dipperSky].map(() => {
    const dot = svg('g', {});
    dot.append(svg('circle', {r: 9, fill: 'url(#star-shade)'}), svg('circle', {r: 2.5, fill: '#fff1ce'}));
    return dot;
  });
  $('sky-stars').append(starLines, ...globeAnchors);

  function viewProjection(facing, tilt) {
    // Keep east to the left, as on the manuscript.
    const a = radians(facing), t = radians(tilt);
    const cosA = Math.cos(a), sinA = Math.sin(a), cosT = Math.cos(t), sinT = Math.sin(t);
    return ([east, north, forward]) => {
      const x = sinA * forward - cosA * east;
      const depth = sinA * east + cosA * forward;
      const y = cosT * north - sinT * depth;
      return [160 + 96 * x, 112 - 96 * y, sinT * north + cosT * depth];
    };
  }

  function plotPath(points, projectPoint) {
    let down = false;
    return points.map(point => {
      const [x, y, z] = projectPoint(point);
      if (z < -.00001) {
        down = false;
        return '';
      }
      const command = down ? 'L' : 'M';
      down = true;
      return command + x.toFixed(1) + ',' + y.toFixed(1);
    }).join('');
  }

  function drawGlobe(facing, polar) {
    const tilt = polar ? 90 : 19;
    const proj = viewProjection(facing, tilt);
    for (const grid of grids) grid.element.setAttribute('d', plotPath(grid.points, proj));
    const center = facing;
    const zone = polar
      ? pointsBetween(0, 360, 90, lon => [lon, 50])
      : [
        ...pointsBetween(-50, 50, 20, lat => [center - 15, lat]),
        ...pointsBetween(center - 15, center + 15, 10, lon => [lon, 50]),
        ...pointsBetween(50, -50, 20, lat => [center + 15, lat]),
        ...pointsBetween(center + 15, center - 15, 10, lon => [lon, -50])
      ];
    $('sky-zone').setAttribute('d', plotPath(zone, point => proj(direction(point))) + 'Z');

    const anchors = polar ? dipperSky : orionSky;
    const offset = polar ? orionSky.length : 0;
    const dots = anchors.map(point => proj(direction(point)));
    globeAnchors.forEach((dot, i) => {
      const position = dots[i - offset];
      const shown = position && position[2] >= 0;
      dot.toggleAttribute('hidden', !shown);
      if (shown) dot.setAttribute('transform', 'translate(' + position[0] + ' ' + position[1] + ')');
    });
    const links = (polar ? dipperLines : orionLines).filter(([a, b]) => dots[a][2] >= 0 && dots[b][2] >= 0);
    starLines.setAttribute('d', links.map(([a, b]) =>
      'M' + dots[a].slice(0, 2).join(',') + 'L' + dots[b].slice(0, 2).join(',')).join(''));
    skyView = {facing, polar};
  }

  function setGlobe(animate) {
    cancelAnimationFrame(globeFrame);
    const polar = panel === 13;
    const target = polar ? 196 : 84 + (panel - 5) * 30;
    if (!animate) {
      drawGlobe(target, polar);
      return;
    }
    const from = skyView.facing;
    const delta = (((target - from) % 360 + 540) % 360) - 180;
    const start = performance.now();
    const step = now => {
      const t = clamp((now - start) / 560, 0, 1);
      const progress = 1 - (1 - t) ** 3;
      drawGlobe(from + delta * progress, polar);
      if (t < 1) globeFrame = requestAnimationFrame(step);
    };
    globeFrame = requestAnimationFrame(step);
  }

  function updatePanelText() {
    const polar = panel === 13;
    const reading = Lab.lang === 'zh'
      ? (polar ? '第 13 幅 / 共 13 幅 · 赤纬约 +50° 至 +90°' : '第 ' + panel + ' 幅 / 共 13 幅 · 模拟天区宽 30°')
      : (polar ? 'Panel 13 of 13 · Declination about +50° to +90°' : 'Panel ' + panel + ' of 13 · 30° model strip');
    $('atlas-index').textContent = panel + ' / 13';
    $('atlas-readout').textContent = reading;
    range.setAttribute('aria-valuetext', reading);
    $('atlas-description').textContent = T(polar ? word.polarDetail : panel === 5 ? word.orionDetail : word.stripDetail);
    $('zone-key').textContent = T(polar ? word.cap : word.strip);
    $('line-key').textContent = T(polar ? word.ring : word.equator);
    $('atlas-play').textContent = T(playing ? word.pause : word.play);
  }

  function showPanel(next, animate = true) {
    const turn = animate && next !== panel && next !== 13 && !!skyView && !skyView.polar
      && !motion.matches && !Lab.collectAll;
    theatre.toggleAttribute('data-snap', !turn);
    panel = clamp(next, 1, 13);
    if (panel !== 13) lastStrip = panel;
    const [left, right] = crops[panel - 1];
    theatre.style.setProperty('--scan-left', left / 3298 * 100 + '%');
    theatre.style.setProperty('--scan-width', (right - left) / 3298 * 100 + '%');
    theatre.style.setProperty('--scan-center', -(left + right) / 2 / 3298 * 100 + '%');
    updateGuideWidth();
    range.value = panel;
    $('sky-globe').toggleAttribute('data-polar', panel === 13);
    $('sky-pole').toggleAttribute('hidden', panel !== 13);
    $('earlier').setAttribute('aria-disabled', String(panel === 1));
    $('later').setAttribute('aria-disabled', String(panel === 13));
    $('polar-switch').setAttribute('aria-pressed', String(panel === 13));
    updatePanelText();
    setGlobe(turn);
  }

  function updateGuideWidth() {
    const [left, right] = crops[panel - 1];
    theatre.style.setProperty('--guide-width', (right - left) * $('paper-move').parentElement.clientHeight / 440 + 'px');
  }

  function schedulePreview() {
    clearTimeout(previewTimer);
    if (!playing || !inView || document.hidden) return;
    previewTimer = setTimeout(() => {
      if (previewIndex < previewPanels.length - 1) {
        showPanel(previewPanels[++previewIndex]);
        schedulePreview();
      } else {
        playing = false;
        updatePanelText();
      }
    }, previewIndex === 0 ? 1350 : 1750);
  }

  function stopPreview() {
    playing = false;
    clearTimeout(previewTimer);
  }

  function selectPanel(next, animate = true) {
    stopPreview();
    showPanel(next, animate);
  }

  function replay() {
    playing = true;
    previewIndex = 0;
    showPanel(startPanel, false);
    schedulePreview();
  }

  range.addEventListener('focus', () => {
    if (playing) selectPanel(panel, false);
  });
  range.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    scrub = {pointer: event.pointerId, panel, lastStrip};
    if (playing) selectPanel(panel, false);
  });
  function cancelScrub(waitForRelease = false) {
    if (!scrub) return;
    lastStrip = scrub.lastStrip;
    selectPanel(scrub.panel, false);
    if (waitForRelease) scrub.cancelled = true;
    else scrub = null;
  }
  window.addEventListener('pointerup', event => {
    if (scrub?.pointer === event.pointerId) scrub = null;
  });
  window.addEventListener('pointercancel', event => {
    if (scrub?.pointer === event.pointerId) cancelScrub();
  });
  range.addEventListener('input', () => {
    if (scrub?.cancelled) range.value = panel;
    else selectPanel(range.valueAsNumber, false);
  });
  $('earlier').addEventListener('click', () => { if (panel > 1) selectPanel(panel - 1); });
  $('later').addEventListener('click', () => { if (panel < 13) selectPanel(panel + 1); });
  $('polar-switch').addEventListener('click', () => selectPanel(panel === 13 ? lastStrip : 13));
  $('atlas-reset').addEventListener('click', () => {
    stopPreview();
    showPanel(startPanel, false);
  });
  $('atlas-replay').addEventListener('click', replay);
  $('atlas-play').addEventListener('click', () => {
    if (playing) {
      stopPreview();
      showPanel(panel, false);
    } else if (previewPanels[previewIndex] !== panel || panel === 13) {
      replay();
    } else {
      playing = true;
      updatePanelText();
      schedulePreview();
    }
  });
  new ResizeObserver(updateGuideWidth).observe($('paper-move').parentElement);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting && entry.intersectionRatio >= .12;
    if (!inView && playing) showPanel(panel, false);
    schedulePreview();
  }, {threshold: .12}).observe(theatre);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelScrub();
      cancelDrag();
      if (playing) showPanel(panel, false);
    }
    schedulePreview();
  });
  motion.addEventListener('change', () => {
    if (motion.matches) {
      stopPreview();
      showPanel(panel, false);
    }
  });
  const paper = $('paper-move');
  const missingPaper = () => {
    paper.parentElement.querySelector('.scan-fallback').hidden = false;
    paper.hidden = true;
    $('overview-scan').parentElement.hidden = true;
    document.querySelector('.atlas-scale').hidden = true;
  };
  paper.addEventListener('error', missingPaper);
  if (paper.complete && !paper.naturalWidth) missingPaper();

  // The tracing uses seven main Dipper stars and the three middle stars of Shen.
  // These pixel positions are hand-read from the two credited local scans.
  const coordinate = (points, left, top, scale) => points.map(([x, y]) => [(x - left) * scale, (y - top) * scale]);
  const traceData = {
    orion: {
      anchors: coordinate([[166, 267], [177, 263], [189, 259]], 66, 187, 3),
      links: [[0, 1], [1, 2]],
      shift: [-95, -77],
      variation: [[-3, 3], [1, -2], [5, -3]],
      context: [[68, 45], [208, 52], [229, 226], [105, 234]],
      contextLinks: [[0, 4], [1, 6], [2, 6], [3, 4]],
      source: 'Dunhuang_Star_Atlas_-_Orion.jpg',
      hint: word.orion
    },
    polar: {
      anchors: coordinate([[778, 1433], [906, 1413], [1047, 1416], [1157, 1413], [1379, 1370], [1378, 1464], [1238, 1499]], 440, 1070, .4),
      links: dipperLines.filter(([a, b]) => a !== 3 || b !== 4),
      shift: [88, 15],
      variation: [[-5, -1], [0, -4], [2, 0], [1, 1], [4, 5], [-2, 4], [-5, 1]],
      context: [[238, 107], [256, 122], [278, 110], [292, 87], [171, 76], [195, 86], [218, 75]],
      contextLinks: [[0, 1], [1, 2], [2, 3], [4, 5], [5, 6]],
      source: 'Dunhuang_star_map.jpg',
      hint: word.dipper
    }
  };
  const movements = {left: [-10, 0], up: [0, -10], down: [0, 10], right: [10, 0]};
  const traceSurface = $('trace-surface');
  const grip = $('trace-grip');
  const overlay = $('trace-overlay');
  const chart = $('trace-chart');
  const traceCount = $('trace-count');
  const traceStatus = $('trace-status');
  const brokenScans = new Set();
  const radius = 14;
  const startOffset = {x: 43, y: -36};
  let tracePosition = {...startOffset};
  let drag = null;
  let group = 'orion';
  let layer = 'scan';
  let tracing = true;
  let allMatched = false;
  let sheet;

  const connections = (points, links) => links.map(([a, b]) =>
    'M' + points[a].join(',') + 'L' + points[b].join(',')).join('');
  function targets() {
    const {anchors, shift, variation} = traceData[group];
    return layer === 'scan' ? anchors : anchors.map(([x, y], i) =>
      [x + shift[0] + variation[i][0], y + shift[1] + variation[i][1]]);
  }

  function renderTraceText() {
    $('trace-layer-label').textContent = T(layer === 'scan' ? word.scan : word.model);
    $('trace-note').textContent = T(layer === 'scan' ? traceData[group].hint : brokenScans.has(group) ? word.missing : word.diagram);
  }

  function updateTraceStatus() {
    const message = !tracing ? T(word.hidden) : allMatched ? T(word.matched) : '';
    if (traceStatus.textContent !== message) traceStatus.textContent = message;
  }

  function renderTrace(position = tracePosition) {
    overlay.setAttribute('transform', 'translate(' + position.x + ' ' + position.y + ')');
    grip.style.left = (sheet.x + sheet.width / 2 + position.x) / 520 * 100 + '%';
    grip.style.top = (sheet.y + sheet.height / 2 + position.y) / 300 * 100 + '%';
    const {anchors} = traceData[group];
    const aims = targets();
    let matched = 0;
    [...overlay.querySelectorAll('circle')].forEach((ring, i) => {
      const [x, y] = anchors[i];
      const hit = Math.hypot(x + position.x - aims[i][0], y + position.y - aims[i][1]) <= radius;
      ring.classList.toggle('trace-hit', hit);
      if (hit) matched++;
    });
    const readout = matched + ' / ' + aims.length;
    if (traceCount.textContent !== readout) traceCount.textContent = readout;
    $('trace-tally').hidden = !tracing;
    if (!drag) {
      allMatched = matched === aims.length;
      updateTraceStatus();
      const spoken = tracing && !allMatched ? Lab.fmt({
        en: '{matched} of {total} stars inside rings.',
        zh: '{total} 个星点中有 {matched} 个落入圆环。'
      }, {matched, total: aims.length}) : '';
      if ($('trace-announce').textContent !== spoken) $('trace-announce').textContent = spoken;
    }
  }

  function redrawTrace() {
    const {anchors, context, contextLinks, links, source} = traceData[group];
    $('trace-orion').toggleAttribute('hidden', group !== 'orion' || layer !== 'scan');
    $('trace-polar').toggleAttribute('hidden', group !== 'polar' || layer !== 'scan');
    chart.toggleAttribute('hidden', layer !== 'model');
    overlay.toggleAttribute('hidden', !tracing);
    grip.hidden = !tracing;
    $('trace-credit').href = 'https://commons.wikimedia.org/wiki/File:' + source;
    $$('[data-layer]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.layer === layer));
      button.disabled = button.dataset.layer === 'scan' && brokenScans.has(group);
    });
    $$('[data-group]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.group === group)));
    $('trace-show').setAttribute('aria-pressed', String(tracing));
    $$('[data-shift]').forEach(button => { button.disabled = !tracing; });
    const aims = layer === 'model' ? targets() : anchors;
    const all = [...context, ...aims];
    chart.replaceChildren(
      svg('path', {d: connections(all, contextLinks)}),
      svg('path', {d: connections(aims, links)}),
      ...all.map(([cx, cy], i) => svg('circle', {cx, cy, r: i < context.length ? 3 : 4, class: i < context.length ? 'trace-backdrop' : ''}))
    );
    const xs = anchors.map(([x]) => x), ys = anchors.map(([, y]) => y);
    const pad = radius + 5;
    sheet = {x: Math.min(...xs) - pad, y: Math.min(...ys) - pad, width: Math.max(...xs) - Math.min(...xs) + 2 * pad,
      height: Math.max(...ys) - Math.min(...ys) + 2 * pad};
    grip.style.width = sheet.width / 520 * 100 + '%';
    grip.style.height = sheet.height / 300 * 100 + '%';
    overlay.replaceChildren(
      svg('rect', {...sheet, rx: 9}),
      svg('path', {d: connections(anchors, links)}),
      ...anchors.map(([cx, cy]) => svg('circle', {cx, cy, r: radius}))
    );
    renderTrace();
    renderTraceText();
  }

  function limit(x, y) {
    const {anchors} = traceData[group];
    const xs = anchors.map(([x]) => x), ys = anchors.map(([, y]) => y);
    return {
      x: clamp(x, 20 - Math.min(...xs), 500 - Math.max(...xs)),
      y: clamp(y, 20 - Math.min(...ys), 280 - Math.max(...ys))
    };
  }

  function resetTrace() {
    cancelDrag();
    tracePosition = limit(startOffset.x, startOffset.y);
    tracing = true;
    redrawTrace();
  }

  function handleMissingScan(which) {
    if (brokenScans.has(which)) return;
    brokenScans.add(which);
    if (group === which && layer === 'scan') {
      cancelDrag();
      layer = 'model';
      redrawTrace();
    }
  }
  for (const which of ['orion', 'polar']) {
    $('trace-' + which).addEventListener('error', () => handleMissingScan(which));
    const image = new Image();
    image.onerror = () => handleMissingScan(which);
    image.src = $('trace-' + which).getAttribute('href');
  }

  $$('[data-group]').forEach(button => button.addEventListener('click', () => {
    if (group === button.dataset.group) return;
    cancelDrag();
    group = button.dataset.group;
    if (brokenScans.has(group)) layer = 'model';
    resetTrace();
  }));
  $$('[data-layer]').forEach(button => button.addEventListener('click', () => {
    if (layer === button.dataset.layer) return;
    cancelDrag();
    layer = button.dataset.layer;
    redrawTrace();
  }));
  $$('[data-shift]').forEach(button => button.addEventListener('click', () => {
    cancelDrag();
    const [dx, dy] = movements[button.dataset.shift];
    tracePosition = limit(tracePosition.x + dx, tracePosition.y + dy);
    renderTrace();
  }));
  $('trace-show').addEventListener('click', () => {
    cancelDrag();
    tracing = !tracing;
    redrawTrace();
  });
  $('trace-reset').addEventListener('click', resetTrace);

  function tracePoint(event) {
    const bounds = traceSurface.getBoundingClientRect();
    return [(event.clientX - bounds.left) * 520 / bounds.width, (event.clientY - bounds.top) * 300 / bounds.height];
  }
  function movedTrace(event) {
    const [x, y] = tracePoint(event);
    return limit(tracePosition.x + x - drag.x, tracePosition.y + y - drag.y);
  }
  function cancelDrag() {
    if (!drag) return;
    const {pointer} = drag;
    drag = null;
    grip.removeAttribute('data-dragging');
    if (grip.hasPointerCapture(pointer)) grip.releasePointerCapture(pointer);
    renderTrace();
  }
  grip.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || !tracing || drag) return;
    const [x, y] = tracePoint(event);
    drag = {pointer: event.pointerId, x, y};
    traceStatus.textContent = '';
    grip.setAttribute('data-dragging', '');
    grip.setPointerCapture(event.pointerId);
  });
  grip.addEventListener('pointermove', event => {
    if (drag?.pointer !== event.pointerId) return;
    renderTrace(movedTrace(event));
  });
  grip.addEventListener('pointerup', event => {
    if (drag?.pointer !== event.pointerId) return;
    tracePosition = movedTrace(event);
    cancelDrag();
  });
  for (const eventName of ['pointercancel', 'lostpointercapture']) {
    grip.addEventListener(eventName, event => {
      if (drag?.pointer === event.pointerId) cancelDrag();
    });
  }
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      cancelDrag();
      cancelScrub(true);
    }
  });
  window.addEventListener('blur', () => {
    cancelDrag();
    cancelScrub();
  });

  const quiz = [
    {
      q: B('Which chart follows panel 12 on the scroll?', '卷上第十二幅后面接着哪一幅？'),
      options: [B('The round polar chart', '北天极圆图'), B('The first strip', '第一幅长条星图'), B('The fifth strip', '第五幅长条星图')],
      answer: 0,
      explain: B('The twelve strips run from right to left. The polar chart comes after them.', '十二幅长条星图从右往左排列，最后接着北天极圆图。')
    },
    {
      q: B('What does the lit region show when you select panel 6?', '选中第六幅时，模型里的亮区表示什么？'),
      options: [B('The stars visible on June 6', '六月六日能看到的星'), B('The model’s region for panel 6', '模型中与第六幅对应的天区'), B('The inked area of the paper', '纸上涂墨的面积')],
      answer: 1,
      explain: B('Each strip represents a region along the sky’s equator. The model lights the selected region.', '每幅长条星图画的是天赤道附近的一段天区。模型点亮了选中的那一段。')
    },
    {
      q: B('Which clue helps identify Orion’s Belt in two views?', '哪条线索有助于在两张图中认出参宿三星？'),
      options: [B('The color of the background', '底图的颜色'), B('The size of the marks', '星点的大小'), B('A row of three stars between longer lines', '两侧长线之间的一列三颗星')],
      answer: 2,
      explain: B('The short row and the stars around it help identify the pattern.', '三颗星怎样排列、它们在邻近星点中的位置，都可以用来辨认。')
    },
    {
      q: B('What is at the center of the model’s polar view?', '模型的北天极视图以哪里为中心？'),
      options: [B('The north celestial pole', '北天极'), B('The center of Earth', '地球中心'), B('The bowl of the Big Dipper', '北斗的斗口')],
      answer: 0,
      explain: B('Earth’s axis points toward the celestial pole. The round view groups nearby stars around that direction.', '地轴向北指向北天极。圆形视图以这个方向为中心，画出附近的星。')
    },
    {
      q: B('What can the find site tell us about this copy?', '发现地点能告诉我们这份写本的什么信息？'),
      options: [B('The exact year it was copied', '抄写的确切年份'), B('Where it was kept', '它曾保存在哪里'), B('Who drew the charts', '画星图的人是谁')],
      answer: 1,
      explain: B('The manuscript was kept in a cave at Dunhuang. Researchers use other clues to estimate its date.', '写本曾保存在敦煌的藏经洞里。研究者还要借助其他线索来推断年代。')
    },
    {
      q: B('Why can the stars look differently spaced in the diagram?', '同一组星在示意图上的间距为什么会不同？'),
      options: [B('The stars moved when you switched views.', '切换视图时星星移动了。'), B('The diagram shows how far apart the stars are in space.', '示意图画出了星星在空间中的实际距离。'), B('The diagram simplifies positions to show the pattern.', '示意图简化了星点的位置，便于看清排列。')],
      answer: 2,
      explain: B('Look for the same pattern. A simplified view can change the spacing between marks.', '辨认时，可以先找相同的排列。示意图上的星点间距经过了简化。')
    },
    {
      q: B('How wide is one of the twelve equal strips in the model?', '模型把一圈均分成十二段，每段宽多少？'),
      options: [B('12°', '12°'), B('30°', '30°'), B('360°', '360°')],
      answer: 1,
      explain: B('A full turn is 360°. Dividing it into twelve equal parts gives 30° each.', '一整圈是 360°。均分成十二段，每段是 30°。')
    }
  ];
  const quizElement = $('atlas-quiz');
  Lab.quiz(quizElement, quiz, {count: quiz.length, pool: quiz});
  quizElement.querySelector('.qtext').id = 'atlas-quiz-question';
  const quizOptions = quizElement.querySelector('.opts');
  quizOptions.setAttribute('role', 'group');
  quizOptions.setAttribute('aria-labelledby', 'atlas-quiz-question');
  quizElement.querySelector('.feedback').setAttribute('role', 'status');
  quizElement.querySelector('.explain').id = 'atlas-quiz-explanation';
  quizElement.querySelector('.qnext').setAttribute('aria-describedby', 'atlas-quiz-explanation');
  quizElement.addEventListener('click', event => {
    if (event.detail !== 0) return;
    if (event.target.matches('.opt')) quizElement.querySelector('.qnext').focus();
    if (event.target.matches('.qnext')) quizElement.querySelector('.opt, .qnext').focus();
  });

  const clipRows = texts => texts.flatMap(text => {
    const parts = Lab.paragraphClips ? Lab.paragraphClips(text, Lab.lang) : [text];
    return parts.map(part => [part, Lab.lang]);
  });
  Lab.readAll(() => {
    const controls = $$('main :is(button,label,summary) [data-zh], main :is(button,label,summary)[data-zh], .scan-fallback, .atlas-standards [data-zh], .atlas-research p')
      .map(el => Lab.lang === 'zh' ? el.dataset.zh : (el.dataset.en || el.textContent.trim()));
    const ui = [Lab.UI.right, Lab.UI.nextQ, Lab.UI.again].map(T);
    return clipRows([...Object.values(word).map(T), ...controls, ...ui]);
  });
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(() => clipRows(quiz.flatMap(item =>
      [T(item.q), ...item.options.map(T), T(item.explain), T(Lab.UI.wrong) + T(item.options[item.answer])])));
  }
  Lab.onLang(() => {
    document.querySelector('.lab-nav .home')?.setAttribute('aria-label', T(Lab.UI.home));
    document.querySelector('.lab-nav .crumb a')?.setAttribute('aria-label', T(Lab.subject));
    cancelDrag();
    cancelScrub();
    updatePanelText();
    renderTrace();
    renderTraceText();
  });
  Lab.ready(() => {
    // The matching bilingual standards are already shown above the shared footer.
    document.querySelector('.lab-footer > p')?.remove();
  });

  showPanel(startPanel, false);
  resetTrace();
})();
