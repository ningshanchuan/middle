(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const pair = (en, zh) => ({ en, zh });
  const { L } = Lab;
  const shipmentTonnes = 10;
  const routeData = {
    ore: {
      cargo: pair('Iron ore', '铁矿石'),
      chain: pair('Mine → Port → Overseas market', '矿区 → 港口 → 海外市场'),
      color: '#ffae8b',
      stops: [
        [pair('Pilbara', '皮尔巴拉'), pair('Rich iron ore deposits are concentrated in the Pilbara in northwestern Australia. Mount Whaleback is an open-pit mine there.', '澳大利亚西北部的皮尔巴拉一带集中了大量铁矿藏。芒特惠尔巴克露天矿就在这里。')],
        [pair('Port Hedland', '黑德兰港'), pair('Trains bring ore from the Newman mining area. At the port, equipment moves it from stockpiles into ships.', '火车把纽曼矿区的矿石运到港口。装船设备再把堆场里的矿石运进船舱。')],
        [pair('China', '中国'), pair('China buys Australian iron ore. Steelmakers use it to make steel for products such as rails and bridges.', '中国购买澳大利亚铁矿石。钢铁厂用它炼钢，钢材可用来造铁轨和桥梁。')]
      ],
      inland: [[119.68, -23.36], [119.44, -22.65], [119.05, -21.84], [118.74, -21.08], [118.57, -20.31]],
      sea: [[118.57, -20.31], [118.3, -19.1], [117.4, -17.2], [116.55, -13.6], [115.82, -9.4], [115.77, -8.49], [116.25, -7], [117.5, -5.2], [118.7, -2], [119.3, 2], [118.4, 6.5], [116.85, 12.4], [115.7, 17.9], [114.45, 20.6], [113.9, 22.1]],
      badgeOffsets: [[19, 15], [-20, -8], [18, 5]],
      values: { 2024: 124549, 2025: 120830 }
    },
    wheat: {
      cargo: pair('Wheat', '小麦'),
      chain: pair('Wheat fields → Port → Overseas market', '麦田 → 港口 → 海外市场'),
      color: '#f7d879',
      stops: [
        [pair('Wheatbelt', '小麦带'), pair('Western Australia’s Wheatbelt lies in the southwest. Its broad fields get rain during the cooler growing season.', '西澳大利亚州西南部的小麦带有大片农田。当地气候凉爽时进入生长季，降雨为小麦供水。')],
        [pair('Kwinana', '奎纳纳'), pair('Trucks and trains carry grain to Kwinana’s terminal. Silos store the grain until loaders pour it into ships.', '卡车和火车把粮食运到奎纳纳的码头。粮食暂存在筒仓里，再由装船机送入船舱。')],
        [pair('Indonesia', '印度尼西亚'), pair('Indonesia buys Australian wheat. Mills can grind wheat into flour for foods such as noodles.', '印度尼西亚购买澳大利亚小麦。面粉厂把小麦磨成面粉，可用来做面条等食品。')]
      ],
      inland: [[118.15, -32.67], [117.44, -32.57], [116.52, -32.38], [115.75, -32.23]],
      sea: [[115.75, -32.23], [114.5, -32.05], [111.8, -30.5], [109, -27.3], [106.65, -22.2], [104.78, -16.2], [104.33, -11.5], [104.84, -8.23], [105.84, -6.1], [106.34, -5.57], [106.85, -5.84]],
      badgeOffsets: [[19, 14], [-19, 12], [-15, 13]],
      values: { 2024: 8435, 2025: 9881 }
    }
  };

  const questions = [
    {
      q: pair('Where is the Pilbara iron ore region?', '皮尔巴拉铁矿产区位于哪里？'),
      options: [pair('Northwestern Australia', '澳大利亚西北部'), pair('The southwestern Wheatbelt', '西南部小麦带'), pair('Indonesia', '印度尼西亚'), pair('Eastern Australia', '澳大利亚东部')],
      answer: 0,
      explain: pair('The Pilbara is in northwestern Australia. Its rich iron ore deposits support a mining industry.', '皮尔巴拉位于澳大利亚西北部。当地丰富的铁矿藏为采矿业提供了条件。')
    },
    {
      q: pair('Which condition helps explain why wheat grows in southwestern Australia?', '澳大利亚西南部适合种小麦，部分原因是什么？'),
      options: [pair('Deep water at the docks', '码头海水深'), pair('Iron ore close to the surface', '地表附近有铁矿'), pair('Broad farmland and cool-season rain', '大片农田和凉爽季节的降雨'), pair('A long sea voyage', '海上航程长')],
      answer: 2,
      explain: pair('Broad fields give farms room to plant. Rain in the cooler growing season supplies water.', '大片农田提供了种植空间，凉爽生长季的降雨为小麦供水。')
    },
    {
      q: pair('Which example route starts at a mine and uses Port Hedland?', '哪条示意路线从矿山出发，经过黑德兰港？'),
      options: [pair('Wheatbelt → Port Hedland → Indonesia', '小麦带 → 黑德兰港 → 印度尼西亚'), pair('Pilbara → Port Hedland → China', '皮尔巴拉 → 黑德兰港 → 中国'), pair('Pilbara → Kwinana → Indonesia', '皮尔巴拉 → 奎纳纳 → 印度尼西亚'), pair('Wheatbelt → Kwinana → China', '小麦带 → 奎纳纳 → 中国')],
      answer: 1,
      explain: pair('Ore from the Newman mining area in the Pilbara goes by rail to Port Hedland. China is a documented market.', '皮尔巴拉纽曼矿区的矿石经铁路运到黑德兰港。贸易资料显示，中国购买澳大利亚铁矿石。')
    },
    {
      q: pair('What does Australia’s trade table tell us about the two goods in 2025?', '澳大利亚贸易表中的 2025 年数据说明了什么？'),
      options: [pair('Each ore ship carried more tonnes than each wheat ship.', '每艘矿石船都比每艘小麦船装得重。'), pair('Australia’s whole economy grew by the same amount.', '澳大利亚整个经济也增长了同样的金额。'), pair('Both goods went to one country.', '两种货物都运往同一个国家。'), pair('Iron ore and concentrates had the higher export value.', '铁矿石及精矿的出口额更高。')],
      answer: 3,
      explain: pair('Both bars use the same year and Australian dollars. They compare export value. Weight requires tonnage data.', '两条柱使用同一年的数据，单位都是澳元，可以比较出口额。要比较重量，还得查吨数。')
    },
    {
      q: pair('A 10-tonne load goes from A$300 to A$400 per tonne. What changes?', '一批小麦重 10 吨，每吨从 300 澳元涨到 400 澳元。哪项发生了变化？'),
      options: [pair('Its weight rises to 40 tonnes.', '小麦增重到 40 吨。'), pair('Its total value rises to A$4,000.', '总价涨到 4,000 澳元。'), pair('Its weight falls to 4 tonnes.', '小麦减重到 4 吨。'), pair('Its total value stays at A$3,000.', '总价仍是 3,000 澳元。')],
      answer: 1,
      explain: pair('Multiply 10 tonnes by 400 Australian dollars per tonne. The price changes and the weight stays at 10 tonnes.', '用 10 吨乘以每吨 400 澳元，得到 4,000 澳元。单价变了，重量仍是 10 吨。')
    },
    {
      q: pair('Which evidence could confirm the route taken by a specific wheat ship?', '要确认某艘小麦运输船走过的路线，哪种证据最合适？'),
      options: [pair('That ship’s voyage records', '这艘船的航行记录'), pair('A map of Australian wheat production', '澳大利亚小麦产区图'), pair('Indonesia’s national wheat import total', '印度尼西亚全国小麦进口总量'), pair('A sketch linking a port to Indonesia', '一张把港口和印度尼西亚连起来的示意图')],
      answer: 0,
      explain: pair('A voyage record tracks the vessel. Trade totals by country show who traded. A sketch illustrates a possible route.', '航行记录可以追踪这艘船。按国家汇总的贸易数据说明买卖双方。示意图画的是一种可能的路线。')
    },
    {
      q: pair('How can specializing in wheat encourage trade?', '专业化种植小麦怎样促进贸易？'),
      options: [pair('Every region has the same growing conditions.', '每个地区都有相同的种植条件。'), pair('Ports set the amount of rain that falls.', '港口决定降雨量。'), pair('Growers sell wheat to buyers who need it.', '种植者把小麦卖给有需要的买家。'), pair('Growers have to produce every other good they use.', '种植者必须自己生产所需的其他所有商品。')],
      answer: 2,
      explain: pair('Specialized producers can sell to more customers. Overseas buyers gain another source of a good they need.', '专业化生产者可以接触更多客户。海外买家也多了一个获得所需商品的渠道。')
    },
    {
      q: pair('Wheat export value rose from 2024 to 2025. What might explain the rise if the weight stayed the same?', '2024 到 2025 年，小麦出口额上升。假如出口量没变，什么能解释出口额上升？'),
      options: [pair('A shorter label on the map', '地图上的地名缩短了'), pair('A higher price per tonne', '每吨小麦的价格提高了'), pair('Using the same Australian dollar unit', '采用相同的澳元单位'), pair('A lower price and the same tonnage', '单价下降，吨数相同')],
      answer: 1,
      explain: pair('Higher prices can lift export value with the same tonnage. Check price and weight records to see what changed.', '吨数相同，价格上涨也能提高出口额。要弄清原因，需要查看价格和重量记录。')
    }
  ];

  const labels = {
    pause: pair('Pause motion', '暂停动画'),
    play: pair('Play motion', '播放动画'),
    move: [pair('Source to port', '产地到港口'), pair('Port to market', '港口到市场')],
    atStop: [pair('At the source', '位于产地'), pair('At the port', '已到港口'), pair('At the overseas market', '已到海外市场')],
    reading: pair('Reading aloud…', '正在朗读……'),
    noVoice: pair('Browser speech is unavailable.', '浏览器暂时无法朗读。')
  };
  const atlas = $('.atlas');
  const stopButtons = $$('[data-stop]');
  const cargoButtons = $$('[data-cargo]');
  const journey = $('#journey');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const state = { cargo: 'ore', stop: 0, target: 0, marker: 0, engaged: false, paused: reducedMotion.matches, year: 2025 };
  const route = () => routeData[state.cargo];
  const update = (el, text) => {
    if (el.dataset.rendered === text) return;
    el.dataset.rendered = text;
    el.textContent = text;
  };

  function renderRoute() {
    const cargo = route();
    atlas.dataset.activeCargo = state.cargo;
    cargoButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.cargo === state.cargo)));
    stopButtons.forEach((button, index) => {
      if (index === state.stop) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
      update(button.querySelector('strong'), L(cargo.stops[index][0]));
    });
    update($('#route-chain'), L(cargo.chain));
    const [name, description] = cargo.stops[state.stop];
    update($('#stop-title'), L(name));
    update($('#stop-detail'), L(description));
    update($('#motion-text'), L(state.paused ? labels.play : labels.pause));
    $('#motion-icon').textContent = state.paused ? '▶' : 'Ⅱ';

    const position = state.target;
    const leg = state.stop;
    const progress = position % 100;
    const percent = Lab.lang === 'zh' ? `已走 ${progress}%` : `${progress}% along`;
    const readout = progress ? `${L(labels.move[leg])} · ${percent}` : `${L(labels.atStop[leg])} · ${L(name)}`;
    update($('#journey-position'), readout);
    journey.setAttribute('aria-valuetext', readout);
  }

  const map = $('#trade-map');
  const mapStage = $('.map-stage');
  const ctx = map.getContext('2d');
  const backdrop = document.createElement('canvas');
  const bg = backdrop.getContext('2d');
  const mapLabels = $$('[data-map-point]').map(label => [label, label.dataset.mapPoint.split(',').map(Number)]);
  let width = 0, height = 0, frame = 0, lastFrame = 0, elapsed = 0, visible = true;
  let tracks = {};

  function project([lon, lat]) {
    const vertical = (height - 12) / 74;
    const horizontal = Math.min(width / 56, vertical * 1.18);
    return [width / 2 + (lon - 127) * horizontal, height / 2 - (lat + 8) * vertical];
  }

  function makeTrack(coordinates) {
    const points = coordinates.map(project);
    const distances = [0];
    for (let i = 1; i < points.length; i++) {
      distances.push(distances[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
    }
    return { points, distances, length: distances.at(-1) };
  }

  function locate(track, fraction) {
    const distance = fraction * track.length;
    const i = Math.max(1, track.distances.findIndex(d => d >= distance));
    const [ax, ay] = track.points[i - 1];
    const [bx, by] = track.points[i];
    const t = (distance - track.distances[i - 1]) / (track.distances[i] - track.distances[i - 1]);
    return [ax + (bx - ax) * t, ay + (by - ay) * t, Math.atan2(by - ay, bx - ax)];
  }

  function trace(context, points) {
    context.moveTo(...points[0]);
    for (const point of points.slice(1)) context.lineTo(...point);
  }

  function drawBackdrop() {
    const water = bg.createRadialGradient(width * .49, height * .46, 5, width * .48, height * .5, width * .66);
    water.addColorStop(0, '#1c5960');
    water.addColorStop(.58, '#103f4d');
    water.addColorStop(1, '#072933');
    bg.fillStyle = water;
    bg.fillRect(0, 0, width, height);

    bg.beginPath();
    for (let lon = 70; lon <= 180; lon += 10) trace(bg, [project([lon, 37]), project([lon, -52])]);
    for (let lat = -50; lat <= 40; lat += 10) trace(bg, [project([60, lat]), project([195, lat])]);
    bg.strokeStyle = '#c0e2d626';
    bg.lineWidth = 1;
    bg.stroke();

    const terrain = bg.createLinearGradient(0, 0, width * .8, height);
    terrain.addColorStop(0, '#668177');
    terrain.addColorStop(.56, '#315e5d');
    terrain.addColorStop(1, '#69745a');
    bg.beginPath();
    for (const ring of window.ExportCoastlines) {
      trace(bg, ring.map(project));
      bg.closePath();
    }
    bg.fillStyle = terrain;
    bg.fill('evenodd');
    bg.strokeStyle = '#a3bfb380';
    bg.lineWidth = 1;
    bg.stroke();

    bg.save();
    bg.clip('evenodd');
    // Same dot grid as before, drawn once into a 15 px tile and filled as a pattern
    // (thousands of clipped fillRect calls stalled software-rendered canvases).
    const dots = document.createElement('canvas');
    dots.width = dots.height = 15;
    const dotContext = dots.getContext('2d');
    dotContext.fillStyle = '#d8e2ac18';
    for (let y = 2; y < 15; y += 5) {
      for (let x = 2 + y % 3; x < 15; x += 5) dotContext.fillRect(x, y, 1, 1);
    }
    bg.fillStyle = bg.createPattern(dots, 'repeat');
    bg.fillRect(0, 0, width, height);
    for (const [lon, lat, rx, ry, color] of [[118.8,-23.8,4.1,2.5,'#a85d4770'],[117.6,-31.9,2.4,4.2,'#caa85468']]) {
      const [x, y] = project([lon, lat]);
      const [edgeX, edgeY] = project([lon + rx, lat - ry]);
      bg.beginPath();
      bg.ellipse(x, y, edgeX - x, edgeY - y, 0, 0, Math.PI * 2);
      bg.fillStyle = color;
      bg.fill();
      bg.strokeStyle = '#fae8b166';
      bg.setLineDash([2, 3]);
      bg.stroke();
    }
    bg.restore();
  }

  function drawTrack(track, key, active, inland) {
    ctx.lineWidth = active ? 6 : 4;
    ctx.strokeStyle = '#082630aa';
    ctx.beginPath();
    trace(ctx, track.points);
    ctx.stroke();
    ctx.globalAlpha = active ? .9 : .58;
    ctx.lineWidth = active ? 2.5 : 1.6;
    ctx.strokeStyle = routeData[key].color;
    ctx.setLineDash(inland ? [] : key === 'ore' ? [7, 5] : [2, 5]);
    ctx.beginPath();
    trace(ctx, track.points);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  }

  function drawBadge(point, offset, color, number, selected) {
    const [x, y] = point, [dx, dy] = offset;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    trace(ctx, [[x, y], [x + dx, y + dy]]);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + dx, y + dy, selected ? 11 : 9, 0, Math.PI * 2);
    ctx.fillStyle = selected ? color : '#123641';
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = selected ? '#112d32' : '#f1f6ef';
    ctx.font = 'bold 14px system-ui';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(number, x + dx, y + dy + .5);
  }

  function drawCargo(point, key, mode, active) {
    const [x, y, heading] = point;
    const { color } = routeData[key];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(heading);
    ctx.globalAlpha = active ? 1 : .78;
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#092e3a';
    ctx.fillStyle = color;
    ctx.beginPath();
    if (mode === 'ship') {
      ctx.strokeStyle = active ? '#bce8e696' : '#a3dfda66';
      ctx.moveTo(-12, -3);
      ctx.quadraticCurveTo(-17, -2, -23, -5);
      ctx.moveTo(-12, 3);
      ctx.quadraticCurveTo(-17, 2, -23, 5);
      ctx.stroke();
      ctx.beginPath();
      ctx.strokeStyle = '#092e3a';
      ctx.fillStyle = '#f0efdb';
      trace(ctx, [[-12,-4.5], [7,-4.5], [13,0], [7,4.5], [-12,4.5]]);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = color;
      for (let hold = -7; hold <= 5; hold += 6) {
        ctx.beginPath();
        if (key === 'ore') trace(ctx, [[hold - 2.6, 0], [hold, -2.9], [hold + 2.6, 0], [hold, 2.9]]);
        else ctx.ellipse(hold, 0, 2.6, 1.7, -.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (key === 'ore') {
      trace(ctx, [[-5,0], [0,-4.3], [5,0], [0,4.3]]);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.ellipse(0, 0, 5, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawMap() {
    if (!width) return;
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(backdrop, 0, 0, width, height);
    ctx.lineJoin = ctx.lineCap = 'round';
    const keys = state.cargo === 'ore' ? ['wheat', 'ore'] : ['ore', 'wheat'];
    for (const key of keys) {
      const active = key === state.cargo;
      const { inland, sea, stops } = tracks[key];
      const { color, badgeOffsets } = routeData[key];
      drawTrack(inland, key, active, true);
      drawTrack(sea, key, active, false);
      for (const gap of [0, .21, .42]) {
        drawCargo(locate(inland, (.22 + elapsed / 4 + gap) % 1), key, 'land', active);
      }
      const phase = key === 'ore' ? .17 : .43;
      for (const gap of [0, .47]) {
        drawCargo(locate(sea, (phase + elapsed / 13 + gap) % 1), key, 'ship', active);
      }
      if (active) {
        stops.forEach((point, index) => drawBadge(point, badgeOffsets[index], color, index + 1, index === state.stop));
        if (state.engaged) {
          const moving = state.marker < 100 ? locate(inland, state.marker / 100) : locate(sea, (state.marker - 100) / 100);
          const [x, y] = moving;
          ctx.beginPath();
          ctx.arc(x, y, 10, 0, Math.PI * 2);
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#fff9db';
          ctx.stroke();
          drawCargo(moving, key, state.marker > 100 ? 'ship' : 'land', true);
        }
      }
    }
  }

  function tick(time) {
    frame = 0;
    const step = lastFrame ? Math.min(48, time - lastFrame) / 1000 : 1 / 60;
    elapsed += step;
    lastFrame = time;
    const remaining = state.target - state.marker;
    state.marker += Math.abs(remaining) < .15 ? remaining : remaining * (1 - Math.exp(-12 * step));
    drawMap();
    syncFrame();
  }

  function syncFrame() {
    if (!visible || document.hidden || state.paused) {
      cancelAnimationFrame(frame);
      frame = lastFrame = 0;
      return;
    }
    if (!frame) frame = requestAnimationFrame(tick);
  }

  function positionLabels() {
    for (const [label, coordinates] of mapLabels) {
      const [x, y] = project(coordinates);
      const margin = label.offsetWidth / 2 + 5;
      label.style.left = `${Math.max(margin, Math.min(width - margin, x))}px`;
      label.style.top = `${y}px`;
    }
  }

  function resizeMap() {
    width = mapStage.clientWidth;
    height = mapStage.clientHeight;
    if (!width || !height) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    map.width = backdrop.width = Math.round(width * dpr);
    map.height = backdrop.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    bg.setTransform(dpr, 0, 0, dpr, 0, 0);
    tracks = Object.fromEntries(Object.entries(routeData).map(([key, data]) => {
      const inland = makeTrack(data.inland);
      const sea = makeTrack(data.sea);
      return [key, { inland, sea, stops: [inland.points[0], sea.points[0], sea.points.at(-1)] }];
    }));
    positionLabels();
    drawBackdrop();
    drawMap();
  }

  function moveTo(position, snap = false) {
    state.engaged = true;
    state.target = position;
    state.stop = Math.min(2, Math.floor(position / 100));
    if (snap || state.paused) state.marker = position;
    journey.value = position;
    renderRoute();
    drawMap();
  }

  function toggleMotion(paused) {
    state.paused = paused;
    if (paused) state.marker = state.target;
    renderRoute();
    drawMap();
    syncFrame();
  }

  cargoButtons.forEach(button => button.addEventListener('click', () => {
    if (state.cargo === button.dataset.cargo) return;
    state.cargo = button.dataset.cargo;
    moveTo(0, true);
  }));
  stopButtons.forEach(button => button.addEventListener('click', () => moveTo(Number(button.dataset.stop) * 100)));
  journey.addEventListener('input', () => moveTo(Number(journey.value), true));
  $('#motion').addEventListener('click', () => toggleMotion(!state.paused));
  reducedMotion.addEventListener('change', event => toggleMotion(event.matches));
  document.addEventListener('visibilitychange', syncFrame);
  new ResizeObserver(resizeMap).observe(mapStage);
  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    syncFrame();
  }).observe(mapStage);

  const [oreBar, wheatBar] = $$('[data-bar]');
  const price = $('#price');
  const grain = $('.grain-load');
  for (let tonne = 0; tonne < shipmentTonnes; tonne++) grain.append(document.createElement('span'));
  const format = (value, digits = 0) => new Intl.NumberFormat(Lab.lang, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
  const currentValues = () => [routeData.ore.values[state.year], routeData.wheat.values[state.year]];
  function spokenValues() {
    const [ore, wheat] = currentValues();
    const [oreValue, wheatValue] = [ore, wheat].map(value => format(value / 1000, 3));
    const ratio = format(ore / wheat, 1);
    return Lab.lang === 'zh'
      ? `${state.year} 年，铁矿石及精矿 ${oreValue} 十亿澳元。小麦 ${wheatValue} 十亿澳元。前者约为后者的 ${ratio} 倍。`
      : `${state.year}. Iron ore and concentrates, ${oreValue} billion Australian dollars. Wheat, ${wheatValue} billion Australian dollars. About ${ratio} times as much for iron ore and concentrates.`;
  }

  function renderValues() {
    $$('[data-year]').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.year) === state.year)));
    const [ore, wheat] = currentValues();
    [oreBar, wheatBar].forEach((row, index) => {
      const value = [ore, wheat][index];
      row.querySelector('output').textContent = format(value / 1000, 3);
      row.querySelector('.export-bar').style.setProperty('--fill', `${value / 1300}%`);
    });
    const ratio = format(ore / wheat, 1);
    $('#trade-ratio').textContent = Lab.lang === 'zh' ? `约 ${ratio} 倍` : `≈ ${ratio}×`;
  }

  function renderPrice() {
    const perTonne = format(Number(price.value));
    const load = format(Number(price.value) * shipmentTonnes);
    $('#price-per-tonne').textContent = Lab.lang === 'zh' ? `${perTonne} 澳元` : `A$${perTonne}`;
    $('#load-value').textContent = Lab.lang === 'zh' ? `${load} 澳元` : `A$${load}`;
    $('#price-bar').style.setProperty('--fill', `${price.value / price.max * 100}%`);
    price.setAttribute('aria-valuetext', Lab.lang === 'zh'
      ? `每吨 ${perTonne} 澳元，总价 ${load} 澳元`
      : `${perTonne} Australian dollars per tonne. ${load} Australian dollars total.`);
  }

  let speechRequest = 0;
  function clearSpeechStatus() {
    speechRequest++;
    $$('.speech-status').forEach(status => { status.textContent = ''; });
    return speechRequest;
  }

  function speakLive(text, status) {
    const request = clearSpeechStatus();
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      status.textContent = L(labels.noVoice);
      return;
    }
    Lab.stopSpeech();
    const utterance = new SpeechSynthesisUtterance(text);
    const lang = Lab.lang;
    utterance.lang = lang === 'zh' ? 'zh-CN' : 'en-US';
    const voice = Lab.voiceFor(lang);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    }
    utterance.rate = Lab.speakRate();
    utterance.addEventListener('start', () => {
      if (request === speechRequest) status.textContent = L(labels.reading);
    });
    utterance.addEventListener('end', () => {
      if (request === speechRequest) status.textContent = '';
    });
    utterance.addEventListener('error', event => {
      if (request !== speechRequest) return;
      status.textContent = ['canceled', 'interrupted'].includes(event.error) ? '' : L(labels.noVoice);
    });
    window.speechSynthesis.speak(utterance);
  }

  function stopSpeech(data, index, lang) {
    const [name] = data.stops[index];
    return lang === 'zh' ? `${data.cargo.zh}。${name.zh}。` : `${data.cargo.en}. ${name.en}.`;
  }

  $('#read-stop').addEventListener('click', () => {
    const text = stopSpeech(route(), state.stop, Lab.lang);
    if (Lab.recordingUrl(text, Lab.lang)) {
      clearSpeechStatus();
      Lab.speak(text);
    } else {
      speakLive(text, $('#stop-speech-status'));
    }
  });
  $('#read-values').addEventListener('click', () => speakLive(spokenValues(), $('#value-speech-status')));
  $('#read-price').addEventListener('click', () => {
    const amount = Number(price.value);
    speakLive(Lab.lang === 'zh'
      ? `十吨小麦，每吨 ${amount} 澳元，总价 ${amount * shipmentTonnes} 澳元。`
      : `Ten tonnes of wheat, at ${amount} Australian dollars per tonne. Total, ${amount * shipmentTonnes} Australian dollars.`,
    $('#price-speech-status'));
  });
  $$('[data-year]').forEach(button => button.addEventListener('click', () => {
    state.year = Number(button.dataset.year);
    renderValues();
    $('#chart-update').textContent = spokenValues();
  }));
  price.addEventListener('input', renderPrice);

  const evidence = $$('[data-evidence]');
  evidence.forEach(button => button.addEventListener('click', () => {
    evidence.forEach(other => {
      const selected = other === button;
      other.setAttribute('aria-pressed', String(selected));
      document.getElementById(other.getAttribute('aria-controls')).hidden = !selected;
    });
  }));

  // Preview pages can be opened directly while their catalog entry is still marked Coming Soon.
  const breadcrumb = $('.lab-nav .crumb');
  const catalogTopic = Lab.subject?.all?.find(topic => topic.id === document.body.dataset.topic);
  if (breadcrumb && !breadcrumb.querySelector('.t') && catalogTopic) {
    const tail = document.createElement('span');
    const title = document.createElement('span');
    tail.className = 't';
    title.dataset.zh = catalogTopic.zh;
    title.textContent = catalogTopic.en;
    tail.append('/ ', title);
    breadcrumb.append(tail);
    Lab.translate(tail);
  }

  const quiz = $('#quiz');
  Lab.quiz(quiz, questions, { count: questions.length });
  const nextQuestion = $('#quiz .qnext');
  const questionText = $('#quiz .qtext');
  questionText.tabIndex = -1;
  $('#quiz .feedback').setAttribute('role', 'status');
  $('#quiz .explain').id = 'quiz-explanation';
  nextQuestion.setAttribute('aria-describedby', 'quiz-explanation');
  quiz.addEventListener('click', event => {
    if (event.target.closest('.opt')) nextQuestion.focus({ preventScroll: true });
    if (event.target === nextQuestion) questionText.focus();
  });

  const languages = ['en', 'zh'];
  const bilingualRows = entries => entries.flatMap(entry => languages.flatMap(lang =>
    Lab.paragraphClips(entry[lang].trim(), lang).map(text => [text, lang])));
  const markup = document.createElement('template');
  function staticText(node, lang) {
    if (node.nodeType === 3) return node.textContent;
    if (node.nodeType !== 1 || node.matches('[aria-hidden="true"],[data-noread],rt,rp')) return '';
    if (node.hasAttribute('data-zh-html')) {
      markup.innerHTML = lang === 'zh' ? node.dataset.zhHtml : node.dataset.enHtml;
      return [...markup.content.childNodes].map(child => child.textContent).join('');
    }
    if (node.hasAttribute('data-zh')) return lang === 'zh' ? node.dataset.zh : node.dataset.en;
    return [...node.childNodes].map(child => staticText(child, lang)).join('');
  }
  const staticRows = $$('main [data-zh], main [data-zh-html], main figcaption, .exhibit-details p, #evidence-market p')
    .filter(element => !element.closest('[data-noread]'))
    .map(element => pair(staticText(element, 'en'), staticText(element, 'zh')))
    .filter(entry => entry.en?.trim() && entry.zh?.trim());
  const routeRows = Object.values(routeData).flatMap(data => [
    data.cargo, data.chain, ...data.stops.flat(),
    ...data.stops.map((_, index) => pair(stopSpeech(data, index, 'en'), stopSpeech(data, index, 'zh')))
  ]);
  const altRows = $$('[data-alt-zh]').map(image => pair(image.alt, image.dataset.altZh));
  const navLabels = [[$('.lab-voice'), pair('Read-aloud voice', '朗读声音')], [$('.lab-theme'), Lab.UI.theme]];
  Lab.readAll(() => bilingualRows([
    ...staticRows, ...altRows, ...routeRows, labels.pause, labels.play, labels.noVoice, labels.reading,
    ...labels.atStop, ...labels.move, pair('2024', '2024'), pair('2025', '2025')
  ]));
  if (Lab.collectAll) {
    const { q, right, wrong, nextQ, done, again } = Lab.UI;
    const total = questions.length;
    const withCount = (entry, count) => Object.fromEntries(languages.map(lang => [
      lang, entry[lang].replace('{t}', total).replace('{n}', count).replace('{s}', count)
    ]));
    const progress = questions.map((_, index) => withCount(q, index + 1));
    const scores = Array.from({ length: total + 1 }, (_, index) => withCount(done, index));
    const quizRows = questions.flatMap(question => {
      const answer = question.options[question.answer];
      return [question.q, ...question.options, question.explain, pair(wrong.en + answer.en, wrong.zh + answer.zh)];
    });
    Lab.registerPool(bilingualRows([...quizRows, ...progress, ...scores, right, nextQ, again]));
  }
  Lab.onLang(() => {
    // The shared translator restores this label before the motion state is applied.
    delete $('#motion-text').dataset.rendered;
    clearSpeechStatus();
    $('#chart-update').textContent = '';
    navLabels.forEach(([control, label]) => {
      if (!control) return;
      control.title = L(label);
      control.setAttribute('aria-label', L(label));
    });
    $$('.lab-lang [data-lang]').forEach(control => control.setAttribute('aria-pressed', String(control.dataset.lang === Lab.lang)));
    $$('[data-alt-zh]').forEach((image, index) => { image.alt = L(altRows[index]); });
    $$('[data-label-zh]').forEach(el => {
      el.dataset.labelEn ||= el.getAttribute('aria-label');
      el.setAttribute('aria-label', Lab.lang === 'zh' ? el.dataset.labelZh : el.dataset.labelEn);
    });
    renderRoute();
    renderValues();
    renderPrice();
    if (width) positionLabels();
  });
  resizeMap();
  syncFrame();
})();
