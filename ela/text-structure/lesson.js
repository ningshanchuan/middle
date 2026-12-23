(() => {
  'use strict';
  const { o, structures, readings, rebuilds, photos, videos, sources } = window.TextStructure;
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const L = Lab.L;
  const escape = text => String(text).replace(/[&<>"]/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' })[ch]);
  const t = pair => escape(L(pair));
  const signals = pair => t(pair).replace(/\[\[(.*?)\]\]/g, '<mark class="ts-signal">$1</mark>');
  const plain = pair => L(pair).replace(/\[\[|\]\]/g, '');
  const panel = (html, i, active, type = 'div', classes = '') =>
    '<' + type + ' class="' + classes + '"' + (i === active ? '' : ' inert aria-hidden="true"') + '>' + html + '</' + type + '>';
  const pick = (selector, index) => {
    [...$(selector).children].forEach((el, i) => {
      el.inert = i !== index;
      if (i === index) el.removeAttribute('aria-hidden');
      else el.setAttribute('aria-hidden', 'true');
    });
  };
  const setButtons = (selector, index) => {
    $$(selector + ' > button').forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  };
  function buttons(selector, labels, selected, activate) {
    const group = $(selector);
    group.innerHTML = labels.map((label, i) =>
      '<button type="button" aria-pressed="' + (i === selected) + '">' + t(label) + '</button>').join('');
    [...group.children].forEach((button, i) => button.onclick = () => activate(i));
  }
  function setRange(range, index, text, output) {
    range.value = index;
    range.setAttribute('aria-valuetext', text);
    if (output) output.textContent = text;
  }
  const diagramNames = [
    o('List the details under the subject.', '在说明对象下面列出它的特征。'),
    o('A timeline reads from first to last.', '时间线按先后读。'),
    o('In a Venn diagram, the overlap shows what both share. The outer parts show differences.', '维恩图用重叠部分表示共同点，用两侧表示不同点。'),
    o('Read from the cause through its effects.', '从原因读到后续结果。'),
    o('Follow the obstacle, the response, and the result.', '依次看难题、应对办法和结果。')
  ];
  function diagram(kind, values) {
    const labels = structures[kind].labels;
    return '<figure class="ts-diagram ts-diagram-' + kind + '"><ol>' +
      values.map((value, i) => '<li><strong>' + t(labels[i]) + '</strong><span>' + t(value) + '</span></li>').join('') +
      '</ol><figcaption>' + t(diagramNames[kind]) + '</figcaption></figure>';
  }
  const passage = sentences => sentences.map(s => '<p>' + signals(s) + '</p>').join('');
  const reptileCaption = o('Left: an American alligator. Right: a saltwater crocodile. Notice their snouts.',
    '左边是美洲短吻鳄。右边是湾鳄。留意它们的吻部。');
  const prettyCaption = photo => '<figcaption><span>' + t(photo) + '</span> <small class="ts-scene-credit" data-noread>' +
    escape(photo.credit) + ' · ' + escape(photo.license) + ' · <a href="' + escape(photo.page) +
    '" target="_blank" rel="noopener">' + t(o('Source', '来源')) + '</a></small></figcaption>';
  function readingScene(key) {
    const group = key === 'alligator' ? [photos.alligator, photos.crocodile] : [photos[key]];
    return '<div class="ts-scene-media">' + group.map(photo =>
      '<div class="ts-scene-photo"><img src="' + escape(photo.src) + '" alt="' + t(photo.title) + '" loading="lazy" decoding="async"></div>').join('') +
      '</div>' + (group.length === 1 ? prettyCaption(group[0]) : '<figcaption><span>' + t(reptileCaption) +
        '</span> <small class="ts-scene-credit" data-noread>' + group.map(photo =>
          '<a href="' + escape(photo.page) + '" target="_blank" rel="noopener">' + escape(photo.credit) + '</a> · ' + escape(photo.license)).join(' · ') +
        '</small></figcaption>');
  }

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const heroRange = $('#bridge-lens');
  const hero = $('#bridge-art');
  const views = [[1.16, 0, 7], [1, 0, 0], [1.14, -5, -5], [1.2, 0, -6], [1, 0, 0]];
  let focus = Number(heroRange.value);
  function updateHero(index) {
    focus = index;
    const [zoom, x, y] = views[index];
    hero.style.setProperty('--bridge-zoom', zoom);
    hero.style.setProperty('--bridge-x', x + '%');
    hero.style.setProperty('--bridge-y', y + '%');
    setRange(heroRange, index, L(structures[index].name));
    pick('#bridge-views', index);
    setButtons('#bridge-stops', index);
  }
  function exploreBridge(index) {
    hero.classList.remove('is-intro');
    updateHero(index);
  }
  heroRange.oninput = () => exploreBridge(Number(heroRange.value));
  hero.classList.add('is-intro');
  hero.addEventListener('animationend', () => hero.classList.remove('is-intro'));

  const readingRange = $('#reading-step');
  const steps = [o('1 · Read', '1 · 通读'), o('2 · Notice clues', '2 · 找线索'),
    o('3 · Map ideas', '3 · 梳理关系'), o('4 · Explain', '4 · 解释结构')];
  let reading = 0;
  function updateReading(index) {
    reading = index;
    const step = Number(readingRange.value);
    setRange(readingRange, step, L(steps[step]), $('#reading-value'));
    pick('#reading-scenes', index);
    pick('#reading-texts', index);
    pick('#reading-maps', index);
    setButtons('#reading-tabs', index);
    const text = $('#reading-texts').children[index];
    text.classList.toggle('ts-show-signals', step > 0);
    $$('p', text).forEach(p => p.classList.toggle('is-reading', step === 2 && !!p.querySelector('mark')));
    const map = $('#reading-maps').children[index];
    $$('li', map).forEach(item => item.classList.toggle('is-traced', step === 2));
    $('.ts-rule', map).classList.toggle('is-explained', step === 3);
  }
  readingRange.oninput = () => updateReading(reading);

  let draft = 1;
  function updateDraft(index) {
    draft = index;
    pick('#bridge-drafts', index);
    pick('#draft-maps', index);
    setButtons('#draft-goals', index);
  }
  function explanation(kind, values, why) {
    const structure = structures[kind];
    return '<h3>' + t(structure.name) + '</h3>' + diagram(kind, values) +
      '<p class="ts-rule">' + t(why) + '</p><p>' + t(structure.rule) + '</p><p>' + t(structure.use) + '</p>';
  }

  const flights = [
    [o('Orville', '奥维尔'), 120, 12, false],
    [o('Wilbur', '威尔伯'), 175, 12, true],
    [o('Orville', '奥维尔'), 200, 15, true],
    [o('Wilbur', '威尔伯'), 852, 59, false]
  ];
  const flightRange = $('#flight-range');
  const flightPlay = $('#flight-play');
  const flightActions = [o('Play all four', '播放四次飞行'), o('Pause flights', '暂停播放')];
  const flightValue = n => L(o('Flight ' + n + ' of 4', '第 ' + n + ' 次，共 4 次'));
  const distance = ([, feet, seconds, approx]) =>
    (approx ? '≈' : '') + L(o(feet + ' ft · ' + seconds + ' s', feet + ' 英尺 · ' + seconds + ' 秒'));
  let flight = 1;
  let flightTimer = null;
  let flightTouched = false;
  function showFlight(n, animate) {
    flight = n;
    setRange(flightRange, n, flightValue(n), $('#flight-value'));
    setButtons('#wright', n - 1);
    $$('.ts-flight-row').forEach((row, i) => {
      row.classList.remove('is-playing');
      if (animate && i === n - 1 && !motion.matches) {
        requestAnimationFrame(() => {
          if (flight === n && row.isConnected) row.classList.add('is-playing');
        });
      }
    });
  }
  function setFlightAction(playing) { flightPlay.textContent = L(flightActions[Number(playing)]); }
  function stopFlights() {
    clearTimeout(flightTimer);
    flightTimer = null;
    setFlightAction(false);
  }
  function browseFlight(n) {
    flightTouched = true;
    stopFlights();
    showFlight(n, true);
  }
  function playFlights(n = 1) {
    showFlight(n, true);
    setFlightAction(true);
    flightTimer = setTimeout(() => n < flights.length ? playFlights(n + 1) : stopFlights(), 1080);
  }
  flightRange.oninput = () => browseFlight(Number(flightRange.value));
  flightPlay.onclick = () => {
    flightTouched = true;
    if (flightTimer === null) playFlights();
    else stopFlights();
  };
  if ('IntersectionObserver' in window) {
    const flightInView = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      flightInView.disconnect();
      if (!flightTouched && !motion.matches) playFlights();
    }, { threshold:.32 });
    flightInView.observe($('#flight-stage'));
  }
  motion.addEventListener('change', () => { if (motion.matches) stopFlights(); });

  const order = rebuilds.map(item => item.sentences.map((_, i) => i));
  const moves = [o('Move sentence up', '上移句子'), o('Move sentence down', '下移句子')];
  const restored = o('Model order restored.', '已恢复示范顺序。');
  const moved = position => o('Sentence moved to position ' + position + '.', '句子已移到第 ' + position + ' 位。');
  let rebuild = 0;
  let drag = null;
  function updateRebuild(index) {
    rebuild = index;
    pick('#rebuild-models', index);
    pick('#rebuild-lists', index);
    setButtons('#rebuild-tabs', index);
  }
  function syncOrder(index) {
    const list = $('#rebuild-lists').children[index];
    const rows = new Map([...list.children].map(row => [Number(row.dataset.sentence), row]));
    order[index].forEach((id, position, sequence) => {
      const row = rows.get(id);
      if (list.children[position] !== row) list.insertBefore(row, list.children[position] || null);
      const [up, down] = $$('button', row);
      up.setAttribute('aria-disabled', String(position === 0));
      down.setAttribute('aria-disabled', String(position === sequence.length - 1));
    });
  }
  function moveSentence(index, id, position, focusButton) {
    const sequence = order[index];
    const from = sequence.indexOf(id);
    if (position === from || position < 0 || position >= sequence.length) return;
    sequence.splice(from, 1);
    sequence.splice(position, 0, id);
    syncOrder(index);
    if (focusButton) focusButton.focus({ preventScroll:true });
    const place = position + 1;
    $('#rebuild-status').textContent = L(moved(place));
  }
  $('#rebuild-reset').onclick = () => {
    order[rebuild] = rebuilds[rebuild].sentences.map((_, i) => i);
    syncOrder(rebuild);
    $('#rebuild-status').textContent = L(restored);
  };
  function bindRebuild(list, index) {
    list.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button || button.getAttribute('aria-disabled') === 'true') return;
      const id = Number(button.closest('li').dataset.sentence);
      moveSentence(index, id, order[index].indexOf(id) + Number(button.dataset.move), button);
    });
    list.addEventListener('dragstart', event => {
      const row = event.target.closest('li');
      if (!row) return;
      drag = row;
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', row.dataset.sentence);
    });
    list.addEventListener('dragover', event => {
      const row = event.target.closest('li');
      if (!row || drag?.parentNode !== list) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
      $$('.is-target', list).forEach(target => target.classList.remove('is-target'));
      if (row !== drag) row.classList.add('is-target');
    });
    const clearDrag = () => {
      drag = null;
      $$('.is-target', list).forEach(row => row.classList.remove('is-target'));
    };
    list.addEventListener('drop', event => {
      const row = event.target.closest('li');
      if (!row || drag?.parentNode !== list) return;
      event.preventDefault();
      const id = Number(drag.dataset.sentence);
      moveSentence(index, id, order[index].indexOf(Number(row.dataset.sentence)));
      clearDrag();
    });
    list.addEventListener('dragend', clearDrag);
  }

  const gallery = $('#gallery');
  const photoItems = Object.values(photos);
  const enlarge = o('Enlarge photo', '放大照片');
  LabPhotos.render(gallery, photoItems, { fold:false });
  function enhanceGallery() {
    $$('.lp-card', gallery).forEach((card, i) => {
      const item = photoItems[i];
      const copy = $('.lp-cap b', card);
      const caption = document.createElement('p');
      caption.className = 'ts-gallery-caption';
      caption.textContent = copy.textContent;
      copy.replaceWith(caption);
      $('.lp-credit', card).setAttribute('data-noread', '');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'ts-zoom';
      button.setAttribute('aria-label', L(enlarge) + ' – ' + L(item.title));
      button.innerHTML = '<span aria-hidden="true">⤢</span>';
      $('.lp-imgwrap', card).append(button);
    });
  }
  enhanceGallery();
  new MutationObserver(enhanceGallery).observe(gallery, { childList:true });
  let mediaReturn = null;
  let currentViewer = null;
  const watchViewer = new MutationObserver(() => markViewer());
  function markViewer() {
    const viewer = $('.lp-view');
    if (!viewer) return;
    $$('.cap small', viewer).forEach(el => el.setAttribute('data-noread', ''));
  }
  new MutationObserver(() => {
    const viewer = $('.lp-view');
    if (viewer === currentViewer) return;
    currentViewer = viewer;
    watchViewer.disconnect();
    if (viewer) {
      markViewer();
      watchViewer.observe(viewer, { childList:true });
      $('.x', viewer).focus({ preventScroll:true });
    } else if (mediaReturn) {
      mediaReturn.focus({ preventScroll:true });
      mediaReturn = null;
    }
  }).observe(document.body, { childList:true });
  gallery.addEventListener('click', event => {
    if (!event.target.closest('a')) mediaReturn = event.target.closest('.lp-card')?.querySelector('.ts-zoom');
  });

  const playVideo = o('Play here', '在这里播放');
  const watchVideo = o('Open on YouTube', '在 YouTube 上观看');
  function renderMedia() {
    $('#videos').innerHTML = videos.map((video, i) =>
      '<article class="ts-card ts-pad ts-video"><h3>' + t(video.title) + '</h3><p>' + t(video) +
      '</p><p class="ts-credit" data-noread>' + escape(video.credit) + ' · ' + escape(video.license) +
      '</p><div class="ts-video-actions"><button type="button" class="ts-button" data-video="' + i +
      '">' + t(playVideo) + '</button><a href="https://www.youtube.com/watch?v=' + video.yt +
      '" target="_blank" rel="noopener">' + t(watchVideo) + '</a></div></article>').join('');
    $$('[data-video]', $('#videos')).forEach(button => button.onclick = () => {
      mediaReturn = button;
      LabPhotos.open(videos[Number(button.dataset.video)]);
    });
    $('#links').innerHTML = sources.map(([url, title, note]) => url === 'https://www.pep.com.cn/products/search/?cid=2,301,440' ? '<div class="linkcard"><b>' + t(title) + '</b><span>' + t(note) + '</span><a href="' + escape(url) + '" target="_blank" rel="noopener">' + t(o('PEP textbook directory', '人教社教材目录')) + '</a></div>' : '<a class="linkcard" href="' + escape(url) +
      '" target="_blank" rel="noopener"><b>' + t(title) + '</b><span>' + t(note) + '</span></a>').join('');
  }
  function render() {
    $('#bridge-views').innerHTML = structures.map((s, i) =>
      panel('<span class="ts-kicker">' + t(s.name) + '</span><h3>' + t(s.view) + '</h3><p>' + t(s.clip) + '</p>', i, focus)).join('');
    buttons('#bridge-stops', structures.map(s => s.name), focus, exploreBridge);
    updateHero(focus);

    $('#reading-scenes').innerHTML = readings.map((r, i) => panel(readingScene(r.photo), i, reading, 'figure', 'ts-scene')).join('');
    $('#reading-texts').innerHTML = readings.map((r, i) => panel(passage(r.sentences), i, reading)).join('');
    $('#reading-maps').innerHTML = readings.map((r, i) => panel(explanation(r.kind, r.map, r.why), i, reading)).join('');
    buttons('#reading-tabs', readings.map(r => r.title), reading, updateReading);
    updateReading(reading);

    $('#bridge-drafts').innerHTML = structures.map((s, i) =>
      panel('<h3>' + t(s.goal) + '</h3>' + passage(s.bridge), i, draft, 'article', 'ts-show-signals')).join('');
    $('#draft-maps').innerHTML = structures.map((s, i) => panel(explanation(i, s.map, s.why), i, draft)).join('');
    buttons('#draft-goals', structures.map(s => s.goal), draft, updateDraft);
    updateDraft(draft);

    $('#wright').innerHTML = flights.map((record, i) => '<button type="button" class="ts-flight-row" style="--distance:' + (record[1] / 852 * 100) +
      '%"><span>' + (i + 1) + ' · ' + t(record[0]) + '</span><span class="ts-flight-track" aria-hidden="true"><i></i></span><span>' +
      escape(distance(record)) + '</span></button>').join('');
    $$('.ts-flight-row').forEach((row, i) => row.onclick = () => browseFlight(i + 1));
    showFlight(flight, false);
    setFlightAction(flightTimer !== null);

    $('#rebuild-models').innerHTML = rebuilds.map((r, i) => panel('<p>' + t(structures[r.kind].name) +
      ' · ' + t(r.why) + '</p>', i, rebuild, 'div', 'ts-rebuild-model')).join('');
    $('#rebuild-lists').innerHTML = rebuilds.map((r, i) => panel(order[i].map(id =>
      '<li draggable="true" data-sentence="' + id + '"><p>' + signals(r.sentences[id]) + '</p><div>' +
      [-1, 1].map((dir, j) => '<button type="button" class="ts-button" data-move="' + dir + '" aria-label="' + t(moves[j]) +
        '"><span aria-hidden="true">' + (dir < 0 ? '↑' : '↓') + '</span></button>').join('') + '</div></li>').join(''),
    i, rebuild, 'ol', 'ts-order')).join('');
    [...$('#rebuild-lists').children].forEach((list, i) => { syncOrder(i); bindRebuild(list, i); });
    buttons('#rebuild-tabs', rebuilds.map(r => r.title), rebuild, updateRebuild);
    updateRebuild(rebuild);
    renderMedia();
  }
  render();
  Lab.onLang(render);

  Lab.registerPool(() => {
    const lang = Lab.lang;
    const controls = [enlarge, playVideo, watchVideo, restored, ...moves, ...steps, ...flightActions, ...flights.map((_, i) => moved(i + 1))];
    const data = [...controls, ...diagramNames, ...structures.flatMap(s => [s.name, s.goal, s.rule, s.use,
      s.view, s.clip, s.why, ...s.labels, ...s.bridge, ...s.map]),
    ...readings.flatMap(r => [r.title, r.why, ...r.sentences, ...r.map]),
    ...rebuilds.flatMap(r => [r.title, r.why, ...r.sentences]),
    reptileCaption, ...photoItems.flatMap(photo => [photo.title, photo]), ...videos.flatMap(video => [video.title, video]),
    ...sources.flatMap(([, title, note]) => [title, note])];
    const extra = $$('main [data-zh], main [data-zh-html], main [data-zh-placeholder]')
      .filter(node => !node.closest('[data-noread]'))
      .map(node => {
        const copy = node.cloneNode(true);
        $$('rt, rp, [data-noread]', copy).forEach(el => el.remove());
        return node.placeholder || copy.textContent.trim();
      });
    return [...data.map(plain), ...extra,
      ...flights.flatMap((record, i) => [flightValue(i + 1), L(record[0]) + ' ' + distance(record)])]
      .filter(Boolean).map(text => [text, lang]);
  });
})();
