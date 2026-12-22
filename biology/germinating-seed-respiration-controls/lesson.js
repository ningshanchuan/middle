(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const pair = (en, zh) => ({ en, zh });
  const words = {
    play: pair('Play', '播放'),
    pause: pair('Pause', '暂停'),
    more: pair('The peas in A release CO₂ into the sealed chamber. That makes the A trace rise.', 'A 瓶里的萌发豌豆释放二氧化碳，使 A 瓶的浓度曲线上升。'),
    less: pair('The peas in B release CO₂ into the sealed chamber. That makes the B trace rise.', 'B 瓶里的萌发豌豆释放二氧化碳，使 B 瓶的浓度曲线上升。'),
    both: pair('Both chambers have the same pea mass and air volume. Their CO₂ rises at the same rate.', '两瓶的豌豆质量和空气体积相同。二氧化碳浓度上升的速度也相同。'),
    neither: pair('Both chambers hold only air. In this model, their CO₂ readings stay at their starting values.', '两瓶都只有空气。模型中的二氧化碳读数保持在起始值。'),
    matched: pair('Both chambers start at the same concentration. Compare their increases over the same interval.', '两瓶的起始浓度相同。比较同一时段内的浓度增加量。'),
    offset: pair('Chamber B starts higher. Select Change from start to compare increases from each baseline.', 'B 瓶的起始浓度较高。切换到变化量视图，比较各瓶相对基线的增加量。'),
    mass: pair('With more peas, the CO₂ concentration rises faster in each loaded chamber.', '瓶内装的豌豆越多，二氧化碳浓度就升得越快。'),
    volume: pair('When the peas release the same amount of CO₂, the concentration rises faster in less air.', '二氧化碳释放量相同时，瓶内空气越少，浓度升得越快。'),
    airOnly: pair('With air alone, changing these settings still gives flat traces.', '两瓶都只有空气时，改变这些设置，两条曲线仍是水平的。'),
    change: pair('Both curves begin at zero in this view. Their heights show how much CO₂ has increased.', '变化量曲线都从零开始。曲线的高度表示浓度增加了多少。'),
    standard: pair('PEP Biology · Grade 7, Volume 2 · Unit 3, The Life of Plants', '人教版生物学七年级下册 · 第三单元《植物的生活》'),
    alt: pair('A young pea plant with the seed still attached and thin roots showing in the soil', '豌豆幼苗还连着种子，几条细根露在土外。')
  };

  const cellSteps = {
    fuel: {
      label: pair('Fuel for the cell', '细胞的原料'),
      detail: pair('The seed breaks down stored food to supply glucose. Oxygen from the air reaches the growing cells.', '种子分解储存的养分，获得葡萄糖。空气中的氧气进入正在生长的细胞。')
    },
    work: {
      label: pair('Inside a mitochondrion', '线粒体内'),
      detail: pair('Respiration begins outside the mitochondria. Many later steps happen inside them. Their folded inner membranes help cells make ATP.', '呼吸作用先在线粒体外开始。之后的许多步骤在线粒体内进行。褶皱状的内膜有助于细胞合成 ATP。')
    },
    products: {
      label: pair('Carbon dioxide and water', '二氧化碳和水'),
      detail: pair('Carbon atoms from glucose leave the cell in CO₂. Aerobic respiration also produces water. The sensor detects CO₂ in the air.', '葡萄糖中的碳以二氧化碳的形式离开细胞。有氧呼吸还会产生水。传感器检测空气中的二氧化碳。')
    }
  };

  const photoNotes = {
    seed: pair('The round seed still holds food for the young plant.', '圆形的种子还储存着幼苗所需的养分。'),
    roots: pair('Fine roots extend into the soil below the seed.', '几条细根从种子下方伸进土里。')
  };
  const sampleReadings = {
    absolute: { a: pair('420 to 510 ppm', '420 升至 510 ppm'), b: pair('540 to 540 ppm', '540 保持在 540 ppm') },
    change: { a: pair('510 − 420 = 90 ppm', '510 − 420 = 90 ppm'), b: pair('540 − 540 = 0 ppm', '540 − 540 = 0 ppm') }
  };

  const quiz = [
    {
      q: pair('A pea root starts to grow before leaves open. What supplies energy for its growth?', '叶片还没展开，豌豆的根就开始生长。它怎样获得生长所需的能量？'),
      options: [
        pair('Respiration releases energy from stored food.', '通过呼吸作用释放储存养分中的能量。'),
        pair('The root takes ATP from soil.', '根从土壤中吸收 ATP。'),
        pair('The root gets energy directly from water.', '根直接从水中获得能量。'),
        pair('The unopened leaves absorb enough sunlight.', '未展开的叶片吸收了足够的阳光。')
      ],
      answer: 0,
      explain: pair('The seed contains stored food. Its living cells use cellular respiration to transfer energy to ATP.', '种子里有储存的养分。活细胞通过呼吸作用，把一部分能量转移到 ATP。')
    },
    {
      q: pair('What is the purpose of the air-only chamber?', '只装空气的瓶子有什么作用？'),
      options: [
        pair('To supply oxygen to the chamber with peas', '给装豌豆的瓶子提供氧气'),
        pair('To show how CO₂ changes without peas', '观察没有豌豆时二氧化碳浓度怎样变化'),
        pair('To start the peas germinating', '使豌豆开始萌发'),
        pair('To collect the CO₂ from both chambers', '收集两个瓶子里的二氧化碳')
      ],
      answer: 1,
      explain: pair('An empty control gives a reference for the same conditions without the seeds.', '空白对照提供了同样条件下没有种子时的读数。')
    },
    {
      q: pair('Which pair of trials gives the fairest direct comparison between two seed samples?', '比较两组种子时，哪一组实验条件最合适？'),
      options: [
        pair('Same seed mass. One chamber has half the air volume.', '种子质量相同，一瓶的空气体积减半。'),
        pair('Same air volume. One chamber runs twice as long.', '空气体积相同，一瓶的测量时长加倍。'),
        pair('Same seed mass, air volume, baseline, temperature, and time.', '种子质量、空气体积、基线、温度和测量时长都相同。'),
        pair('Same time. One chamber contains twice as much seed.', '测量时长相同，一瓶的种子质量加倍。')
      ],
      answer: 2,
      explain: pair('Matching these conditions makes it easier to connect any difference to the seed samples.', '这些条件相同，才更容易判断读数差异是否来自两组种子。')
    },
    {
      q: pair('After five minutes, A goes from 420 to 510 ppm. B stays at 540 ppm. What changed?', '5 分钟后，A 瓶由 420 ppm 升到 510 ppm。B 瓶维持 540 ppm。浓度怎样变化？'),
      options: [
        pair('B gains 30 ppm.', 'B 瓶增加了 30 ppm。'),
        pair('A gains 510 ppm.', 'A 瓶增加了 510 ppm。'),
        pair('Both chambers gain 90 ppm.', '两瓶都增加了 90 ppm。'),
        pair('A gains 90 ppm. B gains 0 ppm.', 'A 瓶增加了 90 ppm，B 瓶增加了 0 ppm。')
      ],
      answer: 3,
      explain: pair('Subtract each starting reading from its own ending reading. B starts high and stays there.', '用各瓶的结束读数减去起始读数。B 瓶的起点较高，后来没有变化。')
    },
    {
      q: pair('Which cell structure carries out much of aerobic respiration?', '有氧呼吸的许多步骤在哪个细胞结构中进行？'),
      options: [
        pair('Cell wall', '细胞壁'),
        pair('Mitochondrion', '线粒体'),
        pair('Vacuole', '液泡'),
        pair('Chloroplast', '叶绿体')
      ],
      answer: 1,
      explain: pair('Mitochondria use energy from the breakdown of food to help cells make ATP.', '线粒体利用养分分解释放的能量，帮助细胞产生 ATP。')
    },
    {
      q: pair('Why can CO₂ build up around the peas during the model trial?', '模型中，二氧化碳为什么会在豌豆周围积累？'),
      options: [
        pair('The peas use CO₂ to make oxygen in the dark.', '豌豆在黑暗中用二氧化碳制造氧气。'),
        pair('The sensor produces the gas as it measures.', '传感器在测量时产生这种气体。'),
        pair('Respiration releases CO₂ and the sealed chamber holds it.', '呼吸作用释放二氧化碳，密闭瓶留住了这种气体。'),
        pair('The air-only chamber sends gas into the pea chamber.', '空白对照瓶把气体送进了装豌豆的瓶子。')
      ],
      answer: 2,
      explain: pair('The peas keep releasing CO₂. In the model, the gas stays inside the sealed chamber.', '豌豆不断释放二氧化碳。模型中，气体留在密闭的瓶内。')
    },
    {
      q: pair('Which conclusion fits what this CO₂ model shows?', '哪项结论符合这个二氧化碳模型显示的结果？'),
      options: [
        pair('All real pea seeds release CO₂ at the modeled rate.', '所有真实的豌豆都以模型中的速率释放二氧化碳。'),
        pair('The sensor counts ATP made by the growing root.', '传感器数出了新根产生的 ATP。'),
        pair('The curve gives the exact oxygen use of real peas.', '曲线给出了真实豌豆的准确耗氧量。'),
        pair('A rise in CO₂ relative to the control is evidence of gas release in the model.', '与对照相比，浓度升高可作为模型中释放二氧化碳的证据。')
      ],
      answer: 3,
      explain: pair('The graph shows simulated CO₂ concentration over time. Real rates require measurements.', '曲线给出的是模拟浓度。真实的释放速率需要用仪器测量。')
    }
  ];

  const duration = 600;
  const playbackSpeed = 42;
  const defaults = { a: 'peas', b: 'empty', mass: 20, volume: 500, baseline: 'matched', view: 'absolute' };
  const sides = ['a', 'b'];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const state = { ...defaults, time: 0, playing: false, reason: 'matched', cell: 'work', photo: 'seed' };
  const time = $('time');
  const graph = $('trace');
  const settings = { a: $('fill-a'), b: $('fill-b'), mass: $('mass'), volume: $('volume'), baseline: $('baseline'), view: $('plot-view') };
  const svgNS = 'http://www.w3.org/2000/svg';
  const gasDots = [[73,139],[129,118],[104,156],[57,101],[139,150],[83,97],[117,132],[94,119],[124,91],[64,155],
    [137,101],[66,122],[112,104],[87,145],[142,130],[102,90],[53,139],[122,159],[74,112],[104,134],
    [132,138],[57,114],[120,111],[94,100],[78,154],[107,119],[144,116],[60,146],[93,157],[117,146],
    [84,127],[129,103],[69,93],[113,154],[128,126],[99,145],[58,129],[108,145],[143,157],[82,109]];
  const peaPositions = [[60,194,15],[94,193,-17],[127,194,21],[77,174,-14],[112,176,15],[144,175,26]];

  function illustration(side) {
    const root = $('chamber-' + side).querySelector('.jar-art');
    const id = 'jar-' + side;
    root.innerHTML = `<svg viewBox="0 0 194 225" focusable="false">
      <defs>
        <linearGradient id="${id}-glass" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop stop-color="#94cfb7" stop-opacity=".32"/><stop offset=".21" stop-color="#3b6755" stop-opacity=".54"/>
          <stop offset=".73" stop-color="#203d35" stop-opacity=".35"/><stop offset="1" stop-color="#7caf9d" stop-opacity=".35"/>
        </linearGradient>
        <linearGradient id="${id}-cap" x2="0%" y2="100%">
          <stop stop-color="#7b9887"/><stop offset=".17" stop-color="#385c4e"/><stop offset="1" stop-color="#122923"/>
        </linearGradient>
        <radialGradient id="${id}-pea" cx=".34" cy=".23" r=".8">
          <stop stop-color="#e3ec98"/><stop offset=".57" stop-color="#aacc58"/><stop offset="1" stop-color="#6e923b"/>
        </radialGradient>
      </defs>
      <ellipse cx="97" cy="211" rx="81" ry="9" fill="#0b211c" opacity=".65"/>
      <path d="M96 0v23" stroke="#95b3a2" stroke-width="7" stroke-linecap="round"/>
      <path d="M99 0v22" stroke="#2e4b40" stroke-width="2"/>
      <path d="M49 63v13q-15 15-15 33v74q0 26 23 26h80q23 0 23-26v-74q0-18-15-33V63Z"
        fill="url(#${id}-glass)" stroke="#87b7a4" stroke-width="2"/>
      <ellipse cx="97" cy="197" rx="58" ry="11" fill="#c3e4cc" opacity=".12"/>
      <path d="M57 107q-5 8-5 20v42M142 170v10" fill="none" stroke="#c9ebd2" stroke-opacity=".24" stroke-width="5" stroke-linecap="round"/>
      <path d="M41 189q1 12 17 14h77q17-1 18-14M56 77q-14 14-14 34v62M148 96q5 8 5 21v57"
        stroke="#b2e3d2" stroke-opacity=".47" stroke-linecap="round" stroke-width="2" fill="none"/>
      <path d="M92 60h10v17a5 5 0 0 1-10 0Z" fill="#a1bead" stroke="#213e35" stroke-width="2"/>
      <rect x="43" y="47" width="108" height="19" rx="5" fill="url(#${id}-cap)" stroke="#8fb6a3"/>
      <path d="M51 55h92M51 59h92" stroke="#9dc3ae" opacity=".38" stroke-width="1.4"/>
      <rect x="69" y="16" width="56" height="34" rx="7" fill="#203b32" stroke="#819d8d"/>
      <rect x="78" y="24" width="38" height="16" rx="3" fill="#10251f"/>
      <circle cx="87" cy="32" r="3" fill="var(--sensor-color)"/>
      <path d="M96 32h13M96 35h9" stroke="#a1b9a8" stroke-width="1.2" opacity=".7"/>
      <g fill="var(--sensor-color)">${gasDots.map(([x,y], i) =>
        `<circle class="jar-dot" cx="${x}" cy="${y}" r="${i % 3 === 0 ? 2.45 : 1.6}"/>`).join('')}</g>
      ${peaPositions.map(([x,y,angle]) => `<g class="jar-pea" transform="translate(${x} ${y}) rotate(${angle})">
        <path d="M2-3Q10-13 18-10q9 4 10-5" fill="none" stroke="#e7e5b4" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M0-10Q11-11 12-2Q12 8 4 10Q-8 13-12 4Q-15-4-8-8Z" fill="url(#${id}-pea)" stroke="#54743a" stroke-width="1"/>
        <path d="M-6-5q4-3 9-2" fill="none" stroke="#f1f3b8" stroke-width="1.3" stroke-linecap="round"/>
      </g>`).join('')}
    </svg>`;
    return {
      peas: [...root.querySelectorAll('.jar-pea')],
      dots: [...root.querySelectorAll('.jar-dot')],
      reading: $('reading-' + side),
      start: $('start-' + side),
      now: $('now-' + side),
      gain: $('gain-' + side)
    };
  }

  const chambers = Object.fromEntries(sides.map(side => [side, illustration(side)]));
  const start = side => side === 'b' && state.baseline === 'offset' ? 540 : 420;
  const rate = side => state[side] === 'peas' ? 18 * (state.mass / 20) * (500 / state.volume) : 0;
  const increase = (side, seconds) => rate(side) * seconds / 60;
  const gains = (side, seconds) => Math.round(increase(side, seconds));
  const plotted = (side, seconds) => increase(side, seconds) + (state.view === 'change' ? 0 : start(side));

  function element(name, attrs, label) {
    const node = document.createElementNS(svgNS, name);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    if (label !== undefined) node.textContent = label;
    return node;
  }

  let plot;
  function buildPlot() {
    const width = Math.round(graph.clientWidth);
    const height = Math.round(graph.clientHeight);
    if (width < 90 || height < 80) return;
    const left = 46, right = width - 15, top = 15, bottom = height - 27;
    const low = state.view === 'change' ? 0 : 400;
    const peak = Math.max(...sides.map(side => plotted(side, duration)));
    const step = [25, 50, 75, 100, 150, 200].find(value => low + 4 * value >= peak + 15);
    const x = seconds => left + (right - left) * seconds / duration;
    const y = ppm => bottom - (bottom - top) * (ppm - low) / (4 * step);
    graph.setAttribute('viewBox', `0 0 ${width} ${height}`);
    const grid = element('g', { 'aria-hidden': 'true', 'data-read-live': '' });
    for (let i = 0; i <= 4; i++) {
      const tick = low + i * step;
      grid.append(
        element('line', { x1: left, x2: right, y1: y(tick), y2: y(tick), class: 'trace-grid' }),
        element('text', { x: left - 7, y: y(tick) + 5, 'text-anchor': 'end' }, tick)
      );
    }
    for (let minute = 0; minute <= duration / 60; minute += 2) {
      const at = x(minute * 60);
      grid.append(
        element('line', { x1: at, x2: at, y1: top, y2: bottom, class: 'trace-grid' }),
        element('text', { x: at, y: height - 6, 'text-anchor': 'middle' }, minute)
      );
    }
    const area = element('path', { class: 'trace-gap' });
    const cursor = element('line', { y1: top, y2: bottom, class: 'trace-cursor' });
    const pathA = element('path', { class: 'trace-a' });
    const pathB = element('path', { class: 'trace-b' });
    const dotA = element('circle', { r: 5, fill: 'var(--pea-light)' });
    const dotB = element('path', { d: 'M0-7 7 0 0 7-7 0Z', fill: 'none', stroke: 'var(--air-light)', 'stroke-width': 2 });
    graph.replaceChildren(grid, area, cursor, pathA, pathB, dotA, dotB);
    plot = { x, y, area, cursor, paths: { a: pathA, b: pathB }, marks: { a: dotA, b: dotB } };
    drawPlot();
  }

  function drawPlot() {
    if (!plot) return;
    const seconds = Math.floor(state.time);
    const startX = plot.x(0);
    const x = plot.x(seconds);
    const startA = plot.y(plotted('a', 0));
    const startB = plot.y(plotted('b', 0));
    const yA = plot.y(plotted('a', seconds));
    const yB = plot.y(plotted('b', seconds));
    plot.area.setAttribute('d', `M${startX} ${startA}L${x} ${yA}V${yB}L${startX} ${startB}Z`);
    plot.cursor.setAttribute('x1', x);
    plot.cursor.setAttribute('x2', x);
    plot.paths.a.setAttribute('d', `M${startX} ${startA}L${x} ${yA}`);
    plot.paths.b.setAttribute('d', `M${startX} ${startB}L${x} ${yB}`);
    plot.marks.a.setAttribute('transform', `translate(${x} ${yA})`);
    plot.marks.b.setAttribute('transform', `translate(${x} ${yB})`);
  }

  function setText(node, value) {
    if (node.childNodes.length !== 1 || node.firstChild.nodeValue !== String(value)) node.textContent = value;
  }

  let lastSample = -1;
  function paintReadings(force = false) {
    const sample = Math.floor(state.time);
    if (!force && sample === lastSample) return;
    lastSample = sample;
    time.value = sample;
    const minutes = Math.floor(sample / 60);
    const seconds = sample % 60;
    const clock = minutes + ':' + String(seconds).padStart(2, '0');
    time.setAttribute('aria-valuetext', Lab.lang === 'zh' ? `${minutes} 分 ${seconds} 秒` : `${minutes} min ${seconds} sec`);
    setText($('time-readout'), clock);
    for (const side of sides) {
      const jar = chambers[side];
      const first = start(side);
      const gain = gains(side, sample);
      const current = first + gain;
      setText(jar.reading, current);
      setText(jar.start, first);
      setText(jar.now, current);
      setText(jar.gain, gain > 0 ? '+' + gain : '0');
      const count = Math.round((current - 400) / 19) + 4;
      if (count !== jar.dotCount) {
        jar.dots.forEach((dot, index) => dot.classList.toggle('shown', index < count));
        jar.dotCount = count;
      }
    }
    drawPlot();
  }

  function paintSetup() {
    const relation = state.a === state.b ? (state.a === 'peas' ? 'both' : 'neither') : (state.a === 'peas' ? 'more' : 'less');
    const reason = state.reason === 'matched' || state.reason === 'offset'
      ? (state.view === 'change' ? 'change' : state.baseline) : state.reason;
    setText($('observation'), Lab.L(words[relation]));
    setText($('cause'), Lab.L(words[reason]));
    for (const side of sides) {
      chambers[side].peas.forEach((pea, index) => pea.classList.toggle('shown', state[side] === 'peas' && index < state.mass / 5));
    }
    buildPlot();
    paintReadings(true);
  }

  function renderCell() {
    $('cell-model').dataset.stage = state.cell;
    for (const button of document.querySelectorAll('.cell-controls button')) {
      button.setAttribute('aria-pressed', String(button.dataset.stage === state.cell));
    }
    const step = cellSteps[state.cell];
    $('cell-label').textContent = Lab.L(step.label);
    $('cell-detail').textContent = Lab.L(step.detail);
  }

  function renderPhoto() {
    $('pea-photo').dataset.part = state.photo;
    for (const button of document.querySelectorAll('.photo-controls button')) {
      button.setAttribute('aria-pressed', String(button.dataset.part === state.photo));
    }
    setText($('photo-note'), Lab.L(photoNotes[state.photo]));
  }

  function renderSample() {
    const mode = document.querySelector('input[name="sample-view"]:checked').value;
    for (const side of sides) setText($('sample-' + side), Lab.L(sampleReadings[mode][side]));
  }

  function speakReadings() {
    const sample = Math.floor(state.time);
    const minutes = Math.floor(sample / 60);
    const seconds = sample % 60;
    const a = gains('a', sample);
    const b = gains('b', sample);
    const text = Lab.L(pair(
      `At ${minutes} minutes ${seconds} seconds, chamber A reads ${start('a') + a} parts per million, up by ${a}. Chamber B reads ${start('b') + b} parts per million, up by ${b}.`,
      `经过 ${minutes} 分 ${seconds} 秒。A 瓶读数为 ${start('a') + a} ppm，增加了 ${a} ppm。B 瓶读数为 ${start('b') + b} ppm，增加了 ${b} ppm。`
    ));
    Lab.speak(text, { lang: Lab.lang });
  }

  let frame = 0;
  let lastFrame = 0;
  let inView = false;
  function schedule() {
    if (state.playing && inView && !document.hidden && !frame) frame = requestAnimationFrame(tick);
  }
  function tick(stamp) {
    frame = 0;
    if (!state.playing || !inView || document.hidden) return;
    if (lastFrame) state.time = Math.min(duration, state.time + Math.min(stamp - lastFrame, 100) * playbackSpeed / 1000);
    lastFrame = stamp;
    paintReadings();
    if (state.time >= duration) play(false);
    else schedule();
  }
  function suspendFrame() {
    cancelAnimationFrame(frame);
    frame = lastFrame = 0;
  }
  function paintPlay() {
    $('run').textContent = Lab.L(state.playing ? words.pause : words.play);
  }
  function play(on) {
    state.playing = on;
    paintPlay();
    if (on) schedule();
    else suspendFrame();
  }
  function seek(seconds) {
    state.time = seconds;
    paintReadings(true);
  }
  function restore(options, seconds, autoplay) {
    play(false);
    Object.assign(state, options, { time: seconds, reason: options.baseline });
    for (const [key, input] of Object.entries(settings)) input.value = state[key];
    paintSetup();
    if (autoplay) play(true);
  }

  Lab.ready(() => {
    // The shared reader collects visible paragraphs. Include hidden details, control labels and all model states.
    const explicitText = [...document.querySelectorAll('main :is(button[data-zh], option, label[data-zh], legend, summary, details p, a, .clock-unit, .trace-legend span[data-zh], .photo-credit span)')];
    explicitText.push(...document.querySelectorAll('.sample-modes label span'));
    const fixed = explicitText.filter(node => !node.closest('[data-read-live]')).map(node => pair(node.textContent.trim(), node.dataset.zh || node.textContent.trim()));
    fixed.push(pair('ppm', 'ppm'), pair('A', 'A'), pair('B', 'B'));
    const rows = texts => texts.flatMap(({en, zh}) => [[en, 'en'], [zh, 'zh']]);
    Lab.readAll(() => rows([
      ...fixed, ...Object.values(words), ...Object.values(cellSteps).flatMap(Object.values),
      ...Object.values(photoNotes)
    ]));
    const quizHost = $('seed-quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const quizQuestion = quizHost.querySelector('.qtext');
    function markQuizLive() {
      quizQuestion.querySelectorAll('[data-noread]').forEach(node => {
        node.setAttribute('data-read-live', '');
        node.removeAttribute('data-noread');
      });
      quizQuestion.toggleAttribute('data-read-live', !!quizQuestion.querySelector('span[data-read-live]'));
    }
    markQuizLive();
    const quizFeedback = quizHost.querySelector('.feedback');
    const quizNext = quizHost.querySelector('.qnext');
    quizQuestion.tabIndex = -1;
    quizFeedback.classList.add('pline');
    quizFeedback.setAttribute('role', 'status');
    quizNext.setAttribute('aria-describedby', 'seed-quiz-explanation');
    quizHost.querySelector('.explain').id = 'seed-quiz-explanation';
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) quizNext.focus();
      if (event.target === quizNext) { markQuizLive(); quizQuestion.focus(); }
    });
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(rows([
        pair('Correct!', '答对了！'), pair('Next question', '下一题'), pair('Play again', '再来一轮'),
        ...quiz.flatMap(q => [q.q, ...q.options, q.explain, pair(
          'Not quite. Answer: ' + q.options[q.answer].en,
          '不对，正确答案：' + q.options[q.answer].zh
        )])
      ]));
    }

    for (const [key, input] of Object.entries(settings)) {
      input.addEventListener('change', () => {
        state[key] = key === 'mass' || key === 'volume' ? Number(input.value) : input.value;
        const hasPeas = sides.some(side => state[side] === 'peas');
        if (key === 'mass' || key === 'volume') state.reason = hasPeas ? key : 'airOnly';
        else if (key === 'view' && state.view === 'change') state.reason = 'change';
        else state.reason = state.baseline;
        paintSetup();
      });
    }

    let drag = null;
    let cancelled = false;
    time.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      cancelled = false;
      drag = { pointerId: event.pointerId, time: state.time, playing: state.playing };
      play(false);
    });
    function cancelDrag() {
      if (!drag) return;
      seek(drag.time);
      play(drag.playing);
      drag = null;
      cancelled = true;
    }
    window.addEventListener('pointerup', event => {
      if (drag?.pointerId === event.pointerId) drag = null;
    });
    window.addEventListener('pointercancel', event => {
      if (drag?.pointerId === event.pointerId) cancelDrag();
    });
    time.addEventListener('lostpointercapture', event => {
      if (drag?.pointerId === event.pointerId) cancelDrag();
    });
    time.addEventListener('keydown', event => {
      if (event.key === 'Escape') cancelDrag();
      else cancelled = false;
    });
    time.addEventListener('blur', cancelDrag);
    window.addEventListener('blur', cancelDrag);
    time.addEventListener('input', () => {
      if (cancelled) {
        time.value = Math.floor(state.time);
        return;
      }
      play(false);
      seek(Number(time.value));
    });

    $('run').addEventListener('click', () => {
      if (state.time >= duration) seek(0);
      play(!state.playing);
    });
    $('replay').addEventListener('click', () => {
      seek(0);
      play(true);
    });
    $('reset').addEventListener('click', () => restore(defaults, 0, false));
    $('show-example').addEventListener('click', () => {
      const view = document.querySelector('input[name="sample-view"]:checked').value;
      restore({ ...defaults, baseline: 'offset', view }, 300, false);
      settings.view.focus({ preventScroll: true });
      settings.view.scrollIntoView({ block: 'center', behavior: motion.matches ? 'instant' : 'smooth' });
    });
    for (const mode of document.querySelectorAll('input[name="sample-view"]')) mode.addEventListener('change', renderSample);
    $('say-readings').addEventListener('click', speakReadings);
    for (const button of document.querySelectorAll('.cell-controls button')) {
      button.addEventListener('click', () => {
        state.cell = button.dataset.stage;
        renderCell();
      });
    }
    for (const button of document.querySelectorAll('.photo-controls button')) {
      button.addEventListener('click', () => {
        state.photo = button.dataset.part;
        renderPhoto();
      });
    }

    const footer = document.querySelector('.lab-footer > p');
    if (footer) {
      footer.dataset.en = words.standard.en;
      footer.dataset.zh = words.standard.zh;
    }
    Lab.onLang(() => {
      markQuizLive();
      document.querySelector('.pea-photo img').alt = Lab.L(words.alt);
      paintPlay();
      paintSetup();
      renderCell();
      renderPhoto();
      renderSample();
    });

    new ResizeObserver(buildPlot).observe(graph);
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) schedule();
      else suspendFrame();
    }).observe(document.querySelector('.experiment'));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) suspendFrame();
      else schedule();
    });
    motion.addEventListener('change', event => { if (event.matches) play(false); });
    play(!motion.matches);
  });
})();
