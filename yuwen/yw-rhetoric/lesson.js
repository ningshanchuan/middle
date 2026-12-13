(() => {
  const one = Lab.$, all = Lab.$$, L = Lab.L;
  const esc = value => String(value).replace(/[&<>"]/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[char]));
  const keys = Object.keys(DEV);
  const taggedDevices = ['对偶', '拟人', '引用', '反问'];
  const verse = new Set(['木兰诗', '望庐山瀑布', '观书有感', '白雪歌送武判官归京', '静夜思', '秋浦歌', '赠汪伦', '书山学海']);
  const prose = new Set(['春', '从百草园到三味书屋']);
  const workOf = source => source?.match(/《([^》]+)》/)?.[1];
  const styleOf = work => verse.has(work) ? 'verse' : prose.has(work) ? 'prose' : 'wenyan';
  const registered = new Map();
  Lab.translate(one('main'));
  function record(text, lang, work) {
    if (!text) return;
    const rows = work ? [text] : Lab.paragraphClips(text, lang);
    rows.forEach(row => registered.set(JSON.stringify([row, lang, work]), work ?
      [row, lang, {style:styleOf(work), work}] : [row, lang]));
  }
  function pair(value) {
    record(value.en, 'en');
    record(value.zh, 'zh');
    return esc(L(value));
  }
  function quote(text, work, highlight = '') {
    record(text, 'zh', work);
    const at = highlight ? text.indexOf(highlight) : -1;
    const html = at === -1 ? esc(text) :
      esc(text.slice(0, at)) + '<mark>' + esc(highlight) + '</mark>' + esc(text.slice(at + highlight.length));
    const meta = work ? ' data-read-style="' + styleOf(work) + '" data-work="' + esc(work) + '"' : '';
    return '<blockquote class="rh-kai rh-original pline" lang="zh-CN"' + meta + '>' + html + '</blockquote>';
  }
  function hear(text, work) {
    Lab.speak(text, {lang:'zh', style:styleOf(work), work});
  }
  function source(name) {
    return name ? '<small class="rh-attribution" data-noread>' + esc(name) + '</small>' :
      '<small class="rh-attribution" data-noread>' + esc(L(EX)) + '</small>';
  }
  function translation(en) {
    record(en, 'en');
    return Lab.lang === 'en' ? '<p class="rh-translation" lang="en">' + esc(en) + '</p>' : '';
  }
  const title = key => key === NONE ? o('Everyday wording', '普通表达') : o(DEV[key].en, key);
  const pill = (key, selected) => '<button type="button" class="rh-button" data-key="' + key +
    '" aria-pressed="' + selected + '">' + pair(title(key)) + '</button>';

  // The same renderers register the full set of reachable lesson text for collection.
  function deviceExample(key) {
    const d = DEV[key];
    return quote(d.x.map(part => part[0]).join(''), workOf(d.src)) +
      translation(DEVICE_DETAILS[key].translation) + source(d.src);
  }
  const diagramLabels = {
    本体:o('Subject', '本体'), 喻词:o('Link', '喻词'), 喻体:o('Image', '喻体'), 物:o('Thing', '物'),
    人的动作:o('Human action', '人的动作'), 夸大的数字:o('Magnified number', '夸大的数字'),
    上句:o('First half', '上句'), 下句:o('Second half', '下句'), 问:o('Question', '问'),
    答:o('Answer', '答'), 引用:o('Attribution', '引用'), '反问＝一点也不陋':o('Implied answer', '反问：不陋'),
    引用的俗语:o('Borrowed saying', '引用的俗语')
  };
  const diagrams = {
    对偶: [['谈笑有鸿儒', 0, '上句'], ['往来无白丁', 2, '下句']],
    排比: [...DEV.排比.x.filter(part => part[2])],
    反问: [['何陋之有？', 1, '问'], ['一点也不陋。', 2, '反问＝一点也不陋']]
  };
  const deviceHelp = {
    比喻:o('In 明喻, a link like 像 marks the comparison. 暗喻 says one thing is another. 借喻 uses only the image.', '明喻用“像”等词连接本体和喻体。暗喻直接说甲是乙。借喻只出现喻体。'),
    拟人:o('“The flowers smiled” gives flowers a human action. A simile would compare them to smiling faces.', '“花儿笑了”给花加上人的动作。“花儿像笑脸”用笑脸来比喻花。'),
    排比:o('Look for at least three parts with similar structure. “East market buys…” sets the pattern.', '排比至少有三项，结构相同或相近。“东市买……”带出了后文的句式。'),
    夸张:o('The deliberate stretch in “three thousand chi” calls attention to height.', '“三千尺”有意把高度写大，突出瀑布的落差。'),
    对偶:o('Chinese 对偶 pairs two parts of equal length, similar structure and related meaning.', '对偶把字数相等、结构相近、意思相关的两部分并排放在一起。'),
    设问:o('Zhu Xi asks why the pond is so clear, then explains that fresh water flows in from its source.', '朱熹先问池水为什么这样清，接着用源头的活水回答。'),
    反问:o('The writer uses a question to make a firm statement. Read the implied answer to hear the emphasis.', '作者用疑问的形式表达确定的意思。把反问改成陈述句，就能看出它强调的观点。'),
    引用:o('Writers borrow an existing line, proverb or story to support a point or enrich the language.', '引用是借用现成的名言、诗句、俗语或典故，来支持观点或增添文采。')
  };
  function deviceNotes(key) {
    const d = DEV[key], {effect, use} = DEVICE_DETAILS[key];
    const parts = (diagrams[key] || d.x).filter(part => part[2]);
    return '<h3>' + pair(title(key)) + ' <span class="rh-pinyin" data-noread>' +
      (Lab.lang === 'en' ? key + ' · ' : '') + esc(d.py) + '</span></h3>' +
      '<p>' + pair(deviceHelp[key]) + '</p><dl class="rh-diagram">' +
      parts.map(([text, tone, label]) => {
        record(text, 'zh');
        return '<div class="rh-part tone-' + tone + '"><dt class="rh-kai" lang="zh-CN">' + esc(text) +
          '</dt><dd>' + (diagramLabels[label] ? pair(diagramLabels[label]) : esc(label)) + '</dd></div>';
      }).join('') + '</dl><p>' + pair(effect) + '</p><p>' + pair(use) + '</p>' +
      '<p class="rh-cross-language"><strong>' + pair(o('English example', '英语例句')) +
      '</strong> <span lang="en">' + esc(d.enx) + '</span></p>';
  }
  let selectedDevice = '比喻';
  const seenDevices = new Set([selectedDevice]);
  function showDevice() {
    one('#device-example').innerHTML = deviceExample(selectedDevice);
    one('#device-notes').innerHTML = deviceNotes(selectedDevice);
    all('#device-buttons button').forEach(button => button.setAttribute('aria-pressed', button.dataset.key === selectedDevice));
  }
  one('#device-buttons').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    selectedDevice = button.dataset.key;
    seenDevices.add(selectedDevice);
    showDevice();
    if (seenDevices.size === keys.length) one('#device-buttons').classList.add('rh-explored');
  });
  one('#device-hear').addEventListener('click', () => {
    const device = DEV[selectedDevice];
    hear(device.x.map(part => part[0]).join(''), workOf(device.src));
  });

  const roomModern = [
    '山有仙人就出名，水有龙就显得灵异。', '这是简陋的屋子，只因我的品德高尚，就不显得简陋了。',
    '青苔给台阶添了绿意，草木的青色映入门帘。', '谈笑的是渊博的学者，来往的都是有学问的人。',
    '可以弹奏朴素的琴，也可以读佛经。', '没有乐声扰乱听觉，也没有公文使身体劳累。',
    '可与南阳诸葛亮的草庐、西蜀扬雄的亭子相比。', '孔子说，有什么简陋的呢？意思是居室并不简陋。'
  ];
  let roomLine = 7;
  const lenses = new Set(['引用', '反问']);
  function roomExample(index) {
    const [text] = LSM[index];
    const paraphrase = Lab.lang === 'zh' ? '<p class="rh-translation">' + pair(o(ROOM_EN[index], roomModern[index])) + '</p>' : translation(ROOM_EN[index]);
    return quote(text, roomWork) + paraphrase + source('刘禹锡《陋室铭》');
  }
  function roomNotes(index) {
    const [, tags, explanation] = LSM[index];
    const lineLabel = o('Inside this passage', '细读这一段');
    const annotations = index === 7 ? [['孔子云', o('Source signal', '交代引文来源')], ['何陋之有？', o('Implied statement: the room has worth', '语含判断：居室并不简陋')]] :
      index === 3 ? [['谈笑 · 有 · 鸿儒', o('First half, five characters', '上句，五字')], ['往来 · 无 · 白丁', o('Second half, five characters', '下句，五字')]] : [];
    const diagram = annotations.length ? '<dl class="rh-diagram">' + annotations.map(([text, label]) => {
      record(text, 'zh');
      return '<div class="rh-part tone-1"><dt lang="zh-CN">' + esc(text) + '</dt><dd>' + pair(label) + '</dd></div>';
    }).join('') + '</dl>' : '';
    return '<h3>' + pair(lineLabel) + '</h3><div class="rh-tags">' +
      tags.map(tag => '<span>' + pair(title(tag)) + '</span>').join('') + '</div>' + diagram + '<p>' + pair(explanation) + '</p>';
  }
  function showRoomLenses() {
    all('#room-lenses button').forEach(button => button.setAttribute('aria-pressed', lenses.has(button.dataset.key)));
    all('#room-lines button').forEach((button, index) => {
      button.setAttribute('aria-pressed', index === roomLine);
      all('.rh-tags span', button).forEach(tag => tag.classList.toggle('rh-lens-on', lenses.has(tag.dataset.key)));
    });
  }
  function showRoom() {
    one('#room-example').innerHTML = roomExample(roomLine);
    one('#room-notes').innerHTML = roomNotes(roomLine);
    showRoomLenses();
  }
  one('#room-lines').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    roomLine = Number(button.dataset.index);
    showRoom();
  });
  one('#room-lenses').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const key = button.dataset.key;
    if (lenses.has(key)) lenses.delete(key);
    else lenses.add(key);
    showRoomLenses();
  });
  one('#room-hear').addEventListener('click', () => hear(LSM[roomLine][0], roomWork));
  const recite = one('#room-recitation');
  recite.addEventListener('toggle', () => {
    if (!recite.open || one('#room-video iframe')) return;
    Lab.stopSpeech();
    const frame = document.createElement('iframe');
    frame.src = roomRecording.embed;
    frame.title = '陋室铭 · Recitation';
    frame.allowFullscreen = true;
    one('#room-video').append(frame);
  });
  const roomCounts = taggedDevices.map(key => [key, LSM.filter(([, tags]) => tags.includes(key)).length]);
  function roomChart() {
    const han = LSM.map(([line]) => line).join('').match(/\p{Script=Han}/gu).length;
    const caption = o(han + ' characters, grouped here into ' + LSM.length + ' passages.', '全文' + han + '字，本页分为' + LSM.length + '段。');
    const note = o('A passage can count for more than one device. Balanced pairs occur most often.', '一段可以计入多种修辞。这里出现最多的是对偶。');
    return '<h3>' + pair(o('Devices in the inscription', '《陋室铭》用了哪些修辞')) + '</h3><div class="rh-bars">' +
      roomCounts.map(([key, count]) => '<div><p>' + pair(title(key)) + '</p><span aria-hidden="true"><i style="--bar:' +
        (count / roomCounts[0][1] * 100) + '%"></i></span><b>' + count + '</b></div>').join('') +
      '</div><figcaption>' + pair(caption) + '</figcaption><p>' + pair(note) + '</p>';
  }

  const caseSlider = one('#case-index');
  const caseValue = one('#case-value');
  caseSlider.max = CASES.length;
  function caseExample(index) {
    const {s, src, k} = CASES[index];
    return quote(s, workOf(src), k) + translation(CASE_EN[index]) + source(src);
  }
  function caseNotes(index) {
    const {d, k, ex} = CASES[index];
    record(k, 'zh');
    return '<h3>' + pair(title(d)) + '</h3><dl class="rh-diagram"><div class="rh-part tone-1"><dt lang="zh-CN">' +
      esc(k) + '</dt><dd>' + pair(o('Words to notice', '值得留意的词句')) + '</dd></div></dl><p>' +
      pair(ex) + '</p><p>' + pair(CASE_NOTES[d]) + '</p>';
  }
  function showCase() {
    const index = Number(caseSlider.value) - 1;
    one('#case-example').innerHTML = caseExample(index);
    one('#case-notes').innerHTML = caseNotes(index);
    caseValue.value = caseSlider.value + ' / ' + CASES.length;
    caseSlider.setAttribute('aria-valuetext', caseValue.value + ' · ' + L(title(CASES[index].d)));
  }
  caseSlider.addEventListener('input', showCase);

  const sceneControl = one('#rewrite-scene');
  const rewriteSlider = one('#rewrite-index');
  const rewriteButtons = one('#rewrite-devices');
  let sceneIndex = 0, rewriteKey = '比喻';
  function rewriteExample(scene, key, index) {
    const plain = o(PLAIN_EN[scene], UP[scene].plain);
    const device = UP[scene].d[key];
    const choice = device.ch[index];
    const text = device.tpl.replace('{}', choice.text);
    return '<p class="rh-plain"><strong>' + pair(o('Before', '原句')) + '</strong> ' + pair(plain) + '</p>' +
      quote(text, choice.work, choice.text) + translation(REWRITE_EN[scene][key][index]);
  }
  function rewriteNotes(scene, key, index) {
    const device = UP[scene].d[key], choice = device.ch[index];
    return '<h3>' + pair(o('What this wording does', '这版词句的效果')) + '</h3><dl class="rh-diagram">' +
      '<div class="rh-part tone-0"><dt>' + pair(o(PLAIN_EN[scene], UP[scene].plain)) + '</dt><dd>' + pair(o('Starting point', '原句')) +
      '</dd></div><div class="rh-part tone-1"><dt lang="zh-CN">' + esc(choice.text) +
      '</dt><dd>' + pair(o('New wording', '替换的词句')) + '</dd></div></dl><p>' + pair(choice.why) + '</p>';
  }
  function showRewrite() {
    const index = Number(rewriteSlider.value) - 1;
    const count = UP[sceneIndex].d[rewriteKey].ch.length;
    rewriteSlider.max = count;
    one('#rewrite-value').value = (index + 1) + ' / ' + count;
    rewriteSlider.setAttribute('aria-valuetext', (index + 1) + ' / ' + count);
    one('#rewrite-example').innerHTML = rewriteExample(sceneIndex, rewriteKey, index);
    one('#rewrite-notes').innerHTML = rewriteNotes(sceneIndex, rewriteKey, index);
    all('button', rewriteButtons).forEach(button => button.setAttribute('aria-pressed', button.dataset.key === rewriteKey));
  }
  function showRewriteButtons() {
    rewriteButtons.innerHTML = Object.keys(UP[sceneIndex].d).map(key => pill(key, key === rewriteKey)).join('');
  }
  sceneControl.addEventListener('change', () => {
    sceneIndex = Number(sceneControl.value);
    rewriteKey = Object.keys(UP[sceneIndex].d)[0];
    rewriteSlider.value = 1;
    showRewriteButtons();
    showRewrite();
  });
  rewriteButtons.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    rewriteKey = button.dataset.key;
    rewriteSlider.value = 1;
    showRewrite();
  });
  rewriteSlider.addEventListener('input', showRewrite);

  const answerControl = one('#answer-case');
  const answerSlider = one('#answer-step');
  let answerIndex = 0;
  const answerLabels = [o('Device', '手法'), o('How it works', '怎么写'), o('What it shows', '写出了什么'), o('Feeling or effect', '情感或作用')];
  function answerExample(index, step) {
    const example = CASES[ANSWER_CASES[index]], overlap = index === 2;
    const text = overlap ? LSM[7][0] : example.s;
    return quote(text, workOf(example.src), ANSWER_FOCUS[index][step]) +
      translation(overlap ? ROOM_EN[7] : CASE_EN[ANSWER_CASES[index]]) + source(example.src);
  }
  function answerNotes(index, step) {
    return '<h3>' + pair(o('A worked explanation', '一段完整的赏析')) + '</h3><dl class="rh-reasoning">' +
      AB[index].steps.map((zh, i) => '<div' + (i === step ? ' aria-current="step"' : '') + '><dt>' +
        pair(answerLabels[i]) + '</dt><dd>' + pair(o(ANSWER_EN[index][i], zh)) + '</dd></div>').join('') +
      '</dl><p>' + pair(AB[index].note) + '</p>';
  }
  function showAnswer() {
    const step = Number(answerSlider.value) - 1;
    one('#answer-value').value = (step + 1) + ' / 4';
    answerSlider.setAttribute('aria-valuetext', (step + 1) + ' / 4 · ' + L(answerLabels[step]));
    one('#answer-example').innerHTML = answerExample(answerIndex, step);
    one('#answer-notes').innerHTML = answerNotes(answerIndex, step);
  }
  answerControl.addEventListener('change', () => {
    answerIndex = Number(answerControl.value);
    answerSlider.value = 1;
    showAnswer();
  });
  answerSlider.addEventListener('input', showAnswer);

  function renderOptions(el, items, active) {
    el.innerHTML = items.map((item, index) => '<option value="' + index + '">' + pair(item) + '</option>').join('');
    el.value = active;
  }
  function renderExhibits() {
    one('#device-buttons').innerHTML = keys.map(key => pill(key, key === selectedDevice)).join('');
    showDevice();
    one('#room-lenses').innerHTML = taggedDevices.map(key => pill(key, lenses.has(key))).join('');
    one('#room-lines').innerHTML = LSM.map(([text, tags], index) => '<button type="button" data-index="' + index +
      '" aria-pressed="' + (roomLine === index) + '"><span class="rh-kai pline" lang="zh-CN" data-read-style="wenyan" data-work="陋室铭">' +
      esc(text) + '</span><span class="rh-tags">' + tags.map(key => '<span data-key="' + key + '">' +
        pair(title(key)) + '</span>').join('') + '</span></button>').join('');
    one('#figLsm').innerHTML = roomChart();
    showRoom();
    showCase();
    renderOptions(sceneControl, REWRITE_SCENES, sceneIndex);
    showRewriteButtons();
    showRewrite();
    renderOptions(answerControl, ANSWER_TITLES, answerIndex);
    showAnswer();
    one('#answer-templates').innerHTML = keys.map(key => '<dt>' + pair(title(key)) + '</dt><dd>' +
      pair(DEV[key].tpl) + '</dd>').join('');
    one('#links').innerHTML = LINKS.map(([url, name, desc, domain]) => '<a class="linkcard" href="' + esc(url) +
      '" target="_blank" rel="noopener"><b>' + pair(name) + '</b><span>' + pair(desc) +
      '</span><small data-noread>' + domain + ' ↗</small></a>').join('');
  }

  const waterfall = one('#waterfall-art');
  const seek = one('#waterfall-view');
  const motion = one('#waterfall-motion');
  const poem = o('The torrent plunges from the cliff. It looks like the Milky Way falling from the sky.', '瀑布飞泻而下，仿佛银河从高空落下来。');
  const originalVerse = '飞流直下三千尺，疑是银河落九天。';
  const phases = [o('Cliff', '山崖'), o('Water and stars', '水幕与星光'), o('Milky Way', '银河')];
  const motionLabels = [o('Pause motion', '暂停动画'), o('Play motion', '播放动画'), o('Still view', '静止画面')];
  mountWaterfall(waterfall, seek, motion, (paused, reduced) => {
    const value = Number(seek.value);
    const phase = phases[value < 24 ? 0 : value < 75 ? 1 : 2];
    one('#waterfall-value').value = value + '% · ' + L(phase);
    seek.setAttribute('aria-valuetext', one('#waterfall-value').value);
    motion.textContent = L(motionLabels[reduced ? 2 : paused ? 1 : 0]);
    motion.disabled = reduced;
    one('#water-line').classList.toggle('rh-poem-active', value < 75);
    one('#star-line').classList.toggle('rh-poem-active', value >= 24);
  });
  one('#waterfall-hear').addEventListener('click', () => hear(originalVerse, '望庐山瀑布'));

  // Gallery viewer is shared; keep its source and license text out of the reader.
  function prepareMedia() {
    all('.lp-credit, .lp-view .cap small:first-of-type, .pl-cr').forEach(node => node.setAttribute('data-noread', ''));
    all('#gallery .lp-card').forEach((card, index) => {
      const picture = one('.lp-imgwrap', card);
      if (!picture || picture.tabIndex === 0) return;
      picture.tabIndex = 0;
      picture.setAttribute('role', 'button');
      picture.setAttribute('aria-label', L(PHOTOS[index]));
      picture.addEventListener('keydown', event => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        picture.click();
      });
    });
  }
  LabPhotos.render('#gallery', PHOTOS, {fold:false});
  const mediaObserver = new MutationObserver(records => {
    if (records.some(({target, addedNodes}) => target.closest?.('.lp-view,.pl-card,.lm-info') ||
      [...addedNodes].some(node => node.nodeType === 1 && node.matches('.lp-view,.pl-card,.lp-gallery')))) prepareMedia();
  });
  mediaObserver.observe(document.body, {childList:true, subtree:true});

  const atlas = one('.lab-atlas');
  const placeList = one('#place-list');
  const mapPractice = one('#map-practice');
  const placeIds = atlas.dataset.places.split(',');
  function renderPlaces() {
    if (!window.LabGaz) return;
    placeList.innerHTML = placeIds.map(id => {
      const place = LabGaz.P[id];
      if (!place) return '';
      record(LabGaz.sayOf(place, 'en'), 'en');
      record(LabGaz.sayOf(place, 'zh'), 'zh');
      return '<button type="button" class="rh-button pl-link" data-place="' + id + '">' + pair(place) + '</button>';
    }).join('');
  }
  let placeTrigger = null;
  const placeDialogObserver = new MutationObserver(records => {
    for (const {addedNodes, removedNodes} of records) {
      const dialog = [...addedNodes].find(node => node.nodeType === 1 && node.matches('.pl-card'));
      if (dialog && placeList.contains(document.activeElement)) {
        placeTrigger = document.activeElement;
        dialog.setAttribute('aria-label', one('h4', dialog).textContent);
        one('.pl-x', dialog).focus({preventScroll:true});
      }
      if (placeTrigger && [...removedNodes].some(node => node.nodeType === 1 && node.matches('.pl-card'))) {
        if (document.activeElement === document.body) placeTrigger.focus({preventScroll:true});
        placeTrigger = null;
      }
    }
  });
  placeDialogObserver.observe(document.body, {childList:true});
  mapPractice.addEventListener('click', () => {
    const start = one('button[data-m="quiz"]', atlas);
    if (!start) return;
    atlas.setAttribute('data-practicing', '');
    start.click();
    one('#lesson-map').scrollIntoView();
    one('button[data-m="explore"]', atlas)?.focus({preventScroll:true});
  });
  atlas.addEventListener('click', event => {
    if (event.target.closest('button[data-m="explore"],button[data-q="back"]')) atlas.removeAttribute('data-practicing');
  });
  const mapObserver = new MutationObserver(() => {
    const canvas = one('canvas', atlas);
    if (!canvas) return;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-labelledby', 'map-caption');
    renderPlaces();
    mapPractice.hidden = !one('button[data-m="quiz"]', atlas);
    mapObserver.disconnect();
  });
  mapObserver.observe(atlas, {childList:true, subtree:true});
  Lab.onLang(renderPlaces);

  function watchCompletion() {
    let correct = 0, answered = 0;
    const quiz = one('#quiz');
    const quizStar = document.createElement('p');
    const sortStar = document.createElement('p');
    quizStar.className = sortStar.className = 'rh-star';
    quizStar.setAttribute('role', 'status');
    sortStar.setAttribute('role', 'status');
    quiz.after(quizStar);
    one('#sort').after(sortStar);
    const quizDone = o('★ Quiz complete', '★ 测验完成');
    const sortDone = o('★ Sorting complete', '★ 分类完成');
    const quizBright = o('★ Quiz complete · 9 or more correct', '★ 测验完成 · 答对至少九题');
    let sorted = false;
    function stars() {
      quizStar.textContent = answered === QUIZ.length ? L(correct >= 9 ? quizBright : quizDone) : '';
      sortStar.textContent = sorted ? L(sortDone) : '';
    }
    quiz.addEventListener('click', event => {
      const choice = event.target.closest('.opt');
      if (choice?.disabled) return;
      if (choice) {
        queueMicrotask(() => {
          answered++;
          if (choice.classList.contains('right')) correct++;
          stars();
        });
      } else if (event.target.closest('.qnext') && !quiz.querySelector('.opt')) {
        answered = correct = 0;
        stars();
      }
    }, true);
    const sorter = one('#sort');
    function prepareSorter() {
      const pool = one('.pool', sorter);
      if (!pool) return;
      all('.chip', sorter).forEach(chip => {
        const inPool = pool.contains(chip);
        chip.tabIndex = inPool ? 0 : -1;
        if (inPool) {
          chip.setAttribute('role', 'button');
          chip.setAttribute('aria-pressed', chip.classList.contains('sel'));
        } else {
          chip.removeAttribute('role');
          chip.removeAttribute('aria-pressed');
        }
      });
      all('.bin', sorter).forEach(bin => {
        bin.tabIndex = 0;
        one('h4', bin).id = 'sort-bin-' + bin.dataset.bin;
        bin.setAttribute('aria-labelledby', 'sort-bin-' + bin.dataset.bin);
        bin.setAttribute('role', 'button');
      });
      one('.result', sorter).setAttribute('role', 'status');
      sorted = !one('.chip', pool) && !!one('.bin .chip', sorter);
      stars();
    }
    sorter.addEventListener('keydown', event => {
      const control = event.target.closest('.pool .chip, .bin');
      if (event.target !== control || (event.key !== 'Enter' && event.key !== ' ')) return;
      event.preventDefault();
      const selected = one('.pool .sel', sorter);
      control.click();
      if (control.matches('.pool .chip.sel')) one('.bin', sorter).focus();
      if (selected && control.matches('.bin')) (one('.pool .chip', sorter) || one('.sreset', sorter)).focus();
    });
    sorter.addEventListener('click', () => queueMicrotask(prepareSorter));
    new MutationObserver(prepareSorter).observe(sorter, {childList:true, subtree:true});
    prepareSorter();
    Lab.onLang(stars);
    [quizDone, sortDone, quizBright].forEach(pair);
  }
  Lab.quiz(one('#quiz'), QUIZ, {count:12});
  Lab.sort(one('#sort'), SORT);
  watchCompletion();

  const staticText = all('main [data-zh]').filter(node => !node.closest('[data-noread]'));
  Lab.readAll(() => {
    staticText.forEach(node => pair(o(node.dataset.en ?? node.textContent.trim(), node.dataset.zh)));
    record(originalVerse, 'zh', '望庐山瀑布');
    [poem, ...phases, ...motionLabels, ...PHOTOS.map(item => o(item.en, item.zh)),
      ...SORT.bins, ...SORT.items].forEach(pair);
    keys.forEach(key => { deviceExample(key); deviceNotes(key); record(DEV[key].enx, 'en'); });
    LSM.forEach((_, index) => { roomExample(index); roomNotes(index); pair(o(ROOM_EN[index], roomModern[index])); });
    CASES.forEach((_, index) => { caseExample(index); caseNotes(index); });
    UP.forEach((scene, index) => Object.entries(scene.d).forEach(([key, device]) => device.ch.forEach((choice, i) => {
      rewriteExample(index, key, i);
      rewriteNotes(index, key, i);
      record(choice.text, 'zh');
    })));
    ANSWER_CASES.forEach((_, index) => { answerExample(index, 0); answerNotes(index, 0); });
    return [...registered.values()];
  });
  renderExhibits();
  prepareMedia();
  Lab.onLang(renderExhibits);
  Lab.onLang(prepareMedia);
})();
