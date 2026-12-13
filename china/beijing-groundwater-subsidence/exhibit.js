(() => {
  'use strict';

  const B = (en, zh) => ({ en, zh });
  const $ = id => document.getElementById(id);
  const L = text => Lab.L(text);
  const text = {
    title: B('Groundwater and Land Subsidence in Beijing', '北京平原的地下水和地面沉降'),
    play: B('Play', '播放'),
    pause: B('Pause', '暂停'),
    replay: B('Replay this cell', '重播这一格'),
    result: B('Show one-year result', '查看一年后的结果'),
    start: B('Show starting heights', '查看起始高度'),
    bothUp: B('In the study, water and ground both rose here.', '监测期间，这里的水位和地面都上升。'),
    bothDown: B('In the study, water and ground both fell here.', '监测期间，这里的水位和地面都下降。'),
    mixed: B('In the study, water rose here and the ground sank.', '监测期间，这里的水位上升，地面下沉。'),
    empty: B('No pin yet.', '还没有记录。'),
    waterLabel: B('Groundwater level change', '地下水位变化'),
    groundLabel: B('Vertical ground motion', '地面垂直变化'),
    waterUnit: B('m/yr', '米／年'),
    groundUnit: B('mm/yr', '毫米／年'),
    waterSpoken: B('meters per year', '米每年'),
    groundSpoken: B('millimeters per year', '毫米每年'),
    pressureStart: B('Initial grain spacing', '颗粒间距为初始值'),
    pressureChange: B('Narrower gaps between grains', '颗粒之间的空隙变小'),
    audioUnavailable: B('No audio played. The rates are shown below.', '未能播放语音。速率见下方。'),
    standards: B('Georgia SS7G11 · PEP Geography, Grade 8, volumes 1–2', '佐治亚州 SS7G11 · 人教版地理八年级上下册'),
    photoAlt: B('A satellite view of the dense urban area of Beijing and nearby hills.', '卫星图中的北京城区和附近的山地。'),
    home: B('Genius Classroom', '天才课堂'),
    english: B('English', '英语'),
    chinese: B('Chinese', '中文')
  };

  // Figure 12c positions on the 1100-pixel-wide reference image. Signs come
  // from its quadrants. Broad ranges come from the matching colors in 12a–b.
  const cells = [
    { id: '1', place: B('Western foothills', '西部山麓'), x: 649, y: 309, water: [2, 6], ground: [0, 30], pattern: 'bothUp' },
    { id: '2', place: B('Northern plain', '北部平原'), x: 879, y: 75, water: [2, 9], ground: [0, 30], pattern: 'bothUp' },
    { id: '3', place: B('Eastern plain', '东部平原'), x: 790, y: 382, water: [-5, -1], ground: [-55, -30], pattern: 'bothDown' },
    { id: '4', place: B('Southern plain', '南部平原'), x: 712, y: 521, water: [0, 3], ground: [-50, -20], pattern: 'mixed' }
  ];

  // Approximate tick-year readings of Figure 11c and 11d, to 5 mm.
  const series = {
    c: [0, -20, -35, -20, 0, 5, 70],
    d: [10, 15, 10, 30, 40, 40, 75]
  };
  const axisYears = [2016, 2018, 2020, 2022];
  const axisDisplacements = [-40, 0, 40, 80];

  const quiz = [
    {
      q: B('A cell shows −40 mm/yr for the land. What happened?', '某格的地面变化为 −40 毫米／年。这表示什么？'),
      options: [B('The ground sank about 40 millimeters per year.', '地面每年约下沉 40 毫米。'), B('The ground rose about 40 millimeters per year.', '地面每年约上升 40 毫米。'), B('The water was 40 millimeters below ground.', '水面在地面以下 40 毫米。')],
      answer: 0,
      explain: B('The minus sign shows downward motion. The unit describes a rate.', '负号表示向下移动。“毫米／年”表示变化速率。')
    },
    {
      q: B('Water in a well rises 2 meters. The ground stays fixed. What happens to depth to water?', '井中水位上升 2 米，地面不动。地下水埋深怎样变化？'),
      options: [B('It increases by 2 meters.', '增加 2 米。'), B('It decreases by 2 meters.', '减小 2 米。'), B('It remains the same.', '保持不变。')],
      answer: 1,
      explain: B('Depth is measured down from the ground. Rising water gets closer to the surface.', '埋深从地面向下量。水位上升，水面离地面更近。')
    },
    {
      q: B('Which pair can show whether two changes match at one site?', '要比较某地的两种变化，应选哪一组记录？'),
      options: [B('Water and ground data from different cells in the same period.', '同一时期、不同格的水位和地面记录。'), B('Water and ground data from the same cell in different periods.', '同一格、不同时期的水位和地面记录。'), B('Water and ground data from the same cell and period.', '同一格、同一时期的水位和地面记录。')],
      answer: 2,
      explain: B('Match both the location and the dates before comparing the rates.', '比较速率时，地点和监测时段都要一致。')
    },
    {
      q: B('How can long-term pumping lower the ground surface?', '长期抽取地下水怎样造成地面沉降？'),
      options: [B('Lower water pressure lets fine sediment layers squeeze together.', '水压降低后，细颗粒沉积层受压变薄。'), B('Pumping makes all rain run off the surface.', '抽水使所有降雨都变成地表径流。'), B('The well casing pushes the aquifer downward.', '井管把含水层向下推。')],
      answer: 0,
      explain: B('When pore pressure falls, sediment grains carry more of the load. The layers can compact.', '孔隙中的水压降低后，颗粒承担的压力增大，沉积层可能被压密。')
    },
    {
      q: B('Point C was near −35 mm in 2018 and 0 mm in 2020. How far did it rise?', '研究点 C 在 2018 年约为 −35 毫米。2020 年约为 0 毫米。它回升了多少？'),
      options: [B('About 70 mm.', '约 70 毫米。'), B('About 35 mm.', '约 35 毫米。'), B('About 0 mm.', '约 0 毫米。')],
      answer: 1,
      explain: B('Subtract the earlier reading from the later one. The difference is 0 − (−35), about 35 mm.', '后一次读数减去前一次读数，即 0 −（−35），约为 35 毫米。')
    },
    {
      q: B('Which measurement did the research team estimate from repeated radar passes?', '研究团队用多次雷达观测估算了哪项变化？'),
      options: [B('The amount of water pumped from each well.', '每口井抽出的水量。'), B('The depth of every well.', '每口井的深度。'), B('Vertical ground motion relative to a reference point.', '地面相对于参考点的垂直变化。')],
      answer: 2,
      explain: B('The team estimated surface motion from radar echoes. Groundwater information came from wells.', '研究团队根据雷达回波估算地面变化。地下水资料来自观测井。')
    },
    {
      q: B('Groundwater and the surface both rose in one cell. What can the pair support?', '某格的水位和地面都上升。这组记录支持什么说法？'),
      options: [B('They rose in the same place during the same period.', '两者在同一地点、同一时期都上升。'), B('The map proves a single cause of ground motion.', '地图证明了地面上升只有一个原因。'), B('All sites will rise when the water rises.', '任何地方的水位上升，地面都会上升。')],
      answer: 0,
      explain: B('The pair shows a local pattern. Pumping records and sediment data can help test possible causes.', '这组记录显示了当地的变化。抽水记录和沉积层资料有助于判断原因。')
    },
    {
      q: B('A highway crosses an area where the ground has sunk unevenly. Which record is most useful?', '一条公路经过沉降不均的地段。哪项记录最有用？'),
      options: [B('A single image of nearby buildings.', '附近建筑的一张图像。'), B('Repeated surface height measurements along the highway.', '沿公路多次测量的地面高度。'), B('A water level reading from a distant city.', '另一座城市的一次水位读数。')],
      answer: 1,
      explain: B('Repeated measurements show where sinking continues and how it varies along the road.', '多次测量可以查明哪些地方还在下沉，以及沿线的沉降差异。')
    }
  ];

  Lab.ready(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const defaultCell = 3;
    const previewDuration = 7200;
    const state = { cell: defaultCell, progress: 0, playing: !reduce.matches, same: null, mixed: null, year: 2018, compare: true, pressure: 100 };
    const cellScrub = $('cell-scrub');
    const preview = $('year-preview');
    const chartYear = $('bj-chart-year');
    const groundShift = $('bj-ground-shift');
    const waterShift = $('bj-water-shift');
    const play = $('bj-play');
    const pin = $('bj-pin');
    const siteHost = $('bj-sites');
    const chart = $('bj-chart');
    const chartWrap = $('bj-chart-wrap');
    const ground = ['bj-ground-edge', 'bj-start-ground', 'bj-upper', 'bj-upper-grain'].map($);
    const water = ['bj-water-edge', 'bj-start-water', 'bj-aquifer', 'bj-aquifer-grain'].map($);
    const dry = ['bj-dry', 'bj-dry-grain'].map($);
    const rateNodes = Object.fromEntries(['water', 'ground'].map(key => {
      const panel = document.querySelector(`[data-rate="${key}"]`);
      return [key, {
        value: panel.querySelector('b'), unit: panel.querySelector('.bj-rate-result span'), bar: panel.querySelector('.bj-meter i'),
        line: $(`bj-${key}-trace`), cursor: $(`bj-${key}-cursor`)
      }];
    }));
    let frame = 0;
    let lastTime = null;
    let inView = true;
    let lastStep = -1;
    let audioRequest = 0;
    let audioFailed = false;

    const current = () => cells[state.cell];
    const signed = value => value < 0 ? `−${Math.abs(value)}` : value > 0 ? `+${value}` : '0';
    const range = values => values.map(signed).join(L(B(' to ', ' 至 ')));
    const mid = ([low, high]) => (low + high) / 2;
    const name = cell => `${cell.id} · ${L(cell.place)}`;
    const pinKey = cell => cell.pattern === 'mixed' ? 'mixed' : 'same';
    const replayButton = $('bj-replay');

    const sites = cells.map((cell, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'bj-site';
      button.textContent = cell.id;
      button.style.left = `${(cell.x - 415) / 690 * 100}%`;
      button.style.top = `${cell.y / 580 * 100}%`;
      button.addEventListener('click', () => selectCell(index));
      siteHost.append(button);
      return button;
    });

    // Each line has the same ends along the sketched section. The middle moves.
    function edge(y, shift, reverse = false) {
      return reverse
        ? `L640 ${y} C520 ${y + 2} 475 ${y + shift} 416 ${y + shift} H202 C119 ${y + shift} 96 ${y - 2} 0 ${y} Z`
        : `M0 ${y} C96 ${y - 2} 119 ${y + shift} 202 ${y + shift} H416 C475 ${y + shift} 520 ${y + 2} 640 ${y}`;
    }
    function drawSection() {
      const t = state.progress;
      const g = -mid(current().ground) * .75 * t;
      const w = -mid(current().water) * 5.3 * t;
      const lowerClay = g * .34;
      ground[0].setAttribute('d', edge(145, g));
      ground[1].setAttribute('d', edge(145, 0));
      const clayPath = edge(145, g) + edge(184, lowerClay, true);
      ground.slice(2).forEach(el => el.setAttribute('d', clayPath));
      water[0].setAttribute('d', edge(220, w));
      water[1].setAttribute('d', edge(220, 0));
      const wetPath = `${edge(220, w)} L640 261 H0 Z`;
      water.slice(2).forEach(el => el.setAttribute('d', wetPath));
      const dryPath = edge(184, lowerClay) + edge(220, w, true);
      dry.forEach(el => el.setAttribute('d', dryPath));
      $('bj-homes').setAttribute('transform', `translate(0 ${145 + g})`);
      $('bj-well-pipe').setAttribute('d', `M405 ${139 + g}h10m-5 0V249`);
      $('bj-well-level').setAttribute('cy', 220 + w);
    }
    function drawProgress(force = false) {
      const step = Math.round(state.progress * 100);
      if (!force && step === lastStep) return;
      lastStep = step;
      preview.value = preview.dataset.lastValue = step;
      const time = (step / 100).toFixed(2);
      const display = L(B(`${time} yr`, `${time} 年`));
      const cell = current();
      const groundValue = Math.round(mid(cell.ground) * step / 10) / 10;
      const waterValue = Math.round(mid(cell.water) * step) / 100;
      $('year-preview-value').textContent = display;
      groundShift.textContent = `${signed(groundValue)} ${L(B('mm', '毫米'))}`;
      waterShift.textContent = `${signed(waterValue)} ${L(B('m', '米'))}`;
      preview.setAttribute('aria-valuetext', `${display}. ${L(text.waterLabel)} ${waterShift.textContent}. ${L(text.groundLabel)} ${groundShift.textContent}.`);
    }
    function drawTraces() {
      const x = 8 + 224 * state.progress;
      for (const [key, cap] of [['water', 10], ['ground', 60]]) {
        const y = 28 - mid(current()[key]) / cap * 23 * state.progress;
        const { line, cursor } = rateNodes[key];
        line.setAttribute('d', `M8 28L${x} ${y}`);
        cursor.setAttribute('d', `M${x} 5V51`);
      }
    }
    function drawPreview(force) {
      drawSection();
      drawTraces();
      drawProgress(force);
    }
    function labelPlay() {
      play.textContent = L(reduce.matches ? text.result : state.playing ? text.pause : text.play);
      replayButton.textContent = L(reduce.matches ? text.start : text.replay);
    }
    function schedule() {
      if (state.playing && inView && !document.hidden && !frame) frame = requestAnimationFrame(tick);
    }
    function stopFrame() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      lastTime = null;
    }
    function setPlaying(value) {
      state.playing = value;
      labelPlay();
      if (value) schedule();
      else stopFrame();
    }
    function tick(now) {
      frame = 0;
      if (!state.playing || !inView || document.hidden) return;
      const delta = lastTime === null ? 0 : Math.min(now - lastTime, 64);
      lastTime = now;
      state.progress = Math.min(1, state.progress + delta / previewDuration);
      drawPreview();
      if (state.progress === 1) setPlaying(false);
      else schedule();
    }
    function seek(progress) {
      state.progress = progress;
      lastTime = null;
      drawPreview(true);
    }
    function replay() {
      seek(0);
      setPlaying(!reduce.matches);
    }

    function renderCell() {
      const cell = current();
      const title = name(cell);
      $('cell-current').textContent = title;
      cellScrub.value = cellScrub.dataset.lastValue = state.cell;
      cellScrub.setAttribute('aria-valuetext', title);
      sites.forEach((site, i) => {
        site.setAttribute('aria-pressed', String(i === state.cell));
        site.setAttribute('aria-label', name(cells[i]));
        site.title = name(cells[i]);
      });
      for (const [key, cap] of [['water', 10], ['ground', 60]]) {
        const [low, high] = cell[key];
        const node = rateNodes[key];
        node.value.textContent = range(cell[key]);
        node.unit.textContent = L(key === 'water' ? text.waterUnit : text.groundUnit);
        node.bar.style.left = `${50 + low / cap * 50}%`;
        node.bar.style.width = `${(high - low) / cap * 50}%`;
      }
      $('bj-pattern').textContent = L(text[cell.pattern]);
      renderPins();
    }
    function selectCell(index) {
      state.cell = index;
      setAudioStatus(false);
      renderCell();
      drawPreview(true);
    }
    function renderPins() {
      for (const key of ['same', 'mixed']) {
        const cell = state[key];
        const slot = $(`bj-pin-${key}`);
        slot.toggleAttribute('data-read-live', Boolean(cell));
        slot.textContent = cell
          ? `${name(cell)} · ${range(cell.water)} ${L(text.waterUnit)} · ${range(cell.ground)} ${L(text.groundUnit)}`
          : L(text.empty);
      }
      pin.setAttribute('aria-pressed', String(state[pinKey(current())] === current()));
      $('bj-clear').disabled = state.same === null && state.mixed === null;
      $('bj-pin-status').hidden = !state.same || !state.mixed;
    }
    function clearPins() {
      state.same = null;
      state.mixed = null;
      renderPins();
    }

    // Native ranges handle taps and keys. A canceled gesture discards its
    // intermediate values, including any trailing input event from the browser.
    function bindRange(input, getSnapshot, update, restore) {
      let drag = null;
      let canceled = false;
      input.addEventListener('pointerdown', event => {
        if (drag) return;
        drag = { id: event.pointerId, snapshot: getSnapshot() };
        canceled = false;
      });
      window.addEventListener('pointerup', event => {
        if (drag && drag.id === event.pointerId) drag = null;
      });
      function cancel(event) {
        if (!drag || drag.id !== event.pointerId) return;
        const { snapshot } = drag;
        drag = null;
        canceled = true;
        restore(snapshot);
      }
      window.addEventListener('pointercancel', cancel);
      input.addEventListener('lostpointercapture', cancel);
      input.addEventListener('keydown', () => { canceled = false; });
      input.addEventListener('input', () => {
        if (canceled) input.value = input.dataset.lastValue;
        else update(Number(input.value));
      });
    }
    bindRange(cellScrub, () => state.cell, selectCell, selectCell);
    bindRange(preview, () => ({ progress: state.progress, playing: state.playing }), value => {
      setPlaying(false);
      seek(value / 100);
    }, before => {
      seek(before.progress);
      setPlaying(before.playing);
    });
    play.addEventListener('click', () => {
      if (reduce.matches) seek(1);
      else if (state.playing) setPlaying(false);
      else if (state.progress === 1) replay();
      else setPlaying(true);
    });
    replayButton.addEventListener('click', replay);
    $('bj-reset').addEventListener('click', () => {
      setPlaying(false);
      clearPins();
      selectCell(defaultCell);
      seek(0);
    });
    pin.addEventListener('click', () => {
      const cell = current();
      const key = pinKey(cell);
      state[key] = state[key] === cell ? null : cell;
      renderPins();
    });
    $('bj-clear').addEventListener('click', () => { clearPins(); pin.focus(); });
    function drawAudioStatus() {
      const status = $('bj-audio-status');
      status.textContent = audioFailed ? L(text.audioUnavailable) : '';
      status.hidden = !audioFailed;
    }
    function setAudioStatus(failed) {
      audioRequest++;
      audioFailed = failed;
      drawAudioStatus();
    }
    $('bj-speak-rates').addEventListener('click', () => {
      const cell = current();
      const [water, ground] = [cell.water, cell.ground].map(limits => limits.map(value => value > 0 ? `+${value}` : value).join(L(B(' to ', ' 至 '))));
      const spoken = `${name(cell)}. ${L(text.waterLabel)} ${water} ${L(text.waterSpoken)}. ${L(text.groundLabel)} ${ground} ${L(text.groundSpoken)}.`;
      setAudioStatus(false);
      const request = audioRequest;
      Lab.speak(spoken, { onend: ok => {
        if (!ok && request === audioRequest) setAudioStatus(true);
      } });
    });

    const pressure = $('bj-pressure');
    const grains = [...document.querySelectorAll('.bj-grain-row')];
    function setPressure(value) {
      state.pressure = value;
      pressure.value = pressure.dataset.lastValue = value;
      const squeeze = (100 - value) * .2;
      $('bj-grain-layer').setAttribute('y', 28 + squeeze);
      $('bj-grain-layer').setAttribute('height', 70 - squeeze);
      $('bj-grain-top').setAttribute('transform', `translate(0 ${squeeze})`);
      grains.forEach((row, i) => row.setAttribute('transform', `translate(${i % 2 * 5} ${34 + i * 16 + squeeze * (3 - i) / 3})`));
      const display = `${value}%`;
      $('bj-pressure-value').textContent = display;
      pressure.setAttribute('aria-valuetext', `${display}. ${L(squeeze ? text.pressureChange : text.pressureStart)}.`);
    }
    bindRange(pressure, () => state.pressure, setPressure, setPressure);

    function drawChart() {
      const width = chart.clientWidth;
      if (!width) return;
      const x = i => 44 + i / 6 * (width - 69);
      const y = mm => 15 + (100 - mm) * 1.15;
      const i = state.year - 2016;
      chart.setAttribute('viewBox', `0 0 ${width} 218`);
      const grid = axisDisplacements.map(value => (
        `<path class="${value === 0 ? 'bj-chart-zero' : 'bj-chart-grid'}" d="M44 ${y(value)}H${width - 25}"/><text x="36" y="${y(value) + 5}" text-anchor="end">${signed(value)}</text>`
      )).join('');
      const dates = axisYears.map(year => `<text x="${x(year - 2016)}" y="205" text-anchor="middle">${year}</text>`).join('');
      const plot = (values, cls, dashed = '') => {
        const nodes = values.map((value, index) => `<circle class="bj-chart-dot" cx="${x(index)}" cy="${y(value)}" r="3.4"/>`).join('');
        const points = values.map((value, index) => `${x(index)},${y(value)}`).join(' ');
        return `<g class="${cls}"><polyline class="bj-chart-line" points="${points}" ${dashed}/>${nodes}<circle class="bj-chart-selected" cx="${x(i)}" cy="${y(values[i])}" r="7"/></g>`;
      };
      const dashed = state.compare ? plot(series.d, 'bj-chart-land', 'stroke-dasharray="7 5"') : '';
      chart.innerHTML = `${grid}${dates}<path class="bj-chart-cursor" d="M${x(i)} 15V${y(-40)}"/>${dashed}${plot(series.c, 'bj-chart-water')}`;
    }
    function renderChart() {
      const i = state.year - 2016;
      const unit = L(B('mm', '毫米'));
      $('bj-chart-year-value').textContent = state.year;
      chartYear.value = chartYear.dataset.lastValue = state.year;
      $('bj-chart-c').textContent = `${signed(series.c[i])} ${unit}`;
      $('bj-chart-d').textContent = `${signed(series.d[i])} ${unit}`;
      $('bj-chart-d-row').hidden = !state.compare;
      $('bj-compare').setAttribute('aria-pressed', String(state.compare));
      const c = `${L(B('Study point C', '研究点 C'))} ${$('bj-chart-c').textContent}`;
      const d = `${L(B('Study point D', '研究点 D'))} ${$('bj-chart-d').textContent}`;
      chartYear.setAttribute('aria-valuetext', [L(B(`${state.year}`, `${state.year} 年`)), c, ...(state.compare ? [d] : [])].join('. '));
      drawChart();
    }
    function setYear(year) {
      state.year = year;
      renderChart();
    }
    bindRange(chartYear, () => state.year, setYear, setYear);
    $('bj-compare').addEventListener('click', () => {
      state.compare = !state.compare;
      renderChart();
    });
    new ResizeObserver(drawChart).observe(chartWrap);

    const staticLabels = [...document.querySelectorAll('.bj-main [data-zh]')].filter(el => (
      el.matches('a,button,label,summary,small span,[data-bj-read],.bj-scene-tags span[data-zh],.bj-period,.bj-north,.bj-scale-label,#bj-pin-status') || el.closest('details')
    ));
    const quizControls = [Lab.UI.right, Lab.UI.wrong, Lab.UI.nextQ, Lab.UI.again];
    Lab.readAll(() => {
      // Shared block reading covers the visible prose. Controls and collapsed
      // details need their own entries. Live data uses browser speech.
      const labels = staticLabels.map(el => el.dataset[Lab.lang]);
      const phrases = [text.play, text.pause, text.replay, text.result, text.start, text.bothUp, text.bothDown, text.mixed,
        text.empty, text.audioUnavailable, text.pressureStart, text.pressureChange, text.standards, ...quizControls];
      const ticks = [...document.querySelectorAll('[data-bj-ticks] span')].map(el => el.textContent);
      const chartTicks = [...axisYears.map(String), ...axisDisplacements.map(signed)];
      return [...labels, ...cells.map(name), ...ticks, ...chartTicks, ...phrases.map(L)].map(phrase => [phrase, Lab.lang]);
    });

    const quizHost = $('bj-quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    if (Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(quiz.flatMap(({ q, options, explain, answer }) => [q, ...options, explain,
        B(Lab.UI.wrong.en + options[answer].en, Lab.UI.wrong.zh + options[answer].zh)])
        .flatMap(phrase => [[phrase.en, 'en'], [phrase.zh, 'zh']]));
    }
    const quizQuestion = quizHost.querySelector('.qtext');
    quizQuestion.tabIndex = -1;
    const feedback = quizHost.querySelector('.feedback');
    feedback.setAttribute('role', 'status');
    const explanation = quizHost.querySelector('.explain');
    explanation.tabIndex = -1;
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) explanation.focus({ preventScroll: true });
      if (event.target.closest('.qnext')) quizQuestion.focus({ preventScroll: true });
    });

    Lab.onLang(() => {
      document.title = `${L(text.title)} | ${L(text.home)}`;
      document.querySelector('.bj-photo img').alt = L(text.photoAlt);
      document.querySelector('.lab-lang [data-lang="en"]')?.setAttribute('aria-label', L(text.english));
      document.querySelector('.lab-lang [data-lang="zh"]')?.setAttribute('aria-label', L(text.chinese));
      const footer = document.querySelector('.lab-footer p');
      if (footer) footer.textContent = L(text.standards);
      renderCell();
      drawAudioStatus();
      drawProgress(true);
      renderChart();
      setPressure(state.pressure);
      labelPlay();
    });

    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) schedule();
      else stopFrame();
    }).observe(document.querySelector('.bj-scene'));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopFrame();
      else schedule();
    });
    reduce.addEventListener('change', () => {
      if (reduce.matches) setPlaying(false);
      else labelPlay();
    });
    if (reduce.matches) seek(1);
    else drawPreview(true);
    schedule();
  });
})();
