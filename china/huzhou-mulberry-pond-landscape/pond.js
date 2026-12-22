(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const B = (en, zh) => ({en, zh});
  const svgNS = 'http://www.w3.org/2000/svg';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const defaults = {width: 4, open: true};
  const intervals = 6;
  const minutesPerStep = 10;
  const intervalMs = 1350;
  const dykeTop = 1.03;
  const plot = {width: 12, length: 4, startingWater: 4, runoff: 3, sill: 0.5};
  const state = {
    ...defaults,
    step: 0,
    playing: !motion.matches,
    view: motion.matches ? 'section' : 'overhead',
    autoView: !motion.matches
  };

  const strings = {
    pause: B('Pause', '暂停'),
    play: B('Play', '播放'),
    playFromStart: B('Play from start', '从头播放'),
    completed: B('The storm has ended.', '降雨已结束。'),
    dykeWidth: B('Dyke width', '桑基宽度'),
    pondView: B('View of the pond', '选择鱼塘视角'),
    narrower: B('Narrow the dyke by one meter', '桑基缩窄一米'),
    wider: B('Widen the dyke by one meter', '桑基加宽一米'),
    trace: B('Materials to trace', '选择要追踪的物质'),
    image: B('Pale silkworms on a pile of green mulberry leaves', '浅色的蚕伏在一堆绿色的桑叶上'),
    closed: B('The closed outlet keeps the water in the pond.', '出水口关闭，水留在鱼塘里。'),
    below: B('The outlet is open. Water is still below its lower edge.', '出水口打开了，水面还没到出水口下缘。'),
    atOutlet: B('The water has just reached the outlet. It has yet to drain.', '水面刚到出水口下缘，水还没流出去。'),
    draining: B('In this interval, water above the outlet flowed into the channel.', '这十分钟内，高于出水口的水流入了排水沟。'),
    leaves: B('People pick leaves from the dyke and carry them to the silkworms. The silkworms eat the leaves.', '农民采下桑基上的桑叶，带回蚕室喂蚕。'),
    litter: B('Silkworm litter includes droppings and bits of leaves. In Huzhou, farmers traditionally used it in fish ponds.', '蚕沙包括蚕的粪便和碎桑叶。湖州的传统做法是用蚕沙养鱼。'),
    unlinked: B('With this link off, no silkworm litter goes into the pond in this diagram.', '关闭这条路线后，图中的蚕沙不再送入鱼塘。'),
    mud: B('Farmers can scoop up pond mud and spread it on the dyke. The mud adds nutrients to the soil.', '农民可以挖出塘泥，铺在桑基上。塘泥能给土壤补充养分。')
  };
  const evidence = {
    photo: {
      copy: B('Look just left of the white houses. Narrow dykes separate the dark ponds.',
        '看白房子左边。一道道窄塘基把深色的鱼塘隔开。'),
      limit: B('The photograph shows the shape of each plot. Water depth and flow direction need field measurements.',
        '航拍照片能显示地块的形状。水深和水流方向要到现场测量。'),
      link: B('See Jianyi Dai’s aerial photo in the FAO album ↗', '看粮农组织相册中 Jianyi Dai 拍摄的航拍照片 ↗'),
      url: 'https://www.flickr.com/photos/giahs/50191408883/in/album-72157715371704448'
    },
    diagram: {
      copy: B('On page 7, follow the arrow from “Mulberry leaves” to “silkworm.” Find the layer labeled “sedimented nutrients” beside the dyke.',
        '看第 7 页。沿着箭头从桑叶（Mulberry leaves）找到蚕（silkworm）。在塘基旁找一找标着沉积养分（sedimented nutrients）的那一层。'),
      limit: B('The arrows show the routes. The diagram gives no amount for the litter or mud.',
        '箭头表示运输路线。图中没有标出蚕沙和塘泥的用量。'),
      link: B('See Qingwen Min’s diagram on page 7 ↗', '看闵庆文报告第 7 页的示意图 ↗'),
      url: 'https://www.fao.org/fileadmin/templates/giahs/Presentations/Presentation_3.pdf#page=7'
    }
  };
  const quiz = [
    {q:B('Where are the mulberry trees planted?', '桑树种在哪里？'),
      options:[B('On the raised bank', '高起的塘基上'), B('At the bottom of the fish pond', '鱼塘底部'), B('In the drainage channel', '排水沟里')], answer:0,
      explain:B('The raised earth beside the pond provides a planting strip for mulberries.', '鱼塘边堆起的土形成了种桑的地带。')},
    {q:B('What is the job of the drainage channel?', '排水沟有什么作用？'),
      options:[B('To hold silkworm trays', '放蚕盘'), B('To carry excess water away', '排走多余的水'), B('To build up the dyke', '抬高桑基')], answer:1,
      explain:B('Water can enter the channel when it rises above the lower edge of the open outlet.', '水面超过打开的出水口下缘时，水就能流入排水沟。')},
    {q:B('What moves from the dyke to the silkworm room?', '什么东西从桑基运到蚕室？'),
      options:[B('Pond mud', '塘泥'), B('Fish', '鱼'), B('Mulberry leaves', '桑叶')], answer:2,
      explain:B('Farmers pick mulberry leaves for the silkworms to eat.', '农民采下桑叶，用来喂蚕。')},
    {q:B('Which material can farmers carry from the pond back to the dyke?', '农民能把什么从鱼塘运回桑基？'),
      options:[B('Silk thread', '丝线'), B('Mud from the bottom', '塘底的泥'), B('Mulberry leaves', '桑叶')], answer:1,
      explain:B('Pond mud contains nutrients that can help fertilize the dyke soil.', '塘泥含有养分，可以用来给桑基施肥。')},
    {q:B('The outlet is closed. Why does the water get deeper when you widen the dyke?', '出水口关闭时，桑基加宽，塘水为什么变深？'),
      options:[B('The wider dyke makes more rain fall', '桑基变宽，降雨增多'), B('The pond stretches farther under the dyke', '鱼塘向桑基下方延伸'), B('The same volume of water fills a narrower pond', '同样多的水积在更窄的鱼塘里')], answer:2,
      explain:B('The total width stays fixed. Moving the dyke edge leaves less space for the pond.', '模型的总宽度固定。桑基变宽，鱼塘就变窄。')},
    {q:B('What can you check in Digang’s aerial photo?', '荻港村的航拍照片能帮你确认什么？'),
      options:[B('The exact depth of each pond', '每口鱼塘的准确水深'), B('Where raised strips lie between ponds', '鱼塘之间的高地在哪里'), B('How much litter each pond receives', '每口鱼塘收到多少蚕沙')], answer:1,
      explain:B('The raised strips are visible from above. The depth of the water needs another kind of evidence.', '从空中能看到鱼塘之间的塘基。要知道水深，还需要其他证据。')},
    {q:B('Why did farmers turn low ground into ponds in this part of Huzhou?', '湖州这一带的农民为什么把洼地挖成鱼塘？'),
      options:[B('Rain already gathered in the low ground', '低洼处原本就容易积水'), B('Dry hillsides supplied deep water', '干燥的山坡能提供深水'), B('Mulberry roots grow better underwater', '桑树根在水下长得更好')], answer:0,
      explain:B('Deepening wet hollows made ponds for fish. Farmers used the excavated earth to raise the banks.', '挖深积水的洼地可以养鱼。挖出来的土用来垫高塘基。')}
  ];

  function storm(width, open) {
    const area = (plot.width - width) * plot.length;
    const sillVolume = area * plot.sill;
    let stored = plot.startingWater, drained = 0;
    const results = [{stored, drained, depth: stored / area, outflow: 0}];
    for (let step = 1; step <= intervals; step++) {
      stored += plot.runoff;
      const outflow = open ? Math.min(plot.runoff, Math.max(0, stored - sillVolume)) : 0;
      stored -= outflow;
      drained += outflow;
      results.push({stored, drained, depth: stored / area, outflow});
    }
    return results;
  }

  let series = storm(state.width, state.open);
  let camera = state.view === 'section' ? 1 : 0;
  let cameraFrame = 0;
  let timer = 0;
  let visible = false;
  let selectedFlow = 'leaves';
  let linked = true;
  let selectedEvidence = 'photo';
  const scene = $('pond-scene');
  const handle = $('dyke-handle');
  const terrain = Object.fromEntries([...$('pond-terrain').querySelectorAll('path[id]')].map(el => [el.id, el]));
  let drag = null;

  function svg(tag, attributes, parent) {
    const node = document.createElementNS(svgNS, tag);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    parent.append(node);
    return node;
  }

  const plants = [0, 1, 2, 3].map(() => svg('use', {href: '#pond-tree'}, $('pond-plantings')));
  const reeds = [0, 1, 2].map(() => svg('use', {href: '#pond-reed'}, $('pond-plantings')));
  const rain = Array.from({length: 19}, (_, index) => {
    const node = svg('path', {}, $('pond-rain-streaks'));
    node.style.animationDelay = `-${(index * .31) % .96}s`;
    return node;
  });
  const pins = [1, 2, 3].map(number => {
    const group = svg('g', {}, $('pond-pins'));
    svg('path', {d: 'M0 22V41'}, group);
    svg('circle', {r: 22}, group);
    svg('text', {x: 0, y: -1}, group).textContent = number;
    return group;
  });

  // The same ground coordinates project into either an overhead view or a section.
  function project([x, z, h]) {
    const aerial = 1 - camera;
    return [
      46 + x * (43 + camera * 6.3) + z * 28 * aerial,
      273 + (22 - x * 3 - z * 37) * aerial - h * (42 + camera * 57)
    ];
  }
  function drawPath(id, points, closed = true) {
    const d = points.map((point, i) => {
      const [x, y] = project(point);
      return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(' ');
    terrain[id].setAttribute('d', closed ? d + ' Z' : d);
  }
  function placePlant(element, point, size, opacity = 1) {
    const [x, y] = project(point);
    element.setAttribute('x', x - size / 2);
    element.setAttribute('y', y - size * .9);
    element.setAttribute('width', size);
    element.setAttribute('height', size);
    element.setAttribute('opacity', opacity);
  }
  function drawTerrain() {
    const w = state.width;
    const {depth, outflow} = series[state.step];
    const right = plot.width;
    const channel = 13.1;
    const edge = 14.65;
    const top = dykeTop;
    const rear = plot.length + .35;
    const floor = [[w, 0, 0], [right, 0, 0], [right, plot.length, 0], [w, plot.length, 0]];
    const frontSoil = [[0, 0, 1.15], [w, 0, top], [w, 0, 0], [right, 0, 0],
      [right, 0, .77], [channel, 0, .77], [channel, 0, .22], [edge, 0, .22], [edge, 0, -.27], [0, 0, -.27]];
    drawPath('land-shadow', [[.15, -.18, -.33], [edge + .28, -.18, -.33],
      [edge + .28, rear, -.33], [.15, rear, -.33]]);
    drawPath('land-base', [[0, 0, -.27], [edge, 0, -.27], [edge, rear, -.27], [0, rear, -.27]]);
    drawPath('pond-floor', floor);
    drawPath('pond-back', [[w, plot.length, 0], [right, plot.length, 0],
      [right, plot.length, .9], [w, plot.length, top]]);
    terrain['pond-back'].setAttribute('opacity', 1 - camera);
    drawPath('pond-left', [[w, 0, 0], [w, plot.length, 0], [w, plot.length, top], [w, 0, top]]);
    drawPath('pond-right', [[right, 0, 0], [right, plot.length, 0],
      [right, plot.length, .9], [right, 0, .77]]);
    drawPath('section-soil', frontSoil);
    drawPath('section-grain', frontSoil);
    drawPath('dyke-surface', [[0, 0, 1.15], [w, 0, top], [w, rear, top], [0, rear, 1.15]]);
    drawPath('back-grass', [[w, plot.length, top], [right, plot.length, .9], [right, rear, .9], [w, rear, top]]);
    drawPath('right-grass', [[right, 0, .77], [channel, 0, .77], [channel, rear, .9], [right, rear, .9]]);
    drawPath('dyke-rows', [[w * .26, .2, 1.13], [w * .26, 4.16, 1.13], [w * .45, 4.16, 1.11], [w * .45, .2, 1.11]], false);
    const channelSurface = [[channel, 0, .22], [edge, 0, .22], [edge, rear, .22], [channel, rear, .22]];
    drawPath('channel-water', channelSurface);
    drawPath('channel-glints', channelSurface);
    const surface = floor.map(([x, z]) => [x, z, depth]);
    drawPath('water-surface', surface);
    drawPath('water-glints', surface);
    drawPath('water-wall', [floor[0], floor[1], surface[1], surface[0]]);
    drawPath('water-line', [surface[0], surface[1]], false);
    drawPath('outlet-level', [[right - 1.25, 0, plot.sill], [right, 0, plot.sill]], false);
    terrain['outlet-level'].setAttribute('opacity', camera);
    const outlet = [[right - .04, .13, plot.sill], [channel + .16, .13, .24]];
    drawPath('outlet-bed', outlet, false);
    drawPath('outlet-water', outlet, false);
    terrain['outlet-water'].style.display = outflow ? '' : 'none';
    drawPath('outlet-gate', [[right + .11, .13, state.open ? .84 : .47], [right + .11, .13, 1.03]], false);
    drawPath('rain-route', [[w * .5, 1.65, 1.18], [w - .1, 1.65, 1.08],
      [w + .45, 1.55, depth + .17], [w + 1.05, 1.5, depth + .05]], false);
    drawPath('outlet-route', [[right - .4, .13, .62], [right + .27, .13, .54], [channel + .5, .13, .3]], false);
    terrain['outlet-route'].style.display = outflow ? '' : 'none';
    terrain['rain-route'].style.display = state.step ? '' : 'none';

    const plantingPositions = [[.65, 3.56, 66], [.27, 2.61, 71], [.64, 1.48, 76], [.29, .49, 80]];
    plantingPositions.forEach(([x, z, size], i) => {
      placePlant(plants[i], [w * x, z, 1.1], size, i < 2 ? 1 - camera : 1);
    });
    reeds.forEach((reed, i) => {
      placePlant(reed, [channel - .22, 3.6 - i * 1.2, .79], 27 + i * 2, i < 2 ? 1 - camera : 1);
    });
    rain.forEach((node, i) => {
      const [x, y] = project([.4 + i * .72, .65 + (i * 1.17) % 3.7, 1.8 + (i % 4) * .28]);
      node.setAttribute('d', `M${x.toFixed(1)} ${y.toFixed(1)}l-5 13`);
    });
    const anchors = [[w * .12, .35, 1.16], [w + .62 * (right - w), 2, depth], [edge - .18, .26, .24]];
    pins.forEach((pin, i) => {
      const [x, y] = project(anchors[i]);
      pin.setAttribute('transform', `translate(${x.toFixed(1)} ${(y - 41).toFixed(1)})`);
    });
    const edgePosition = project([w, 0, top]);
    handle.style.left = `${edgePosition[0] / 8.2}%`;
    handle.style.top = `${edgePosition[1] / 3.5}%`;
  }

  function updateMotion() {
    const running = state.playing && visible && !drag && !document.hidden && !motion.matches;
    scene.classList.toggle('running', running);
    $('pond-rain-streaks').style.display = running ? '' : 'none';
  }
  function setView(view, automatic = false) {
    cancelDrag();
    state.view = view;
    if (!automatic) state.autoView = false;
    $('overhead').setAttribute('aria-pressed', String(view === 'overhead'));
    $('section-view').setAttribute('aria-pressed', String(view === 'section'));
    cancelAnimationFrame(cameraFrame);
    cameraFrame = 0;
    const target = view === 'section' ? 1 : 0;
    if (motion.matches || camera === target) {
      camera = target;
      drawTerrain();
      return;
    }
    const start = camera;
    const started = performance.now();
    function tilt(now) {
      const t = Math.min(1, (now - started) / 620);
      camera = start + (target - start) * (1 - (1 - t) ** 3);
      drawTerrain();
      cameraFrame = t < 1 ? requestAnimationFrame(tilt) : 0;
    }
    cameraFrame = requestAnimationFrame(tilt);
  }

  const timeButtons = Array.from({length: intervals + 1}, (_, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = index * minutesPerStep;
    button.onclick = () => {
      state.step = index;
      stop();
      if (index && state.autoView) setView('section', true);
    };
    $('pond-time').append(button);
    return button;
  });
  function label(id, pair) {
    const node = $(id);
    const next = Lab.L(pair);
    if (node.dataset.currentCopy === next) return;
    node.textContent = next;
    node.dataset.currentCopy = next;
  }
  const minuteLabel = () => Lab.lang === 'zh'
    ? `第 ${state.step * minutesPerStep} 分钟`
    : `Minute ${state.step * minutesPerStep}`;
  function units(value, kind) {
    return Lab.lang === 'zh' ? value + (kind === 'm' ? ' 米' : ' 立方米') : value + ' ' + kind;
  }
  function updateChart() {
    const x = index => index * 100;
    const y = value => 104 - value * 98 / 24;
    const line = field => series.slice(0, state.step + 1).map((row, i) => {
      return i ? `H${x(i)} V${y(row[field])}` : `M0 ${y(row[field])}`;
    }).join(' ');
    // At minute zero, draw a short line cap so both starting values remain visible.
    const ending = state.step ? '' : ' h1';
    $('stored-line').setAttribute('d', line('stored') + ending);
    $('drained-line').setAttribute('d', line('drained') + ending);
    $('stored-area').setAttribute('d', line('stored') + ` L${x(state.step)} 104 H0 Z`);
    $('chart-guide').setAttribute('d', `M${x(state.step)} 6 V104`);
    const sample = series[state.step];
    $('stored-dot').setAttribute('d', `M${x(state.step)} ${y(sample.stored)}h.01`);
    $('drained-dot').setAttribute('d', `M${x(state.step)} ${y(sample.drained)}h.01`);
  }
  function update() {
    const current = series[state.step];
    $('dyke-less').setAttribute('aria-disabled', String(state.width === 3));
    $('dyke-more').setAttribute('aria-disabled', String(state.width === 6));
    $('outlet-open').setAttribute('aria-pressed', String(state.open));
    $('outlet-shut').setAttribute('aria-pressed', String(!state.open));
    $('dyke-width').textContent = units(state.width, 'm');
    handle.setAttribute('aria-valuenow', state.width);
    handle.setAttribute('aria-valuetext', units(state.width, 'm'));
    $('pond-minute').textContent = minuteLabel();
    $('pond-depth').textContent = units(current.depth.toFixed(2), 'm');
    $('pond-stored').textContent = units(current.stored, 'm³');
    $('pond-drained').textContent = units(current.drained, 'm³');
    $('chart-stored').textContent = $('pond-stored').textContent;
    $('chart-drained').textContent = $('pond-drained').textContent;
    label('pond-play', state.playing ? strings.pause : state.step === intervals ? strings.playFromStart : strings.play);
    label('pond-reason', !state.open ? strings.closed : current.outflow ? strings.draining
      : current.depth === plot.sill ? strings.atOutlet : strings.below);
    label('pond-status', state.step === intervals ? strings.completed : {en: '', zh: ''});
    timeButtons.forEach((button, i) => {
      if (i === state.step) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    updateChart();
    updateMotion();
    drawTerrain();
  }
  function schedule() {
    clearTimeout(timer);
    updateMotion();
    if (!state.playing || !visible || drag || document.hidden) return;
    timer = setTimeout(() => {
      state.step++;
      if (state.autoView && state.step === 3) setView('section', true);
      if (state.step === intervals) {
        stop();
      } else {
        update();
        schedule();
      }
    }, intervalMs);
  }
  function stop() {
    state.playing = false;
    clearTimeout(timer);
    update();
  }
  function restore(play) {
    cancelDrag();
    Object.assign(state, defaults, {step: 0, playing: play, autoView: !motion.matches});
    series = storm(state.width, state.open);
    cancelAnimationFrame(cameraFrame);
    camera = motion.matches ? 1 : 0;
    setView(motion.matches ? 'section' : 'overhead', true);
    update();
    schedule();
  }
  function edit(change) {
    cancelDrag();
    Object.assign(state, change);
    series = storm(state.width, state.open);
    setView('section');
    stop();
  }

  function resizeDyke(width) {
    if (width >= 3 && width <= 6 && width !== state.width) edit({width});
  }
  function cancelDrag() {
    if (!drag) return;
    const {id} = drag;
    drag = null;
    terrain['dyke-guide'].style.display = 'none';
    handle.classList.remove('dragging');
    if (handle.hasPointerCapture(id)) handle.releasePointerCapture(id);
    schedule();
  }
  handle.addEventListener('pointerdown', event => {
    if (drag || event.button !== 0) return;
    handle.focus({preventScroll: true});
    if (cameraFrame) {
      cancelAnimationFrame(cameraFrame);
      cameraFrame = 0;
      camera = state.view === 'section' ? 1 : 0;
      drawTerrain();
    }
    const pixelsPerMeter = scene.getBoundingClientRect().width * (43 + camera * 6.3) / 820;
    drag = {id: event.pointerId, x: event.clientX, width: state.width, pixelsPerMeter};
    handle.setPointerCapture(drag.id);
    handle.classList.add('dragging');
    schedule();
  });
  function previewWidth(event) {
    return Math.max(3, Math.min(6, state.width + Math.round((event.clientX - drag.x) / drag.pixelsPerMeter)));
  }
  handle.addEventListener('pointermove', event => {
    if (event.pointerId !== drag?.id) return;
    drag.width = previewWidth(event);
    drawPath('dyke-guide', [[drag.width, 0, dykeTop], [drag.width, 0, -.27]], false);
    terrain['dyke-guide'].style.display = drag.width === state.width ? 'none' : '';
  });
  handle.addEventListener('pointerup', event => {
    if (event.pointerId !== drag?.id) return;
    const width = previewWidth(event);
    cancelDrag();
    resizeDyke(width);
  });
  for (const type of ['pointercancel', 'lostpointercapture']) {
    handle.addEventListener(type, event => {
      if (event.pointerId === drag?.id) cancelDrag();
    });
  }
  handle.addEventListener('keydown', event => {
    const widths = {ArrowLeft: state.width - 1, ArrowDown: state.width - 1,
      ArrowRight: state.width + 1, ArrowUp: state.width + 1, Home: 3, End: 6};
    if (event.key === 'Escape' && drag) cancelDrag();
    if (!Object.hasOwn(widths, event.key)) return;
    event.preventDefault();
    resizeDyke(widths[event.key]);
  });

  function renderFlow() {
    const card = $('pond-cycle');
    card.dataset.flow = selectedFlow;
    card.dataset.linked = linked;
    $('litter-link').setAttribute('aria-pressed', String(linked));
    $('litter-arrow').textContent = linked ? '2 → 3' : '2 × 3';
    for (const button of $('cycle-choices').querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.dataset.flow === selectedFlow));
    }
    label('flow-copy', selectedFlow === 'litter' && !linked ? strings.unlinked : strings[selectedFlow]);
  }
  function animateFlow() {
    const highlight = $('cycle-highlight');
    highlight.getAnimations?.().forEach(animation => animation.cancel());
    if (motion.matches || (selectedFlow === 'litter' && !linked)) {
      highlight.removeAttribute('d');
      return;
    }
    const path = $('pond-cycle').querySelector('.cycle-' + selectedFlow);
    highlight.setAttribute('d', path.getAttribute('d'));
    highlight.animate?.([
      {strokeDashoffset: '14', opacity: 0},
      {opacity: 1, offset: .15},
      {opacity: 1, offset: .85},
      {strokeDashoffset: '-100', opacity: 0}
    ], {duration: 1250, easing: 'ease-in-out'});
  }
  function renderEvidence() {
    const item = evidence[selectedEvidence];
    $('field-photo').setAttribute('aria-pressed', String(selectedEvidence === 'photo'));
    $('field-diagram').setAttribute('aria-pressed', String(selectedEvidence === 'diagram'));
    $('field-source').href = item.url;
    label('field-copy', item.copy);
    label('field-limit', item.limit);
    label('field-source', item.link);
  }
  function localize() {
    handle.setAttribute('aria-label', Lab.L(strings.dykeWidth));
    $('pond-view').setAttribute('aria-label', Lab.L(strings.pondView));
    $('dyke-less').setAttribute('aria-label', Lab.L(strings.narrower));
    $('dyke-more').setAttribute('aria-label', Lab.L(strings.wider));
    $('cycle-choices').setAttribute('aria-label', Lab.L(strings.trace));
    $('silkworm-photo').alt = Lab.L(strings.image);
    $('fao-record').href = Lab.lang === 'zh'
      ? 'https://www.fao.org/giahs/around-the-world/detail/china-zhejiang-system/zh'
      : 'https://www.fao.org/giahs/giahs-around-the-world/china-zhejiang-huzhou-system/en';
    timeButtons.forEach((button, i) => {
      const minute = i * minutesPerStep;
      button.setAttribute('aria-label', Lab.lang === 'zh' ? `第 ${minute} 分钟` : `Minute ${minute}`);
    });
    update();
    renderFlow();
    renderEvidence();
  }
  function speakValues() {
    // The collector activates read buttons. Live values use the browser voice at runtime.
    if (Lab.collectAll) return;
    const pairs = ['pond-depth', 'pond-stored', 'pond-drained'].map(id => {
      const value = $(id);
      const heading = value.previousElementSibling;
      return heading.textContent + ' ' + value.textContent;
    });
    Lab.speak([minuteLabel(), ...pairs].join(Lab.lang === 'zh' ? '。' : '. '));
  }

  $('overhead').onclick = () => setView('overhead');
  $('section-view').onclick = () => setView('section');
  $('dyke-less').onclick = () => resizeDyke(state.width - 1);
  $('dyke-more').onclick = () => resizeDyke(state.width + 1);
  $('outlet-open').onclick = () => { if (!state.open) edit({open: true}); };
  $('outlet-shut').onclick = () => { if (state.open) edit({open: false}); };
  $('pond-play').onclick = () => {
    if (state.playing) stop();
    else {
      if (state.step === intervals) state.step = 0;
      state.playing = true;
      update();
      schedule();
    }
  };
  $('pond-replay').onclick = () => restore(true);
  $('pond-reset').onclick = () => restore(false);
  $('read-pond-values').onclick = speakValues;
  for (const button of $('cycle-choices').querySelectorAll('button')) {
    button.onclick = () => {
      selectedFlow = button.dataset.flow;
      renderFlow();
      animateFlow();
    };
  }
  $('litter-link').onclick = () => {
    linked = !linked;
    selectedFlow = 'litter';
    renderFlow();
    animateFlow();
  };
  $('field-photo').onclick = () => { selectedEvidence = 'photo'; renderEvidence(); };
  $('field-diagram').onclick = () => { selectedEvidence = 'diagram'; renderEvidence(); };

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    }, {threshold: .1}).observe(scene.closest('.pond-exhibit'));
    const materialObserver = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      animateFlow();
      materialObserver.disconnect();
    }, {threshold: .25});
    materialObserver.observe($('pond-cycle'));
  } else {
    visible = true;
    schedule();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelDrag();
    schedule();
  });
  motion.addEventListener('change', event => {
    if (event.matches) {
      stop();
      setView(state.view);
      animateFlow();
    }
  });

  const readRows = pairs => pairs.flatMap(pair => ['en', 'zh'].flatMap(lang =>
    Lab.paragraphClips(pair[lang], lang).map(clip => [clip.trim(), lang])));
  const dynamicText = [...Object.values(strings), ...Object.values(evidence).flatMap(item => [item.copy, item.limit, item.link])];
  Lab.readAll(() => {
    // Include collapsed notes, control labels and both versions of the field heading.
    const extras = [...document.querySelectorAll(':is(main,.pond-heading) [data-zh]')]
      .filter(el => el.dataset.en && !el.closest('[data-read-live]'))
      .map(el => B(el.dataset.en, el.dataset.zh));
    const heading = document.createElement('template');
    heading.innerHTML = $('evidence-title').dataset.zhHtml;
    heading.content.querySelectorAll('rt').forEach(el => el.remove());
    const ticks = [...document.querySelectorAll('.pond-axis span')].map(el => B(el.textContent, el.textContent));
    return readRows([...dynamicText, ...extras, ...ticks, B('Fish ponds in Digang Village', heading.content.textContent)]);
  });
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    const {right, wrong, nextQ, again} = Lab.UI;
    // The shared quiz marks its progress and final score as live counters.
    Lab.registerPool(readRows([right, nextQ, again, ...quiz.flatMap(item => {
      const answer = item.options[item.answer];
      return [item.q, ...item.options, item.explain, B(wrong.en + answer.en, wrong.zh + answer.zh)];
    })]));
  }
  Lab.ready(() => {
    setView(state.view, true);
    const card = $('pond-quiz');
    Lab.quiz(card, quiz, {count: quiz.length});
    // Disabled answer buttons otherwise drop keyboard focus after a selection.
    const question = card.querySelector('.qtext');
    function markQuizLive() {
      question.querySelectorAll('[data-noread]').forEach(node => {
        node.setAttribute('data-read-live', '');
        node.removeAttribute('data-noread');
      });
      question.toggleAttribute('data-read-live', !!question.querySelector('span[data-read-live]'));
    }
    markQuizLive();
    const explanation = card.querySelector('.explain');
    question.tabIndex = -1;
    explanation.tabIndex = -1;
    const feedback = card.querySelector('.feedback');
    feedback.id = 'pond-quiz-feedback';
    explanation.setAttribute('aria-describedby', feedback.id);
    card.addEventListener('click', event => {
      if (event.target.closest('.opt')) explanation.focus({preventScroll: true});
      if (event.target.closest('.qnext')) { markQuizLive(); question.focus(); }
    });
    // The shared footer prints the catalog’s Chinese-only unit even in English.
    // This lesson already supplies both translations just above the footer.
    const duplicateStandard = document.querySelector('.lab-footer > p');
    if (duplicateStandard) duplicateStandard.hidden = true;
    Lab.onLang(() => { localize(); markQuizLive(); });
  });
})();
