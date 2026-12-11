(() => {
  'use strict';

  // World Bank WDI, 2026-11-11 GDP release and 2024–2025 FRED literacy releases.
  // Values start in 2015.
  // GDP in billions of constant 2015 US dollars, GDP per person in dollars,
  // adult literacy in percent. Nulls are kept as reported by the source.
  const countries = [
    {
      id: 'kenya', name: { en: 'Kenya', zh: '肯尼亚' },
      gdp: [70.1, 73.1, 75.9, 80.2, 84.3, 84.0, 90.4, 94.8, 100.2],
      person: [1489, 1518, 1542, 1597, 1646, 1609, 1699, 1748, 1811],
      literacy: [null, null, null, null, null, null, null, 82.88, null]
    },
    {
      id: 'nigeria', name: { en: 'Nigeria', zh: '尼日利亚' },
      gdp: [493.0, 485.1, 489.0, 498.4, 509.4, 476.9, 482.2, 503.0, 519.7],
      person: [2586, 2482, 2442, 2432, 2432, 2229, 2207, 2254, 2281],
      literacy: [null, 58.22, null, null, null, null, 63.16, null, null]
    },
    {
      id: 'south-africa', name: { en: 'South Africa', zh: '南非' },
      gdp: [346.7, 349.0, 353.1, 358.6, 359.5, 337.3, 353.7, 361.0, 363.9],
      person: [6112, 6095, 6126, 6117, 6033, 5570, 5751, 5787, 5757],
      literacy: [94.37, 91.74, null, null, 95.02, null, 90, null, null]
    }
  ];
  const measures = {
    gdp: {
      label: { en: 'Total GDP', zh: 'GDP 总量' },
      unit: { en: 'Billion US dollars at 2015 prices', zh: '亿美元（按 2015 年价格）' },
      max: 600
    },
    person: {
      label: { en: 'GDP per person', zh: '人均 GDP' },
      unit: { en: 'US dollars per person at 2015 prices', zh: '美元／人（按 2015 年价格）' },
      max: 7000
    },
    literacy: {
      label: { en: 'Adult literacy', zh: '成人识字率' },
      unit: { en: 'Percent of people aged 15 and up', zh: '占 15 岁及以上人口的百分比' },
      max: 100
    }
  };
  const fieldNotes = {
    kenya: {
      label: { en: 'Olkaria II · 2010', zh: '奥尔卡里亚二期｜2010 年' },
      evidence: { en: 'A new 35-megawatt unit used local geothermal heat to supply electricity.', zh: '新机组利用当地的地热资源发电，增加了 35 兆瓦的发电容量。' },
      steps: [
        ['Underground heat', '地下热能', 'Hot rock heats water deep underground.', '地下深处的热岩加热了水。'],
        ['Steam and turbine', '蒸汽与汽轮机', 'Pipes carry steam to a turbine. The spinning turbine drives a generator.', '管道把蒸汽送入汽轮机。汽轮机转动，带动发电机。'],
        ['Power for the grid', '电网供电', 'The generator makes electricity that can flow into the power grid.', '发电机发出的电可以送入电网。']
      ]
    },
    nigeria: {
      label: { en: 'Rice milling · 2026 account', zh: '碾米生意｜2026 年报道' },
      evidence: { en: 'Rashida’s mill shows how an entrepreneur can use electricity to process more rice.', zh: '拉希达的故事展示了创业者怎样利用电力加工更多大米。' },
      steps: [
        ['Harvested rice', '收来的稻谷', 'Each grain arrives with its outer husk still on.', '收来的稻谷还带着外壳。'],
        ['Powered mill', '用电碾米', 'Electricity runs the mill. The machine removes the husks.', '电力带动碾米机。机器把稻谷的外壳去掉。'],
        ['Bags for sale', '装袋出售', 'The rice is ready to pack and sell. Faster milling helps fill more bags.', '大米可以装袋出售了。碾米越快，同样时间里能装的袋数就越多。']
      ]
    },
    'south-africa': {
      label: { en: 'Rosslyn plant · 2024', zh: '罗斯林工厂｜2024 年' },
      evidence: { en: 'The factory’s upgrade shows machines and training working together in production.', zh: '工厂升级的案例展示了新设备和员工培训怎样一起支持生产。' },
      steps: [
        ['Upgrade equipment', '升级设备', 'The factory equips one line to build cars with different drivetrains.', '工厂升级了生产线，让同一条线能装配采用不同驱动系统的汽车。'],
        ['Train workers', '培训员工', 'Workers learn the steps for putting the new model together.', '员工学习新车型的装配步骤。'],
        ['Assemble new cars', '装配汽车', 'Workers and machines bring the parts together on the production line.', '在生产线上，员工和机器一起把零件装配成汽车。']
      ]
    }
  };
  const copy = {
    missing: { en: 'No record', zh: '未报告' },
    missingClaim: { en: 'A same-year comparison needs two reported values.', zh: '两国都有同一年的数据，才能进行比较。' },
    local: { en: 'This note documents one local change. The comparison gives national figures.', zh: '这条记录讲的是一个地方的变化。对照数据反映的是全国情况。' },
    elsewhere: { en: 'This note comes from a third country. It gives another example of how production works.', zh: '这条记录来自第三个国家，展示了另一种生产过程。' },
    followProcess: { en: 'Follow the process', zh: '看看生产的每一步' },
    replay: { en: 'Replay opening', zh: '重播开场' },
    showOther: { en: 'Switch GDP view', zh: '切换 GDP 指标' }
  };

  const byId = id => document.getElementById(id);
  const sayText = pair => Lab.L(pair);
  const chart = byId('bars');
  const year = byId('record-year');
  const deskYear = byId('desk-year');
  const deskMeasure = byId('desk-measure');
  const yearOutput = byId('year-value');
  const selectors = [byId('country-a'), byId('country-b')];
  const caseSelect = byId('attach-case');
  const measureButtons = [...document.querySelectorAll('[data-measure]')];
  const fieldButtons = [...document.querySelectorAll('[data-field]')];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const countryById = Object.fromEntries(countries.map(country => [country.id, country]));
  const pair = ['nigeria', 'south-africa'];
  let measure = 'gdp';
  let field = 'kenya';
  let openingDone = false;
  let openingTimer;
  const status = byId('comparison-announcement');

  for (let value = Number(year.min); value <= Number(year.max); value++) {
    deskYear.add(new Option(value, value));
  }

  const bars = countries.map(country => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'country-bar';
    button.dataset.country = country.id;
    button.innerHTML = '<span class="country-readout"><span class="country-name"></span><span class="country-value" data-noread></span></span><span class="bar-track" aria-hidden="true"><span class="bar-fill"></span></span>';
    button.setAttribute('aria-describedby', 'chart-caption');
    button.addEventListener('click', () => {
      stopOpening();
      if (country.id !== pair[0]) {
        pair[1] = pair[0];
        pair[0] = country.id;
      }
      renderChart();
      announce();
    });
    chart.append(button);
    return {
      country, button,
      name: button.querySelector('.country-name'),
      value: button.querySelector('.country-value'),
      fill: button.querySelector('.bar-fill')
    };
  });

  for (const select of selectors) {
    for (const country of countries) select.add(new Option(sayText(country.name), country.id));
  }

  const getValue = country => country[measure][Number(year.value) - Number(year.min)];
  const locale = () => Lab.lang === 'zh' ? 'zh-CN' : 'en-US';
  const format = (number, digits = 0) => number.toLocaleString(locale(), {
    minimumFractionDigits: digits, maximumFractionDigits: digits
  });

  function formatValue(value) {
    if (value === null) return sayText(copy.missing);
    if (measure === 'literacy') return format(value, 1) + '%';
    if (measure === 'gdp') return Lab.lang === 'zh' ? format(value * 10) + ' 亿美元' : '$' + format(value, 1) + 'B';
    return Lab.lang === 'zh' ? format(value) + ' 美元' : '$' + format(value);
  }

  function spokenValue(country) {
    const value = getValue(country);
    const name = sayText(country.name);
    if (value === null) return Lab.lang === 'zh' ? `${name}，未报告。` : `${name}: no record.`;
    const number = format(value, measure === 'person' ? 0 : 1);
    if (Lab.lang === 'zh') {
      const display = measure === 'gdp' ? format(value * 10) : number;
      if (measure === 'literacy') return `${name}，百分之${display}。`;
      return `${name}，${display}${measure === 'gdp' ? '亿美元' : '美元每人'}。`;
    }
    return `${name}: ${number} ${{gdp:'billion US dollars', person:'US dollars per person', literacy:'percent'}[measure]}.`;
  }

  function axisLabel(value) {
    const scale = measure === 'gdp' && Lab.lang === 'zh' ? value * 10 : value;
    return format(scale) + (measure === 'literacy' ? '%' : '');
  }

  function renderChart() {
    const reduced = reducedMotion.matches || Lab.collectAll;
    const ordered = [...bars].sort((a, b) => (getValue(b.country) ?? -1) - (getValue(a.country) ?? -1));
    const moving = !reduced && ordered.some(({button}, index) => chart.children[index] !== button);
    const previous = new Map(moving ? bars.map(({button}) => [button, button.getBoundingClientRect().top]) : []);
    if (moving) for (const {button} of bars) button.getAnimations?.().forEach(animation => animation.cancel());
    const focused = document.activeElement;
    const scale = measures[measure].max;
    byId('measure-unit').textContent = sayText(measures[measure].unit);
    yearOutput.value = year.value;
    year.setAttribute('aria-valuetext', Lab.lang === 'zh' ? year.value + ' 年' : year.value);
    byId('axis-middle').textContent = axisLabel(scale / 2);
    byId('axis-max').textContent = axisLabel(scale);
    for (const button of measureButtons) button.setAttribute('aria-pressed', button.dataset.measure === measure);

    ordered.forEach(({country, button, name, value, fill}, index) => {
      const number = getValue(country);
      name.textContent = sayText(country.name);
      value.textContent = formatValue(number);
      button.classList.toggle('missing', number === null);
      button.setAttribute('aria-label', spokenValue(country));
      fill.style.setProperty('--fraction', (number ?? 0) / scale);
      const atPosition = chart.children[index];
      if (button !== atPosition) {
        if (chart.moveBefore) chart.moveBefore(button, atPosition);
        else chart.insertBefore(button, atPosition);
      }
    });

    if (moving) {
      // Move each card from its old visual position into its new reading order.
      for (const {button} of bars) {
        const from = previous.get(button) - button.getBoundingClientRect().top;
        if (from && button.animate) button.animate(
          [{ transform: `translateY(${from}px)` }, { transform: 'translateY(0)' }],
          { duration: 540, easing: 'cubic-bezier(.22,.75,.25,1)' }
        );
      }
    }
    if (chart.contains(focused) && document.activeElement !== focused) focused.focus({ preventScroll: true });
    byId('literacy-years').hidden = measure !== 'literacy';
    byId('literacy-years').querySelectorAll('button').forEach(button => {
      button.setAttribute('aria-pressed', button.dataset.year === year.value);
    });
    const [a, b] = pair.map(id => sayText(countryById[id].name));
    byId('chart-pair').textContent = `${a} · ${b}`;
    renderDesk();
  }

  const deskRecords = pair.map(() => {
    const record = document.createElement('p');
    record.className = 'desk-record';
    record.innerHTML = '<strong></strong><output data-noread aria-live="off"></output>';
    byId('desk-pair').append(record);
    return { name: record.querySelector('strong'), value: record.querySelector('output') };
  });

  function compare(a, b) {
    const left = getValue(a);
    const right = getValue(b);
    if (left === null || right === null) return sayText(copy.missingClaim);
    const aName = sayText(a.name);
    const bName = sayText(b.name);
    if (formatValue(left) === formatValue(right)) {
      return Lab.lang === 'zh' ? `${aName}和${bName}的显示数值相同。` : `${aName} and ${bName} show the same rounded value.`;
    }
    const higher = left > right ? aName : bName;
    const lower = left > right ? bName : aName;
    const label = sayText(measures[measure].label);
    const englishLabel = measure === 'literacy' ? 'adult literacy' : label;
    return Lab.lang === 'zh'
      ? `${year.value} 年，${higher}的${label}高于${lower}。`
      : `In ${year.value}, ${higher} had higher ${englishLabel} than ${lower}.`;
  }

  function renderDesk() {
    deskYear.value = year.value;
    deskMeasure.value = measure;
    byId('desk-stamp').value = Lab.lang === 'zh' ? year.value + ' 年' : year.value;
    byId('desk-measure-label').textContent = sayText(measures[measure].label);
    byId('desk-unit').textContent = sayText(measures[measure].unit);
    pair.forEach((id, index) => {
      const country = countryById[id];
      selectors[index].value = id;
      deskRecords[index].name.textContent = sayText(country.name);
      const value = getValue(country);
      deskRecords[index].value.value = formatValue(value);
      deskRecords[index].value.toggleAttribute('data-noread', value !== null);
    });
    const current = pair.map(id => countryById[id]);
    const claim = byId('desk-claim');
    claim.textContent = compare(...current);
    claim.toggleAttribute('data-noread', current.every(country => getValue(country) !== null));
    renderCase();
  }

  function renderCase() {
    const note = fieldNotes[caseSelect.value];
    byId('desk-case').hidden = !note;
    if (!note) return;
    const country = countryById[caseSelect.value];
    byId('case-stamp').textContent = sayText(country.name) + ' · ' + sayText(note.label);
    byId('case-evidence').textContent = sayText(note.evidence);
    byId('case-boundary').textContent = sayText(pair.includes(country.id) ? copy.local : copy.elsewhere);
  }

  function announce() {
    const stop = Lab.lang === 'zh' ? '。' : '. ';
    status.textContent = byId('desk-stamp').value + stop + sayText(measures[measure].label) + stop +
      pair.map(id => spokenValue(countryById[id])).join(' ');
  }

  function setMeasure(value) {
    measure = value;
    renderChart();
  }

  function stopOpening() {
    clearTimeout(openingTimer);
    openingDone = true;
  }

  function playOpening(reset = false) {
    stopOpening();
    if (reducedMotion.matches) {
      year.value = year.max;
      setMeasure(measure === 'gdp' ? 'person' : 'gdp');
      announce();
      return;
    }
    if (reset) {
      year.value = year.max;
      setMeasure('gdp');
    }
    openingTimer = setTimeout(() => setMeasure('person'), reset ? 950 : 1550);
  }

  measureButtons.forEach(button => button.addEventListener('click', () => {
    stopOpening();
    setMeasure(button.dataset.measure);
    announce();
  }));
  year.addEventListener('input', () => {
    stopOpening();
    renderChart();
  });
  year.addEventListener('change', announce);
  deskYear.addEventListener('change', () => {
    stopOpening();
    year.value = deskYear.value;
    renderChart();
    announce();
  });
  deskMeasure.addEventListener('change', () => {
    stopOpening();
    setMeasure(deskMeasure.value);
    announce();
  });
  byId('compare').addEventListener('focusin', event => {
    if (event.target.id !== 'replay' && !event.target.closest('#replay')) stopOpening();
  });
  byId('literacy-years').querySelectorAll('button').forEach(button => button.addEventListener('click', () => {
    stopOpening();
    year.value = button.dataset.year;
    renderChart();
    announce();
  }));
  byId('replay').addEventListener('click', () => playOpening(true));
  selectors.forEach((select, index) => select.addEventListener('change', () => {
    stopOpening();
    const other = 1 - index;
    if (select.value === pair[other]) pair[other] = pair[index];
    pair[index] = select.value;
    renderChart();
    announce();
  }));
  caseSelect.addEventListener('change', () => {
    stopOpening();
    renderCase();
  });
  byId('read-pair').addEventListener('click', () => {
    stopOpening();
    const yearText = Lab.lang === 'zh' ? year.value + ' 年。' : year.value + '. ';
    const stop = Lab.lang === 'zh' ? '。' : '. ';
    Lab.speak(yearText + sayText(measures[measure].label) + stop +
      pair.map(id => spokenValue(countryById[id])).join(' '), { inner: true });
  });

  function showField(id) {
    field = id;
    fieldButtons.forEach(button => {
      const selected = button.dataset.field === field;
      button.setAttribute('aria-pressed', selected);
      for (const target of button.getAttribute('aria-controls').split(' ')) byId(target).hidden = !selected;
    });
  }
  fieldButtons.forEach(button => button.addEventListener('click', () => showField(button.dataset.field)));
  const fieldProcesses = [...document.querySelectorAll('[data-process]')].map(process => {
    process.innerHTML = '<p class="process-label"></p><div class="process-flow" role="group"></div><p class="process-description" aria-live="polite"></p>';
    const [label, controls, description] = process.children;
    const id = process.dataset.process;
    const steps = fieldNotes[id].steps;
    controls.setAttribute('aria-labelledby', `title-${id} process-${id}`);
    label.id = `process-${id}`;
    let selected = 0;
    const buttons = steps.map((_, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.innerHTML = `<span class="process-number" aria-hidden="true">${index + 1}</span><span></span>`;
      button.addEventListener('click', () => {
        selected = index;
        render();
      });
      controls.append(button);
      return button;
    });
    function render() {
      label.textContent = sayText(copy.followProcess);
      steps.forEach(([en, zh], index) => {
        buttons[index].lastElementChild.textContent = sayText({ en, zh });
        buttons[index].setAttribute('aria-pressed', selected === index);
      });
      const [, , en, zh] = steps[selected];
      description.textContent = sayText({ en, zh });
    }
    return render;
  });
  byId('bring-case').addEventListener('click', () => {
    stopOpening();
    caseSelect.value = field;
    renderCase();
    caseSelect.focus();
  });
  byId('case-jump').addEventListener('click', event => {
    event.preventDefault();
    showField(caseSelect.value);
    fieldButtons.find(button => button.dataset.field === field).focus();
  });

  const shareStage = byId('share-trays');
  const people = byId('people');
  const peopleCounts = [2, 3, 4, 6, 8];
  let divisionEdited = false;
  function createPieces(count, className) {
    return Array.from({length: count}, () => {
      const piece = document.createElement('span');
      piece.className = className;
      shareStage.append(piece);
      return piece;
    });
  }
  const trays = createPieces(8, 'share-tray');
  const dots = createPieces(24, 'share-dot');

  function divisionSentence() {
    const count = peopleCounts[people.value];
    return Lab.lang === 'zh' ? `24 份 ÷ ${count} 人 = 每人 ${24 / count} 份` : `24 units ÷ ${count} people = ${24 / count} each`;
  }

  function drawDivision() {
    const count = peopleCounts[people.value];
    const columns = count === 3 ? 3 : count === 2 ? 2 : count / 2;
    const rows = Math.ceil(count / columns);
    const {clientWidth: width, clientHeight: height} = shareStage;
    const cellWidth = width / columns;
    const cellHeight = height / rows;
    const perPerson = dots.length / count;
    const dotColumns = Math.min(4, perPerson);
    const dotRows = Math.ceil(perPerson / dotColumns);
    trays.forEach((tray, index) => {
      const x = index % columns * cellWidth;
      const y = Math.floor(index / columns) * cellHeight;
      tray.style.width = `${cellWidth - 8}px`;
      tray.style.height = `${cellHeight - 8}px`;
      tray.style.transform = `translate3d(${x + 4}px, ${y + 4}px, 0)`;
      tray.style.opacity = index < count ? '1' : '0';
    });
    dots.forEach((dot, index) => {
      const tray = Math.floor(index / perPerson);
      const slot = index % perPerson;
      const x = (tray % columns + (slot % dotColumns + 1) / (dotColumns + 1)) * cellWidth;
      const y = (Math.floor(tray / columns) + (Math.floor(slot / dotColumns) + 1) / (dotRows + 1)) * cellHeight;
      dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    });
    byId('division-value').value = divisionSentence();
    people.setAttribute('aria-valuetext', Lab.lang === 'zh'
      ? `${count} 人，每人 ${perPerson} 份`
      : `${count} people, ${perPerson} units each`);
  }
  people.addEventListener('input', () => {
    divisionEdited = true;
    drawDivision();
  });
  people.addEventListener('focus', () => { divisionEdited = true; });
  byId('read-division').addEventListener('click', () => {
    const count = peopleCounts[people.value];
    const spoken = Lab.lang === 'zh'
      ? `24 份由 ${count} 人平均分，每人分到 ${24 / count} 份。`
      : `Twenty-four units shared among ${count} people gives ${24 / count} units per person.`;
    Lab.speak(spoken, { inner: true });
  });
  if (window.ResizeObserver) new ResizeObserver(drawDivision).observe(shareStage);
  else window.addEventListener('resize', drawDivision);

  const bilingual = (en, zh) => ({ en, zh });
  const questions = [
    {
      q: bilingual('Nigeria’s 2023 GDP bar was longer than South Africa’s. What does that show?', '2023 年，尼日利亚的 GDP 总量条形比南非长。这说明什么？'),
      options: [
        bilingual('Nigeria produced more in total.', '尼日利亚的总产出更高。'),
        bilingual('Everyone in Nigeria earned more.', '尼日利亚每个人的收入都更高。'),
        bilingual('Nigeria had a higher adult literacy rate.', '尼日利亚的成人识字率更高。')
      ],
      answer: 0, explain: bilingual('GDP measures the total value produced. Output per person and literacy are different measures.', 'GDP 衡量生产的总价值。人均产出和识字率是另外两种指标。')
    },
    {
      q: bilingual('A place produces 24 units and has 6 people. What is the output per person?', '某地有 6 人，共生产 24 份产品。人均产出是多少？'),
      options: [bilingual('4 units', '4 份'), bilingual('6 units', '6 份'), bilingual('18 units', '18 份')],
      answer: 0, explain: bilingual('Divide total output by the number of people. Twenty-four divided by six equals four.', '用总产出除以人数。24 除以 6 等于 4。')
    },
    {
      q: bilingual('Total output rises 5%. Population rises 10%. What happens to output per person?', '总产出增加 5%，人口增加 10%。人均产出怎样变化？'),
      options: [bilingual('It falls.', '下降。'), bilingual('It stays the same.', '不变。'), bilingual('It rises 15%.', '增加 15%。')],
      answer: 0, explain: bilingual('The number of people grows faster than output. The result of dividing output by population falls.', '人口比产出增长得更快，所以总产出除以人口得到的数值下降。')
    },
    {
      q: bilingual('What does a “No record” cell mean in the literacy chart?', '识字率图表中的“未报告”是什么意思？'),
      options: [
        bilingual('The dataset has no value for that country and year.', '数据库里没有该国这一年的数值。'),
        bilingual('The adult literacy rate is zero.', '成人识字率为零。'),
        bilingual('The rate is the same as the previous year.', '识字率和上一年一样。')
      ],
      answer: 0, explain: bilingual('This archive has a gap for that year. Choose a year with data for both countries.', '这套数据缺少该国这一年的记录。比较时应选两国都有数据的年份。')
    },
    {
      q: bilingual('How can literacy affect everyday life?', '读写能力怎样影响日常生活？'),
      options: [
        bilingual('It helps people read directions and fill out forms.', '它帮助人们读懂说明、填写表格。'),
        bilingual('It tells us the exact income of every adult.', '它能告诉我们每个成年人的确切收入。'),
        bilingual('It changes the size of the population by itself.', '它单独决定人口规模。')
      ],
      answer: 0, explain: bilingual('Reading and writing help people use information. Living standards also depend on resources such as income and services.', '读写能力帮助人们利用信息。生活水平还取决于收入和公共服务等条件。')
    },
    {
      q: bilingual('At Rosslyn, which investment adds to human capital?', '罗斯林工厂的哪项投入增加了人力资本？'),
      options: [bilingual('Training workers', '培训员工'), bilingual('Buying machinery', '购置机器'), bilingual('Adding factory floor space', '扩大厂房面积')],
      answer: 0, explain: bilingual('Training builds workers’ skills. Machinery and factory space are capital goods used in production.', '培训提高员工的技能。机器和厂房是用于生产的资本品。')
    },
    {
      q: bilingual('Which resource makes geothermal generation possible at Olkaria?', '哪种资源让奥尔卡里亚能够发展地热发电？'),
      options: [bilingual('Heat underground', '地下热能'), bilingual('The turbine', '汽轮机'), bilingual('Power lines', '输电线路')],
      answer: 0, explain: bilingual('Underground heat provides the energy. Turbines convert it, and power lines carry the electricity to users.', '地下热能提供能量。汽轮机参与能量转换，输电线路把电送到用户那里。')
    },
    {
      q: bilingual('What does Rashida’s rice case help explain?', '拉希达的碾米案例能帮助我们解释什么？'),
      options: [
        bilingual('How an entrepreneur uses power and equipment to produce more.', '创业者怎样利用电力和设备增加产出。'),
        bilingual('Exactly how much Nigeria’s national GDP changed because of her mill.', '她的碾米场让尼日利亚全国 GDP 改变了多少。'),
        bilingual('The literacy rate of all Nigerian adults.', '尼日利亚所有成年人的识字率。')
      ],
      answer: 0, explain: bilingual('This case shows a change in one business. National GDP combines production across many businesses and sectors.', '案例展示了一门生意的变化。全国 GDP 汇总众多企业和行业的产出。')
    }
  ];
  const quiz = byId('quiz');
  Lab.quiz(quiz, questions, {
    count: questions.length,
    pool: questions,
    preparePool: box => { box.hidden = false; }
  });
  const quizQuestion = quiz.querySelector('.qtext');
  const quizFeedback = quiz.querySelector('.feedback');
  const quizExplanation = quiz.querySelector('.explain');
  quizQuestion.tabIndex = -1;
  quizFeedback.tabIndex = -1;
  quizExplanation.id = 'quiz-explanation';
  quizFeedback.setAttribute('aria-describedby', quizExplanation.id);
  byId('begin-quiz').addEventListener('click', event => {
    quiz.hidden = false;
    event.currentTarget.setAttribute('aria-expanded', 'true');
    event.currentTarget.hidden = true;
    quizQuestion.focus();
  });
  quiz.addEventListener('click', event => {
    if (event.target.closest('.opt')) {
      prepareFeedback();
      quizFeedback.focus();
    }
    if (event.target.closest('.qnext')) {
      prepareFeedback();
      quizQuestion.focus();
    }
  });

  const spokenCopy = text => Lab.speechNorm(text.replace(/[▶↺\p{Extended_Pictographic}\uFE0F]/gu, ''));
  function prepareFeedback() {
    const feedback = spokenCopy(quizFeedback.textContent);
    if (feedback) quizFeedback.dataset.readPara = JSON.stringify([feedback]);
    else delete quizFeedback.dataset.readPara;
  }

  // Include controls, collapsed notes, and every field state. Live values
  // use the two on-demand speech buttons without generating recording keys.
  function plainMarkup(markup) {
    const template = document.createElement('template');
    template.innerHTML = markup;
    template.content.querySelectorAll('rt, rp, .py').forEach(node => node.remove());
    return template.content.textContent;
  }
  const translated = [...document.querySelectorAll('.growth-hero [data-zh], main [data-zh], .growth-hero [data-zh-html], main [data-zh-html]')];
  const grouped = [...document.querySelectorAll('.field-gallery figcaption, .source-list li')];
  const titles = bilingual(
    'Three Economies, Three Ways to Read Growth | Genius Classroom',
    '用三种指标读懂三个非洲经济体｜天才课堂'
  );
  const curriculum = bilingual(
    'PEP Grade 7 geography · World regions, people and environments',
    '人教版七年级下册地理 · 世界区域与人地关系'
  );
  function staticPair(element) {
    if (element.dataset.zhHtml) return bilingual(
      plainMarkup(element.dataset.enHtml ?? element.innerHTML), plainMarkup(element.dataset.zhHtml)
    );
    return bilingual(element.dataset.en ?? element.textContent, element.dataset.zh);
  }
  const groupedText = grouped.flatMap(element => {
    const formatted = {};
    for (const lang of ['en', 'zh']) {
      const clone = element.cloneNode(true);
      clone.querySelectorAll('[data-zh]').forEach(node => {
        node.textContent = staticPair(node)[lang];
      });
      clone.querySelectorAll('rt, rp, .py').forEach(node => node.remove());
      formatted[lang] = clone.textContent;
    }
    const creditLinks = [...element.querySelectorAll('a:not([data-zh])')].map(link => bilingual(link.textContent, link.textContent));
    return [formatted, ...creditLinks];
  });
  const recordingPairs = texts => texts.flatMap(({en, zh}) => [[spokenCopy(en), 'en'], [spokenCopy(zh), 'zh']]);
  const {right, wrong, nextQ, again, q, done} = Lab.UI;
  const fillPattern = (template, fields) => template.replace(/\{(\w+)\}/g, (_, key) => fields[key]);
  Lab.readAll(() => recordingPairs([
    ...translated.map(staticPair), ...groupedText, curriculum,
    ...countries.map(country => country.name),
    ...Object.values(measures).flatMap(({label, unit}) => [label, unit]),
    ...countries.flatMap(({id, name}) => {
      const {label, evidence, steps} = fieldNotes[id];
      return [
        bilingual(name.en + ' · ' + label.en, name.zh + ' · ' + label.zh), evidence,
        ...steps.flatMap(([en, zh, noteEn, noteZh]) => [bilingual(en, zh), bilingual(noteEn, noteZh)])
      ];
    }),
    ...Object.values(copy),
    right, nextQ, again,
    ...questions.map(question => {
      const correct = question.options[question.answer];
      return bilingual(wrong.en + correct.en, wrong.zh + correct.zh);
    }),
    ...questions.map((_, i) => bilingual(
      fillPattern(q.en, { n: i + 1, t: questions.length }),
      fillPattern(q.zh, { n: i + 1, t: questions.length })
    )),
    ...Array.from({ length: questions.length + 1 }, (_, i) => bilingual(
      fillPattern(done.en, { s: i, t: questions.length }),
      fillPattern(done.zh, { s: i, t: questions.length })
    ))
  ]));

  function updateReplayLabel() {
    byId('replay').querySelector('span').textContent = sayText(reducedMotion.matches ? copy.showOther : copy.replay);
  }
  reducedMotion.addEventListener('change', () => {
    stopOpening();
    if (reducedMotion.matches) bars.forEach(({button}) => button.getAnimations?.().forEach(animation => animation.cancel()));
    updateReplayLabel();
  });
  Lab.onLang(() => {
    document.title = sayText(titles);
    const footer = document.querySelector('.lab-footer > p');
    if (footer) footer.textContent = sayText(curriculum);
    document.querySelectorAll('[data-alt-zh], [data-aria-zh]').forEach(element => {
      const isImage = element.hasAttribute('data-alt-zh');
      const attribute = isImage ? 'alt' : 'aria-label';
      element.dataset.sourceEn ??= element.getAttribute(attribute);
      element.setAttribute(attribute, Lab.lang === 'zh' ? (isImage ? element.dataset.altZh : element.dataset.ariaZh) : element.dataset.sourceEn);
    });
    selectors.forEach(select => [...select.options].forEach(option => {
      option.textContent = sayText(countryById[option.value].name);
    }));
    fieldProcesses.forEach(render => render());
    prepareFeedback();
    updateReplayLabel();
    drawDivision();
    renderChart();
    if (status.textContent) announce();
  });
  if (!Lab.collectAll && !reducedMotion.matches) {
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          if (entry.target === shareStage) {
            setTimeout(() => {
              if (divisionEdited || reducedMotion.matches) return;
              people.value = '2';
              drawDivision();
            }, 600);
          } else if (!openingDone) playOpening();
        }
      }, { threshold: .25 });
      observer.observe(byId('chart-title'));
      observer.observe(shareStage);
    } else playOpening();
  }
})();
