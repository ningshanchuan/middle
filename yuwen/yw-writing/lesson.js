(() => {
  const $ = Lab.$;
  const $$ = Lab.$$;
  const L = Lab.L;
  const esc = text => String(text).replace(/[&<>"]/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'
  })[char]);
  const readings = new Map();
  function register(pair) {
    for (const lang of ['en', 'zh']) {
      const text = pair[lang]?.trim();
      if (text) readings.set(lang + ':' + text, [text, lang]);
    }
    return pair;
  }
  const text = pair => esc(L(register(pair)));

  for (const node of $$('[data-zh]')) {
    if (!node.closest('.lab-nav, .lab-footer, [data-noread]')) register(o(node.dataset.en ?? node.textContent, node.dataset.zh));
  }
  for (const node of $$('[data-zh-placeholder]')) register(o(node.dataset.enPh ?? node.placeholder, node.dataset.zhPlaceholder));
  Lab.readAll(() => [...readings.values()]);

  function setText(id, pair) {
    $(id).textContent = L(register(pair));
  }
  function setOptions(select, labels) {
    const value = select.value;
    select.innerHTML = labels.map((label, index) => '<option value="' + index + '">' + text(label) + '</option>').join('');
    if (value) select.value = value;
  }
  function setRangeLabel(range, count, pair) {
    const value = (+range.value + 1) + ' / ' + count;
    $('#' + range.id.replace('Range', 'Value')).textContent = value;
    range.setAttribute('aria-valuetext', value + ' · ' + L(pair));
  }
  const terms = rows => rows.map(([term, definition]) => '<dt>' + text(term) + '</dt><dd>' + text(definition) + '</dd>').join('');

  const sceneRange = $('#sceneRange');
  const kitchen = $('#kitchen');
  const motion = $('#sceneMotion');
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const pause = o('Pause animation', '暂停动画');
  const play = o('Play animation', '播放动画');
  let paused = motionPreference.matches;
  function drawScene() {
    const [label, line] = SCENE[+sceneRange.value];
    kitchen.dataset.frame = sceneRange.value;
    setText('#sceneName', label);
    setText('#sceneLine', line);
    setRangeLabel(sceneRange, SCENE.length, label);
    kitchen.toggleAttribute('data-paused', paused);
    motion.disabled = motionPreference.matches;
    motion.setAttribute('aria-pressed', String(paused));
    setText('#sceneMotion', paused ? play : pause);
  }
  sceneRange.addEventListener('input', drawScene);
  motion.addEventListener('click', () => { paused = !paused; drawScene(); });
  motionPreference.addEventListener('change', event => { paused = event.matches; drawScene(); });
  SCENE.flat().forEach(register);
  register(play);

  const titlePick = $('#promptTitle');
  const planRange = $('#planRange');
  const titleParts = PROMPTS.map((prompt, i) => prompt.tk.map(([zh], j) => o(PROMPT_EN[i][j], zh)));
  const titles = titleParts.map(parts => o(parts.map(p => p.en).join(''), '《' + parts.map(p => p.zh).join('') + '》'));
  const planReason = [
    [
      o('“That moment” focuses on the first bite. “Grew up” points to an inner change: learning to share the work.', '“那一刻”聚焦妈妈吃下第一口面。“长大了”写出“我”懂得了分担。'),
      o('A height chart records a change over years. The prompt asks for a single moment of inner growth.', '长高记录的是几年间的身体变化。题目要写内心成长的一个瞬间。'),
      o('A full itinerary spreads attention across the day. Zoom in on a single event that changed you.', '写完整行程容易变成流水账。可以聚焦一件让自己有所改变的事。')
    ],
    [
      o('“Reading” fills the blank. Watching ants makes ordinary days more interesting, showing what “better” means.', '用“阅读”补题。观察蚂蚁给平凡的生活增添了乐趣，写出了“更美好”。'),
      o('Several inventions crowd the essay. A scene showing how one invention changed a day would give it focus.', '列举多项发明容易写散。可以选一个场景，写一种发明怎样改变了一天。'),
      o('A setback can start the story. The writer still needs to show what improved afterwards.', '失败可以是故事的起点。接着写清后来有了什么好的变化。')
    ],
    [
      o('“Too” signals an unexpected kind of happiness. The week away gives a familiar voice a new meaning.', '“也”提示一种意想不到的幸福。离家一周后，“我”重新理解了妈妈的唠叨。'),
      o('Birthday gifts are familiar sources of joy. Look for a surprise in what made the day matter.', '收到生日礼物是常见的快乐。可以写那天一个意想不到的幸福瞬间。'),
      o('A list of quotations stays abstract. A lived scene gives an unexpected kind of happiness a shape.', '只列名言容易空泛。用亲身经历写出一种意想不到的幸福。')
    ],
    [
      o('“It turns out” signals a discovery. The shy narrator steps forward and finds they can be brave too.', '“原来”提示一个新发现。胆小的“我”站出来救场，发现自己也很勇敢。'),
      o('The prompt signals a discovery. Show a moment that overturns an old belief about yourself.', '“原来”表示有了新的发现。选一件改变自己原有认识的事。'),
      o('A brave friend could help set the scene. Keep the discovery focused on the narrator.', '同学的勇敢可以用来铺垫。中心仍要写“我”的发现。')
    ],
    [
      o('The prompt calls for a fresh view. Here, “scenery” means seeing people care for one another.', '“不一样”要求有新角度。这里把病房里相互鼓励的人比作一道“风景”。'),
      o('Mount Huang gives the writer a real place. One unusual observation can make the familiar scene fresh.', '黄山是真实的地点。抓住一处独特的观察，才能写出“不一样”。'),
      o('Tickets and transport fit a visitor guide. A narrative angle needs a scene and a point of view.', '门票和交通适合写旅游指南。记叙文还需要具体场景和作者的感受。')
    ]
  ];
  function drawPrompt() {
    const index = +titlePick.value;
    const prompt = PROMPTS[index];
    const plan = +planRange.value;
    const parts = titleParts[index];
    $('#promptMap').innerHTML = parts.map((part, i) => {
      const label = text(part);
      return prompt.tk[i][1] ? '<mark class="ww-key">' + label + '</mark>' : '<span>' + label + '</span>';
    }).join('');
    setText('#promptKind', prompt.type);
    setText('#planTitle', PLAN_NAMES[plan]);
    setText('#planText', prompt.plans[plan]);
    setText('#planReason', planReason[index][plan]);
    $('#planText').parentElement.scrollTop = 0;
    setRangeLabel(planRange, PLAN_NAMES.length, PLAN_NAMES[plan]);
  }
  titlePick.addEventListener('change', () => { planRange.value = 0; drawPrompt(); });
  planRange.addEventListener('input', drawPrompt);
  titles.forEach(register);
  PLAN_NAMES.forEach(register);
  PROMPTS.forEach((prompt, i) => {
    register(prompt.type);
    titleParts[i].forEach(register);
    prompt.plans.forEach(register);
    planReason[i].forEach(register);
  });

  const detailPick = $('#detailPick');
  const detailToggles = $('#detailToggles');
  const detailText = $('#detailText');
  const detailSets = [new Set([0, 2, 3]), new Set([2, 5]), new Set([0, 1, 2])];
  const detailSummary = o('Summary', '概括');
  function drawDetails() {
    const index = +detailPick.value;
    const sample = UP[index];
    const active = detailSets[index];
    const summary = o(sample.tellEn, sample.tell);
    setText('#detailBase', o(detailSummary.en + ' · ' + summary.en, detailSummary.zh + ' · ' + summary.zh));
    detailText.innerHTML = sample.f.map(([name, zh, en], i) => active.has(i)
      ? '<p><strong>' + text(TN[name]) + '</strong>' + text(o(en, zh)) + '</p>' : '').join('') || '<p>' + text(summary) + '</p>';
    detailText.scrollTop = 0;
  }
  function drawToggles() {
    const index = +detailPick.value;
    detailToggles.innerHTML = UP[index].f.map(([name], i) =>
      '<label><input type="checkbox" aria-controls="detailText" value="' + i + '"' + (detailSets[index].has(i) ? ' checked' : '') +
      '><span>' + text(TN[name]) + '</span></label>').join('');
    drawDetails();
  }
  detailPick.addEventListener('change', drawToggles);
  detailToggles.addEventListener('change', event => {
    const input = event.target;
    const active = detailSets[+detailPick.value];
    if (input.checked) active.add(+input.value);
    else active.delete(+input.value);
    drawDetails();
  });
  for (const [button, checked] of [['#detailAll', true], ['#detailClear', false]]) {
    $(button).addEventListener('click', () => {
      const index = +detailPick.value;
      detailSets[index] = new Set(checked ? UP[index].f.map((_, i) => i) : []);
      drawToggles();
    });
  }
  UP.forEach(sample => {
    register(sample.t);
    register(o(sample.tellEn, sample.tell));
    register(o(detailSummary.en + ' · ' + sample.tellEn, detailSummary.zh + ' · ' + sample.tell));
    sample.f.forEach(([name, zh, en]) => {
      register(TN[name]);
      register(o(en, zh));
      register(o(TN[name].en + ' ' + en, TN[name].zh + ' ' + zh));
    });
  });
  const draft = $('#tryBox');
  function drawDraft() {
    const value = draft.value;
    $('#tryChips').innerHTML = TRY.map(([label, check, count]) => {
      const result = check(value);
      return '<li data-present="' + Boolean(result) + '">' + text(label) +
        (count ? ' <b data-noread>' + result + '</b>' : result ? ' <b aria-hidden="true">✓</b>' : '') + '</li>';
    }).join('');
  }

  const storyOrder = $('#storyOrder');
  const storyNotePick = $('#storyNotePick');
  const storyTrack = $('#storyTrack');
  const storyCopy = $('#storyCopy');
  const storyEarlier = $('#storyEarlier');
  const storyLater = $('#storyLater');
  const paragraphs = ES.map(({r, p}, i) => ({
    role: r,
    lines: p.map(([zh, note], j) => ({ pair: o(ES_EN[i][j], zh), note })),
    full: o(ES_EN[i].join(''), p.map(([zh]) => zh).join(''))
  }));
  const noteLabels = NOTES.map((_, i) => o('Note ' + (i + 1), '批注 ' + (i + 1)));
  const story = { order: [...ORDER[0][1]], mode: 0, paragraph: 3, note: 6 };
  const customOrder = ORDER.length - 1;
  function drawParagraph(revealNote = false) {
    const current = paragraphs[story.paragraph];
    const notes = current.lines.filter(line => line.note !== undefined);
    storyNotePick.innerHTML = notes.map(({note}) =>
      '<option value="' + note + '">' + text(noteLabels[note]) + '</option>').join('');
    storyNotePick.value = story.note;
    storyCopy.innerHTML = '<p>' + current.lines.map(({pair, note}) => note === story.note
      ? '<mark class="ww-key">' + text(pair) + '</mark>' : text(pair)).join('') + '</p>';
    storyCopy.scrollTop = 0;
    if (revealNote) {
      const markBottom = $('mark', storyCopy).getBoundingClientRect().bottom;
      storyCopy.scrollTop = Math.max(0, markBottom - storyCopy.getBoundingClientRect().bottom + 10);
    }
    setText('#storyNote', NOTES[story.note]);
  }
  function drawStory(focusParagraph = false) {
    storyOrder.value = story.mode;
    setText('#storyReason', ORDER[story.mode][2]);
    storyTrack.innerHTML = story.order.map((index, at) =>
      '<button type="button" class="ww-button" data-paragraph="' + index + '" aria-pressed="' + (index === story.paragraph) +
      '"><b data-noread>' + (at + 1) + '</b>' + text(STORY_LABELS[index]) + '</button>').join('');
    const position = story.order.indexOf(story.paragraph);
    storyEarlier.disabled = position === 0;
    storyLater.disabled = position === story.order.length - 1;
    drawParagraph();
    if (focusParagraph) $(`[data-paragraph="${story.paragraph}"]`, storyTrack).focus({preventScroll:true});
  }
  storyTrack.addEventListener('click', event => {
    const button = event.target.closest('[data-paragraph]');
    if (!button) return;
    story.paragraph = +button.dataset.paragraph;
    story.note = paragraphs[story.paragraph].lines.find(line => line.note !== undefined).note;
    drawStory(true);
  });
  storyOrder.addEventListener('change', () => {
    story.mode = +storyOrder.value;
    const order = ORDER[story.mode][1];
    if (order) story.order = [...order];
    drawStory();
  });
  for (const [button, offset] of [[storyEarlier, -1], [storyLater, 1]]) {
    button.addEventListener('click', () => {
      const current = story.order.indexOf(story.paragraph);
      const next = current + offset;
      [story.order[current], story.order[next]] = [story.order[next], story.order[current]];
      story.mode = customOrder;
      drawStory();
      if (button.disabled) (offset < 0 ? storyLater : storyEarlier).focus({preventScroll:true});
    });
  }
  storyNotePick.addEventListener('change', () => { story.note = +storyNotePick.value; drawParagraph(true); });
  $('#storySpeak').addEventListener('click', () => Lab.speak(L(NOTES[story.note])));
  const charCounts = paragraphs.map(({full}) => [...full.zh.matchAll(/\p{Script=Han}/gu)].length);
  const total = charCounts.reduce((sum, count) => sum + count, 0);
  const eventsPercent = Math.round(100 * (charCounts[2] + charCounts[3]) / total);
  const chartTitle = o('Where the words go (详略得当)', '字数花在哪里（详略得当）');
  const chartCaption = o(
    'The essay has ' + total + ' Chinese characters. Cooking and tasting take about ' + eventsPercent +
    '%. Give the most space to events that reveal your main idea.',
    '全文共' + total + '字，只计汉字。做面和吃面约占' + eventsPercent + '%。最能表现中心的地方值得详写。'
  );
  const chartCounts = charCounts.map(count => o(count + ' chars', count + ' 字'));
  function drawStoryReference() {
    $('#sixBox').innerHTML = terms(SIX);
    $('#fullEssay').innerHTML = paragraphs.map(({full}) => '<p>' + text(full) + '</p>').join('');
    $('#figLen').innerHTML = '<figcaption class="ww-label">' + text(chartTitle) + '</figcaption>' +
      charCounts.map((count, i) => '<div class="ww-bar-row"><span>' + text(STORY_LABELS[i]) +
        '</span><span class="ww-bar-track" aria-hidden="true"><i style="width:' + count / Math.max(...charCounts) * 100 +
        '%"></i></span><strong>' + text(chartCounts[i]) + '</strong></div>').join('') + '<p class="ww-muted">' + text(chartCaption) + '</p>';
  }
  paragraphs.forEach(({role, lines, full}) => {
    register(role);
    register(full);
    lines.forEach(({pair}) => register(pair));
  });
  [...STORY_LABELS, ...NOTES, ...noteLabels, ...chartCounts, chartTitle, chartCaption, ...SIX.flat()].forEach(register);
  ORDER.forEach(([name, , reason]) => { register(name); register(reason); });

  const edges = [
    { select: $('#openingPick'), view: $('#openingExample'), ids: [1, 0, 5, 6, 8, 9] },
    { select: $('#endingPick'), view: $('#endingExample'), ids: [2, 3, 4, 7, 10] }
  ];
  const examples = TQ.map(({title, zh, technique}, i) => ({
    title, line: o(TQ_EN[i][0], zh), technique, why: o(TQ_EN[i][1], TQ_WHY_ZH[i])
  }));
  function drawEdge({select, view, ids}) {
    const example = examples[ids[+select.value]];
    view.innerHTML = '<p class="ww-muted">' + text(example.title) + '</p><blockquote>' +
      text(example.line) + '</blockquote><p><strong>' + text(example.technique) +
      '</strong></p><p class="ww-muted">' + text(example.why) + '</p>';
    view.scrollTop = 0;
  }
  edges.forEach(edge => edge.select.addEventListener('change', () => drawEdge(edge)));
  examples.forEach(example => Object.values(example).forEach(register));
  TECH.flat().forEach(register);

  const mediaNames = ['manuscript', 'four-treasures', 'garden', 'xuan-paper', 'Nygy1jN0Ob8', 'RSoRzTtwgP4'];
  const image = index => 'yw-writing/' + mediaNames[index] + '.jpg';
  const videoLink = item => 'https://www.youtube.com/watch?v=' + item.yt;
  const watch = o('Watch on YouTube', '在 YouTube 上观看');
  const source = o('Open source image', '查看原图');
  const openMedia = o('Open media', '打开影像');
  const dialog = $('#mediaDialog');
  let mediaIndex = null;
  let opener = null;
  function credit(item) {
    return '<small class="ww-credit" data-noread>' + esc(item.credit) +
      (item.yt ? '' : ' · ' + esc(item.license) + ' · <a href="' + esc(item.page) +
        '" target="_blank" rel="noopener">' + esc(L(source)) + '</a>') + '</small>';
  }
  function drawDialog() {
    const item = PHOTOS[mediaIndex];
    const id = esc(item.yt || '');
    $('#mediaContent').innerHTML = '<h3 id="mediaTitle">' + text(item.kind) + '</h3>' +
      (item.yt ? '<iframe src="https://www.youtube-nocookie.com/embed/' + id +
        '?rel=0&playsinline=1" title="' + text(item.kind) + '" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>' :
        '<img src="' + image(mediaIndex) + '" alt="' + text(item.kind) + '">') +
      '<p>' + text(item) + '</p>' + credit(item) +
      (item.yt ? '<a class="ww-video-link" href="' + videoLink(item) + '" target="_blank" rel="noopener">' + text(watch) + '</a>' :
        '<a class="ww-video-link" href="' + esc(item.src) + '" target="_blank" rel="noopener" data-noread>' + esc(L(source)) + '</a>');
  }
  for (const node of [$('#gallery'), $('#manuscriptFigure')]) {
    node.addEventListener('click', event => {
      opener = event.target.closest('[data-media]');
      if (!opener) return;
      mediaIndex = +opener.dataset.media;
      drawDialog();
      dialog.showModal();
    });
  }
  $('#mediaClose').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    $('#mediaContent').replaceChildren();
    mediaIndex = null;
    opener?.focus();
  });
  const zoom = $('#manuscriptRange');
  function drawZoom() {
    const amount = zoom.value;
    $('#manuscriptValue').textContent = amount + '%';
    zoom.setAttribute('aria-valuetext', amount + '%');
    $('#manuscriptFigure img').style.transform = 'scale(' + Number(amount) / 100 + ')';
  }
  zoom.addEventListener('input', drawZoom);
  function drawGallery() {
    const thumbnail = (item, i) =>
      '<button class="ww-photo-button" type="button" data-media="' + i + '" aria-label="' + text(openMedia) + ' · ' + text(item.kind) +
      '"><img src="' + image(i) + '" alt="" loading="lazy"></button>';
    $('#manuscriptFigure').innerHTML = '<div class="ww-manuscript-view">' + thumbnail(PHOTOS[0], 0) +
      '</div><figcaption>' + text(PHOTOS[0]) + credit(PHOTOS[0]) + '</figcaption>';
    $('#gallery').innerHTML = PHOTOS.slice(1).map((item, index) =>
      '<figure class="ww-paper">' + thumbnail(item, index + 1) + '<figcaption><strong>' + text(item.kind) +
      '</strong><p>' + text(item) + '</p>' + credit(item) +
      (item.yt ? '<a class="ww-video-link" href="' + videoLink(item) + '" target="_blank" rel="noopener">' + text(watch) + '</a>' : '') +
      '</figcaption></figure>').join('');
    drawZoom();
    if (dialog.open) {
      opener = $(`[data-media="${mediaIndex}"]`);
      drawDialog();
    }
  }
  const moreLinks = [
    ['https://zh.wikisource.org/wiki/故鄉', o('Lu Xun · “My Old Home”', '鲁迅《故乡》'), o('Read the road image in its original context.', '结合原文读一读结尾的“路”。')],
    ['https://ich.unesco.org/en/RL/traditional-handicrafts-of-making-xuan-paper-00201', o('UNESCO · Traditional Xuan papermaking', '联合国教科文组织：宣纸传统制作技艺'), o('Read about the hand processes used in Jing County, Anhui.', '了解安徽泾县手工制作宣纸的工序。')]
  ];
  [...PHOTOS, ...PHOTOS.map(item => item.kind), watch, openMedia].forEach(register);
  [...LINKS, ...moreLinks].forEach(([, title, desc]) => { register(title); register(desc); });
  function drawLinks() {
    $('#links').innerHTML = [...LINKS, ...moreLinks].map(([url, title, description, domain]) =>
      '<a href="' + esc(url) + '" target="_blank" rel="noopener"><b>' + text(title) + '</b><span>' +
      text(description) + '</span>' + (domain ? '<small data-noread>' + esc(domain) + '</small>' : '') + '</a>').join('');
  }

  const sort = $('#sort');
  Lab.sort(sort, SORT);
  function setSortKeyboard() {
    $$('.pool .chip, .bin', sort).forEach(node => {
      node.tabIndex = 0;
      node.setAttribute('role', 'button');
      if (node.matches('.pool .chip')) node.setAttribute('aria-pressed', String(node.classList.contains('sel')));
    });
    $$('.bin .chip', sort).forEach(node => {
      node.removeAttribute('tabindex');
      node.removeAttribute('role');
      node.removeAttribute('aria-pressed');
    });
  }
  new MutationObserver(setSortKeyboard).observe(sort, { childList: true, subtree: true });
  sort.addEventListener('click', setSortKeyboard);
  sort.addEventListener('keydown', event => {
    if (!event.target.matches('.pool .chip, .bin') || !['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    const placing = event.target.matches('.bin') && $('.pool .chip.sel', sort);
    event.target.click();
    if (placing) {
      const target = placing.closest('.pool') ? placing : $('.pool .chip', sort) || $('.sreset', sort);
      target.focus({preventScroll:true});
    }
  });
  setSortKeyboard();
  [...SORT.bins, ...SORT.items, ...SORT_MODEL.flat()].forEach(register);
  Lab.quiz($('#quiz'), QUIZ, { count: QUIZ.length });
  QUIZ.forEach(({q, options, explain}) => [q, ...options, explain].forEach(register));
  const quiz = $('#quiz');
  const star = $('#quizStar');
  new MutationObserver(() => { star.hidden = !$('.qtext > span[data-noread]', quiz); }).observe(quiz, {childList:true, subtree:true});
  draft.addEventListener('input', drawDraft);
  TRY.forEach(([label]) => register(label));

  function renderLanguage() {
    drawScene();
    setOptions(titlePick, titles);
    drawPrompt();
    setOptions(detailPick, UP.map(sample => sample.t));
    drawToggles();
    drawDraft();
    setOptions(storyOrder, ORDER.map(([name]) => name));
    drawStory();
    drawStoryReference();
    for (const edge of edges) {
      setOptions(edge.select, edge.ids.map(i => examples[i].technique));
      drawEdge(edge);
    }
    $('#techList').innerHTML = terms(TECH);
    drawGallery();
    drawLinks();
    $('#sortModel').innerHTML = terms(SORT_MODEL);
    // Paint translated text and its pinyin together so annotations do not move the opening.
    window.LabPinyin?.refresh();
    document.documentElement.removeAttribute('data-ww-loading');
  }
  Lab.onLang(renderLanguage);
})();
