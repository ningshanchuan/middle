(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const bilingual = (en, zh) => ({ en, zh });
  const { cells, north, step, columns, rows } = window.HainanRainGrid;
  const byRow = Array.from({ length: rows }, () => []);
  cells.forEach(cell => byRow[cell[1]].push(cell));

  const monthNames = [
    bilingual('January', '一月'), bilingual('February', '二月'), bilingual('March', '三月'),
    bilingual('April', '四月'), bilingual('May', '五月'), bilingual('June', '六月'),
    bilingual('July', '七月'), bilingual('August', '八月'), bilingual('September', '九月'),
    bilingual('October', '十月'), bilingual('November', '十一月'), bilingual('December', '十二月')
  ];
  const ui = {
    rise: bilingual('Moist air rises and a shower forms on the windward slope.', '湿空气沿迎风坡上升，那里下起阵雨。'),
    light: bilingual('The air rises with less moisture, so the shower is lighter.', '上升的空气较干，只下一点雨。'),
    dry: bilingual('The air rises. At this setting, no rain forms.', '空气仍在上升。这时水汽太少，无法成雨。'),
    lee: bilingual('Leeward', '背风坡'),
    windward: bilingual('Windward', '迎风坡'),
    play: bilingual('Play months', '播放各月'),
    pause: bilingual('Pause months', '暂停播放'),
    unitMonthly: bilingual('Mean monthly total (mm)', '平均月降水量（毫米）'),
    unitSeason: bilingual('Mean season total (mm)', '平均季节降水总量（毫米）'),
    wetMonths: bilingual('May–October', '5–10 月'),
    dryMonths: bilingual('November–April', '11–4 月'),
    averagedSeasons: bilingual('Six months per season', '每季六个月'),
    matchesWind: bilingual('The wetter cell is on the model’s windward side.', '雨量较多的样点位于模型的迎风侧。'),
    differsWind: bilingual('The wetter cell is on the model’s leeward side.', '雨量较多的样点位于模型的背风侧。'),
    saved: bilingual('Comparison saved for this visit.', '已记下这次对照。'),
    chartMonths: bilingual('Rainfall across the line in two months', '两个月沿剖面的降水量'),
    chartSeasons: bilingual('Rainfall across the line in two seasons', '两个季节沿剖面的降水量'),
    graphAlt: bilingual('Use the table to compare west and east. The chart also shows the other cells along the line.', '表格可比较东西两侧。图线还显示剖面上其他格点的雨量。'),
    silent: bilingual('Audio is unavailable. The values are in the table.', '当前无法朗读。读数见表格。')
  };
  const bins = {
    month: [50, 150, 250, 350, 450],
    season: [250, 500, 1000, 1400, 1800]
  };
  const colors = ['#eae2bc', '#bad9b4', '#85cbb6', '#53aeb1', '#2a809d', '#354b96'];
  const defaultMonth = 8;
  const defaultRow = 24;
  const monthCount = 12;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const start = () => ({ row: defaultRow, active: defaultMonth, wet: defaultMonth, dry: 0, seasonal: false, wind: 'se', moisture: 75, windPaused: false });
  let state = start();
  let timer = null;
  let drag = null;
  let clue = 'lift';
  let pin = null;
  let renderedMode;
  let renderedWind;
  let speechRequest = 0;
  const windDir = { se: 1, ne: 1, sw: -1 };
  const season = month => month >= 4 && month <= 9 ? 'wet' : 'dry';
  const L = copy => Lab.L(copy);
  const zh = () => Lab.lang === 'zh';
  const set = (id, copy) => {
    const node = $(id);
    const value = typeof copy === 'string' ? copy : L(copy);
    if (node.textContent !== value) node.textContent = value;
  };
  const mm = n => zh() ? n.toLocaleString('zh-CN') + ' 毫米' : n.toLocaleString('en-US') + ' mm';
  const lat = row => (north - row * step).toFixed(3);
  const latitudeText = row => zh() ? '北纬 ' + lat(row) + '°' : lat(row) + '° N';
  const accessibleElevation = (cell) => Math.round(cell[2] / 10) * 10;
  const limitRow = row => Math.min(35, Math.max(11, row));

  function rowSample(row) {
    const line = byRow[row];
    const ridge = line.reduce((high, cell) => cell[2] > high[2] ? cell : high);
    const before = line.filter(cell => cell[0] < ridge[0]);
    const after = line.filter(cell => cell[0] > ridge[0]);
    return { line, ridge, a: before[Math.floor(before.length * .3)], b: after[Math.floor(after.length * .7)] };
  }

  function seriesKey(side) {
    if (state.seasonal) return side === 'wet' ? 15 : 16;
    return 3 + state[side];
  }

  function period(side) {
    return state.seasonal ? ui[side + 'Months'] : monthNames[state[side]];
  }

  function observation(row) {
    const side = season(state.active);
    const index = seriesKey(side);
    return { row: state.row, label: period(side), west: row.a[index], east: row.b[index] };
  }

  function gapText(rec) {
    const difference = rec.east - rec.west;
    if (!difference) return zh() ? L(rec.label) + ' · A 与 B 取整后的雨量相同。' : L(rec.label) + ' · A and B have the same rounded rainfall.';
    const wetter = difference > 0 ? 'B' : 'A';
    return zh() ? L(rec.label) + ' · ' + wetter + ' 点多 ' + mm(Math.abs(difference)) + '。'
      : L(rec.label) + ' · ' + wetter + ' gets ' + mm(Math.abs(difference)) + ' more.';
  }

  function detailsText(rec) {
    return zh()
      ? latitudeText(rec.row) + ' · ' + L(rec.label) + ' · A 点 ' + mm(rec.west) + '，B 点 ' + mm(rec.east)
      : latitudeText(rec.row) + ' · ' + L(rec.label) + ' · A ' + mm(rec.west) + ', B ' + mm(rec.east);
  }

  function svg(tag, attributes) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attributes).forEach(([key, value]) => el.setAttribute(key, value));
    return el;
  }

  function path(d, attributes = {}) {
    return svg('path', { d, ...attributes });
  }

  const mapWidth = columns + 4;
  const mapHeight = rows + 4;
  const offset = 2;
  const coast = (() => {
    const positions = new Set(cells.map(([x,y]) => y * columns + x));
    const d = [];
    cells.forEach(([x,y]) => {
      const left = x + offset, top = y + offset;
      if (!y || !positions.has((y - 1) * columns + x)) d.push('M' + left + ' ' + top + 'h1');
      if (x === columns - 1 || !positions.has(y * columns + x + 1)) d.push('M' + (left + 1) + ' ' + top + 'v1');
      if (!positions.has((y + 1) * columns + x)) d.push('M' + left + ' ' + (top + 1) + 'h1');
      if (!x || !positions.has(y * columns + x - 1)) d.push('M' + left + ' ' + top + 'v1');
    });
    return d.join('');
  })();

  const maps = all('.hn-map-art').map(node => {
    const side = node.dataset.map;
    const art = node.querySelector('svg');
    art.setAttribute('viewBox', '0 0 ' + mapWidth + ' ' + mapHeight);
    const rules = [];
    for (let x = 6; x < mapWidth; x += 5) rules.push('M' + x + ' 1v' + (mapHeight - 2));
    for (let y = 5; y < mapHeight; y += 5) rules.push('M1 ' + y + 'h' + (mapWidth - 2));
    art.append(path(rules.join(''), { class: 'hn-chart-grid', fill: 'none', stroke: '#82a5a3', 'stroke-opacity': '.28', 'stroke-width': '.09' }));
    const tiles = colors.map(color => path('', { fill: color, stroke: color, 'stroke-width': '.03' }));
    art.append(...tiles, path(coast, { fill: 'none', stroke: '#9be1d6', 'stroke-width': '.16', 'stroke-linejoin': 'round' }));
    const line = svg('line', { x1: 2.8, x2: mapWidth - 2.8, stroke: '#ffe4a1', 'stroke-width': '.4' });
    const outline = svg('line', { x1: 2.8, x2: mapWidth - 2.8, stroke: '#343b30', 'stroke-width': '.73' });
    art.append(outline, line);
    const handle = document.createElement('div');
    handle.className = 'hn-drag-handle';
    handle.setAttribute('aria-hidden', 'true');
    node.append(handle);
    return { node, side, tiles, line, outline, handle, key: -1 };
  });

  function colorIndex(value, thresholds) {
    const found = thresholds.findIndex(border => value < border);
    return found < 0 ? thresholds.length : found;
  }

  function renderTiles(map, thresholds) {
    const index = seriesKey(map.side);
    if (map.key === index) return;
    map.key = index;
    const pieces = colors.map(() => []);
    cells.forEach(cell => {
      const shade = colorIndex(cell[index], thresholds);
      pieces[shade].push('M' + (cell[0] + offset) + ' ' + (cell[1] + offset) + 'h1v1h-1Z');
    });
    map.tiles.forEach((tile, i) => tile.setAttribute('d', pieces[i].join('')));
  }

  function drawLine(row, sample, preview) {
    const y = row + offset + .5;
    const percent = y / mapHeight * 100 + '%';
    maps.forEach(map => {
      for (const line of [map.line, map.outline]) {
        line.setAttribute('y1', y);
        line.setAttribute('y2', y);
        line.setAttribute('stroke-dasharray', preview ? '.7 .6' : '');
      }
      map.handle.style.top = percent;
      for (const key of ['a', 'b']) {
        const marker = map.node.querySelector('.pin-' + key);
        marker.hidden = preview;
        marker.style.top = percent;
        marker.style.left = (sample[key][0] + offset + .5) / mapWidth * 100 + '%';
      }
    });
  }

  function intervals(thresholds) {
    return thresholds.concat(Infinity).map((bound, i) => {
      const min = thresholds[i - 1] || 0;
      return Number.isFinite(bound) ? min + '–' + (bound - 1) : '≥ ' + min;
    });
  }

  function renderLegend(mode) {
    if (renderedMode !== mode) {
      $('legend-bins').replaceChildren(...intervals(bins[mode]).map((label, i) => {
        const item = document.createElement('li');
        const swatch = document.createElement('i');
        swatch.style.background = colors[i];
        swatch.setAttribute('aria-hidden', 'true');
        item.append(swatch, label);
        return item;
      }));
      renderedMode = mode;
    }
    set('legend-title', ui[state.seasonal ? 'unitSeason' : 'unitMonthly']);
  }

  function graph(sample) {
    const art = $('rain-graph');
    const ceiling = state.seasonal ? 2400 : 600;
    const span = sample.line.at(-1)[0] - sample.line[0][0];
    const x = col => 8 + 584 * (col - sample.line[0][0]) / span;
    const y = rain => 120 - 110 * rain / ceiling;
    const pieces = [0, 1 / 3, 2 / 3, 1].map(fraction => {
      const ordinate = y(ceiling * fraction);
      return path('M8 ' + ordinate + 'H592', { fill: 'none', stroke: 'var(--hn-line)', 'stroke-width': '1' });
    });
    for (const key of ['a', 'b']) {
      const cx = x(sample[key][0]);
      pieces.push(path('M' + cx + ' 10V120', { class: 'hn-sample-guide', fill: 'none' }));
      const marker = $('graph-' + key);
      marker.style.left = cx / 6 + '%';
    }
    for (const type of ['wet', 'dry']) {
      const index = seriesKey(type);
      const stroke = 'var(--hn-' + type + ')';
      const coords = sample.line.map(cell => [x(cell[0]), y(cell[index]), cell[0]]);
      const plot = coords.map(([cx, cy, col], i) => {
        const move = !i || col !== coords[i - 1][2] + 1;
        return (move ? 'M' : 'L') + cx.toFixed(2) + ' ' + cy.toFixed(2);
      });
      pieces.push(path(plot.join(''), {
        fill: 'none', stroke, 'stroke-width': '2.4', 'stroke-linejoin': 'round',
        'stroke-dasharray': type === 'dry' ? '5 4' : ''
      }));
      // Tiny round strokes keep the points round at every viewBox aspect ratio.
      const points = coords.map(([cx,cy]) => 'M' + cx.toFixed(2) + ' ' + cy.toFixed(2) + 'h.01');
      pieces.push(path(points.join(''), { fill: 'none', stroke, 'stroke-width': '3.4', 'stroke-linecap': 'round' }));
      for (const cell of [sample.a, sample.b]) {
        pieces.push(path('M' + x(cell[0]) + ' ' + y(cell[index]) + 'h.01', {
          fill: 'none', stroke, 'stroke-width': '7', 'stroke-linecap': 'round'
        }));
      }
    }
    art.replaceChildren(...pieces);
    $('graph-axis').replaceChildren(...graphTicks(ceiling).map(v => {
      const tick = document.createElement('span');
      tick.textContent = v;
      return tick;
    }));
  }

  const graphTicks = ceiling => [ceiling, ceiling * 2 / 3, ceiling / 3, 0];

  const stageX = x => 82 + x / (columns - 1) * 556;
  const stageY = elevation => 233 - elevation * .081;

  function relief(sample) {
    const knots = sample.line.map(cell => [stageX(cell[0]), stageY(cell[2])]);
    const first = knots[0][0] - 10, last = knots.at(-1)[0] + 10;
    knots.unshift([first, 233]);
    knots.push([last, 233]);
    const shape = knots.map(([x,y], i) => (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)).join('');
    $('relief-ridge').setAttribute('d', shape);
    $('relief-face').setAttribute('d', shape + 'L' + last + ' 284H' + first + 'Z');
    $('relief-contours').setAttribute('d', [18, 35, 51].map(inset => knots.map(([x,y], i) =>
      (i ? 'L' : 'M') + x.toFixed(1) + ' ' + (y + (260 - y) * inset / 100).toFixed(1)).join('')).join(''));
    for (const key of ['a', 'b']) {
      const marker = $('stage-' + key);
      marker.style.left = stageX(sample[key][0]) / 7.2 + '%';
      marker.style.top = stageY(sample[key][2]) / 2.88 + '%';
    }
    const maxElevation = accessibleElevation(sample.ridge);
    set('profile-height', zh() ? '剖面最高采样点约 ' + maxElevation + ' 米' : 'Highest sampled point ≈ ' + maxElevation.toLocaleString('en-US') + ' m');
  }

  function renderWind(sample) {
    const sign = windDir[state.wind];
    const east = sign > 0;
    const moisture = state.moisture / 100;
    const ridgeX = stageX(sample.ridge[0]);
    const ridgeY = stageY(sample.ridge[2]);
    const cloudX = Math.max(91, Math.min(629, ridgeX + sign * 97));
    const cloudY = Math.min(156, ridgeY - 3 - (233 - ridgeY) * .17);
    const startX = east ? 688 : 32;
    const endX = east ? 32 : 688;
    const arc = 'M' + startX + ' 178Q' + (cloudX + sign * 58) + ' 178 ' + cloudX + ' ' + cloudY
      + 'Q' + ridgeX + ' ' + (ridgeY - 75) + ' ' + (ridgeX - sign * 72) + ' ' + (ridgeY - 30)
      + 'Q' + (ridgeX - sign * 147) + ' 184 ' + endX + ' 175';
    $('wind-stream').setAttribute('d', arc);
    $('wind-flow').setAttribute('d', arc);
    const key = [sample.ridge[1], sign, state.moisture].join(':');
    if (key !== renderedWind) {
      renderedWind = key;
      const cloud = $('cloud-bank');
      const scale = .66 + moisture * .34;
      cloud.style.transform = `translate(${cloudX}px, ${cloudY}px) scale(${scale})`;
      cloud.style.opacity = Math.min(1, moisture * 3);
      const drops = moisture < .16 ? 0 : Math.round(moisture * 20);
      const droplets = [];
      for (let i = 0; i < drops; i++) {
        const dx = (i * 19 % 94) - 47;
        const dy = 15 + Math.floor(i / 7) * 17 + (i % 3) * 3;
        const col = Math.round((cloudX + dx * scale - 82) / 556 * (columns - 1));
        const local = sample.line.find(cell => cell[0] === col);
        if (cloudY + (dy + 18) * scale > (local ? stageY(local[2]) : 233)) continue;
        droplets.push(path('M' + dx + ' ' + dy + 'l' + (-sign * 3) + ' 8', { style: '--delay:' + (i * -.19) + 's' }));
      }
      cloud.querySelector('.hn-shower').replaceChildren(...droplets);
    }
    $('wind-scene').classList.toggle('is-paused', state.windPaused || reduced.matches);
    $('wind-toggle').hidden = reduced.matches;
    $('wind-toggle').setAttribute('aria-pressed', !state.windPaused && !reduced.matches);
    $('moisture').value = state.moisture;
    set('moisture-value', state.moisture + ' / 100');
    $('moisture').setAttribute('aria-valuetext', zh() ? state.moisture + '，最大值 100' : state.moisture + ' out of 100');
    set('wind-result', ui[moisture < .16 ? 'dry' : moisture < .55 ? 'light' : 'rise']);
    set('west-slope', ui[east ? 'lee' : 'windward']);
    set('east-slope', ui[east ? 'windward' : 'lee']);
    all('[data-wind]').forEach(button => button.setAttribute('aria-pressed', button.dataset.wind === state.wind));
  }

  function studyText(month) {
    let range;
    if (month >= 7 && month <= 9) range = (zh() ? '超过 ' : 'above ') + mm(250);
    else if (month >= 4 && month <= 6) range = (zh() ? '接近或超过 ' : 'near or above ') + mm(200);
    else range = (zh() ? '低于 ' : 'below ') + mm(month === 3 || month === 10 ? 100 : 50);
    const mark = month === 8 ? (zh() ? '（全年最高）' : ' (wettest month)') : '';
    return L(monthNames[month]) + ' · ' + range + mark;
  }

  function renderAtlas(sample = rowSample(state.row)) {
    const mode = state.seasonal ? 'season' : 'month';
    maps.forEach(map => {
      const title = period(map.side);
      set(map.side + '-heading', title);
      set(map.side + '-column', title);
      set(map.side + '-key', title);
      map.node.closest('.hn-map').classList.toggle('is-current', season(state.active) === map.side);
      renderTiles(map, bins[mode]);
      const index = seriesKey(map.side);
      set('a-' + map.side, mm(sample.a[index]));
      set('b-' + map.side, mm(sample.b[index]));
    });
    drawLine(drag ? drag.row : state.row, sample, Boolean(drag && drag.row !== state.row));
    renderLegend(mode);
    const latInput = $('transect');
    latInput.value = state.row;
    latInput.setAttribute('aria-valuetext', latitudeText(state.row));
    set('latitude', latitudeText(state.row));
    const monthInput = $('month');
    monthInput.value = state.active + 1;
    monthInput.disabled = state.seasonal;
    monthInput.setAttribute('aria-valuetext', L(monthNames[state.active]));
    set('month-output', state.seasonal ? ui.averagedSeasons : monthNames[state.active]);
    set('year-play', timer !== null ? ui.pause : ui.play);
    $('season-toggle').setAttribute('aria-pressed', state.seasonal);
    all('[data-compare]').forEach(button => button.setAttribute('aria-pressed', button.dataset.compare === season(state.active)));
    $('difference').setAttribute('aria-live', timer === null ? 'polite' : 'off');
    const rec = observation(sample);
    set('difference', gapText(rec));
    renderComparison(rec);
    $('study-band').hidden = state.seasonal;
    set('study-reading', studyText(state.active));
    set('plot-desc', ui.graphAlt);
    const graphWrap = $('rain-graph').closest('.hn-graph-wrap');
    graphWrap.setAttribute('role', 'img');
    graphWrap.setAttribute('aria-label', L(ui[state.seasonal ? 'chartSeasons' : 'chartMonths']));
    graphWrap.setAttribute('aria-describedby', 'plot-desc');
    graph(sample);
  }

  function renderComparison(rec = observation(rowSample(state.row))) {
    const delta = rec.east - rec.west;
    set('comparison-reason', delta === 0 ? '' : Math.sign(delta) === windDir[state.wind] ? ui.matchesWind : ui.differsWind);
  }

  function renderPin() {
    $('pin-empty').hidden = Boolean(pin);
    $('pin-record').hidden = !pin;
    set('pin-status', pin ? ui.saved : '');
    if (!pin) return;
    set('pin-detail', detailsText(pin));
    set('pin-gap', gapText(pin));
    const option = [...$('possible-cause').options].find(el => el.value === pin.cause);
    set('pin-cause', zh() ? option.dataset.zh : option.dataset.en || option.textContent);
  }

  function renderClue() {
    all('[data-clue]').forEach(button => {
      const active = button.dataset.clue === clue;
      button.setAttribute('aria-pressed', active);
      $('clue-' + button.dataset.clue).hidden = !active;
    });
  }

  function selectMonth(index) {
    state.active = index;
    state[season(index)] = index;
  }

  function pause() {
    clearInterval(timer);
    timer = null;
  }

  function play(replay = false) {
    pause();
    const restart = replay || state.active === monthCount - 1 || state.seasonal;
    state.seasonal = false;
    if (restart) {
      state.wet = defaultMonth;
      selectMonth(0);
    }
    timer = setInterval(() => {
      if (document.hidden) return;
      selectMonth(state.active + 1);
      if (state.active === monthCount - 1) pause();
      renderAtlas();
    }, 1250);
    renderAtlas();
  }

  function setRow(row) {
    state.row = limitRow(row);
    const sample = rowSample(state.row);
    relief(sample);
    renderWind(sample);
    renderAtlas(sample);
  }

  function reset() {
    pause();
    cancelDrag();
    state = start();
    pin = null;
    speechRequest++;
    set('audio-status', '');
    $('possible-cause').value = 'lift';
    clue = 'lift';
    renderClue();
    renderPin();
    setRow(state.row);
  }

  function pointerRow(node, event) {
    const rect = node.getBoundingClientRect();
    return limitRow(Math.round((event.clientY - rect.top) / rect.height * mapHeight - offset - .5));
  }

  function cancelDrag() {
    if (!drag) return;
    const { node, id } = drag;
    drag = null;
    if (node.hasPointerCapture(id)) node.releasePointerCapture(id);
    drawLine(state.row, rowSample(state.row), false);
  }

  function bindMap(map) {
    const { node } = map;
    node.addEventListener('pointerdown', event => {
      if (drag || !event.isPrimary || event.button !== 0) return;
      drag = { node, id: event.pointerId, row: pointerRow(node, event) };
      node.setPointerCapture(event.pointerId);
      drawLine(drag.row, rowSample(state.row), drag.row !== state.row);
    });
    node.addEventListener('pointermove', event => {
      if (!drag || drag.node !== node || drag.id !== event.pointerId) return;
      drag.row = pointerRow(node, event);
      drawLine(drag.row, rowSample(state.row), drag.row !== state.row);
    });
    const end = (event, commit) => {
      if (!drag || drag.node !== node || drag.id !== event.pointerId) return;
      if (!commit) return cancelDrag();
      const row = pointerRow(node, event);
      drag = null;
      setRow(row);
    };
    node.addEventListener('pointerup', event => end(event, true));
    node.addEventListener('pointercancel', event => end(event, false));
    node.addEventListener('lostpointercapture', event => end(event, false));
  }

  function bind() {
    maps.forEach(bindMap);
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') cancelDrag();
    });
    window.addEventListener('blur', cancelDrag);
    $('transect').addEventListener('input', event => {
      cancelDrag();
      setRow(+event.target.value);
    });
    $('month').addEventListener('input', event => {
      pause();
      selectMonth(+event.target.value - 1);
      renderAtlas();
    });
    $('year-play').addEventListener('click', () => {
      if (timer === null) play();
      else {
        pause();
        renderAtlas();
      }
    });
    $('year-replay').addEventListener('click', () => play(true));
    $('season-toggle').addEventListener('click', () => {
      pause();
      state.seasonal = !state.seasonal;
      renderAtlas();
    });
    all('[data-compare]').forEach(button => button.addEventListener('click', () => {
      pause();
      selectMonth(state[button.dataset.compare]);
      renderAtlas();
    }));
    $('atlas-reset').addEventListener('click', reset);
    all('[data-wind]').forEach(button => button.addEventListener('click', () => {
      state.wind = button.dataset.wind;
      state.moisture = state.wind === 'ne' ? 30 : 75;
      renderWind(rowSample(state.row));
      renderComparison();
    }));
    $('moisture').addEventListener('input', event => {
      state.moisture = +event.target.value;
      renderWind(rowSample(state.row));
    });
    $('wind-toggle').addEventListener('click', () => {
      state.windPaused = !state.windPaused;
      renderWind(rowSample(state.row));
    });
    reduced.addEventListener('change', () => renderWind(rowSample(state.row)));
    if ('IntersectionObserver' in window) {
      const scene = $('wind-scene');
      const observer = new IntersectionObserver(([entry]) => scene.classList.toggle('is-offscreen', !entry.isIntersecting));
      observer.observe(scene);
    }
    all('[data-clue]').forEach(button => button.addEventListener('click', () => {
      clue = button.dataset.clue;
      renderClue();
    }));
    $('pin-button').addEventListener('click', () => {
      if (timer !== null) {
        pause();
        renderAtlas();
      }
      pin = { ...observation(rowSample(state.row)), cause: $('possible-cause').value };
      renderPin();
    });
    all('[data-example]').forEach(button => button.addEventListener('click', () => {
      cancelDrag();
      pause();
      state.seasonal = false;
      state.dry = 0;
      selectMonth(+button.dataset.example);
      setRow(defaultRow);
      $('maps-title').focus({ preventScroll: true });
      $('maps').scrollIntoView();
    }));
    $('hear-values').addEventListener('click', () => {
      // The site’s audio crawler clicks speakers at many slider positions.
      if (window.__cap) return;
      const request = ++speechRequest;
      set('audio-status', '');
      if (!window.speechSynthesis) return set('audio-status', ui.silent);
      Lab.speak(detailsText(observation(rowSample(state.row))), { onend: ok => {
        if (!ok && request === speechRequest) set('audio-status', ui.silent);
      } });
    });
    $('photo-wuzhi').addEventListener('error', () => {
      $('photo-wuzhi').hidden = true;
      $('photo-unavailable').hidden = false;
    });
  }

  const question = (en, zhCopy, choices, answer, explEn, explZh) => ({
    q: bilingual(en, zhCopy),
    options: choices.map(words => bilingual(...words)),
    answer,
    explain: bilingual(explEn, explZh)
  });
  const quiz = [
    question('One cell on each map shares the 250–349 mm color. What can you tell?', '两幅图各有一格是表示 250–349 毫米的颜色。可以得出什么结论？', [
      ['They both received 349 mm.', '两格的雨量都是 349 毫米。'],
      ['Both have the same number of rainy days.', '两格的雨日天数相同。'],
      ['Both totals are in that range.', '两格雨量都在这个范围内。']
    ], 2, 'The maps share a legend. A color gives the same range on both maps.', '两幅图共用同一图例。同色表示同一雨量范围。'),
    question('How is the average May–October total calculated?', '5–10 月的多年平均季节总量怎样算？', [
      ['Add the six mean monthly totals.', '把六个月的平均月降水量相加。'],
      ['Use the wettest month alone.', '只取雨量最多的一个月。'],
      ['Find the average of the six means.', '把六个平均月降水量再求平均。']
    ], 0, 'A season total includes the rain from all six months.', '季节总量包含这六个月的降水量。'),
    question('Which side first meets a southwest wind on the west-to-east model?', '在东西向模型里，哪一坡先迎上西南风？', [
      ['The east slope', '东坡'],
      ['The west slope', '西坡'],
      ['Both at the same time', '两坡同时迎风']
    ], 1, 'A southwest wind comes from the southwest. Its eastward motion meets the west slope first.', '西南风从西南方吹来。它向东吹的分量先遇到西坡。'),
    question('What can happen as moist air rises along a slope?', '湿空气沿坡抬升时，可能发生什么？', [
      ['It warms and all droplets vanish.', '空气变暖，所有水滴消失。'],
      ['The slope removes all water vapor at once.', '坡面立刻吸走所有水汽。'],
      ['It cools and droplets form.', '空气冷却，形成小水滴。']
    ], 2, 'Rising air cools. If it becomes saturated, water vapor can condense into droplets.', '上升的空气会冷却。水汽达到饱和时，可以凝结成小水滴。'),
    question('Why can a winter windward slope still get little rain?', '为什么冬季的迎风坡也可能少雨？', [
      ['The incoming air can carry little moisture.', '来风携带的水汽可能较少。'],
      ['Every winter wind blows downhill.', '冬季的风都沿坡向下吹。'],
      ['Rainfall is measured only in summer.', '气象站只在夏季测量降水。']
    ], 0, 'Uplift can cool the air. Rain also depends on how much moisture the air carries.', '抬升能使空气冷却。雨量也取决于空气携带多少水汽。'),
    question('One cell is wetter in September. What can help explain why?', '一个样点九月雨量较多。还要查看什么资料来解释原因？', [
      ['The color of the ocean on the map', '地图上的海洋颜色'],
      ['Wind and storm records for the area', '当地的风向和风暴记录'],
      ['The order of the map titles', '两幅图标题的排列先后']
    ], 1, 'The rainfall map shows the pattern. Wind and storm records help explain it.', '降水图显示雨量分布。风向和风暴记录有助于解释分布原因。')
  ];

  Lab.ready(() => {
    const quizHost = $('hainan-quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length, pool: quiz });
    const quizPrompt = quizHost.querySelector('.qtext');
    const quizNext = quizHost.querySelector('.qnext');
    quizPrompt.tabIndex = -1;
    quizHost.querySelector('.feedback').setAttribute('role', 'status');
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) quizNext.focus();
      else if (event.target === quizNext) quizPrompt.focus();
    });
    bind();
    reset();
    const photo = $('photo-wuzhi');
    const heading = document.querySelector('.hn-hero h1');
    const title = bilingual(heading.dataset.en || heading.textContent, heading.dataset.zh);
    const footerStandard = document.querySelector('.lab-footer > p');
    const footerCopy = bilingual('PEP Grade 8 Geography: China’s Natural Environment and Southern China.', '对应教材：人教地理八上《中国的自然环境》，联系八下《南方地区》。');
    if (photo.complete && !photo.naturalWidth) photo.dispatchEvent(new Event('error'));
    const photoAlt = bilingual(photo.alt, photo.dataset.altZh);
    const translate = () => {
      speechRequest++;
      set('audio-status', '');
      if (!Lab.topic) document.title = L(title) + ' · ' + L(Lab.UI.home);
      photo.alt = L(photoAlt);
      if (footerStandard) footerStandard.textContent = L(footerCopy);
      const sample = rowSample(state.row);
      relief(sample);
      renderWind(sample);
      renderAtlas(sample);
      renderPin();
    };
    Lab.onLang(translate);

    // Supplement Lab's visible text and quiz collection with controls and alternate states.
    const staticCopy = all('[data-zh]').filter(el => el.closest('main,.hn-hero') && !el.closest('[data-read-live],.hn-sr') &&
      (el.closest('article,details,#photo-unavailable,#pin-record') || !el.matches('p,h1,h2,h3,figcaption'))).map(el => bilingual(el.dataset.en || el.textContent, el.dataset.zh));
    const clips = () => {
      const lang = Lab.lang;
      const fixedLabels = [...Object.values(bins).flatMap(intervals), ...[600, 2400].flatMap(graphTicks).map(String)];
      const fixedCopy = [...staticCopy, ...Object.values(ui), photoAlt, Lab.UI.right, Lab.UI.nextQ, Lab.UI.again].map(L);
      const wrongFeedback = quiz.map(q => L(Lab.UI.wrong) + L(q.options[q.answer]));
      const parts = [...fixedCopy, ...wrongFeedback].flatMap(words => Lab.paragraphClips(words, lang));
      return [...new Set([...parts, ...fixedLabels, 'A', 'B'])].map(words => [words, lang]);
    };
    Lab.readAll(clips);
  });
})();
