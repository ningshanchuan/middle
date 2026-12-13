Lab.ready(() => {
  const {pair, beats, edits, caoCompare, readings, quiz} = WillowText;
  const $ = id => document.getElementById(id);
  const L = Lab.L;
  const put = (node, words) => { node.textContent = L(words); };
  const pressed = (node, value) => node.setAttribute('aria-pressed', String(value));
  function el(tag, text = '', className = '') {
    const node = document.createElement(tag);
    node.textContent = text;
    if (className) node.className = className;
    return node;
  }
  function button(action) {
    const node = el('button');
    node.type = 'button';
    node.addEventListener('click', action);
    return node;
  }
  const ui = {
    pause: pair('Pause', '暂停'),
    resume: pair('Resume', '继续播放'),
    replay: pair('Replay from start', '从头重播'),
    first: pair('Back to the first scene', '回到第一幕'),
    full: pair('Scene', '详写'),
    narration: pair('Summary', '略写'),
    omit: pair('Omit', '删去'),
    omitted: pair('This detail is out of the retelling.', '复述稿已删去这一处。'),
    kept: pair('Kept.', '保留。'),
    lost: pair('Omitted.', '删去。'),
    originalView: pair('Detailed retelling', '详写版'),
    draftView: pair('Retelling', '复述稿'),
    compare: pair('Compare with the detailed version', '对照详写版'),
    return: pair('Return to your retelling', '返回复述稿'),
    paragraph: [pair('Opening paragraph', '第一段'), pair('Middle paragraph', '第二段'), pair('Closing paragraph', '第三段')],
    hear: pair('Read original aloud', '朗读原文'),
    stop: pair('Stop reading', '停止朗读'),
    silent: pair('Audio is unavailable. The reading links below offer recordings.', '当前无法播放声音。下方链接提供课文朗读。'),
    english: pair('English translation', '英文译文'),
    chinese: pair('Modern Chinese translation', '白话译文'),
    pauseOn: pair('Mark suggested pauses', '标出建议停顿'),
    pauseOff: pair('Hide suggested pauses', '隐藏建议停顿'),
    translationOn: pair('Open translations', '展开逐段译文'),
    translationOff: pair('Hide translations', '收起逐段译文'),
    needSelection: pair('Select a detail in the draft first.', '请先在草稿中选中一处细节。'),
    underlined: pair('The selected detail is underlined below.', '已在下方给选中的细节画线。'),
    cleared: pair('Underline removed.', '已去掉下划线。'),
    riderAlt: pair('Western Han pottery horse and rider with traces of paint', '带有彩绘痕迹的西汉陶马和骑俑'),
    missingImage: pair('The photo is unavailable. The museum guide below describes the figure.', '照片暂时无法显示。下方的博物馆导览介绍了这件陶俑。')
  };
  const staticWords = Array.from(document.querySelectorAll('main [data-zh], .willow-hero [data-zh]'), node =>
    pair(node.dataset.en ?? node.textContent, node.dataset.zh));

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const scene = $('campScene');
  const artwork = scene.querySelector('svg');
  const range = $('sceneRange');
  const pauseButton = $('scenePause');
  let beat = Number(range.value);
  const openingBeat = beat;
  let visible = true;
  let playback;
  let timer;
  let deadline;
  let drag;
  function renderScene() {
    const current = beats[beat];
    scene.dataset.beat = beat;
    put($('scenePlace'), current.place);
    put($('sceneTitle'), current.title);
    put($('sceneVoice'), current.voice);
    $('sceneQuote').textContent = current.quote;
    put($('sceneMeaning'), current.meaning);
    put($('sceneNext'), current.next);
    range.value = beat;
    range.setAttribute('aria-valuetext', L(current.tab));
    put($('sceneValue'), current.tab);
    put(pauseButton, playback?.paused ? ui.resume : ui.pause);
    put($('sceneReplay'), reduced.matches ? ui.first : ui.replay);
    pauseButton.disabled = !playback;
  }
  function sceneAnimations() {
    return artwork.getAnimations?.({subtree: true}) ?? [];
  }
  function stopReplay() {
    clearTimeout(timer);
    timer = undefined;
    scene.classList.remove('is-intro');
    sceneAnimations().filter(animation => animation.playState === 'paused').forEach(animation => animation.finish());
    playback = undefined;
  }
  function goToBeat(index) {
    const pauseHadFocus = document.activeElement === pauseButton;
    stopReplay();
    beat = index;
    renderScene();
    if (pauseHadFocus) $('sceneReplay').focus();
  }
  function advancePlayback() {
    timer = undefined;
    if (playback.intro || beat === beats.length - 1) {
      goToBeat(beat);
    } else {
      beat++;
      playback.remaining = 5000;
      renderScene();
      syncPlayback();
    }
  }
  function syncPlayback() {
    if (!playback) return;
    const pause = playback.paused || !visible || document.hidden;
    if (pause && timer !== undefined) {
      playback.remaining = Math.max(0, deadline - performance.now());
      clearTimeout(timer);
      timer = undefined;
    } else if (!pause && timer === undefined) {
      deadline = performance.now() + playback.remaining;
      timer = setTimeout(advancePlayback, playback.remaining);
    }
    sceneAnimations().forEach(animation => {
      if (pause && animation.playState === 'running') animation.pause();
      if (!pause && animation.playState === 'paused') animation.play();
    });
  }
  $('sceneNext').onclick = () => goToBeat(beat === beats.length - 1 ? openingBeat : beat + 1);
  $('sceneReplay').onclick = () => {
    goToBeat(0);
    if (reduced.matches) return;
    playback = {remaining: 3200, paused: false, intro: false};
    renderScene();
    syncPlayback();
  };
  pauseButton.hidden = reduced.matches;
  pauseButton.onclick = () => {
    playback.paused = !playback.paused;
    renderScene();
    syncPlayback();
  };
  reduced.addEventListener('change', () => {
    if (reduced.matches && playback) goToBeat(beat); else renderScene();
    pauseButton.hidden = reduced.matches;
  });
  range.addEventListener('pointerdown', event => {
    if (event.isPrimary && event.button === 0) drag = {pointer: event.pointerId, beat};
  });
  range.addEventListener('input', () => goToBeat(Number(range.value)));
  window.addEventListener('pointerup', event => {
    if (drag?.pointer === event.pointerId) drag = undefined;
  });
  window.addEventListener('pointercancel', event => {
    if (drag?.pointer !== event.pointerId) return;
    goToBeat(drag.beat);
    drag = undefined;
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    }, {threshold: 0.1}).observe($('gate'));
  }
  document.addEventListener('visibilitychange', syncPlayback);
  if (!reduced.matches) {
    scene.classList.add('is-intro');
    playback = {remaining: 2200, paused: false, intro: true};
    syncPlayback();
  }

  const modes = [ui.full, ui.narration, ui.omit];
  const choices = edits.map(() => 0);
  let comparing = false;
  const editRows = edits.map((detail, index) => {
    const row = el('div', '', 'willow-editRow');
    const heading = el('h4');
    heading.id = 'edit-label-' + index;
    const group = el('div', '', 'willow-editOptions');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-labelledby', heading.id);
    const buttons = modes.map((_, mode) => button(() => {
      choices[index] = mode;
      renderEditor();
    }));
    group.append(...buttons);
    const sample = el('p', '', 'willow-editSample');
    sample.setAttribute('aria-live', 'polite');
    row.append(heading, group, sample);
    $('editRows').append(row);
    const line = el('li');
    $('editEvidence').append(line);
    const bar = el('span');
    $('editBar').append(bar);
    return {heading, buttons, line, bar, detail, sample};
  });
  function renderEditor() {
    const preview = document.createDocumentFragment();
    let count = 0;
    editRows.forEach(({heading, buttons, line, bar, detail, sample}, index) => {
      const mode = comparing ? 0 : choices[index];
      const kept = mode !== 2;
      const copy = L([detail.full, detail.narration, ui.omitted][mode]);
      sample.dataset.mode = mode;
      if (sample.textContent !== copy) sample.textContent = copy;
      put(heading, detail.label);
      buttons.forEach((node, option) => {
        put(node, modes[option]);
        pressed(node, mode === option);
        node.disabled = comparing;
      });
      line.dataset.kept = bar.dataset.kept = String(kept);
      const status = el('b', L(kept ? ui.kept : ui.lost));
      line.replaceChildren(status, ' ', L(detail.fact));
      if (!kept) return;
      count += 1;
      const paragraph = el('p');
      if (mode === 0) {
        paragraph.textContent = L(detail.full);
      } else {
        paragraph.append(el('mark', L(detail.narration)));
      }
      preview.append(paragraph);
    });
    $('editPreview').replaceChildren(preview);
    $('editCount').textContent = count + ' / ' + edits.length;
    $('editCount').setAttribute('aria-label', Lab.lang === 'zh' ? '保留 ' + count + ' 条，共 ' + edits.length + ' 条依据' : count + ' of ' + edits.length + ' details kept');
    put($('editHeading'), comparing ? ui.originalView : ui.draftView);
    put($('editCompare'), comparing ? ui.return : ui.compare);
    pressed($('editCompare'), comparing);
  }
  $('editCompare').onclick = () => {
    comparing = !comparing;
    renderEditor();
  };
  $('editReset').onclick = () => {
    choices.fill(0);
    comparing = false;
    renderEditor();
  };

  let beside = false;
  function renderCompare() {
    const place = Number(beside);
    put($('compareWhen'), caoCompare.when[place]);
    $('compareQuote').textContent = beside ? caoCompare.alternateQuote : caoCompare.quote;
    put($('compareMeaning'), caoCompare.meaning[place]);
    pressed($('compareAfter'), !beside);
    pressed($('compareBeside'), beside);
    $('compareTimeline').replaceChildren(...caoCompare.actions.map((action, index) => {
      const card = el('li');
      card.append(el('h3', L(action)));
      const reasons = beside && index < 2 ? [index] : !beside && index === 2 ? [0, 1] : [];
      reasons.forEach(i => {
        const reason = el('div', '', 'willow-explanation');
        reason.append(el('h4', L(caoCompare.reasonLabels[i])), el('p', L(caoCompare.reasons[i])));
        card.append(reason);
      });
      if (beside && index === 2) card.append(el('p', L(caoCompare.moved)));
      return card;
    }));
  }
  $('compareAfter').onclick = () => { beside = false; renderCompare(); };
  $('compareBeside').onclick = () => { beside = true; renderCompare(); };

  let reading = 0;
  let pauses = false;
  let translations = false;
  let spokenPart = -1;
  let audioRequest = 0;
  let audioMessage = null;
  const clean = original => original.replaceAll('|', '');
  const clips = (text, lang) => Lab.paragraphClips ? Lab.paragraphClips(text, lang) : [text];
  const readerPanels = readings.map((passage, index) => {
    const panel = el('div');
    const parts = passage.parts.map(({original, translation}, partIndex) => {
      const article = el('article', '', 'willow-paragraph');
      const controls = el('div', '', 'willow-controls');
      const heading = el('h4');
      const speak = button(() => readPart(original, partIndex));
      controls.append(heading, speak);
      const source = el('p', '', 'willow-classic');
      source.lang = 'zh';
      source.dataset.readStyle = 'wenyan';
      source.dataset.work = passage.work;
      source.dataset.readPara = JSON.stringify(clips(clean(original), 'zh'));
      const versions = el('div', '', 'willow-translations');
      const texts = {};
      ['zh', 'en'].forEach(lang => {
        const label = el('h4');
        const prose = el('p', translation[lang]);
        prose.lang = lang;
        prose.dataset.readPara = JSON.stringify(clips(translation[lang], lang));
        texts[lang] = {label, prose};
      });
      article.append(controls, source, versions);
      panel.append(article);
      return {heading, speak, source, versions, texts, original};
    });
    panel.hidden = index !== reading;
    $('readerText').append(panel);
    return {panel, parts};
  });
  function setAudioMessage(message) {
    audioMessage = message;
    $('audioStatus').hidden = !message;
    $('audioStatus').textContent = message ? L(message) : '';
  }
  function renderSpeakButtons() {
    readerPanels.forEach(({parts}, passageIndex) => parts.forEach(({speak}, partIndex) => {
      const words = passageIndex === reading && partIndex === spokenPart ? ui.stop : ui.hear;
      put(speak, words);
      speak.setAttribute('aria-label', L(words) + ' · ' + L(ui.paragraph[partIndex]));
    }));
  }
  function stopReading() {
    audioRequest += 1;
    spokenPart = -1;
    Lab.stopSpeech();
    setAudioMessage(null);
    renderSpeakButtons();
  }
  function readPart(original, index) {
    const wasReading = spokenPart === index;
    stopReading();
    if (wasReading) return;
    spokenPart = index;
    renderSpeakButtons();
    const request = audioRequest;
    const parts = clips(clean(original), 'zh');
    let partIndex = 0;
    function next(ok) {
      if (request !== audioRequest) return;
      if (ok === false || partIndex === parts.length) {
        spokenPart = -1;
        renderSpeakButtons();
        if (ok === false) setAudioMessage(ui.silent);
        return;
      }
      Lab.speak(parts[partIndex++], {lang: 'zh', inner: true, onend: next});
    }
    next(true);
    Lab.whenSpoken().then(() => {
      if (request === audioRequest && spokenPart !== -1) next(false);
    });
  }
  function renderReader() {
    const passage = readings[reading];
    put($('readerTitle'), passage.title);
    put($('readerByline'), passage.byline);
    pressed($('readWillow'), reading === 0);
    pressed($('readCao'), reading === 1);
    pressed($('readPauses'), pauses);
    pressed($('readTranslations'), translations);
    put($('readPauses'), pauses ? ui.pauseOff : ui.pauseOn);
    put($('readTranslations'), translations ? ui.translationOff : ui.translationOn);
    $('pauseHelp').hidden = !pauses;
    readerPanels.forEach(({panel, parts}, passageIndex) => {
      panel.hidden = passageIndex !== reading;
      if (panel.hidden) return;
      parts.forEach(({heading, source, versions, texts, original}, index) => {
        put(heading, ui.paragraph[index]);
        source.textContent = clean(original);
        if (pauses) {
          const fragments = original.split('|');
          source.replaceChildren(fragments[0]);
          fragments.slice(1).forEach(fragment => {
            const pause = el('span', '', 'willow-pause');
            pause.setAttribute('aria-hidden', 'true');
            source.append(pause, fragment);
          });
        }
        versions.hidden = !translations;
        put(texts.zh.label, ui.chinese);
        put(texts.en.label, ui.english);
        const other = Lab.lang === 'zh' ? 'en' : 'zh';
        versions.replaceChildren(texts[Lab.lang].label, texts[Lab.lang].prose, texts[other].label, texts[other].prose);
      });
    });
    const terms = passage.gloss.flatMap(([term, pinyin, meaning]) => {
      const dt = el('dt');
      const word = el('span', term);
      word.lang = 'zh';
      const pronunciation = el('small', pinyin);
      pronunciation.setAttribute('aria-hidden', 'true');
      dt.dataset.nopy = '';
      dt.append(word, ' ', pronunciation);
      return [dt, el('dd', L(meaning))];
    });
    $('readerGloss').replaceChildren(...terms);
    renderSpeakButtons();
    setAudioMessage(audioMessage);
  }
  $('readWillow').onclick = () => { stopReading(); reading = 0; renderReader(); };
  $('readCao').onclick = () => { stopReading(); reading = 1; renderReader(); };
  $('readPauses').onclick = () => { pauses = !pauses; renderReader(); };
  $('readTranslations').onclick = () => { translations = !translations; renderReader(); };

  const draft = $('draftText');
  let underline;
  let selection;
  let draftMessage = null;
  function renderDraft() {
    const preview = $('draftPreview');
    const message = $('draftFeedback');
    preview.hidden = !underline;
    $('draftClear').disabled = !underline;
    if (underline) {
      const [start, end] = underline;
      preview.replaceChildren(draft.value.slice(0, start), el('u', draft.value.slice(start, end)), draft.value.slice(end));
    } else {
      preview.replaceChildren();
    }
    message.hidden = !draftMessage;
    message.textContent = draftMessage ? L(draftMessage) : '';
  }
  function rememberSelection() {
    selection = [draft.selectionStart, draft.selectionEnd];
  }
  draft.addEventListener('select', rememberSelection);
  draft.addEventListener('blur', rememberSelection);
  $('draftMark').addEventListener('pointerdown', () => {
    if (document.activeElement === draft) rememberSelection();
  });
  draft.addEventListener('input', () => {
    underline = undefined;
    selection = undefined;
    draftMessage = null;
    renderDraft();
  });
  $('draftMark').onclick = () => {
    const {selectionStart, selectionEnd, value} = draft;
    const [start, end] = selectionStart !== selectionEnd ? [selectionStart, selectionEnd] : selection ?? [0, 0];
    if (value.slice(start, end).trim()) {
      underline = [start, end];
      draftMessage = ui.underlined;
    } else {
      draftMessage = ui.needSelection;
    }
    renderDraft();
  };
  $('draftClear').onclick = () => {
    underline = undefined;
    draftMessage = ui.cleared;
    renderDraft();
    $('draftMark').focus();
  };
  const rider = $('hanRider');
  const updateRider = () => { rider.alt = L(rider.complete && !rider.naturalWidth ? ui.missingImage : ui.riderAlt); };
  rider.addEventListener('error', updateRider);
  rider.addEventListener('load', updateRider);

  const quizBox = $('willowQuiz');
  Lab.quiz(quizBox, quiz, {count: 8, pool: quiz});
  const feedback = quizBox.querySelector('.feedback');
  const question = quizBox.querySelector('.qtext');
  const explanation = quizBox.querySelector('.explain');
  explanation.id = 'willowQuizExplanation';
  feedback.setAttribute('aria-describedby', explanation.id);
  feedback.setAttribute('role', 'status');
  feedback.tabIndex = question.tabIndex = -1;
  quizBox.addEventListener('click', event => {
    if (event.detail !== 0) return;
    if (event.target.closest('.opt')) feedback.focus();
    if (event.target.closest('.qnext')) question.focus();
  });
  const footerStandard = document.querySelector('.lab-footer > p');
  const homeLink = document.querySelector('.lab-nav .home');
  const subjectLink = document.querySelector('.lab-nav .crumb a');
  const textbook = pair('Unified Chinese textbooks · Grade 8, Volume 1 and Grade 9, Volume 2', '统编语文八年级上册、九年级下册');
  const description = pair(document.querySelector('meta[name="description"]').content, '看细柳营怎样开门。试着缩写故事，留意哪些细节还能支持文帝的评语。');
  Lab.onLang(() => {
    if (spokenPart !== -1) stopReading();
    renderScene();
    renderEditor();
    renderCompare();
    renderReader();
    renderDraft();
    updateRider();
    if (footerStandard) put(footerStandard, textbook);
    homeLink?.setAttribute('aria-label', L(Lab.UI.home));
    if (Lab.subject) subjectLink?.setAttribute('aria-label', L(Lab.subject));
    document.querySelector('meta[name="description"]').content = L(description);
  });

  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    const both = words => words.flatMap(({en, zh}) =>
      [...clips(en, 'en').map(text => [text, 'en']), ...clips(zh, 'zh').map(text => [text, 'zh'])]);
    const classical = (text, work) => clips(clean(text), 'zh').map(line => [line, 'zh', {style: 'wenyan', work}]);
    const work = readings[0].work;
    Lab.registerPool([
      ...both(staticWords),
      ...both(Object.values(ui).flat()),
      ...beats.flatMap(({quote, ...copy}) => [...both(Object.values(copy)), ...classical(quote, work)]),
      ...edits.flatMap(({label, fact, narration, full}) => [
        ...both([label, fact, narration, full]),
        ...both([ui.kept, ui.lost].map(prefix => pair(prefix.en + ' ' + fact.en, prefix.zh + ' ' + fact.zh)))
      ]),
      ...both([...caoCompare.when, ...caoCompare.meaning, ...caoCompare.actions, ...caoCompare.reasonLabels, ...caoCompare.reasons, caoCompare.moved]),
      ...classical(caoCompare.quote, readings[1].work),
      ...classical(caoCompare.alternateQuote, readings[1].work),
      ...classical('“嗟乎，此真将军矣！”', work),
      ...readings.flatMap(({title, work, byline, parts, gloss}) => [
        ...both([title, byline, ...parts.map(({translation}) => translation), ...gloss.map(([, , meaning]) => meaning)]),
        ...parts.flatMap(({original}) => classical(original, work)),
        ...gloss.map(([term]) => [term, 'zh'])
      ]),
      ...both([textbook, Lab.UI.right, Lab.UI.nextQ, Lab.UI.again]),
      ...quiz.flatMap(({q, options, answer, explain}) => both([
        q, ...options, explain,
        pair(Lab.UI.wrong.en + options[answer].en, Lab.UI.wrong.zh + options[answer].zh)
      ])),
      ['CC0 1.0', 'en']
    ]);
  }
});
