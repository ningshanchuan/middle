(() => {
  const { $, $$, L } = Lab;
  const bi = (en, zh) => ({ en, zh });
  const sources = [
    {
      title: bi('Rooftop garden interview', '《屋顶花园访谈》'),
      byline: bi('Mei Lin, garden coordinator · May 8 · Practice interview', '花园协调员林梅 · 5月8日 · 模拟访谈'),
      credit: bi('Mei Lin, Rooftop Garden Interview, May 8.', '林梅，《屋顶花园访谈》，5月8日。'),
      phrases: [
        bi('On Saturdays this spring, the rooftop garden', '今年春天，屋顶花园'),
        bi(', with rows of painted planters,', '（园里摆着一排排彩绘花盆）'),
        bi(' welcomes', '每周六接待'),
        bi(' only guided-tour', '参加导览的'),
        bi(' visitors.', '游客。')
      ],
      full: bi('Saturday visitors this spring need to join a guided tour.', '今年春天，周六来参观的游客须参加导览。'),
      condition: bi('Readers may expect to enter without joining a tour.', '读者可能以为不参加导览也能进园。'),
      safe: bi('The planter detail is gone. Visitors still need to join a tour.', '花盆的描写删掉了。游客仍须参加导览。')
    },
    {
      title: bi('Camera lending notes', '《相机借用记录》'),
      byline: bi('Kai Chen, equipment coordinator · June 14 · Practice field notes', '器材管理员陈凯 · 6月14日 · 模拟现场记录'),
      credit: bi('Kai Chen, Camera Lending Notes, June 14.', '陈凯，《相机借用记录》，6月14日。'),
      phrases: [
        bi('During the festival, the equipment desk', '节庆期间，器材借用处'),
        bi(', beside the lobby mural,', '（就在大厅壁画旁）'),
        bi(' lends cameras only to', '只把相机借给'),
        bi(' trained', '受过培训的'),
        bi(' volunteers.', '志愿者。')
      ],
      full: bi('Only trained volunteers can borrow cameras during the festival.', '节庆期间，只有受过培训的志愿者才能借用相机。'),
      condition: bi('Readers may think any festival volunteer can borrow a camera.', '读者可能以为所有志愿者都能借用相机。'),
      safe: bi('The desk’s location is gone. Cameras are still for trained volunteers only.', '删去了借用处的位置。相机仍然只借给受过培训的志愿者。')
    }
  ];

  const labels = {
    cut: bi('Cut', '删去'), pinned: bi('Pinned', '已锁定'), noCut: bi('All phrases are in the preview.', '预览保留了全部原文。'),
    pinOn: bi('The condition is pinned. The handles stop before it.', '限制条件已锁定。滑块不会选中它。'),
    readerFull: bi('What the source says', '原话的意思'), readerChanged: bi('The condition is missing', '限制条件被删去了'),
    readerSame: bi('The condition stays', '限制条件保留了'),
    readerBroken: bi('The main action is missing', '主要动作被删去了'),
    broken: bi('Phrase 3 tells what happens. Move the sliders so phrase 3 is no longer selected.', '第 3 段说明发生了什么。调整滑块，把第 3 段移出删节范围。'),
    brokenBoth: bi('The main action and the condition are missing. Narrow the cut to the background detail.', '主要动作和限制条件都被删去了。试着缩小范围，只删去背景细节。'),
    closeDots: bi('Show the shortened quote', '显示删节后的引文'), openDots: bi('Restore the words', '还原删节'),
    noSelection: bi('No cut', '未删节'), trail: bi('I thought the first flower might be blue . . .', '我还以为第一朵花会是蓝色的……'),
    stop: bi('Stop audio', '停止播放'),
    audioUnavailable: bi('Audio could not play. You can still read the transcript here.', '音频未能播放。你可以在这里阅读原文。')
  };

  const dotsExample = [
    bi('The seedlings', '这些幼苗'),
    bi(', in three shallow trays,', '（种在三个浅盘里）'),
    bi(' sprouted overnight.', '一夜之间发芽了。')
  ];
  const dotsSource = { phrases: dotsExample };
  const staticReadText = $$('.edit-hero [data-zh], main [data-zh]').map(node => bi(node.textContent.trim(), node.dataset.zh));
  const photo = $('[data-alt-zh]');
  const photoAlt = bi(photo.alt, photo.dataset.altZh);
  const description = $('meta[name="description"]');
  const pageDescription = bi(description.content, description.dataset.descriptionZh);

  const opening = $('#opening');
  const starts = $('#cut-start');
  const ends = $('#cut-end');
  const states = sources.map(() => ({ cut: [1, 1], pinned: false }));
  let active = 0;
  let dotsOpen = false;
  let paraphrase = false;
  let playingButton = null;
  let speechCheck;

  const put = (selector, pair) => {
    const node = $(selector);
    const text = L(pair);
    if (node.textContent !== text) node.textContent = text;
  };
  const includes = (span, index) => span !== null && span[0] <= index && index <= span[1];
  const gap = lang => lang === 'zh' ? '……' : ' . . . ';
  const join = (phrases, lang) => phrases.map(phrase => phrase[lang]).join('');

  function quotePieces(source, cut, lang) {
    const { phrases } = source;
    if (!cut) return [join(phrases, lang)];
    const [first, last] = cut;
    const tail = join(phrases.slice(last + 1), lang);
    return [join(phrases.slice(0, first), lang), gap(lang), tail.trimStart()];
  }

  function printQuote(source, cut, lang) {
    return `“${quotePieces(source, cut, lang).join('')}”`;
  }

  function showQuote(selector, source, cut) {
    const block = $(selector);
    const pieces = quotePieces(source, cut, Lab.lang);
    if (!cut) {
      block.textContent = `“${pieces[0]}”`;
      return;
    }
    const dots = document.createElement('span');
    dots.className = 'quote-gap';
    dots.textContent = pieces[1].trim();
    const spacing = Lab.lang === 'en' ? ' ' : '';
    block.replaceChildren(`“${pieces[0]}${spacing}`, dots, `${spacing}${pieces[2]}”`);
  }

  function renderOpening() {
    const garden = sources[0];
    const original = $('#hero-original');
    original.replaceChildren('“');
    garden.phrases.forEach((phrase, index) => {
      if (index !== 1 && index !== 3) {
        original.append(L(phrase));
        return;
      }
      const span = document.createElement('span');
      span.className = index === 1 ? 'tape-detail-mark' : 'tape-rule-mark';
      span.textContent = L(phrase);
      original.append(span);
    });
    original.append('”');
    showQuote('#hero-detail', garden, [1, 1]);
    showQuote('#hero-condition', garden, [3, 3]);
  }

  function addTranscriptRows() {
    const transcript = $('#phrases');
    for (let index = 0; index < 5; index++) {
      const li = document.createElement('li');
      const edge = index === 0 || index === 4;
      const row = document.createElement(edge ? 'p' : 'button');
      row.className = 'phrase';
      row.innerHTML = `<span class="phrase-n" aria-hidden="true">${index + 1}</span><span class="phrase-text job"></span><span class="phrase-state"></span>`;
      if (!edge) {
        row.type = 'button';
        row.addEventListener('click', () => {
          const state = states[active];
          if (state.pinned && index === 3) return;
          state.cut = state.cut?.every(value => value === index) ? null : [index, index];
          refreshCut();
        });
      }
      li.append(row);
      transcript.append(li);
      $('#cut-rail').append(document.createElement('span'));
    }
  }

  function renderDesk() {
    const source = sources[active];
    const { cut, pinned } = states[active];
    put('#source-title', source.title);
    put('#source-byline', source.byline);
    put('#proof-credit', source.credit);
    $$('.source-button').forEach(button => button.setAttribute('aria-pressed', Number(button.dataset.source) === active));

    $$('.phrase').forEach((row, index) => {
      const omitted = includes(cut, index);
      const protectedPhrase = pinned && index === 3;
      row.classList.toggle('is-cut', omitted);
      row.classList.toggle('is-pinned', protectedPhrase);
      $('.phrase-text', row).textContent = L(source.phrases[index]).trim();
      $('.phrase-state', row).textContent = L(protectedPhrase ? labels.pinned : omitted ? labels.cut : null);
      if (row.tagName === 'BUTTON') {
        row.setAttribute('aria-pressed', omitted);
        row.setAttribute('aria-disabled', protectedPhrase);
      }
      $('#cut-rail').children[index].classList.toggle('is-cut', omitted);
    });

    [starts, ends].forEach((slider, index) => {
      const position = cut ? cut[index] + 1 : 1;
      slider.max = pinned ? 3 : 4;
      slider.value = position;
      const phrase = position === 1 ? L(labels.noSelection) : L(source.phrases[position - 1]).trim();
      slider.setAttribute('aria-valuetext', position === 1 ? phrase : `${position} · ${phrase}`);
      $(`#${index === 0 ? 'start' : 'end'}-value`).textContent = position === 1 ? '–' : position;
    });
    $('#pin').setAttribute('aria-pressed', pinned);
    put('#pin-hint', pinned ? labels.pinOn : null);
    $('#listen-span').disabled = !cut;
    showQuote('#proof-quote', source, cut);
    showQuote('#phone-quote', source, cut);
    const removed = $('#removed');
    removed.toggleAttribute('data-noread', !!cut);
    removed.textContent = cut ? selectedSpan(source, cut) : L(labels.noCut);

    let meaning = ['full', labels.readerFull, source.full];
    if (cut) {
      if (includes(cut, 2)) meaning = ['broken', labels.readerBroken, includes(cut, 3) ? labels.brokenBoth : labels.broken];
      else if (includes(cut, 3)) meaning = ['condition', labels.readerChanged, source.condition];
      else meaning = ['same', labels.readerSame, source.safe];
    }
    $('#proof-sheet').dataset.meaning = meaning[0];
    put('#meaning-label', meaning[1]);
    put('#meaning', meaning[2]);
  }

  function selectedSpan(source, cut) {
    return cut ? join(source.phrases.slice(cut[0], cut[1] + 1), Lab.lang).trim() : '';
  }

  function refreshCut() {
    if (playingButton && playingButton.closest('.workbench')) stopPlayback();
    renderDesk();
  }

  function moveHandle(index, value) {
    const state = states[active];
    if (value === 1) state.cut = null;
    else {
      const position = Math.min(state.pinned ? 2 : 3, value - 1);
      const previous = state.cut || [position, position];
      state.cut = index === 0 ? [position, Math.max(position, previous[1])] : [Math.min(position, previous[0]), position];
    }
    refreshCut();
  }

  function renderComparison() {
    const garden = sources[0];
    showQuote('#dots-cut', dotsSource, dotsOpen ? null : [1, 1]);
    $('#dots-restore').hidden = !dotsOpen;
    $('#toggle-dots').setAttribute('aria-expanded', dotsOpen);
    put('#toggle-dots', dotsOpen ? labels.closeDots : labels.openDots);
    put('#dots-words', dotsExample[1]);

    showQuote('#publish-quote', garden, [1, 1]);
    put('#publish-credit', garden.credit);
    put('#rewrite-credit', garden.credit);
    $('#publish-direct-panel').hidden = paraphrase;
    $('#publish-rewrite-panel').hidden = !paraphrase;
    $('#publish-direct').setAttribute('aria-pressed', !paraphrase);
    $('#publish-rewrite').setAttribute('aria-pressed', paraphrase);
  }

  function renderDraftBreadcrumb() {
    if (Lab.topic) return;
    const topic = Lab.subject?.all?.find(item => item.id === document.body.dataset.topic);
    const crumb = $('.lab-nav .crumb');
    if (!topic || !crumb) return;
    let name = $('.t', crumb);
    if (!name) {
      name = document.createElement('span');
      name.className = 't';
      crumb.append(name);
    }
    name.textContent = `/ ${L(topic)}`;
    document.title = `${L(topic)} · ${L(Lab.UI.home)}`;
  }

  function clearPlay() {
    clearInterval(speechCheck);
    if (playingButton) {
      playingButton.classList.remove('is-playing');
      const label = playingButton.querySelector('[data-zh]');
      label.textContent = L({ en: label.dataset.en, zh: label.dataset.zh });
      if (playingButton.firstElementChild?.hasAttribute('aria-hidden')) playingButton.firstElementChild.textContent = '▶';
    }
    playingButton = null;
    opening.classList.remove('is-playing');
  }

  function stopPlayback() {
    clearPlay();
    Lab.stopSpeech();
  }

  function play(button, text) {
    const wasPlaying = button === playingButton;
    stopPlayback();
    $$('.audio-notice').forEach(notice => { notice.textContent = ''; });
    if (wasPlaying || !text) return;
    playingButton = button;
    playingButton.classList.add('is-playing');
    playingButton.querySelector('[data-zh]').textContent = L(labels.stop);
    playingButton.firstElementChild.textContent = '■';
    if (opening.contains(button)) opening.classList.add('is-playing');
    const notice = $('.audio-notice', button.closest('.tape, .workbench, .dots-demo'));
    const playback = Lab.speak(text, { onend: ok => {
      if (playingButton !== button) return;
      clearPlay();
      if (!ok) notice.textContent = L(labels.audioUnavailable);
    } });
    if (playingButton !== button) return;
    if (!playback && !Lab.speaking()) {
      clearPlay();
      notice.textContent = L(labels.audioUnavailable);
      return;
    }
    // The shared audio player can stop an utterance without invoking its completion callback.
    speechCheck = setInterval(() => {
      if (Lab.speaking()) return;
      clearPlay();
      if (!window.speechSynthesis && !Lab.recordingUrl(text)) notice.textContent = L(labels.audioUnavailable);
    }, 250);
  }

  function attachEditor() {
    addTranscriptRows();
    for (let index = 0; index < 54; index++) {
      const bar = document.createElement('span');
      const shape = 18 + (31 + 23 * Math.sin(index * .29)) * Math.abs(Math.sin(index * 2.08) + .2 * Math.cos(index * .46));
      bar.style.setProperty('--height', `${Math.min(86, shape)}%`);
      $('#wave-bars').append(bar);
    }

    const selectSource = index => {
      active = index;
      stopPlayback();
      renderDesk();
    };
    $$('.source-button').forEach(button => button.addEventListener('click', () => selectSource(Number(button.dataset.source))));
    $('#open-camera').addEventListener('click', () => {
      selectSource(1);
      $('#source-title').focus({ preventScroll: true });
    });
    starts.addEventListener('input', () => moveHandle(0, Number(starts.value)));
    ends.addEventListener('input', () => moveHandle(1, Number(ends.value)));
    $('#pin').addEventListener('click', () => {
      const state = states[active];
      state.pinned = !state.pinned;
      if (state.pinned && includes(state.cut, 3)) state.cut = state.cut[0] === 3 ? null : [state.cut[0], 2];
      refreshCut();
    });
    $('#reset-cut').addEventListener('click', () => {
      states[active].cut = null;
      refreshCut();
    });

    const audioButtons = [
      ['#play-original', () => join(sources[0].phrases, Lab.lang)],
      ['#play-detail', () => quotePieces(sources[0], [1, 1], Lab.lang).join('')],
      ['#play-condition', () => quotePieces(sources[0], [3, 3], Lab.lang).join('')],
      ['#listen-span', () => selectedSpan(sources[active], states[active].cut)],
      ['#listen-proof', () => quotePieces(sources[active], states[active].cut, Lab.lang).join('')],
      ['#play-trail', () => L(labels.trail)]
    ];
    audioButtons.forEach(([selector, getText]) => {
      const button = $(selector);
      button.addEventListener('click', () => play(button, getText()));
    });
    $('#toggle-dots').addEventListener('click', () => { dotsOpen = !dotsOpen; renderComparison(); });
    ['#publish-direct', '#publish-rewrite'].forEach((selector, index) => {
      $(selector).addEventListener('click', () => { paraphrase = index === 1; renderComparison(); });
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && playingButton) stopPlayback();
    }, true);
  }

  const quiz = [
    {
      q: bi('In “The studio . . . opens at noon,” the editor shortened a quote. What do the dots mark?', '编辑把原话缩为“工作室……中午开放”。这里的省略号有什么作用？'),
      options: [bi('Words left out of the original', '标出从原文删去的文字'), bi('A question from the speaker', '标出说话人的疑问'), bi('Words added by the editor', '标出编辑补写的文字'), bi('A change of speakers', '标出说话人换了')],
      answer: 0, explain: bi('An ellipsis inside a shortened quotation signals an omission between words that remain.', '这段引文变短了。省略号标出保留下来的文字之间删去了内容。')
    },
    {
      q: bi('Ana sees an empty nest and says, “I thought they would stay . . .” What do the dots show?', '小安望着空鸟巢说：“我还以为它们会留下来……”这里的省略号表示什么？'),
      options: [bi('The speaker trails off.', '说话人的话音渐弱，意思未尽。'), bi('The narrator names the source.', '叙述者注明了出处。'), bi('The sentence is a direct question.', '这句话是直接提问。'), bi('The editor cut a description of the nest.', '编辑删掉了对鸟巢的描写。')],
      answer: 0, explain: bi('In fictional dialogue, an ellipsis can show an unfinished thought or a voice fading away.', '在小说对话中，省略号可以表示话音渐弱，或人物没有把话说完。')
    },
    {
      q: bi('Source: “The north path, beside the duck pond, is open only on weekends.” Which edit keeps the original claim?', '原文：“北边的小路（就在鸭池旁）只在周末开放。”哪段删节保留了原意？'),
      options: [bi('“The north path . . . is open only on weekends.”', '“北边的小路……只在周末开放。”'), bi('“The north path . . . is open.”', '“北边的小路……开放。”'), bi('“The north path . . . on weekends.”', '“北边的小路……周末。”'), bi('“The north path is open every day.”', '“北边的小路每天开放。”')],
      answer: 0, explain: bi('The pond tells readers where the path is. Keeping “only on weekends” preserves the opening schedule.', '鸭池说明小路的位置。保留“只在周末”，就保留了小路开放时间的限制。')
    },
    {
      q: bi('Source: “The club will show the film outdoors only if the sky clears.” Which words protect the original meaning?', '原文：“只有天气转晴，社团才会在户外放电影。”哪些词语交代了必须保留的限制？'),
      options: [bi('“only if the sky clears”', '“只有天气转晴”'), bi('“the club”', '“社团”'), bi('“the film”', '“电影”'), bi('“outdoors”', '“户外”')],
      answer: 0, explain: bi('Clear skies are required. Without that condition, the outdoor showing sounds definite.', '户外放映的前提是天气转晴。删去这个条件，就会让人以为已经确定在户外放映。')
    },
    {
      q: bi('Source: “The seedlings survived only under shade cloth.” Which is an accurate paraphrase?', '原文：“只有盖着遮阳网的幼苗活了下来。”哪一句是准确的转述？'),
      options: [bi('According to the grower, the only surviving seedlings were those protected by shade cloth.', '据种植者介绍，活下来的幼苗都受到了遮阳网的保护。'), bi('According to the grower, all seedlings survived.', '据种植者介绍，所有幼苗都活了下来。'), bi('According to the grower, shade cloth stopped the seedlings from surviving.', '据种植者介绍，遮阳网让幼苗无法存活。'), bi('“The seedlings survived only under shade cloth.”', '“只有盖着遮阳网的幼苗活了下来。”')],
      answer: 0, explain: bi('A paraphrase changes the wording and keeps the idea. It also credits the source.', '转述要换一种说法，保留原意，并注明出处。')
    },
    {
      q: bi('An article quotes Jo Rivera’s interview. Which note helps readers find the exact words?', '一篇文章引用了乔·里韦拉的访谈。哪条记录最能帮读者找到原话？'),
      options: [bi('Jo Rivera, Pond Walk Interview, June 2, at 01:14', '乔·里韦拉，《池塘边访谈》，6 月 2 日，录音第 1 分 14 秒'), bi('A video about a pond', '一段关于池塘的视频'), bi('Someone at the park, this summer', '今年夏天在公园里遇到的某个人'), bi('A friend shared it.', '一位朋友转发的。')],
      answer: 0, explain: bi('The name, title, and date identify the source. The timestamp points to the passage.', '姓名、标题和日期能确定是哪份材料。时间点能定位到原话。')
    },
    {
      q: bi('The source says “Six lamps worked in our one-hour indoor test.” The article quotes “Six lamps worked.” What should it add?', '原文：“有六盏灯在一小时的室内测试中正常工作。”报道只写“有六盏灯……正常工作”。应补回什么？'),
      options: [bi('The lamps worked in a one-hour indoor test.', '这是一小时的室内测试结果。'), bi('The lamps work anywhere for any length of time.', '这些灯在任何地方都可以一直使用。'), bi('The lamps never work outdoors.', '这些灯在室外都不能使用。'), bi('The lamps are new.', '这些灯是新的。')],
      answer: 0, explain: bi('Restore the test length and setting so readers know the lamps worked indoors for one hour.', '补回测试时间和地点，读者才知道这些灯是在一小时的室内测试中正常工作的。')
    },
    {
      q: bi('Which sign marks an omission in a Chinese quotation?', '中文引文里，哪个符号可以标出删节？'),
      options: [bi('…… (six dots)', '……（六个点）'), bi('—— (a dash)', '——（破折号）'), bi('、 (the list comma)', '、（顿号）'), bi('； (a semicolon)', '；（分号）')],
      answer: 0, explain: bi('Chinese uses a six-dot ellipsis. The English examples here use three spaced periods.', '中文省略号有六个点。本课的英文例句用三个留有间隔的点。')
    }
  ];

  function readPool() {
    const { right, wrong, nextQ, again } = Lab.UI;
    const note = $('#editor-note');
    const navLabels = $$('[data-nav]').map(section => bi(section.dataset.nav, section.dataset.navZh));
    const texts = [...staticReadText, ...navLabels, ...Object.values(labels), photoAlt,
      bi(note.dataset.enPh ?? note.placeholder, note.dataset.zhPlaceholder), right, nextQ, again];
    sources.forEach(source => {
      texts.push(source.title, source.byline, source.credit, source.full, source.condition, source.safe);
      source.phrases.forEach(phrase => texts.push(bi(phrase.en.trim(), phrase.zh.trim())));
    });
    texts.push(bi(dotsExample[1].en.trim(), dotsExample[1].zh));
    quiz.forEach(item => {
      const answer = item.options[item.answer];
      texts.push(item.q, ...item.options, item.explain, bi(wrong.en + answer.en, wrong.zh + answer.zh));
    });

    // Only authored exhibits and the original playback are recorded here. Slider-generated text is spoken on demand.
    const fixedRecordings = ['en', 'zh'].flatMap(lang => {
      const fixedQuotes = [[sources[0], null], [sources[0], [1, 1]], [sources[0], [3, 3]], [dotsSource, null], [dotsSource, [1, 1]]];
      const playback = fixedQuotes.slice(0, 3).map(([source, cut]) => [quotePieces(source, cut, lang).join(''), lang]);
      return [...playback, ...fixedQuotes.map(([source, cut]) => [printQuote(source, cut, lang), lang])];
    });
    return [...fixedRecordings, ...texts.flatMap(pair => [[pair.en, 'en'], [pair.zh, 'zh']])];
  }

  attachEditor();
  const check = $('#quiz');
  Lab.quiz(check, quiz, { count: quiz.length });
  const quizQuestion = $('.qtext', check);
  quizQuestion.tabIndex = -1;
  $('.feedback', check).setAttribute('role', 'status');
  $('.feedback', check).classList.add('job');
  $('.qnext', check).setAttribute('aria-describedby', 'answer-explanation');
  $('.explain', check).id = 'answer-explanation';
  check.addEventListener('click', event => {
    if (event.target.matches('.opt')) $('.qnext', check).focus({ preventScroll: event.detail > 0 });
    if (event.target.matches('.qnext')) quizQuestion.focus();
  });
  if (Lab.collectAll) Lab.registerPool(readPool);
  Lab.onLang(() => {
    clearPlay();
    $$('.audio-notice').forEach(notice => {
      if (notice.textContent) notice.textContent = L(labels.audioUnavailable);
    });
    photo.alt = L(photoAlt);
    description.content = L(pageDescription);
    renderDraftBreadcrumb();
    renderOpening();
    renderDesk();
    renderComparison();
  });
})();
