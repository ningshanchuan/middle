(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const pair = (en, zh) => ({ en, zh });
  const L = text => Lab.L(text);
  const nativeSpeak = window.SpeechSynthesis?.prototype.speak;
  const put = (element, text) => { element.textContent = L(text); };

  // Statistics Canada 12-10-0171-01, Canada → all countries, trade = Export.
  // Each row stores [all sections, energy, forestry & related goods, vehicles & parts] in thousands of CAD.
  const exportsByYear = {
    2019: [592082332.8, 125395294.9, 42060301.8, 85703597.3],
    2020: [522527143.7, 89307048.5, 42149972.4, 65871279.9],
    2021: [631718321.5, 144992350.6, 54945102.3, 61079231.0],
    2022: [783425669.2, 229431580.8, 57192880.1, 70369059.8],
    2023: [767883813.7, 188322499.1, 47940327.2, 90607225.2],
    2024: [780854072.8, 196069415.2, 49109404.5, 84554810.3],
  };
  const sectors = [
    { id: 'energy', color: '#f5be67', name: pair('Energy products', '能源产品'), match: pair('Alberta’s oil wells produce crude oil. It goes in the energy stream.', '艾伯塔省的油井出产原油。原油属于能源产品。') },
    { id: 'forest', color: '#79e4ba', name: pair('Forestry and related goods', '林业及相关产品'), match: pair('The Port Alberni mill makes wood pulp. It goes in the forestry stream.', '艾伯尼港的工厂用木材制成纸浆。纸浆属于林业及相关产品。') },
    { id: 'motor', color: '#94c8ff', name: pair('Motor vehicles and parts', '机动车及零部件'), match: pair('Windsor’s assembly plant makes vehicles. They go in the vehicles and parts stream.', '温莎的装配厂生产整车。整车属于机动车及零部件。') },
  ];
  const views = {
    value: {
      max: 250,
      note: pair('Width shows nominal export value, in billions of Canadian dollars.', '货流宽度表示按当年价格计算的出口额，单位为亿加元。'),
      table: pair('Nominal value in billions of Canadian dollars.', '名义出口额，单位为亿加元。'),
    },
    share: {
      max: 32,
      note: pair('Width shows each sector’s share of all Canadian goods exports that year.', '货流宽度表示该行业占当年加拿大全部商品出口额的百分比。'),
      table: pair('Percent of all Canadian goods exports in the same year.', '占同一年加拿大全部商品出口额的百分比。'),
    },
    index: {
      max: 200,
      note: pair('Width compares each sector with its own 2019 value. All three start at 100.', '货流宽度表示各行业相对本行业 2019 年的变化。三个行业都从 100 起步。'),
      table: pair('Each sector’s own 2019 value = 100.', '各行业的 2019 年出口额分别记为 100。'),
    },
  };
  const labels = {
    pause: pair('Pause motion', '暂停动画'),
    resume: pair('Resume motion', '继续动画'),
    ready: pair('Choose a place for this cargo.', '为这件货物选一个产地。'),
    pick: pair('Pick one of the cargo cards.', '先选一张货物卡。'),
    parked: pair('Cargo delivered', '货物已送达'),
    placed: pair('This site already has its cargo. Choose another site.', '货物已送到这里。请选择另一个产地。'),
    reset: pair('Ready for a new round.', '可以开始新一轮了。'),
    equal: pair('Both orders have the same value.', '两批订单的金额相同。'),
    higher: pair('The second order is worth more.', '第二批订单的金额更高。'),
    lower: pair('The second order is worth less.', '第二批订单的金额更低。'),
    mark: pair('Mark claim', '标记说法'),
    marked: pair('Marked · Select again to clear', '已标记 · 再按一次可取消'),
    noVoice: pair('A read-aloud voice is unavailable for these figures.', '当前无法朗读这些数值。'),
    curriculum: pair('China · Regional resources, industry and trade. Georgia · SS6E5–6.', '义务教育地理 · 区域资源、工业与贸易。美国佐治亚州 · SS6E5–6。'),
    voice: pair('Read-aloud voice', '朗读声音'),
    economics: pair('Economics', '经济'),
    indexPoints: pair('index points', '指数点'),
  };

  const comparisonViews = {
    value: {
      max: 60,
      caption: pair('The longer bar shows a larger export value. Both bars start at zero.', '条形越长，出口额越高。两条都从零起算。'),
    },
    share: {
      max: 100,
      caption: pair('The full track represents all goods exports. The striped part shows the forestry group’s share.', '整条代表全部商品出口额，带条纹的部分表示林业及相关产品的占比。'),
    },
  };

  const quiz = [
    {
      q: pair('A Canadian mill ships wood pulp to a buyer abroad. Which stream includes that export?', '一家加拿大工厂把纸浆卖给国外买家。这笔出口归入哪条货流？'),
      options: [pair('Energy products', '能源产品'), pair('Forestry and related goods', '林业及相关产品'), pair('Motor vehicles and parts', '机动车及零部件')],
      answer: 1, explain: pair('Pulp is made from wood. It goes into forestry and related goods.', '纸浆由木材加工而成，属于林业及相关产品。'),
    },
    {
      q: pair('What does the energy stream’s dollar reading of C$229.4 billion in 2022 measure?', '2022 年能源货流显示约 2,294 亿加元。这个数字表示什么？'),
      options: [pair('The value of energy goods Canada exported that year', '加拿大当年能源产品的出口额'), pair('The number of barrels Canada shipped that year', '加拿大当年出口的石油桶数'), pair('Canada’s entire GDP that year', '加拿大当年的国内生产总值')],
      answer: 0, explain: pair('It is a nominal export value in Canadian dollars, using 2022 prices.', '这是按 2022 年价格计算的名义出口额，货币单位是加元。'),
    },
    {
      q: pair('To find a sector’s 2022 export share, what do you divide its value by?', '计算一个行业 2022 年的出口占比时，分母是什么？'),
      options: [pair('That sector’s 2019 export value', '该行业 2019 年的出口额'), pair('The sum of the three displayed sectors in 2022', '图中三个行业 2022 年的出口额之和'), pair('Canada’s total goods exports in 2022', '加拿大 2022 年的全部商品出口额')],
      answer: 2, explain: pair('Use all goods exports from that same year, including products outside the three streams.', '用同一年全部商品的出口额作分母，也包括图中未单列的商品。'),
    },
    {
      q: pair('An export index is 125 when the base year is 2019. What does 125 mean?', '以 2019 年为基期，某行业出口指数为 125。这个数字表示什么？'),
      options: [pair('The value is 25% above its 2019 level.', '出口额比 2019 年高 25%。'), pair('The value is 125% above its 2019 level.', '出口额比 2019 年高 125%。'), pair('The value equals 125 billion Canadian dollars.', '出口额等于 1,250 亿加元。')],
      answer: 0, explain: pair('The base year is 100. The extra 25 index points represent a 25% increase from that base.', '基期指数为 100。多出的 25 点表示出口额比基期高 25%。'),
    },
    {
      q: pair('Forestry export value rose from 2021 to 2022. Its share fell. How can both happen?', '2021 至 2022 年，林业及相关产品出口额上升，占比下降。为什么？'),
      options: [pair('All goods exports stayed exactly the same.', '全部商品出口额保持不变。'), pair('All goods exports grew faster than the forestry group.', '全部商品出口额的增速高于该行业。'), pair('The forestry share uses a different year’s total.', '林业及相关产品的占比用另一年的总额计算。')],
      answer: 1, explain: pair('Canada’s total goods exports grew faster than forestry and related exports, so the forestry group’s share fell.', '加拿大全部商品的出口额比林业及相关产品的出口额增长得更快，因此这个行业的占比下降了。'),
    },
    {
      q: pair('A shipment still has 8 crates, but the price rises from C$25 to C$30 per crate. What changes?', '一批货仍有 8 箱，每箱价格从 25 加元涨到 30 加元。什么变了？'),
      options: [pair('The quantity rises to 10 crates.', '货物增至 10 箱。'), pair('The value stays at C$200.', '总金额仍为 200 加元。'), pair('The value rises from C$200 to C$240.', '总金额从 200 加元增至 240 加元。')],
      answer: 2, explain: pair('Eight times 30 is 240. The price rose while the quantity stayed at eight crates.', '8 乘以 30 等于 240。每箱价格上涨，数量仍是 8 箱。'),
    },
    {
      q: pair('Which local feature helps explain Windsor’s connection to motor vehicle exports?', '哪一项当地条件有助于解释温莎与机动车出口的联系？'),
      options: [pair('Oil deposits on the prairie', '草原地区的油藏'), pair('A vehicle assembly plant and nearby parts suppliers', '汽车装配厂和附近的零部件供应商'), pair('Coastal forests and a pulp mill', '沿海森林和纸浆厂')],
      answer: 1, explain: pair('Windsor’s factories, suppliers and skilled workers help make vehicles for buyers at home and abroad.', '温莎的工厂、供应商和熟练工人为国内外买家生产汽车。'),
    },
    {
      q: pair('Which statement can the cargo chart and the Alberta example support together?', '哪种说法同时得到货流图和艾伯塔省案例的支持？'),
      options: [
        pair('Energy export value fell in 2023 compared with 2022. Alberta still had oil resources.', '2023 年能源产品出口额比 2022 年低。艾伯塔省仍有石油资源。'),
        pair('Alberta sent out exactly as many barrels as all of Canada in 2023.', '2023 年艾伯塔省出口石油的桶数恰好等于加拿大的总桶数。'),
        pair('Canadian GDP fell by the same amount as energy exports in 2023.', '2023 年加拿大国内生产总值与能源产品出口额的下降金额相同。'),
      ],
      answer: 0, explain: pair('The chart shows the national value falling. The Alberta example shows where a major energy resource is found.', '货流图显示全国能源产品出口额下降。艾伯塔省案例说明了一种重要能源资源的产地。'),
    },
  ];

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const yearInput = $('#trade-year');
  const initialYear = +yearInput.value;
  const state = { year: initialYear, view: 'value', paused: reduced.matches };
  const numeric = new Intl.NumberFormat('en-CA', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const asMeasure = (year, sector, view) => {
    const row = exportsByYear[year];
    const raw = row[sector + 1];
    if (view === 'share') return 100 * raw / row[0];
    if (view === 'index') return 100 * raw / exportsByYear[2019][sector + 1];
    return raw / 1e6;
  };
  function showValue(value, view) {
    if (view === 'share') return numeric.format(value) + '%';
    if (view === 'index') return numeric.format(value);
    return Lab.lang === 'zh' ? numeric.format(value * 10) + ' 亿加元' : 'C$' + numeric.format(value) + 'B';
  }

  function speakLive(text, status) {
    put(status, '');
    if (!nativeSpeak || Lab.collectAll) {
      put(status, labels.noVoice);
      return;
    }
    const lang = Lab.lang;
    const line = new SpeechSynthesisUtterance(text);
    line.lang = lang === 'zh' ? 'zh-CN' : 'en-CA';
    line.rate = Lab.speakRate();
    const voice = Lab.voiceFor(lang);
    if (voice) line.voice = voice;
    line.addEventListener('error', event => {
      if (lang === Lab.lang && event.error !== 'canceled' && event.error !== 'interrupted') put(status, labels.noVoice);
    });
    Lab.stopSpeech();
    // Live figures have no recording. Start speaking within the button gesture.
    nativeSpeak.call(window.speechSynthesis, line);
  }
  function sayValue(value, view) {
    if (view === 'value') {
      return Lab.lang === 'zh' ? numeric.format(value * 10) + '亿加元' : numeric.format(value) + ' billion Canadian dollars';
    }
    if (view === 'share') {
      return Lab.lang === 'zh' ? '百分之' + numeric.format(value) : numeric.format(value) + ' percent';
    }
    return numeric.format(value) + (Lab.lang === 'zh' ? '' : ' ') + L(labels.indexPoints);
  }

  const canvas = $('#harbor-canvas');
  const ctx = canvas.getContext('2d');
  let sceneWidth = 0;
  let sceneHeight = 0;
  let frameId = 0;
  let lastFrame = 0;
  let clock = 0;
  let onscreen = false;
  let bandSizes = sectors.map((_, sector) => asMeasure(initialYear, sector, state.view) / views.value.max);
  let bandTargets = [...bandSizes];

  function polygon(points, color) {
    ctx.beginPath();
    points.forEach(([x, y], index) => { if (index === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  const shore = document.createElement('canvas');
  function paintShore() {
    const width = shore.width = canvas.width;
    const height = shore.height = canvas.height;
    const bg = shore.getContext('2d');
    bg.scale(width / 1000, height / 250);
    const sky = bg.createLinearGradient(0, 0, 0, 250);
    sky.addColorStop(0, '#14323b');
    sky.addColorStop(.32, '#245152');
    sky.addColorStop(1, '#0a222b');
    bg.fillStyle = sky;
    bg.fillRect(0, 0, 1000, 250);
    const light = bg.createRadialGradient(717, 36, 2, 717, 36, 151);
    light.addColorStop(0, '#f8c88255');
    light.addColorStop(1, '#f8c88200');
    bg.fillStyle = light;
    bg.fillRect(0, 0, 1000, 130);
    bg.fillStyle = '#ffdc99';
    bg.beginPath();
    bg.arc(717, 31, 17, 0, 2 * Math.PI);
    bg.fill();

    const mountains = [
      { color: '#376467', points: [[0, 46], [90, 17], [155, 39], [206, 23], [285, 44], [350, 13], [427, 38], [475, 17], [553, 51], [664, 38], [740, 58], [820, 34], [903, 54], [956, 28], [1000, 40], [1000, 76], [0, 76]] },
      { color: '#244c50', points: [[0, 53], [76, 45], [140, 64], [220, 46], [275, 61], [344, 48], [427, 61], [518, 51], [631, 69], [714, 56], [762, 66], [864, 55], [927, 66], [1000, 53], [1000, 77], [0, 77]] },
    ];
    for (const { color, points } of mountains) {
      bg.fillStyle = color;
      bg.beginPath();
      bg.moveTo(...points[0]);
      for (const point of points.slice(1)) bg.lineTo(...point);
      bg.fill();
    }

    bg.strokeStyle = '#6c9b9550';
    bg.lineWidth = 1;
    for (let i = 0; i < 52; i++) {
      const x = (i * 131 + 22) % 1000;
      const y = 82 + (i * 37) % 166;
      bg.beginPath();
      bg.moveTo(x, y);
      bg.lineTo(x + 12 + (i * 11) % 58, y);
      bg.stroke();
    }

    // Silhouettes of the dock and cranes, drawn behind the data.
    bg.fillStyle = '#0c2a32';
    bg.fillRect(0, 69, 311, 8);
    bg.fillRect(835, 69, 165, 8);
    bg.strokeStyle = '#102f35';
    bg.lineWidth = 3;
    for (const x of [46, 102, 158, 880, 936]) {
      bg.beginPath();
      bg.moveTo(x, 70);
      bg.lineTo(x + 8, 38);
      bg.lineTo(x + 18, 29);
      bg.lineTo(x + 38, 43);
      bg.lineTo(x + 38, 59);
      bg.moveTo(x + 8, 38);
      bg.lineTo(x + 23, 70);
      bg.stroke();
      bg.fillStyle = '#ffd186';
      bg.fillRect(x + 37, 58, 3, 3);
    }
    bg.fillStyle = '#e6c39142';
    for (let i = 0; i < 9; i++) {
      bg.fillRect(692 + (i * 11) % 35, 78 + i * 5, 38 - i * 2, 1);
    }
  }

  const trackY = (t, lane) => (.41 + lane * .226 + .025 * Math.sin(t * Math.PI * 2.2) * Math.cos(lane)) * sceneHeight;
  function drawBoat(x, y, sector, boatSize) {
    const { color } = sectors[sector];
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(boatSize, boatSize);
    ctx.fillStyle = '#051c26a8';
    ctx.fillRect(-25, 5, 46, 3);
    ctx.strokeStyle = '#dbf6ee7d';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-37, 2);
    ctx.lineTo(-21, 2);
    ctx.moveTo(-32, 5);
    ctx.lineTo(-21, 5);
    ctx.stroke();
    polygon([[-23, 0], [23, 0], [14, 7], [-18, 7]], '#0b2630');
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(-23, 0);
    ctx.lineTo(23, 0);
    ctx.lineTo(16, 5);
    ctx.stroke();
    ctx.fillStyle = '#f6e8c9';
    ctx.fillRect(-18, -10, 7, 9);
    ctx.fillStyle = '#244c50';
    ctx.fillRect(-15, -8, 3, 2);
    ctx.fillStyle = color;
    for (const bx of [-8, 1, 10]) {
      if (sector === 0) {
        polygon([[bx, -5], [bx + 4, -10], [bx + 8, -5], [bx + 8, -1], [bx, -1]], color);
      } else if (sector === 1) {
        ctx.fillRect(bx, -6, 7, 5);
        ctx.fillRect(bx + 1, -9, 5, 2);
      } else {
        ctx.beginPath();
        ctx.roundRect(bx, -6, 7, 5, 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawHarbor() {
    if (!ctx || !sceneWidth || !sceneHeight) return;
    ctx.drawImage(shore, 0, 0, sceneWidth, sceneHeight);
    const laneStart = sceneWidth < 520 ? 98 : 124;
    const laneLength = sceneWidth - laneStart;
    sectors.forEach(({ color }, lane) => {
      const width = bandSizes[lane] * sceneHeight * .205;
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const t = i / 40;
        if (i === 0) ctx.moveTo(laneStart, trackY(t, lane));
        else ctx.lineTo(laneStart + laneLength * t, trackY(t, lane));
      }
      ctx.lineWidth = width;
      ctx.strokeStyle = color + '49';
      ctx.stroke();
      ctx.lineWidth = width * .68;
      ctx.strokeStyle = color + '24';
      ctx.stroke();
      ctx.lineWidth = 1.1;
      ctx.strokeStyle = color + 'ae';
      ctx.setLineDash(lane === 0 ? [9, 4] : lane === 1 ? [3, 5] : []);
      ctx.stroke();
      ctx.setLineDash([]);

      const mobile = sceneWidth < 520;
      const count = mobile ? 2 : 3;
      ctx.save();
      ctx.beginPath();
      ctx.rect(laneStart, 0, laneLength, sceneHeight);
      ctx.clip();
      for (let i = 0; i < count; i++) {
        const t = ((clock / (15000 + lane * 1750) + lane * .16 + i / count + .21) % 1) * 1.3 - .15;
        drawBoat(laneStart + t * laneLength, trackY(t, lane), lane, mobile ? .8 : 1.06);
      }
      ctx.restore();
    });
  }
  function resizeHarbor() {
    if (!ctx) return;
    sceneWidth = canvas.clientWidth;
    sceneHeight = canvas.clientHeight;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.round(sceneWidth * ratio));
    canvas.height = Math.max(1, Math.round(sceneHeight * ratio));
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    paintShore();
    drawHarbor();
  }
  function animateHarbor(now) {
    const elapsed = lastFrame ? Math.min(now - lastFrame, 40) : 1000 / 60;
    clock += elapsed;
    lastFrame = now;
    const easing = 1 - Math.exp(-elapsed / 90);
    bandSizes = bandSizes.map((size, i) => size + (bandTargets[i] - size) * easing);
    drawHarbor();
    frameId = requestAnimationFrame(animateHarbor);
  }
  function syncMotion() {
    const toggle = $('#motion-toggle');
    toggle.hidden = !ctx;
    put(toggle, state.paused ? labels.resume : labels.pause);
    if (!ctx) return;
    const moves = !state.paused && onscreen && !document.hidden;
    if (moves && !frameId) frameId = requestAnimationFrame(animateHarbor);
    if (!moves) {
      cancelAnimationFrame(frameId);
      frameId = lastFrame = 0;
      if (state.paused) bandSizes = [...bandTargets];
      drawHarbor();
    }
  }
  function renderChart() {
    $('#selected-year').textContent = state.year;
    yearInput.value = state.year;
    bandTargets = sectors.map((_, i) => asMeasure(state.year, i, state.view) / views[state.view].max);
    sectors.forEach(({ id }, i) => {
      $('#' + id + '-value').textContent = showValue(asMeasure(state.year, i, state.view), state.view);
    });
    $$('[data-view]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.view === state.view)));
    put($('#view-note'), views[state.view].note);
    put($('#table-note'), views[state.view].table);
    $('#trade-data').innerHTML = Object.keys(exportsByYear).map(year => {
      const row = sectors.map((_, i) => '<td>' + showValue(asMeasure(year, i, state.view), state.view) + '</td>');
      const current = +year === state.year ? ' class="current" aria-current="true"' : '';
      return '<tr' + current + '><th scope="row">' + year + '</th>' + row.join('') + '</tr>';
    }).join('');
    if (!frameId) {
      bandSizes = [...bandTargets];
      drawHarbor();
    }
  }

  let chosen = null;
  let matchMessage = null;
  const matched = new Set();
  function renderMatches() {
    for (const { id } of sectors) {
      const button = $('[data-cargo="' + id + '"]');
      button.disabled = matched.has(id);
      button.setAttribute('aria-pressed', String(chosen === id));
      put($('#match-' + id), matched.has(id) ? labels.parked : '');
    }
    put($('#match-status'), matchMessage || '');
    $('#match-finish').hidden = matched.size !== sectors.length;
  }
  function matchCargo(place, cargo, keyboard) {
    if (!cargo) matchMessage = labels.pick;
    else if (matched.has(place)) matchMessage = labels.placed;
    else {
      matchMessage = sectors.find(entry => entry.id === cargo).match;
      if (place === cargo) {
        matched.add(cargo);
        chosen = null;
      } else {
        chosen = cargo;
      }
    }
    renderMatches();
    if (keyboard && place === cargo && matched.has(cargo)) {
      ($('[data-cargo]:not(:disabled)') || $('#reset-matches')).focus();
    }
  }

  const crateCount = $('#crate-count');
  const cratePrice = $('#crate-price');
  const crateDrawings = [$('#first-crates'), $('#live-crates')].map(box => {
    const crates = Array.from({ length: +crateCount.max }, () => {
      const crate = document.createElement('i');
      crate.className = 'crate';
      return crate;
    });
    box.append(...crates);
    return crates;
  });
  crateDrawings[0].slice(0, 10).forEach(crate => crate.classList.add('loaded'));
  const cash = value => Lab.lang === 'zh' ? value + ' 加元' : 'C$' + value;
  function renderOrder() {
    const count = +crateCount.value;
    const price = +cratePrice.value;
    const bill = count * price;
    crateDrawings[1].forEach((crate, i) => crate.classList.toggle('loaded', i < count));
    $('#crate-count-out').textContent = count;
    $('#crate-price-out').textContent = cash(price);
    $('#live-order-formula').textContent = Lab.lang === 'zh' ? count + ' 箱 × 每箱 ' + price + ' 加元' : count + ' crates × C$' + price + ' each';
    $('#live-bill').textContent = cash(bill);
    crateCount.setAttribute('aria-valuetext', Lab.lang === 'zh' ? count + ' 箱' : count + ' crates');
    cratePrice.setAttribute('aria-valuetext', cash(price));
    put($('#order-note'), bill === 200 ? labels.equal : bill > 200 ? labels.higher : labels.lower);
  }

  const comparisonRows = $$('.comparison-row');
  const comparisonButtons = $$('[data-compare]');
  const claimButtons = $$('.claim-mark');
  let comparisonView = 'value';

  function renderComparison() {
    const view = comparisonViews[comparisonView];
    for (const row of comparisonRows) {
      const value = asMeasure(row.dataset.year, 1, comparisonView);
      row.style.setProperty('--reading', value / view.max * 100 + '%');
      row.querySelector('.comparison-value').textContent = showValue(value, comparisonView);
    }
    for (const button of comparisonButtons) {
      button.setAttribute('aria-pressed', String(button.dataset.compare === comparisonView));
    }
    put($('#comparison-caption'), view.caption);
  }

  function renderClaim(button) {
    put(button, button.getAttribute('aria-pressed') === 'true' ? labels.marked : labels.mark);
  }

  function renderLanguage() {
    renderChart();
    renderMatches();
    renderOrder();
    renderComparison();
    claimButtons.forEach(renderClaim);
    $$('.speech-status').forEach(status => { if (status.textContent) put(status, labels.noVoice); });
    syncMotion();
    $$('[data-aria-zh]').forEach(el => el.setAttribute('aria-label', Lab.lang === 'zh' ? el.dataset.ariaZh : el.dataset.ariaEn));
    $$('[data-alt-zh]').forEach(img => {
      img.dataset.altEn ??= img.alt;
      img.alt = Lab.lang === 'zh' ? img.dataset.altZh : img.dataset.altEn;
    });
    const footer = $('.lab-footer > p');
    if (footer) put(footer, labels.curriculum);
    const voice = $('.lab-voice');
    if (voice) {
      voice.title = L(labels.voice);
      voice.setAttribute('aria-label', voice.title);
    }
    const theme = $('.lab-theme');
    if (theme && Lab.UI?.theme) {
      theme.title = L(Lab.UI.theme);
      theme.setAttribute('aria-label', theme.title);
    }
    $('.lab-nav .home')?.setAttribute('aria-label', L(Lab.UI.home));
    $('.lab-nav .crumb a')?.setAttribute('aria-label', L(labels.economics));
    $$('.lab-lang button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang)));
    document.title = Lab.lang === 'zh'
      ? '按行业读加拿大商品出口 · 天才课堂'
      : 'Read Canada’s Exports by Sector · Genius Classroom';
  }

  const speechRows = items => items.flatMap(text => text ? [[text.en, 'en'], [text.zh, 'zh']] : []);
  const plainHTML = html => {
    const template = document.createElement('template');
    template.innerHTML = html;
    return template.content.textContent;
  };
  Lab.ready(() => {
    const quizBox = $('#quiz');
    Lab.quiz(quizBox, quiz, { count: quiz.length, pool: quiz });
    const question = quizBox.querySelector('.qtext');
    const feedback = quizBox.querySelector('.feedback');
    const explanation = quizBox.querySelector('.explain');
    question.tabIndex = -1;
    explanation.id = 'trade-quiz-explanation';
    feedback.tabIndex = -1;
    feedback.setAttribute('aria-describedby', explanation.id);
    function syncQuizSpeech() {
      question.querySelector('span[data-noread]')?.removeAttribute('data-noread');
      if (feedback.textContent) feedback.dataset.readPara = JSON.stringify([feedback.textContent]);
      else delete feedback.dataset.readPara;
    }
    quizBox.addEventListener('click', event => {
      syncQuizSpeech();
      if (event.target.closest('.opt')) feedback.focus();
      if (event.target.closest('.qnext')) question.focus();
    });
    Lab.onLang(syncQuizSpeech);
    if (Lab.collectAll) {
      const fill = (message, values) => pair(
        message.en.replace(/\{(\w+)\}/g, (_, name) => values[name]),
        message.zh.replace(/\{(\w+)\}/g, (_, name) => values[name]),
      );
      const counts = quiz.map((_, i) => fill(Lab.UI.q, { n: i + 1, t: quiz.length }));
      const scores = Array.from({ length: quiz.length + 1 }, (_, s) => fill(Lab.UI.done, { s, t: quiz.length }));
      const wrong = quiz.map(item => pair(
        Lab.UI.wrong.en + item.options[item.answer].en,
        Lab.UI.wrong.zh + item.options[item.answer].zh,
      ));
      Lab.registerPool(speechRows([
        ...quiz.flatMap(item => [item.q, ...item.options, item.explain]),
        Lab.UI.right, Lab.UI.nextQ, Lab.UI.again, ...counts, ...scores, ...wrong,
      ]));
    }
    // Normal paragraphs use the shared block reader. Controls, alternate states,
    // credit text and closed details also need their fixed strings collected.
    Lab.readAll(() => {
      const staticText = $$('[data-zh], [data-zh-html], [data-aria-zh], [data-alt-zh]').map(el => {
        if (el.dataset.ariaZh) return pair(el.dataset.ariaEn, el.dataset.ariaZh);
        if (el.dataset.altZh) return pair(el.dataset.altEn, el.dataset.altZh);
        if (el.dataset.zhHtml) return pair(plainHTML(el.dataset.enHtml), plainHTML(el.dataset.zhHtml));
        return pair(el.dataset.en ?? el.textContent, el.dataset.zh);
      });
      const credits = $$('main figure figcaption small').map(el => {
        const wholeCredit = lang => [...el.childNodes].map(node =>
          node.nodeType === Node.TEXT_NODE ? node.textContent : node.dataset[lang] ?? node.textContent).join('');
        return pair(wholeCredit('en'), wholeCredit('zh'));
      });
      return speechRows([
        ...staticText, pair('YouTube', 'YouTube'), ...credits, ...Object.values(labels), ...sectors.flatMap(sector => [sector.name, sector.match]),
        ...Object.values(views).flatMap(view => [view.note, view.table]),
        ...Object.values(comparisonViews).map(view => view.caption),
      ]);
    });
    Lab.onLang(renderLanguage);
  });

  yearInput.addEventListener('input', () => {
    state.year = +yearInput.value;
    renderChart();
  });
  $$('[data-view]').forEach(button => button.addEventListener('click', () => {
    state.view = button.dataset.view;
    renderChart();
  }));
  $('#motion-toggle').addEventListener('click', () => {
    state.paused = !state.paused;
    syncMotion();
  });
  $('#read-year').addEventListener('click', () => {
    const data = sectors.map(({ name }, i) => L(name) + (Lab.lang === 'zh' ? '，' : ', ') + sayValue(asMeasure(state.year, i, state.view), state.view));
    const year = Lab.lang === 'zh' ? state.year + '年' : state.year;
    speakLive([year, ...data].join(Lab.lang === 'zh' ? '。' : '. '), $('#year-speech'));
  });
  $('#read-order').addEventListener('click', () => {
    const count = +crateCount.value;
    const price = +cratePrice.value;
    speakLive(Lab.lang === 'zh'
      ? count + '箱，每箱' + price + '加元，总额' + count * price + '加元。'
      : count + ' crates at ' + price + ' Canadian dollars each. Total ' + count * price + ' Canadian dollars.', $('#order-speech'));
  });
  [crateCount, cratePrice].forEach(input => input.addEventListener('input', renderOrder));
  const siteButtons = $$('[data-site]');
  siteButtons.forEach(button => button.addEventListener('click', () => {
    siteButtons.forEach(site => {
      const selected = site === button;
      site.setAttribute('aria-pressed', String(selected));
      document.getElementById(site.getAttribute('aria-controls')).hidden = !selected;
    });
  }));
  comparisonButtons.forEach(button => button.addEventListener('click', () => {
    comparisonView = button.dataset.compare;
    renderComparison();
  }));
  $('#read-comparison').addEventListener('click', () => {
    const isChinese = Lab.lang === 'zh';
    const figures = comparisonRows.map(({ dataset: { year } }) => {
      const value = sayValue(asMeasure(year, 1, comparisonView), comparisonView);
      return isChinese ? year + '年，' + value : year + ', ' + value;
    });
    speakLive([L(sectors[1].name), ...figures].join(isChinese ? '。' : '. '), $('#comparison-speech'));
  });
  claimButtons.forEach(button => button.addEventListener('click', () => {
    button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
    renderClaim(button);
  }));
  $$('[data-cargo]').forEach(button => {
    button.addEventListener('click', () => {
      chosen = chosen === button.dataset.cargo ? null : button.dataset.cargo;
      matchMessage = chosen ? labels.ready : null;
      renderMatches();
    });
    button.addEventListener('dragstart', event => {
      event.dataTransfer.setData('text/plain', button.dataset.cargo);
      event.dataTransfer.effectAllowed = 'move';
    });
  });
  $$('[data-place]').forEach(button => {
    button.addEventListener('click', event => matchCargo(button.dataset.place, chosen, event.detail === 0));
    button.addEventListener('dragover', event => {
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
      button.classList.add('is-drop');
    });
    button.addEventListener('dragleave', () => button.classList.remove('is-drop'));
    button.addEventListener('drop', event => {
      event.preventDefault();
      button.classList.remove('is-drop');
      const cargo = event.dataTransfer.getData('text/plain');
      if (sectors.some(sector => sector.id === cargo) && !matched.has(cargo)) matchCargo(button.dataset.place, cargo, false);
    });
  });
  $('#reset-matches').addEventListener('click', () => {
    matched.clear();
    chosen = null;
    matchMessage = labels.reset;
    renderMatches();
    $('[data-cargo]').focus();
  });

  resizeHarbor();
  new ResizeObserver(resizeHarbor).observe(canvas);
  const observer = new IntersectionObserver(entries => {
    onscreen = entries[0].isIntersecting;
    syncMotion();
  });
  observer.observe(canvas);
  reduced.addEventListener('change', event => {
    state.paused = event.matches;
    syncMotion();
  });
  document.addEventListener('visibilitychange', syncMotion);
})();
