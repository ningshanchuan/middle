(() => {
  const { $, $$, L } = Lab;
  const { roles, garden, fallacies, chart, topics, activity, aap } = ArgumentModels;
  const { evidence, evidenceTypes, photos, questions, sort } = ArgumentWriting;
  const o = (en, zh) => ({en, zh});
  const esc = value => String(value).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
  const line = (tag, value, attrs = '') =>
    '<' + tag + ' data-zh="' + esc(value.zh) + '"' + attrs + '>' + esc(value.en) + '</' + tag + '>';
  const sourceLink = ref => line('a', ref, ' href="' + esc(ref.url) + '" target="_blank" rel="noopener"');
  const clips = {en:new Set(), zh:new Set()};
  function readPool(items) {
    if (!Lab.collectAll) return;
    items.forEach(item => { clips.en.add(item.en); clips.zh.add(item.zh); });
  }
  Lab.registerPool(() => Object.entries(clips).flatMap(([lang, texts]) => [...texts].map(text => [text, lang])));

  function show(host, index) {
    Array.from(host.children).forEach((panel, i) => {
      panel.setAttribute('aria-hidden', String(i !== index));
      panel.inert = i !== index;
    });
  }

  // One sweep illustrates the recorded change. As soon as the visitor uses the
  // slider, its two positions control the actual before and after readings.
  const exhibit = $('#bell-exhibit');
  const bellRange = $('#bell-range');
  const schedules = [
    {label:o('Before', '调整前'), time:'7:50', sleep:o('6 h 50 min', '6 小时 50 分钟'), hour:235, minute:300},
    {label:o('After', '调整后'), time:'8:45', sleep:o('7 h 24 min', '7 小时 24 分钟'), hour:262.5, minute:630}
  ];
  function setBellHands({hour, minute}) {
    exhibit.style.setProperty('--hour', hour + 'deg');
    exhibit.style.setProperty('--minute', minute + 'deg');
  }
  let interacted = false;
  function renderBell() {
    const sample = schedules[bellRange.value];
    exhibit.dataset.era = bellRange.value;
    $('#bell-time').textContent = sample.time;
    $('#sleep-time').textContent = L(sample.sleep);
    bellRange.setAttribute('aria-valuetext', [L(sample.label), sample.time, L(sample.sleep)].join(', '));
    setBellHands(sample);
  }
  renderBell();
  bellRange.addEventListener('input', () => {
    interacted = true;
    renderBell();
  });
  Lab.onLang(renderBell);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  Lab.ready(() => {
    if (reducedMotion.matches || interacted) return;
    const clock = $('.aw-clock', exhibit);
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      if (interacted || reducedMotion.matches) return;
      $('.aw-hand.hour', clock).animate(
        [{transform:'translateX(-50%) rotate(235deg)'}, {transform:'translateX(-50%) rotate(262.5deg)'}],
        {duration:1250, easing:'cubic-bezier(.18,.74,.3,1)'});
      $('.aw-hand.minute', clock).animate(
        [{transform:'translateX(-50%) rotate(300deg)'}, {transform:'translateX(-50%) rotate(630deg)'}],
        {duration:1250, easing:'cubic-bezier(.18,.74,.3,1)'});
    });
    observer.observe(clock);
    bellRange.addEventListener('input', () => clock.querySelectorAll('.aw-hand')
      .forEach(hand => hand.getAnimations().forEach(animation => animation.cancel())), {once:true});
    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches) clock.querySelectorAll('.aw-hand')
        .forEach(hand => hand.getAnimations().forEach(animation => animation.cancel()));
    });
  });
  readPool(schedules.flatMap(item => [item.label, item.sleep, o(item.time, item.time)]));

  const modelLines = $('#model-lines');
  const modelRange = $('#model-range');
  const modelNotes = $('#model-notes');
  modelLines.innerHTML = garden.map((part, index) =>
    '<li><button type="button">' + line('b', roles[index]) + line('span', part.sentence) + '</button></li>').join('');
  modelNotes.innerHTML = garden.map((part, index) =>
    '<article class="aw-note">' + line('h3', roles[index]) + line('p', part.definition) + line('p', part.note) +
    '<button type="button" class="aw-key aw-read">' + esc(L(Lab.UI.listen)) + '</button></article>').join('');
  const modelButtons = $$('button', modelLines);
  function renderModel() {
    const index = Number(modelRange.value) - 1;
    modelButtons.forEach((button, i) => {
      if (i === index) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    show(modelNotes, index);
    $('#model-count').textContent = modelRange.value + ' / ' + garden.length;
    modelRange.setAttribute('aria-valuetext', L(roles[index]));
    $$('.aw-read', modelNotes).forEach(button => button.textContent = L(Lab.UI.listen));
  }
  modelButtons.forEach((button, index) => button.addEventListener('click', () => {
    modelRange.value = index + 1;
    renderModel();
  }));
  $$('.aw-read', modelNotes).forEach((button, index) => button.addEventListener('click', () => {
    const pieces = [garden[index].sentence, roles[index], garden[index].definition, garden[index].note];
    let next = 0;
    const play = ok => { if (ok !== false && next < pieces.length) Lab.speak(L(pieces[next++]), {onend:play}); };
    play();
  }));
  modelRange.addEventListener('input', renderModel);
  renderModel();
  Lab.onLang(renderModel);
  readPool([...roles, ...garden.flatMap(part => [part.sentence, part.definition, part.note]), Lab.UI.listen]);

  const evidenceHost = $('#evidence-cards');
  const evidenceRange = $('#evidence-range');
  const prev = $('#evidence-prev');
  const next = $('#evidence-next');
  const evidenceSources = new Map([[0, activity], [8, aap]]);
  evidenceHost.innerHTML = evidence.map((item, index) => {
    const ref = evidenceSources.get(index);
    return '<article class="aw-evidence-card">' + line('h3', evidenceTypes[item.a]) +
      line('blockquote', item) + line('p', item.why) + (ref ? sourceLink(ref) : '') + '</article>';
  }).join('');
  function renderEvidence() {
    const index = Number(evidenceRange.value) - 1;
    show(evidenceHost, index);
    prev.setAttribute('aria-disabled', String(index === 0));
    next.setAttribute('aria-disabled', String(index === evidence.length - 1));
    $('#evidence-count').textContent = evidenceRange.value + ' / ' + evidence.length;
    evidenceRange.setAttribute('aria-valuetext', evidenceRange.value + ' / ' + evidence.length + ', ' + L(evidenceTypes[evidence[index].a]));
  }
  [[prev,-1], [next,1]].forEach(([button, step]) => button.addEventListener('click', () => {
    if (button.getAttribute('aria-disabled') === 'true') return;
    evidenceRange.stepUp(step);
    renderEvidence();
  }));
  evidenceRange.addEventListener('input', renderEvidence);
  renderEvidence();
  Lab.onLang(renderEvidence);
  $('#fallacy-list').innerHTML = fallacies.map(item => line('dt', item.name) + line('dd', item.note)).join('');
  readPool([...Object.values(evidenceTypes), ...evidence.flatMap(item => [item, item.why]),
    ...evidenceSources.values(), ...fallacies.flatMap(item => [item.name, item.note])]);

  const chartRows = $('#chart-rows');
  const chartNotes = $('#chart-notes');
  chartRows.innerHTML = chart.map(row =>
    '<button class="aw-chart-bar" type="button" aria-controls="chart-notes">' +
    line('span', row.label, ' class="aw-bar-label"') +
    '<span class="aw-track"><i style="--percent:' + row.value + '%">' + row.value + '%</i></span></button>').join('');
  chartNotes.innerHTML = chart.map(row =>
    '<article>' + line('blockquote', row.quote) + sourceLink(row.source) + '</article>').join('');
  const bars = $$('button', chartRows);
  function showBar(index) {
    bars.forEach((bar, i) => bar.setAttribute('aria-pressed', String(i === index)));
    show(chartNotes, index);
  }
  bars.forEach((bar, index) => bar.addEventListener('click', () => showBar(index)));
  showBar(0);
  readPool(chart.flatMap(row => [row.label, row.quote, row.source]));

  const topicOptions = $('#topic-options');
  const positionOptions = $('#position-options');
  const studioSources = $('#studio-sources');
  const preview = $('#studio-preview');
  const draft = $('#draft');
  const copyModel = $('#copy-model');
  const finish = $('#finish-draft');
  const draftStar = $('#draft-star');
  const variants = topics.flatMap(topic => topic.positions);
  const positions = topics.map(() => 0);
  const selected = variants.map(() => [true, false]);
  const missingEvidence = o('Add a fact, example or figure you can cite.', '补上一条可以注明出处的事实、事例或数据。');
  const missingReason = o('Explain why that evidence supports your claim.', '说明这条论据为什么能支持论点。');
  let topicIndex = 0;
  let copiedFrom = '';
  const option = item => line('button', item.label, ' type="button" class="aw-key"');
  topicOptions.innerHTML = topics.map(option).join('');
  positionOptions.innerHTML = topics.map(topic =>
    '<div class="aw-options">' + topic.positions.map(option).join('') + '</div>').join('');
  studioSources.innerHTML = variants.map(variant =>
    '<div class="aw-source-list">' + variant.cards.map(card => '<div><label class="aw-source">' +
      '<input type="checkbox">' + line('span', card.label) + '</label>' + (card.ref ? sourceLink(card.ref) : '') +
    '</div>').join('') + '</div>').join('');
  const comboCount = 4;
  function paragraphParts(variant, mask) {
    const cards = variant.cards.filter((_, index) => mask & (1 << index));
    return [
      [variant.claim], cards.length ? cards.map(card => card.fact) : [missingEvidence],
      cards.length ? cards.map(card => card.reason) : [missingReason],
      [variant.counter], [variant.rebuttal], [variant.conclusion]
    ];
  }
  preview.innerHTML = variants.flatMap(variant => Array.from({length:comboCount}, (_, mask) =>
    '<ol class="aw-paragraph">' + paragraphParts(variant, mask).map((parts, index) =>
      '<li>' + line('b', roles[index]) + '<div>' + parts.map(part => line('p', part)).join('') + '</div></li>').join('') +
    '</ol>')).join('');
  const studioTopics = $$('button', topicOptions);
  const studioPositions = Array.from(positionOptions.children);
  const studioCards = Array.from(studioSources.children);
  const variantIndex = () => topicIndex * 2 + positions[topicIndex];
  const cardMask = index => selected[index].reduce((mask, on, i) => on ? mask | (1 << i) : mask, 0);
  function updateDraft() {
    copyModel.disabled = draft.value.trim() !== '' && draft.value !== copiedFrom;
    finish.disabled = draft.value.trim() === '';
    draftStar.hidden = true;
  }
  function renderStudio() {
    const index = variantIndex();
    studioTopics.forEach((button, i) => button.setAttribute('aria-pressed', String(i === topicIndex)));
    show(positionOptions, topicIndex);
    studioPositions.forEach((pair, i) => {
      $$('button', pair).forEach((button, j) => button.setAttribute('aria-pressed', String(positions[i] === j)));
    });
    show(studioSources, index);
    $$('input', studioCards[index]).forEach((box, j) => box.checked = selected[index][j]);
    show(preview, index * comboCount + cardMask(index));
  }
  studioTopics.forEach((button, index) => button.addEventListener('click', () => {
    topicIndex = index;
    renderStudio();
  }));
  studioPositions.forEach((pair, i) => $$('button', pair).forEach((button, j) =>
    button.addEventListener('click', () => {
      positions[i] = j;
      renderStudio();
    })));
  studioCards.forEach((group, index) => $$('input', group).forEach((box, j) =>
    box.addEventListener('change', () => {
      selected[index][j] = box.checked;
      renderStudio();
    })));
  copyModel.addEventListener('click', () => {
    const index = variantIndex();
    const mask = cardMask(index);
    const parts = paragraphParts(variants[index], mask)
      .filter((_, i) => mask || (i !== 1 && i !== 2)).flat();
    copiedFrom = parts.map(L).join(Lab.lang === 'zh' ? '' : ' ');
    draft.value = copiedFrom;
    updateDraft();
    draft.focus();
  });
  finish.addEventListener('click', () => { draftStar.hidden = false; });
  draft.addEventListener('input', updateDraft);
  renderStudio();
  readPool([...topics.map(topic => topic.label), missingEvidence, missingReason, ...variants.flatMap(variant => [
    variant.label, variant.claim, variant.counter, variant.rebuttal, variant.conclusion,
    ...variant.cards.flatMap(card => [card.label, card.fact, card.reason, ...(card.ref ? [card.ref] : [])])
  ])]);

  const gallery = $('#gallery');
  LabPhotos.render(gallery, photos, {fold:false});
  function prepareGallery() {
    $$('.lp-imgwrap', gallery).forEach((image, index) => {
      image.tabIndex = 0;
      image.setAttribute('role', 'button');
      image.setAttribute('aria-label', L(photos[index]));
    });
    $$('.lp-credit, .lp-ext', gallery).forEach(credit => credit.setAttribute('data-noread', ''));
    $$('.lp-cap > b', gallery).forEach(caption => caption.classList.add('quote'));
  }
  new MutationObserver(prepareGallery).observe(gallery, {childList:true});
  gallery.addEventListener('keydown', event => {
    if (!event.target.matches('.lp-imgwrap') || !['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    event.target.click();
  });
  prepareGallery();
  readPool(photos.flatMap(photo => [photo, photo.kind]));

  const quiz = $('#quiz');
  const sorter = $('#sort');
  Lab.quiz(quiz, questions, {count:12});
  Lab.sort(sorter, sort);
  readPool([...sort.items, ...sort.bins]);
  function prepareSort() {
    $$('.pool .chip, .bin', sorter).forEach(item => {
      item.tabIndex = 0;
      item.setAttribute('role', 'button');
    });
    $$('.bin .chip[tabindex]', sorter).forEach(chip => {
      chip.removeAttribute('tabindex');
      chip.removeAttribute('role');
    });
  }
  prepareSort();
  new MutationObserver(prepareSort).observe(sorter, {childList:true, subtree:true});
  sorter.addEventListener('keydown', event => {
    if (!event.target.matches('[role="button"]') || !['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    event.target.click();
    if (event.target.matches('.chip.sel')) $('.bin', sorter).focus();
    else if (event.target.matches('.bin')) ($('.pool .chip', sorter) || $('.sreset', sorter)).focus();
  });
  quiz.addEventListener('click', event => {
    if (event.detail !== 0) return;
    if (event.target.closest('.opt')) $('.qnext', quiz).focus();
    else if (event.target.closest('.qnext')) ($('.opt', quiz) || $('.qnext', quiz)).focus();
  });

  // Collect all authored text, including collapsed teaching cards and controls.
  readPool($$('.aw [data-zh]')
    .filter(item => !item.closest('[data-noread], #sort'))
    .map(item => o(item.textContent, item.dataset.zh)));
  Lab.translate($('.aw'));
  Lab.onLang(() => {
    window.LabPinyin?.refresh();
    document.documentElement.classList.remove('aw-loading');
  });
})();
