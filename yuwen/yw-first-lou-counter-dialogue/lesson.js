(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const B = (en, zh) => ({ en, zh });
  const direction = B('(Seeing Tang’s look, cautiously)', '（见脸色不对，小心地）');

  const cues = {
    entrance: {
      duration: 1.2,
      label: B('Opening action', '上场动作'),
      line: B('Tang enters with Fuzi. Wang is about to leave.', '唐茂昌带福子进来。王子西正要离开。')
    },
    direction: {
      duration: 1.1,
      label: B('Wang · stage direction', '王子西 · 舞台说明'),
      line: direction
    },
    greeting: {
      duration: 2.8,
      actor: 'wang',
      label: B('Wang speaks to Tang', '王子西对唐茂昌说'),
      line: B('Sir, you have some time today? Didn’t you go to the theater?', '大爷今天得空儿，没上戏园子？')
    },
    question: {
      duration: 1.4,
      actor: 'tang',
      label: B('Tang asks Wang', '唐茂昌问王子西'),
      line: B('Where’s Manager Lu?', '卢掌柜呢？')
    },
    reply: {
      duration: 1.3,
      actor: 'wang',
      label: B('Wang answers Tang', '王子西回答唐茂昌'),
      line: B('He’s out.', '外出了。')
    },
    hold: {
      duration: 1,
      label: B('One second of silence', '一秒停顿'),
      line: B('There is a pause in the dialogue.', '台词在这里停一秒。')
    },
    money: {
      duration: 3,
      actor: 'tang',
      label: B('Tang follows up · summary', '唐茂昌追问 · 大意'),
      line: B('Tang asks why Manager Lu didn’t give Fuzi the five hundred yuan.', '唐茂昌问，卢掌柜为什么没给福子五百块钱。')
    }
  };

  const takeNames = [B('Take A', '版本甲'), B('Take B', '版本乙')];
  const defaults = [
    { turn: 'early', pause: 'after', position: 'behind' },
    { turn: 'late', pause: 'before', position: 'aside' }
  ];
  const takes = defaults.map((settings, i) => ({
    ...settings, line: i === 0 ? 'greeting' : 'reply', note: ''
  }));
  const copy = {
    turnEarly: B('Turn earlier', '早一点转身'),
    turnLate: B('Turn later', '晚一点转身'),
    play: B('Play', '播放'),
    pause: B('Pause', '暂停'),
    turn: {
      early: B('Wang finishes turning before his greeting.', '王子西在问候前完成转身。'),
      late: B('Wang finishes turning during Tang’s question.', '唐茂昌问起卢掌柜时，王子西才转过身来。')
    },
    greetingPose: {
      early: B('At the greeting, Wang’s shoulders already face Tang.', '问候时，王子西的肩膀已转向唐茂昌。'),
      late: B('At the greeting, Wang’s shoulders are still angled away.', '问候时，王子西的肩膀还没有转过来。')
    },
    pauseEffect: {
      before: B('The silence comes before Wang’s answer. His reply may sound carefully chosen.', '停顿在回答前。王子西的回答可能显得更谨慎。'),
      after: B('The silence comes after Wang’s answer. The audience waits for Tang to speak again.', '停顿在回答后。观众要等唐茂昌接着开口。')
    },
    view: {
      behind: B('From this spot, Tang blocks Fuzi’s view of Wang’s turn.', '福子站在这里，唐茂昌挡住了他看王子西转身的视线。'),
      aside: B('One step aside lets Fuzi see Wang’s turn.', '福子向外侧走一步，就能看见王子西转身。')
    },
    ray: B('The dotted line shows Fuzi’s line of sight: where he is looking.', '虚线表示视线，也就是福子看过去的方向。'),
    pauseMarker: B('Move the pause.', '移动停顿标记。'),
    pauseTiming: {
      before: B('One second before the reply.', '回答前停一秒。'),
      after: B('One second after the reply.', '回答后停一秒。')
    },
    notePlay: [B('Replay Take A', '重播版本甲'), B('Replay Take B', '重播版本乙')],
    noteDirection: B('Stage direction', '舞台说明'),
    noteLine: B('Spoken line to cite', '要引用的台词'),
    noteEntry: B('Your note', '你的导演笔记'),
    noteHint: B('Describe what the audience might see or hear.', '写下观众可能看到或听到什么。'),
    reset: B('The staging for this take is back to its starting settings.', '本版排演已还原到初始设置。'),
    noteLife: B('Notes stay on this page during this visit.', '笔记仅在本次打开页面时保留。'),
    noSpeech: B('Read-aloud is unavailable in this browser.', '当前浏览器无法朗读。'),
    photoAlt: B('The entrance of Beijing’s Capital Theatre', '北京首都剧场入口')
  };

  const range = $('#playhead');
  const marker = $('#pause-marker');
  const markerTrack = $('.marker-track');
  const play = $('#play');
  const clock = $('#clock');
  const clockReadout = clock.parentElement;
  const cueLabel = $('#cue-label');
  const cueLine = $('#cue-line');
  const turnButton = $('#turn');
  const turnPreview = $('#turn-preview');
  const audioStatus = $('#audio-status');
  const stageFigure = $('.counter-stage');
  const tangPuppet = $('#tang-puppet');
  const fuziPuppet = $('#fuzi-puppet');
  const wangBody = $('#wang-body');
  const wangEye = $('#wang-eye');
  const wangGesture = $('#wang-gesture');
  const spot = $('#speaker-light');
  const tangTag = $('.tang-tag');
  const fuziTag = $('.fuzi-tag');
  const sightline = $('#sightline');
  const viewRay = $('#view-ray');
  const viewStop = $('#view-stop');
  const wangTag = $('.wang-tag');
  const scriptButtons = $$('.script-line');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  let activeTake = 0;
  let timeline = [];
  let total = 0;
  let time = 0;
  let frame = 0;
  let previous = null;
  let playing = false;
  let autoPending = !reduced.matches;
  let shownCue = '';
  let showView = false;
  let showGreeting = false;
  let drag = null;

  const raw = text => text.replace(/\s+/g, ' ').trim();
  const set = (el, text) => { el.textContent = L(text); };
  let announcement;
  const describe = text => {
    announcement = text;
    set($('#counter-status'), text);
  };
  const shot = () => takes[activeTake];

  function buildTimeline() {
    const order = ['entrance', 'direction', 'greeting', 'question'];
    if (shot().pause === 'before') order.push('hold', 'reply');
    else order.push('reply', 'hold');
    order.push('money');

    total = 0;
    const segments = document.createDocumentFragment();
    timeline = order.map(key => {
      const start = total;
      total = Number((total + cues[key].duration).toFixed(1));
      const segment = document.createElement('i');
      segment.dataset.cue = key;
      segment.style.flexGrow = cues[key].duration;
      segments.append(segment);
      return { key, start, end: total };
    });
    $('#score-segments').replaceChildren(segments);
    range.max = total.toFixed(1);
    placeMarker();
  }

  const cueStart = key => timeline.find(cue => cue.key === key).start;
  const clamp = value => Math.min(1, Math.max(0, value));
  const replyStart = () => timeline.find(cue => cue.key === 'question').end;
  const pauseFraction = placement => (replyStart() + cues.hold.duration / 2 +
    (placement === 'after' ? cues.reply.duration : 0)) / total;
  function placeMarker(fraction = pauseFraction(shot().pause)) {
    markerTrack.style.setProperty('--pause-x', (100 * fraction) + '%');
  }
  const ease = value => {
    const fraction = clamp(value);
    return fraction * fraction * (3 - 2 * fraction);
  };

  function renderFrame(forceText = false, at = time) {
    const cue = timeline.find(part => at < part.end) || timeline.at(-1);
    const data = cues[cue.key];
    turnPreview.hidden = !showGreeting || cue.key !== 'greeting';
    const elapsed = at.toFixed(1);
    if (clock.dataset.elapsed !== elapsed || forceText) {
      range.value = elapsed;
      const timeText = Lab.lang === 'zh' ? elapsed + ' 秒' : elapsed + ' s';
      const spokenTime = Lab.lang === 'zh' ? timeText : elapsed + ' seconds';
      clock.textContent = timeText;
      clock.dataset.elapsed = elapsed;
      clockReadout.dataset.readPara = JSON.stringify([spokenTime]);
      range.setAttribute('aria-valuetext', spokenTime);
    }

    const take = shot();
    const inPlace = reduced.matches ? Number(at >= .9) : ease(at / 1.05);
    const turnStart = take.turn === 'early' ? cueStart('direction') + .44 : cueStart('question') + .06;
    const turned = reduced.matches ? Number(at >= turnStart + .35) : ease((at - turnStart) / .38);
    const tangX = 455 + 88 * (1 - inPlace);
    const fuziX = 552 + 86 * (1 - inPlace);
    const beside = take.position === 'aside';
    const fuziY = 169 + (beside ? 82 : 0) * inPlace;
    tangPuppet.setAttribute('transform', 'translate(' + tangX + ' 165)');
    fuziPuppet.setAttribute('transform', 'translate(' + fuziX + ' ' + fuziY + ')');
    tangTag.style.left = tangX / 6.8 + '%';
    fuziTag.style.left = Math.min(fuziX / 6.8, 90) + '%';
    fuziTag.style.setProperty('--fuzi-label-top', (75 + (beside ? 10 : 0) * inPlace) + '%');
    wangBody.setAttribute('transform', 'skewX(' + (11 * (1 - turned)) + ') scale(' + (.77 + .23 * turned) + ' 1)');
    const glance = at >= cueStart('direction') ? 8 : 0;
    wangEye.setAttribute('cx', -7 + glance + (14 - glance) * turned);
    wangGesture.setAttribute('transform', 'rotate(' + (63 * (1 - turned)) + ' 9 -4)');
    spot.setAttribute('cx', data.actor === 'tang' ? tangX : 226);
    spot.setAttribute('opacity', data.actor ? '1' : '.26');

    const showRay = showView && inPlace >= 1;
    sightline.toggleAttribute('hidden', !showRay);
    if (showRay) {
      viewRay.setAttribute('d', beside ? 'M545 228L233 149' : 'M545 146L461 142');
      viewStop.toggleAttribute('hidden', beside);
    }

    if (shownCue !== cue.key || forceText) {
      shownCue = cue.key;
      set(cueLabel, data.label);
      set(cueLine, data.line);
      wangTag.dataset.speaking = String(data.actor === 'wang');
      tangTag.dataset.speaking = String(data.actor === 'tang');
      scriptButtons.forEach(button => {
        if (button.dataset.cue === cue.key) button.setAttribute('aria-current', 'step');
        else button.removeAttribute('aria-current');
      });
    }
  }

  function transportLabel() {
    set(play, playing ? copy.pause : copy.play);
  }

  function stop() {
    autoPending = false;
    playing = false;
    cancelAnimationFrame(frame);
    previous = null;
    transportLabel();
  }

  function tick(now) {
    if (!playing) return;
    if (previous !== null) time = Math.min(total, time + (now - previous) / 1000);
    previous = now;
    renderFrame();
    if (time >= total) stop();
    else frame = requestAnimationFrame(tick);
  }

  function start(fromBeginning = false) {
    cancelDrag();
    stop();
    if (fromBeginning || time >= total) time = 0;
    showView = false;
    showGreeting = false;
    playing = true;
    transportLabel();
    renderControls();
    renderFrame();
    frame = requestAnimationFrame(tick);
  }

  const noteCards = takes.map((_, index) => {
    const card = document.createElement('article');
    card.className = 'take-card';
    card.innerHTML = [
      '<div class="take-head"><h3></h3><button type="button" class="counter-button note-play"></button></div>',
      '<div class="take-settings"><p class="note-turn"></p><p class="note-pause"></p><p class="note-view"></p></div>',
      '<p><b class="note-direction-label"></b> <span class="note-direction"></span></p>',
      '<label for="counter-line-' + index + '" class="note-line-label"></label>',
      '<select id="counter-line-' + index + '"></select>',
      '<label for="counter-note-' + index + '" class="note-entry-label"></label>',
      '<textarea id="counter-note-' + index + '" maxlength="360" rows="3" data-noread></textarea>',
      '<p class="note-life"></p>'
    ].join('');
    const select = $('select', card);
    ['greeting', 'question', 'reply'].forEach(key => select.add(new Option('', key)));
    select.value = takes[index].line;
    select.addEventListener('change', () => { takes[index].line = select.value; });
    $('textarea', card).addEventListener('input', event => { takes[index].note = event.target.value; });
    $('.note-play', card).addEventListener('click', () => {
      selectTake(index, true);
      returnToStage();
    });
    $('#note-cards').append(card);
    return card;
  });

  function renderControls() {
    const take = shot();
    set(turnButton, take.turn === 'early' ? copy.turnLate : copy.turnEarly);
    set($('#turn-help'), copy.turn[take.turn]);
    set($('#pause-effect'), copy.pauseEffect[take.pause]);
    set($('#view-result'), copy.view[take.position]);
    set($('#view-ray-caption'), copy.ray);
    $('#view-ray-caption').hidden = !showView;
    set(turnPreview, copy.greetingPose[take.turn]);
    marker.setAttribute('aria-label', L(copy.pauseMarker) + ' ' + L(copy.pauseTiming[take.pause]));
    $$('[data-take]').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.take) === activeTake)));
    for (const key of ['position', 'pause']) {
      $$('button[data-' + key + ']').forEach(button => button.setAttribute('aria-pressed', String(button.dataset[key] === take[key])));
    }
    noteCards.forEach((card, index) => {
      card.dataset.current = String(index === activeTake);
      set($('.note-turn', card), copy.turn[takes[index].turn]);
      set($('.note-pause', card), copy.pauseTiming[takes[index].pause]);
      set($('.note-view', card), copy.view[takes[index].position]);
    });
  }

  function renderLanguage() {
    transportLabel();
    renderControls();
    const photo = $('.counter-venue img');
    photo.alt = L(copy.photoAlt);
    noteCards.forEach((card, index) => {
      set($('h3', card), takeNames[index]);
      set($('.note-play', card), copy.notePlay[index]);
      set($('.note-direction-label', card), copy.noteDirection);
      set($('.note-direction', card), direction);
      set($('.note-line-label', card), copy.noteLine);
      set($('.note-entry-label', card), copy.noteEntry);
      set($('.note-life', card), copy.noteLife);
      $('textarea', card).placeholder = L(copy.noteHint);
      $$('option', card).forEach(option => set(option, cues[option.value].line));
    });
    describe(announcement);
    set(audioStatus, copy.noSpeech);
    renderFrame(true);
  }

  function seek(to, { revealView = false, compareGreeting = false } = {}) {
    cancelDrag();
    stop();
    showView = revealView;
    showGreeting = compareGreeting;
    time = to;
    renderControls();
    renderFrame();
  }

  function selectTake(index, run = false) {
    cancelDrag();
    activeTake = index;
    buildTimeline();
    seek(0);
    describe(takeNames[index]);
    if (run) start(true);
  }

  turnButton.addEventListener('click', () => {
    const take = shot();
    take.turn = take.turn === 'early' ? 'late' : 'early';
    seek(cueStart('greeting'), { compareGreeting: true });
  });
  play.addEventListener('click', () => {
    if (playing) stop();
    else start();
  });
  $('#replay').addEventListener('click', () => start(true));

  // The stage and clock preview a scrub together. The committed time changes on release.
  function cancelDrag() {
    if (!drag) return;
    const { element, pointer, cancel } = drag;
    drag = null;
    if (element.hasPointerCapture(pointer)) element.releasePointerCapture(pointer);
    cancel();
  }
  function captureDrag(element, { move, commit, cancel }) {
    element.addEventListener('pointerdown', event => {
      if (drag || !event.isPrimary || event.button !== 0) return;
      event.preventDefault();
      stop();
      element.focus({ preventScroll: true });
      element.setPointerCapture(event.pointerId);
      drag = { element, pointer: event.pointerId, start: event.clientX, cancel };
      move(event);
    });
    const captured = event => drag?.element === element && drag.pointer === event.pointerId;
    element.addEventListener('pointermove', event => { if (captured(event)) move(event); });
    element.addEventListener('pointerup', event => {
      if (!captured(event)) return;
      const start = drag.start;
      drag = null;
      commit(event, start);
    });
    for (const event of ['pointercancel', 'lostpointercapture']) {
      element.addEventListener(event, e => { if (captured(e)) cancelDrag(); });
    }
  }

  function pointerFraction(event) {
    const track = range.getBoundingClientRect();
    return clamp((event.clientX - track.left - 9) / (track.width - 18));
  }
  const pointerTime = event => Math.min(total, Math.round(pointerFraction(event) * total * 10) / 10);
  captureDrag(range, {
    move: event => renderFrame(false, pointerTime(event)),
    commit: event => seek(pointerTime(event)),
    cancel: () => renderFrame(true)
  });
  range.addEventListener('input', () => seek(Number(range.value)));

  const otherPause = () => shot().pause === 'before' ? 'after' : 'before';
  captureDrag(marker, {
    move: event => {
      const before = pauseFraction('before');
      const after = pauseFraction('after');
      placeMarker(Math.max(before, Math.min(after, pointerFraction(event))));
    },
    commit: (event, start) => {
      const midpoint = (pauseFraction('before') + pauseFraction('after')) / 2;
      const placement = Math.abs(event.clientX - start) < 5 ? otherPause()
        : pointerFraction(event) < midpoint ? 'before' : 'after';
      setPause(placement);
    },
    cancel: () => placeMarker()
  });
  marker.addEventListener('click', event => {
    if (event.detail === 0) setPause(otherPause());
  });
  marker.addEventListener('keydown', event => {
    if (event.key === 'Escape') cancelDrag();
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    setPause(event.key === 'ArrowLeft' ? 'before' : 'after');
  });
  range.addEventListener('keydown', event => { if (event.key === 'Escape') cancelDrag(); });

  function returnToStage() {
    stageFigure.scrollIntoView({ block: 'start' });
    play.focus({ preventScroll: true });
  }
  scriptButtons.forEach(button => button.addEventListener('click', () => {
    seek(cueStart(button.dataset.cue));
    describe(cues[button.dataset.cue].label);
  }));
  $$('[data-stage-cue]').forEach(button => button.addEventListener('click', () => {
    const key = button.dataset.stageCue;
    seek(cueStart(key));
    returnToStage();
    describe(cues[key].label);
  }));
  $$('[data-take]').forEach(button => button.addEventListener('click', () => selectTake(Number(button.dataset.take))));
  function setPause(placement) {
    cancelDrag();
    shot().pause = placement;
    buildTimeline();
    seek(cueStart('hold'));
    describe(copy.pauseEffect[shot().pause]);
  }
  $$('[data-pause]').forEach(button => button.addEventListener('click', () => setPause(button.dataset.pause)));
  $$('button[data-position]').forEach(button => button.addEventListener('click', () => {
    shot().position = button.dataset.position;
    const turnCue = shot().turn === 'early' ? cueStart('greeting') : cueStart('question') + .52;
    seek(turnCue, { revealView: true });
    describe(copy.view[shot().position]);
  }));
  $('#read-cue').addEventListener('click', () => {
    cancelDrag();
    stop();
    const line = L(cues[shownCue].line);
    audioStatus.hidden = Boolean(window.speechSynthesis || Lab.recordingUrl(line));
    Lab.speak(line, {
      onend: ok => { if (ok || !Lab.voices(Lab.lang).length) audioStatus.hidden = ok; }
    });
  });
  $('#reset').addEventListener('click', () => {
    Object.assign(shot(), defaults[activeTake]);
    buildTimeline();
    seek(0);
    describe(copy.reset);
  });

  const quiz = [
    {
      q: B('What issue does Tang raise after finding out Lu is away?', '得知卢掌柜外出后，唐茂昌追问什么事？'),
      options: [
        B('Why Lu refused the request for five hundred yuan', '卢掌柜为什么没给福子五百块钱'),
        B('When the theater will open', '戏园子什么时候开门'),
        B('Whether Wang has seen a play', '王子西有没有去看戏')
      ],
      answer: 0,
      explain: B('Tang’s follow-up reveals why he came to see Lu.', '唐茂昌的追问交代了他来找卢掌柜的原因。')
    },
    {
      q: B('Who tells Tang that Manager Lu is out?', '谁告诉唐茂昌，卢掌柜外出了？'),
      options: [B('Fuzi', '福子'), B('Wang Zixi', '王子西'), B('Manager Lu', '卢掌柜')],
      answer: 1,
      explain: B('Wang answers Tang’s question. Fuzi is present and silent during this exchange.', '王子西接过唐茂昌的话。福子在场，这几句里没有开口。')
    },
    {
      q: B('Which words tell the actor how to deliver the greeting?', '哪处文字提示演员该怎样说那句问候？'),
      options: [cues.question.line, cues.reply.line, direction],
      answer: 2,
      explain: B('The words in parentheses guide the actor. The audience hears Wang’s greeting.', '括号里的舞台说明给演员提示。观众听到的是王子西的问候。')
    },
    {
      q: B('What does Wang’s use of “sir” suggest here?', '王子西称唐茂昌为“大爷”，从中可看出什么？'),
      options: [
        B('Wang is asking Tang to manage the restaurant.', '王请唐来当掌柜。'),
        B('Wang addresses the old owner’s eldest son with respect.', '王对老东家的长子用敬称。'),
        B('Wang is talking to someone offstage.', '王在和舞台外的人说话。')
      ],
      answer: 1,
      explain: B('Wang’s form of address fits Tang’s standing in the owner’s family.', '这个称谓合乎唐茂昌作为老东家长子的身份。')
    },
    {
      q: B('What changes when you move the pause from after Wang’s reply to before it?', '把停顿从答话后移到答话前，会发生什么变化？'),
      options: [
        B('Tang’s question moves after the answer.', '唐茂昌的提问移到回答后。'),
        B('Fuzi answers the question.', '福子接过话作答。'),
        B('The audience waits longer for Wang’s answer.', '观众要多等一会儿，才听到王子西的回答。')
      ],
      answer: 2,
      explain: B('The one-second gap now comes before Wang speaks. The lines stay in order.', '这一秒移到了王子西开口前。台词顺序照旧。')
    },
    {
      q: B('Which director’s note supports its choice with a line and a stage direction?', '哪条导演笔记既联系了台词，也联系了舞台说明？'),
      options: [
        B('The script says “cautiously.” I’d pause before “He’s out” to show Wang thinking over his reply.', '舞台说明写他“小心地”。我让他停一秒再说“外出了”，表现他在斟酌。'),
        B('The pause should go after the reply. That version looks better to me.', '停顿应该放在回答后。我觉得那样更好看。'),
        B('I’d move Fuzi aside so that he could answer Tang.', '我让福子向外侧走一步，这样他就能回答唐。')
      ],
      answer: 0,
      explain: B('The first note uses both the instruction to act cautiously and Wang’s short reply.', '第一条用了“小心地”这处舞台说明，也说明了“外出了”该怎样说。')
    },
    {
      q: B('What can this model tell us about Fuzi?', '这幅舞台图能说明关于福子的哪一点？'),
      options: [
        B('Exactly where the 1988 production placed him', '1988年首演时他的确切站位'),
        B('How stepping aside changes his view in this rehearsal', '在本次排演里，侧移一步怎样改变他的视线'),
        B('Whether he agrees with Tang', '他是否赞同唐茂昌')
      ],
      answer: 1,
      explain: B('The stage tests one set of positions. The view alone cannot tell us what Fuzi thinks.', '舞台图只呈现这里设定的站位。凭视线无法判断福子心里的想法。')
    }
  ];

  const quizHost = $('#counter-quiz');
  Lab.quiz(quizHost, quiz, { count: quiz.length });
  const nextQuestion = $('.qnext', quizHost);
  const question = $('.qtext', quizHost);
  const feedback = $('.feedback', quizHost);
  question.tabIndex = -1;
  feedback.setAttribute('role', 'status');
  quizHost.addEventListener('click', event => {
    if (event.target.closest('.opt') && nextQuestion.style.display !== 'none') nextQuestion.focus({ preventScroll: true });
    if (event.target === nextQuestion) question.focus();
  });
  const bilingual = texts => texts.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    const { q, right, wrong, nextQ, done, again } = Lab.UI;
    const progress = quiz.map((_, i) => B(
      q.en.replace('{n}', i + 1).replace('{t}', quiz.length),
      q.zh.replace('{n}', i + 1).replace('{t}', quiz.length)
    ));
    const scores = [...quiz, null].map((_, i) => B(
      done.en.replace('{s}', i).replace('{t}', quiz.length),
      done.zh.replace('{s}', i).replace('{t}', quiz.length)
    ));
    Lab.registerPool(bilingual([
      right, nextQ, again, ...progress, ...scores,
      ...quiz.flatMap(({ q, options, answer, explain }) => [
        q, ...options, explain, B(wrong.en + options[answer].en, wrong.zh + options[answer].zh)
      ])
    ]));
  }

  // Static paragraph clips are also discovered by Lab.blockTexts. These entries cover controls,
  // the full scripted cue set, and comparison text that might not appear on the first frame.
  const labels = $$('main button[data-zh], .scorebar label, a[data-zh], .script-line [data-zh], .pause-marker [data-zh], .reply-example [data-zh], .example-note summary, .cast-tag, .stage-location')
    .filter(el => el.dataset.zh && el.closest('main'))
    .map(el => B(raw(el.dataset.en ?? el.textContent), el.dataset.zh));
  labels.push(B('CC BY-SA 4.0', 'CC BY-SA 4.0'));
  Lab.readAll(() => bilingual([
    ...Object.values(cues).flatMap(cue => [cue.label, cue.line]),
    ...Object.values(copy).flatMap(item => item.en ? [item] : Array.isArray(item) ? item : Object.values(item)),
    ...takeNames, direction, ...labels
  ]));

  buildTimeline();
  if (reduced.matches) time = cueStart('greeting');
  renderLanguage();
  Lab.onLang(renderLanguage);
  // The lesson already lists both standards next to the related reading links.
  Lab.ready(() => $('.lab-footer > p')?.remove());

  let stageInView = !('IntersectionObserver' in window);
  function playOpening() {
    if (stageInView && autoPending && !document.hidden && !reduced.matches) start(true);
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      stageInView = entries[0].isIntersecting;
      if (!stageInView && playing) stop();
      playOpening();
    }, { threshold: .12 });
    observer.observe(stageFigure);
  } else {
    playOpening();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelDrag();
      if (playing) stop();
    } else playOpening();
  });
  reduced.addEventListener('change', event => {
    if (event.matches) stop();
    renderFrame();
  });
})();
