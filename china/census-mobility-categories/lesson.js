(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const b = (en, zh) => ({ en, zh });
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const people = new Intl.NumberFormat('en-US');
  const textCache = new WeakMap();

  function write(element, text) {
    if (textCache.get(element) === text) return;
    element.textContent = text;
    textCache.set(element, text);
  }

  // Figure 7-1 gives the shares. Each census communiqué gives its headcounts.
  const residence = {
    2010: { urban: 665575306, rural: 674149546, shares: [49.68, 50.32] },
    2020: { urban: 901991162, rural: 509787562, shares: [63.89, 36.11] }
  };
  const totalFor = year => residence[year].urban + residence[year].rural;
  // Communiqué No. 7, section II. The first category is the residual of the census total.
  const counts = {
    total: totalFor(2020),
    apart: 492762506,
    local: 116945747,
    floating: 375816759,
    within: 250979606,
    across: 124837153
  };
  counts.other = counts.total - counts.apart;
  const groups = {
    total: b('Census total', '普查总人数'),
    urban: b('Urban', '城镇'),
    rural: b('Rural', '乡村'),
    other: b('Outside the separated group', '未列入人户分离'),
    apart: b('Living apart from registration', '人户分离人口'),
    local: b('Separated within city districts', '市辖区内人户分离人口'),
    floating: b('Floating population', '流动人口'),
    within: b('Within one province', '省内流动人口'),
    across: b('Across provinces', '跨省流动人口')
  };
  const levels = {
    total: { children: ['other', 'apart'], offset: 0 },
    apart: { children: ['local', 'floating'], offset: counts.other, parent: 'total' },
    floating: { children: ['within', 'across'], offset: counts.other + counts.local, parent: 'apart' }
  };
  const names = {
    residence: b('Urban and rural residence', '城乡人口'),
    mobility: b('Residence and registration', '居住地与户口登记地'),
    openApart: b('Open the separated group', '展开人户分离人口'),
    openFloating: b('Open the floating population', '展开流动人口'),
    back: b('Back one level', '返回上一层')
  };
  const plateCopy = {
    residence: b('Switch years to see how the urban share changed.', '切换年份，比较两次普查的城镇人口占比。'),
    total: b('Open the separated group to see which part the census calls the floating population.', '展开人户分离人口，看看其中哪一部分是流动人口。'),
    apart: b('The two rows together make up the separated group.', '这两类人口合计为人户分离人口。'),
    floating: b('The two rows together make up the floating population.', '这两类人口合计为流动人口。'),
    all: b('The dark area represents people outside these two rows. The larger denominator gives smaller shares.', '暗色部分表示这两行之外的人口。分母变大，占比就变小。')
  };

  const rowNames = ['first', 'second'];
  const plate = {
    heading: $('#view-title'),
    date: $('#census-date'),
    base: $('#base-label'),
    total: $('#base-count'),
    reason: $('#plate-reason'),
    status: $('#census-status'),
    open: $('#open-group'),
    back: $('#close-group'),
    veil: $('#strip-veil'),
    viewButtons: { residence: $('#show-residence'), mobility: $('#show-mobility') },
    yearButtons: $$('#years button'),
    baseButtons: $$('#base-switch button'),
    rows: rowNames.map(key => ({
      bar: $(`#${key}-piece`),
      label: $(`#${key}-piece span`),
      key: $(`#${key}-key`),
      name: $(`#${key}-name`),
      count: $(`#${key}-count`),
      share: $(`#${key}-share`)
    }))
  };

  const plateStart = { view: 'residence', year: 2020, level: 'total', useTotal: false };
  const census = { ...plateStart };
  const press = (el, active) => el.setAttribute('aria-pressed', String(active));
  let plateAnimation;
  let houseAnimation;

  function snapshot() {
    const mobility = census.view === 'mobility';
    const year = mobility ? 2020 : census.year;
    const level = levels[census.level];
    const nationwide = totalFor(year);
    const base = mobility && !census.useTotal ? census.level : 'total';
    const denominator = base === 'total' ? nationwide : counts[base];
    const data = mobility ? counts : residence[year];
    const keys = mobility ? level.children : ['urban', 'rural'];
    let start = mobility && census.useTotal ? 100 * level.offset / denominator : 0;
    const rows = keys.map((key, i) => {
      const count = data[key];
      const width = mobility ? 100 * count / denominator : data.shares[i];
      const result = { key, count, width, left: start };
      start += width;
      return result;
    });
    return { mobility, year, level, base, denominator, rows };
  }

  function renderPlate() {
    const { mobility, year, level, base, denominator, rows } = snapshot();
    const depth = mobility ? census.level : 'residence';
    press(plate.viewButtons.residence, !mobility);
    press(plate.viewButtons.mobility, mobility);
    $('#years').hidden = mobility;
    plate.yearButtons.forEach(button => press(button, Number(button.textContent) === year));
    $('#base-switch').hidden = !mobility || depth === 'total';
    press(plate.baseButtons[0], !census.useTotal);
    press(plate.baseButtons[1], census.useTotal);
    write(plate.heading, L(depth === 'total' ? names.mobility : groups[depth] || names.residence));
    write(plate.date, Lab.lang === 'zh' ? `${year} 年 11 月 1 日零时` : `November 1, ${year} · 00:00`);
    write(plate.base, L(groups[base]));
    write(plate.total, people.format(denominator));
    rows.forEach(({ key, count, width, left }, i) => {
      const row = plate.rows[i];
      const share = `${width.toFixed(2)}%`;
      row.bar.style.left = `${left}%`;
      row.bar.style.width = `${width}%`;
      row.bar.dataset.tone = row.key.dataset.tone = key;
      row.label.hidden = width < 32;
      write(row.label, share);
      write(row.name, L(groups[key]));
      write(row.count, people.format(count));
      write(row.share, share);
    });
    const canOpen = mobility && depth !== 'floating';
    const canClose = mobility && Boolean(level.parent);
    plate.open.hidden = !canOpen;
    plate.back.hidden = !canClose;
    if (canOpen) write(plate.open, L(depth === 'total' ? names.openApart : names.openFloating));
    if (canClose) write(plate.back, L(names.back));
    const reason = L(mobility && census.useTotal ? plateCopy.all : plateCopy[depth]);
    write(plate.reason, reason);
    const { key, width } = rows[mobility ? 1 : 0];
    write(plate.status, `${year} · ${L(groups[base])} · ${L(groups[key])} ${width.toFixed(2)}%. ${reason}`);
  }

  function playOpening() {
    plateAnimation?.cancel();
    if (motion.matches) return;
    plateAnimation = plate.veil.animate([
      { transform: 'translateX(-100%)', opacity: .65 },
      { transform: 'translateX(300%)', opacity: 0 }
    ], { duration: 1150, easing: 'cubic-bezier(.25, .35, .28, 1)' });
  }

  function resetPlate(replay = false) {
    Object.assign(census, plateStart);
    plateAnimation?.cancel();
    renderPlate();
    if (replay) playOpening();
  }

  // Fixed registered town. The selected place is treated as the recorded
  // residence, so this exercise only applies the published grouping rules.
  const places = {
    home: { position: 12.5, kind: 'rural' },
    district: { position: 37.5, kind: 'urban' },
    province: { position: 62.5, kind: 'rural' },
    across: { position: 87.5, kind: 'urban' }
  };
  const householdCopy = {
    home: b('Both addresses are in the same town.', '两处地址在同一个镇。'),
    short: b('The places are in different localities. The time away is under six months.', '两处分属不同乡镇或街道。离开户口登记地还未满半年。'),
    district: b('The town and subdistrict differ. The person has been away at least six months. Both places are in City A’s districts.', '镇和街道不同。离开户口登记地已满半年。两处都在甲市的市辖区内。'),
    province: b('The person has been away at least six months. The cities are in the same province.', '离开户口登记地已满半年。两市同属一个省。'),
    across: b('The person has been away at least six months. The two places are in different provinces.', '离开户口登记地已满半年。两地分属不同省份。'),
    withinFloating: b('Floating population · within a province', '流动人口 · 省内流动'),
    acrossFloating: b('Floating population · across provinces', '流动人口 · 跨省流动')
  };
  const homeStart = { place: 'across', months: 9 };
  const household = { ...homeStart };
  const placeButtons = $$('.map-places button');
  const slider = $('#months');
  const map = $('#house-map');
  const terrain = $('.terrain', map);
  const pin = $('#map-pin');
  const glide = $('#map-glide');
  const preview = $('.map-preview', map);
  let mapDrag = null;
  let durationDrag = null;

  function householdResult() {
    if (household.place === 'home') return { group: groups.other, why: householdCopy.home };
    if (household.months < 6) return { group: groups.other, why: householdCopy.short };
    if (household.place === 'district') return { group: groups.local, why: householdCopy.district };
    return household.place === 'province'
      ? { group: householdCopy.withinFloating, why: householdCopy.province }
      : { group: householdCopy.acrossFloating, why: householdCopy.across };
  }

  function renderHouse() {
    const place = places[household.place];
    const { group, why } = householdResult();
    const atHome = household.place === 'home';
    const months = atHome ? 0 : household.months;
    const duration = Lab.lang === 'zh' ? `${months} 个月` : `${months} ${months === 1 ? 'month' : 'months'}`;
    map.style.setProperty('--position', `${place.position}%`);
    placeButtons.forEach(button => press(button, button.dataset.place === household.place));
    slider.disabled = atHome;
    slider.min = atHome ? '0' : '1';
    slider.value = months;
    slider.setAttribute('aria-valuetext', duration);
    write($('#month-reading'), duration);
    write($('#house-residence'), L(groups[place.kind]));
    write($('#house-category'), L(group));
    write($('#house-explanation'), L(why));
  }

  function endMapDrag() {
    if (mapDrag === null) return;
    const id = mapDrag;
    mapDrag = null;
    preview.hidden = true;
    delete map.dataset.preview;
    if (pin.hasPointerCapture(id)) pin.releasePointerCapture(id);
  }

  function cancelDurationDrag() {
    if (!durationDrag || durationDrag.cancelled) return;
    household.months = durationDrag.original;
    durationDrag.cancelled = true;
    renderHouse();
  }

  function selectPlace(place) {
    endMapDrag();
    cancelDurationDrag();
    houseAnimation?.cancel();
    household.place = place;
    renderHouse();
  }

  function animateMove() {
    houseAnimation?.cancel();
    if (motion.matches) return;
    houseAnimation = glide.animate([
      { left: '12.5%', opacity: 1 },
      { left: '87.5%', opacity: 1, offset: .82 },
      { left: '87.5%', opacity: 0 }
    ], { duration: 850, easing: 'cubic-bezier(.32, .2, .24, 1)' });
  }

  function resetHouse(replay = false) {
    endMapDrag();
    cancelDurationDrag();
    Object.assign(household, homeStart);
    houseAnimation?.cancel();
    renderHouse();
    if (replay) animateMove();
  }

  function pointOnMap(event) {
    const rect = terrain.getBoundingClientRect();
    const x = 100 * (event.clientX - rect.left) / rect.width;
    const inside = x >= 0 && x < 100 && event.clientY >= rect.top && event.clientY < rect.bottom;
    return { x, place: inside ? placeButtons[Math.floor(x / 25)].dataset.place : null };
  }

  function connectHouseControls() {
    placeButtons.forEach(button => {
      button.onclick = () => selectPlace(button.dataset.place);
    });
    pin.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || mapDrag !== null) return;
      event.preventDefault();
      houseAnimation?.cancel();
      mapDrag = event.pointerId;
      pin.setPointerCapture(mapDrag);
    });
    pin.addEventListener('pointermove', event => {
      if (event.pointerId !== mapDrag) return;
      const { x, place } = pointOnMap(event);
      preview.hidden = !place;
      preview.style.left = `${x}%`;
      map.dataset.preview = place || '';
    });
    pin.addEventListener('pointerup', event => {
      if (event.pointerId !== mapDrag) return;
      const { place } = pointOnMap(event);
      if (place) selectPlace(place);
      else endMapDrag();
    });
    ['pointercancel', 'lostpointercapture'].forEach(type => {
      pin.addEventListener(type, event => {
        if (event.pointerId === mapDrag) endMapDrag();
      });
    });
    slider.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      durationDrag = { id: event.pointerId, original: household.months, cancelled: false };
    });
    window.addEventListener('pointerup', event => {
      if (event.pointerId === durationDrag?.id) durationDrag = null;
    });
    function abandonDurationDrag(event) {
      if (event.pointerId !== durationDrag?.id) return;
      cancelDurationDrag();
      durationDrag = null;
    }
    window.addEventListener('pointercancel', abandonDurationDrag);
    slider.addEventListener('lostpointercapture', abandonDurationDrag);
    slider.addEventListener('input', () => {
      if (!durationDrag?.cancelled) household.months = Number(slider.value);
      houseAnimation?.cancel();
      renderHouse();
    });
    window.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      endMapDrag();
      cancelDurationDrag();
    });
    window.addEventListener('blur', () => {
      endMapDrag();
      cancelDurationDrag();
      durationDrag = null;
    });
    $('#replay-house').onclick = () => resetHouse(true);
    $('#reset-house').onclick = () => resetHouse();

    if ('IntersectionObserver' in window) {
      const entryObserver = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        entryObserver.disconnect();
        if (household.place === homeStart.place && household.months === homeStart.months && mapDrag === null) {
          animateMove();
        }
      }, { threshold: .3 });
      entryObserver.observe(terrain);
    }
  }

  function connectControls() {
    Object.entries(plate.viewButtons).forEach(([view, button]) => {
      button.onclick = () => {
        if (census.view === view) return;
        census.view = view;
        plateAnimation?.cancel();
        renderPlate();
      };
    });
    plate.yearButtons.forEach(button => {
      button.onclick = () => {
        census.year = Number(button.textContent);
        plateAnimation?.cancel();
        renderPlate();
      };
    });
    plate.baseButtons.forEach((button, i) => {
      button.onclick = () => {
        census.useTotal = i === 1;
        renderPlate();
      };
    });
    plate.open.onclick = () => {
      census.level = levels[census.level].children[1];
      renderPlate();
      if (plate.open.hidden) plate.back.focus();
    };
    plate.back.onclick = () => {
      census.level = levels[census.level].parent;
      if (census.level === 'total') census.useTotal = false;
      renderPlate();
      if (plate.back.hidden) plate.open.focus();
    };
    $('#replay-plate').onclick = () => resetPlate(true);
    $('#reset-plate').onclick = () => resetPlate();
    connectHouseControls();
    motion.addEventListener('change', () => {
      if (!motion.matches) return;
      plateAnimation?.cancel();
      houseAnimation?.cancel();
    });
  }

  const quiz = [
    {
      q: b('What was the reference time for the 2020 census?', '第七次全国人口普查的标准时点是什么？'),
      options: [b('Start of November 1, 2020', '2020 年 11 月 1 日零时'), b('End of December 31, 2020', '2020 年 12 月 31 日结束时'), b('Publication day in May 2021', '2021 年 5 月公报发布当天')],
      answer: 0,
      explain: b('The reference time was midnight at the start of November 1. The briefing came later.', '统一计数的时刻是 2020 年 11 月 1 日零时。发布会在此之后。')
    },
    {
      q: b('Which fact decides the urban or rural category in this residence view?', '城乡居住地视图根据什么划分城镇人口和乡村人口？'),
      options: [b('The place of birth', '出生地'), b('The category of the place where the person lives', '居住地属于城镇还是乡村'), b('The age of the person', '个人年龄')],
      answer: 1,
      explain: b('The view uses the official urban or rural category of the area where a person lives.', '视图按人口的居住地分类。城镇和乡村由统计规定划分。')
    },
    {
      q: b('A person has lived in another province for five months. What does the model report?', '某人在外省住了五个月。模型怎样归类？'),
      options: [b('Floating across provinces', '跨省流动人口'), b('Separated within city districts', '市辖区内人户分离人口'), b('Outside the separated group', '未列入人户分离')],
      answer: 2,
      explain: b('Five months falls below the six-month threshold for living apart from registration.', '五个月未满半年，未达到人户分离的时间门槛。')
    },
    {
      q: b('A person moves to another subdistrict within the same city’s districts. They stay nine months. Which group includes them?', '某人搬到同一城市市辖区内的另一街道，住了九个月。应归入哪一类？'),
      options: [b('Separated within city districts', '市辖区内人户分离人口'), b('Floating across provinces', '跨省流动人口'), b('Outside the separated group', '未列入人户分离')],
      answer: 0,
      explain: b('The move meets both separation conditions and stays within the same city’s districts.', '这次搬家符合人户分离的两个条件，两地都在同一城市的市辖区内。')
    },
    {
      q: b('Which two groups add up to the floating population?', '哪两类人口合起来就是流动人口？'),
      options: [b('Urban residents and rural residents', '城镇人口和乡村人口'), b('Within-province and cross-province floating populations', '省内流动人口和跨省流动人口'), b('Floating population and separation within city districts', '流动人口和市辖区内人户分离人口')],
      answer: 1,
      explain: b('Within-province and cross-province are the two parts inside the floating population.', '流动人口由省内流动人口和跨省流动人口组成。')
    },
    {
      q: b('What changes when you show the floating population as a share of the census total?', '把流动人口的占比改为以普查总人数为分母，什么会变化？'),
      options: [b('The headcount of the floating population', '流动人口的人数'), b('The census reference time', '普查标准时点'), b('The denominator and the share', '分母和占比')],
      answer: 2,
      explain: b('The headcount stays fixed. Dividing by a larger total gives a smaller share.', '流动人口人数固定。分母变大，占比变小。')
    },
    {
      q: b('How much did the urban share rise from 49.68% to 63.89%?', '城镇人口占比从 49.68% 升至 63.89%，上升了多少？'),
      options: [b('14.21 percentage points', '14.21 个百分点'), b('14.21 percent relative to 2010', '比 2010 年的占比相对增长 14.21%'), b('63.89 percentage points', '63.89 个百分点')],
      answer: 0,
      explain: b('Subtract 49.68% from 63.89%. The difference is 14.21 percentage points.', '63.89% 减去 49.68%，差为 14.21 个百分点。')
    },
    {
      q: b('What information is missing from the two sets of figures in Communiqué No. 7?', '第七号公报的两组数据没有给出哪项信息？'),
      options: [b('The 2020 number of urban residents', '2020 年的城镇人口数'), b('The number of floating-population members who live in urban areas', '流动人口中居住在城镇的人数'), b('The 2020 number of people living apart from registration', '2020 年的人户分离人口数')],
      answer: 1,
      explain: b('A table crossing residence with mobility would show the overlap. The communiqué reports their totals separately.', '同时按居住地和流动情况分类的表格，才能看出两类人口有多少重合。公报分别列出了两组统计数据。')
    }
  ];

  function renderLanguage() {
    $$('[data-label-zh]').forEach(element => {
      if (!element.dataset.labelEn) element.dataset.labelEn = element.getAttribute('aria-label');
      element.setAttribute('aria-label', Lab.lang === 'zh' ? element.dataset.labelZh : element.dataset.labelEn);
    });
    const photo = $('.source-photo img');
    if (!photo.dataset.altEn) photo.dataset.altEn = photo.alt;
    photo.alt = L(b(photo.dataset.altEn, photo.dataset.altZh));
    renderPlate();
    renderHouse();
  }

  function registerReadAloud() {
    const dynamic = [groups, names, plateCopy, householdCopy].flatMap(Object.values);
    const extraText = $$('main button[data-zh], main label > span[data-zh], main label[data-zh], main details [data-zh], main a[data-zh], .map-zones [data-zh], .plate-number span[data-zh]')
      .map(element => b(element.dataset.en || element.textContent.trim(), element.dataset.zh));
    const photo = $('.source-photo img');
    const years = plate.yearButtons.map(button => b(button.dataset.labelEn, button.dataset.labelZh));
    const { right, wrong, nextQ, again } = Lab.UI;
    // The shared on-demand reader strips the status icons before speaking.
    const spokenFeedback = text => text.replace(/^[✅❌]\s*/u, '');
    const quizFeedback = quiz.map(({ options, answer }) =>
      b(spokenFeedback(wrong.en) + options[answer].en, spokenFeedback(wrong.zh) + options[answer].zh));
    const rows = entries => entries.flatMap(pair => [[pair.en, 'en'], [pair.zh, 'zh']]);
    Lab.readAll(() => rows([...dynamic, ...extraText, ...years, b(photo.dataset.altEn, photo.dataset.altZh),
      b(spokenFeedback(right.en), spokenFeedback(right.zh)), nextQ, again, ...quizFeedback]));
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(rows(quiz.flatMap(item => [item.q, ...item.options, item.explain])));
    }
  }

  function setupQuiz() {
    const host = $('#quiz');
    Lab.quiz(host, quiz, { count: quiz.length });
    const question = $('.qtext', host);
    const feedback = $('.feedback', host);
    const explanation = $('.explain', host);
    explanation.id = 'quiz-explanation';
    question.tabIndex = feedback.tabIndex = -1;
    feedback.classList.add('pline');
    feedback.setAttribute('aria-describedby', explanation.id);
    host.addEventListener('click', event => {
      if (event.target.closest('.opt') && feedback.textContent) feedback.focus();
      if (event.target.closest('.qnext')) question.focus();
    });
  }

  Lab.ready(() => {
    connectControls();
    Lab.onLang(renderLanguage);
    registerReadAloud();
    setupQuiz();
    playOpening();
    requestAnimationFrame(() => requestAnimationFrame(() => {
      $('.census-exhibit').dataset.ready = '';
    }));
  });
})();
