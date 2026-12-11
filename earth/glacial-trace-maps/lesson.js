(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const text = (en, zh) => ({en, zh});
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const map = $('iceMap');
  const controls = document.querySelector('.ice-controls');
  const cover = $('iceCover');
  const opacitySlider = $('iceOpacity');
  const bearing = $('bearing');
  const pins = [...map.querySelectorAll('[data-handle]')];
  const sliders = ['sketchA', 'sketchB', 'sketchC'].map($);
  const rows = [215, 319, 486];
  const tools = [...controls.querySelectorAll('[data-tool]')];
  const layers = [...controls.querySelectorAll('[data-layer]')];
  const photo = $('rockPhoto');
  const filmId = 'rq90Qv0-tbo';
  let tool = 'align';
  let date = 0;
  let showSketch = false;
  let frame = 0;
  let usedMap = false;

  // Local, simplified redraws of Mickelson and Attig ES056, pp. 27 and 30.
  const earlyMargin = [[297,-35],[319,8],[301,52],[258,87],[239,130],[221,182],
    [200,248],[216,270],[199,308],[196,329],[216,379],[243,416],[278,448],
    [325,486],[377,516],[420,530],[485,525],[541,514],[585,503],[600,513],[598,570]];
  const laterMargin = [[478,-31],[448,37],[449,114],[458,153],[494,201],[525,215],
    [553,206],[586,177],[636,125],[692,67],[720,50]];
  const earlyTill = 'M356 0H755V215L710 260 731 354 622 463 577 485 497 513 423 514 377 499 335 468 306 447 275 416 245 374 227 332 242 301 230 261 243 226 248 174 263 137 279 100 313 69 336 36Z';
  const laterTill = 'M496 0H754V39L714 45 684 71 632 131 587 185 545 214 522 224 491 207 453 155 441 111 442 68Z';
  const earlyRidge = [[303,34],[289,61],[258,88],[245,125],[230,164],[220,200],
    [207,241],[221,270],[212,300],[205,325],[223,370],[248,412],[282,445],
    [327,479],[376,508],[420,521],[484,515],[547,502]];
  const laterRidge = [[453,39],[450,82],[454,114],[468,153],[490,184],[522,207],
    [549,196],[583,167],[619,130],[654,94]];
  const copy = {
    uncovered: text('Present-day relief', '现代地形'),
    iceOn: text('Reconstructed ice cover', '重建的冰层'),
    sketch: text('Dashed line · Ice-edge sketch', '虚线 · 冰缘草图'),
    published: text('Solid line · Survey estimate', '实线 · 调查局重建的冰缘'),
    compare: text('Dashed sketch · Solid survey line', '虚线是草图，实线是调查局重建的冰缘'),
    line: text('A groove has two ends. Ice could have flowed toward either one.', '擦痕有两端。冰可能曾朝其中任一端流动。'),
    arrow: text('The groove shows an axis. The nearest arrow points southwest, one way ice flowed here.', '擦痕显示走向。最近的箭头指向西南，表示此处的一种冰流方向。'),
    oldDate: text('About 19,500 years ago', '约 19,500 年前'),
    newDate: text('About 18,000 years ago', '约 18,000 年前'),
    oldNote: text('The older edge bends south of Madison. A ridge marks the front. Till shows which side held ice.', '较早的冰缘弯过麦迪逊以南。冰碛垄标出前缘，冰碛物显示哪一侧曾有冰覆盖。'),
    newNote: text('The edge draws back near Green Lake. The lighter marks keep the older clues in view.', '冰缘退到格林湖附近。较淡的纹样保留了早期线索。'),
    firstCompare: text('Move between the two dates. Follow the solid line near Madison and Green Lake.', '在两个年代之间切换，留意麦迪逊和格林湖附近的实线。'),
    completed: text('Sketch overlaid. Look for places where the dashed sketch meets the solid survey line.', '草图已叠加。找一找虚线草图与实线冰缘在哪里接近。'),
    compareSketch: text('The dashed sketch traces the older edge. It stays visible for comparison.', '虚线草图描绘的是较早的冰缘，保留在图上供对照。'),
    replay: text('Replay ice fade', '重播冰层淡出'),
    showIce: text('Show ice', '显示冰层'),
    hideIce: text('Hide ice', '隐藏冰层'),
    loadFilm: text('Load video', '加载视频'),
    closeFilm: text('Close video', '关闭视频'),
    film: text('Wisconsin Ice-Margin Positions, Wisconsin Geological and Natural History Survey', '威斯康星州古冰缘位置动画，威斯康星州地质与自然历史调查局'),
    voice: text('Read-aloud voice', '朗读声音')
  };

  function write(el, pair) {
    const value = Lab.L(pair);
    if (el.dataset.iceValue !== value) {
      el.textContent = value;
      el.dataset.iceValue = value;
    }
    const clips = JSON.stringify(Lab.paragraphClips(value, Lab.lang));
    if (el.dataset.readPara !== clips) el.dataset.readPara = clips;
    if (el.lang !== Lab.lang) el.lang = Lab.lang;
  }

  function path(points) {
    return points.map(([x, y], index) => `${index ? 'L' : 'M'}${x} ${y}`).join(' ');
  }

  const marginPath = [path(earlyMargin), path(laterMargin)];
  const icePath = [
    `${marginPath[0]} L760 570V-60H300Z`,
    `${marginPath[1]} L760 50V-60H470Z`
  ];

  function toothPath(points) {
    return points.slice(1).map(([x, y], index) => {
      const [prevX, prevY] = points[index];
      const mx = (x + prevX) / 2;
      const my = (y + prevY) / 2;
      const length = Math.hypot(x - prevX, y - prevY);
      const dx = (x - prevX) / length;
      const dy = (y - prevY) / length;
      return `M${mx - 5 * dx} ${my - 5 * dy}l${8 * dy + 5 * dx} ${-8 * dx + 5 * dy}l${5 * dx - 8 * dy} ${5 * dy + 8 * dx}`;
    }).join(' ');
  }

  function renderGeology() {
    const displayedDate = tool === 'sketch' ? 0 : date;
    $('iceClipPath').setAttribute('d', icePath[displayedDate]);
    ['publishedLine', 'publishedHalo'].forEach(id => $(id).setAttribute('d', marginPath[displayedDate]));
    $('tillArea').setAttribute('d', earlyTill);
    $('tillBorder').setAttribute('d', earlyTill);
    $('laterTillArea').setAttribute('d', displayedDate ? laterTill : '');
    $('moraineRidges').setAttribute('d', path(earlyRidge));
    $('moraineTeeth').setAttribute('d', toothPath(earlyRidge));
    $('laterRidge').setAttribute('d', displayedDate ? `${path(laterRidge)} ${toothPath(laterRidge)}` : '');
    map.classList.toggle('younger', Boolean(displayedDate));
    const dateLabel = date ? copy.newDate : copy.oldDate;
    write($('iceDateValue'), dateLabel);
    $('iceDate').setAttribute('aria-valuetext', Lab.L(dateLabel));
    write($('dateNote'), date ? copy.newNote : copy.oldNote);
  }

  function renderMode() {
    const tracing = tool === 'sketch';
    const comparing = tool === 'compare';
    const sketchVisible = tracing || (comparing && showSketch);
    $('sketchMap').classList.toggle('dim', !sketchVisible);
    $('publishedMap').classList.toggle('dim', !comparing);
    $('grooveMark').classList.toggle('dim', tool !== 'align');
    ['align', 'sketch', 'compare'].forEach(id => { $(`${id}Panel`).hidden = id !== tool; });
    for (const button of tools) button.setAttribute('aria-pressed', String(button.dataset.tool === tool));
    for (const pin of pins) pin.hidden = !tracing;
    const label = tracing ? copy.sketch : comparing ? (showSketch ? copy.compare : copy.published)
      : +opacitySlider.value ? copy.iceOn : copy.uncovered;
    write($('mapMode'), label);
    const complete = showSketch && !date;
    $('sketchNote').classList.toggle('ice-sketch-complete', complete);
    write($('sketchNote'), complete ? copy.completed : showSketch && date ? copy.compareSketch : copy.firstCompare);
  }

  function stopFade() {
    cancelAnimationFrame(frame);
    frame = 0;
    cover.classList.remove('moving');
  }

  function selectTool(next) {
    interruptFade();
    tool = next;
    renderGeology();
    renderMode();
  }

  function percent(value) {
    return text(`${value}%`, `${value}%`);
  }

  function renderOpacity() {
    cover.style.opacity = opacitySlider.value / 100;
    write($('iceOpacityValue'), percent(opacitySlider.value));
  }

  function interruptFade() {
    usedMap = true;
    if (frame) {
      stopFade();
      opacitySlider.value = 0;
      renderOpacity();
    }
  }

  function playFade() {
    stopFade();
    usedMap = true;
    if (reducedMotion.matches) {
      opacitySlider.value = +opacitySlider.value ? 0 : 100;
      renderOpacity();
      renderReplay();
      renderMode();
      return;
    }
    opacitySlider.value = 100;
    renderOpacity();
    cover.classList.add('moving');
    renderMode();
    const start = performance.now();
    function tick(now) {
      const progress = Math.max(0, Math.min(1, (now - start - 700) / 2600));
      opacitySlider.value = Math.round(100 * (1 - progress) ** 2);
      renderOpacity();
      if (progress < 1) frame = requestAnimationFrame(tick);
      else {
        stopFade();
        renderMode();
      }
    }
    frame = requestAnimationFrame(tick);
  }

  function degrees(value) {
    return text(`${value}° / ${value + 180}°`, `${value}° / ${value + 180}°`);
  }

  function renderBearing() {
    const value = +bearing.value;
    const flow = layers.find(button => button.dataset.layer === 'flow').getAttribute('aria-pressed') === 'true';
    const display = degrees(value);
    write($('bearingValue'), display);
    bearing.setAttribute('aria-valuetext', Lab.L(display));
    $('mapBearing').style.transform = `rotate(${value - 90}deg)`;
    write($('bearingNote'), flow ? copy.arrow : copy.line);
  }

  function renderSketch() {
    const x = sliders.map(slider => (+slider.value * 7.6));
    const [a, b, c] = rows;
    const d = `M${x[0]} ${a - 65} L${x[0]} ${a} C${x[0]} ${a + 65} ${x[1]} ${b - 58} ${x[1]} ${b} C${x[1]} ${b + 75} ${x[2] - 30} ${c - 24} ${x[2]} ${c} L${x[2] + 48} ${c + 51}`;
    ['sketchLine', 'sketchHalo'].forEach(id => $(id).setAttribute('d', d));
    for (const [i, pin] of pins.entries()) {
      const slider = sliders[i];
      const value = `${slider.value}%`;
      pin.style.left = value;
      pin.style.top = `${rows[i] / 540 * 100}%`;
      pin.setAttribute('aria-valuenow', slider.value);
      pin.setAttribute('aria-valuetext', value);
      write($(`${slider.id}Value`), percent(slider.value));
      slider.setAttribute('aria-valuetext', value);
    }
  }

  function setSketch(i, value) {
    const slider = sliders[i];
    slider.value = value;
    renderSketch();
  }

  for (const [i, pin] of pins.entries()) {
    const slider = sliders[i];
    pin.setAttribute('aria-valuemin', slider.min);
    pin.setAttribute('aria-valuemax', slider.max);
    let start;
    pin.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      start = {x: event.clientX, value: +slider.value, width: map.getBoundingClientRect().width};
      pin.setPointerCapture(event.pointerId);
    });
    pin.addEventListener('pointermove', event => {
      if (!start || !pin.hasPointerCapture(event.pointerId)) return;
      setSketch(i, Math.round(start.value + (event.clientX - start.x) / start.width * 100));
    });
    pin.addEventListener('lostpointercapture', () => { start = null; });
    pin.addEventListener('keydown', event => {
      const step = event.shiftKey ? 5 : 1;
      const current = +slider.value;
      const next = {
        ArrowLeft: current - step, ArrowDown: current - step,
        ArrowRight: current + step, ArrowUp: current + step,
        Home: slider.min, End: slider.max
      }[event.key];
      if (next == null) return;
      event.preventDefault();
      setSketch(i, next);
    });
    slider.addEventListener('input', renderSketch);
  }

  for (const button of layers) {
    button.addEventListener('click', () => {
      interruptFade();
      const key = button.dataset.layer;
      const detail = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', String(detail));
      $(`${key}Map`).classList.toggle('dim', !detail);
      renderBearing();
      renderMode();
    });
  }
  for (const button of tools) button.addEventListener('click', () => selectTool(button.dataset.tool));
  for (const link of document.querySelectorAll('[data-map-tool]')) {
    link.addEventListener('click', event => {
      event.preventDefault();
      const next = link.dataset.mapTool;
      selectTool(next);
      if (next === 'align') {
        const flow = controls.querySelector('[data-layer="flow"]');
        if (flow.getAttribute('aria-pressed') !== 'true') flow.click();
      }
      $('ice-map').scrollIntoView();
      map.focus({preventScroll: true});
    });
  }
  bearing.addEventListener('input', () => {
    interruptFade();
    renderBearing();
    renderMode();
  });
  opacitySlider.addEventListener('input', () => {
    usedMap = true;
    stopFade();
    renderOpacity();
    renderReplay();
    renderMode();
  });
  $('iceDate').addEventListener('input', event => {
    date = +event.currentTarget.value;
    renderGeology();
    renderMode();
  });
  $('revealIce').addEventListener('click', () => {
    showSketch = true;
    date = 0;
    $('iceDate').value = 0;
    selectTool('compare');
    $('iceDate').focus({preventScroll: true});
  });
  $('replayIce').addEventListener('click', playFade);
  reducedMotion.addEventListener('change', () => {
    stopFade();
    renderMode();
    renderReplay();
  });

  const rockLight = $('rockLight');
  function renderPhoto() {
    photo.style.setProperty('--guide-strength', rockLight.value / 100);
    write($('rockLightValue'), percent(rockLight.value));
  }
  rockLight.addEventListener('input', renderPhoto);

  const swipe = $('iceSwipe');
  const swipeRange = $('iceSwipeRange');
  for (const [index, prefix] of ['swipeEarly', 'swipeLater'].entries()) {
    $(`${prefix}Ice`).setAttribute('d', icePath[index]);
    $(`${prefix}Line`).setAttribute('d', marginPath[index]);
  }
  function renderSwipe() {
    $('swipeClip').setAttribute('width', 760 * swipeRange.value / 100);
    swipe.style.setProperty('--divider', `${swipeRange.value}%`);
    write($('iceSwipeValue'), percent(swipeRange.value));
  }
  function moveDivider(event) {
    const {left, width} = swipe.getBoundingClientRect();
    swipeRange.value = Math.round(100 * (event.clientX - left) / width);
    renderSwipe();
  }
  swipeRange.addEventListener('input', renderSwipe);
  swipe.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    swipe.setPointerCapture(event.pointerId);
    moveDivider(event);
  });
  swipe.addEventListener('pointermove', event => {
    if (swipe.hasPointerCapture(event.pointerId)) moveDivider(event);
  });

  const filmHost = $('iceFilm');
  const filmButton = $('playFilm');
  function closeFilm() {
    filmHost.replaceChildren();
    filmHost.hidden = true;
    write(filmButton, copy.loadFilm);
  }
  function updateFilm(frame) {
    frame.title = Lab.L(copy.film);
    frame.src = `https://www.youtube-nocookie.com/embed/${filmId}?hl=${Lab.lang === 'zh' ? 'zh-CN' : 'en'}`;
  }
  $('playFilm').addEventListener('click', () => {
    if (!filmHost.hidden) return closeFilm();
    const frame = document.createElement('iframe');
    frame.id = 'iceVideoFrame';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    updateFilm(frame);
    frame.allow = 'encrypted-media; fullscreen; picture-in-picture';
    frame.allowFullscreen = true;
    filmHost.append(frame);
    filmHost.hidden = false;
    write(filmButton, copy.closeFilm);
  });
  $('filmDetails').addEventListener('toggle', event => {
    if (!event.currentTarget.open) closeFilm();
  });

  const localText = [...document.querySelectorAll('[data-zh-aria-label], [data-zh-alt]')].flatMap(el =>
    ['aria-label', 'alt'].filter(attr => el.hasAttribute(`data-zh-${attr}`)).map(attr =>
      [el, attr, text(el.getAttribute(attr), el.getAttribute(`data-zh-${attr}`))]));
  const staticText = [...document.querySelectorAll('.ice-hero [data-zh], main [data-zh], main [data-handle]')];
  const navigationText = [...document.querySelectorAll('.lab-nav .links [data-zh], .lab-footer .pn [data-zh]')];
  const smallText = staticText.filter(el => el.matches('a, button, label, summary, span'));
  const headline = document.querySelector('.ice-hero h1');
  const headlinePair = text(
    new DOMParser().parseFromString(headline.dataset.enHtml ?? headline.innerHTML, 'text/html').body.textContent,
    new DOMParser().parseFromString(headline.dataset.zhHtml, 'text/html').body.textContent
  );
  const readoutPair = element => {
    const en = element.dataset.en ?? element.textContent.trim();
    return text(en, element.dataset.zh ?? en);
  };
  const pairs = list => list.flatMap(pair => Object.entries(pair).flatMap(([lang, value]) =>
    Lab.paragraphClips(value, lang).map(clip => [clip, lang])));

  function renderReplay() {
    const hasIce = +opacitySlider.value > 0;
    write($('replayIce'), reducedMotion.matches ? (hasIce ? copy.hideIce : copy.showIce) : copy.replay);
  }

  $('flowMap').classList.add('dim');
  if (reducedMotion.matches) opacitySlider.value = 0;
  const sharedStandard = document.querySelector('.lab-footer > p');
  if (sharedStandard) sharedStandard.hidden = true; // Both standards are translated in the sources section.
  Lab.onLang(() => {
    for (const [el, attribute, pair] of localText) el.setAttribute(attribute, Lab.L(pair));
    for (const el of smallText) el.dataset.readPara = JSON.stringify(Lab.paragraphClips(Lab.L(readoutPair(el)), Lab.lang));
    const voice = document.querySelector('.lab-nav .lab-voice');
    if (voice) {
      voice.title = Lab.L(copy.voice);
      voice.setAttribute('aria-label', voice.title);
    }
    if ($('iceVideoFrame')) updateFilm($('iceVideoFrame'));
    write(filmButton, filmHost.hidden ? copy.loadFilm : copy.closeFilm);
    renderOpacity();
    renderReplay();
    renderGeology();
    renderMode();
    renderBearing();
    renderSketch();
    renderPhoto();
    renderSwipe();
  });

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    if (!reducedMotion.matches && !usedMap) playFade();
  }, {threshold: 0.2});
  observer.observe(map);

  function question(en, zh, answer, options, reasonEn, reasonZh) {
    return {q: text(en, zh), answer, options: options.map(([e, z]) => text(e, z)), explain: text(reasonEn, reasonZh)};
  }
  const quiz = [
    question('What cut the fine parallel lines in the Devils Postpile photo?', '魔鬼石柱保护区的照片里，平行的细擦痕是怎么形成的？', 2, [
      ['Rain froze on the rock.', '雨水在岩面上结冰。'], ['Lava ran down the rock.', '熔岩顺着岩面流下。'], ['Rocks dragged by moving ice scratched the bedrock.', '移动的冰带着碎石划过基岩。'], ['Meltwater left a layer of clay.', '冰川融水留下一层黏土。']
    ], 'Rock fragments held in moving ice scrape the rock underneath. They can leave parallel striations.', '冰底夹带的碎石刮擦下方的基岩，留下平行的冰川擦痕。'),
    question('A plain scratch runs northeast–southwest. What does it show by itself?', '一道擦痕呈东北—西南走向。单凭这道擦痕能知道什么？', 1, [
      ['The ice moved northeast.', '冰流向东北。'], ['The ice moved along that axis, toward either end.', '冰沿这条轴移动，可能朝其中任一端。'], ['The ice edge ran along the scratch.', '冰缘沿着擦痕延伸。'], ['The ice moved southwest.', '冰流向西南。']
    ], 'A plain groove has two ends. A separate clue, such as a streamlined hill, can indicate the direction.', '一道普通擦痕有两端。冰流塑造的细长山丘等独立线索，能帮助判断冰流朝哪一端移动。'),
    question('Which map mark best fits a ridge built at the glacier’s front?', '哪个地图符号最适合表示冰川前缘堆成的碎屑垄？', 3, [
      ['Short parallel scratches.', '几条平行的短线。'], ['A broad stippled area.', '带点纹的一大片区域。'], ['A single flow arrow.', '一支冰流箭头。'], ['A toothed line marking an end moraine.', '表示终碛垄的齿状线。']
    ], 'An end moraine is a ridge that follows a former ice margin. The exhibit marks the ridge with small teeth.', '终碛垄沿古冰缘延伸。本课用带小齿的线表示这种垄。'),
    question('A mapped deposit is a mix of clay, sand, and stones left directly by ice. What is it?', '图上的沉积物由冰川直接留下，黏土、沙和石块混在一起。这是什么？', 0, [
      ['Glacial till.', '冰碛物。'], ['Solid bedrock.', '完整的基岩。'], ['Glacier ice.', '冰川里的冰。'], ['Windblown sand.', '风搬运来的沙。']
    ], 'Till is sediment released directly by a glacier. Grains of different sizes often remain mixed.', '冰碛物是冰川直接留下的沉积物。不同大小的颗粒常混在一起。'),
    question('A curved ridge borders a patch of till from the same advance. Where would you sketch the ice edge?', '一道弯曲的垄紧挨着同一次冰川推进留下的冰碛物。冰缘草图应画在哪里？', 2, [
      ['Across the middle of the till.', '穿过冰碛物分布区的中央。'], ['Across the nearest lake.', '穿过最近的湖。'], ['Along the ridge at the outside of the till.', '沿冰碛物分布区外缘的垄线。'], ['Along the nearest flow arrow.', '沿最近的冰流箭头。']
    ], 'The end moraine marks the front, and matching till shows which side had ice.', '终碛垄标出冰川前缘。同一时期的冰碛物显示哪一侧曾有冰川覆盖。'),
    question('Between the two Wisconsin maps, what happened near Madison?', '对比两期威斯康星州地图，麦迪逊附近发生了什么变化？', 0, [
      ['The margin drew back northeast.', '冰缘向东北退缩。'], ['The margin moved farther southwest.', '冰缘继续向西南推进。'], ['The old till vanished.', '较早留下的冰碛物消失了。'], ['The margin stayed in the same place.', '冰缘停在原处。']
    ], 'About 1,500 years separate these estimates. The younger Green Bay Lobe edge is closer to Green Lake.', '两次重建的年代约相隔 1,500 年。较晚的格林贝冰舌前缘更靠近格林湖。'),
    question('What do moraines and till near Madison tell us about the past?', '麦迪逊附近的冰碛垄和冰碛物，说明过去当地的气候怎样？', 3, [
      ['The exact average temperature.', '当时的准确平均气温。'], ['The snowfall in a specific winter.', '某个冬天的具体降雪量。'], ['The number of years each ridge took to form.', '每道垄形成所需的年数。'], ['Conditions once allowed thick ice to build and last.', '当时的条件曾允许厚冰层积累并长期存在。']
    ], 'The deposits record former ice. Temperature estimates require other evidence, such as pollen.', '这些沉积物记录了冰川曾经存在。估算过去的气温还需要花粉等其他证据。'),
    question('Why do the survey maps give approximate ice margins?', '为什么调查图上的冰缘位置只能是大致估计？', 1, [
      ['The rocks have no geographic location.', '岩石没有地理位置。'], ['Some sections have fewer dated deposits or mapped ridges.', '有些地段的测年数据或已绘出的冰碛垄较少。'], ['A glacier leaves the same deposits everywhere.', '冰川各处留下的沉积物都一样。'], ['The present lake shores show every former edge.', '现在的湖岸标出了过去每一期冰缘。']
    ], 'Geologists connect clues between sites. More independent observations can narrow the range of possible positions.', '地质学家把不同地点的线索联系起来。独立证据越多，冰缘的可能位置就越容易缩小。')
  ];

  const quizHost = $('iceQuiz');
  Lab.quiz(quizHost, quiz, {count: quiz.length});
  const progress = (n, lang) => Lab.UI.q[lang].replace('{n}', n).replace('{t}', quiz.length);
  const score = (n, lang) => Lab.UI.done[lang].replace('{s}', n).replace('{t}', quiz.length);
  const quizStatus = quiz.flatMap(item => [item.q, ...item.options, item.explain, text(
    Lab.UI.wrong.en + item.options[item.answer].en,
    Lab.UI.wrong.zh + item.options[item.answer].zh
  )]);
  quizStatus.push(Lab.UI.right, Lab.UI.nextQ, Lab.UI.again);
  for (let n = 0; n <= quiz.length; n++) {
    quizStatus.push(text(score(n, 'en'), score(n, 'zh')));
    if (n) quizStatus.push(text(progress(n, 'en'), progress(n, 'zh')));
  }
  function readQuizStatus() {
    const question = quizHost.querySelector('.qtext');
    const status = question.firstElementChild;
    if (status) {
      delete status.dataset.noread;
      status.dataset.quizStatus = '';
    }
    function annotate(el, value) {
      if (!value) { delete el.dataset.readPara; return; }
      el.dataset.readPara = JSON.stringify(Lab.paragraphClips(value, Lab.lang));
      el.lang = Lab.lang;
    }
    const questionCopy = question.cloneNode(true);
    questionCopy.querySelectorAll('[data-quiz-status],rt,rp').forEach(el => el.remove());
    annotate(question, questionCopy.textContent.trim());
    for (const el of quizHost.querySelectorAll('.feedback, .qnext, [data-quiz-status]')) {
      const copy = el.cloneNode(true);
      copy.querySelectorAll('rt,rp').forEach(node => node.remove());
      annotate(el, copy.textContent.trim());
    }
  }
  const quizFocus = selector => {
    const el = quizHost.querySelector(selector);
    el.tabIndex = -1;
    el.focus({preventScroll: true});
  };
  // The shared renderer disables a selected option and replaces question nodes between rounds.
  quizHost.addEventListener('click', event => {
    if (event.target.closest('.opt') && quizHost.querySelector('.feedback').textContent) quizFocus('.feedback');
    if (event.target.closest('.qnext')) quizFocus('.qtext');
  });
  new MutationObserver(readQuizStatus).observe(quizHost, {childList: true, subtree: true, characterData: true});
  readQuizStatus();
  if (Lab.collectAll) Lab.registerPool(pairs(quizStatus));
  Lab.readAll?.(() => pairs([
    ...Object.values(copy), ...[...staticText, ...navigationText].map(readoutPair), headlinePair,
    ...localText.map(([, , pair]) => pair),
    ...Array.from({length: 36}, (_, i) => degrees(i * 5)),
    ...Array.from({length: 101}, (_, i) => percent(i))
  ]));
})();
