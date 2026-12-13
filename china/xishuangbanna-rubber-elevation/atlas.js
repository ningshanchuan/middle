(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const B = (en, zh) => ({ en, zh });
  const T = (en, zh) => L(B(en, zh));
  const { years, land } = window.RubberAtlas;
  const panels = $$('.map-layer');
  const yearButtons = $$('[data-year]');
  const bandButtons = $$('[data-band]');
  const shareButtons = $$('[data-denominator]');
  const range = $('#band-range');
  const map = $('.map-art');
  const mapPlate = $('.map-plate');
  const all = $('#all-bands');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const bands = [
    B('900 m and below', '900 米及以下'),
    B('above 900 m through 1,200 m', '高于 900 米至 1,200 米'),
    B('above 1,200 m', '高于 1,200 米'),
    B('all elevations', '全部海拔'),
  ];
  const words = {
    play: B('Play years', '播放年份'),
    pause: B('Pause', '暂停'),
    replay: B('Replay years', '重播年份'),
    rubberLabel: B('All rubber on the grid', '网格记录的全部胶园'),
    landLabel: B('All land in the band', '该海拔段的全部土地'),
    totalLand: B('All land in Xishuangbanna', '西双版纳全部土地'),
    rubberSense: B('Share of the prefecture’s mapped rubber within this band', '该海拔段胶园占全部胶园的比例'),
    allRubberSense: B('The selection includes all mapped rubber', '所选范围包括网格记录的全部胶园'),
    landSense: B('Share of the selected land planted with rubber', '所选范围内胶园占土地的比例'),
    gridNote: B('Both areas use 30 m grid cells with an elevation label.', '两项面积都按有海拔记录的 30 米网格计算。'),
    mapName: B('Map of rubber plantations in Xishuangbanna', '西双版纳胶园地图'),
    coarse: B('At 30 m, five pixels fit across. The marked cell straddles the plantation edge.', '用 30 米像元，横向排 5 格。白框跨过了胶园边缘。'),
    fine: B('At 5 m, 30 pixels fit across. The mixed cell covers a smaller area.', '用 5 米像元，横向排 30 格。混合像元覆盖的面积更小。'),
    photoAlt: B('Tall rubber trees in Xishuangbanna Tropical Botanical Garden', '西双版纳热带植物园里高大的橡胶树'),
  };

  // Compare the published totals with the band areas counted on the 30 m grid.
  const areaScale = 450000;
  const allLand = land.reduce((sum, item) => sum + item, 0);
  const mappedArea = year => year.rubber.reduce((sum, item) => sum + item, 0);
  const area = (year, band) => band === 3 ? mappedArea(year) : year.rubber[band];
  const startingSelection = { year: 0, band: 3, previousBand: 1, mode: 'rubber' };
  const state = { ...startingSelection, playing: false };
  let timer = 0;
  let drag = null;
  let cancelledDrag = false;
  let autoPending = !motion.matches && !Lab.collectAll;
  let inView = false;
  let assetsReady = false;
  const mapAssets = [null, null, null];
  const terrain = $('#terrain');
  const digits = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
  const decimals = new Intl.NumberFormat('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const hectares = n => digits.format(n) + T(' ha', ' 公顷');
  const percent = n => n > 0 && n < .05 ? '<0.1%' : decimals.format(n) + '%';

  const rows = years.map((year, i) => {
    const row = document.createElement('tr');
    const chart = document.createElement('tr');
    row.innerHTML = '<th scope="row"></th><td data-read-live></td><td data-read-live></td>';
    chart.innerHTML = '<td class="bar-cell" colspan="3" aria-hidden="true"><div class="area-bar"><div></div></div></td>';
    row.cells[0].textContent = year.year;
    $('.area-bar', chart).style.width = (100 * year.total / areaScale) + '%';
    $('#area-rows').append(row, chart);
    return { row, chart, fill: $('.area-bar > div', chart), year, index: i };
  });

  const shareMeaning = () => state.mode === 'land' ? words.landSense
    : state.band === 3 ? words.allRubberSense : words.rubberSense;

  function renderMapAvailability() {
    const missing = (terrain.complete && !terrain.naturalWidth) || mapAssets[state.year] === false;
    map.hidden = missing;
    $('#map-date').hidden = missing;
    $('#map-fallback').hidden = !missing;
  }

  function render(animate = false) {
    const year = years[state.year];
    const band = L(bands[state.band]);
    const numerator = area(year, state.band);
    const isLand = state.mode === 'land';
    const denominator = isLand ? (state.band === 3 ? allLand : land[state.band]) : mappedArea(year);
    const share = numerator / denominator * 100;

    map.classList.toggle('year-transition', animate);
    map.style.setProperty('--map-position', (100 * state.band / 3) + '%');
    panels.forEach((panel, i) => panel.classList.toggle('current', i === state.year));
    yearButtons.forEach((button, i) => button.setAttribute('aria-pressed', i === state.year));
    bandButtons.forEach((button, i) => button.setAttribute('aria-pressed', i === state.band));
    shareButtons.forEach(button => button.setAttribute('aria-pressed', button.dataset.denominator === state.mode));
    all.setAttribute('aria-pressed', state.band === 3);
    range.value = state.previousBand;
    range.setAttribute('aria-valuetext', L(bands[state.previousBand]));
    $('#map-date').textContent = T(String(year.year), year.year + ' 年');
    renderMapAvailability();
    $('#area-total').textContent = hectares(year.total);
    const prefectureShare = percent(year.landShare);
    $('#land-total').textContent = T(year.year + ' · ' + prefectureShare + ' of the prefecture',
      year.year + ' 年 · 占全州土地的 ' + prefectureShare);
    $('#map-description').textContent = L(words.mapName) + ' · ' + year.year + ' · ' + band + ' · ' + hectares(numerator);
    rows.forEach(({ row, chart, fill, year: record, index }) => {
      const selected = index === state.year;
      const part = area(record, state.band);
      const rubber = record.total;
      row.classList.toggle('active', selected);
      chart.classList.toggle('active', selected);
      row.cells[0].classList.toggle('current-year', selected);
      if (selected) row.cells[0].setAttribute('aria-current', 'true');
      else row.cells[0].removeAttribute('aria-current');
      row.cells[1].textContent = hectares(part);
      row.cells[2].textContent = hectares(rubber);
      fill.style.width = (100 * part / rubber) + '%';
    });
    $('#ratio-context').textContent = T(year.year + ' · ' + band, year.year + ' 年 · ' + band);
    $('#ratio-percent').textContent = percent(share);
    $('#ratio-question').textContent = L(shareMeaning());
    $('#ratio-fill').style.width = share + '%';
    $('#ratio-part').textContent = hectares(numerator);
    $('#ratio-base-label').textContent = L(isLand ? (state.band === 3 ? words.totalLand : words.landLabel) : words.rubberLabel);
    $('#ratio-base').textContent = hectares(denominator);
    $('#ratio-note').textContent = L(words.gridNote);
    renderPlay();
  }

  function renderPlay() {
    $('#play-symbol').textContent = state.playing ? 'Ⅱ' : state.year === years.length - 1 ? '↻' : '▶';
    $('#play-label').textContent = L(state.playing ? words.pause : state.year === years.length - 1 ? words.replay : words.play);
  }

  function pause() {
    clearTimeout(timer);
    state.playing = false;
    autoPending = false;
    map.classList.remove('year-transition');
    renderPlay();
  }

  function reset() {
    pause();
    Object.assign(state, startingSelection);
    render();
  }

  function queueNextYear() {
    timer = setTimeout(() => {
      state.year += 1;
      if (state.year === years.length - 1) state.playing = false;
      else queueNextYear();
      render(!motion.matches);
    }, 1650);
  }

  function play() {
    autoPending = false;
    state.playing = true;
    renderPlay();
    queueNextYear();
  }

  function chooseBand(band) {
    pause();
    state.band = band;
    if (band < 3) state.previousBand = band;
    render();
  }

  yearButtons.forEach((button, i) => button.addEventListener('click', () => {
    pause();
    state.year = i;
    render();
  }));
  bandButtons.forEach((button, i) => button.addEventListener('click', () => chooseBand(i)));
  all.addEventListener('click', () => chooseBand(state.band === 3 ? state.previousBand : 3));
  shareButtons.forEach(button => button.addEventListener('click', () => {
    pause();
    state.mode = button.dataset.denominator;
    render();
  }));
  $('#show-example').addEventListener('click', () => {
    state.year = 2;
    state.mode = 'rubber';
    chooseBand(1);
    $('#shares').focus({ preventScroll: true });
  });

  const photoToggle = $('#photo-toggle');
  const photo = $('#rubber-photo');
  function hidePhotoControl() { photoToggle.hidden = true; }
  photo.addEventListener('error', hidePhotoControl);
  if (photo.complete && !photo.naturalWidth) hidePhotoControl();
  photoToggle.addEventListener('click', () => {
    photoToggle.setAttribute('aria-pressed', photoToggle.getAttribute('aria-pressed') === 'false');
  });

  const readShare = $('#read-share');
  readShare.hidden = !window.speechSynthesis;
  readShare.addEventListener('click', () => {
    const part = $('#ratio-part').textContent;
    const base = $('#ratio-base').textContent;
    const share = $('#ratio-percent').textContent;
    const result = shareMeaning();
    Lab.speak(T(
      `${$('#ratio-context').textContent}. ${L(result)}. ${part} divided by ${base} is ${share.replace('<', 'less than ')}.`,
      `${$('#ratio-context').textContent}。${L(result)}。${part}除以${base}，得到${share.replace('<', '不到 ')}。`
    ));
  });

  range.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    cancelledDrag = false;
    drag = { id: event.pointerId, band: state.band, previousBand: state.previousBand };
    pause();
  });
  range.addEventListener('input', () => {
    if (cancelledDrag) range.value = state.previousBand;
    else chooseBand(range.valueAsNumber);
  });
  window.addEventListener('pointerup', event => {
    if (drag?.id !== event.pointerId) return;
    drag = null;
    if (state.band === 3) chooseBand(range.valueAsNumber);
  });
  function cancelDrag() {
    if (!drag) return;
    state.band = drag.band;
    state.previousBand = drag.previousBand;
    drag = null;
    cancelledDrag = true;
    render();
  }
  function cancelPointer(event) {
    if (drag?.id === event.pointerId) cancelDrag();
  }
  window.addEventListener('pointercancel', cancelPointer);
  range.addEventListener('lostpointercapture', cancelPointer);
  window.addEventListener('blur', cancelDrag);
  range.addEventListener('keydown', event => {
    if (event.key === 'Escape') cancelDrag();
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'].includes(event.key)) return;
    cancelledDrag = false;
    if (state.band === 3) chooseBand(range.valueAsNumber);
    pause();
  });
  $('#play-survey').addEventListener('click', () => {
    if (state.playing) pause();
    else {
      if (state.year === years.length - 1) {
        state.year = 0;
        render();
      }
      play();
    }
  });
  $('#reset-survey').addEventListener('click', reset);
  motion.addEventListener('change', event => { if (event.matches) pause(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelDrag();
      if (state.playing) pause();
    } else maybeAutoplay();
  });

  const pixelButtons = $$('[data-pixel]');
  let pixelWidth = 30;
  function renderPixels() {
    const cell = pixelWidth / 150;
    const grid = $('#pixel-grid');
    grid.style.setProperty('--cell-size', (100 * cell) + '%');
    grid.style.setProperty('--sample-x', (100 * cell * Math.floor(.505 / cell)) + '%');
    grid.style.setProperty('--sample-y', (100 * cell * Math.floor(.35 / cell)) + '%');
    $('#pixel-note').textContent = L(pixelWidth === 30 ? words.coarse : words.fine);
    pixelButtons.forEach(button => button.setAttribute('aria-pressed', Number(button.dataset.pixel) === pixelWidth));
  }
  pixelButtons.forEach(button => button.addEventListener('click', () => {
    pixelWidth = Number(button.dataset.pixel);
    renderPixels();
  }));

  function maybeAutoplay() {
    if (autoPending && inView && assetsReady && !document.hidden) play();
  }
  const mapImages = years.map(({ year }, index) => {
    const raster = new Image();
    raster.src = 'xishuangbanna-rubber-elevation/rubber-' + year + '.webp';
    return raster.decode().then(() => {
      mapAssets[index] = true;
    }, () => {
      mapAssets[index] = false;
    }).then(renderMapAvailability);
  });
  terrain.addEventListener('error', renderMapAvailability);
  Promise.all([...mapImages, terrain.decode().catch(renderMapAvailability)]).then(() => {
    assetsReady = !!terrain.naturalWidth && mapAssets.every(Boolean);
    maybeAutoplay();
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) maybeAutoplay();
      else if (state.playing) pause();
    });
    observer.observe(mapPlate);
  } else inView = true;

  const quiz = [
    {
      q: B('Where is Xishuangbanna?', '西双版纳位于哪里？'),
      options: [B('Southern Yunnan', '云南南部'), B('Northern Yunnan', '云南北部'), B('Eastern Zhejiang', '浙江东部')],
      answer: 0,
      explain: B('The study area is in southern Yunnan, near 22° north latitude.', '研究区位于云南南部，大约在北纬 22°。'),
    },
    {
      q: B('Which year had the largest mapped rubber area?', '哪一年的胶园面积最大？'),
      options: [B('1988', '1988 年'), B('2010', '2010 年'), B('2002', '2002 年')],
      answer: 1,
      explain: B('The 2010 map showed nearly five times the rubber area of the 1988 map.', '2010 年地图上的胶园面积接近 1988 年的五倍。'),
    },
    {
      q: B('What does the 900–1,200 m group describe?', '900–1,200 米这一组按什么划分？'),
      options: [B('Distance from a town', '离城镇的距离'), B('Height of the trees', '橡胶树的高度'), B('Height above sea level', '地面海拔')],
      answer: 2,
      explain: B('An elevation band groups land between two heights above sea level.', '海拔段把地面高度在一定范围内的土地归为一组。'),
    },
    {
      q: B('Which denominator gives the share of a band’s land planted with rubber?', '要算胶园占一个海拔段土地的比例，分母是什么？'),
      options: [B('All land in that band', '该海拔段的全部土地'), B('All rubber in the prefecture', '全州胶园面积'), B('All land in Yunnan', '云南全省的土地面积')],
      answer: 0,
      explain: B('Divide the band’s rubber area by the total area of land in that band.', '用该海拔段的胶园面积除以该段的土地总面积。'),
    },
    {
      q: B('What stays the same when you switch denominators for 2010 at 900–1,200 m?', '查看 2010 年 900–1,200 米海拔段的数据时，切换分母，什么保持不变？'),
      options: [B('The percentage', '占比'), B('The rubber area in the band', '该海拔段的胶园面积'), B('The area used as the denominator', '作为分母的面积')],
      answer: 1,
      explain: B('The numerator counts the same plantations. Each denominator measures a different whole.', '分子始终是同一片胶园的面积。两个分母对应不同的总面积。'),
    },
    {
      q: B('What does mapped expansion uphill tell us?', '胶园向较高处扩展，地图能说明什么？'),
      options: [B('All high land is suitable', '所有高处的土地都适宜种橡胶'), B('High plantations always yield more', '高处的胶园产量一定更高'), B('More land at higher elevations was planted', '较高处种橡胶的面积增加了')],
      answer: 2,
      explain: B('The maps record planting. To judge suitability, examine conditions such as slope and cold weather.', '地图记录了种植情况。判断是否适宜，还要查看坡度、低温等条件。'),
    },
    {
      q: B('Why might a tiny rubber patch be missing from a satellite-based map?', '为什么很小的一块胶园可能没在遥感地图上标出？'),
      options: [B('It may occupy only part of a pixel', '它可能只占一个像元的一部分'), B('Satellites can only see steep slopes', '卫星只能看到陡坡'), B('Every map shows only one tree', '每幅地图只记录一棵树')],
      answer: 0,
      explain: B('A pixel can contain a mix of surfaces. Its label may miss a small plantation.', '一个像元内可能有几种地表。分类时，小胶园有可能被漏掉。'),
    },
    {
      q: B('Which conclusion fits the 1988, 2002 and 2010 maps?', '哪条结论符合 1988、2002 和 2010 年的地图？'),
      options: [B('They show planting in every year', '它们记录了每一年的种植情况'), B('Rubber spread uphill, and most remained at or below 900 m', '胶园向较高处扩展，多数仍在 900 米及以下'), B('All plantations moved above 1,200 m', '胶园全都转移到了 1,200 米以上')],
      answer: 1,
      explain: B('Higher bands gained area. The lower band still held the largest rubber area in 2010.', '较高处的胶园面积增加了。到 2010 年，低海拔段的胶园面积仍然最大。'),
    },
  ];

  const quizCard = $('#quiz');
  Lab.quiz(quizCard, quiz, { count: quiz.length });
  $('.feedback', quizCard).setAttribute('role', 'status');
  quizCard.addEventListener('click', event => {
    if (event.target.closest('.opt')) $('.qnext', quizCard).focus();
    if (event.target === $('.qnext', quizCard)) ($('.opt', quizCard) || event.target).focus();
  });

  // Shared block collection picks up prose. Register states and controls it does not visit.
  const controls = [
    ...Object.entries(words).filter(([key]) => !['mapName', 'photoAlt'].includes(key)).map(([, pair]) => pair),
    B('Southern Yunnan · Xishuangbanna', '云南南部 · 西双版纳'),
    B('Menghai · Jinghong · Mengla', '勐海 · 景洪 · 勐腊'),
    B('N · 25 km', '北 · 25 千米'),
    ...years.map(({ year }) => B(String(year), year + ' 年')),
    ...$$('#year-label, .band-panel button, #band-label, #reset-survey, .ratio-toggle button, .pixel-controls [data-zh], .pixel-pair span, .data-note [data-zh], #map-fallback, #photo-toggle, #read-share, .atlas-jump')
      .map(el => B(el.dataset.en || el.textContent, el.dataset.zh)),
  ];
  const clips = texts => texts.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  Lab.readAll(() => clips(controls));
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(clips([
      B('Correct!', '答对了！'), B('Not quite. Answer:', '不对，正确答案：'),
      B('Next question', '下一题'), B('Play again', '再来一轮'),
      ...quiz.flatMap(({ q, options, explain }) => [q, ...options, explain]),
    ]));
  }

  Lab.onLang(() => {
    for (const link of $$('.lab-nav .home, .lab-nav .crumb a')) {
      link.setAttribute('aria-label', $('span', link).textContent);
    }
    for (const [i, button] of yearButtons.entries()) {
      button.setAttribute('aria-label', T('Show ' + years[i].year, '查看 ' + years[i].year + ' 年'));
    }
    photo.alt = L(words.photoAlt);
    render();
    renderPixels();
  });

})();
