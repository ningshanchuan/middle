(() => {
  'use strict';

  const { $, L } = Lab;
  const canvas = $('#wx-map');
  const ctx = canvas.getContext('2d');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const columns = [0, .14, .28, .42, .55, .76, 1];
  const rows = [0, .23, .48, .74, 1];
  const readings = [
    [9, 11, 13, 18, 25, 27, 28],
    [10, 12, 14, 17, 26, 30, 29],
    [11, 12, 13, 16, 24, 34, 30],
    [12, 13, 15, 22, 27, 32, 29],
    [13, 15, 19, 25, 28, 29, 28]
  ];
  const stations = rows.map((y, row) => columns.map((x, col) => ({ x, y, value: readings[row][col] })));
  const triangles = [];
  for (let row = 0; row < rows.length - 1; row++) {
    for (let col = 0; col < columns.length - 1; col++) {
      const nw = stations[row][col], ne = stations[row][col + 1];
      const sw = stations[row + 1][col], se = stations[row + 1][col + 1];
      triangles.push([nw, ne, se], [nw, se, sw]);
    }
  }

  const routeHelp = {
    along: { en: 'Follow the bright 20 °C line. The estimate holds steady along it.', zh: '沿着发亮的 20 °C 等温线走，估计气温始终相同。' },
    across: { en: 'Follow the dashed route. The estimate changes fastest where contours bunch up.', zh: '沿虚线路线横穿冷暖交界。等温线越密，气温变化越快。' },
    free: { en: 'Roam from cool water to warm land. The arrow points toward the steepest warming.', zh: '从凉爽的水面移向温暖的陆地。箭头指向升温最快的方向。' }
  };
  const mapLabel = { en: 'Interactive temperature map of a fictional region', zh: '虚拟区域气温交互地图' };
  const mapNorth = { en: '↑ N', zh: '↑ 北' };
  const scaleLabel = { en: '60 km', zh: '60 千米' };
  const routeLabel = { en: 'Probe routes', zh: '探针路线' };
  const stationCaption = { en: 'Air temperature (°C) · North to south, west to east', zh: '气温（°C） · 行从北到南，列从西到东' };
  const stationCols = 'ABCDEFG'.split('');
  const intervals = [2, 4, 8];
  const contourCache = new Map();
  const state = { x: .49, y: .36, route: 'free', interval: 4, progress: 35, stations: false };
  let width = 1, height = 1, dpr = 1;
  const top = 51;
  let left = 15, plotWidth = 1, plotHeight = 1;
  let request = 0, revealStart = null;

  const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
  const mix = (a, b, fraction) => a + (b - a) * fraction;
  const lower = (axis, value) => axis.findIndex((line, i) => i < axis.length - 1 && value <= axis[i + 1]);

  function sample(x, y) {
    const col = lower(columns, x), row = lower(rows, y);
    const u = (x - columns[col]) / (columns[col + 1] - columns[col]);
    const v = (y - rows[row]) / (rows[row + 1] - rows[row]);
    const nw = readings[row][col], ne = readings[row][col + 1];
    const sw = readings[row + 1][col], se = readings[row + 1][col + 1];
    const dx = v <= u ? ne - nw : se - sw;
    const dy = v <= u ? se - ne : sw - nw;
    return {
      value: nw + u * dx + v * dy,
      gx: dx / (columns[col + 1] - columns[col]) / 300,
      gy: dy / (rows[row + 1] - rows[row]) / 200
    };
  }

  function segmentsAt(value) {
    if (!contourCache.has(value)) {
      const segments = [];
      for (const triangle of triangles) {
        const points = [];
        for (let i = 0; i < 3; i++) {
          const a = triangle[i], b = triangle[(i + 1) % 3];
          if ((a.value < value) === (b.value < value)) continue;
          const fraction = (value - a.value) / (b.value - a.value);
          points.push({ x: mix(a.x, b.x, fraction), y: mix(a.y, b.y, fraction) });
        }
        if (points.length === 2) segments.push(points);
      }
      contourCache.set(value, segments);
    }
    return contourCache.get(value);
  }

  function crossing(value, y) {
    for (const [a, b] of segmentsAt(value)) {
      if (a.y === b.y || y < Math.min(a.y, b.y) || y > Math.max(a.y, b.y)) continue;
      return mix(a.x, b.x, (y - a.y) / (b.y - a.y));
    }
    return null;
  }

  function colorsFor(value) {
    const stops = [[11, 40, 75], [20, 85, 119], [33, 108, 109], [124, 73, 81], [154, 72, 51]];
    const level = clamp((value - 9) / 25) * (stops.length - 1);
    const low = Math.min(Math.floor(level), stops.length - 2);
    return stops[low].map((part, i) => mix(part, stops[low + 1][i], level - low));
  }

  const ink = document.createElement('canvas');
  ink.width = 180;
  ink.height = 120;
  const inkContext = ink.getContext('2d');
  const pixels = inkContext.createImageData(ink.width, ink.height);
  for (let y = 0; y < ink.height; y++) {
    for (let x = 0; x < ink.width; x++) {
      const offset = (y * ink.width + x) * 4;
      const light = Math.max(0, 1 - Math.hypot(x / ink.width - .51, y / ink.height - .46)) * 9;
      const rgb = colorsFor(sample(x / (ink.width - 1), y / (ink.height - 1)).value);
      rgb.forEach((part, i) => { pixels.data[offset + i] = part + light; });
      pixels.data[offset + 3] = 255;
    }
  }
  inkContext.putImageData(pixels, 0, 0);

  const X = x => left + x * plotWidth;
  const Y = y => top + y * plotHeight;
  const move = (x, y) => ctx.moveTo(X(x), Y(y));
  const line = (x, y) => ctx.lineTo(X(x), Y(y));

  function lineArt() {
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#dcf1ff28';
    ctx.beginPath();
    for (const y of [.12, .37, .62, .87]) { move(0, y); line(1, y); }
    for (const x of [.1, .3, .5, .7, .9]) { move(x, 0); line(x, 1); }
    ctx.stroke();

    // A fictional coast and estuary orient the station grid.
    ctx.beginPath();
    move(.1, 0);
    ctx.bezierCurveTo(X(.06), Y(.18), X(.22), Y(.18), X(.19), Y(.31));
    ctx.bezierCurveTo(X(.17), Y(.41), X(.32), Y(.43), X(.25), Y(.5));
    ctx.bezierCurveTo(X(.22), Y(.55), X(.29), Y(.57), X(.27), Y(.63));
    ctx.bezierCurveTo(X(.25), Y(.71), X(.42), Y(.75), X(.35), Y(.8));
    ctx.bezierCurveTo(X(.26), Y(.87), X(.33), Y(.96), X(.3), Y(1));
    line(0, 1);
    line(0, 0);
    ctx.closePath();
    ctx.fillStyle = '#082b5383';
    ctx.fill();
    ctx.strokeStyle = '#c6edff63';
    ctx.stroke();
  }

  function strokeContour(value, opacity, emphasis) {
    ctx.beginPath();
    for (const [a, b] of segmentsAt(value)) {
      move(a.x, a.y);
      line(b.x, b.y);
    }
    ctx.globalAlpha = opacity;
    ctx.lineCap = 'round';
    ctx.strokeStyle = emphasis ? '#aeffde' : value <= 20 ? '#d9f5ff' : '#ffe3c2';
    ctx.shadowColor = emphasis ? '#8fffd6' : '#bdedfc';
    ctx.shadowBlur = emphasis ? 12 : 4;
    ctx.lineWidth = emphasis ? 2.7 : 1.25;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  }

  function label(value, x, y, emphasis) {
    const text = String(value) + '°';
    ctx.font = '700 14px system-ui, sans-serif';
    const w = ctx.measureText(text).width + 8;
    ctx.fillStyle = '#13283a';
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - 10, w, 20, 5);
    ctx.fill();
    ctx.fillStyle = emphasis ? '#b4ffe0' : '#fff6ea';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + .5);
  }

  function drawStations(fade) {
    ctx.textBaseline = 'middle';
    ctx.font = '700 14px system-ui, sans-serif';
    const labels = state.stations ? 1 : fade;
    stations.flat().forEach(({ x, y, value }, index) => {
      ctx.beginPath();
      const radius = state.stations ? 3.3 : 2.5 + fade * Math.sin(index * 1.3) * .7;
      ctx.arc(X(x), Y(y), radius, 0, Math.PI * 2);
      ctx.fillStyle = state.stations ? '#fff' : '#e1f4eee0';
      ctx.fill();
      if (!labels) return;
      ctx.globalAlpha = labels;
      ctx.textAlign = x === 1 ? 'right' : 'left';
      const labelX = X(x) + (x === 1 ? -6 : 6);
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#13283a';
      ctx.strokeText(value, labelX, Y(y));
      ctx.fillText(value, labelX, Y(y));
      ctx.globalAlpha = 1;
    });
  }

  function drawProbe() {
    const x = X(state.x), y = Y(state.y);
    const { gx, gy } = sample(state.x, state.y);
    const dx = gx * plotWidth / 300, dy = gy * plotHeight / 200;
    const length = Math.hypot(dx, dy);
    if (length > 0) {
      const angle = Math.atan2(dy, dx);
      const xRoom = (dx > 0 ? width - x - 3 : x - 3) * length / Math.abs(dx);
      const yRoom = (dy > 0 ? height - y - 28 : y - 3) * length / Math.abs(dy);
      const arrowLength = Math.min(36, xRoom, yRoom);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.strokeStyle = '#fff0a8';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(13, 0);
      ctx.lineTo(Math.max(14, arrowLength), 0);
      ctx.moveTo(Math.max(9, arrowLength - 7), -6);
      ctx.lineTo(Math.max(14, arrowLength), 0);
      ctx.lineTo(Math.max(9, arrowLength - 7), 6);
      ctx.stroke();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(x, y, 9.5, 0, Math.PI * 2);
    ctx.fillStyle = '#143047cf';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 2, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
  }

  function paint(now) {
    request = 0;
    const t = revealStart === null ? 1 : clamp((now - revealStart - 320) / 1700);
    if (t === 1) revealStart = null;
    const ease = 1 - (1 - t) ** 2;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#102739';
    ctx.fillRect(0, 0, width, height);
    ctx.globalAlpha = .48 + ease * .52;
    ctx.drawImage(ink, left, top, plotWidth, plotHeight);
    ctx.globalAlpha = 1;
    lineArt();

    ctx.save();
    ctx.beginPath();
    ctx.rect(left - 2, top - 2, plotWidth + 4, plotHeight * ease + 4);
    ctx.clip();
    const levels = [];
    for (let value = 20 - Math.floor(11 / state.interval) * state.interval; value < 34; value += state.interval) {
      levels.push(value);
      strokeContour(value, state.stations ? .43 : .9, value === 20);
    }
    if (state.route === 'across') {
      ctx.beginPath();
      move(.04, .48);
      line(.96, .48);
      ctx.setLineDash([5, 6]);
      ctx.strokeStyle = '#fff4bc';
      ctx.lineWidth = 1.7;
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if (!state.stations) {
      const positions = [];
      for (const value of [20, ...levels.filter(item => item !== 20)]) {
        for (const y of [.17, .67, .34, .83, .53]) {
          const x = crossing(value, y);
          if (x === null || x < .045 || x > .95) continue;
          if (positions.some(point => Math.abs(X(x) - point.x) < 33 && Math.abs(Y(y) - point.y) < 25)) continue;
          if (Math.abs(X(x) - X(state.x)) < 27 && Math.abs(Y(y) - Y(state.y)) < 20) continue;
          positions.push({ x: X(x), y: Y(y) });
          label(value, X(x), Y(y), value === 20);
          break;
        }
      }
    }
    ctx.restore();
    drawStations(clamp(1 - t * 2.4));
    if (t > 0 && t < 1) {
      const waveX = crossing(20, ease);
      const glow = ctx.createRadialGradient(X(waveX), Y(ease), 0, X(waveX), Y(ease), 23);
      glow.addColorStop(0, '#d7ffef');
      glow.addColorStop(.19, '#85ffd9a8');
      glow.addColorStop(1, '#85ffd900');
      ctx.fillStyle = glow;
      ctx.fillRect(X(waveX) - 23, Y(ease) - 23, 46, 46);
    }
    drawProbe();

    ctx.strokeStyle = '#b6d8e6';
    ctx.fillStyle = '#e0f4fe';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(left, height - 10);
    ctx.lineTo(left, height - 15);
    ctx.lineTo(X(.2), height - 15);
    ctx.lineTo(X(.2), height - 10);
    ctx.stroke();
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.fillText(L(scaleLabel), X(.2) + 7, height - 14);
    ctx.fillText(L(mapNorth), left, 25);
    if (t < 1) redraw();
  }

  function redraw() {
    if (!request) request = requestAnimationFrame(paint);
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    plotWidth = Math.max(1, Math.min(width - 30, (height - top - 33) * 1.5));
    plotHeight = plotWidth / 1.5;
    left = (width - plotWidth) / 2;
    redraw();
  }

  const routeButtons = [...document.querySelectorAll('[data-route]')];
  const travel = $('#wx-travel');
  const interval = $('#wx-interval');
  const unit = ' °C';
  function temperature(value) { return value.toFixed(1) + unit; }

  function temperatureRange(value, step, lang) {
    const slot = (value - 20) / step;
    const onLine = Math.abs(slot - Math.round(slot)) < .00001 && value < 34;
    const lowerLine = 20 + Math.floor(slot) * step;
    const upperLine = lowerLine + step;
    if (onLine) return 20 + Math.round(slot) * step + unit;
    if (lowerLine < 9) return lang === 'zh' ? '低于 ' + upperLine + unit : '< ' + upperLine + unit;
    if (upperLine >= 34) return lang === 'zh' ? '高于 ' + lowerLine + unit : '> ' + lowerLine + unit;
    return lowerLine + '–' + upperLine + unit;
  }

  function showReadout() {
    const { value } = sample(state.x, state.y);
    $('#wx-value').textContent = temperature(value);
    $('#wx-bracket').textContent = temperatureRange(value, state.interval, Lab.lang);
    $('#wx-progress').textContent = state.progress + '%';
    travel.setAttribute('aria-valuetext', temperature(value));
    redraw();
  }

  function announceProbe() {
    $('#wx-probe-status').textContent = $('#wx-value').textContent;
  }

  function placeOnRoute(progress, route = state.route) {
    state.progress = progress;
    travel.value = progress;
    if (route === 'along') {
      state.y = mix(.065, .935, progress / 100);
      state.x = crossing(20, state.y);
    } else {
      state.y = .48;
      state.x = mix(.04, .96, progress / 100);
    }
  }

  function setRoute(route) {
    state.route = route;
    routeButtons.forEach(button => button.setAttribute('aria-pressed', button.dataset.route === route));
    $('#wx-help').textContent = L(routeHelp[route]);
    $('#wx-travel-control').hidden = route === 'free';
    if (route !== 'free') placeOnRoute(state.progress);
    showReadout();
  }

  function changeInterval() {
    state.interval = intervals[+interval.value];
    const text = state.interval + unit;
    $('#wx-step').textContent = text;
    interval.setAttribute('aria-valuetext', text);
    showReadout();
  }

  function movePointer(event) {
    revealStart = null;
    const rect = canvas.getBoundingClientRect();
    const x = clamp((event.clientX - rect.left - left) / plotWidth);
    const y = clamp((event.clientY - rect.top - top) / plotHeight);
    if (state.route === 'free') {
      state.x = x;
      state.y = y;
    } else {
      const progress = state.route === 'along' ? (y - .065) / .87 : (x - .04) / .92;
      placeOnRoute(Math.round(clamp(progress) * 100));
    }
    showReadout();
  }

  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    movePointer(event);
  });
  canvas.addEventListener('pointermove', event => {
    if (canvas.hasPointerCapture(event.pointerId)) movePointer(event);
  });
  canvas.addEventListener('pointerup', event => {
    if (canvas.hasPointerCapture(event.pointerId)) announceProbe();
  });
  const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  canvas.addEventListener('keydown', event => {
    const delta = arrows[event.key];
    if (!delta) return;
    event.preventDefault();
    revealStart = null;
    const [dx, dy] = delta;
    if (state.route === 'free') {
      state.x = clamp(state.x + dx * .023);
      state.y = clamp(state.y + dy * .023);
    } else {
      const direction = state.route === 'along' ? dy || dx : dx || dy;
      placeOnRoute(clamp(state.progress + direction * 3, 0, 100));
    }
    showReadout();
    announceProbe();
  });

  function replay() {
    revealStart = reducedMotion.matches ? null : performance.now();
    redraw();
  }
  routeButtons.forEach(button => button.addEventListener('click', () => {
    revealStart = null;
    setRoute(button.dataset.route);
    announceProbe();
  }));
  travel.addEventListener('input', () => { placeOnRoute(+travel.value); showReadout(); });
  interval.addEventListener('input', changeInterval);
  $('#wx-stations').addEventListener('change', event => {
    state.stations = event.target.checked;
    $('#wx-station-grid').hidden = !state.stations;
    redraw();
  });
  $('#wx-replay').addEventListener('click', replay);
  $('#wx-read').addEventListener('click', () => Lab.speak($('#wx-value').textContent));
  reducedMotion.addEventListener('change', () => { revealStart = null; redraw(); });
  new ResizeObserver(resize).observe(canvas);
  const opening = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    replay();
    opening.disconnect();
  }, { threshold: .2 });
  opening.observe(canvas);
  placeOnRoute(35, 'along');

  $('#wx-station-table').innerHTML = `<table>
    <caption id="wx-station-caption"></caption>
    <thead><tr><td></td>${stationCols.map(col => `<th scope="col">${col}</th>`).join('')}</tr></thead>
    <tbody>${readings.map((row, index) => `<tr><th scope="row">${index + 1}</th>${row.map(value => `<td>${value}</td>`).join('')}</tr>`).join('')}</tbody>
  </table>`;
  Lab.onLang(() => {
    canvas.setAttribute('aria-label', L(mapLabel));
    $('#wx-routes').setAttribute('aria-label', L(routeLabel));
    $('#wx-station-caption').textContent = L(stationCaption);
    $('#wx-probe-status').textContent = '';
    setRoute(state.route);
    changeInterval();
  });

  Lab.readAll(() => {
    const values = Array.from({ length: 26 }, (_, i) => String(i + 9));
    const contourLabels = [...new Set(intervals.flatMap(step => values.filter(value => +value < 34 && (+value - 20) % step === 0)))];
    const percent = Array.from({ length: 101 }, (_, i) => i + '%');
    const estimates = Array.from({ length: 251 }, (_, i) => temperature(9 + i / 10));
    const textValues = [...values, ...stationCols, ...percent, ...estimates, ...contourLabels.map(value => value + '°'),
      ...intervals.map(value => value + unit), ...rows.map((_, i) => String(i + 1))];
    return [
      ...Object.values(routeHelp).flatMap(item => [[item.en, 'en'], [item.zh, 'zh']]),
      ...[mapLabel, mapNorth, scaleLabel, routeLabel, stationCaption].flatMap(item => [[item.en, 'en'], [item.zh, 'zh']]),
      ...['en', 'zh'].flatMap(lang => {
        const ranges = new Set(intervals.flatMap(step =>
          values.flatMap(value => [+value, +value + .5].filter(sample => sample <= 34).map(sample => temperatureRange(sample, step, lang)))
        ));
        return [...textValues, ...ranges].map(value => [value, lang]);
      })
    ];
  });
})();
