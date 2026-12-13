(() => {
  'use strict';
  const $ = Lab.$;
  const $$ = Lab.$$;
  const pair = (en, zh) => ({en, zh});
  const local = Lab.L;
  const windowVerse = $('#window-verse');
  const windowGloss = $('#window-gloss');
  const windowPosition = $('#window-position');
  const draftVerse = $('#draft-verse');
  const range = $('#cut');
  const recorderStatus = $('#mic-status');
  const take = $('#take');

  const phrases = {
    en: ['Rain', 'along the glass', 'slides toward', 'the alley lamp.', 'the moon in a puddle.', 'On the sill, tick, tap, tick, tap.'],
    zh: ['雨', '沿着玻璃', '滑向', '巷口的灯。', '水洼里的月亮。', '窗台上，滴答，滴答。'],
  };
  const original = {cut: 2, image: 'lamp'};
  const shifted = {cut: 3, image: 'lamp'};
  const working = {...original};
  let windowDraft = original;
  const copy = {
    listenOriginal: pair('▶ First rhythm', '▶ 第一种节奏'),
    listenShifted: pair('▶ Shifted break', '▶ 换个地方停'),
    pauseRain: pair('Pause rain', '暂停雨景'),
    resumeRain: pair('Resume rain', '继续播放雨景'),
    listen: pair('▶ Listen', '▶ 听一听'),
    stop: pair('■ Stop reading', '■ 停止朗读'),
    silent: pair('This device could not read the stanza aloud. Follow the highlighted lines and read them in your own voice.', '这台设备无法播放朗读。可以跟着亮起的诗行自己读。'),
    busy: pair('Finish the microphone recording before playing a reading.', '结束录音后，就可以播放示范朗读。'),
    ready: pair('The recording stays in this page until you leave. Save a copy to keep it.', '录音暂存在本页。想留下录音，可以先保存一份。'),
    requesting: pair('Waiting for microphone access…', '正在等待麦克风权限……'),
    recording: pair('Recording. Read the stanza and explain one change.', '正在录音。请朗读诗节，再解释一个改动。'),
    stopping: pair('Finishing the recording…', '正在处理录音……'),
    saved: pair('Your take is ready. Play it back or save a copy.', '录好了。可以回听，也可以保存一份。'),
    noAccess: pair('The microphone is unavailable. You can still practice the stanza aloud.', '暂时无法使用麦克风。还可以自己练习朗读。'),
    failed: pair('The recording could not finish. Try again when the microphone is ready.', '这次录音未能完成。麦克风就绪后可以再录。'),
    audio: pair('Your recorded stanza and revision note', '你录下的诗节和修改说明'),
  };
  const cutNames = [
    pair('After “Rain”', '“雨”后'),
    pair('After “glass”', '“玻璃”后'),
    pair('After “toward”', '“滑向”后'),
  ];
  const versions = [
    pair('First draft', '第一稿'),
    pair('Moved break', '移动换行'),
    pair('Your working draft', '你的改稿'),
  ];
  const pause = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  function stanza(draft, lang) {
    const words = phrases[lang];
    const groups = [...words.slice(0, 3), words[draft.image === 'lamp' ? 3 : 4]];
    const line = (parts) => parts.join(lang === 'en' ? ' ' : '');
    return [line(groups.slice(0, draft.cut)), line(groups.slice(draft.cut)), words[5]];
  }
  const pronunciations = {'玻璃': 'bōli', '巷口': 'xiàngkǒu', '滴答': 'dīdā'};
  function appendVerseText(element, text) {
    for (const part of text.split(/(玻璃|巷口|滴答)/u)) {
      if (!pronunciations[part]) {
        element.append(part);
      } else {
        const ruby = document.createElement('ruby');
        const pinyin = document.createElement('rt');
        ruby.className = 'poem-pronunciation';
        pinyin.textContent = pronunciations[part];
        ruby.append(part, pinyin);
        element.append(ruby);
      }
    }
  }
  function renderVerse(container, draft, lang) {
    const lines = stanza(draft, lang);
    const tail = lineEnd(draft, lang);
    container.lang = lang === 'zh' ? 'zh-Hans' : 'en';
    const elements = lines.map((line, i) => {
      const row = document.createElement('p');
      row.className = 'pline';
      if (i === 0) {
        appendVerseText(row, line.slice(0, -tail.length));
        const emphasis = document.createElement('span');
        emphasis.className = 'tail';
        appendVerseText(emphasis, tail);
        row.append(emphasis);
      } else {
        appendVerseText(row, line);
      }
      return row;
    });
    container.replaceChildren(...elements);
  }
  function lineEnd(draft, lang) {
    return (lang === 'en' ? ['Rain', 'glass', 'toward'] : ['雨', '玻璃', '滑向'])[draft.cut - 1];
  }
  function preview(draft, phase) {
    window.RainWindow?.set(draft.cut, draft.image, phase);
  }
  function renderWindow() {
    renderVerse(windowVerse, windowDraft, 'zh');
    windowGloss.hidden = Lab.lang !== 'en';
    if (!windowGloss.hidden) renderVerse(windowGloss, windowDraft, 'en');
    preview(windowDraft);
  }
  const draftCards = versions.map((version, i) => {
    const card = document.createElement('article');
    card.className = 'draft-card';
    card.innerHTML = '<h3></h3><div class="card-verse" data-read-style="verse" data-work="雨窗"></div><button type="button" class="tool"></button>';
    const title = card.querySelector('h3');
    const verse = card.querySelector('.card-verse');
    const button = card.querySelector('button');
    button.addEventListener('click', () => read(button, [original, shifted, working][i], Lab.lang, verse));
    $('#drafts').append(card);
    return {version, title, verse, button};
  });
  const cutButtons = $$('#cut-targets button');
  const imageButtons = $$('[data-image]');
  function renderDraft() {
    renderVerse(draftVerse, working, Lab.lang);
    renderVerse($('#record-verse'), working, Lab.lang);
    renderVerse(draftCards[2].verse, working, Lab.lang);
    $('#image-symbol').textContent = working.image === 'lamp' ? '✦' : '☾';
    $('#image-symbol').dataset.scene = working.image;
    range.value = working.cut;
    range.setAttribute('aria-valuetext', local(cutNames[working.cut - 1]));
    cutButtons.forEach((button, i) => {
      button.textContent = local(cutNames[i]);
      button.setAttribute('aria-pressed', String(working.cut === i + 1));
    });
    imageButtons.forEach(button => {
      button.setAttribute('aria-pressed', String(working.image === button.dataset.image));
    });
  }
  function edit(change) {
    finishReading(true);
    activeNote.hidden = true;
    Object.assign(working, change);
    windowDraft = {...working};
    renderWindow();
    renderDraft();
    preview(working, 'pause');
    clearTimeout(releaseDrop);
    releaseDrop = setTimeout(() => preview(windowDraft), 650);
  }

  let releaseDrop;
  let reading = null;
  const activeNote = document.createElement('p');
  activeNote.className = 'reading-note';
  activeNote.hidden = true;
  activeNote.setAttribute('role', 'status');
  $('#window-verse').after(activeNote);
  function showReadingNote(button, key) {
    (button.closest('.action-row') || button).after(activeNote);
    activeNote.hidden = false;
    activeNote.textContent = local(copy[key]);
  }

  function finishReading(cancel = false) {
    if (!reading) return;
    const session = reading;
    reading = null;
    session.button.textContent = session.idleLabel;
    session.lineSets.flat().forEach(line => line.classList.remove('is-speaking'));
    if (session.hero) preview(windowDraft);
    session.completeLine?.(null);
    if (cancel) Lab.stopSpeech();
  }
  async function speakLine(run, text, lang, index) {
    if (run !== reading) return;
    run.lineSets.forEach(lines => lines.forEach((line, i) => {
      line.classList.toggle('is-speaking', i === index || (run.through && index === 0 && i === 1));
    }));
    const spoken = await new Promise(resolve => {
      const started = performance.now();
      const watchdog = setInterval(() => {
        if (Lab.speechPaused()) return;
        if (!Lab.speaking() || performance.now() - started > 15000) complete(false);
      }, 500);
      function complete(value) {
        if (run.completeLine !== complete) return;
        clearInterval(watchdog);
        run.completeLine = null;
        resolve(value);
      }
      run.completeLine = complete;
      Lab.speak(text, {lang, rate: .9, inner: true, onend: complete});
    });
    if (run !== reading) return;
    if (spoken === false) {
      if (Lab.speechHalted()) {
        finishReading();
        return;
      }
      if (!run.warning) showReadingNote(run.button, 'silent');
      run.warning = true;
      await pause(1150);
    }
  }
  async function read(button, draft, lang, verse, through = false) {
    const same = reading?.button === button;
    finishReading(true);
    if (same) return;
    if (micPending || recorder) {
      showReadingNote(button, 'busy');
      return;
    }
    take.pause();
    Lab.unhalt();
    clearTimeout(releaseDrop);
    activeNote.hidden = true;
    const hero = verse === windowVerse;
    if (hero) {
      windowDraft = {...draft};
      renderWindow();
    } else {
      preview(windowDraft);
    }
    const lineSets = [$$('.pline', verse)];
    if (hero && !windowGloss.hidden) lineSets.push($$('.pline', windowGloss));
    const run = {button, lineSets, through, hero, idleLabel: button.textContent};
    reading = run;
    button.textContent = local(copy.stop);
    const texts = stanza(draft, lang);
    if (hero) preview(draft, 'first');
    if (through) {
      await speakLine(run, texts[0] + (lang === 'en' ? ' ' : '') + texts[1], lang, 0);
    } else {
      await speakLine(run, texts[0], lang, 0);
      if (run !== reading) return;
      if (hero) preview(draft, 'pause');
      await pause(650);
      if (run !== reading) return;
      if (hero) preview(draft, 'second');
      await speakLine(run, texts[1], lang, 1);
    }
    if (run !== reading) return;
    await pause(250);
    await speakLine(run, texts[2], lang, 2);
    if (run === reading) finishReading();
  }

  range.addEventListener('input', () => edit({cut: Number(range.value)}));
  cutButtons.forEach((button, i) => button.addEventListener('click', () => edit({cut: i + 1})));
  imageButtons.forEach(button => button.addEventListener('click', () => edit({image: button.dataset.image})));
  $('#listen-original').addEventListener('click', event => read(event.currentTarget, original, 'zh', windowVerse));
  $('#listen-shifted').addEventListener('click', event => read(event.currentTarget, shifted, 'zh', windowVerse));
  $('#shift-window').addEventListener('click', () => {
    edit({cut: windowDraft.cut % 3 + 1, image: windowDraft.image});
    windowPosition.textContent = local(cutNames[working.cut - 1]);
  });
  $('#listen-draft').addEventListener('click', event => read(event.currentTarget, working, Lab.lang, draftVerse));
  $('#listen-through').addEventListener('click', event => read(event.currentTarget, shifted, Lab.lang, draftCards[1].verse, true));
  document.addEventListener('click', event => {
    if (event.target.closest('.lab-player [data-a="st"]')) finishReading();
  }, true);
  let rainPaused = false;
  $('#toggle-rain').addEventListener('click', event => {
    const button = event.currentTarget;
    rainPaused = !rainPaused;
    window.RainWindow?.setPaused(rainPaused);
    button.dataset.copy = rainPaused ? 'resumeRain' : 'pauseRain';
    button.textContent = local(copy[button.dataset.copy]);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') finishReading(true);
  });

  const startMic = $('#start-mic');
  const stopMic = $('#stop-mic');
  const save = $('#download-take');
  let recorder;
  let micPending = false;
  let micStream;
  let pageActive = true;
  let takeURL;
  let fileExtension;
  let micMessage = 'ready';

  function micStatus(key = micMessage) {
    micMessage = key;
    recorderStatus.textContent = local(copy[micMessage]);
    take.setAttribute('aria-label', local(copy.audio));
  }
  function recordingControls() {
    const active = Boolean(recorder);
    startMic.hidden = active;
    startMic.disabled = micPending;
    stopMic.hidden = !active;
    stopMic.disabled = active && recorder.state !== 'recording';
    take.hidden = active || !takeURL;
    save.hidden = take.hidden;
  }
  async function startRecording() {
    if (micPending || recorder) return;
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      micStatus('noAccess');
      return;
    }
    finishReading(true);
    Lab.stopSpeech();
    activeNote.hidden = true;
    take.pause();
    micPending = true;
    micStatus('requesting');
    recordingControls();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({audio: true});
      if (!pageActive) {
        stream.getTracks().forEach(track => track.stop());
        micStatus('ready');
        return;
      }
      micStream = stream;
      const mic = new MediaRecorder(micStream);
      const chunks = [];
      let failed = false;
      mic.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
      mic.onerror = () => {
        failed = true;
        if (mic.state === 'recording') mic.stop();
      };
      mic.onstop = () => {
        const restoreFocus = document.activeElement === stopMic || document.activeElement === document.body;
        mic.stream.getTracks().forEach(track => track.stop());
        micStream = null;
        recorder = null;
        if (!failed && chunks.length) {
          const type = mic.mimeType || chunks[0].type;
          const blob = new Blob(chunks, {type});
          if (takeURL) URL.revokeObjectURL(takeURL);
          takeURL = URL.createObjectURL(blob);
          fileExtension = type.includes('mp4') ? 'm4a' : type.includes('ogg') ? 'ogg' : 'webm';
          take.src = takeURL;
          micStatus('saved');
        } else {
          micStatus('failed');
        }
        activeNote.hidden = true;
        recordingControls();
        if (restoreFocus && document.hasFocus()) startMic.focus({preventScroll: true});
      };
      mic.start();
      recorder = mic;
      micStatus('recording');
      stopMic.hidden = false;
      stopMic.focus({preventScroll: true});
    } catch {
      micStream?.getTracks().forEach(track => track.stop());
      micStream = null;
      micStatus('noAccess');
    } finally {
      micPending = false;
      if (!recorder && activeNote.textContent === local(copy.busy)) activeNote.hidden = true;
      recordingControls();
    }
  }
  startMic.addEventListener('click', startRecording);
  stopMic.addEventListener('click', () => {
    if (recorder?.state !== 'recording') return;
    micStatus('stopping');
    recorder.stop();
    recordingControls();
  });
  save.addEventListener('click', () => {
    if (!takeURL) return;
    const link = document.createElement('a');
    link.href = takeURL;
    link.download = (Lab.lang === 'zh' ? '雨窗-我的改稿' : 'rain-window-my-draft') + '.' + fileExtension;
    link.click();
  });
  take.addEventListener('play', () => {
    finishReading();
    Lab.stopSpeech();
  });
  addEventListener('pagehide', () => {
    pageActive = false;
    finishReading(true);
    micStream?.getTracks().forEach(track => track.stop());
  });
  addEventListener('pageshow', () => { pageActive = true; });

  const quiz = [
    {
      q: pair('A poet moves a line break and leaves every word in place. What did the poet change?', '诗人移动了换行，所有字词的顺序都没变。诗人改了什么？'),
      options: [pair('Where one line ends', '一行结束的位置'), pair('The place where the poem happens', '诗里故事发生的地点'), pair('The words in the poem', '诗的用词')],
      answer: 0,
      explain: pair('The words can stay in order while the dividing point between two lines moves.', '换行可以移动，字词顺序可以照旧。'),
    },
    {
      q: pair('What does a pause after “slides toward” do in Rain Window?', '在《雨窗》里，“滑向”之后的停顿起什么作用？'),
      options: [pair('Makes the rain louder', '让雨声变大'), pair('Makes the reader wait for the destination', '让读者等到下一行才知道去处'), pair('Ends the sentence', '结束整句话')],
      answer: 1,
      explain: pair('Ending the line with “slides toward” makes readers wait until the next line to find out where the rain is going.', '把“滑向”放在行尾，读者要读到下一行才知道雨珠滑向哪里。'),
    },
    {
      q: pair('Which detail gives the reader the clearest image?', '哪个细节最能让人想见具体的画面？'),
      options: [pair('Something happens', '有事发生'), pair('It looks nice', '看起来不错'), pair('The moon trembles in a puddle', '水洼里的月亮在颤动')],
      answer: 2,
      explain: pair('“Puddle” locates the moon’s reflection. “Trembles” suggests the water is rippling.', '“水洼”点出了倒影的位置。“颤动”让人想见水面泛起波纹。'),
    },
    {
      q: pair('Which edit lets you hear just what moving the break changes?', '怎样修改，最容易听出仅仅移动换行带来的变化？'),
      options: [pair('Move the break and keep the words the same', '只移动换行，保留原来的字词'), pair('Swap the image and move the break', '换掉意象，同时移动换行'), pair('Rewrite all three lines', '重写三行诗')],
      answer: 0,
      explain: pair('Keep the words and reading style steady. Then you can hear what changes when the pause moves.', '用词和读法都照旧，只移停顿的位置。这样更容易听出节奏的变化。'),
    },
    {
      q: pair('What do the repeated sounds in “tick, tap, tick, tap” add?', '“滴答，滴答”的重复带来了什么？'),
      options: [pair('A different setting', '新的地点'), pair('A beat that sounds like falling drops', '像水滴落下的节拍'), pair('The name of the speaker', '朗读者的名字')],
      answer: 1,
      explain: pair('The sounds imitate drops, and repeating them creates a pattern you can hear.', '“滴答”模仿水滴声。重复这个声音，就有了听得见的节奏。'),
    },
    {
      q: pair('A phrase keeps going across a line break. How could you read it?', '一句话跨了两行，可以怎样读？'),
      options: [pair('Always stop for a full breath', '每次都停下来深吸一口气'), pair('Repeat the first line', '重复第一行'), pair('Follow the meaning and try a light pause or a smooth join', '顺着句意，试着稍停一下或自然连读')],
      answer: 2,
      explain: pair('You can stress a word at the end of a line. If the sentence continues, you can also read straight into the next line.', '可以在行尾读重一点。句子还没完，也可以接着读下一行。'),
    },
    {
      q: pair('Which note explains a revision with evidence from the poem?', '哪条修改说明引用了诗句，并解释了改动的效果？'),
      options: [pair('I kept “slides toward” at the line end so the destination comes a beat later.', '我把“滑向”留在行尾，让下一行晚一拍才交代去处。'), pair('I liked the new one more.', '我更喜欢新的一稿。'), pair('I changed a few things.', '我改了几处。')],
      answer: 0,
      explain: pair('The note quotes the line-ending words and describes their effect on the reader.', '这条说明引用了行尾词，还说出了它怎样影响朗读。'),
    },
    {
      q: pair('What does “shuāng shuāng” help you picture in Hu Shi’s poem?', '胡适诗中的“双双”让你想见什么？'),
      options: [pair('Rain falling on two windows', '雨落在两扇窗上'), pair('Two butterflies rising together', '两只蝴蝶一同飞起'), pair('One butterfly opening its wings', '一只蝴蝶展开翅膀')],
      answer: 1,
      explain: pair('“Shuāng shuāng” describes the two butterflies flying together at the start.', '“双双”写的是两只蝴蝶一起飞。'),
    },
  ];

  // Register authored text even when it first appears inside a closed panel or after an edit.
  const plain = html => {
    const node = document.createElement('div');
    node.innerHTML = html.replace(/<br\s*\/?>/gi, ' ');
    return node.textContent.trim();
  };
  const authored = $$('main [data-zh], main [data-zh-html]').flatMap(element => [
    [plain(element.innerHTML), 'en'],
    [element.dataset.zh ?? plain(element.dataset.zhHtml), 'zh'],
  ]);
  const nav = $$('main [data-nav]').flatMap(({dataset}) => [[dataset.nav, 'en'], [dataset.navZh, 'zh']]);
  const dynamic = [copy, cutNames, versions, [Lab.UI.right, Lab.UI.nextQ, Lab.UI.again]]
    .flatMap(group => Object.values(group))
    .flatMap(text => Object.entries(text).map(([lang, value]) => [value, lang]));
  const readings = ['en', 'zh'].flatMap(lang =>
    ['lamp', 'moon'].flatMap(image => [1, 2, 3].flatMap(cut =>
      stanza({cut, image}, lang).map(text => [text, lang, {style: 'verse', work: '雨窗'}])
    ))
  );
  const joined = ['en', 'zh'].map(lang => {
    const lines = stanza(shifted, lang);
    return [lines.slice(0, 2).join(lang === 'en' ? ' ' : ''), lang, {style: 'verse', work: '雨窗'}];
  });
  Lab.readAll(() => [...authored, ...nav, ...dynamic, ...readings, ...joined,
    ['两个黄蝴蝶，双双飞上天。', 'zh', {style: 'verse', work: '蝴蝶'}],
  ].flatMap(([text, lang, style]) => Lab.paragraphClips(text, lang).map(clip => [clip, lang, style])));
  Lab.registerPool(() => quiz.flatMap(item => ['en', 'zh'].flatMap(lang => [
    ...[item.q, ...item.options, item.explain].map(text => [text[lang], lang]),
    [Lab.UI.wrong[lang] + item.options[item.answer][lang], lang],
  ])));
  const quizHost = $('#quiz');
  Lab.quiz(quizHost, quiz, {count: quiz.length});
  const quizPrompt = $('.qtext', quizHost);
  const quizNext = $('.qnext', quizHost);
  const quizExplain = $('.explain', quizHost);
  quizPrompt.tabIndex = -1;
  quizExplain.id = 'quiz-explanation';
  quizNext.setAttribute('aria-describedby', quizExplain.id);
  $('.feedback', quizHost).setAttribute('role', 'status');
  quizHost.addEventListener('click', event => {
    if (event.target === quizNext) quizPrompt.focus();
    if (event.target.matches('.opt')) quizNext.focus({preventScroll: true});
  });
  let previewTopic;
  Lab.ready(() => {
    // The catalog puts upcoming pages in .all until the publishing pass.
    if (Lab.topic) return;
    previewTopic = Lab.subject?.all?.find(topic => topic.id === document.body.dataset.topic);
    const crumb = $('.lab-nav .crumb');
    if (!previewTopic || !crumb) return;
    const topic = document.createElement('span');
    const label = document.createElement('span');
    topic.className = 't';
    label.textContent = previewTopic.en;
    label.dataset.zh = previewTopic.zh;
    topic.append('/ ', label);
    crumb.append(topic);
  });
  Lab.onLang(() => {
    finishReading(true);
    if (previewTopic) document.title = local(previewTopic) + ' · ' + local(Lab.UI.home);
    activeNote.hidden = true;
    windowPosition.textContent = '';
    $$('[data-copy]').forEach(element => { element.textContent = local(copy[element.dataset.copy]); });
    draftCards.forEach(({version, title, button}) => {
      title.textContent = local(version);
      button.textContent = local(copy.listen);
    });
    renderVerse(draftCards[0].verse, original, Lab.lang);
    renderVerse(draftCards[1].verse, shifted, Lab.lang);
    renderWindow();
    renderDraft();
    micStatus();
  });
})();
