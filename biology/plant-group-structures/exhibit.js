(() => {
  'use strict';
  const { words: w, specimens, views, field } = PlantNotes;
  const { $, $$, L } = Lab;
  const mediaPath = 'plant-group-structures/';
  const coverIds = ['moss', 'fern', 'pine', 'apple'];
  const specimenIds = [...coverIds, 'algae'];
  const languageRows = items => items.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  const staticText = [
    ...$$('.plant-page [data-zh], .plant-page [data-zh-html]'),
    ...$$('[data-zh]', $('#plant-footer-links').content)
  ].map(el => {
    const zh = document.createElement('template');
    zh.innerHTML = el.dataset.zhHtml ?? el.dataset.zh;
    return w(el.dataset.en ?? el.textContent.trim(), zh.content.textContent.trim());
  });
  const ui = {
    lens: w('Hand lens', '手持放大镜'),
    trays: w('Specimens', '标本选择'),
    title: w('Comparing Plant Groups', '比较植物的类群'),
    description: w('Watch fern spores launch. Use features you can see on the specimens to identify plant groups.', '观察蕨怎样弹射孢子，再根据标本上能看到的特征辨认植物类群。'),
    pin: w('＋ Save this clue', '＋ 收藏这条线索'),
    pinned: w('Clue saved.', '已收藏这条线索。'),
    unpinned: w('Clue removed.', '已移除这条线索。'),
    complete: w('★ All five specimens recorded.', '★ 五份标本的证据都已记录。'),
    counts: Array.from({ length: 5 }, (_, n) => w(`${n} of 5 specimens recorded`, `已记录 ${n} / 5 份标本`)),
    compare: w('Comparison tray', '对照标本盘'),
    curriculum: w('Curriculum · PEP Grade 7, Algae and Plant Groups · Georgia Science S7L1a', '课程对应 · 人教版七年级上册《藻类与植物的类群》 · 佐治亚州科学 S7L1a'),
    play: w('▶ Play', '▶ 播放'),
    pause: w('Ⅱ Pause', 'Ⅱ 暂停'),
    replay: w('↺ Replay', '↺ 重播'),
    phases: [
      w('Water leaves the band', '环带中的水分蒸发'),
      w('The case opens', '孢子囊张开'),
      w('Snap! Spores take flight', '环带回弹，孢子飞出'),
      w('The band slowly closes', '环带慢慢合拢')
    ]
  };

  const play = $('#playSpore');
  const timeInput = $('#sporeTime');
  const drawSpore = PlantArt.panel($('#sporeCanvas'), PlantArt.spore, 480, 252);
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const launchDuration = 4750;
  let elapsed = motionPreference.matches ? launchDuration * .67 : 0;
  let playing = false;
  let tickId = null;
  let origin = 0;
  let lastPercent = -1;
  let lastPhase = -1;

  function drawLaunch() {
    const fraction = elapsed / launchDuration;
    const percent = Math.round(fraction * 100);
    const phase = fraction < .17 ? 0 : fraction < .54 ? 1 : fraction < .85 ? 2 : 3;
    drawSpore(fraction);
    if (percent !== lastPercent) {
      timeInput.value = percent;
      timeInput.setAttribute('aria-valuetext', `${percent}%`);
      $('#sporeValue').textContent = `${percent}%`;
      lastPercent = percent;
    }
    if (phase !== lastPhase) {
      $('#sporePhase').textContent = L(ui.phases[phase]);
      lastPhase = phase;
    }
  }

  function refreshPlay() {
    play.textContent = L(playing ? ui.pause : elapsed === launchDuration ? ui.replay : ui.play);
  }

  function pause() {
    if (tickId !== null) cancelAnimationFrame(tickId);
    playing = false;
    tickId = null;
    refreshPlay();
  }

  function tick(now) {
    elapsed = Math.min(launchDuration, now - origin);
    drawLaunch();
    if (elapsed >= launchDuration) pause();
    else tickId = requestAnimationFrame(tick);
  }

  function start() {
    if (elapsed === launchDuration) elapsed = 0;
    playing = true;
    origin = performance.now() - elapsed;
    tickId = requestAnimationFrame(tick);
    refreshPlay();
  }

  play.addEventListener('click', () => playing ? pause() : start());
  timeInput.addEventListener('input', () => {
    elapsed = Number(timeInput.value) / 100 * launchDuration;
    pause();
    drawLaunch();
  });
  motionPreference.addEventListener('change', e => {
    if (e.matches) pause();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  });

  function canvasFor(parent, description) {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-labelledby', description);
    parent.append(canvas);
    return canvas;
  }
  function control(host, tag, text, action) {
    const element = document.createElement(tag);
    if (tag === 'button') element.type = 'button';
    const label = document.createElement('span');
    element.append(label);
    host.append(element);
    element.addEventListener('click', action);
    return { element, label, text };
  }
  function localize({ label, text }) {
    label.textContent = L(text);
  }

  const photo = $('#benchPhoto');
  const stage = $('#benchStage');
  const lens = $('#handLens');
  const model = $('#cutModel');
  const cutInput = $('#cutRange');
  const cutHint = $('#cutHint');
  const pin = $('#pinEvidence');
  const drawModel = PlantArt.panel(canvasFor(model, 'detailTitle detailLabels'), PlantArt.specimen);
  let active = 'fern';
  let lensPosition = [...specimens.fern.focus];

  function renderLens() {
    if (!photo.naturalWidth) return;
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const imageScale = Math.max(width / photo.naturalWidth, height / photo.naturalHeight);
    const fitWidth = photo.naturalWidth * imageScale;
    const fitHeight = photo.naturalHeight * imageScale;
    const [x, y] = lensPosition;
    const left = width * x;
    const top = height * y;
    const magnification = 2.2;
    lens.style.left = `${left}px`;
    lens.style.top = `${top}px`;
    lens.style.backgroundImage = `url("${photo.getAttribute('src')}")`;
    lens.style.backgroundSize = `${fitWidth * magnification}px ${fitHeight * magnification}px`;
    lens.style.backgroundPosition = `${lens.clientWidth / 2 - (left + (fitWidth - width) / 2) * magnification}px ${lens.clientHeight / 2 - (top + (fitHeight - height) / 2) * magnification}px`;
  }

  function placeLens(x, y) {
    const photoWidth = 1 - Number(cutInput.value) / 100;
    const marginX = (lens.offsetWidth / 2 + 5) / stage.clientWidth;
    const marginY = (lens.offsetHeight / 2 + 5) / stage.clientHeight;
    const covered = photoWidth < 2 * marginX;
    lens.inert = covered;
    lens.style.visibility = covered ? 'hidden' : '';
    cutHint.hidden = !covered;
    if (covered) return;
    lensPosition = [
      Math.max(marginX, Math.min(photoWidth - marginX, x)),
      Math.max(marginY, Math.min(1 - marginY, y))
    ];
    renderLens();
  }

  function dragLens(event) {
    const bounds = stage.getBoundingClientRect();
    placeLens((event.clientX - bounds.left) / bounds.width, (event.clientY - bounds.top) / bounds.height);
  }

  lens.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    lens.setPointerCapture(e.pointerId);
  });
  lens.addEventListener('pointermove', e => {
    if (!lens.hasPointerCapture(e.pointerId)) return;
    dragLens(e);
  });
  lens.addEventListener('click', e => {
    if (e.detail === 0) placeLens(...specimens[active].focus);
  });
  stage.addEventListener('click', e => {
    const bounds = stage.getBoundingClientRect();
    if (e.target === photo && e.clientX - bounds.left < bounds.width * (1 - Number(cutInput.value) / 100)) dragLens(e);
  });
  const directions = { ArrowLeft: [-.035, 0], ArrowRight: [.035, 0], ArrowUp: [0, -.055], ArrowDown: [0, .055] };
  lens.addEventListener('keydown', e => {
    const delta = directions[e.key];
    if (!delta) return;
    e.preventDefault();
    placeLens(lensPosition[0] + delta[0], lensPosition[1] + delta[1]);
  });
  photo.addEventListener('load', renderLens);
  new ResizeObserver(() => placeLens(...lensPosition)).observe(stage);

  function renderCut() {
    const percent = Number(cutInput.value);
    stage.style.setProperty('--cut', `${percent}%`);
    $('#cutValue').textContent = `${percent}%`;
    model.setAttribute('aria-hidden', String(percent === 0));
    cutInput.setAttribute('aria-valuetext', `${percent}%`);
    placeLens(...lensPosition);
  }
  cutInput.addEventListener('input', renderCut);

  const coverControls = coverIds.map(id => {
    const specimen = specimens[id];
    const controlView = control($('#coverTrays'), 'a', specimen.name, () => selectSpecimen(id));
    controlView.element.href = '#specimens';
    const image = document.createElement('img');
    image.src = mediaPath + id + '.jpg';
    image.alt = '';
    controlView.element.prepend(image);
    return controlView;
  });

  const benchControls = specimenIds.map(id => ({
    id,
    ...control($('#specimenTabs'), 'button', specimens[id].name, () => {
      if (id !== active) selectSpecimen(id);
    })
  }));

  function selectSpecimen(id) {
    active = id;
    pinStatus = null;
    lensPosition = [...specimens[id].focus];
    photo.src = mediaPath + id + '.jpg';
    cutInput.value = 0;
    renderCut();
    renderLens();
    drawModel(id);
    renderSpecimen();
  }

  function renderSpecimen() {
    const specimen = specimens[active];
    photo.alt = L(specimen.alt);
    lens.setAttribute('aria-label', L(ui.lens));
    $('#specimenTabs').setAttribute('aria-label', L(ui.trays));
    $('#detailTitle').textContent = L(specimen.group);
    $('#detailText').textContent = L(specimen.text);
    const credit = $('#benchCredit');
    credit.href = specimen.photo.url;
    credit.textContent = L(specimen.photo.credit);
    $('#detailLabels').replaceChildren(...specimen.labels.map((text, i) => {
      const li = document.createElement('li');
      const index = document.createElement('b');
      index.textContent = i + 1;
      li.append(index, L(text));
      return li;
    }));
    benchControls.forEach(button => button.element.setAttribute('aria-pressed', String(button.id === active)));
    pin.textContent = L(ui.pin);
    pin.setAttribute('aria-pressed', String(pins.has(active)));
    $('#benchStatus').textContent = L(pinStatus ?? (pins.has(active) ? ui.pinned : null));
    $('#boardLink').hidden = pins.size === 0;
  }

  $('#readSpecimen').addEventListener('click', () => {
    Lab.speak(L(specimens[active].text));
  });

  const branchWords = {
    seeds: w('Produces seeds', '产生种子'),
    spores: w('No seeds · releases spores', '无种子 · 释放孢子'),
    tissue: w('Has vascular tissue', '有输导组织'),
    noTissue: w('Lacks vascular tissue', '无输导组织'),
    exposed: w('Seeds develop without fruit', '种子外没有果实包被'),
    enclosed: w('Seeds inside fruit', '种子在果实里')
  };
  const tips = {
    exposed: ['pine'],
    enclosed: ['apple'],
    noTissue: ['moss']
  };
  const seedFirst = {
    seeds: { exposed: tips.exposed, enclosed: tips.enclosed },
    spores: { noTissue: tips.noTissue, tissue: ['fern'] }
  };
  const tissueFirst = {
    noTissue: tips.noTissue,
    tissue: { spores: ['fern'], seeds: seedFirst.seeds }
  };
  const keyOrders = { seeds: seedFirst, tissue: tissueFirst };
  const pins = new Set();
  const pinControls = new Map();
  let pinStatus = null;
  let traced = 'fern';
  let fieldActive = 'maidenhair';
  const keyControls = specimenIds.map(id => ({
    id,
    ...control($('#keyChoices'), 'button', specimens[id].name, () => showPath(id))
  }));

  function drawTree(branches) {
    const list = document.createElement('ul');
    let lit = false;
    for (const [key, children] of Object.entries(branches)) {
      const item = document.createElement('li');
      const caption = document.createElement('span');
      caption.className = 'key-node';
      caption.textContent = L(branchWords[key]);
      item.append(caption);
      let onRoute;
      if (Array.isArray(children)) {
        const [id] = children;
        const leaf = document.createElement('span');
        leaf.className = 'key-node leaf';
        leaf.textContent = L(specimens[id].group);
        item.append(leaf);
        onRoute = id === traced;
        leaf.classList.toggle('lit', onRoute);
      } else {
        const child = drawTree(children);
        item.append(child.list);
        onRoute = child.lit;
      }
      caption.classList.toggle('lit', onRoute);
      lit ||= onRoute;
      list.append(item);
    }
    return { list, lit };
  }

  function renderKey() {
    const tree = $('#keyTree');
    const tray = document.createElement('p');
    tray.className = traced === 'algae' ? 'key-node comparison-node lit' : 'key-node comparison-node';
    tray.textContent = L(comparison);
    tree.replaceChildren(drawTree(keyOrders[$('#keyOrder').value]).list, tray);
    const progress = L(pins.size === specimenIds.length ? ui.complete : ui.counts[pins.size]);
    const landRoute = traced === 'algae' ? '' : L(routeText($('#keyOrder').value, traced));
    const outcome = L(specimens[traced].conclusion);
    $('#pinEmpty').hidden = pins.size > 0;
    if ($('#pinProgress').textContent !== progress) $('#pinProgress').textContent = progress;
    $('#keyOutcome').textContent = [outcome, landRoute].filter(Boolean).join('\n');
    keyControls.forEach(button => button.element.setAttribute('aria-pressed', String(button.id === traced)));
    for (const [id, button] of pinControls) {
      localize(button);
      button.element.setAttribute('aria-pressed', String(id === traced));
    }
    renderFieldRoute();
  }

  function showPath(id) {
    traced = id;
    renderKey();
  }

  pin.addEventListener('click', () => {
    if (pins.has(active)) {
      pins.delete(active);
      pinStatus = ui.unpinned;
      pinControls.get(active).element.remove();
      pinControls.delete(active);
      renderSpecimen();
      renderKey();
      return;
    }
    const id = active;
    pins.add(id);
    pinStatus = ui.pinned;
    pinControls.set(id, control($('#keyPins'), 'button', specimens[id].evidence, () => showPath(id)));
    renderSpecimen();
    showPath(id);
  });
  $('#boardLink').addEventListener('click', () => {
    const board = $('#pinBoard');
    board.open = true;
    requestAnimationFrame(() => $('summary', board).focus({ preventScroll: true }));
  });
  $('#keyOrder').addEventListener('change', renderKey);
  $('#readClue').addEventListener('click', () => {
    Lab.speak(L(specimens[traced].conclusion));
  });

  const fieldCanvas = canvasFor($('#fieldArt'), 'fieldClue');
  const drawField = PlantArt.panel(fieldCanvas, PlantArt.specimen, 480, 252);
  const fieldControls = Object.entries(field).map(([id, sample]) => ({
    id,
    ...control($('#fieldButtons'), 'button', sample.title, () => {
      fieldActive = id;
      renderField();
      renderFieldRoute();
    })
  }));
  function renderField() {
    $('#fieldClue').textContent = L(field[fieldActive].clue);
    fieldControls.forEach(button => button.element.setAttribute('aria-pressed', String(button.id === fieldActive)));
    drawField(fieldActive);
  }

  function routeThrough(branches, target) {
    for (const [term, next] of Object.entries(branches)) {
      if (Array.isArray(next)) {
        if (next[0] === target) return [branchWords[term], specimens[target].group];
      } else {
        const rest = routeThrough(next, target);
        if (rest) return [branchWords[term], ...rest];
      }
    }
    return null;
  }

  function routeText(order, target) {
    const steps = routeThrough(keyOrders[order], target);
    return w(steps.map(step => step.en).join(' → '), steps.map(step => step.zh).join(' → '));
  }

  function renderFieldRoute() {
    $('#fieldRoute').textContent = L(routeText($('#keyOrder').value, field[fieldActive].target));
  }

  const comparison = w(
    `${ui.compare.en} · ${specimens.algae.name.en}`,
    `${ui.compare.zh} · ${specimens.algae.name.zh}`
  );
  let galleryActive = views[0];
  const galleryImage = $('#galleryPhoto');
  const galleryZoom = $('#galleryZoom');
  const galleryControls = views.map(view => {
    const button = control($('#galleryChoices'), 'button', view.title, () => {
      if (view === galleryActive) return;
      galleryActive = view;
      galleryZoom.value = 100;
      renderZoom();
      renderGallery();
    });
    const thumbnail = document.createElement('img');
    thumbnail.src = mediaPath + view.id + '.jpg';
    thumbnail.alt = '';
    thumbnail.loading = 'lazy';
    button.element.prepend(thumbnail);
    return { id: view.id, ...button };
  });

  function renderZoom() {
    const zoom = Number(galleryZoom.value);
    galleryImage.style.setProperty('--zoom', zoom / 100);
    galleryZoom.setAttribute('aria-valuetext', `${zoom}%`);
    $('#galleryValue').textContent = `${zoom}%`;
  }
  galleryZoom.addEventListener('input', renderZoom);

  function renderGallery() {
    galleryImage.src = mediaPath + galleryActive.id + '.jpg';
    galleryImage.alt = L(galleryActive.alt);
    $('#galleryCaption').textContent = L(galleryActive.caption);
    const credit = $('#galleryCredit');
    credit.href = galleryActive.photo.url;
    credit.textContent = L(galleryActive.photo.credit);
    galleryControls.forEach(button => button.element.setAttribute('aria-pressed', String(button.id === galleryActive.id)));
  }

  Lab.readAll(() => languageRows([
    ...staticText,
    ...$$('[data-nav]').map(el => w(el.dataset.nav, el.dataset.navZh)),
    ...Object.values(ui).flat(),
    ...Object.values(branchWords),
    comparison,
    ...[110, 120, 130, 140, 150, 160, 170, 180, 190, 200].map(zoom => w(`${zoom}%`, `${zoom}%`)),
    ...Array.from({ length: 101 }, (_, i) => w(`${i}%`, `${i}%`)),
    ...Object.values(specimens).flatMap(s => [
      s.name, s.group, s.alt, s.text, s.evidence, s.conclusion, s.photo.credit,
      ...s.labels.flatMap((label, i) => [label, w(`${i + 1} ${label.en}`, `${i + 1}${label.zh}`)])
    ]),
    ...views.flatMap(view => [view.title, view.alt, view.caption, view.photo.credit]),
    ...Object.values(field).flatMap(sample => [sample.title, sample.clue]),
    ...coverIds.flatMap(id => Object.keys(keyOrders).map(order => routeText(order, id)))
  ]));

  Lab.onLang(() => {
    [...coverControls, ...benchControls, ...keyControls, ...fieldControls, ...galleryControls].forEach(localize);
    renderGallery();
    lastPhase = -1;
    drawLaunch();
    refreshPlay();
    renderSpecimen();
    renderKey();
    renderField();
    $('meta[name="description"]').content = L(ui.description);
    document.title = `${L(ui.title)} · ${L(Lab.UI.home)}`;
    $('.lab-nav .home')?.setAttribute('aria-label', L(Lab.UI.home));
    $$('.lab-lang button').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang));
    });
    const curriculum = $('.lab-footer > p');
    if (curriculum) curriculum.textContent = L(ui.curriculum);
  });
  Lab.ready(() => {
    const footer = $('.lab-footer');
    if (footer && !$('.pn', footer)) {
      footer.prepend($('#plant-footer-links').content.cloneNode(true));
    }
    const crumb = $('.lab-nav .crumb');
    if (crumb && !$('.t', crumb)) {
      const item = document.createElement('span');
      item.className = 't';
      const name = document.createElement('span');
      name.textContent = ui.title.en;
      name.dataset.zh = ui.title.zh;
      item.append(' / ', name);
      crumb.append(item);
    }
    selectSpecimen('fern');
    if (!motionPreference.matches && !document.hidden) start();
  });
})();
