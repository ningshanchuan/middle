(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const pair = (en, zh) => ({ en, zh });
  const both = text => pair(text, text);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const lesson = document.querySelector('main');
  const staticSpeech = [...lesson.querySelectorAll('[data-zh], [data-zh-html]')].map(node => {
    if (!node.dataset.zhHtml) return pair((node.dataset.en ?? node.textContent).trim(), node.dataset.zh);
    const plain = html => {
      const fragment = document.createElement('div');
      fragment.innerHTML = html;
      return fragment.textContent.trim();
    };
    return pair(plain(node.dataset.enHtml ?? node.innerHTML), plain(node.dataset.zhHtml));
  });
  let pendingTopic, pendingTitle;
  Lab.ready(() => {
    // A catalog entry marked “soon” is omitted from Lab.topic until publication.
    pendingTopic = !Lab.topic && Lab.subject?.all?.find(topic => topic.id === document.body.dataset.topic);
    const crumb = pendingTopic && document.querySelector('.lab-nav .crumb');
    if (!crumb) return;
    pendingTitle = document.createElement('span');
    pendingTitle.className = 't';
    crumb.append(pendingTitle);
  });
  function speakText(id, text) {
    const node = $(id);
    const value = Lab.L(text);
    if (node.dataset.readValue === value) return;
    node.dataset.readValue = value;
    node.textContent = value;
  }

  function onceInView(element, start) {
    if (!window.IntersectionObserver) {
      start();
      return;
    }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        start();
      }
    }, { threshold: 0.35 });
    observer.observe(element);
  }

  function dragAcross(stage, range) {
    let pointer = null;
    const update = event => {
      const bounds = stage.getBoundingClientRect();
      const position = Math.round((event.clientX - bounds.left) * 100 / bounds.width);
      range.value = Math.max(0, Math.min(100, position));
      range.dispatchEvent(new Event('input', { bubbles: true }));
    };
    stage.addEventListener('pointerdown', event => {
      if (event.isPrimary === false || event.button !== 0) return;
      pointer = event.pointerId;
      stage.setPointerCapture?.(pointer);
      update(event);
    });
    stage.addEventListener('pointermove', event => {
      if (event.pointerId === pointer) update(event);
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      stage.addEventListener(type, event => {
        if (event.pointerId === pointer) pointer = null;
      });
    }
  }

  const scanRange = $('scanRange');
  const scanView = $('scanView');
  let scanFrame = 0;
  let scanTouched = false;
  const speechUnavailable = pair('Read-aloud audio is unavailable in this browser.', '此浏览器暂时无法播放朗读。');
  function scanSpeechError(show) {
    $('scanSpeechStatus').hidden = !show;
    speakText('scanSpeechStatus', show ? speechUnavailable : both(''));
  }
  function percentControl(range, output, view, property) {
    const formatted = `${range.value}%`;
    if (output.value !== formatted) output.value = formatted;
    view.style.setProperty(property, formatted);
    range.setAttribute('aria-valuetext', formatted);
  }
  function renderScan() {
    percentControl(scanRange, $('scanValue'), scanView, '--scan');
  }
  function scan() {
    cancelAnimationFrame(scanFrame);
    if (motion.matches) {
      scanRange.value = Number(scanRange.value) > 50 ? 18 : 82;
      renderScan();
      return;
    }
    const start = performance.now();
    const advance = now => {
      const t = Math.min(1, (now - start) / 2900);
      scanRange.value = Math.round(12 + 75 * (1 - Math.cos(Math.PI * t)) / 2);
      renderScan();
      if (t < 1) scanFrame = requestAnimationFrame(advance);
    };
    scanFrame = requestAnimationFrame(advance);
  }
  scanRange.addEventListener('input', () => {
    scanTouched = true;
    cancelAnimationFrame(scanFrame);
    renderScan();
  });
  $('replayScan').addEventListener('click', () => { scanTouched = true; scan(); });
  $('readScan').hidden = !window.speechSynthesis;
  $('readScan').addEventListener('click', () => {
    scanSpeechError(false);
    const caption = $('scanCaption');
    const lang = Lab.lang;
    Lab.speak(Lab.L(pair(caption.dataset.en, caption.dataset.zh)), {
      onend: ok => { if (!ok && lang === Lab.lang && !Lab.speaking()) scanSpeechError(true); }
    });
  });
  renderScan();
  dragAcross(scanView, scanRange);
  onceInView(scanView, () => { if (!scanTouched && !motion.matches) scan(); });

  const growthRange = $('growthRange');
  const growthCanvas = $('growthCanvas');
  const growthContext = growthCanvas.getContext('2d');
  const growthLabels = [
    pair('A living mat covers the seafloor. Add a layer to watch sediment settle.', '活的微生物席覆盖着海底。试着加一层，观察泥沙怎样落下。'),
    pair('Grains settle into the mat. A fresh mat spreads across the top.', '颗粒落到微生物席上。新的微生物席又在表面长开。'),
    pair('As new layers form, the earlier layers stay below the living surface.', '新的薄层形成后，较早的薄层留在活的微生物席下方。'),
    pair('Eight model layers are in place. Slide back to see how the stack began.', '模型里已有八层。把滑块往回拖，看看它们是怎样堆起来的。')
  ];
  const bedColors = ['#a78356', '#775c41', '#b99b65', '#896c48'];
  const layerCount = (count, total) => both(`${count} / ${total}`);
  let drawnLayers = 0;
  let growthFrame = 0;
  let growthTouched = false;

  function ridge(x, layer, base) {
    return base - 6 * layer
      - (10 + layer * 7) * Math.exp(-(((x - 284) / (139 + layer * 3)) ** 2))
      - (5 + layer * 3.3) * Math.exp(-(((x - 452) / 75) ** 2))
      + 1.8 * Math.sin(x * .045 + layer * .29) + 1.5 * Math.sin(x * .105);
  }
  function band(ctx, layer, depth, width, base, fill, stroke) {
    ctx.beginPath();
    ctx.moveTo(0, ridge(0, layer, base));
    for (let x = 8; x <= width; x += 8) ctx.lineTo(x, ridge(x, layer, base));
    for (let x = width; x >= 0; x -= 8) ctx.lineTo(x, ridge(x, depth, base));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.25;
    ctx.stroke();
  }
  function backdrop(ctx, width, height, top, bottom) {
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, top);
    gradient.addColorStop(1, bottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  }
  function drawGrowth(amount) {
    if (!growthContext) return;
    const ctx = growthContext;
    const { width, height } = growthCanvas;
    const base = 250;
    backdrop(ctx, width, height, '#367773', '#132b2a');
    ctx.strokeStyle = '#d5f3d547';
    ctx.lineWidth = 2;
    for (let row = 0; row < 4; row++) {
      ctx.beginPath();
      const y = 25 + row * 8;
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(195, y - 30, 419, y + 24, width, y - 14);
      ctx.stroke();
    }
    band(ctx, 0, -10, width, base, '#493f31', '#9d794c');
    const whole = Math.floor(amount);
    const part = amount - whole;
    for (let i = 1; i <= whole; i++) {
      band(ctx, i, i - 1, width, base, bedColors[(i - 1) % bedColors.length], '#f3cc8b75');
    }
    const built = whole + Math.max(0, (part - .35) / .65);
    if (part > .35) band(ctx, built, whole, width, base, bedColors[whole % bedColors.length], '#f3cc8b75');
    if (part > .01) {
      for (let i = 0; i < 34; i++) {
        const x = 18 + (47 * i) % 640;
        const drop = Math.min(1, part * (1.4 + i % 7 * .19));
        ctx.fillStyle = i % 3 ? '#f5d58f' : '#d7ad70';
        ctx.globalAlpha = Math.sin(drop * Math.PI) * .88;
        ctx.beginPath();
        ctx.arc(x, 42 + drop * (ridge(x, whole, base) - 47), 1.1 + i % 4 * .43, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    band(ctx, built + .3, built, width, base, '#86cba0', '#c2f1bc');
  }
  function renderGrowthLabels() {
    const count = +growthRange.value;
    $('growthValue').value = Lab.L(layerCount(count, 8));
    growthRange.setAttribute('aria-valuetext', Lab.L(pair(`${count} of 8 cycles`, `${count}轮，共8轮`)));
    speakText('growthStatus', growthLabels[count === 0 ? 0 : count === 1 ? 1 : count === 8 ? 3 : 2]);
    $('addLayer').disabled = count === 8;
  }
  function setGrowth(count, duration) {
    growthRange.value = count;
    renderGrowthLabels();
    cancelAnimationFrame(growthFrame);
    const from = drawnLayers;
    if (motion.matches || !duration) {
      drawnLayers = count;
      drawGrowth(drawnLayers);
      return;
    }
    const start = performance.now();
    const advance = now => {
      const progress = Math.min(1, (now - start) / duration);
      drawnLayers = from + (count - from) * progress;
      drawGrowth(drawnLayers);
      if (progress < 1) growthFrame = requestAnimationFrame(advance);
    };
    growthFrame = requestAnimationFrame(advance);
  }

  setGrowth(motion.matches ? 3 : 0, 0);
  growthRange.addEventListener('input', () => { growthTouched = true; setGrowth(+growthRange.value, 0); });
  $('addLayer').addEventListener('click', () => { growthTouched = true; setGrowth(+growthRange.value + 1, 780); });
  onceInView(growthCanvas, () => { if (!growthTouched && !motion.matches) setGrowth(3, 2400); });
  motion.addEventListener('change', () => {
    if (motion.matches) {
      cancelAnimationFrame(scanFrame);
      setGrowth(+growthRange.value, 0);
    }
  });

  const comparison = {
    photos: pair('Drag the seam to reveal mounds off Carbla Point, near Hamelin Pool, or the Strelley Pool slice. Compare the rounded shapes and the bands inside the sliced rock.', '拖动分界线，看看哈梅林池附近卡布拉角水下的圆丘与斯特雷利池的切片。留意圆丘的外形和切片里的条带。'),
    scale: pair('Both outlines share a ruler. The slice is 10.5 cm wide. The mounds’ tops measure about 50–100 cm across. Slide to explore that range.', '两个轮廓共用一把标尺。切片宽10.5厘米。现生圆丘顶部宽约50到100厘米。拖动滑块，看看这个范围。'),
    mineral: pair('Slide to grow bands over the bump. In this model, dissolved minerals turn solid and coat the surface. No living mat is involved.', '拖动滑块，让凸起上多几层条带。模型中，溶在水里的矿物成分变成固体，盖住表面。整个过程没有微生物席参与。')
  };
  const compareRange = $('compareRange');
  const scaleRange = $('scaleRange');
  const mineralRange = $('mineralRange');
  const compareView = $('compareView');
  const compareButtons = [...$('compareModes').querySelectorAll('button')];
  let compareMode = 'photos';
  const widthInCm = width => pair(`${width} cm`, `${width} 厘米`);
  function renderScale() {
    $('scaleView').style.setProperty('--mound', `${scaleRange.value}%`);
    $('scaleValue').value = Lab.L(widthInCm(scaleRange.value));
    scaleRange.setAttribute('aria-valuetext', $('scaleValue').value);
  }
  function renderComparison() {
    compareView.hidden = compareMode !== 'photos';
    $('photoKey').hidden = compareMode !== 'photos';
    $('scaleView').hidden = compareMode !== 'scale';
    $('mineralView').hidden = compareMode !== 'mineral';
    $('mineralKey').hidden = compareMode !== 'mineral';
    $('compareControls').hidden = compareMode !== 'photos';
    $('scaleControls').hidden = compareMode !== 'scale';
    $('mineralControls').hidden = compareMode !== 'mineral';
    compareButtons.forEach(button => button.setAttribute('aria-pressed', String(compareMode === button.dataset.compare)));
    speakText('compareCaption', comparison[compareMode]);
    renderScale();
    if (compareMode === 'mineral') drawMinerals();
  }
  function drawMinerals() {
    const count = Number(mineralRange.value);
    $('mineralValue').value = Lab.L(layerCount(count, 9));
    mineralRange.setAttribute('aria-valuetext', Lab.L(pair(`${count} mineral layers`, `${count}层矿物`)));
    const canvas = $('mineralView');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { width, height } = canvas;
    backdrop(ctx, width, height, '#47626b', '#25332f');
    band(ctx, 0, -9, width, 220, '#594538', '#d0ab85');
    for (let i = 1; i <= count; i++) {
      band(ctx, i, i - 1, width, 220, bedColors[i % bedColors.length], '#edcfa170');
    }
  }
  compareButtons.forEach(button => button.addEventListener('click', () => {
    compareMode = button.dataset.compare;
    renderComparison();
  }));
  compareRange.addEventListener('input', () => percentControl(compareRange, $('compareValue'), compareView, '--comparison'));
  percentControl(compareRange, $('compareValue'), compareView, '--comparison');
  scaleRange.addEventListener('input', renderScale);
  mineralRange.addEventListener('input', drawMinerals);
  dragAcross(compareView, compareRange);

  const events = {
    0: [pair('Earth forms', '地球形成'), pair('About 4.54 billion years ago, Earth formed.', '地球约在45.4亿年前形成。')],
    111: [pair('Strelley Pool, Australia', '澳大利亚斯特雷利池'), pair('Layered rocks in the Pilbara preserve evidence of a possible microbial reef.', '皮尔巴拉地区的层状岩石保存了微生物可能参与造礁的证据。')],
    304: [pair('Glacier National Park, United States', '美国冰川国家公园'), pair('Almost 1.5-billion-year-old rocks near Apikuni Falls contain stromatolites.', '阿皮库尼瀑布附近近15亿年前的岩石中保存着叠层石。')],
    454: [pair('Shark Bay, Australia', '澳大利亚鲨鱼湾'), pair('Living microbial mats still help build layers in the shallow bay.', '浅浅的海湾里，活的微生物席仍在参与形成新的薄层。')]
  };
  const timePositions = Object.keys(events).map(Number);
  const timeRange = $('timeRange');
  const timeButtons = [...$('timeStops').querySelectorAll('button')];
  const betweenName = pair('Between exhibits', '两个展品节点之间');
  const betweenCaption = pair('The markers show examples along Earth’s history. Use the buttons to visit each one.', '标记指出了地球历史上的几个节点。点按按钮，看看各处的线索。');
  const nearToday = pair('Less than 100 million years ago', '距今不到1亿年');
  function timelineAge(position, exact = true) {
    if (position === 454) return pair('Today', '今天');
    const ticks = 454 - position;
    if (!exact && ticks < 10) return nearToday;
    const billions = exact ? ticks / 100 : Math.round(ticks / 10) / 10;
    return pair(`About ${billions} billion years ago`, `约${(billions * 10).toFixed(1).replace(/\.0$/, '')}亿年前`);
  }
  function renderTimeline() {
    const position = +timeRange.value;
    const stop = timePositions.find(value => value === position);
    const [name, caption] = events[stop] ?? [betweenName, betweenCaption];
    const age = timelineAge(stop ?? position, stop !== undefined);
    $('timeView').style.setProperty('--time', `${position / 454 * 100}%`);
    $('timeView').dataset.stop = stop ?? '';
    timeRange.setAttribute('aria-valuetext', Lab.L(age));
    speakText('timeNumber', age);
    speakText('timeName', name);
    speakText('timeCaption', caption);
    timeButtons.forEach(button => button.setAttribute('aria-pressed', String(stop === +button.dataset.time)));
  }
  timeRange.addEventListener('input', renderTimeline);
  timeButtons.forEach(button => button.addEventListener('click', () => {
    timeRange.value = button.dataset.time;
    renderTimeline();
  }));

  const pinned = [null, null, null];
  const pinButtons = [...document.querySelectorAll('[data-pin]')];
  const observations = pinButtons.filter(button => button.dataset.pin === '0');
  const loupeCaptions = [
    pair('Close-up · Dark and light bands', '切片近照 · 深浅相间的条带'),
    pair('Close-up · A crack cutting through bands', '切片近照 · 切过条带的裂缝')
  ];
  const slotEmpty = pair('Space for a note', '待贴说明');
  const boardMessages = [
    pair('No notes pinned yet.', '还没有贴上说明。'),
    pair('One of three notes pinned.', '展签已贴好一栏。'),
    pair('Two of three notes pinned.', '展签已贴好两栏。'),
    pair('★ Your fossil label is ready.', '★ 化石展签做好了。')
  ];
  function renderBoard() {
    const crack = pinned[0] === observations[1];
    $('boardPreview').dataset.crack = String(crack);
    speakText('loupeCaption', loupeCaptions[Number(crack)]);
    pinButtons.forEach(button => button.setAttribute('aria-pressed', String(pinned.includes(button))));
    pinned.forEach((button, index) => {
      $(`pin${index}`).dataset.filled = String(!!button);
      speakText(`pin${index}`, button ? pair(button.dataset.en, button.dataset.zh) : slotEmpty);
    });
    speakText('boardStatus', boardMessages[pinned.filter(Boolean).length]);
  }
  pinButtons.forEach(button => button.addEventListener('click', () => {
    const index = +button.dataset.pin;
    pinned[index] = pinned[index] === button ? null : button;
    renderBoard();
  }));
  $('clearBoard').addEventListener('click', () => { pinned.fill(null); renderBoard(); });

  const quiz = [
    {
      q: pair('Which feature can you see directly on the polished Strelley Pool slice?', '在斯特雷利池的磨光切片上，可以直接看到什么？'),
      options: [pair('Repeated dark and light bands', '反复出现的深浅条带'), pair('Microbes growing in seawater', '在海水中生长的微生物'), pair('The exact age printed in the rock', '岩石上印着的准确年龄'), pair('The first living cell on Earth', '地球上第一个活细胞')],
      answer: 0,
      explain: pair('The bands are visible on the slice. The age and what made the layers require other evidence.', '切面上的条带可以直接看到。岩石的年代和薄层的成因，还需要其他证据。')
    },
    {
      q: pair('How can a microbial mat help build a stromatolite?', '微生物席怎样参与形成叠层石？'),
      options: [pair('It pushes each old layer back into the water.', '把旧的薄层一层层推回水中。'), pair('It traps sediment and grows again at the surface.', '留住泥沙，并在表面继续生长。'), pair('It turns every grain into a microbe.', '把每粒泥沙都变成微生物。'), pair('It carves rings into hard rock in one step.', '一次就在坚硬的岩石里刻出环纹。')],
      answer: 1,
      explain: pair('The mat can catch grains. New growth can cover them, and minerals may help cement the layers.', '微生物席能留住颗粒。新长出的微生物席盖在上面，矿物也能帮助薄层胶结。')
    },
    {
      q: pair('A model mound is 50 cm wide. The fossil slice is about 10 cm wide. How do their widths compare?', '模型圆丘宽50厘米。化石切片宽约10厘米。圆丘约是切片的几倍宽？'),
      options: [pair('About the same', '差不多一样宽'), pair('About twice as wide', '约2倍'), pair('About five times as wide', '约5倍'), pair('About fifty times as wide', '约50倍')],
      answer: 2,
      explain: pair('Both widths use centimeters. Divide 50 by 10 to get about five.', '两个宽度都用厘米表示。用50除以10，得到约5倍。')
    },
    {
      q: pair('What can the living mats at Shark Bay tell us about the ancient layers?', '鲨鱼湾的活微生物席能为解释古老的薄层提供什么线索？'),
      options: [pair('Its mounds and the fossil slice are the same size.', '那里的圆丘和化石切片一样大。'), pair('It shows the first living cells forming.', '那里能看到最早的活细胞出现。'), pair('Every mound there is billions of years old.', '那里的每个圆丘都有数十亿年历史。'), pair('Living mats show a process that could also explain ancient layers.', '活的微生物席展示了一个可能解释古老薄层的过程。')],
      answer: 3,
      explain: pair('Scientists can watch how mats build layers today and check whether the same process could explain the fossil layers.', '科学家可以观察现在的微生物席怎样形成薄层，再判断化石里的薄层是否也可能这样形成。')
    },
    {
      q: pair('Why check the rocks around a curved stack of bands?', '看到一叠弯曲条带后，为什么还要检查周围的岩石？'),
      options: [pair('The surrounding rocks can help distinguish different ways the bands formed.', '周围的岩石有助于区分不同的成层过程。'), pair('The size of any surrounding rock gives the stack’s age.', '任意一块周围岩石的大小都能给出条带的年龄。'), pair('All curved stacks form when fossils crack.', '所有弯曲条带都由化石开裂形成。'), pair('Band shape alone identifies the exact microbe.', '只看条带形状就能确定是哪种微生物。')],
      answer: 0,
      explain: pair('Mineral growth can also leave curved layers. Nearby beds, grains, and the old environment supply more clues.', '矿物生长也能留下弯曲薄层。周围地层、颗粒和古环境可以提供更多线索。')
    },
    {
      q: pair('Which sequence goes from oldest to most recent?', '下列哪一项按从古到今的顺序排列？'),
      options: [pair('Shark Bay today, Glacier rocks, Strelley Pool', '今天的鲨鱼湾、冰川国家公园的岩石、斯特雷利池'), pair('Strelley Pool, Glacier rocks, Shark Bay today', '斯特雷利池、冰川国家公园的岩石、今天的鲨鱼湾'), pair('Glacier rocks, Shark Bay today, Strelley Pool', '冰川国家公园的岩石、今天的鲨鱼湾、斯特雷利池'), pair('Glacier rocks, Strelley Pool, Shark Bay today', '冰川国家公园的岩石、斯特雷利池、今天的鲨鱼湾')],
      answer: 1,
      explain: pair('The Strelley Pool structures are about 3.43 billion years old. Glacier’s Altyn rocks are nearly 1.5 billion years old. The mats at Shark Bay are alive today.', '斯特雷利池的构造距今约34.3亿年。冰川国家公园阿尔廷组的岩石距今近15亿年。鲨鱼湾的微生物席今天仍在生长。')
    },
    {
      q: pair('Which label line is an inference?', '下列哪一句属于推断？'),
      options: [pair('The sample is 10.5 cm across at its widest.', '标本最宽处为10.5厘米。'), pair('A crack crosses several layers.', '一条裂缝切过几层条带。'), pair('A microbial mat may have helped form the bands.', '微生物席可能参与形成了条带。'), pair('Dark bands alternate with pale bands.', '深色和浅色条带交替出现。')],
      answer: 2,
      explain: pair('The mat is a possible explanation. The width, crack, and repeated colors are observations.', '微生物席参与成层是一种可能的解释。宽度、裂缝和深浅相间的条带都是观察到的现象。')
    },
    {
      q: pair('What does Strelley Pool tell us about when life was already present?', '斯特雷利池的岩石支持哪一种关于早期生命的说法？'),
      options: [pair('Life began only after the rocks at Glacier formed.', '生命在冰川国家公园的岩石形成之后才出现。'), pair('The age of a rock gives the exact day life began.', '岩石的年龄可以确定生命开始的那一天。'), pair('Life and Earth formed at the same time.', '生命和地球在同一时间形成。'), pair('Life probably existed by about 3.43 billion years ago.', '大约34.3亿年前可能已经有生命存在。')],
      answer: 3,
      explain: pair('The evidence suggests life was already present then. The first life may have appeared earlier.', '证据表明当时可能已有生命。最早的生命可能出现得更早。')
    }
  ];

  const spokenPairs = texts => texts.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  const formatBoth = ({ en, zh }, fields) => {
    const fill = template => template.replace(/\{(\w+)\}/g, (_, field) => fields[field]);
    return pair(fill(en), fill(zh));
  };
  const quizUI = Lab.UI;
  Lab.readAll(() => spokenPairs([
    ...staticSpeech, ...growthLabels, ...Object.values(comparison), ...Object.values(events).flat(),
    betweenName, betweenCaption, nearToday, ...timePositions.map(position => timelineAge(position)),
    ...Array.from({ length: 45 }, (_, index) => timelineAge(444 - index * 10, false)),
    slotEmpty, ...boardMessages, ...loupeCaptions, speechUnavailable,
    ...Array.from({ length: 101 }, (_, index) => both(`${index}%`)),
    ...Array.from({ length: 9 }, (_, index) => layerCount(index, 8)),
    ...Array.from({ length: 10 }, (_, index) => layerCount(index, 9)),
    ...Array.from({ length: 11 }, (_, index) => widthInCm(50 + 5 * index)),
    quizUI.right, quizUI.nextQ, quizUI.again,
    ...Array.from({ length: quiz.length }, (_, index) => formatBoth(quizUI.q, { n: index + 1, t: quiz.length })),
    ...Array.from({ length: quiz.length + 1 }, (_, score) => formatBoth(quizUI.done, { s: score, t: quiz.length }))
  ]));
  if (Lab.collectAll) {
    Lab.registerPool(spokenPairs(quiz.flatMap(({ q, options, answer, explain }) => [
      q, ...options, explain, pair(quizUI.wrong.en + options[answer].en, quizUI.wrong.zh + options[answer].zh)
    ])));
  }
  const quizHost = $('stoneQuiz');
  Lab.quiz(quizHost, quiz, { count: quiz.length });
  const quizQuestion = quizHost.querySelector('.qtext');
  const quizFeedback = quizHost.querySelector('.feedback');
  const quizExplanation = quizHost.querySelector('.explain');
  quizQuestion.tabIndex = -1;
  quizFeedback.id = 'stoneQuizFeedback';
  quizExplanation.tabIndex = -1;
  quizExplanation.setAttribute('aria-describedby', quizFeedback.id);
  quizHost.addEventListener('click', event => {
    if (event.target.closest('.opt') && quizExplanation.textContent) quizExplanation.focus();
    if (event.target.closest('.qnext')) quizQuestion.focus();
  });
  const voiceLabel = pair('Read-aloud voice', '朗读声音');
  Lab.readAll(() => spokenPairs([voiceLabel, ...(pendingTopic ? [pendingTopic] : [])]));
  Lab.onLang(lang => {
    if (pendingTitle) {
      pendingTitle.textContent = `/ ${Lab.L(pendingTopic)}`;
      document.title = `${Lab.L(pendingTopic)} · ${Lab.L(Lab.UI.home)}`;
    }
    lesson.querySelectorAll('[data-label-en]').forEach(node => {
      node.setAttribute('aria-label', lang === 'zh' ? node.dataset.labelZh : node.dataset.labelEn);
    });
    const home = document.querySelector('.lab-nav .home');
    home?.setAttribute('aria-label', Lab.L(Lab.UI.home));
    for (const [selector, label] of [['.lab-voice', voiceLabel], ['.lab-theme', Lab.UI.theme]]) {
      const button = document.querySelector(selector);
      if (!button) continue;
      button.title = Lab.L(label);
      button.setAttribute('aria-label', button.title);
    }
    if (!$('scanSpeechStatus').hidden) scanSpeechError(true);
    renderGrowthLabels();
    renderComparison();
    renderTimeline();
    renderBoard();
  });
})();
