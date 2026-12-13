(() => {
  'use strict';
  const pair = (en, zh) => ({ en, zh });
  const $ = selector => document.querySelector(selector);
  const $$ = (selector, host = document) => [...host.querySelectorAll(selector)];
  const L = Lab.L;
  const start = 1990;
  const end = 2023;
  const years = Array.from({ length: end - start + 1 }, (_, i) => start + i);
  const countries = {
    CHN: pair('China', '中国'),
    IND: pair('India', '印度'),
    JPN: pair('Japan', '日本'),
    KOR: pair('South Korea', '韩国')
  };
  const series = [
    { name: pair('Real GDP per person', '人均实际 GDP'), max: 60000, axis: pair('60,000', '60,000') },
    { name: pair('Investment share', '投资占比'), max: 50, axis: pair('50%', '50%') },
    { name: pair('Gross secondary enrollment', '中学毛入学率'), max: 110, axis: pair('110%', '110%') }
  ];
  const labels = {
    play: pair('▶ Play 1990–2023', '▶ 播放 1990—2023 年'),
    pause: pair('Ⅱ Pause', 'Ⅱ 暂停'),
    missing: pair('No data', '缺数据'),
    defaultChart: pair('Drag a chart or use the year slider. Solid lines show output per person. Dashed lines show the lower indicator.',
      '在图上拖动，或滑动年份滑块。实线表示人均产出，虚线表示下方的对照指标。'),
    turnChart: pair('From 2019 to 2020, output per person fell in India, Japan and South Korea. It rose in China.',
      '从 2019 到 2020 年，印度、日本和韩国的人均产出下降，中国的人均产出上升。'),
    gapChart: pair('Look at China’s lower chart in 2015. The band marks years with no reported enrollment value.',
      '看中国 2015 年的下图。带状阴影标出缺少入学率数据的年份。'),
    schoolChart: pair('The dashed lines show gross secondary enrollment. Shaded bands mark missing data.',
      '虚线表示中学毛入学率。带状阴影标出缺少数据的年份。'),
    shopStart: pair('The filled bags show how many the line can finish in one hour.', '实心图案表示流水线每小时能完成的布袋数量。'),
    shopDone: pair('★ Both stations can now work at 10 bags an hour.', '★ 两道工序现在都能达到每小时 10 袋。'),
    installed: pair('In use', '已启用'),
    onShelf: pair('On the shelf', '待启用'),
    training: pair('Training', '人员培训'),
    equipment: pair('Equipment', '设备添置'),
    beltPause: pair('Pause belt', '暂停传送带'),
    beltPlay: pair('Play belt', '启动传送带'),
    evidenceStart: pair('Read the values in the order of the selected years.', '按你所选年份的顺序读数。'),
    readEvidence: pair('Read this comparison aloud', '朗读这组对比数据'),
    enlargePhoto: pair('Enlarge photo', '放大照片'),
    videoTitle: pair('What Are Purchasing Power Parities? · World Bank Group', '什么是购买力平价？ · 世界银行集团'),
    voice: pair('Read-aloud voice', '朗读声音'),
    curriculum: pair('People’s Education Press · Grade 7 geography · Asia’s human geography and economy', '人教版七年级下册地理 · 亚洲的人文环境与区域经济'),
    evidenceTogether: pair('Both countries show rising output per person and a rising investment share over these ten years.',
      '这十年间，两国的人均产出与投资占比都上升了。'),
    evidenceApart: pair('Both countries’ output per person rose while their investment shares fell. The measures can move in opposite directions.',
      '这段时间，两国的人均产出都上升了，投资占比却下降了。两个指标可以朝相反方向变化。')
  };
  const number = new Intl.NumberFormat('en-US');
  const readout = (value, index) => index === 0 ? number.format(value) : value.toFixed(1) + '%';
  const valueAt = (country, index, year) => indicatorData[country][index][year - start];
  const displayAt = (country, index, year) => {
    const value = valueAt(country, index, year);
    return value === null ? L(labels.missing) : readout(value, index);
  };

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const state = { year: reducedMotion.matches ? end : start, lens: 1, chartNote: null,
    caseId: 'together', inUse: new Set(), shopNote: null, beltPaused: reducedMotion.matches };
  const chartCards = new Map();
  const yearControl = $('#year');
  const tour = $('#tour');
  let frame = 0;
  let run = null;
  let showIntro = true;
  const posX = year => (year - start) / (end - start) * 100;
  const posY = (value, index) => (1 - value / series[index].max) * 100;
  const notes = () => state.chartNote || (state.lens === 2 ? labels.schoolChart : labels.defaultChart);
  const plotTemplate = side => `<div class="chart-series${side ? ' side' : ''}">
    <p class="chart-stat"><output aria-live="off"></output><span></span></p>
    <div class="plot" aria-hidden="true"><svg viewBox="0 0 100 100" preserveAspectRatio="none"></svg>
      <div class="plot-cursor"></div><div class="plot-dot"></div></div>
    <span class="zero" aria-hidden="true">0</span>
  </div>`;

  function setText(node, value) {
    const text = typeof value === 'string' ? value : L(value);
    if (node.dataset.exhibitText === text) return;
    node.dataset.exhibitText = text;
    node.textContent = text;
  }

  function buildCharts() {
    for (const code of Object.keys(countries)) {
      const card = document.createElement('article');
      card.className = 'chart-card';
      card.innerHTML = `<h3></h3>${plotTemplate(false)}${plotTemplate(true)}`;
      $('#charts').append(card);
      const plots = $$('.chart-series', card).map(node => ({
        value: node.querySelector('output'), axis: node.querySelector('.chart-stat span'),
        svg: node.querySelector('svg'), plot: node.querySelector('.plot'), dot: node.querySelector('.plot-dot')
      }));
      for (const { plot } of plots) {
        const seek = event => {
          const bounds = plot.getBoundingClientRect();
          const position = Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width));
          choose(Math.round(start + position * (end - start)));
        };
        plot.addEventListener('pointerdown', event => {
          if (event.button !== 0 || !event.isPrimary) return;
          plot.setPointerCapture(event.pointerId);
          seek(event);
        });
        plot.addEventListener('pointermove', event => { if (plot.hasPointerCapture(event.pointerId)) seek(event); });
      }
      chartCards.set(code, { title: card.querySelector('h3'), plots });
    }
  }

  function trace(code, index) {
    const values = indicatorData[code][index];
    let path = '';
    let missing = '';
    let singles = '';
    values.forEach((value, i) => {
      const x = posX(start + i);
      const y = posY(value, index);
      if (value === null) {
        const left = Math.max(0, posX(start + i - .5));
        const width = Math.min(100, posX(start + i + .5)) - left;
        missing += `<rect class="missing-sample" x="${left}" y="0" width="${width}" height="100"/>`;
        return;
      }
      path += `${values[i - 1] == null ? 'M' : 'L'}${x.toFixed(3)} ${y.toFixed(3)} `;
      if (values[i - 1] == null && values[i + 1] == null) {
        singles += `<rect class="sample" x="${x - .6}" y="${y - 1.4}" width="1.2" height="2.8"/>`;
      }
    });
    const area = index === 0 ? `<path class="area" d="${path} L100 100 L0 100 Z"/>` : '';
    const kind = index ? 'extra' : 'gdp';
    return `${missing}<path class="${kind} preview" d="${path}"/>${area}<path class="${kind} revealed" d="${path}"/>${singles}`;
  }

  function renderLayers() {
    for (const [code, card] of chartCards) {
      setText(card.title, countries[code]);
      [0, state.lens].forEach((index, slot) => {
        const plot = card.plots[slot];
        setText(plot.axis, series[index].axis);
        if (plot.index === index) return;
        plot.index = index;
        plot.svg.innerHTML = trace(code, index);
      });
    }
    $$('[data-lens]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.lens === state.lens)));
    setText($('#atlas-caption'), notes());
  }

  function paintCursor(cursor) {
    for (const [code, card] of chartCards) {
      for (const plot of card.plots) {
        const low = valueAt(code, plot.index, Math.floor(cursor));
        const high = valueAt(code, plot.index, Math.ceil(cursor));
        plot.plot.style.setProperty('--x', posX(cursor) + '%');
        plot.dot.hidden = low === null || high === null;
        if (!plot.dot.hidden) {
          const value = low + (high - low) * (cursor % 1);
          plot.dot.style.setProperty('--y', posY(value, plot.index) + '%');
        }
      }
    }
  }

  function renderYear() {
    yearControl.value = state.year;
    setText($('#year-display'), String(state.year));
    for (const [code, card] of chartCards) {
      for (const plot of card.plots) {
        const value = valueAt(code, plot.index, state.year);
        const text = displayAt(code, plot.index, state.year);
        setText(plot.value, text);
        plot.value.classList.toggle('missing', value === null);
        const spoken = L(yearLine(code, plot.index, state.year));
        plot.value.setAttribute('aria-label', spoken);
        setReadParts(plot.value.parentElement, [spoken, series[plot.index].axis[Lab.lang]]);
      }
    }
  }

  function stopTour() {
    cancelAnimationFrame(frame);
    run = null;
    showIntro = false;
    setText(tour, labels.play);
    paintCursor(state.year);
  }

  function choose(year, lens = state.lens, note = null) {
    stopTour();
    Object.assign(state, { year, lens, chartNote: note });
    refreshChart();
  }

  function refreshChart() {
    renderLayers();
    renderYear();
    paintCursor(state.year);
  }

  function play(from, to, duration, note) {
    choose(from, state.lens, note);
    if (reducedMotion.matches) {
      choose(to, state.lens, note);
      return;
    }
    run = { began: performance.now(), from, to, duration };
    setText(tour, labels.pause);
    frame = requestAnimationFrame(tick);
  }

  function tick(now) {
    const progress = Math.min(1, Math.max(0, (now - run.began) / run.duration));
    const eased = progress * progress * (3 - 2 * progress);
    const cursor = run.from + (run.to - run.from) * eased;
    const year = Math.round(cursor);
    if (year !== state.year) {
      state.year = year;
      renderYear();
    }
    paintCursor(cursor);
    if (progress < 1) frame = requestAnimationFrame(tick);
    else stopTour();
  }

  function yearLine(code, index, year) {
    const val = valueAt(code, index, year);
    const rounded = val === null ? '' : readout(val, index);
    const unit = index === 0 && val !== null ? pair(' international dollars', ' 国际元') : pair('', '');
    const value = val === null ? labels.missing : pair(rounded + unit.en, rounded + unit.zh);
    return pair(`${countries[code].en}, ${year}, ${series[index].name.en}: ${value.en}.`,
      `${countries[code].zh}，${year} 年，${series[index].name.zh}：${value.zh}。`);
  }

  function setReadParts(node, parts) {
    node.dataset.readPara = JSON.stringify(parts);
    node.lang = Lab.lang;
  }

  function speakLines(lines) {
    const language = Lab.lang;
    function next(i, ok = true) {
      if (!ok || i === lines.length || language !== Lab.lang) return;
      Lab.speak(lines[i][language], { lang: language, onend: played => next(i + 1, played) });
    }
    next(0);
  }

  function readYear() {
    if (run) stopTour();
    speakLines(Object.keys(countries).flatMap(code => [0, state.lens].map(index => yearLine(code, index, state.year))));
  }

  const receipts = [
    { id: 'layout', name: pair('Practice laying out patterns', '练习排放裁剪纸样'), kind: 'people', step: 'cut',
      detail: pair('Pattern practice builds the cutters’ skills.', '练习排放纸样，提高的是裁布工人的技能。') },
    { id: 'stitches', name: pair('Practice sewing straight seams', '练习缝直线'), kind: 'people', step: 'sew',
      detail: pair('Sewing practice helps workers make straight seams faster.', '练习缝直线，能让工人更快缝好布袋。') },
    { id: 'cutter', name: pair('Buy a rotary fabric cutter', '添置滚轮裁布刀'), kind: 'tools', step: 'cut',
      detail: pair('A fabric cutter is a tool the workshop can use again and again.', '裁布刀可以反复使用，是工坊的生产工具。') },
    { id: 'machine', name: pair('Buy a faster sewing machine', '添置更快的缝纫机'), kind: 'tools', step: 'sew',
      detail: pair('A faster sewing machine can sew more bags per hour.', '更快的缝纫机每小时可以缝更多布袋。') }
  ];
  const shopText = {
    cut: n => pair(`Cloth for ${n} bags per hour`, `每小时裁 ${n} 袋的布`),
    sew: n => pair(`Up to ${n} bags per hour`, `每小时最多缝 ${n} 袋`),
    output: (n, step) => pair(`${n} finished bags per hour. ${step.en}`, `每小时完成 ${n} 个布袋。${step.zh}`),
    pace: {
      cut: pair('Cutting sets the pace.', '裁布决定成品速度。'),
      sew: pair('Sewing sets the pace.', '缝合决定成品速度。'),
      tied: pair('Both stations work at the same pace.', '两道工序速度相同。')
    }
  };

  function toggleReceipt(id) {
    const item = receipts.find(receipt => receipt.id === id);
    if (!item) return;
    const removed = state.inUse.delete(id);
    if (!removed) state.inUse.add(id);
    state.shopNote = removed ? receiptRemoved(item) : item.detail;
    renderShop();
  }

  const receiptRemoved = item => pair('Removed: ' + item.name.en + '.', '已收回：' + item.name.zh + '。');

  function buildShop() {
    $('#belt').innerHTML = Array.from({ length: 10 }, (_, i) => `<svg viewBox="0 0 24 24" style="--bag:${i}">
      <path d="M4 8h16l1.5 13h-19z" fill="currentColor"/><path d="M8 9V6a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/>
      <path d="M7 16h10" stroke="#102a25" stroke-dasharray="1.5 1.5"/></svg>`).join('');
    $('#receipts').innerHTML = ['people', 'tools'].map(kind => `<section class="receipt-group">
      <h4 id="group-${kind}"></h4>${receipts.filter(item => item.kind === kind).map(item =>
        `<button type="button" class="receipt" data-receipt="${item.id}"><span></span><small></small></button>`).join('')}
    </section>`).join('');
    for (const button of $$('.receipt')) {
      button.addEventListener('click', () => toggleReceipt(button.dataset.receipt));
    }
    $('#belt-motion').addEventListener('click', () => {
      state.beltPaused = !state.beltPaused;
      renderBelt();
    });
  }

  function renderBelt() {
    $('#belt').classList.toggle('paused', state.beltPaused);
    $('#belt-motion').hidden = reducedMotion.matches;
    setText($('#belt-motion'), state.beltPaused ? labels.beltPlay : labels.beltPause);
  }

  function renderShop() {
    const active = receipts.filter(item => state.inUse.has(item.id));
    const cut = 6 + 2 * active.filter(item => item.step === 'cut').length;
    const sew = 6 + 2 * active.filter(item => item.step === 'sew').length;
    const out = Math.min(cut, sew);
    const pace = shopText.pace[cut < sew ? 'cut' : sew < cut ? 'sew' : 'tied'];
    setText($('#cut-rate'), shopText.cut(cut));
    setText($('#sew-rate'), shopText.sew(sew));
    setText($('#shop-caption'), shopText.output(out, pace));
    setText($('#shop-note'), active.length === receipts.length ? labels.shopDone : state.shopNote || labels.shopStart);
    setText($('#group-people'), labels.training);
    setText($('#group-tools'), labels.equipment);
    $$('#belt svg').forEach((bag, i) => bag.classList.toggle('filled', i < out));
    for (const button of $$('.receipt')) {
      const item = receipts.find(r => r.id === button.dataset.receipt);
      const installed = state.inUse.has(item.id);
      button.setAttribute('aria-pressed', String(installed));
      setText(button.querySelector('span'), item.name);
      setText(button.querySelector('small'), installed ? labels.installed : labels.onShelf);
    }
    renderBelt();
  }

  const evidence = {
    a: $('#year-a'), b: $('#year-b'), first: $('#country-a'),
    second: $('#country-b'), lens: $('#evidence-lens')
  };
  const compareGroup = pair('Compare date ranges', '选择对比时段');
  const addOptions = (select, entries, value) => {
    select.replaceChildren(...entries.map(([id, text]) => new Option(text, id)));
    select.value = value;
  };

  function setCase(id) {
    const earlier = id === 'together';
    evidence.a.value = earlier ? '2000' : '2010';
    evidence.b.value = earlier ? '2010' : '2023';
    evidence.first.value = 'CHN';
    evidence.second.value = 'IND';
    evidence.lens.value = '1';
    state.caseId = id;
    renderEvidence();
  }

  function renderOptions() {
    const entries = Object.entries(countries).map(([id, name]) => [id, L(name)]);
    addOptions(evidence.first, entries, evidence.first.value || 'CHN');
    addOptions(evidence.second, entries, evidence.second.value || 'IND');
    addOptions(evidence.lens, [[1, L(series[1].name)], [2, L(series[2].name)]], evidence.lens.value || '1');
    $('.case-buttons').setAttribute('aria-label', L(compareGroup));
  }

  function buildEvidence() {
    $('#evidence-results').innerHTML = Array.from({ length: 2 }, () => `<article class="evidence-result">
      <h3></h3>${Array.from({ length: 2 }, () => `<div class="evidence-row">
        <p class="evidence-metric"></p>
        <div class="evidence-track" aria-hidden="true"><i class="track-dot start"></i><i class="track-dot finish"></i><i class="track-span"></i></div>
        <p class="evidence-values"></p>
      </div>`).join('')}
    </article>`).join('');
  }

  function evidenceLines() {
    return [evidence.first.value, evidence.second.value].flatMap(code =>
      [0, +evidence.lens.value].flatMap(index => [evidence.a.value, evidence.b.value].map(year => yearLine(code, index, +year))));
  }

  function renderEvidence() {
    $('#together').setAttribute('aria-pressed', String(state.caseId === 'together'));
    $('#apart').setAttribute('aria-pressed', String(state.caseId === 'apart'));
    const note = state.caseId === 'together' ? labels.evidenceTogether :
      state.caseId === 'apart' ? labels.evidenceApart : labels.evidenceStart;
    setText($('#evidence-note'), note);
    const lens = +evidence.lens.value;
    const [a, b] = [+evidence.a.value, +evidence.b.value];
    $$('.evidence-result').forEach((card, i) => {
      const code = i === 0 ? evidence.first.value : evidence.second.value;
      setText(card.querySelector('h3'), countries[code]);
      $$('.evidence-row', card).forEach((row, slot) => {
        const index = slot === 0 ? 0 : lens;
        const track = row.querySelector('.evidence-track');
        const first = valueAt(code, index, a);
        const last = valueAt(code, index, b);
        track.style.setProperty('--from', (first ?? 0) / series[index].max * 100 + '%');
        track.style.setProperty('--to', (last ?? 0) / series[index].max * 100 + '%');
        track.classList.toggle('no-start', first === null);
        track.classList.toggle('no-finish', last === null);
        setText(row.querySelector('.evidence-metric'), series[index].name);
        const values = row.querySelector('.evidence-values');
        setText(values, a + ' · ' + displayAt(code, index, a) + ' → ' + b + ' · ' + displayAt(code, index, b));
        setReadParts(values, [a, b].map(year => L(yearLine(code, index, year))));
      });
    });
  }

  function basketLine(place, cost) {
    return place === 'a' ? pair(`Place A · ${cost} local units`, `甲地 · ${cost} 个当地货币单位`) :
      pair(`Place B · ${cost} local units`, `乙地 · ${cost} 个当地货币单位`);
  }

  function updateBaskets() {
    const count = +$('#baskets').value;
    setText($('#basket-count'), String(count));
    setText($('#basket-a'), basketLine('a', count * 10));
    setText($('#basket-b'), basketLine('b', count * 20));
    $$('#basket-icons span').forEach((icon, i) => { icon.hidden = i >= count; });
  }

  const videoId = 'pWtuuem54tQ';
  const dialog = $('#video-dialog');

  function openVideo() {
    const player = document.createElement('iframe');
    player.src = 'https://www.youtube-nocookie.com/embed/' + videoId + '?autoplay=1&rel=0';
    player.title = L(labels.videoTitle);
    player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    player.allowFullscreen = true;
    $('#video-player').replaceChildren(player);
    dialog.showModal();
  }

  function quizStrings() {
    const { q, right, wrong, nextQ, again, done } = Lab.UI;
    const lines = [right, nextQ, again, ...quiz.map(({ options, answer }) =>
      pair(wrong.en + options[answer].en, wrong.zh + options[answer].zh))];
    for (const template of [q, done]) {
      for (let i = 0; i <= quiz.length; i++) {
        const fill = text => text.replace('{n}', i).replace('{s}', i).replace('{t}', quiz.length);
        if (template !== q || i > 0) lines.push(pair(fill(template.en), fill(template.zh)));
      }
    }
    return lines;
  }

  const quiz = [
    {
      q: pair('A workshop trains its workers to sew straight seams. Which type of capital increases?', '工坊培训工人缝直线。增加了哪种资本？'),
      options: [pair('Human capital', '人力资本'), pair('Capital goods', '资本品'), pair('The population', '人口'), pair('The stock of unsold bags', '待售布袋的库存')],
      explain: pair('Training builds skills. Those skills are part of human capital.', '培训提高了工人的技能。技能属于人力资本。')
    },
    {
      q: pair('Which purchase adds a capital good to a sewing workshop?', '缝纫工坊买哪样东西，会增加一件资本品？'),
      options: [pair('A sewing machine used for years', '一台可以用多年的缝纫机'), pair('A sewing lesson', '一节缝纫课'),
        pair('Lunch for the workers', '工人的午饭'), pair('A bag for the owner to use at home', '店主在家用的布袋')],
      explain: pair('A sewing machine is a durable tool used to make other goods.', '缝纫机是耐用的生产工具，可以用来制造其他产品。')
    },
    {
      q: pair('A small economy produces 900,000 international dollars of output. It has 100 residents. What is output per person?',
        '某小型经济体的总产出是 90 万国际元，有 100 名居民。人均产出是多少？'),
      options: [pair('9,000 international dollars', '9,000 国际元'), pair('900,000 international dollars', '900,000 国际元'),
        pair('90,000 international dollars', '90,000 国际元'), pair('900 international dollars', '900 国际元')],
      explain: pair('Divide the total by the population. 900,000 ÷ 100 equals 9,000.', '总产出除以人口数。900,000 ÷ 100 等于 9,000。')
    },
    {
      q: pair('Why use constant PPP units to compare output per person over time and across countries?',
        '为什么跨年份、跨国家比较人均产出时，要用按购买力平价换算的不变价单位？'),
      options: [pair('They account for differences in prices and use a fixed price reference.', '这种单位考虑各地价格差异，并使用固定的价格基准。'),
        pair('They turn total output into household income.', '这种单位把总产出变成家庭收入。'), pair('They measure how many students enroll.', '这种单位衡量有多少学生入学。'),
        pair('They make the price of every item the same everywhere.', '这种单位让每种商品在各地的价格都相同。')],
      explain: pair('PPP compares buying power across places. Constant prices help us compare actual output across years.',
        '购买力平价让各地的购买力可以比较。不变价有助于比较不同年份的实际产出。')
    },
    {
      q: pair('A country’s line for secondary enrollment has a gap in 2015. What does the gap tell you?',
        '某国中学毛入学率的曲线在 2015 年断开了。这个空白说明什么？'),
      options: [pair('This dataset gives no value for that year.', '这份数据没有给出那一年的数值。'),
        pair('Nobody enrolled that year.', '那一年没有人入学。'), pair('Enrollment was exactly 100%.', '毛入学率正好是 100%。'),
        pair('It must equal the previous year’s value.', '它一定等于上一年的数值。')],
      explain: pair('A blank marks an unavailable value. An actual zero would appear at the bottom of the chart.',
        '空白表示数值缺失。如果实际数值是零，图上会在底部标出。')
    },
    {
      q: pair('Japan’s gross secondary enrollment in 2015 was about 102%. How can that happen?',
        '日本 2015 年的中学毛入学率约为 102%。为什么能超过 100%？'),
      options: [pair('The count can include students outside the official age group.', '在读人数可以包括超出规定学龄范围的学生。'),
        pair('The number is a share of GDP.', '这个百分比表示占 GDP 的比重。'), pair('Every student attended two schools.', '每名学生都在两所学校上学。'),
        pair('The figure counts only students at the official ages.', '这个数只统计处于规定学龄的学生。')],
      explain: pair('The top of the fraction counts all enrolled students. The bottom counts only the official age group.',
        '分子统计所有在读学生，分母只统计相应学龄的人口。')
    },
    {
      q: pair('From 2010 to 2023, India’s investment share fell from 39.8% to 34.5%. What else did the data show?',
        '2010—2023 年，印度的投资占比从 39.8% 降至 34.5%。人均实际产出怎样变化？'),
      options: [pair('Real output per person rose.', '人均实际产出上升了。'),
        pair('Real output per person fell to zero.', '人均实际产出降到了零。'), pair('Real output per person stayed the same.', '人均实际产出保持不变。'),
        pair('Real output per person has no data for 2023.', '缺少 2023 年的人均实际产出数据。')],
      explain: pair('Real GDP per person rose from about 4,914 to 8,871 international dollars. An investment share measures a fraction of GDP.',
        '人均实际 GDP 从约 4,914 国际元升至 8,871 国际元。投资占比衡量的是资本形成总额占 GDP 的比重。')
    },
    {
      q: pair('Enrollment and output per person rose together. What would help you investigate whether schooling raised output?',
        '入学率和人均产出一起上升。要研究上学是否提高了产出，哪些资料更有帮助？'),
      options: [pair('Evidence on timing, skills gained, and other factors that changed', '有关变化先后、学到的技能及其他因素的资料'),
        pair('A chart that connects every missing point', '一张把所有缺失点都连起来的图'),
        pair('The same two lines printed at a larger size', '把原来的两条曲线放大打印'),
        pair('A list of population totals with no dates', '一份没有年份的人口总数列表')],
      explain: pair('The lines show when enrollment and output rose. Evidence about timing, skills and other changes can help test whether schooling raised output.',
        '曲线显示了入学率和产出何时上升。要判断上学是否提高了产出，还可以查各项变化的先后、学生学到的技能和其他因素。')
    }
  ].map(q => ({ ...q, answer: 0 }));

  const bilingualRows = strings => strings.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);

  function readAll() {
    const numericSpeech = [0, 1, 2].flatMap(index => Object.keys(countries).flatMap(code =>
      years.map(year => yearLine(code, index, year))));
    const baskets = Array.from({ length: 6 }, (_, i) => [basketLine('a', (i + 1) * 10), basketLine('b', (i + 1) * 20)]).flat();
    const rates = [6, 8, 10].flatMap(n => [shopText.cut(n), shopText.sew(n),
      ...Object.values(shopText.pace).map(step => shopText.output(n, step))]);
    const staticText = $$(':is(header.asia-heading, main, .lab-nav, .lab-footer) :is([data-zh], [data-zh-html], a, img[data-alt-zh])').flatMap(el => {
      if (el.dataset.altZh) return [pair(el.dataset.altEn, el.dataset.altZh)];
      if (el.dataset.zh) return [pair(el.dataset.en ?? el.textContent, el.dataset.zh)];
      if (el.dataset.zhHtml) {
        const spaced = source => source.replace(/<br\s*\/?\s*>/gi, ' ').replace(/\s+/g, ' ').trim();
        return [pair(spaced(el.dataset.enHtml), spaced(el.dataset.zhHtml))];
      }
      if (el.matches('main a') && !el.querySelector('[data-zh]')) return [pair(el.textContent, el.textContent)];
      return [];
    });
    return bilingualRows([
      ...staticText, ...Object.values(labels), ...Object.values(countries), ...quizStrings(),
      ...series.flatMap(s => [s.name, s.axis]), compareGroup,
      ...receipts.flatMap(r => [r.name, r.detail, receiptRemoved(r), ...[labels.installed, labels.onShelf].map(status =>
        pair(r.name.en + ' ' + status.en, r.name.zh + ' ' + status.zh))]),
      ...[...years, 0, 1, 2, 3, 4, 5, 6].map(n => pair(String(n), String(n))), ...numericSpeech, ...baskets, ...rates
    ]);
  }

  Lab.ready(() => {
    buildCharts();
    buildShop();
    for (const select of [evidence.a, evidence.b]) addOptions(select, years.map(y => [y, String(y)]), start);
    buildEvidence();
    renderOptions();
    setCase('together');
    $('#basket-icons').innerHTML = Array.from({ length: 6 }, () => '<span>▤</span>').join('');
    const photoDialog = $('#photo-dialog');
    let photoTrigger;
    for (const button of $$('.photo-preview')) {
      button.addEventListener('click', () => {
        photoTrigger = button;
        const title = document.getElementById(button.getAttribute('aria-describedby'));
        const img = button.querySelector('img');
        setText($('#photo-heading'), pair(title.dataset.en, title.dataset.zh));
        const detail = $('#photo-detail');
        detail.alt = img.alt;
        detail.src = img.src;
        photoDialog.showModal();
      });
    }
    $('#close-photo').addEventListener('click', () => photoDialog.close());
    photoDialog.addEventListener('close', () => photoTrigger?.focus());
    $('#open-video').addEventListener('click', openVideo);
    $('#close-video').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      $('#video-player').replaceChildren();
      $('#open-video').focus();
    });
    $$('img[data-alt-zh]').forEach(img => { img.dataset.altEn = img.alt; });

    const quizBox = $('#quiz');
    if (Lab.collectAll) quizBox.hidden = false;
    Lab.quiz(quizBox, quiz, { count: 8 });
    const question = quizBox.querySelector('.qtext');
    question.tabIndex = -1;
    const feedback = quizBox.querySelector('.feedback');
    feedback.setAttribute('role', 'status');
    $('#begin-quiz').addEventListener('click', event => {
      event.currentTarget.hidden = true;
      quizBox.hidden = false;
      question.focus();
    });
    quizBox.addEventListener('click', event => {
      if (event.target.closest('.opt')) quizBox.querySelector('.qnext').focus();
      if (event.target.closest('.qnext')) question.focus();
    });
    if (Lab.collectAll) Lab.registerPool(bilingualRows(quiz.flatMap(q => [q.q, ...q.options, q.explain])));
    Lab.readAll(readAll);

    yearControl.addEventListener('input', () => choose(+yearControl.value));
    tour.addEventListener('click', () => { if (run) stopTour(); else play(start, end, 7600, null); });
    $('#bend').addEventListener('click', () => play(2019, 2020, 950, labels.turnChart));
    $('#gap').addEventListener('click', () => choose(2015, 2, labels.gapChart));
    $('#speak-year').addEventListener('click', readYear);
    $$('[data-lens]').forEach(btn => btn.addEventListener('click', () => choose(state.year, +btn.dataset.lens)));
    $('#revisit').addEventListener('click', () => choose(2015, 1));
    $('#baskets').addEventListener('input', updateBaskets);
    $('#together').addEventListener('click', () => setCase('together'));
    $('#apart').addEventListener('click', () => setCase('apart'));
    $('#read-evidence').addEventListener('click', () => speakLines(evidenceLines()));
    Object.values(evidence).forEach(select => select.addEventListener('change', () => {
      state.caseId = null;
      renderEvidence();
    }));
    reducedMotion.addEventListener('change', event => {
      if (event.matches && run) stopTour();
      state.beltPaused = event.matches;
      renderBelt();
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden && run) stopTour(); });

    Lab.onLang(() => {
      refreshChart();
      setText($('#read-evidence'), labels.readEvidence);
      $$('img[data-alt-zh]').forEach(img => { img.alt = Lab.lang === 'zh' ? img.dataset.altZh : img.dataset.altEn; });
      $$('.photo-preview').forEach(button => button.setAttribute('aria-label', L(labels.enlargePhoto)));
      if (photoTrigger) {
        const title = document.getElementById(photoTrigger.getAttribute('aria-describedby'));
        setText($('#photo-heading'), pair(title.dataset.en, title.dataset.zh));
        $('#photo-detail').alt = photoTrigger.querySelector('img').alt;
      }
      const voice = $('.lab-voice');
      voice.title = L(labels.voice);
      voice.setAttribute('aria-label', voice.title);
      const theme = $('.lab-theme');
      theme.title = L(Lab.UI.theme);
      theme.setAttribute('aria-label', theme.title);
      setText($('.lab-footer > p'), labels.curriculum);
      $('#video-player iframe')?.setAttribute('title', L(labels.videoTitle));
      setText(tour, run ? labels.pause : labels.play);
      updateBaskets();
      renderShop();
      renderOptions();
      renderEvidence();
    });
    if (!reducedMotion.matches && !Lab.collectAll && 'IntersectionObserver' in window) {
      const introObserver = new IntersectionObserver(entries => {
        if (!entries[0].isIntersecting) return;
        introObserver.disconnect();
        if (showIntro && !document.hidden) play(start, end, 7600, null);
      }, { threshold: .12 });
      introObserver.observe($('#charts'));
    } else if (!reducedMotion.matches && !Lab.collectAll) {
      play(start, end, 7600, null);
    }
  });
})();
