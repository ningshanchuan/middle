(() => {
  'use strict';
  const B = (en, zh) => ({en, zh});
  const L = Lab.L;
  const $ = id => document.getElementById(id);
  const local = (element, text) => { element.textContent = L(text); };
  const poems = [
    {
      id: 'land',
      intro: B('The speaker imagines being a bird that sings for the land. At the end, the speaker explains the tears.', '诗中的“我”设想自己是一只鸟，为土地歌唱。诗末，说话人解释了自己含泪的原因。'),
      moments: [
        {pick: B('The bird', '设想中的鸟'), at: B('Lines 1–2 · “If”', '第 1–2 行 · “假如”'),
          scene: B('“If” introduces the imagined bird. The speaker pictures singing with a hoarse voice.', '“假如”引出设想中的鸟。说话人想象自己用嘶哑的喉咙歌唱。'),
          note: B('The first word makes the bird an imagined form for the speaker.', '开头的“假如”说明鸟是说话人设想的形象。')},
        {pick: B('Land and river', '土地和河流'), at: B('Lines 3–8 · The land returns', '第 3–8 行 · 再次写到土地'),
          scene: B('The song names the storm-struck land and the river. After the bird dies, its feathers decay in the soil.', '鸟唱到受风雨击打的土地，也唱到河流。鸟死后，羽毛在泥土里腐烂。'),
          note: B('In line 3, a storm strikes the land. In line 8, the feathers decay in that soil.', '第 3 行写暴风雨击打土地。第 8 行写鸟的羽毛在土地里腐烂。')},
        {pick: B('The closing voice', '末尾的声音'), at: B('Lines 9–10 · A question and answer', '第 9–10 行 · 末尾的问答'),
          scene: B('The dotted line marks the land again. The speaker explains that love for the land brings tears.', '虚线再次标出土地。说话人说，流泪是因为爱这片土地。'),
          note: B('The answer in line 10 links the tears to the land. Compare this direct statement with the opening “if.”', '第 10 行把泪水与土地联系起来。对照开头的“假如”，这里直接说出了感情。')}
      ],
      model: {
        source: B('Practice sentence based on the imagined voice in lines 1–2.', '练习语取材于第 1–2 行的设想。'),
        parts: [B('If I had wings', '假如我有翅膀'), B('I would sing into the wind.', '我就迎着风唱歌。')],
        flow: B('A continues straight into the singing. The condition and its result stay close together.', 'A 紧接着读出唱歌的事。设想的条件和结果连在一起。'),
        pause: B('B leaves a gap after the wings. The listener waits longer to hear what the speaker would do.', 'B 在“翅膀”后停一拍。听众要多等一会儿，才知道说话人想做什么。')
      }
    },
    {
      id: 'reef',
      intro: B('An observer describes waves striking a reef. In the second stanza, the observer describes the rock’s face.', '一个观察者写海浪扑向礁石。第二节写到了礁石的脸。'),
      moments: [
        {pick: B('The waves', '海浪'), at: B('Lines 1–4 · Wave after wave', '第 1–4 行 · 一浪接一浪'),
          scene: B('Line 1 names a wave twice. Each new wave breaks at the reef’s feet.', '第 1 行两次写到浪。浪扑到礁石脚下，碎成了白沫。'),
          note: B('The repeated wave in line 1 helps us hear the rhythm of the blows.', '第 1 行把浪写了两次，读起来像两次接连的冲击。')},
        {pick: B('The marks', '礁石的伤痕'), at: B('Lines 5–6 · The cut surface', '第 5–6 行 · 像刀砍的痕迹'),
          scene: B('The marks brighten. The poem compares the marks on the reef’s face and body to cuts from a blade.', '石上的痕迹亮起来。诗中写礁石的脸上和身上留着刀砍般的痕迹。'),
          note: B('A face and body make the marks seem like wounds. The observer has moved from the waves to the rock.', '有了脸和身体，石上的痕迹就像伤口。观察的重点也由海浪移到了礁石。')},
        {pick: B('The smile', '礁石的微笑'), at: B('Lines 7–8 · Still standing', '第 7–8 行 · 仍然屹立'),
          scene: B('The dotted line traces the reef. The observer gives the scarred rock a smile as it faces the sea.', '虚线勾出礁石。它带着伤痕，仍朝着海洋微笑。'),
          note: B('The reef stands and smiles after the blows. Those actions support a reading about endurance.', '礁石受击后仍站着，还在微笑。依据这两处动作，可以读出它的坚韧。')}
      ],
      model: {
        source: B('Practice sentence based on the breaking wave in lines 3–4.', '练习语取材于第 3–4 行写浪碎开的地方。'),
        parts: [B('Each wave strikes the rock', '浪头撞上礁石'), B('and breaks into foam.', '散成一片白沫。')],
        flow: B('A keeps the strike and the breakup close together. The two actions sound linked.', 'A 把撞上和碎开连着读，听起来是接连发生的动作。'),
        pause: B('B lingers at the impact. The listener waits a beat before hearing about the foam.', 'B 在撞上礁石后留出一点时间，听众稍后才听到白沫散开。')
      }
    }
  ];
  const copy = {
    pause: B('Pause scenes', '暂停画面'), resume: B('Resume scenes', '继续播放画面'),
    reduced: B('Still scenes', '静止画面'), saved: B('Location saved in the notebook.', '已将这处诗行记入笔记。'),
    pinnedSession: B('Location saved for this visit.', '本次打开页面时可在笔记中查看。'),
    empty: B('No location saved yet.', '还没有记入诗行。'),
    signature: B('Ai Qing’s handwritten signature in Chinese', '艾青手写的中文签名'),
    preview: B('Watch the two tracks reach the second phrase.', '看两轨什么时候读到后半句。'),
    compare: B('A continues. B waits at the dashed gap.', 'A 连着读。B 在虚线处停一会儿。'),
    comparisonDone: B('Both tracks finished. B reached the second phrase later.', '两轨都已播完。B 晚一些读到后半句。'),
    pauseCompare: B('Pause comparison', '暂停对照'), resumeCompare: B('Resume comparison', '继续对照'),
    comparisonPaused: B('Comparison paused.', '对照已暂停。'),
    silentFallback: B('Audio is unavailable. Follow the highlighted phrases.', '当前无法朗读。请跟随高亮的词句。'),
    timingReset: B('Playback stopped.', '已停止播放。'),
    sourceNeeded: B('Complete all four fields to save the card.', '填完四项再保存卡片。'),
    sourceSaved: B('Source card saved on this device.', '来源卡已保存在当前设备的浏览器。'),
    sourceSession: B('Source card saved for this visit.', '来源卡已保存在本次页面中。'),
    storageOff: B('This browser cannot store notes. They are available for this visit.', '当前浏览器无法存储笔记。笔记仅在本次打开的页面中保留。')
  };
  const storageKey = 'yw-ai-qing-notebook-v1';
  let storageAvailable = true;
  let stored = {};
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try { stored = JSON.parse(saved) || {}; } catch { stored = {}; }
    }
  } catch { storageAvailable = false; }
  const selected = [0, 0];
  const pins = poems.map((poem, index) => poem.moments[stored.pins?.[index]] ? stored.pins[index] : null);
  const drafts = poems.map((_, index) => typeof stored.drafts?.[index] === 'string' ? stored.drafts[index] : '');
  const sourceIds = ['third-title', 'third-edition', 'third-location', 'third-note'];
  const fields = sourceIds.map($);
  let source = Array.isArray(stored.source) && stored.source.length === fields.length && stored.source.every(value => typeof value === 'string' && value.trim()) ? stored.source : null;
  let sourceLocked = Boolean(source);
  let sourceMessage = null;
  const pinFeedback = [null, null];

  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify({pins, drafts, source})); }
    catch { storageAvailable = false; }
    if (!storageAvailable) local($('storage-note'), copy.storageOff);
  }

  function showNote(poem, index) {
    const moment = poem.moments[pins[index]];
    local($(poem.id + '-note-locator'), moment?.at || copy.empty);
    $(poem.id + '-note-text').textContent = L(moment?.note);
  }

  function showScene(poem, index) {
    const current = selected[index];
    const sheet = $(poem.id + '-sheet');
    sheet.dataset.scene = current;
    sheet.querySelectorAll('.ai-picks button').forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === current));
      button.setAttribute('aria-label', L(poem.moments[i].pick));
      local(button, poem.moments[i].pick);
    });
    const moment = poem.moments[current];
    local($(poem.id + '-locator'), moment.at);
    local($(poem.id + '-caption'), moment.scene);
    local($(poem.id + '-intro-text'), poem.intro);
    local($(poem.id + '-pin-status'), pinFeedback[index]);
  }

  for (const [index, poem] of poems.entries()) {
    const picks = $(poem.id + '-picks');
    for (const i of poem.moments.keys()) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'ai-button';
      button.setAttribute('aria-controls', poem.id + '-caption');
      button.addEventListener('click', () => {
        selected[index] = i;
        pinFeedback[index] = null;
        showScene(poem, index);
      });
      picks.append(button);
    }
    $(poem.id + '-intro').addEventListener('click', () => {
      stopTiming();
      renderTiming();
      $(poem.id + '-intro-text').hidden = false;
      Lab.speak(L(poem.intro));
    });
    $(poem.id + '-pin').addEventListener('click', () => {
      pins[index] = selected[index];
      showNote(poem, index);
      save();
      pinFeedback[index] = storageAvailable ? copy.saved : copy.pinnedSession;
      local($(poem.id + '-pin-status'), pinFeedback[index]);
    });
    const draft = $(poem.id + '-draft');
    draft.value = drafts[index];
    draft.addEventListener('input', () => {
      drafts[index] = draft.value;
      save();
    });
  }

  const spread = $('ai-spread');
  const motionButton = $('motion');
  const motionSetting = matchMedia('(prefers-reduced-motion: reduce)');
  let running = true;

  function showMotion() {
    const canMove = !motionSetting.matches;
    spread.classList.toggle('is-moving', running && canMove);
    motionButton.disabled = !canMove;
    local(motionButton, canMove ? (running ? copy.pause : copy.resume) : copy.reduced);
  }

  if ('IntersectionObserver' in window) {
    const onScreen = new IntersectionObserver(([entry]) => {
      spread.classList.toggle('is-visible', entry.isIntersecting);
    });
    onScreen.observe(spread);
  } else spread.classList.add('is-visible');
  motionSetting.addEventListener('change', showMotion);
  motionButton.onclick = () => { running = !running; showMotion(); };

  function resetViews(replay) {
    if (spokenRun) {
      stopTiming();
      renderTiming();
    } else Lab.stopSpeech();
    selected.fill(0);
    pinFeedback.fill(null);
    poems.forEach(poem => { $(poem.id + '-intro-text').hidden = true; });
    poems.forEach(showScene);
    spread.classList.add('is-reset');
    spread.getBoundingClientRect();
    spread.classList.remove('is-reset');
    running = replay;
    showMotion();
  }

  $('reset-views').onclick = () => resetViews(false);
  $('replay-views').onclick = () => resetViews(true);

  const tracks = [$('reading-flow'), $('reading-pause')];
  const timingButtons = [$('timing-land'), $('timing-reef')];
  const voice = $('with-voice');
  const pauseLength = $('pause-length');
  const pauseTiming = $('pause-timing');
  const score = $('timing').querySelector('.ai-score');
  const phraseMs = 850;
  let timingPoem = 0;
  let modelMessage = copy.preview;
  let spokenRun = false;
  let previewed = false;
  let timer;
  let runId = 0;
  let comparison = null;
  let frame;
  let rangeDrag = null;

  function renderTiming() {
    const model = poems[timingPoem].model;
    timingButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === timingPoem)));
    local($('timing-source'), model.source);
    for (const row of tracks) {
      row.querySelectorAll('.ai-part').forEach((part, i) => local(part, model.parts[i]));
    }
    renderDelay();
    showTimingMessage();
  }

  function renderDelay() {
    const units = Lab.lang === 'zh' ? ' 毫秒' : ' ms';
    $('pause-value').textContent = pauseLength.value + units;
    pauseLength.setAttribute('aria-valuetext', pauseLength.value + units);
    const delay = Number(comparison && rangeDrag ? rangeDrag.value : pauseLength.value);
    const total = 2 * phraseMs + delay;
    score.style.setProperty('--phrase-width', (100 * phraseMs / total) + '%');
    tracks[1].style.setProperty('--second-start', (100 * (phraseMs + delay) / total) + '%');
  }

  function showTimingMessage() {
    local($('timing-effect'), modelMessage);
    const canPause = Boolean(comparison && !comparison.finished);
    pauseTiming.setAttribute('aria-disabled', String(!canPause));
    local(pauseTiming, canPause && comparison.paused ? copy.resumeCompare : copy.pauseCompare);
  }

  function stopTiming(message = copy.preview) {
    runId++;
    clearTimeout(timer);
    if (spokenRun) Lab.stopSpeech();
    spokenRun = false;
    cancelAnimationFrame(frame);
    comparison = null;
    tracks.forEach(row => {
      row.dataset.phase = '';
      row.style.removeProperty('--playhead');
    });
    score.classList.remove('is-comparing');
    modelMessage = message;
  }

  function joined(parts, lang) {
    return parts.map(part => part[lang]).join(lang === 'zh' ? '' : ' ');
  }

  function playTrack(withPause) {
    stopTiming();
    previewed = true;
    spokenRun = voice.checked;
    const id = runId;
    const model = poems[timingPoem].model;
    const row = tracks[Number(withPause)];
    const pauseMs = Number(pauseLength.value);
    const lang = Lab.lang;
    const later = (ms, next) => { timer = setTimeout(() => { if (runId === id) next(); }, ms); };
    const finish = () => {
      stopTiming(modelMessage);
      showTimingMessage();
    };

    function sayOrWait(text, duration, next, withoutAudio = () => later(duration, next)) {
      if (!spokenRun) { later(duration, next); return; }
      let done = false;
      const fallback = () => {
        done = true;
        Lab.stopSpeech();
        spokenRun = false;
        modelMessage = copy.silentFallback;
        showTimingMessage();
        withoutAudio();
      };
      later(9000, fallback);
      const speech = Lab.speak(text, {lang, inner: true, onend: ok => {
        if (done || id !== runId) return;
        clearTimeout(timer);
        if (ok) { done = true; next(); }
        else fallback();
      }});
      if (!speech && !done) { clearTimeout(timer); fallback(); }
    }

    modelMessage = withPause ? model.pause : model.flow;
    showTimingMessage();
    const second = () => {
      row.dataset.phase = 'second';
      sayOrWait(model.parts[1][lang], phraseMs, finish);
    };
    function playPhrases() {
      row.dataset.phase = 'first';
      sayOrWait(model.parts[0][lang], phraseMs, () => {
        if (!withPause) { second(); return; }
        row.dataset.phase = 'gap';
        later(pauseMs, second);
      });
    }
    if (!withPause && spokenRun) {
      row.dataset.phase = 'all';
      sayOrWait(joined(model.parts, lang), 2 * phraseMs, finish, playPhrases);
    } else playPhrases();
  }

  function drawComparison(now) {
    const state = comparison;
    state.started ??= now - state.elapsed;
    state.elapsed = Math.min(now - state.started, state.total);
    const x = (100 * state.elapsed / state.total) + '%';
    tracks.forEach((row, i) => {
      const start = phraseMs + (i ? state.delay : 0);
      const phase = state.elapsed < phraseMs ? 'first' : state.elapsed < start ? 'gap'
        : state.elapsed < start + phraseMs ? 'second' : 'done';
      if (row.dataset.phase !== phase) row.dataset.phase = phase;
      if (!motionSetting.matches) row.style.setProperty('--playhead', x);
    });
    if (state.elapsed < state.total) frame = requestAnimationFrame(drawComparison);
    else {
      state.finished = true;
      modelMessage = copy.comparisonDone;
      showTimingMessage();
    }
  }

  function playComparison() {
    stopTiming(copy.compare);
    previewed = true;
    const delay = Number(pauseLength.value);
    comparison = {delay, total: 2 * phraseMs + delay, elapsed: 0};
    score.classList.add('is-comparing');
    showTimingMessage();
    drawComparison(performance.now());
  }

  function setComparisonPaused(paused) {
    if (!comparison || comparison.finished || comparison.paused === paused) return;
    comparison.paused = paused;
    cancelAnimationFrame(frame);
    if (!paused) {
      comparison.started = null;
      frame = requestAnimationFrame(drawComparison);
    }
    modelMessage = paused ? copy.comparisonPaused : copy.compare;
    showTimingMessage();
  }

  const previewTarget = score.querySelector('.ai-score-rows');
  if ('IntersectionObserver' in window) {
    const timingObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !previewed && !motionSetting.matches) playComparison();
      if (!entry.isIntersecting && comparison && !comparison.finished) setComparisonPaused(true);
    }, {threshold: 0.35});
    timingObserver.observe(previewTarget);
  }
  motionSetting.addEventListener('change', () => {
    if (motionSetting.matches && comparison) setComparisonPaused(true);
  });

  $('compare-timing').onclick = playComparison;
  pauseTiming.onclick = () => { if (comparison) setComparisonPaused(!comparison.paused); };
  $('play-flow').onclick = () => playTrack(false);
  $('play-pause').onclick = () => playTrack(true);
  $('stop-timing').onclick = () => {
    previewed = true;
    stopTiming(copy.timingReset);
    renderTiming();
  };
  $('reset-timing').onclick = () => {
    previewed = true;
    stopTiming();
    timingPoem = 0;
    voice.checked = false;
    pauseLength.value = pauseLength.defaultValue;
    renderTiming();
  };
  timingButtons.forEach((button, i) => button.onclick = () => {
    previewed = true;
    stopTiming();
    timingPoem = i;
    renderTiming();
  });

  pauseLength.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    previewed = true;
    rangeDrag = {id: event.pointerId, value: pauseLength.value};
  });
  function finishRange(event, cancelled) {
    if (!rangeDrag || event.pointerId !== rangeDrag.id) return;
    const before = rangeDrag.value;
    rangeDrag = null;
    if (cancelled) pauseLength.value = before;
    else if (pauseLength.value !== before) stopTiming();
    renderTiming();
  }
  window.addEventListener('pointerup', event => finishRange(event, false));
  window.addEventListener('pointercancel', event => finishRange(event, true));
  pauseLength.addEventListener('input', () => {
    if (rangeDrag) renderDelay();
    else {
      previewed = true;
      stopTiming();
      renderTiming();
    }
  });
  voice.onchange = () => { if (spokenRun) $('stop-timing').click(); };
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !score.contains(document.activeElement)) return;
    if (rangeDrag) finishRange({pointerId: rangeDrag.id}, true);
    else $('stop-timing').click();
  });

  const form = $('source-form');
  const saveSource = form.querySelector('[type="submit"]');
  const editSource = $('edit-source');
  if (source) fields.forEach((field, i) => { field.value = source[i]; });

  function renderSource() {
    fields.forEach(field => { field.readOnly = sourceLocked; });
    saveSource.hidden = sourceLocked;
    editSource.hidden = !sourceLocked;
    $('source-status').textContent = sourceMessage ? L(sourceMessage) : '';
    if (!storageAvailable) local($('storage-note'), copy.storageOff);
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (sourceLocked) return;
    const values = fields.map(field => field.value.trim());
    const missing = values.indexOf('');
    fields.forEach((field, i) => {
      if (values[i]) field.removeAttribute('aria-invalid');
      else field.setAttribute('aria-invalid', 'true');
    });
    if (missing !== -1) {
      sourceMessage = copy.sourceNeeded;
      renderSource();
      fields[missing].focus();
      return;
    }
    source = values;
    sourceLocked = true;
    save();
    sourceMessage = storageAvailable ? copy.sourceSaved : copy.sourceSession;
    renderSource();
    editSource.focus();
  });
  form.addEventListener('input', event => event.target.removeAttribute('aria-invalid'));
  editSource.onclick = () => {
    sourceLocked = false;
    sourceMessage = null;
    renderSource();
    fields[0].focus();
  };

  const quiz = [
    {q: B('What does “if” tell you about the opening bird?', '开头的“假如”说明这只鸟是什么样的形象？'),
      options: [B('The speaker imagines being the bird.', '说话人设想自己是一只鸟。'), B('The poem records a bird species.', '诗记录了一种鸟。'), B('A bird answers the speaker.', '一只鸟在回答说话人。'), B('The bird writes the poem.', '这首诗由这只鸟写成。')], answer: 0,
      explain: B('“If” sets up an imagined situation. That situation lets the speaker voice feelings through a bird.', '“假如”引出一个设想。说话人借鸟的形象表达感情。')},
    {q: B('Where does the speaker give the reason for the tears?', '哪一处直接说明了说话人含泪的原因？'),
      options: [B('The title', '标题'), B('The opening condition', '开头的假设'), B('The answer in line 10', '第 10 行的回答'), B('The line about the river', '写河流的一行')], answer: 2,
      explain: B('The final answer connects the tears with love for the land.', '末尾的回答把泪水和对土地的爱联系起来。')},
    {q: B('Which comparison follows the land image as it changes?', '哪一组对照写出了土地意象的变化？'),
      options: [B('The titles of both poems', '两首诗的标题'), B('The storm strikes it in line 3. The bird’s feathers return to it in line 8.', '第 3 行土地受风雨击打，第 8 行鸟的羽毛归入土地。'), B('The portrait and the video', '艾青的照片和朗读视频'), B('The two reading speeds', '两种朗读速度')], answer: 1,
      explain: B('Those two locations give the same land different roles. Line 10 returns to the image once more.', '这两处写的是同一片土地，写法有变化。第 10 行又回到了土地意象。')},
    {q: B('What does the speaker in The Reef do?', '《礁石》的说话人做了什么？'),
      options: [B('Speaks as a wave', '以海浪的身份说话'), B('Asks the reef to move', '要求礁石挪开'), B('Sings as an imagined bird', '设想自己是一只鸟并歌唱'), B('Describes the reef from outside', '从外部观察并描写礁石')], answer: 3,
      explain: B('The voice describes what the waves do and how the reef looks. The rock itself has no speaking lines.', '诗中的声音描写海浪的动作和礁石的样子。礁石没有开口说话。')},
    {q: B('Which detail in The Reef is personification?', '《礁石》的哪处细节用到了拟人？'),
      options: [B('There is water around the reef.', '礁石周围有海水。'), B('The reef smiles.', '礁石微笑。'), B('A wave breaks into foam.', '浪碎成白沫。'), B('Waves keep coming.', '海浪不断扑来。')], answer: 1,
      explain: B('Smiling is a human action. That detail helps the rock seem calm under repeated blows.', '微笑是人的动作。这个细节让反复受击的礁石显得从容。')},
    {q: B('What changes between tracks A and B in the pause experiment?', '停顿实验的 A、B 两轨有什么变化？'),
      options: [B('The speaker changes.', '说话人变了。'), B('The words change order.', '词语顺序变了。'), B('B delays the second part with a pause.', 'B 加了停顿，后半句晚一些出现。'), B('A moves the line break to the start.', 'A 把换行移到了开头。')], answer: 2,
      explain: B('Both tracks show the same words. In B, the slider sets the pause before the second part.', '两轨的词语相同。B 在后半句前多停一会儿，时长由滑块设定。')},
    {q: B('Which notebook entry best supports a reading about endurance?', '哪条笔记最能支持“礁石很坚韧”的理解？'),
      options: [B('The poem is short.', '这首诗很短。'), B('I liked the picture.', '我喜欢这幅图。'), B('All poems about water mean the same thing.', '写到水的诗意思都一样。'), B('Lines 5–8 show the damaged rock still standing and smiling.', '第 5–8 行写礁石带着伤痕，仍站着微笑。')], answer: 3,
      explain: B('The line range lets a reader check the details. Standing and smiling after the blows supports the claim.', '行号让读者能回到原文核对。礁石受击后仍站着微笑，这能支持关于坚韧的解释。')},
    {q: B('What will help a reader find your evidence in a third poem?', '哪项信息能帮助读者找到第三首诗中的依据？'),
      options: [B('The title, edition, and page or line range', '诗名、版本和页码或行号'), B('The book cover color', '封面的颜色'), B('A picture of a reef', '一张礁石图片'), B('Your reading time', '读了多长时间')], answer: 0,
      explain: B('The title names the poem. The edition and location let someone find the same passage.', '诗名指明篇目，版本和位置帮助读者找到同一处诗句。')}
  ];

  const staticCopy = [...document.querySelectorAll('.hero :is([data-zh], [data-zh-html]), main :is([data-zh], [data-zh-html], [data-zh-placeholder])')]
    .map(el => {
      const zh = el.dataset.zhPlaceholder || el.dataset.zh || el.dataset.zhHtml.replace(/<rt>.*?<\/rt>|<[^>]+>/g, '');
      return B(el.placeholder || el.textContent.trim(), zh);
    });
  const navCopy = [...document.querySelectorAll('[data-nav]')].map(el => B(el.dataset.nav, el.dataset.navZh));
  const dynamicCopy = [...Object.values(copy), ...poems.flatMap(poem => [
    poem.intro, ...poem.moments.flatMap(Object.values),
    poem.model.source, ...poem.model.parts, poem.model.flow, poem.model.pause,
    B(joined(poem.model.parts, 'en'), joined(poem.model.parts, 'zh'))
  ])];
  const clips = pairs => pairs.flatMap(pair => ['en', 'zh'].flatMap(lang =>
    Lab.paragraphClips(pair[lang], lang).map(text => [text, lang])));
  Lab.readAll(() => clips([...staticCopy, ...navCopy, ...dynamicCopy]));
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    const {right, wrong, nextQ, again, q, done} = Lab.UI;
    const feedback = option => B(wrong.en + option.en, wrong.zh + option.zh);
    const format = (text, key, value) => B(text.en.replace(key, value), text.zh.replace(key, value));
    const counters = quiz.map((_, i) => format(format(q, '{t}', quiz.length), '{n}', i + 1));
    const scores = [0, ...quiz.map((_, i) => i + 1)].map(n => format(format(done, '{t}', quiz.length), '{s}', n));
    Lab.registerPool(clips([
      ...quiz.flatMap(item => [item.q, ...item.options, item.explain, feedback(item.options[item.answer])]),
      right, nextQ, again, ...counters, ...scores
    ]));
  }
  const quizHost = $('quiz');
  Lab.quiz(quizHost, quiz, {count: quiz.length});
  const prompt = quizHost.querySelector('.qtext');
  const next = quizHost.querySelector('.qnext');
  quizHost.querySelector('.feedback').setAttribute('role', 'status');
  quizHost.querySelector('.explain').id = 'quiz-explanation';
  next.setAttribute('aria-describedby', 'quiz-explanation');
  prompt.tabIndex = -1;
  quizHost.addEventListener('click', event => {
    if (event.target === next) prompt.focus();
    if (event.target.closest('.opt')) next.focus({preventScroll: true});
  });

  let previewTopic;
  Lab.ready(() => {
    if (Lab.topic) return;
    previewTopic = Lab.subject?.all?.find(topic => topic.id === document.body.dataset.topic);
    const crumb = document.querySelector('.lab-nav .crumb');
    if (!previewTopic || !crumb) return;
    const label = document.createElement('span');
    label.className = 't';
    label.textContent = L(previewTopic);
    label.dataset.en = previewTopic.en;
    label.dataset.zh = previewTopic.zh;
    const item = document.createElement('span');
    item.append('/ ', label);
    crumb.append(item);
  });

  Lab.onLang(() => {
    if (spokenRun) stopTiming();
    if (previewTopic) document.title = L(previewTopic) + ' · ' + L(Lab.UI.home);
    showMotion();
    poems.forEach(showScene);
    poems.forEach(showNote);
    renderTiming();
    renderSource();
    $('signature-image').alt = L(copy.signature);
  });
})();
