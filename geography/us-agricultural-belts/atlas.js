/* global Lab, AGRICULTURE_ATLAS */
(() => {
  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = (tag, attrs = {}) => {
    const element = document.createElementNS(svgNS, tag);
    for (const [name, value] of Object.entries(attrs)) element.setAttribute(name, value);
    return element;
  };
  const number = value => value.toLocaleString(Lab.lang === 'zh' ? 'zh-CN' : 'en-US');
  const crops = [
    { css: 'corn', name: pair('Corn', '玉米') },
    { css: 'wheat', name: pair('Wheat', '小麦') },
    { css: 'cotton', name: pair('Cotton', '棉花') }
  ];
  const counties = {
    story: pair('Story County, IA', '爱荷华州 · 斯托里县'),
    finney: pair('Finney County, KS', '堪萨斯州 · 芬尼县'),
    lubbock: pair('Lubbock County, TX', '得克萨斯州 · 拉伯克县'),
    cass: pair('Cass County, ND', '北达科他州 · 卡斯县'),
    whitman: pair('Whitman County, WA', '华盛顿州 · 惠特曼县')
  };
  const acreLabels = [
    pair('1–9,999', '1–9,999'), pair('10,000–49,999', '10,000–49,999'),
    pair('50,000–99,999', '50,000–99,999'), pair('100,000+', '100,000 及以上')
  ];
  const rainColors = ['#26433d', '#285b5e', '#2f7479', '#419296', '#61b3b3'];
  const rainLabels = [
    pair('Under 500', '低于 500'), pair('500–749', '500–749'),
    pair('750–999', '750–999'), pair('1,000–1,499', '1,000–1,499'), pair('1,500+', '1,500 及以上')
  ];
  const words = {
    cropKey: pair('Harvested acres per county in 2022 · same scale for all three crops', '2022 年各县收获面积（英亩）· 三种作物共用同一图例'),
    cropCaption: pair('Corn circles, wheat diamonds, and cotton squares light up across the map. Bigger marks mean more harvested land.', '圆点代表玉米，菱形代表小麦，方块代表棉花。符号越大，收获面积越大。'),
    emptyCrops: pair('All crop marks are hidden. Turn a crop back on to see where it clusters.', '作物符号已全部隐藏。重新打开一种作物，就能看到它集中在哪里。'),
    rainCaption: pair('Slide the divider to compare crop marks with long-term precipitation in the same places.', '拖动分界线，对照同一地点的作物和多年平均降水量。'),
    railCaption: pair('Trace rail corridors across growing areas. Open Ship wheat to build a route in Kansas.', '沿着铁路看它穿过哪些种植区。打开“运送小麦”，在堪萨斯州画出运输路线。'),
    routeCaption: pair('Follow the highlighted route across Kansas as you send the wheat by truck and train.', '用卡车和火车运送小麦时，留意地图上亮起的堪萨斯州路线。'),
    rainKey: pair('Average annual precipitation (mm) · 1991–2020', '1991—2020 年平均年降水量（毫米）'),
    rainGuide: pair('Each shade and pattern marks a range. County cards give values near the county centers.', '每种底色和纹理对应一个降水量区间。县卡片列出县中心附近的数值。'),
    railKey: pair('Selected rail corridors · FRA strategic network', '部分铁路干线 · 美国联邦铁路管理局战略铁路网'),
    noData: pair('Unavailable', '暂无数据'),
    farm: pair('Start at the model wheat farm in Finney County.', '从芬尼县的示意小麦农场出发。'),
    elevator: pair('The truck reaches Garden City. The elevator receives the wheat and can load it onto rail cars.', '卡车抵达加登城。粮库接收小麦，也能把它装上火车。'),
    delivered: pair('★ Wheat delivered to Hutchinson. A short truck trip connected to a longer rail route.', '★ 小麦已运到哈钦森。短途卡车运输接上了长途铁路。'),
    retryDrag: pair('Bring the load to the elevator icon. You can also use the truck button.', '把小麦拖到粮库图标上，也可以用卡车按钮运送。'),
    pivotStart: pair('Show starting position', '查看起始位置'),
    pivotTurn: pair('Show a full turn', '演示完整一圈')
  };
  const quiz = [
    {
      q: pair('Where do the largest groups of corn marks appear?', '大片较大的玉米符号主要出现在美国哪里？'),
      options: [pair('The Midwest', '中西部'), pair('The desert Southwest', '西南部沙漠地区'), pair('Southern Florida', '佛罗里达州南部')],
      answer: 0,
      explain: pair('Corn acreage is concentrated in the Midwest, including Iowa and Illinois.', '玉米收获面积集中在中西部，例如爱荷华州和伊利诺伊州。')
    }, {
      q: pair('Which pair matches the crop belts on the map?', '哪组作物和地区与地图上的农业带相符？'),
      options: [pair('Cotton in the Great Plains, wheat in the South', '大平原以棉花为主，南部以小麦为主'), pair('Wheat in the Great Plains, cotton in Texas and parts of the South', '大平原有小麦带，得克萨斯州和南部部分地区有棉花带'), pair('Corn in the Southwest, cotton in the Northwest', '西南部有玉米带，西北部有棉花带')],
      answer: 1,
      explain: pair('Wheat has major concentrations in the Plains. Texas and parts of the South have clusters of cotton.', '大平原有小麦集中分布区。得克萨斯州和南部部分地区有棉花集中分布区。')
    }, {
      q: pair('What does a larger corn circle tell you?', '一个较大的玉米圆点说明什么？'),
      options: [pair('More corn acres were harvested in that county.', '这个县的玉米收获面积较大。'), pair('Each acre produced more corn.', '这个县每英亩收获的玉米更多。'), pair('It rained more in that county.', '这个县的降水量更大。')],
      answer: 0,
      explain: pair('The legend measures total harvested acres in the county. Yield measures harvest per acre.', '图例表示全县的收获面积。单产才表示每英亩收获多少。')
    }, {
      q: pair('Why can substantial corn acreage appear in a drier county?', '为什么较干旱的县也可能有大片玉米田？'),
      options: [pair('Rail tracks add water to soil.', '铁路给土壤补水。'), pair('Corn grows without water.', '玉米生长不需要水。'), pair('Irrigation can supply water to some fields.', '灌溉能为部分农田供水。')],
      answer: 2,
      explain: pair('Irrigation can supply water where rain alone may fall short. Some farms in southwestern Kansas use groundwater.', '天然降水不足时可以灌溉。堪萨斯州西南部的一些农场使用地下水。')
    }, {
      q: pair('Finney County has substantial corn and wheat acreage. What does that illustrate?', '芬尼县有大片玉米田，也有大片麦田。这说明什么？'),
      options: [pair('A county can be part of overlapping crop belts.', '同一个县可以位于两个农业带的交叠区。'), pair('Every county grows the same amount of both crops.', '每个县的两种作物收获面积都相等。'), pair('Crop belts end exactly at county lines.', '农业带的边界正好沿着县界。')],
      answer: 0,
      explain: pair('A belt is a broad pattern of concentration. Several crops can be common in the same place.', '农业带反映的是大范围的集中分布。一个地方可以同时盛产几种作物。')
    }, {
      q: pair('How does the Garden City elevator connect the farm to other markets?', '加登城的粮库怎样帮助农户把小麦运到外地？'),
      options: [pair('By increasing the land area that gets harvested', '扩大农田的收获面积'), pair('By receiving grain from trucks and loading rail cars', '接收卡车运来的粮食，再装上火车'), pair('By changing local precipitation', '改变当地的降水量')],
      answer: 1,
      explain: pair('The elevator joins two parts of the journey. Trucks bring the grain in, and rail cars can carry it onward.', '粮库接上了两段运输路线。卡车把粮食送来，火车可以把它继续运往外地。')
    }, {
      q: pair('A farm harvests 300 bushels from six acres. What is its yield?', '一块 6 英亩的地收获了 300 蒲式耳粮食。单产是多少？'),
      options: [pair('300 bushels per acre', '每英亩 300 蒲式耳'), pair('6 bushels per acre', '每英亩 6 蒲式耳'), pair('50 bushels per acre', '每英亩 50 蒲式耳')],
      answer: 2,
      explain: pair('Divide 300 bushels by six acres to get 50 bushels per acre.', '用 300 蒲式耳除以 6 英亩，得到每英亩 50 蒲式耳。')
    }, {
      q: pair('Which evidence helps explain a shipment from a wheat-growing area?', '要解释一个小麦产区的粮食运输，哪组证据最有帮助？'),
      options: [pair('Wheat acreage, a grain elevator, and a rail connection', '小麦收获面积、粮库和相连的铁路'), pair('Cotton acreage and a temperature reading', '棉花收获面积和一次气温记录'), pair('County boundaries and the size of each county', '各县的边界和面积')],
      answer: 0,
      explain: pair('Wheat acreage shows where the crop grows. An elevator and railway show how it could travel onward.', '小麦收获面积能说明小麦在哪里种植。粮库和铁路能说明小麦可以怎样运走。')
    }
  ];

  Lab.ready(() => {
    const data = AGRICULTURE_ATLAS;
    const map = $('#atlas-map');
    const mask = $('#reveal-mask');
    const divider = $('#map-divider');
    const reveal = $('#reveal');
    const handle = $('#wipe-handle');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const selected = ['story', 'finney'];
    const shown = [true, true, true];
    let layer = 'crops', dock = 'compare';
    let routeStep = 0, routeAnimation = 0, routeProgress = 0, drag = null, missedDrop = false;

    $('#map-land').setAttribute('d', data.outline);
    $('#clip-outline').setAttribute('d', data.outline);
    $('#map-states').setAttribute('d', data.boundaries);
    $('#water-layer').append(svg('image', { href: 'us-agricultural-belts/precipitation.png', width: 960, height: 600 }));
    $('#rail-layer').append(svg('path', { d: data.rails }));
    const cropGroups = crops.map(() => svg('g'));
    for (const [crop, band, size, d] of data.groups) {
      const mark = svg('path', { d, class: 'crop-shape reveal', 'data-crop-shape': crop });
      mark.style.setProperty('--delay', `${band * 78 + size * 83 + crop * 135}ms`);
      cropGroups[crop].append(mark);
    }
    const sparks = ['story', 'cass', 'finney', 'whitman', 'lubbock'].map((id, i) => {
      const [cx, cy] = data.sites[id].xy;
      const spark = svg('circle', { cx, cy, r: 8, class: 'crop-spark' });
      spark.style.setProperty('--delay', `${i * .23 + .42}s`);
      return spark;
    });
    $('#crop-layer').append(...cropGroups, ...sparks);

    const updateReveal = () => {
      const position = layer === 'crops' ? 960 : +reveal.value * 9.6;
      $('#reveal-value').textContent = `${reveal.value}%`;
      reveal.setAttribute('aria-valuetext', `${reveal.value}%`);
      handle.style.setProperty('--wipe-position', `${reveal.value}%`);
      mask.setAttribute('width', position);
      divider.setAttribute('x1', position);
      divider.setAttribute('x2', position);
      divider.toggleAttribute('hidden', layer === 'crops' || +reveal.value === 0 || +reveal.value === 100);
    };
    const legendItem = (className, label, property, value) => {
      const item = document.createElement('span');
      item.className = 'scale-item';
      const swatch = document.createElement('i');
      swatch.className = className;
      swatch.setAttribute('aria-hidden', 'true');
      if (property) swatch.style.setProperty(property, value);
      item.append(swatch, L(label));
      return item;
    };
    function renderCaption() {
      const captions = { crops: shown.some(Boolean) ? words.cropCaption : words.emptyCrops, rain: words.rainCaption, rail: words.railCaption };
      $('#map-caption').textContent = L(dock === 'ship' && layer !== 'rain' ? words.routeCaption : captions[layer]);
    }
    function renderLayer() {
      map.dataset.layer = layer;
      $$('[data-layer]', $('.map-toolbar')).forEach(button => button.setAttribute('aria-pressed', button.dataset.layer === layer));
      $('#reveal-control').hidden = layer === 'crops';
      handle.hidden = layer === 'crops';
      renderCaption();
      $('#crop-legend-title').textContent = L(words.cropKey);
      $('#crop-legend').replaceChildren(...acreLabels.map((label, i) => legendItem('size-swatch', label, '--d', `${4 + i * 4}px`)));
      const legend = $('#overlay-legend');
      legend.hidden = layer === 'crops';
      if (layer === 'rain') {
        const title = document.createElement('p');
        title.textContent = L(words.rainKey);
        const guide = document.createElement('p');
        guide.textContent = L(words.rainGuide);
        const items = document.createElement('div');
        items.className = 'scale-key';
        items.append(...rainLabels.map((label, i) => legendItem(`rain-swatch rain-swatch-${i}`, label, '--swatch', rainColors[i])));
        legend.replaceChildren(title, items, guide);
      } else if (layer === 'rail') {
        legend.replaceChildren(legendItem('rail-swatch', words.railKey));
      }
      updateReveal();
    }
    $$('.map-toolbar button').forEach(button => button.addEventListener('click', () => {
      layer = button.dataset.layer;
      renderLayer();
    }));
    reveal.addEventListener('input', updateReveal);
    let wipeOffset = 0;
    handle.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      const bounds = map.getBoundingClientRect();
      wipeOffset = event.clientX - bounds.left - bounds.width * +reveal.value / 100;
      handle.setPointerCapture(event.pointerId);
    });
    handle.addEventListener('pointermove', event => {
      if (!handle.hasPointerCapture(event.pointerId)) return;
      const bounds = map.getBoundingClientRect();
      reveal.value = Math.round(100 * (event.clientX - bounds.left - wipeOffset) / bounds.width);
      updateReveal();
    });
    $$('.crop-filters button').forEach((button, i) => button.addEventListener('click', () => {
      shown[i] = !shown[i];
      cropGroups[i].toggleAttribute('hidden', !shown[i]);
      sparks.forEach(spark => spark.toggleAttribute('hidden', !shown.some(Boolean)));
      button.setAttribute('aria-pressed', shown[i]);
      renderCaption();
    }));

    function countyText(id) {
      const site = data.sites[id];
      const acreValues = site.acres.map(value => value === null ? words.noData :
        pair(`${number(value)} acres`, `${number(value)} 英亩`));
      const rainText = pair(`Near county center · ${number(site.rain)} mm per year`, `县中心附近年均降水约 ${number(site.rain)} 毫米`);
      const share = Math.round(site.irrigatedCorn);
      const irrigationText = site.irrigatedCorn === null ? words.noData :
        pair(`${share}% of grain-corn acres irrigated`, `玉米收获面积中，约 ${share}% 经过灌溉`);
      return { acreValues, rainText, irrigationText };
    }
    const cards = selected.map((id, i) => {
      const slot = i === 0 ? 'A' : 'B';
      const card = document.createElement('article');
      card.className = 'county-card';
      card.dataset.slot = slot;
      card.innerHTML = `<label><span class="county-index" aria-hidden="true">${slot}</span><select></select></label>
        <p class="county-name visually-hidden"></p><dl class="county-values"></dl>
        <p class="county-note county-rain"></p><p class="county-note county-water"></p>`;
      const select = $('select', card);
      for (const name of Object.keys(counties)) {
        const option = document.createElement('option');
        option.value = name;
        select.append(option);
      }
      select.value = id;
      select.addEventListener('change', () => {
        selected[i] = select.value;
        renderCounty(i);
        renderPins();
      });
      const list = $('dl', card);
      const rows = crops.map(crop => {
        const row = document.createElement('div');
        row.className = 'county-row';
        row.innerHTML = `<dt><i class="crop-symbol ${crop.css}" aria-hidden="true"></i><span></span></dt>
          <dd></dd><dd class="acre-bar" aria-hidden="true"><i class="${crop.css}"></i></dd>`;
        list.append(row);
        return row;
      });
      $('#county-slots').append(card);
      const pin = document.createElement('button');
      pin.type = 'button';
      pin.className = 'map-pin';
      pin.dataset.slot = slot;
      pin.innerHTML = `<span aria-hidden="true">${slot}</span>`;
      pin.addEventListener('click', () => select.focus());
      $('#map-pins').append(pin);
      return { card, select, rows, pin, slot };
    });
    const maxCountyAcres = 500_000;
    function renderCounty(i) {
      const { card, select, rows, slot } = cards[i];
      const name = selected[i], site = data.sites[name], copy = countyText(name);
      select.setAttribute('aria-label', L(pair(`County ${slot}`, `${slot} 栏的县`)));
      for (const option of select.options) option.textContent = L(counties[option.value]);
      $('.county-name', card).textContent = L(counties[name]);
      rows.forEach((row, n) => {
        $('dt span', row).textContent = L(crops[n].name);
        $('dd', row).textContent = L(copy.acreValues[n]);
        $('.acre-bar', row).hidden = site.acres[n] === null;
        $('.acre-bar i', row).style.setProperty('--fill', `${site.acres[n] / maxCountyAcres * 100}%`);
      });
      $('.county-rain', card).textContent = L(copy.rainText);
      $('.county-water', card).textContent = site.irrigatedCorn === null ? '' : L(copy.irrigationText);
      $('.county-water', card).hidden = site.irrigatedCorn === null;
    }
    function renderPins() {
      const lines = $('#pin-lines');
      lines.replaceChildren();
      $('#map-pins').hidden = dock === 'ship';
      if (dock === 'ship') return;
      const [first, second] = selected.map(name => data.sites[name].xy);
      const scale = (map.clientWidth || 360) / 960;
      const offsets = 48 / scale;
      const shift = Math.abs(first[1] - second[1]) < offsets ? Math.max(0, (offsets - Math.abs(first[0] - second[0])) / 2) : 0;
      const leftSlot = first[0] <= second[0] ? 0 : 1;
      cards.forEach(({ pin, slot }, i) => {
        const [x, y] = data.sites[selected[i]].xy;
        const tx = x + (i === leftSlot ? -shift : shift);
        const ty = Math.max(23 / scale, y - 33);
        pin.style.left = `${tx / 9.6}%`;
        pin.style.top = `${ty / 6}%`;
        const label = `${slot} · ${L(counties[selected[i]])}`;
        pin.setAttribute('aria-label', label);
        pin.title = label;
        lines.append(svg('path', { d: `M${x},${y}L${tx},${ty}`, class: 'pin-line' }), svg('circle', { cx:x, cy:y, r:4.7, class:'pin-line dot' }));
      });
    }
    if ('ResizeObserver' in window) new ResizeObserver(renderPins).observe(map);

    const paths = [$('#draw-truck'), $('#draw-train')];
    const insetLegs = [
      [[56, 55], [56, 103], [139, 103], [139, 62], [211, 62]],
      [[211, 62], [288, 62]]
    ];
    insetLegs.forEach((leg, i) => paths[i].setAttribute('d', `M${leg.join('L')}`));
    const lengths = insetLegs.map(leg => leg.slice(1).map(([x, y], i) => Math.hypot(x - leg[i][0], y - leg[i][1])));
    const cargo = $('#route-cargo');
    function renderRoute(progress = 1) {
      routeProgress = progress;
      paths.forEach((path, i) => {
        path.style.strokeDasharray = '100 100';
        path.style.strokeDashoffset = routeStep <= i ? '100' : routeStep === i + 1 ? String(100 - 100 * progress) : '0';
      });
      const index = Math.max(0, routeStep - 1), segments = lengths[index], leg = insetLegs[index];
      let remaining = (routeStep ? progress : 0) * segments.reduce((sum, length) => sum + length, 0);
      let segment = 0;
      while (segment < segments.length - 1 && remaining > segments[segment]) remaining -= segments[segment++];
      const [x, y] = leg[segment], [endX, endY] = leg[segment + 1];
      const part = remaining / segments[segment];
      cargo.setAttribute('cx', x + (endX - x) * part);
      cargo.setAttribute('cy', y + (endY - y) * part);
      $$('#national-route [data-active-leg]').forEach(path => path.style.strokeDashoffset = String(100 - 100 * progress));
    }
    function renderNationalRoute() {
      const routeMap = $('#national-route');
      routeMap.replaceChildren();
      if (dock === 'compare') return;
      const legs = [data.ship.truck, data.ship.rail];
      legs.slice(0, routeStep).forEach((leg, i) => {
        const d = `M${leg.join('L')}`;
        const strokes = [svg('path', { d, class: 'route-halo' }), svg('path', { d, class: 'route-national-line' })];
        if (i === routeStep - 1) strokes.forEach(path => {
          path.setAttribute('pathLength', '100');
          path.setAttribute('data-active-leg', '');
          path.style.strokeDasharray = '100 100';
          path.style.strokeDashoffset = String(100 - 100 * routeProgress);
        });
        routeMap.append(...strokes);
      });
      const [cx, cy] = legs[0][0];
      routeMap.append(svg('circle', { cx, cy, r: 6, class: 'route-national-dot' }));
    }
    function routeCopy() {
      $('#route-status').textContent = L(missedDrop ? words.retryDrag : [words.farm, words.elevator, words.delivered][routeStep]);
      $('.farm-handle').hidden = routeStep > 0;
      $('#truck-stop').disabled = routeStep > 0;
      $('#rail-stop').disabled = routeStep !== 1;
      $('#reset-route').disabled = routeStep === 0;
    }
    function setRoute(step) {
      routeStep = step;
      missedDrop = false;
      cancelAnimationFrame(routeAnimation);
      routeCopy();
      renderNationalRoute();
      if (step === 0 || reducedMotion.matches) {
        renderRoute();
        return;
      }
      const start = performance.now();
      const animate = now => {
        const ratio = Math.min(1, (now - start) / 730);
        renderRoute(1 - (1 - ratio) ** 2);
        if (ratio < 1) routeAnimation = requestAnimationFrame(animate);
      };
      renderRoute(0);
      routeAnimation = requestAnimationFrame(animate);
    }
    $('#truck-stop').addEventListener('click', () => { setRoute(1); $('#rail-stop').focus({ preventScroll: true }); });
    $('#rail-stop').addEventListener('click', () => { setRoute(2); $('#reset-route').focus({ preventScroll: true }); });
    $('#reset-route').addEventListener('click', () => { setRoute(0); $('#truck-stop').focus({ preventScroll: true }); });
    const board = $('#route-board');
    const dragLine = $('#drag-ink');
    const boardPoint = e => {
      const rect = $('svg', board).getBoundingClientRect();
      return [300 * (e.clientX - rect.left) / rect.width, 142 * (e.clientY - rect.top) / rect.height];
    };
    const near = (point, x, y) => Math.hypot(point[0] - x, point[1] - y) < 32;
    board.addEventListener('pointerdown', e => {
      if (routeStep || drag || !e.isPrimary || e.button !== 0 || !near(boardPoint(e), 56, 55)) return;
      board.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, points: [[56,55]] };
    });
    board.addEventListener('pointermove', e => {
      if (drag?.id !== e.pointerId) return;
      const [x,y] = boardPoint(e);
      const point = [Math.max(0, Math.min(300, x)), Math.max(0, Math.min(142, y))];
      const [lastX, lastY] = drag.points.at(-1);
      if (Math.hypot(point[0] - lastX, point[1] - lastY) < 2) return;
      drag.points.push(point);
      dragLine.setAttribute('d', `M${drag.points.join('L')}`);
      dragLine.removeAttribute('hidden');
    });
    function stopDrag(e) {
      if (drag?.id !== e.pointerId) return;
      drag = null;
      dragLine.setAttribute('hidden', '');
      if (e.type !== 'pointerup') return;
      if (near(boardPoint(e), 211, 62)) setRoute(1);
      else {
        missedDrop = true;
        routeCopy();
      }
    }
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) board.addEventListener(type, stopDrag);
    function setDock(mode) {
      dock = mode;
      if (dock === 'ship') layer = 'rail';
      $('.atlas-shell').dataset.mode = dock;
      $$('[data-dock]').forEach(toggle => toggle.setAttribute('aria-pressed', toggle.dataset.dock === dock));
      $('#compare-panel').hidden = dock !== 'compare';
      $('#ship-panel').hidden = dock !== 'ship';
      renderPins();
      renderLayer();
      renderNationalRoute();
    }
    $$('[data-dock]').forEach(button => button.addEventListener('click', () => setDock(button.dataset.dock)));
    $('#finney-example').addEventListener('click', () => {
      ['story', 'finney'].forEach((id, index) => {
        selected[index] = id;
        cards[index].select.value = id;
        renderCounty(index);
      });
      shown.forEach((visible, i) => {
        if (!visible) $(`.crop-filters [data-crop="${i}"]`).click();
      });
      layer = 'rain';
      reveal.value = '65';
      setDock('compare');
      $('#atlas').focus({ preventScroll: true });
    });

    const pivot = $('#pivot');
    const pivotPlay = $('#pivot-play');
    function renderPivotAction() {
      const copy = L(reducedMotion.matches && +pivot.value === 360 ? words.pivotStart : words.pivotTurn);
      if (pivotPlay.textContent !== copy) pivotPlay.textContent = copy;
    }
    function renderPivot(angle = +pivot.value) {
      const radians = angle * Math.PI / 180;
      const x = 130 + Math.sin(radians) * 83, y = 105 - Math.cos(radians) * 83;
      $('#wet-field').setAttribute('d', `M130 105 L130 22 A83 83 0 ${angle > 180 ? 1 : 0} 1 ${x} ${y} Z`);
      $('#full-field').toggleAttribute('hidden', angle < 360);
      $('#pivot-arm').setAttribute('transform', `rotate(${angle} 130 105)`);
      const value = `${pivot.value}°`;
      if ($('#pivot-value').textContent !== value) $('#pivot-value').textContent = value;
      if (pivot.getAttribute('aria-valuetext') !== value) pivot.setAttribute('aria-valuetext', value);
      renderPivotAction();
    }
    let pivotAnimation = 0;
    function stopSweep() {
      cancelAnimationFrame(pivotAnimation);
      renderPivot();
    }
    function sweepPivot() {
      cancelAnimationFrame(pivotAnimation);
      if (reducedMotion.matches) {
        pivot.value = +pivot.value === 360 ? '0' : '360';
        renderPivot();
        return;
      }
      pivot.value = '0';
      renderPivot();
      const start = performance.now();
      const sweep = now => {
        const t = Math.min(1, (now - start) / 1850);
        const angle = 360 * (1 - (1 - t) ** 2);
        pivot.value = String(Math.round(angle / 5) * 5);
        renderPivot(angle);
        if (t < 1) pivotAnimation = requestAnimationFrame(sweep);
      };
      pivotAnimation = requestAnimationFrame(sweep);
    }
    let pivotTouched = false;
    for (const event of ['pointerdown', 'keydown', 'input']) pivot.addEventListener(event, () => {
      pivotTouched = true;
      stopSweep();
    });
    pivotPlay.addEventListener('click', () => {
      pivotTouched = true;
      sweepPivot();
    });
    reducedMotion.addEventListener('change', () => {
      renderPivotAction();
      if (reducedMotion.matches) {
        stopSweep();
        cancelAnimationFrame(routeAnimation);
        renderRoute();
      }
    });
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        observer.disconnect();
        if (!pivotTouched && !reducedMotion.matches) sweepPivot();
      }, { threshold: .45 });
      observer.observe($('.pivot-figure'));
    }

    const plot = $('#yield-tiles');
    const tiles = Array.from({ length: 10 }, () => {
      const tile = document.createElement('div');
      tile.className = 'yield-tile';
      for (let i = 0; i < 10; i++) tile.append(document.createElement('i'));
      plot.append(tile);
      return tile;
    });
    const acres = $('#acres'), fieldYield = $('#yield');
    const presets = $$('[data-field]');
    const presetYield = { 6: 50, 3: 100 };
    const equation = (a, y) => pair(`${a} × ${y} = ${number(a * y)} bushels`, `${a} × ${y} ＝ ${number(a * y)} 蒲式耳`);
    function renderYield() {
      const a = +acres.value, y = +fieldYield.value;
      tiles.forEach((tile, i) => {
        tile.classList.toggle('active', i < a);
        [...tile.children].forEach((kernel, j) => kernel.classList.toggle('visible', i < a && j < y / 10));
      });
      $('#acres-value').textContent = a;
      $('#yield-value').textContent = y;
      $('#harvest-equation').textContent = L(equation(a, y));
      presets.forEach(button => button.setAttribute('aria-pressed', +button.dataset.field === a && presetYield[a] === y));
    }
    for (const control of [acres, fieldYield]) control.addEventListener('input', renderYield);
    presets.forEach(button => button.addEventListener('click', () => {
      acres.value = button.dataset.field;
      fieldYield.value = presetYield[button.dataset.field];
      renderYield();
    }));
    const textbook = pair('Textbook unit · PEP Geography, Grade 7, Volume 2 · Chapter 10, Section 1 · United States',
      '对应教材 · 人教版七年级下册地理第十章第一节《美国》· 农业地区专门化');
    const photos = $$('[data-alt-zh]').map(image => ({ image, alt: pair(image.alt, image.dataset.altZh) }));
    function language() {
      cards.forEach((_, i) => renderCounty(i));
      renderPins();
      renderLayer();
      routeCopy();
      renderYield();
      renderPivotAction();
      photos.forEach(({ image, alt }) => { image.alt = L(alt); });
      const themeButton = $('.lab-theme');
      themeButton.title = L(Lab.UI.theme);
      themeButton.setAttribute('aria-label', themeButton.title);
      $('.lab-footer > p').textContent = L(textbook);
    }
    Lab.onLang(language);
    renderRoute();
    renderNationalRoute();
    renderPivot();
    const quizHost = $('#quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const questionText = $('.qtext', quizHost);
    const feedback = $('.feedback', quizHost);
    const explanation = $('.explain', quizHost);
    feedback.id = 'quiz-feedback';
    feedback.setAttribute('role', 'status');
    explanation.id = 'quiz-explanation';
    questionText.tabIndex = -1;
    const next = $('.qnext', quizHost);
    quizHost.addEventListener('click', event => {
      if (event.detail !== 0) return;
      if (event.target === next) questionText.focus();
      if (event.target.closest('.opt')) {
        next.setAttribute('aria-describedby', `${feedback.id} ${explanation.id}`);
        next.focus();
      }
    });

    const both = texts => texts.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
    const staticText = $$('.belts [data-zh], .lab-nav [data-zh], .lab-footer [data-zh]')
      .map(node => pair(node.dataset.en ?? node.textContent, node.dataset.zh));
    const countyStats = Object.keys(counties).flatMap(id => {
      const { acreValues, rainText, irrigationText } = countyText(id);
      return [...acreValues, rainText, irrigationText];
    });
    const integers = max => Array.from({ length: max + 1 }, (_, n) => n);
    const spokenValues = [...integers(100).map(n => `${n}%`), ...integers(72).map(n => `${n * 5}°`),
      ...integers(10).slice(1), ...integers(10).slice(1).map(n => n * 10)]
      .map(value => pair(String(value), String(value)));
    const equations = integers(10).slice(1).flatMap(a => integers(10).slice(1).map(y => equation(a, y * 10)));
    const { right, wrong, nextQ, again, q, done } = Lab.UI;
    const quizFormat = (text, values) => Object.fromEntries(Object.entries(text).map(([lang, line]) => [lang,
      line.replace(/\{([a-z])\}/g, (_, key) => values[key])]));
    Lab.readAll(() => both([
      ...staticText, pair('America’s crop belts', '美国的农业带'), textbook, ...photos.map(item => item.alt),
      pair('CC BY-SA 3.0', 'CC BY-SA 3.0'), pair('A', 'A'), pair('B', 'B'), ...Object.values(words),
      ...Object.values(counties), ...countyStats, ...crops.map(crop => crop.name), ...acreLabels, ...rainLabels,
      ...spokenValues, ...equations, right, nextQ, again,
      ...integers(quiz.length).slice(1).map(n => quizFormat(q, { n, t: quiz.length })),
      ...integers(quiz.length).map(s => quizFormat(done, { s, t: quiz.length })),
    ]));
    if (Lab.collectAll) Lab.registerPool(both(quiz.flatMap(question => {
      const answer = question.options[question.answer];
      const incorrect = pair(wrong.en + answer.en, wrong.zh + answer.zh);
      return [question.q, ...question.options, question.explain, incorrect];
    })));
  });
})();
