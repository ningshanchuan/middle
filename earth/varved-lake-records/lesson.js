(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const words = (en, zh) => ({ en, zh });
  const L = Lab.L;
  const setText = (element, label) => {
    const text = L(label);
    if (element.dataset.varveText !== text) {
      element.textContent = text;
      element.dataset.varveText = text;
    }
  };
  const both = label => [['en', label.en], ['zh', label.zh]].map(([lang, text]) => [text, lang]);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const playText = words('Play', '播放');
  const pauseText = words('Pause', '暂停');
  const warmText = words('Spring', '春季');
  const coolText = words('Late fall to winter', '晚秋到冬季');
  const finishedText = words('Four years settled', '已经沉积四年');
  const springMaterial = words('Diatom remains settle', '硅藻残骸下沉');
  const winterMaterial = words('Fine clay settles', '细黏土颗粒下沉');
  const finishedMaterial = words('Four new pairs on the lake floor', '湖底叠起四组新年纹');
  const curriculum = words(
    'Textbook connection · Grade 7 geography, volume 1 (People’s Education Press). Weather and climate, with an extension into landscapes and past environments.',
    '对应教材 · 人教版七年级上册地理。天气和气候，拓展到地貌与古环境记录。'
  );
  const navigationLabels = [
    ['.lab-voice', words('Read-aloud voice', '朗读声音')],
    ['.lab-theme', words('Toggle dark mode', '切换深色模式')],
    ['.lab-nav .home', words('Genius Classroom', '天才课堂')],
    ['.lab-nav .crumb a', words('Earth Science', '地球科学')]
  ];
  const photographs = [...document.querySelectorAll('[data-zh-alt]')].map(image => ({
    image, description: words(image.alt, image.dataset.zhAlt)
  }));

  // Four seasonal pairs settle on top of a small, pre-existing bed.
  const stage = byId('settling-stage');
  const canvas = byId('settling-canvas');
  const surface = canvas.getContext('2d');
  const seasonRange = byId('season-range');
  const seasonPhase = byId('phase');
  const playButton = byId('play-season');
  const playLabel = byId('play-label');
  const playIcon = byId('play-icon');
  const bed = [7, 4, 5, 4, 7, 5, 4, 5, 5, 4, 6, 4, 6, 4, 5, 4];
  const deposits = [8, 6, 11, 5, 6, 7, 10, 5];
  const grainCount = 96;
  const fraction = value => value - Math.floor(value);
  const random = seed => fraction(Math.sin(seed * 263.79) * 7123.81);
  const grains = Array.from({ length: grainCount }, (_, index) => ({
    x: random(index + 1), offset: random(index + 103),
    size: .6 + 1.7 * random(index + 209), drift: 6 + 14 * random(index + 311)
  }));
  let season = motion.matches ? 2 : .55;
  let playing = !motion.matches;
  let visible = true;
  let frame = 0;
  let last = null;
  let width = 0;
  let height = 0;
  let waterBackground;

  function syncSeason() {
    const stageIndex = Math.min(8, Math.floor(season));
    const phase = stageIndex === 8 ? finishedText : stageIndex % 2 ? coolText : warmText;
    const year = Math.min(4, 1 + Math.floor(season / 2));
    const phaseText = stageIndex === 8 ? L(phase) : Lab.lang === 'zh' ? `第 ${year} 年 · ${L(phase)}` : `Year ${year} · ${L(phase)}`;
    if (seasonPhase.dataset.varveText !== phaseText) {
      seasonPhase.textContent = phaseText;
      seasonPhase.dataset.varveText = phaseText;
      seasonRange.setAttribute('aria-valuetext', phaseText);
    }
    const step = Math.min(32, Math.round(season * 4));
    if (+seasonRange.value !== step) seasonRange.value = step;
    setText(byId('season-material'), stageIndex === 8 ? finishedMaterial : stageIndex % 2 ? winterMaterial : springMaterial);
    const icon = playing ? 'Ⅱ' : '▶';
    if (playIcon.textContent !== icon) playIcon.textContent = icon;
    setText(playLabel, playing ? pauseText : playText);
  }

  function edge(x, y, layer) {
    return y + Math.sin(x * .015 + layer * .39) * 2.15 + Math.sin(x * .037 + layer * .21) * .9;
  }

  function band(y, thickness, layer, color) {
    const s = surface;
    const steps = 24;
    s.fillStyle = color;
    s.beginPath();
    s.moveTo(0, edge(0, y, layer));
    for (let i = 1; i <= steps; i++) s.lineTo(i * width / steps, edge(i * width / steps, y, layer));
    for (let i = steps; i >= 0; i--) s.lineTo(i * width / steps, edge(i * width / steps, y + thickness, layer - 1));
    s.closePath();
    s.fill();
  }

  function paint() {
    if (!width || !height || !surface) return;
    const s = surface;
    const layer = Math.floor(season);
    const progress = fraction(season);
    const thicknessScale = Math.min(1, height / 255);
    s.fillStyle = waterBackground;
    s.fillRect(0, 0, width, height);
    s.fillStyle = '#b6e0ad14';
    for (let beam = 0; beam < 4; beam++) {
      const x = width * (.15 + .21 * beam);
      s.beginPath();
      s.moveTo(x, 0);
      s.lineTo(x + width * .05, 0);
      s.lineTo(x + width * .26, height * .74);
      s.closePath();
      s.fill();
    }
    let top = height + 3;
    bed.forEach((thickness, index) => {
      top -= thickness * thicknessScale;
      const tone = index % 2 ? ['#806446', '#ac8b62', '#c7a574'][index % 3] : ['#534638', '#65523d', '#73593f'][index % 3];
      band(top, thickness * thicknessScale + .5, index, tone);
    });
    deposits.forEach((thickness, index) => {
      const portion = Math.max(0, Math.min(1, season - index));
      if (!portion) return;
      const easing = portion * portion * (3 - 2 * portion);
      const depth = thickness * thicknessScale * easing;
      top -= depth;
      band(top, depth + .5, bed.length + index, index % 2 ? '#67503b' : '#dfc292');
    });
    for (const grain of grains) {
      const fall = fraction(grain.offset + season * .78);
      const x = grain.x * width + Math.sin(fall * 4 + grain.offset * 10) * grain.drift;
      const y = fall * (top - 8);
      s.globalAlpha = (.14 + grain.offset * .45) * Math.min(1, Math.max(0, y) / 20) * (layer === 8 ? .6 : 1);
      s.fillStyle = layer % 2 ? '#ffe3a2' : '#c4dfab';
      if (layer % 2) {
        s.fillRect(x, y, grain.size * .85, grain.size);
      } else {
        s.beginPath();
        s.ellipse(x, y, grain.size * 1.35, grain.size * .45, fall * 4, 0, Math.PI * 2);
        s.fill();
      }
    }
    s.globalAlpha = 1;
    if (progress > 0 && layer < 8) band(top - .7, 1, bed.length + layer, layer % 2 ? '#9a7e5d' : '#f0d6a5');
  }

  function resize() {
    if (!surface) return;
    width = stage.clientWidth;
    height = stage.clientHeight;
    const dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    surface.setTransform(dpr, 0, 0, dpr, 0, 0);
    waterBackground = surface.createLinearGradient(0, 0, width * .1, height);
    waterBackground.addColorStop(0, '#386a58');
    waterBackground.addColorStop(.55, '#234739');
    waterBackground.addColorStop(1, '#152f28');
    paint();
  }

  function tick(now) {
    const elapsed = last === null ? 0 : Math.min(now - last, 64);
    last = now;
    season += elapsed / 1950;
    if (season >= 8.75) season = 0;
    paint();
    // The last pair stays in view briefly before the model starts over.
    syncSeason();
    frame = requestAnimationFrame(tick);
  }

  function syncMotion() {
    if (playing && visible && !frame) frame = requestAnimationFrame(tick);
    if ((!playing || !visible) && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
      last = null;
    }
    syncSeason();
    paint();
  }

  playButton.addEventListener('click', () => {
    if (!playing && season >= 8) season = 0;
    playing = !playing;
    syncMotion();
  });
  seasonRange.addEventListener('input', () => {
    playing = false;
    season = +seasonRange.value / 4;
    syncMotion();
  });
  motion.addEventListener('change', () => {
    if (motion.matches) playing = false;
    syncMotion();
  });
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncMotion();
  }).observe(stage);

  // A pin records an observation on the real image, with no answer key.
  const lens = byId('lens-range');
  const zoom = byId('lens-zoom');
  const pinHost = byId('pins');
  const pinButton = byId('pin-pair');
  const undoButton = byId('undo-pin');
  const pinCount = byId('pin-count');
  const lensPosition = byId('lens-position');
  const addPin = words('Pin this pair', '标记这一组');
  const removePin = words('Remove this pin', '移除这一标记');
  const ash = words('In view · Kikai volcanic ash', '视野中 · 鬼界火山灰层');
  const stripes = words('In view · Layers of lake sediment', '视野中 · 层叠的湖底沉积物');
  const pinHint = words('Pins mark observations you can revisit.', '可以用标记记下想回来细看的位置。');
  const pinAdded = words('Pin added.', '已添加标记。');
  const pinRemoved = words('Pin removed.', '已移除标记。');
  const pinLimit = words('Five pins on the core. Undo a pin to add another.', '已标记五处。撤销一处就能添加新的标记。');
  const noPins = words('The core has no pins yet.', '岩芯上还没有标记。');
  const magnification = 7.8;
  const pins = [];
  let lensDrag = null;
  let pinMessage = pinHint;

  function syncLens() {
    const percent = +lens.value;
    const photoPosition = Math.max(0, Math.min(1, (percent / 100 * magnification - .5) / (magnification - 1)));
    zoom.style.backgroundPositionX = `${photoPosition * 100}%`;
    byId('lens-cursor').style.left = `${percent}%`;
    lensPosition.textContent = `${percent}%`;
    lens.setAttribute('aria-valuetext', lensPosition.textContent);
    const hasPin = pins.includes(percent);
    setText(byId('core-observation'), percent >= 26 && percent <= 34 ? ash : stripes);
    setText(pinButton, hasPin ? removePin : addPin);
    setText(byId('pin-note'), pinMessage);
  }

  function showPins() {
    const markers = pins.map((percent, index) => {
      const marker = document.createElement('span');
      marker.className = 'varve-pin';
      marker.style.left = `${percent}%`;
      marker.textContent = index + 1;
      return marker;
    });
    pinHost.replaceChildren(...markers);
    pinCount.value = `${pins.length} / 5`;
    syncLens();
  }

  function moveLens(event) {
    const rect = lens.getBoundingClientRect();
    lens.value = Math.round((event.clientX - rect.left) / rect.width * 100);
    syncLens();
  }

  lens.addEventListener('input', syncLens);
  lens.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    lens.focus({ preventScroll: true });
    lensDrag = event.pointerId;
    lens.setPointerCapture(event.pointerId);
    moveLens(event);
  });
  lens.addEventListener('pointermove', event => {
    if (event.pointerId === lensDrag) moveLens(event);
  });
  lens.addEventListener('lostpointercapture', () => { lensDrag = null; });
  pinButton.addEventListener('click', () => {
    const index = pins.indexOf(+lens.value);
    if (index >= 0) {
      pins.splice(index, 1);
      pinMessage = pinRemoved;
    } else if (pins.length < 5) {
      pins.push(+lens.value);
      pinMessage = pins.length === 5 ? pinLimit : pinAdded;
    } else {
      pinMessage = pinLimit;
    }
    showPins();
  });
  undoButton.addEventListener('click', () => {
    pinMessage = pins.pop() === undefined ? noPins : pinRemoved;
    showPins();
  });
  byId('find-ash').addEventListener('click', () => { lens.value = 30; syncLens(); });

  const hiddenGap = words('The hatched spot marks sediment missing from Core A. The time it represents is still uncertain.', '斜线处是岩芯 A 缺失的泥层。只看 A，还不知道缺了多长时间。');
  const filledGap = words('The outlined pair in B fills the gap. The model interval spans five years.', 'B 中框出的那组补上了缺口。这个练习时段跨了五年。');
  const openCore = words('Compare core B', '对照岩芯 B');
  const closeCore = words('Hide core B', '收起岩芯 B');
  const countButton = byId('compare-core');
  const yearCount = byId('year-count');
  let compare = false;

  function syncCount() {
    byId('second-strip').hidden = !compare;
    countButton.setAttribute('aria-expanded', String(compare));
    setText(countButton, compare ? closeCore : openCore);
    setText(byId('gap-note'), compare ? filledGap : hiddenGap);
    yearCount.value = compare ? '5' : '4';
  }

  countButton.addEventListener('click', () => { compare = !compare; syncCount(); });
  byId('read-count').addEventListener('click', () => Lab.speak(Lab.lang === 'zh'
    ? `看清的年纹有 ${yearCount.value} 组。`
    : `${yearCount.value} visible yearly pairs.`));

  const initialAnchor = words('The leaf estimates a layer’s age. The count measures time between layers.', '叶片给出某一层的大致年代。年纹计数给出两层之间的时间间隔。');
  const leafSelected = words('Leaf selected. Its sample log points to layer B.', '已选叶片卡。取样记录指向 B 层。');
  const countSelected = words('Count selected. It belongs across the model interval from A to B.', '已选计数卡。它对应示意图中的 A 至 B 段。');
  const leafPlaced = words('In this model, the leaf puts B at roughly 25,000 years ago.', '在示意图中，叶片给 B 层定了一个大致年代：距今约 25,000 年。');
  const countPlaced = words('The practice count spans five years between A and B.', '练习岩芯的计数表明，A 到 B 相隔五年。');
  const bothPlaced = words('Two clues in place. The leaf dates B roughly. The count shows A is five years younger in the model.', '两种证据都已就位。叶片给出 B 的大致年代。计数表明，示意图里的 A 比 B 新五年。');
  const leafSpeech = words('Lake Suigetsu core SG06. A leaf about 25,000 years old gives an estimated age for the layer where it was found.',
    '水月湖 SG06 岩芯中的一片叶子距今约 25,000 年。它可以用来估算所在泥层的年代。');
  const countSpeech = words('The two model cores preserve five years between layers A and B.',
    '两根示意岩芯显示，A 和 B 两层相隔五年。');
  const leafGhost = words('Leaf evidence', '叶片证据');
  const countGhost = words('Layer count', '年纹计数');
  const readLeaf = words('Read the leaf clue', '朗读叶片线索');
  const readInterval = words('Read the interval clue', '朗读计数线索');
  const cardReturned = words('Evidence returned to the tray.', '证据卡已放回托盘。');
  const evidence = {
    leaf: { card: byId('leaf-card'), dock: byId('leaf-dock'), target: byId('leaf-slot'), selected: leafSelected, placed: leafPlaced },
    count: { card: byId('count-card'), dock: byId('count-dock'), target: byId('interval-slot'), selected: countSelected, placed: countPlaced }
  };
  const targetSelector = '#leaf-slot, #interval-slot';
  const tray = byId('evidence-tray');
  let activeCard = null;
  let readingCard = 'leaf';
  let anchorMessage = initialAnchor;

  function syncAnchor() {
    for (const [id, item] of Object.entries(evidence)) {
      const placed = item.card.parentElement === item.dock;
      item.card.classList.toggle('is-placed', placed);
      item.target.classList.toggle('is-placed', placed);
      item.target.classList.toggle('is-destination', id === activeCard);
      item.target.setAttribute('aria-pressed', String(placed));
      item.card.setAttribute('aria-pressed', String(id === activeCard));
      item.card.disabled = placed;
    }
    byId('anchor-star').hidden = !Object.values(evidence).every(item => item.card.disabled);
    setText(byId('anchor-note'), anchorMessage);
    setText(byId('read-leaf'), readingCard === 'leaf' ? readLeaf : readInterval);
  }

  function selectCard(id) {
    readingCard = id;
    activeCard = activeCard === id ? null : id;
    anchorMessage = activeCard ? evidence[id].selected : initialAnchor;
    syncAnchor();
  }

  function placeCard(id, target, transferFocus = false) {
    const item = evidence[id];
    if (target === item.target) {
      item.dock.append(item.card);
      readingCard = id;
      activeCard = null;
      anchorMessage = tray.childElementCount === 0 ? bothPlaced : item.placed;
      if (transferFocus) item.target.focus({ preventScroll: true });
    } else {
      activeCard = id;
      anchorMessage = item.selected;
    }
    syncAnchor();
  }

  function returnCard(item) {
    if (item === evidence.leaf) tray.prepend(item.card);
    else tray.append(item.card);
  }

  for (const [id, item] of Object.entries(evidence)) {
    let drag = null;
    let consumed = false;
    item.card.addEventListener('click', event => {
      if (!event.detail || !consumed) selectCard(id);
      consumed = false;
    });
    item.card.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      consumed = false;
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, ghost: null, over: null };
      item.card.setPointerCapture(event.pointerId);
    });
    item.card.addEventListener('pointermove', event => {
      if (!drag || event.pointerId !== drag.id) return;
      if (!drag.ghost && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 8) {
        drag.ghost = document.createElement('span');
        drag.ghost.className = 'varve-drag-ghost';
        drag.ghost.setAttribute('aria-hidden', 'true');
        drag.ghost.textContent = L(id === 'leaf' ? leafGhost : countGhost);
        document.body.append(drag.ghost);
        item.card.classList.add('is-dragging');
      }
      if (!drag.ghost) return;
      drag.ghost.style.left = `${Math.max(4, Math.min(innerWidth - drag.ghost.offsetWidth - 4, event.clientX + 12))}px`;
      drag.ghost.style.top = `${Math.max(4, event.clientY - 38)}px`;
      drag.over?.classList.remove('is-over');
      drag.over = document.elementFromPoint(event.clientX, event.clientY)?.closest(targetSelector);
      drag.over?.classList.add('is-over');
    });
    const clearDrag = () => {
      drag?.ghost?.remove();
      drag?.over?.classList.remove('is-over');
      item.card.classList.remove('is-dragging');
      drag = null;
    };
    item.card.addEventListener('pointerup', event => {
      if (event.pointerId !== drag?.id) return;
      if (!drag.ghost) { clearDrag(); return; }
      consumed = true;
      const target = document.elementFromPoint(event.clientX, event.clientY)?.closest(targetSelector);
      clearDrag();
      readingCard = id;
      placeCard(id, target, true);
    });
    item.card.addEventListener('lostpointercapture', clearDrag);
    item.card.addEventListener('pointercancel', clearDrag);
    item.target.addEventListener('click', () => {
      if (item.card.disabled && !activeCard) {
        returnCard(item);
        anchorMessage = cardReturned;
        syncAnchor();
      } else {
        placeCard(activeCard || id, item.target);
      }
    });
  }
  byId('reset-anchor').addEventListener('click', () => {
    tray.append(evidence.leaf.card, evidence.count.card);
    activeCard = null;
    readingCard = 'leaf';
    anchorMessage = cardReturned;
    syncAnchor();
  });
  byId('read-leaf').addEventListener('click', () => Lab.speak(L(readingCard === 'leaf' ? leafSpeech : countSpeech)));

  const galleryZoom = byId('gallery-zoom');
  function syncGallery() {
    const zoom = Number(galleryZoom.value);
    const label = `${zoom}×`;
    byId('museum-photo').style.setProperty('--gallery-magnification', zoom);
    byId('gallery-value').value = label;
    galleryZoom.setAttribute('aria-valuetext', Lab.lang === 'zh' ? `${zoom} 倍` : `${zoom} times`);
  }
  galleryZoom.addEventListener('input', syncGallery);

  const quiz = [
    {
      q: words('Which part of the simplified Suigetsu core represents one year?', '在简化的水月湖岩芯图里，哪一部分代表一年？'),
      options: [words('One light band paired with one dark band', '一条浅色纹和与它成对的一条深色纹'), words('Each stripe by itself', '每一条细纹各算一年'),
        words('The widest band in the whole core', '整根岩芯里最宽的一层'), words('Any two neighboring stripes', '随便相邻的两条细纹')],
      answer: 0,
      explain: words('A varve records one year. In this model, a pale spring band pairs with a darker band from later in the year.', '一个年纹层记录一年。模型把春季的浅色层和随后形成的深色层合为一组。')
    },
    {
      q: words('What builds the spring band in the lake-floor model?', '湖底模型里的春季纹层主要由什么形成？'),
      options: [words('Fresh leaves alone', '全是刚落下的树叶'), words('Remains from a bloom of tiny algae', '大量繁殖的微小藻类留下的残骸'),
        words('Mainly clay that settles in winter', '主要是冬季沉下的黏土'), words('Ash from an eruption each spring', '每年春天喷发留下的火山灰')],
      answer: 1,
      explain: words('Tiny algae called diatoms bloom in spring. Their remains settle on the lake floor.', '硅藻是微小的藻类。它们在春季大量繁殖，残骸慢慢沉到湖底。')
    },
    {
      q: words('Why can thin stripes survive in the mud at the deep bottom of Suigetsu?', '为什么水月湖深处的湖泥能保住细条纹？'),
      options: [words('The lake floor freezes every winter', '湖底每年冬天都会结冰'), words('New sediment forms beneath the older sediment', '新泥层都沉积在旧层下面'),
        words('Little oxygen means few animals churn the mud', '湖底缺氧，很少有动物翻动湖泥'), words('Each stripe quickly becomes a thick rock', '每道条纹都会很快变成厚岩层')],
      answer: 2,
      explain: words('When few bottom animals mix the sediment, narrow layers can keep their boundaries.', '湖底很少有动物搅动沉积物，各细层的界线就容易保留下来。')
    },
    {
      q: words('Core A has four pairs and a gap. Core B shows one extra pair in that gap. How many years do both cores show together?', '岩芯 A 有四组年纹和一个缺口。岩芯 B 在缺口处多出一组。两根岩芯合起来显示了几年？'),
      options: [words('Four years', '四年'), words('The gap is always zero years', '缺口都算零年'), words('Seven years if we count the overlaps twice', '重叠的也再数一次，得到七年'), words('Five years', '五年')],
      answer: 3,
      explain: words('The extra pair in B fills the gap. Shared pairs describe the same years, so count them once.', 'B 补上缺失的一组。两根岩芯重叠的部分记录的是同样的年份，只数一次。')
    },
    {
      q: words('A leaf was found in layer B. Which evidence can estimate the age of that layer?', 'B 层里找到一片叶子。哪种证据能估算 B 层距今多久？'),
      options: [words('A radiocarbon measurement from that leaf', '对这片叶子做放射性碳测量'), words('The width of the nearest mineral band', '测量最近那道矿物层的宽度'),
        words('The count of layers between A and B alone', '只数 A 和 B 之间的年纹'), words('The color of a leaf found at a different depth', '看另一个深度发现的叶片颜色')],
      answer: 0,
      explain: words('Dating the leaf gives an estimate of the age of the layer it came from. Counting varves tells you how many years separate two layers.', '测出叶片的大致年代，就能估算它所在泥层的年代。数年纹能知道两层相隔多少年。')
    },
    {
      q: words('The pale Kikai band is much wider than nearby stripes. What can account for it?', '鬼界火山灰层比附近的细纹宽得多。它是怎么形成的？'),
      options: [words('Every wide band marks a warmer year', '每条宽纹都代表天气更暖的一年'), words('One eruption deposited ash quickly', '一次喷发很快堆积了火山灰'),
        words('The band always represents many normal winters', '它一定是许多个普通冬季的沉积物'), words('Lake animals built the layer from shells', '湖底动物用外壳堆出了这一层')],
      answer: 1,
      explain: words('A single event can add a lot of material. A thick layer alone gives too little evidence to infer temperature.', '一次事件就能带来大量物质。仅凭沉积层厚，无法推断气温。')
    },
    {
      q: words('Which clue could help reconstruct the forests around the ancient lake?', '哪种线索可以帮助推测古湖周围曾经生长着怎样的森林？'),
      options: [words('The length of the drilling rig', '钻探设备的长度'), words('The brightness of the museum lights', '博物馆灯光的亮度'),
        words('Which kinds of fossil pollen are in the layers', '泥层里有哪些类型的花粉化石'), words('One measurement of core width', '测一次岩芯的宽度')],
      answer: 2,
      explain: words('Different plants make distinct pollen. Changes in fossil pollen over many layers can show how nearby vegetation changed.', '不同植物的花粉形状有区别。比较许多泥层中的花粉，可以推测附近植被的变化。')
    },
    {
      q: words('A core has perfectly visible varves, but none has an estimated age. What can the count tell you?', '一段岩芯的年纹清晰，但没有一层做过定年。数年纹可以知道什么？'),
      options: [words('How warm the lake was in every year', '湖水每年有多暖'), words('The exact date of the first layer', '第一层沉积的准确日期'),
        words('Which kind of tree left a nearby leaf', '附近那片叶子来自哪种树'), words('How many years the counted interval spans', '数过的这段泥层跨了多少年')],
      answer: 3,
      explain: words('Counting varves tells you how many years it took those layers to build up. Knowing the approximate age of one layer helps you estimate when that stretch of mud formed.', '数年纹能知道这段泥层积了多少年。知道其中一层的大致年代，就能估算这一段泥层是什么时候形成的。')
    }
  ];

  const readLabels = [playText, pauseText, springMaterial, winterMaterial, finishedMaterial,
    addPin, removePin, ash, stripes, pinHint, pinAdded, pinRemoved, pinLimit, noPins, leafGhost, countGhost,
    hiddenGap, filledGap, openCore, closeCore, initialAnchor, leafSelected, countSelected, leafPlaced,
    countPlaced, bothPlaced, leafSpeech, countSpeech, cardReturned, readLeaf, readInterval, curriculum,
    ...navigationLabels.map(([, label]) => label), ...photographs.map(photo => photo.description)];
  Lab.readAll(() => {
    const content = [...document.querySelectorAll('main [data-zh], header [data-zh], header [data-zh-html], .varve-section[data-nav], main figcaption, .varve-evidence, .lab-footer [data-zh]')].flatMap(element => {
      if (element.dataset.nav) return [[L(words(element.dataset.nav, element.dataset.navZh)), Lab.lang]];
      const units = Lab.readUnits?.(element);
      const clean = element.cloneNode(true);
      clean.querySelectorAll('rt,rp,[data-noread],[aria-hidden="true"],input').forEach(node => node.remove());
      const label = Lab.speechNorm(clean.textContent);
      return [[label, Lab.lang], ...(units?.parts || []).map(part => [part, units.lang])];
    });
    return [...content, ...readLabels.flatMap(both)];
  });
  const quizHost = byId('quiz');
  Lab.quiz(quizHost, quiz, { count: quiz.length, pool: quiz });
  const feedback = quizHost.querySelector('.feedback');
  feedback.setAttribute('role', 'status');
  const questionText = quizHost.querySelector('.qtext');
  questionText.tabIndex = -1;
  quizHost.addEventListener('click', event => {
    if (event.target.closest('.opt')) quizHost.querySelector('.qnext').focus({ preventScroll: true });
    if (event.target.closest('.qnext')) questionText.focus();
  });
  Lab.readAll(() => [
    ...both(words('Correct!', '答对了！')), ...both(words('Next question', '下一题')),
    ...both(words('Play again', '再来一轮')),
    ...quiz.flatMap(q => both(words(`Not quite. Answer: ${q.options[q.answer].en}`, `不对，正确答案：${q.options[q.answer].zh}`)))
  ]);

  function syncLang() {
    photographs.forEach(({ image, description }) => { image.alt = L(description); });
    for (const [selector, label] of navigationLabels) {
      const control = document.querySelector(selector);
      if (control) {
        control.title = L(label);
        control.setAttribute('aria-label', L(label));
      }
    }
    const footerText = document.querySelector('.lab-footer > p');
    if (footerText) setText(footerText, curriculum);
    const previousLink = document.querySelector('.lab-footer a.prev');
    const topics = Lab.subject?.topics;
    const previousTopic = topics?.slice(0, topics.indexOf(Lab.topic)).findLast(topic => !topic.soon);
    if (previousLink && previousTopic) {
      previousLink.setAttribute('href', `${previousTopic.id}.html${Lab.lang === 'zh' ? '?lang=zh' : ''}`);
      const label = previousLink.querySelector('b');
      label.dataset.en = previousTopic.en;
      label.dataset.zh = previousTopic.zh;
      setText(label, previousTopic);
    }
    document.title = Lab.lang === 'zh'
      ? '在湖底泥层里数年份 | 天才课堂'
      : 'Count the Years in a Stripe of Mud | Genius Classroom';
    syncSeason();
    syncLens();
    syncCount();
    syncAnchor();
    syncGallery();
  }

  Lab.onLang(syncLang);
  showPins();
  syncLang();
  resize();
  syncMotion();
})();
