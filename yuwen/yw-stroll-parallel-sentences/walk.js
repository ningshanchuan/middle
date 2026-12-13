(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const all = selector => [...document.querySelectorAll(selector)];
  const local = Lab.L;
  const spoken = [];
  function B(en, zh) {
    const pair = { en, zh };
    spoken.push(pair);
    return pair;
  }
  function show(id, pair) { $(id).textContent = local(pair); }

  const copy = {
    pauseMotion: B('Pause map animation', '暂停地图动画'),
    resumeMotion: B('Resume map animation', '继续播放地图动画'),
    next: B('Next scene', '下一幕'),
    replay: B('Replay the walk', '从头重看'),
    read: B('Read both halves', '朗读两组分句'),
    stopRead: B('Stop reading', '停止朗读'),
    silent: B('Silent replay', '静音回放'),
    stopReplay: B('Stop replay', '停止回放'),
    preference: B('Person and choice', '人物和选择'),
    reason: B('Route and reason', '路和理由'),
    topic: B('Route', '道路'),
    reasonAndChoice: B('Reason and choice', '理由和选择'),
    excerpt: B('Paragraph 6 (translation)', '第6段原文'),
    rewrite: B('Rewrite of paragraph 6', '第6段改写'),
    reading: B('Reading the highlighted phrases.', '正在朗读标出的句子。'),
    silentReading: B('Watch the phrases highlight as the reading moves along.', '回放读到哪一句，哪一句就会标出。'),
    pausedBetween: B('Pause between halves.', '两组分句之间的停顿。'),
    audioUnavailable: B('Audio is unavailable. Follow the highlighted phrases.', '暂时无法播放声音。可以跟着标出的句子读。'),
    endingSelected: B('The family takes the small path in the final scene.', '结尾时，一家人走上了小路。'),
    photoAlt: B('Yellow rapeseed flowers on terraced fields in Yunnan', '云南梯田里的金黄色油菜花'),
    playPublisher: B('Play Jia Ji’s Mandarin reading', '播放贾际的普通话朗读'),
    pausePublisher: B('Pause Jia Ji’s reading', '暂停贾际的朗读'),
    loadingPublisher: B('Loading the recording…', '正在加载录音……'),
    publisherFailed: B('The recording could not play. You can still open the full text above.', '录音暂时无法播放。可以用上方链接阅读原文。')
  };
  const paragraphSix = B('Paragraph 6', '第6段');
  const proposals = {
    both: {
      source: paragraphSix,
      title: B('Two choices at the fork', '祖孙想走不同的路'),
      detail: B('Grandmother likes the smooth road. Her grandson finds the small path interesting.', '祖母看重大路平顺。孙子觉得小路有意思。')
    },
    wide: {
      source: paragraphSix,
      title: B('Grandmother prefers the wide road', '祖母想走大路'),
      detail: B('The wide road is smooth. Grandmother tires on longer walks.', '大路平顺。祖母年纪大了，多走一会儿就觉得累。')
    },
    small: {
      source: paragraphSix,
      title: B('The boy prefers the small path', '孙子想走小路'),
      detail: B('The boy finds the small path interesting. Grandmother later spots golden flowers and mulberry trees. A pond lies at the end.',
        '孙子觉得小路有意思。后来，祖母望见菜花和桑树。小路的尽头还有一口鱼塘。')
    }
  };
  const scenes = [null, {
    source: paragraphSix,
    route: 'wide',
    title: B('The narrator chooses the wide road', '“我”决定走大路'),
    detail: B('He thinks of how much time he has left with his mother. He decides his son can give way this time.',
      '“我”想到陪伴母亲的日子已经不多，决定先委屈儿子。')
  }, {
    source: B('Paragraph 7', '第7段'),
    route: 'small',
    title: B('Grandmother changes the plan', '祖母改主意了'),
    detail: B('She strokes the boy’s head and chooses the small path. She asks her son to carry her where needed.',
      '她摸摸孙子的头，改走小路。她请儿子在难走的地方背她。')
  }, {
    source: B('Paragraph 8', '第8段'),
    route: 'small',
    title: B('The family takes the small path', '一家人走上小路'),
    detail: B('The narrator carries his mother. His wife carries their son. They both step carefully.',
      '“我”背起母亲，妻子背起儿子。两人都走得很仔细。')
  }];
  const viewpoints = {
    both: B('“My mother” and “my son” show how each person is related to the narrator.', '“我的母亲”和“我的儿子”交代了两人与叙述者的关系。'),
    wide: B('The smooth road matters to the narrator’s mother. His words “my mother” show that he is her son.',
      '母亲看重大路平顺。“我的母亲”说明“我”是她的儿子。'),
    small: B('The small path interests the boy. The narrator’s words “my son” show that he is the boy’s father.',
      '孙子觉得小路有意思。“我的儿子”说明“我”是他的父亲。')
  };
  const versions = [
    {
      words: [
        B('My mother wanted the wide road.', '我的母亲要走大路，'),
        B('The wide road was smooth.', '大路平顺；'),
        B('My son wanted the small path.', '我的儿子要走小路，'),
        B('The small path looked interesting…', '小路有意思……')
      ],
      roles: [copy.preference, copy.reason, copy.preference, copy.reason],
      note: B('Both halves put the choice first and the reason second. In Chinese, the two halves differ by one character.',
        '两组分句都先写选择，再写理由。原句的两组分句相差一个字。')
    },
    {
      words: [
        B('The wide road was smooth.', '大路平顺，'),
        B('That was where Grandmother wanted to go.', '祖母想走那边。'),
        B('As for the small path,', '至于小路，'),
        B('the boy found it interesting and wanted to go that way.', '孙子觉得有意思，想走过去。')
      ],
      roles: [copy.reason, copy.preference, copy.topic, copy.reasonAndChoice],
      note: B('The rewrite keeps both preferences. The first half opens with a reason. The second holds its reason and choice until the end.',
        '改写保留了两个人的选择。前一组先说理由。后一组把理由和选择合在一句里。')
    }
  ];

  const quiz = [
    {
      q: B('Why does Grandmother first prefer the wide road?', '祖母起初为什么想走大路？'),
      options: [B('It is smooth.', '大路平顺。'), B('She can see the pond from it.', '从大路能看见鱼塘。'), B('The boy asks her to take it.', '孙子请她走大路。')],
      answer: 0,
      explain: B('The narrator gives the smooth surface as her reason. Earlier, he says she tires on longer walks.', '课文交代大路平顺。前文也提到，母亲走远一点就觉得累。')
    }, {
      q: B('What pattern do the two halves at the fork share?', '岔路口写祖孙选择的两半，共用什么结构？'),
      options: [B('Reason, then another reason', '先说一个理由，再说另一个理由'), B('Person and choice, then the route’s feature', '先写谁选哪条路，再写那条路的特点'), B('Place, then time', '先说地点，再说时间')],
      answer: 1,
      explain: B('Each half names who wants which route, then describes that route.', '每一半都先交代谁想走哪条路，再写那条路的特点。')
    }, {
      q: B('Why is it helpful to put the two preferences in matching clauses?', '两种选择写成对称句，有什么作用？'),
      options: [B('It makes the routes seem identical.', '让两条路显得一样。'), B('It shows where the family is on a map.', '说明一家人在地图上的位置。'), B('It lets readers compare each person’s choice and reason.', '便于读者对照两个人的选择和理由。')],
      answer: 2,
      explain: B('The choices occupy the same place in both halves. The reasons occupy the same place too.', '两种选择在各自半句中的位置相同。两条理由的位置也相同。')
    }, {
      q: B('What do “my mother” and “my son” tell us about the narrator?', '“我的母亲”和“我的儿子”说明“我”有哪些身份？'),
      options: [B('He is an uncle to the boy.', '“我”是孩子的叔叔。'), B('He is both a son and a father.', '“我”既是儿子，也是父亲。'), B('He is a passerby.', '“我”是过路人。')],
      answer: 1,
      explain: B('The grandmother is his mother. The boy is his son. Both phrases use his first-person viewpoint.', '祖母是“我”的母亲，孩子是“我”的儿子。两处都由“我”用第一人称讲述。')
    }, {
      q: B('What changes in the uneven rewrite?', '不对称的改写改变了什么？'),
      options: [B('Who prefers the small path', '谁想走小路'), B('The quality of the wide road', '大路是否平顺'), B('The order of the details', '细节出现的顺序')],
      answer: 2,
      explain: B('The rewrite gives the wide road’s feature first. The original begins with Grandmother’s choice.', '改写先写大路的特点。原句先写祖母的选择。')
    }, {
      q: B('Where can a pause make the two viewpoints easier to hear?', '停在哪里，更容易听出两种人物视角？'),
      options: [B('After Grandmother’s reason, before the boy’s choice', '说完祖母的理由，还没读到孙子的选择时'), B('Inside the words “my mother”', '在“我的母亲”几个字中间'), B('Before the name of each route', '读到每条路的名称前')],
      answer: 0,
      explain: B('The narrator finishes Grandmother’s reason and then turns to the boy. The semicolon marks that shift in Chinese.', '交代完祖母的理由，叙述转到孙子。原文用分号标出了这处转换。')
    }, {
      q: B('Who changes the plan after the narrator chooses the wide road?', '“我”选了大路以后，谁改变了原先的决定？'),
      options: [B('The narrator’s wife', '“我”的妻子'), B('Grandmother', '祖母'), B('The boy', '孙子')],
      answer: 1,
      explain: B('Grandmother agrees to take the small path and asks her son to help where needed.', '祖母同意走小路，请儿子在她走不过去的地方背她。')
    }, {
      q: B('What do the two carrying actions suggest at the end?', '结尾并写两次背人的动作，表现了什么？'),
      options: [B('The family has split up.', '一家人分成两路走。'), B('The adults are trying to walk faster.', '夫妻俩想走得更快。'), B('The adults share the responsibility of caring for family.', '夫妻俩分担照顾家人的责任。')],
      answer: 2,
      explain: B('He carries his mother, and his wife carries their son. Both walk slowly and steadily.', '“我”背着母亲，妻子背着儿子。两人都慢慢地、稳稳地走。')
    }
  ];

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const freshState = () => ({ scene: 0, route: 'both', motion: !reducedMotion.matches, version: 0, gap: .3, beat: -1 });
  let state = freshState();
  let playback = null;
  let playStatus = null;
  let endingStatus = null;
  let publisherStatus = null;
  let gesture = null;
  let gapPointer = null;
  let ignoreClick = false;

  const exhibit = $('fieldExhibit');
  const score = $('rhythmScore');
  const beats = all('[data-beat]');
  const openingLines = all('.walk-opening-line');
  const fieldAnimations = all('.walk-trace, .walk-opening-line, .walk-carriers > g');
  const gap = $('readingGap');
  const publisher = $('publisherAudio');
  const routeButtons = all('[data-route-choice]');
  const sceneButtons = all('[data-scene-choice]');
  const versionButtons = all('[data-version]');
  const viewButtons = all('[data-view]');
  const press = (buttons, key, value) => buttons.forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset[key] === String(value)));
  });

  function renderField() {
    const scene = scenes[state.scene] || proposals[state.route];
    exhibit.dataset.route = state.route;
    exhibit.dataset.scene = state.scene;
    exhibit.classList.toggle('motion-paused', !state.motion);
    $('fieldMotion').hidden = reducedMotion.matches;
    show('fieldMotion', state.motion ? copy.pauseMotion : copy.resumeMotion);
    show('sceneSource', scene.source);
    show('sceneTitle', scene.title);
    show('sceneDetail', scene.detail);
    show('nextScene', state.scene === scenes.length - 1 ? copy.replay : copy.next);
    press(routeButtons, 'routeChoice', state.route);
    press(sceneButtons, 'sceneChoice', state.scene);
  }
  function traceRoute() {
    for (const target of fieldAnimations) {
      target.getAnimations().filter(animation => animation.animationName !== undefined).forEach(animation => {
        animation.currentTime = 0;
      });
    }
  }
  function selectScene(index, route = 'both') {
    stopPlayback();
    endGesture();
    state.scene = index;
    state.route = scenes[index]?.route || route;
    endingStatus = null;
    show('endingStatus', endingStatus);
    renderField();
    renderView();
    traceRoute();
  }

  function countWords(pair) {
    return Lab.lang === 'zh'
      ? (pair.zh.match(/\p{Script=Han}/gu) || []).length
      : (pair.en.match(/[\p{L}]+(?:[’'-][\p{L}]+)*/gu) || []).length;
  }
  function renderWords() {
    const { words, roles, note } = versions[state.version];
    const counts = words.map(countWords);
    const maxWords = Math.max(...versions.flatMap(version => version.words.map(countWords)));
    beats.forEach((button, index) => {
      button.querySelector('.walk-role').textContent = local(roles[index]);
      const wording = button.querySelector('.walk-wording');
      wording.textContent = local(words[index]);
      button.style.setProperty('--length', `${counts[index] / maxWords * 100}%`);
      if (state.version === 0) {
        wording.dataset.readStyle = 'prose';
        wording.dataset.work = Lab.lang === 'zh' ? '散步' : 'A Walk';
      } else {
        delete wording.dataset.readStyle;
        delete wording.dataset.work;
      }
    });
    openingLines.forEach((line, index) => {
      const pair = versions[0].words.slice(index * 2, index * 2 + 2);
      line.querySelectorAll('span').forEach((span, i) => { span.textContent = local(pair[i]); });
    });
    $('firstCount').textContent = counts[0] + counts[1];
    $('secondCount').textContent = counts[2] + counts[3];
    press(versionButtons, 'version', state.version);
    show('rhythmSource', state.version === 0 ? copy.excerpt : copy.rewrite);
    show('versionNote', note);
  }
  function renderView() {
    score.dataset.view = state.route;
    press(viewButtons, 'view', state.scene === 0 ? state.route : '');
    show('viewNote', state.scene === 0 ? viewpoints[state.route] : scenes[state.scene].detail);
  }
  function renderGap() {
    const seconds = Number(gap.value).toFixed(1);
    $('gapValue').textContent = seconds;
    gap.setAttribute('aria-valuetext', Lab.lang === 'zh' ? `${seconds} 秒` : `${seconds} seconds`);
  }
  function restoreGap() {
    gap.value = state.gap;
    renderGap();
  }
  function renderBeat() {
    press(beats, 'beat', state.beat);
    show('readBoth', playback?.mode === 'voice' ? copy.stopRead : copy.read);
    show('silentReplay', playback?.mode === 'silent' ? copy.stopReplay : copy.silent);
    show('playStatus', playStatus);
  }

  function stopPlayback() {
    const run = playback;
    playback = null;
    if (run) clearTimeout(run.timer);
    if (run?.mode === 'voice') Lab.stopSpeech();
    state.beat = -1;
    playStatus = null;
    renderBeat();
  }
  function playSequence(order, mode) {
    stopPlayback();
    if (mode === 'voice') {
      publisher.pause();
      Lab.unhalt?.();
    }
    const run = { mode, timer: 0, silent: mode === 'silent' };
    playback = run;
    function play(index) {
      if (playback !== run) return;
      if (mode === 'voice' && Lab.speechHalted?.()) {
        stopPlayback();
        return;
      }
      if (index === order.length) {
        const failed = mode === 'voice' && run.silent;
        playback = null;
        state.beat = -1;
        playStatus = failed ? copy.audioUnavailable : null;
        renderBeat();
        return;
      }
      const beat = order[index];
      const words = versions[state.version].words[beat];
      const duration = Math.max(480, countWords(words) * (Lab.lang === 'zh' ? 165 : 225));
      state.beat = beat;
      playStatus = run.silent ? (mode === 'silent' ? copy.silentReading : copy.audioUnavailable) : copy.reading;
      renderBeat();
      const start = performance.now();
      let finished = false;
      function finish(ok) {
        if (finished || playback !== run) return;
        finished = true;
        clearTimeout(run.timer);
        if (!ok && mode === 'voice') {
          run.silent = true;
          playStatus = copy.audioUnavailable;
          renderBeat();
        }
        const nextBeat = order[index + 1];
        const acrossHalves = nextBeat !== undefined && Math.floor(beat / 2) !== Math.floor(nextBeat / 2);
        const hold = Math.max(0, duration - (performance.now() - start));
        run.timer = setTimeout(() => {
          if (acrossHalves) {
            state.beat = -1;
            if (playStatus !== copy.audioUnavailable) playStatus = copy.pausedBetween;
            renderBeat();
          }
          run.timer = setTimeout(() => play(index + 1), acrossHalves ? state.gap * 1000 : 85);
        }, hold);
      }
      if (!run.silent) {
        run.timer = setTimeout(() => {
          finish(false);
          Lab.stopSpeech();
        }, window.speechSynthesis ? duration + 6000 : 2300);
        Lab.speak(local(words), { onend: finish });
      } else {
        finish(true);
      }
    }
    play(0);
  }

  function playPair(mode) {
    if (playback?.mode === mode) stopPlayback();
    else playSequence([0, 1, 2, 3], mode);
  }
  function selectBeat(index) {
    if (playback && state.beat === index) stopPlayback();
    else playSequence([index], 'voice');
  }
  function setPreview(index) {
    beats.forEach((button, n) => button.classList.toggle('is-preview', n === index));
  }
  function endGesture() {
    if (!gesture) return;
    const id = gesture.id;
    ignoreClick = gesture.dragging;
    gesture = null;
    setPreview(-1);
    if (score.hasPointerCapture(id)) score.releasePointerCapture(id);
  }
  function beatAt(event) {
    const button = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-beat]');
    return button && score.contains(button) ? Number(button.dataset.beat) : -1;
  }

  function renderPublisher() {
    show('publisherPlay', publisher.paused ? copy.playPublisher : copy.pausePublisher);
    show('publisherStatus', publisherStatus);
  }

  function showEnding() {
    selectScene(3);
    endingStatus = copy.endingSelected;
    show('endingStatus', endingStatus);
    $('endingPicture').getAnimations().forEach(animation => { animation.currentTime = 0; });
  }

  Lab.ready(() => {
    // The hub may still mark the lesson as upcoming while its direct URL is under review.
    const pendingTopic = Lab.subject?.all?.find(topic => topic.id === document.body.dataset.topic);
    const crumb = document.querySelector('.lab-nav .crumb');
    if (crumb && !crumb.querySelector('.t') && pendingTopic) {
      const tail = document.createElement('span');
      tail.className = 't';
      const name = document.createElement('span');
      name.dataset.en = pendingTopic.en;
      name.dataset.zh = pendingTopic.zh;
      name.textContent = local(pendingTopic);
      tail.append('/ ', name);
      crumb.append(tail);
    }
    routeButtons.forEach(button => button.addEventListener('click', () => selectScene(0, button.dataset.routeChoice)));
    sceneButtons.forEach(button => button.addEventListener('click', () => selectScene(Number(button.dataset.sceneChoice))));
    $('nextScene').addEventListener('click', () => selectScene((state.scene + 1) % scenes.length));
    $('showEnding').addEventListener('click', showEnding);
    $('endingMap').addEventListener('click', () => {
      selectScene(3);
      $('field').focus({ preventScroll: true });
    });
    $('walkReset').addEventListener('click', () => {
      stopPlayback();
      endGesture();
      state = freshState();
      gapPointer = null;
      gap.value = state.gap;
      endingStatus = null;
      show('endingStatus', endingStatus);
      renderField();
      renderWords();
      renderView();
      renderGap();
      traceRoute();
    });
    $('fieldMotion').addEventListener('click', () => {
      state.motion = !state.motion;
      renderField();
    });
    reducedMotion.addEventListener('change', () => {
      state.motion = !reducedMotion.matches;
      renderField();
    });
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) entry.target.closest('section').classList.toggle('in-view', entry.isIntersecting);
      });
      observer.observe(document.querySelector('.walk-art'));
      observer.observe(document.querySelector('.walk-carry-art'));
    } else {
      $('field').classList.add('in-view');
      $('ending').classList.add('in-view');
    }

    versionButtons.forEach(button => button.addEventListener('click', () => {
      stopPlayback();
      endGesture();
      state.version = Number(button.dataset.version);
      renderWords();
    }));
    viewButtons.forEach(button => button.addEventListener('click', () => selectScene(0, button.dataset.view)));
    gap.addEventListener('pointerdown', event => {
      if (event.isPrimary && event.button === 0) gapPointer = { id: event.pointerId, cancelled: false };
    });
    gap.addEventListener('input', () => {
      if (!gapPointer) state.gap = Number(gap.value);
      if (gapPointer?.cancelled) restoreGap();
      else renderGap();
    });
    window.addEventListener('pointerup', event => {
      if (event.pointerId !== gapPointer?.id) return;
      if (!gapPointer.cancelled) state.gap = Number(gap.value);
      gapPointer = null;
    });
    window.addEventListener('pointercancel', event => {
      if (event.pointerId !== gapPointer?.id) return;
      gapPointer = null;
      restoreGap();
    });
    $('readBoth').addEventListener('click', () => playPair('voice'));
    $('silentReplay').addEventListener('click', () => playPair('silent'));
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      stopPlayback();
      endGesture();
      if (gapPointer) {
        gapPointer.cancelled = true;
        restoreGap();
      }
      publisher.pause();
    });

    beats.forEach(button => button.addEventListener('click', event => {
      if (ignoreClick && event.detail) return;
      selectBeat(Number(button.dataset.beat));
    }));
    score.addEventListener('pointerdown', event => {
      const button = event.target.closest('[data-beat]');
      if (!button || !event.isPrimary || event.button !== 0) return;
      ignoreClick = false;
      gesture = { id: event.pointerId, start: Number(button.dataset.beat), x: event.clientX, dragging: false };
    });
    score.addEventListener('pointermove', event => {
      if (gesture?.id !== event.pointerId) return;
      if (!gesture.dragging && Math.abs(event.clientX - gesture.x) >= 9) {
        gesture.dragging = true;
        score.setPointerCapture(event.pointerId);
      }
      if (gesture.dragging) setPreview(beatAt(event));
    });
    score.addEventListener('pointerup', event => {
      if (gesture?.id !== event.pointerId) return;
      const { start, dragging } = gesture;
      endGesture();
      if (!dragging) return;
      const end = beatAt(event);
      if (end < 0) return;
      const direction = end >= start ? 1 : -1;
      const order = Array.from({ length: Math.abs(end - start) + 1 }, (_, offset) => start + direction * offset);
      playSequence(order, 'voice');
    });
    ['pointercancel', 'lostpointercapture'].forEach(name => score.addEventListener(name, event => {
      if (gesture?.id === event.pointerId) endGesture();
    }));
    score.addEventListener('pointerleave', event => {
      if (gesture?.id === event.pointerId && !gesture.dragging) endGesture();
    });

    const photo = $('fieldPhoto');
    function showPhotoFallback() {
      photo.hidden = true;
      $('photoFallback').hidden = false;
    }
    photo.addEventListener('error', showPhotoFallback);
    if (photo.complete && !photo.naturalWidth) showPhotoFallback();
    $('publisherPlay').addEventListener('click', async () => {
      if (!publisher.paused) {
        publisher.pause();
        return;
      }
      stopPlayback();
      Lab.stopSpeech();
      if (!publisher.hasAttribute('src') || publisher.error) publisher.src = publisher.dataset.src;
      publisherStatus = copy.loadingPublisher;
      renderPublisher();
      try {
        await publisher.play();
        publisherStatus = null;
      } catch (error) {
        publisherStatus = error.name === 'AbortError' ? null : copy.publisherFailed;
      }
      renderPublisher();
    });
    ['play', 'pause', 'ended'].forEach(event => publisher.addEventListener(event, renderPublisher));
    publisher.addEventListener('error', () => {
      publisherStatus = copy.publisherFailed;
      renderPublisher();
    });

    const quizHost = $('quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const quizText = quizHost.querySelector('.qtext');
    const quizFeedback = quizHost.querySelector('.feedback');
    const quizNext = quizHost.querySelector('.qnext');
    quizText.tabIndex = -1;
    quizFeedback.setAttribute('role', 'status');
    quizFeedback.classList.add('pline');
    quizNext.classList.add('pline');
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) quizNext.focus();
      if (event.target === quizNext) quizText.focus();
    });
    Lab.onLang(() => {
      stopPlayback();
      endGesture();
      renderField();
      renderWords();
      renderView();
      renderGap();
      renderPublisher();
      show('endingStatus', endingStatus);
      photo.alt = local(copy.photoAlt);
      document.title = local({ en: 'Parallel Sentences in A Walk', zh: '《散步》的对称句和人物视角' }) + ' · ' + local(Lab.UI.home);
    });
  });

  const texts = pairs => pairs.flatMap(pair => [[pair.en, 'en'], [pair.zh, 'zh']]);
  function plainText(html) {
    const template = document.createElement('template');
    template.innerHTML = html;
    template.content.querySelectorAll('rt, rp').forEach(node => node.remove());
    return template.content.textContent.trim();
  }
  // Include short labels and folded text that the shared block reader may skip.
  const staticText = all(':is(.walk-hero, .walk-content) :is([data-zh], [data-zh-html])').map(element => {
    const { en, zh, enHtml, zhHtml } = element.dataset;
    return zhHtml ? { en: plainText(enHtml ?? element.innerHTML), zh: plainText(zhHtml) }
      : { en: (en ?? element.textContent).trim(), zh };
  });
  const openingQuotes = [0, 2].map(index => {
    const [first, second] = versions[0].words.slice(index, index + 2);
    return { en: `${first.en} ${second.en}`, zh: `${first.zh}${second.zh}` };
  });
  const quizSpeech = pair => ({ en: pair.en.replace(/[❌✅▶]/gu, '').trim(), zh: pair.zh.replace(/[❌✅▶]/gu, '').trim() });
  const quizFeedback = quiz.map(question => quizSpeech({
    en: Lab.UI.wrong.en + question.options[question.answer].en,
    zh: Lab.UI.wrong.zh + question.options[question.answer].zh
  }));
  const quizControls = [Lab.UI.right, Lab.UI.nextQ, Lab.UI.again].map(quizSpeech);
  Lab.readAll(() => texts([...spoken, ...staticText, ...openingQuotes, ...quizFeedback, ...quizControls]));
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(texts(quiz.flatMap(question => [question.q, ...question.options, question.explain])));
  }
})();
