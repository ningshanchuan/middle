(() => {
  const { $, $$, L } = Lab;
  const words = (en, zh) => ({ en, zh });
  const keys = ['homes', 'roads', 'flood'];
  const layerNames = {
    homes: words('Population', '人口'),
    roads: words('Roads', '道路'),
    flood: words('Flood exposure', '洪水暴露')
  };
  const legends = {
    homes: words('One dot ≈ 100 residents', '一个圆点约代表 100 名居民'),
    roads: words('Double line for a road', '双线表示道路'),
    flood: words('Stripes: modeled flooding', '斜线：模拟淹没区'),
    gap: words('Crosses: flood data missing', '叉纹：缺少洪水数据'),
    clear: words('Plain land with data lies outside the modeled flood', '有数据且无纹样的陆地位于模拟淹没区外')
  };
  const labels = {
    sites: words('Hub locations', '服务站候选点'),
    pins: words('Pin evidence by layer', '按图层标记证据'),
    mapped: words('Inside modeled flood', '模拟淹没区内'),
    outside: words('Outside modeled flood', '模拟淹没区外'),
    unknown: words('Data missing', '缺少数据'),
    open: words('North bridge open in the model.', '模型中的北桥开放。'),
    closed: words('North bridge closed. Routes can use the south bridge.', '北桥已关闭，路线可经南桥绕行。'),
    pinned: words('★ Evidence note ready. Use it to explain your choice.', '★ 证据已记好。试着用它说明你的选择。'),
    pending: words('Pin two layers and add something to look up.', '标记两个图层，再添上一项待查信息。'),
    empty: words('Pinned layers will appear here.', '这里会显示你标记的图层。'),
    read: words('North is up. The scale bar is 500 meters. The blue river is the Odaw.', '上方为北。比例尺线段表示 500 米。蓝色河流是奥达河。'),
    replay: words('Replay overlay', '重播叠图'),
    separate: words('Separate sheets', '拉开图层'),
    align: words('Align sheets', '对齐图层'),
    closeBridge: words('Close north bridge', '关闭北桥'),
    openBridge: words('Reopen north bridge', '重新开放北桥'),
    voice: words('Read-aloud voice', '朗读声音'),
    photoAlt: words('Korle Lagoon seen from above, with roads and buildings nearby.', '从高处看科尔莱潟湖，湖边可见道路和建筑。'),
    curriculum: words('PEP Grade 7 Geography · Choosing and using maps', '人教七上地理 · 地图的选择与使用')
  };
  const followUp = [
    words('Choose something to look up', '选择待查信息'),
    words('Sidewalks and crossings', '人行道和过街设施'),
    words('Recent flood depths', '近期洪水的水深'),
    words('Existing service hubs', '已有社区服务站'),
    words('Updated population', '更新后的人口分布')
  ];
  const sites = {
    A: { name: words('Riverbank', '河畔'), node: 'a' },
    B: { name: words('Hill Terrace', '山坡台地'), node: 'b' },
    C: { name: words('East Junction', '东路口'), node: 'c' }
  };
  const point = {
    market: [548, 142], northEast: [446, 154], northWest: [240, 147],
    a: [432, 269], b: [144, 174], c: [605, 360],
    southEast: [458, 351], southWest: [245, 349],
    westTurn: [120, 302], eastTurn: [611, 207]
  };
  const streets = [
    ['market', 'northEast'], ['northEast', 'northWest'], ['northWest', 'b'],
    ['northEast', 'a'], ['a', 'southEast'], ['southEast', 'southWest'],
    ['southWest', 'westTurn'], ['westTurn', 'b'], ['southEast', 'c'],
    ['c', 'eastTurn'], ['eastTurn', 'market']
  ];
  const dots = [
    [138, 140], [119, 190], [157, 202], [177, 165], [198, 123], [174, 273],
    [94, 266], [78, 319], [145, 344], [202, 316], [261, 180], [267, 201],
    [270, 297], [232, 382], [262, 400], [213, 411],
    [419, 233], [444, 232], [458, 248], [461, 276], [440, 303], [417, 302],
    [405, 268], [435, 285], [492, 255], [509, 274], [472, 193], [496, 206],
    [525, 168], [563, 174], [568, 194], [540, 218], [598, 132], [577, 131],
    [516, 99], [545, 109], [602, 96], [634, 127], [630, 224], [640, 253],
    [579, 337], [614, 331], [632, 352], [620, 390], [578, 380], [597, 383],
    [664, 340], [668, 369], [523, 381], [502, 411], [565, 440], [667, 442]
  ];
  const defaultOpacity = { homes: 100, roads: 100, flood: 78 };
  const state = {
    site: 'A', bridgeClosed: false, alignment: 100, opacity: { ...defaultOpacity },
    board: Object.fromEntries(Object.keys(sites).map(id => [id, { pins: new Set(), followUp: 0 }]))
  };
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const quizHost = $('#quiz');
  const frame = $('#map-frame');
  const buttons = $('#site-targets');
  const ghost = $('#hub-ghost');
  const plans = {};
  const DISTANCE_PER_UNIT = 5;
  const REACH_RADIUS = 50;
  const distance = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const siteLabel = (id, lang) => id + ' · ' + sites[id].name[lang];
  const bridgeState = closed => closed ? labels.closed : labels.open;
  const floodState = value => labels[value];
  const number = (n, lang) => n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US');
  const meters = (n, lang) => number(n, lang) + (lang === 'zh' ? ' 米' : ' m');
  const approx = (n, lang) => (lang === 'zh' ? '约 ' : '≈ ') + number(n, lang);
  const percent = n => words(n + '%', n + '%');
  const svgElement = (tag, attributes) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    return node;
  };
  function putAt(node, [x, y]) {
    node.style.left = (x / 720 * 100) + '%';
    node.style.top = (y / 480 * 100) + '%';
  }

  function shortestRoutes(bridgeClosed) {
    const remaining = new Set(Object.keys(point));
    const result = Object.fromEntries([...remaining].map(key => [key, { length: Infinity, nodes: [] }]));
    result.market = { length: 0, nodes: ['market'] };
    while (remaining.size) {
      const next = [...remaining].reduce((a, b) => result[a].length <= result[b].length ? a : b);
      remaining.delete(next);
      for (const [start, end] of streets) {
        if (bridgeClosed && start === 'northEast' && end === 'northWest') continue;
        const neighbor = start === next ? end : end === next ? start : null;
        if (!remaining.has(neighbor)) continue;
        const length = result[next].length + distance(point[next], point[neighbor]);
        if (length < result[neighbor].length) {
          result[neighbor] = { length, nodes: [...result[next].nodes, neighbor] };
        }
      }
    }
    return result;
  }

  function prepareMap() {
    const streetPath = streets.map(([a, b]) => 'M' + point[a].join(' ') + 'L' + point[b].join(' ')).join(' ');
    for (const kind of ['bed', 'top']) {
      $('#streets').append(svgElement('path', { d: streetPath, fill: 'none', class: 'street-' + kind }));
    }
    $('#bridge-cross').append(
      svgElement('circle', { cx: 352, cy: 151, r: 13 }),
      svgElement('path', { d: 'M347 146l10 10m0-10l-10 10', fill: 'none' })
    );
    dots.forEach(([cx, cy]) => $('#residents').append(svgElement('circle', { cx, cy, r: 4.3 })));
    const open = shortestRoutes(false);
    const closed = shortestRoutes(true);
    for (const [id, site] of Object.entries(sites)) {
      const xy = point[site.node];
      const probe = new DOMPoint(...xy);
      const exposure = $('#gap-area').isPointInFill(probe) ? 'unknown'
        : $('#flood-area').isPointInFill(probe) ? 'mapped' : 'outside';
      const count = dots.filter(dot => distance(dot, xy) <= REACH_RADIUS).length;
      plans[id] = { xy, exposure, count, routes: [open[site.node], closed[site.node]] };
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'site-target';
      button.dataset.site = id;
      button.innerHTML = '<b aria-hidden="true">' + id + '</b>';
      putAt(button, xy);
      buttons.append(button);
    }
  }

  function routeFor(id, closed) {
    return plans[id].routes[Number(closed)];
  }
  function routeText(id, closed, lang) {
    return meters(Math.round(routeFor(id, closed).length * DISTANCE_PER_UNIT / 10) * 10, lang);
  }
  function showRoute(id, trace = false) {
    const { xy } = plans[id];
    const pts = routeFor(id, state.bridgeClosed).nodes.map(node => point[node].join(' '));
    for (const path of [$('#active-route'), $('#route-shadow')]) path.setAttribute('d', 'M' + pts.join('L'));
    const route = $('#active-route');
    route.getAnimations().forEach(animation => animation.cancel());
    if (trace && !reducedMotion.matches) route.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 280, easing: 'ease-out' });
    $('#reach').setAttribute('cx', xy[0]);
    $('#reach').setAttribute('cy', xy[1]);
    $$('#residents circle').forEach((dot, i) => dot.classList.toggle('in-reach', distance(dots[i], xy) <= REACH_RADIUS));
    $('#bridge-cross').style.display = state.bridgeClosed ? '' : 'none';
    buttons.querySelectorAll('button').forEach(button => {
      button.setAttribute('aria-label', siteLabel(button.dataset.site, Lab.lang));
      button.setAttribute('aria-pressed', button.dataset.site === state.site);
    });
  }

  let animation = 0;
  const sheetOffsets = { flood: [-33, 53, -7], roads: [74, -20, 12], homes: [-71, -61, -12] };
  function setSheets(progress) {
    const drift = 1 - progress;
    for (const id of keys) {
      const plate = $('#plate-' + id);
      const [x, y, angle] = sheetOffsets[id];
      plate.style.transform = `translate(${x * drift}px, ${y * drift}px) rotate(${angle * drift}deg) scale(${1 - .17 * drift})`;
      plate.style.setProperty('--layer-opacity', state.opacity[id] / 100);
      plate.style.setProperty('--sheet-edge', Math.min(1, drift * 1.65));
    }
    $('#map-overlays').style.opacity = Math.max(0, (progress - .55) / .45);
  }
  function stopReplay() {
    cancelAnimationFrame(animation);
    animation = 0;
  }
  function setAlignment(value) {
    state.alignment = value;
    $('#alignment').value = value;
    $('#alignment-value').textContent = L(percent(value));
    $('#alignment').setAttribute('aria-valuetext', L(percent(value)));
    setSheets(value / 100);
    updateReplayLabel();
  }
  function updateReplayLabel() {
    $('#replay span:last-child').textContent = L(reducedMotion.matches
      ? (state.alignment === 100 ? labels.separate : labels.align) : labels.replay);
  }
  function settle() {
    stopReplay();
    setAlignment(100);
  }
  function replay() {
    stopReplay();
    if (reducedMotion.matches) {
      setAlignment(state.alignment === 100 ? 0 : 100);
      return;
    }
    setAlignment(0);
    let start;
    function animate(now) {
      start ??= now;
      const time = Math.min(1, (now - start) / 1750);
      const progress = Math.round(100 * (1 - (1 - time) ** 3));
      if (progress !== state.alignment) setAlignment(progress);
      if (time < 1) animation = requestAnimationFrame(animate);
      else {
        animation = 0;
        setAlignment(100);
      }
    }
    animation = requestAnimationFrame(animate);
  }

  function renderOpacity(id) {
    const value = state.opacity[id];
    $('#value-' + id).textContent = L(percent(value));
    $('#opacity-' + id).setAttribute('aria-valuetext', L(percent(value)));
    $('#plate-' + id).style.setProperty('--layer-opacity', value / 100);
  }

  function makeControls() {
    for (const id of keys) {
      const row = document.createElement('div');
      row.className = 'layer-row ' + id;
      const marks = id === 'flood' ? ['flood', 'gap', 'clear'] : [id];
      row.innerHTML =
        '<div class="layer-heading"><i class="glyph ' + id + '" aria-hidden="true"></i>' +
        '<label for="opacity-' + id + '"></label><output aria-live="off" id="value-' + id + '" for="opacity-' + id + '"></output></div>' +
        marks.map(key => '<p><i class="glyph ' + key + '" aria-hidden="true"></i><span data-legend="' + key + '"></span></p>').join('') +
        '<input id="opacity-' + id + '" type="range" min="0" max="100" step="1" value="' + state.opacity[id] + '">';
      $('#layer-list').append(row);
      const slider = row.querySelector('input');
      slider.addEventListener('input', () => {
        state.opacity[id] = Number(slider.value);
        renderOpacity(id);
      });
      const pin = document.createElement('button');
      pin.type = 'button';
      pin.className = 'map-button';
      pin.dataset.pin = id;
      pin.setAttribute('aria-pressed', 'false');
      pin.addEventListener('click', () => {
        const set = state.board[state.site].pins;
        if (set.has(id)) set.delete(id);
        else set.add(id);
        renderBrief();
      });
      $('#pin-tools').append(pin);
    }
    for (const [i] of followUp.entries()) $('#next-layer').add(new Option('', i));
    $('#next-layer').addEventListener('change', event => {
      state.board[state.site].followUp = Number(event.target.value);
      renderBrief();
    });
    for (const id of Object.keys(sites)) {
      const row = document.createElement('tr');
      row.dataset.comparison = id;
      row.innerHTML = '<th scope="row"><button type="button" class="map-button"></button></th><td></td><td></td><td></td>';
      row.querySelector('button').addEventListener('click', () => selectSite(id));
      $('#comparison').append(row);
    }
  }

  function mapSummary(id, closed) {
    return words(
      `${siteLabel(id, 'en')}. About ${number(plans[id].count * 100, 'en')} residents within 250 m. ${routeText(id, closed, 'en')} from the market by road. ${floodState(plans[id].exposure).en}.`,
      `${siteLabel(id, 'zh')}。250 米内约有 ${number(plans[id].count * 100, 'zh')} 名居民。距市场 ${routeText(id, closed, 'zh')}。${floodState(plans[id].exposure).zh}。`
    );
  }
  function renderMapSummary(id) {
    $('#map-status').textContent = L(mapSummary(id, state.bridgeClosed));
  }
  function renderReadout() {
    const lang = Lab.lang;
    renderMapSummary(state.site);
    for (const [id, plan] of Object.entries(plans)) {
      const row = $('[data-comparison="' + id + '"]');
      const btn = row.querySelector('button');
      btn.textContent = siteLabel(id, lang);
      btn.setAttribute('aria-pressed', id === state.site);
      row.classList.toggle('selected', id === state.site);
      const [people, route, flood] = row.querySelectorAll('td');
      people.textContent = approx(plan.count * 100, lang);
      route.textContent = routeText(id, state.bridgeClosed, lang);
      const glyph = { mapped: 'flood', unknown: 'gap', outside: 'clear' }[plan.exposure];
      flood.innerHTML = '<i class="glyph ' + glyph + '" aria-hidden="true"></i>' + L(floodState(plan.exposure));
    }
    $('#bridge-switch').textContent = L(state.bridgeClosed ? labels.openBridge : labels.closeBridge);
    $('#bridge-status').textContent = L(bridgeState(state.bridgeClosed));
  }

  function evidence(id, key, closed) {
    const plan = plans[id];
    const count = number(plan.count * 100, 'en');
    const route = routeText(id, closed, 'en');
    const zhRoute = routeText(id, closed, 'zh');
    if (key === 'homes') return words(
      layerNames.homes.en + ': about ' + count + ' residents within 250 m.',
      layerNames.homes.zh + '：250 米内约有 ' + count + ' 名居民。'
    );
    if (key === 'roads') return words(
      layerNames.roads.en + ': ' + route + ' from the market. ' + bridgeState(closed).en,
      layerNames.roads.zh + '：距市场 ' + zhRoute + '。' + bridgeState(closed).zh
    );
    const details = {
      mapped: words('The site is inside the striped area.', '站点位于斜线标出的淹没区。'),
      outside: words('The site is outside the modeled flood.', '站点在本次模拟淹没区外。'),
      unknown: words('The site is in a gap in the flood data.', '站点位于洪水数据缺失区。')
    };
    return words(layerNames.flood.en + ': ' + details[plan.exposure].en, layerNames.flood.zh + '：' + details[plan.exposure].zh);
  }

  function briefTitle(id) {
    return words('Evidence for ' + siteLabel(id, 'en'), '选址证据：' + siteLabel(id, 'zh'));
  }
  function followUpText(i) {
    return words('Still to check: ' + followUp[i].en, '待查信息：' + followUp[i].zh);
  }
  function renderBrief() {
    const { pins, followUp: next } = state.board[state.site];
    $('#brief-title').textContent = L(briefTitle(state.site));
    const list = $('#brief-pins');
    list.replaceChildren();
    for (const id of keys) {
      const active = pins.has(id);
      $('[data-pin="' + id + '"]').setAttribute('aria-pressed', active);
      if (!active) continue;
      const item = document.createElement('li');
      item.textContent = L(evidence(state.site, id, state.bridgeClosed));
      list.append(item);
    }
    if (!pins.size) {
      const item = document.createElement('li');
      item.textContent = L(labels.empty);
      list.append(item);
    }
    $('#next-layer').value = next;
    $('#brief-next').hidden = !next;
    $('#brief-next').textContent = next ? L(followUpText(next)) : '';
    $('#brief-status').textContent = L(pins.size >= 2 && next ? labels.pinned : labels.pending);
  }

  function selectSite(id) {
    settle();
    state.site = id;
    showRoute(id, true);
    renderReadout();
    renderBrief();
  }

  let drag = null;
  function closestSite(box, x, y) {
    const xy = [(x - box.left) / box.width * 720, (y - box.top) / box.height * 480];
    return Object.keys(plans).reduce((a, b) => distance(plans[a].xy, xy) <= distance(plans[b].xy, xy) ? a : b);
  }
  function highlightDrop(id) {
    buttons.querySelectorAll('button').forEach(button => button.toggleAttribute('data-drop', button.dataset.site === id));
  }
  buttons.addEventListener('pointerdown', event => {
    const button = event.target.closest('.site-target');
    if (!button || event.button !== 0 || !event.isPrimary) return;
    settle();
    drag = { x: event.clientX, y: event.clientY, moved: false, pointer: event.pointerId, site: null };
    button.setPointerCapture(event.pointerId);
  });
  buttons.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.pointer) return;
    if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 7 && !drag.moved) return;
    drag.moved = true;
    const box = frame.getBoundingClientRect();
    const x = Math.max(0, Math.min(box.width, event.clientX - box.left));
    const y = Math.max(0, Math.min(box.height, event.clientY - box.top));
    const closest = closestSite(box, event.clientX, event.clientY);
    ghost.hidden = false;
    ghost.style.left = x + 'px';
    ghost.style.top = y + 'px';
    if (drag.site !== closest) {
      drag.site = closest;
      ghost.firstElementChild.textContent = closest;
      highlightDrop(closest);
      showRoute(closest);
      renderMapSummary(closest);
    }
  });
  let suppressClick = false;
  function finishDrag(event) {
    if (!drag || event.pointerId !== drag.pointer) return;
    if (drag.moved && event.type === 'pointerup') {
      selectSite(closestSite(frame.getBoundingClientRect(), event.clientX, event.clientY));
      suppressClick = true;
      setTimeout(() => { suppressClick = false; }, 0);
    } else if (drag.moved) {
      showRoute(state.site);
      renderMapSummary(state.site);
    }
    drag = null;
    ghost.hidden = true;
    highlightDrop(null);
  }
  buttons.addEventListener('pointerup', finishDrag);
  buttons.addEventListener('pointercancel', finishDrag);
  buttons.addEventListener('lostpointercapture', finishDrag);
  buttons.addEventListener('click', event => {
    const button = event.target.closest('.site-target');
    if (button && !suppressClick) selectSite(button.dataset.site);
  });
  $('#bridge-switch').addEventListener('click', () => {
    state.bridgeClosed = !state.bridgeClosed;
    selectSite(state.site);
  });
  $('#replay').addEventListener('click', replay);
  $('#alignment').addEventListener('input', event => {
    stopReplay();
    setAlignment(Number(event.target.value));
  });
  reducedMotion.addEventListener('change', () => {
    if (animation) settle();
    updateReplayLabel();
    $('#active-route').getAnimations().forEach(animation => animation.cancel());
  });

  const scale = $('#scale-distance');
  const track = $('.scale-track');
  function renderScale() {
    const step = Number(scale.value);
    const progress = step / Number(scale.max);
    const location = track.getPointAtLength(track.getTotalLength() * progress);
    $('#scale-traveler').setAttribute('cx', location.x);
    $('#scale-traveler').setAttribute('cy', location.y);
    $('#scale-trace').style.strokeDashoffset = 1 - progress;
    const value = meters(step * 500, Lab.lang);
    $('#scale-value').textContent = value;
    scale.setAttribute('aria-valuetext', value);
  }
  scale.addEventListener('input', renderScale);

  const sourceButtons = $$('[data-source]');
  for (const button of sourceButtons) button.addEventListener('click', () => {
    for (const option of sourceButtons) {
      const active = option === button;
      option.setAttribute('aria-pressed', active);
      $('#source-' + option.dataset.source).hidden = !active;
    }
  });

  const quiz = [
    {
      q: words('Which layer shows where people live?', '哪个图层显示居民住在哪里？'),
      options: [words('Population', '人口图层'), words('Roads', '道路图层'), words('Flood exposure', '洪水暴露图层')],
      explain: words('The population layer uses dots to show estimated numbers of residents.', '人口图层用圆点表示估算的居民数量。')
    },
    {
      q: words('Two maps place the same bridge at different spots. What should you do first?', '同一座桥在两张图上的位置不同。先做什么？'),
      options: [words('Check their coordinate systems and align the layers', '检查坐标系统，再对齐图层'), words('Make the higher layer darker', '把上方的图层调深'), words('Add the population dots', '把人口圆点加起来')],
      explain: words('Places must line up before you can compare what different layers show there.', '先让同一地点的位置吻合，才能比较各图层在这里显示的信息。')
    },
    {
      q: words('One scale bar represents 500 m. How far do three bars represent?', '一格比例尺线段表示 500 米。三格表示多远？'),
      options: [words('1,500 m', '1500 米'), words('750 m', '750 米'), words('5,000 m', '5000 米')],
      explain: words('Three equal bars of 500 m cover 1,500 m, or 1.5 km.', '三个 500 米相加是 1500 米，也就是 1.5 千米。')
    },
    {
      q: words('A site sits within a cross-marked area on the flood layer. What does that tell you?', '站点落在洪水图层的叉纹区。这说明什么？'),
      options: [words('The map lacks flood data for the site', '地图缺少这个站点的洪水数据'), words('The site is outside the modeled flood', '站点在本次模拟淹没区外'), words('The site has few residents', '站点附近居民很少')],
      explain: words('Crosses mark missing data. The map gives no flood exposure result for that site.', '叉纹表示数据缺失。凭这张图无法判断该站点的洪水暴露情况。')
    },
    {
      q: words('A site has many people nearby and lies in the striped area. What do the stripes show?', '某站点附近居民很多，且位于斜线区。斜线表示什么？'),
      options: [words('Floodwater reaches the site in this model', '在本次模拟中，洪水会淹到站点'), words('More people live here than elsewhere', '这里的居民比别处多'), words('The nearest road is closed', '最近的道路已关闭')],
      explain: words('The flood layer shows modeled flooding. Population dots show how many residents live nearby.', '洪水图层显示模拟淹没区。人口圆点表示附近的居民数量。')
    },
    {
      q: words('Which measure gives the distance from the market to a site by road?', '从市场沿道路走到站点，怎样测量路程？'),
      options: [words('Add the lengths of the roads along the route', '把沿途各段道路的长度相加'), words('Measure the straight line between the points', '量出两点之间的直线距离'), words('Count all the streets on the map', '数出地图上所有道路')],
      explain: words('Each turn or detour adds a new segment. Add only the segments you actually travel.', '转弯或绕行会经过不同的路段，只把实际经过的路段算进去。')
    },
    {
      q: words('Alex picks B to avoid the modeled flood area. Which evidence best backs that reason?', '小明为了避开模拟淹没区而选 B。哪条证据最能支持这个理由？'),
      options: [words('B sits outside the striped area and has flood data', 'B 有洪水数据，且位于斜线区之外'), words('B is on the western side of the map', 'B 在地图西侧'), words('B is reached by more than one road', '有不止一条道路通往 B')],
      explain: words('The flood map has data for B and shows it outside the striped area. Use the other layers to check how many people live nearby and how to get there.', '洪水图层有 B 站点的数据，B 在斜线区之外。还可以用人口图层看附近住着多少人，用道路图层看怎样到达。')
    },
    {
      q: words('A bridge opened last year. Which detail helps decide if a map could show it?', '一座桥去年通车。地图的哪项信息能帮你判断它是否可能被画进去？'),
      options: [words('The date the road data were collected or updated', '道路数据的采集或更新日期'), words('The brightness of the road lines', '道路线条的亮度'), words('The number of colors in the legend', '图例用了多少种颜色')],
      explain: words('A map based on older road data may miss new bridges. Record the source and date.', '较旧的道路数据可能漏掉新桥。使用地图时要记下来源和日期。')
    }
  ].map(item => ({ ...item, answer: 0 }));

  prepareMap();
  makeControls();
  Lab.quiz(quizHost, quiz, { count: quiz.length });
  const quizFeedback = $('.feedback', quizHost);
  quizFeedback.setAttribute('role', 'status');
  $('.explain', quizHost).id = 'quiz-explanation';
  $('.qnext', quizHost).setAttribute('aria-describedby', 'quiz-explanation');
  const quizQuestion = $('.qtext', quizHost);
  quizQuestion.tabIndex = -1;
  quizHost.addEventListener('click', event => {
    // The shared quiz disables the options after an answer and replaces them on Next.
    if (event.target.closest('.opt')) $('.qnext', quizHost).focus();
    if (event.target.closest('.qnext')) quizQuestion.focus();
  });

  const worked = words(
    `A sits in the striped area. Its circle holds ${plans.A.count} dots, or about ${number(plans.A.count * 100, 'en')} residents. B sits outside the stripes. Its circle holds ${plans.B.count} dots, or about ${number(plans.B.count * 100, 'en')} residents.`,
    `A 在斜线区内。它的圆内有 ${plans.A.count} 个点，约代表 ${number(plans.A.count * 100, 'zh')} 名居民。B 在本次模拟淹没区外。它的圆内有 ${plans.B.count} 个点，约代表 ${number(plans.B.count * 100, 'zh')} 名居民。`
  );
  const detour = words(
    `With the north bridge open, the shortest route to B is ${routeText('B', false, 'en')}. Closing it sends the route across the south bridge, making it ${routeText('B', true, 'en')}.`,
    `北桥开放时，通往 B 的最短路程是 ${routeText('B', false, 'zh')}。北桥关闭后，最短路线绕经南桥，路程变为 ${routeText('B', true, 'zh')}。`
  );
  Lab.onLang(() => {
    buttons.setAttribute('aria-label', L(labels.sites));
    $('#pin-tools').setAttribute('aria-label', L(labels.pins));
    $('#lagoon-photo').alt = L(labels.photoAlt);
    const { enHtml, zhHtml } = $('.map-hero h1').dataset;
    const heading = L(words(enHtml, zhHtml)).replace(/<[^>]+>/g, '');
    document.title = heading + ' · ' + L(Lab.UI.home);
    $('.lab-footer > p').textContent = L(labels.curriculum);
    for (const [control, term] of [['.lab-theme', Lab.UI.theme], ['.lab-voice', labels.voice]]) {
      const button = $(control);
      button.title = L(term);
      button.setAttribute('aria-label', L(term));
    }
    for (const id of keys) {
      $('label[for="opacity-' + id + '"]').textContent = L(layerNames[id]);
      renderOpacity(id);
      $('[data-pin="' + id + '"]').textContent = L(layerNames[id]);
    }
    $$('[data-legend]').forEach(node => { node.textContent = L(legends[node.dataset.legend]); });
    [...$('#next-layer').options].forEach((option, i) => { option.textContent = L(followUp[i]); });
    $('#worked-example').textContent = L(worked);
    $('#worked-detour').textContent = L(detour);
    $('#alignment-value').textContent = L(percent(state.alignment));
    updateReplayLabel();
    renderScale();
    showRoute(state.site);
    renderReadout();
    renderBrief();
  });
  $('#read-map').addEventListener('click', () => {
    const parts = [labels.read, mapSummary(state.site, state.bridgeClosed), bridgeState(state.bridgeClosed)];
    const lang = Lab.lang;
    function speakNext(i) {
      if (i < parts.length) Lab.speak(parts[i][lang], { lang, onend: ok => { if (ok && Lab.lang === lang) speakNext(i + 1); } });
    }
    speakNext(0);
  });

  const bilingualRows = items => items.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  Lab.readAll(() => {
    const staticText = $$('main [data-zh], main [data-zh-html]').map(node => words(
      node.dataset.en ?? node.dataset.enHtml?.replace(/<[^>]+>/g, ''),
      node.dataset.zh ?? node.dataset.zhHtml.replace(/<[^>]+>/g, '')
    ));
    const sectionNames = $$('main [data-nav]').map(({ dataset }) => words(dataset.nav, dataset.navZh));
    const siteTexts = Object.keys(sites).flatMap(id => [
      words(id, id),
      words(siteLabel(id, 'en'), siteLabel(id, 'zh')),
      briefTitle(id),
      ...keys.map(key => evidence(id, key, false)),
      evidence(id, 'roads', true),
      ...[false, true].flatMap(closed => [
        words(routeText(id, closed, 'en'), routeText(id, closed, 'zh')),
        mapSummary(id, closed)
      ]),
      words(approx(plans[id].count * 100, 'en'), approx(plans[id].count * 100, 'zh'))
    ]);
    return bilingualRows([
      ...staticText, ...sectionNames, ...Object.values(labels), ...Object.values(legends), ...Object.values(layerNames),
      ...followUp, ...followUp.slice(1).map((_, i) => followUpText(i + 1)), ...siteTexts,
      ...Array.from({ length: 101 }, (_, i) => percent(i)),
      ...Array.from({ length: 5 }, (_, i) => words(meters(i * 500, 'en'), meters(i * 500, 'zh'))),
      worked, detour, words('finnish eye', 'finnish eye'), words('CC BY-SA 2.0', 'CC BY-SA 2.0')
    ]);
  });
  if (Lab.collectAll) {
    const { q, right, wrong, nextQ, again, done } = Lab.UI;
    const total = quiz.length;
    const fill = (template, value, index) => words(
      template.en.replace(value, index).replace('{t}', total),
      template.zh.replace(value, index).replace('{t}', total)
    );
    Lab.registerPool(bilingualRows([
      ...quiz.flatMap(item => [item.q, ...item.options, item.explain,
        words(wrong.en + item.options[item.answer].en, wrong.zh + item.options[item.answer].zh)]),
      right, nextQ, again,
      ...Array.from({ length: total }, (_, i) => fill(q, '{n}', i + 1)),
      ...Array.from({ length: total + 1 }, (_, i) => fill(done, '{s}', i))
    ]));
  }

  setAlignment(100);
  if (!reducedMotion.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      if (!reducedMotion.matches && state.alignment === 100) replay();
    }, { threshold: .15 });
    observer.observe(frame);
  }
})();
