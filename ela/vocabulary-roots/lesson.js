(() => {
  'use strict';

  const { o, PARTS, WORDS, SOUND, CARRY, DECODER, CASES, ORIGINS, GUIDE, ROLES, BENCH_COPY, MEDIA, QUIZ, SORT } = VocabularyRoots;
  const { $, $$, L } = Lab;
  const esc = text => String(text).replace(/[&<>"]/g, character => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' })[character]);
  const tr = value => esc(L(value));
  const language = () => Lab.lang;
  const pct = number => number.toFixed(Number.isInteger(number) ? 0 : 2) + '%';

  function setView(root, index) {
    Array.from(root.children).forEach((view, i) => {
      view.toggleAttribute('inert', i !== index);
      view.setAttribute('aria-hidden', String(i !== index));
    });
  }

  function viewStack(selector, items, markup, getCurrent) {
    const root = $(selector);
    Lab.onLang(() => {
      root.innerHTML = items.map(item => '<div class="view">' + markup(item) + '</div>').join('');
      setView(root, getCurrent());
    });
    Lab.registerPoolBlocks(() => root, items, (copy, item) => { copy.innerHTML = markup(item); });
    return index => setView(root, index);
  }

  function setChoice(root, index) {
    Array.from(root.children).forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  }

  function buttons(root, items, label, draw, getCurrent) {
    root.innerHTML = items.map((item, i) => '<button type="button" class="roots-button" data-index="' + i + '"></button>').join('');
    root.addEventListener('click', event => {
      const button = event.target.closest('[data-index]');
      if (!button) return;
      const index = Number(button.dataset.index);
      setChoice(root, index);
      draw(index);
    });
    Lab.onLang(() => {
      Array.from(root.children).forEach((button, i) => { button.innerHTML = label(items[i], i); });
      setChoice(root, getCurrent());
    });
  }

  function selectFrom(root, items, label, onChange) {
    root.addEventListener('change', () => onChange(Number(root.value)));
    Lab.onLang(() => {
      const index = Math.max(root.selectedIndex, 0);
      root.innerHTML = items.map((item, i) => '<option value="' + i + '">' + esc(label(item)) + '</option>').join('');
      root.selectedIndex = index;
    });
  }

  function soundMarkup(item) {
    return '<h2 class="sound-word" lang="en">' + item.left + '<mark>phon</mark>' + item.right + '</h2>' +
      '<p class="sound-form">' + tr(item.form) + '</p><p>' + tr(item.scene) + '</p>';
  }

  let soundIndex = 0;
  const sound = $('#sound-exhibit');
  const wave = $('.sound-wave', sound);
  wave.innerHTML = Array.from({length: 49}, (_, i) =>
    '<span style="--i:' + i + ';--delay:' + (i * -.043) + 's"></span>').join('');
  const showSound = viewStack('#sound-views', SOUND, soundMarkup, () => soundIndex);
  // The buttons retain the same DOM nodes, including keyboard focus, as their text changes.
  buttons($('#sound-choices'), SOUND, item => '<span lang="en">' + item.word + '</span>', index => {
    soundIndex = index;
    sound.dataset.sound = String(index);
    showSound(index);
  }, () => soundIndex);

  const motion = $('#sound-motion');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const pauseText = o('Pause motion','暂停动画');
  const resumeText = o('Resume motion','继续播放动画');
  let paused = false;
  function updateMotion() {
    sound.classList.toggle('paused', paused);
    motion.textContent = L(paused ? resumeText : pauseText);
    motion.disabled = reduceMotion.matches;
  }
  motion.addEventListener('click', () => { paused = !paused; updateMotion(); });
  reduceMotion.addEventListener('change', updateMotion);
  Lab.onLang(updateMotion);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { sound.classList.toggle('offscreen', !entry.isIntersecting); }).observe(sound);
  }

  const roleNames = { prefix:ROLES.pre, root:ROLES.root, suffix:ROLES.suf };
  function carryMarkup(item) {
    const diagram = item.parts.map(([part, role, gloss]) =>
      '<div class="word-part ' + role + '"><dt lang="en">' + part + '</dt><dd>' +
      tr(roleNames[role]) + ' · ' + tr(gloss) + '</dd></div>').join('');
    return '<h3 class="demo-word" lang="en">' + item.word + '</h3><dl class="word-diagram">' + diagram +
      '</dl><p><b>' + tr(item.meaning) + '</b> ' + tr(item.scene) + '</p>';
  }

  let carryIndex = 0;
  const showCarry = viewStack('#carry-views', CARRY, carryMarkup, () => carryIndex);
  buttons($('#carry-choices'), CARRY, item => '<span lang="en">' + item.word + '</span>', index => {
    carryIndex = index;
    $('#carry-track').dataset.direction = String(index + 1);
    showCarry(index);
  }, () => carryIndex);

  let guideIndex = 0;
  function guideMarkup(item) {
    return '<h4>' + tr(item.title) + '</h4><ul>' +
      item.points.map(text => '<li>' + tr(text) + '</li>').join('') + '</ul>';
  }
  const showGuide = viewStack('#guide-views', GUIDE, guideMarkup, () => guideIndex);
  buttons($('#guide-choices'), GUIDE, item => tr(item.title), index => {
    guideIndex = index;
    showGuide(index);
  }, () => guideIndex);
  function guideSpeech(item) {
    const separator = language() === 'zh' ? '。' : '. ';
    return L(item.title) + separator + item.points.map(L).join(language() === 'zh' ? '' : ' ');
  }
  $('#guide-read').addEventListener('click', () => Lab.speak(guideSpeech(GUIDE[guideIndex])));
  Lab.readAll(() => GUIDE.map(item => [guideSpeech(item), language()]));

  const collectionKey = 'ela:vocabulary-roots:found';
  const knownWords = new Set(WORDS.map(word => word.w));
  const wordByParts = new Map(WORDS.map(word => [word.p.join(' '), word]));
  const starts = new Set(WORDS.flatMap(word => word.p.slice(1).map((_, i) => word.p.slice(0, i + 1).join(' '))));
  const collection = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(collectionKey) || '[]');
    if (Array.isArray(saved)) saved.filter(word => knownWords.has(word)).forEach(word => collection.add(word));
  } catch (_) {}

  const partsHost = $('#parts');
  const benchHost = $('#bench');
  const undo = $('#cbUndo');
  const clear = $('#cbClear');
  const foundHost = $('#found');
  const typedWord = $('#cbWord');
  const typedGloss = $('#cbGloss');
  let bench = CARRY[0].parts.map(([part]) => part.replace(/-$/, ''));
  let exampleIndex = WORDS.findIndex(word => word.w === 'transport');

  function renderParts() {
    partsHost.innerHTML = Object.entries(ROLES).map(([type, label]) => {
      const pieces = Object.entries(PARTS).filter(([, part]) => part.t === type).map(([key, part]) =>
        '<button type="button" class="roots-button part ' + type + '" data-piece="' + key + '"><b lang="en">' +
        esc(part.s) + '</b><small>' + tr(part.m) + '</small></button>').join('');
      return '<div class="part-row"><h4>' + tr(label) + '</h4><div class="picks">' + pieces + '</div></div>';
    }).join('');
  }

  function renderBench(discover = false) {
    const key = bench.join(' ');
    const word = wordByParts.get(key);
    if (discover && word && !collection.has(word.w)) {
      collection.add(word.w);
      try { localStorage.setItem(collectionKey, JSON.stringify([...collection])); } catch (_) {}
    }
    benchHost.innerHTML = bench.map(key => {
      const part = PARTS[key];
      return '<span class="bench-piece ' + part.t + '"><b lang="en">' + esc(part.s) + '</b><small>' +
        tr(part.m) + '</small></span>';
    }).join('');
    if (word) {
      typedWord.lang = 'en';
      typedWord.textContent = word.w;
      typedGloss.textContent = L(word.m);
    } else {
      typedWord.removeAttribute('lang');
      typedWord.textContent = L(bench.length ? BENCH_COPY.pieces : BENCH_COPY.ready);
      typedGloss.textContent = L(!bench.length ? BENCH_COPY.empty : starts.has(key) ? BENCH_COPY.partial : BENCH_COPY.outside);
    }
    undo.disabled = clear.disabled = !bench.length;
    const tally = language() === 'zh' ? '已收藏 ' + collection.size + ' / ' + WORDS.length + ' 个单词' :
      collection.size + ' / ' + WORDS.length + ' words in your collection';
    $('#cbCount').textContent = collection.size === WORDS.length ? L(BENCH_COPY.complete) + ' · ' + tally : tally;
    foundHost.innerHTML = WORDS.filter(item => collection.has(item.w)).map(item =>
      '<span lang="en" title="' + tr(item.m) + '">' + item.w + '</span>').join('');
  }

  partsHost.addEventListener('click', event => {
    const button = event.target.closest('[data-piece]');
    if (!button) return;
    if (bench.length === 4) bench = [];
    bench.push(button.dataset.piece);
    renderBench(true);
  });
  undo.addEventListener('click', () => {
    bench.pop();
    if (!bench.length) $('#cbHint').focus({preventScroll:true});
    renderBench(true);
  });
  clear.addEventListener('click', () => {
    bench = [];
    $('#cbHint').focus({preventScroll:true});
    renderBench();
  });
  $('#cbHint').addEventListener('click', () => {
    exampleIndex = (exampleIndex + 1) % WORDS.length;
    bench = WORDS[exampleIndex].p.slice();
    renderBench();
  });
  Lab.onLang(() => { renderParts(); renderBench(); });

  const split = $('#mdSplit');
  const decoderViews = $('#decoder-views');

  function decoderMarkup(item) {
    const letters = item.pieces.map(([piece], i) =>
      '<span style="--offset:' + (i - (item.pieces.length - 1) / 2) + '">' + piece + '</span>').join('');
    const pieces = item.pieces.map(([piece, gloss]) =>
      '<div class="word-part root"><dt lang="en">' + piece + '</dt><dd>' + tr(gloss) + '</dd></div>').join('');
    return '<h3 class="split-word" lang="en" aria-label="' + item.word + '">' +
      '<span aria-hidden="true">' + letters + '</span></h3><dl class="word-diagram">' + pieces + '</dl>' +
      '<p><b>' + tr(item.meaning) + '</b></p><p>' + tr(item.context) + '</p>';
  }

  let decoderIndex = 0;
  const showDecoder = viewStack('#decoder-views', DECODER, decoderMarkup, () => decoderIndex);
  selectFrom($('#mdSelect'), DECODER, item => item.word, index => {
    decoderIndex = index;
    showDecoder(index);
  });
  function spreadWord() {
    decoderViews.style.setProperty('--spread', split.value / 100);
    $('#mdValue').textContent = split.value + '%';
    split.setAttribute('aria-valuetext', split.value + '%');
  }
  split.addEventListener('input', spreadWord);
  spreadWord();

  const clue = $('#clues');
  const lens = $('#clue-lens');
  const evidence = text => '<mark class="evidence">' + esc(text) + '</mark>';

  function caseMarkup(item) {
    const opening = item.lead ? evidence('Unlike') + ' his ' :
      (item.prefixClue ? evidence(item.prefixClue) : '') + (item.before || '');
    const clues = item.clues.map((group, i) => (item.joins?.[i - 1] || '') + evidence(group)).join('');
    const sentence = opening + '<mark class="target-word">' + item.word + '</mark>' + item.middle + clues + item.after;
    return '<blockquote class="clue-sentence" lang="en">' + sentence + '</blockquote>' +
      (language() === 'zh' ? '<p class="clue-translation">' + esc(item.translation) + '</p>' : '') +
      '<div class="evidence-result"><p><b>' + tr(item.type) + ' <span aria-hidden="true">→</span> ' +
      tr(item.meaning) + '</b></p><p>' + tr(item.reason) + '</p></div>';
  }

  let caseIndex = 0;
  const showCase = viewStack('#clue-views', CASES, caseMarkup, () => caseIndex);
  selectFrom($('#ccSelect'), CASES, item => L(item.label), index => {
    caseIndex = index;
    showCase(index);
  });
  lens.addEventListener('click', () => {
    const highlighting = lens.getAttribute('aria-pressed') === 'true';
    lens.setAttribute('aria-pressed', String(!highlighting));
    clue.classList.toggle('lens-off', highlighting);
  });

  function originMarkup(item) {
    return '<h3>' + tr(item.label) + ' · ' + pct(item.value) +
      '</h3><p class="origin-examples" lang="en">' + esc(item.examples) + '</p><p>' + tr(item.note) + '</p>';
  }

  let originIndex = 0;
  const showOrigin = viewStack('#origin-views', ORIGINS, originMarkup, () => originIndex);
  buttons($('#origin-bars'), ORIGINS, item => '<span>' + tr(item.label) +
    '</span><span class="bar-track" aria-hidden="true"><span style="--share:' + (item.value / 30 * 100) +
    '%"></span></span><strong>' + pct(item.value) + '</strong>', index => {
    originIndex = index;
    showOrigin(index);
  }, () => originIndex);

  const gallery = $('#gallery');
  LabPhotos.render(gallery, MEDIA, { fold:false });
  function prepareGallery() {
    $$('.lp-credit,.lp-ext,.lp-kind', gallery).forEach(node => { node.dataset.noread = ''; });
    $$('.lp-card', gallery).forEach((card, index) => {
      card.tabIndex = 0;
      card.setAttribute('role', 'group');
      card.setAttribute('aria-label', L(MEDIA[index]));
    });
  }
  gallery.addEventListener('keydown', event => {
    const card = event.target.closest('.lp-card');
    if (event.target !== card || !['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    LabPhotos.open(MEDIA, $$('.lp-card', gallery).indexOf(card));
  });
  prepareGallery();
  new MutationObserver(prepareGallery).observe(gallery, {childList:true});
  new MutationObserver(records => {
    if (records.some(record => record.target.closest('.lp-view') ||
      Array.from(record.addedNodes).some(node => node.nodeType === 1 && node.matches('.lp-view')))) {
      $$('.lp-view .cap small').forEach(node => { node.dataset.noread = ''; });
    }
  }).observe(document.body, {subtree:true, childList:true});

  const sortHost = $('#sort');
  Lab.sort(sortHost, SORT);

  function prepareSort() {
    $$('.bin', sortHost).forEach((bin, index) => {
      const heading = $('h4', bin);
      heading.id = 'sort-heading-' + index;
      bin.setAttribute('aria-labelledby', heading.id);
      bin.setAttribute('role', 'button');
      bin.tabIndex = 0;
    });
    $$('.pool .chip', sortHost).forEach(chip => {
      chip.setAttribute('role', 'button');
      chip.setAttribute('aria-pressed', 'false');
      chip.tabIndex = 0;
    });
    $('.result', sortHost).setAttribute('role', 'status');
  }

  prepareSort();
  sortHost.addEventListener('keydown', event => {
    if (!event.target.matches('.pool .chip, .bin') || !['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    event.target.click();
  });
  sortHost.addEventListener('click', event => {
    if (event.target.closest('.sreset')) {
      prepareSort();
      $('.sreset', sortHost).focus({preventScroll:true});
    }
    $$('.pool .chip', sortHost).forEach(chip => chip.setAttribute('aria-pressed', String(chip.classList.contains('sel'))));
  });
  new MutationObserver(() => {
    $$('.bin .chip[role]', sortHost).forEach(chip => {
      chip.removeAttribute('role');
      chip.removeAttribute('aria-pressed');
      chip.removeAttribute('tabindex');
    });
  }).observe(sortHost, {subtree:true, childList:true});

  Lab.quiz($('#quiz'), QUIZ, { count:12 });

  // Register the dynamic text, including workbench states and controls, with the site's collector.
  Lab.registerPool(() => {
    const en = value => [value, 'en'];
    const localized = value => [L(value), language()];
    return [
      ...SOUND.flatMap(item => [en(item.word), localized(item.label)]),
      localized(pauseText), localized(resumeText),
      ...CARRY.map(item => en(item.word)),
      ...DECODER.flatMap(item => [en(item.word), ...item.pieces.flatMap(([piece, gloss]) => [en(piece), localized(gloss)])]),
      ...CASES.map(item => localized(item.label)),
      ...ORIGINS.flatMap(item => [localized(item.label), en(item.examples)]),
      ...GUIDE.map(item => localized(item.title)),
      ...Object.values(ROLES).map(localized),
      ...Object.values(BENCH_COPY).map(localized),
      ...Object.values(PARTS).flatMap(part => [en(part.s), localized(part.m)]),
      ...WORDS.flatMap(item => [en(item.w), localized(item.m)]),
      ...MEDIA.map(localized)
    ];
  });
})();
