(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const B = (en, zh) => ({ en, zh });
  const poem = ['折戟沉沙铁未销，', '自将磨洗认前朝。', '东风不与周郎便，', '铜雀春深锁二乔。'];
  const compact = [
    'No east wind to help Zhou Yu.',
    'Late spring. The Qiao sisters locked away in the Bronze Sparrow Terrace.'
  ];
  const marked = [
    '<mark>If</mark> the east wind hadn’t helped Zhou Yu,',
    'the Qiao sisters <mark>would have</mark> spent late spring locked in the Bronze Sparrow Terrace.'
  ];
  const withCue = marked.map(line => line.replace(/<\/?mark>/g, ''));
  const beats = [
    { line: 0, ms: 2750, phase: B('By the river', '江边'),
      meaning: B('A broken halberd lies in sand. Its iron has yet to rust away.', '折断的铁戟埋在沙里，还没有完全锈蚀。'),
      note: B('A halberd is a weapon with a long shaft. Only a broken piece remains.', '戟是古代的长柄兵器。沙里露出的是一截断戟。') },
    { line: 1, ms: 2900, phase: B('The cleaned fragment', '磨洗折戟'),
      meaning: B('I rub it clean and recognize a relic from the time of the battle.', '我拿起来磨洗，认出是赤壁之战时的旧物。'),
      note: B('The cleaned edge catches the light. “认前朝” gives the speaker’s judgment about its age.', '磨洗后的铁戟露出亮边。“认前朝”写的是诗中人的判断。') },
    { line: null, ms: 700, phase: B('Pause', '停顿'),
      note: B('Line two ends with a full stop. The next line sets up a condition.', '第二句以句号收尾。下一句写假设的条件。') },
    { line: 2, ms: 3200, phase: B('The imagined condition', '设想的条件'),
      meaning: B(compact[0], '如果东风没有给周瑜助力，'),
      note: B('The wind dies down. Du Mu considers what might have happened without it.', '风纹渐渐消失。“不与周郎便”设想东风没有给周瑜助力。') },
    { line: 3, ms: 3600, phase: B('The imagined result', '设想的结果'),
      meaning: B(compact[1], '到了暮春，二乔就会被囚在铜雀台。'),
      note: B('The terrace door closes. The word “锁” makes the sisters’ loss of freedom visible.', '铜雀台的门合上了。“锁”字让人想到二乔失去自由。') }
  ];

  const T = {
    find: B('The find', '眼前所见'), imagined: B('The imagined ending', '诗中的设想'),
    pause: B('Pause', '暂停'), resume: B('Continue', '继续'),
    add: B('Add ‘if … would have’', '加上英语提示 if … would have'),
    remove: B('Remove ‘if … would have’', '去掉英语提示 if … would have'),
    close: B('These notes leave the link unstated. Add “if” to see how the lines fit together.', '这两条英文笔记省去了连接词。加上 if，看看后一句怎么变。'),
    joined: B('“If” introduces the condition. “Would have” shows that the sisters’ captivity is an imagined result.', 'if 引出条件。would have 表明二乔被囚是设想的结果。'),
    end: B('Replay the English ending', '重播英语后两句'), stopEnd: B('Stop ending replay', '停止重播后两句'),
    full: B('See the full scroll', '看全卷'), boat: B('Look at the boat', '看小船'),
    wide: B('The painted portion measures 23.5 × 129 cm. The small boat sits between the cliffs and open water.', '画心纵23.5厘米、横129厘米。岸边的高崖和开阔的江面衬出一叶小舟。'),
    detail: B('The figures in the boat come into view. The painter leaves much of the silk open around them.', '放大后可以看清舟中人。画家在小船四周留出了大片江面。'),
    alt: B('A painted boat with several figures passes below a steep cliff.', '画中一艘载着数人的小舟从峭壁下经过。'),
    noImage: B('The painting is available through the source link below.', '可通过下方来源链接查看原画。')
  };

  const exhibit = $('#exhibit');
  const range = $('#reading-position');
  const stageNote = $('#stage-note');
  const clauseBoard = $('#clause-board');
  const clauseCards = $$('.rc-clause', clauseBoard);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0;
  let cue = false;
  let drag = null;
  let introAvailable = true;
  let inView = false;
  let endingInView = false;
  let play = null;
  let playing = false;
  let clock = 0;
  let voiceLimit = 0;
  let ticket = 0;
  let deadline = 0;
  let remaining = 0;

  function setText(sel, value) {
    const node = $(sel);
    const text = L(value);
    if (node.textContent !== text) node.textContent = text;
  }

  function render() {
    const beat = beats[index];
    const lineCount = beat.line === null ? L(B('Lines 2–3', '第 2、3 句之间')) :
      L(B(`Line ${beat.line + 1} of 4`, `第 ${beat.line + 1} 句，共 4 句`));
    exhibit.dataset.beat = index;
    exhibit.dataset.motion = inView && playing && !document.hidden ? 'playing' : 'paused';
    range.value = index;
    range.setAttribute('aria-valuetext', `${lineCount} · ${L(beat.phase)}`);
    setText('#phase', index < 2 ? T.find : index > 2 ? T.imagined : beat.phase);
    setText('#progress', lineCount);
    // Keep the second line in view during the breath before the condition.
    $('#scene-meaning').hidden = beat.line === null;
    if (beat.line === null) setText('#scene-verse', poem[1]);
    else {
      const english = cue && index >= 3 ? withCue[index - 3] : beat.meaning.en;
      setText('#scene-verse', poem[beat.line]);
      setText('#scene-meaning', B(english, beat.meaning.zh));
    }
    setText('#stage-note', beat.note);
    $('#go-bank').setAttribute('aria-pressed', String(index < 2));
    $('#go-ending').setAttribute('aria-pressed', String(index > 2));
    $('#pause').disabled = !play;
    $$('.rc-poem-half .rc-verse').forEach((node, i) => {
      node.classList.toggle('is-reading', beat.line === i);
    });
    setText('#pause', play && !playing ? T.resume : T.pause);
    setText('#replay-ending', play?.from === 3 && playing ? T.stopEnd : T.end);
    clauseCards.forEach((card, i) => card.classList.toggle('is-reading', index === i + 3));
  }

  function cancelClock() {
    ticket++;
    clearTimeout(clock);
    clearTimeout(voiceLimit);
  }

  function halt(keepPosition = false) {
    remaining = keepPosition && !play?.voice ? Math.max(1, deadline - performance.now()) : 0;
    cancelClock();
    if (playing && play?.voice) Lab.stopSpeech();
    playing = false;
    if (!keepPosition) play = null;
    render();
  }

  function rewindAnimation() {
    // Restart finite sand and boat animations on each replay as well as reset.
    $('.rc-landscape').getAnimations({ subtree: true }).forEach(animation => {
      if (animation instanceof CSSAnimation) animation.currentTime = 0;
    });
  }

  function revealStage() {
    if (inView) return;
    const top = $('.rc-stage').getBoundingClientRect().top + window.scrollY;
    const navHeight = $('.lab-nav')?.getBoundingClientRect().height || 58;
    window.scrollTo({ top: Math.max(0, top - navHeight - 14), behavior: 'instant' });
  }

  function step() {
    const current = ++ticket;
    const duration = remaining || beats[index].ms;
    remaining = 0;
    deadline = performance.now() + duration;
    const beat = beats[index];
    const lang = play.from === 3 ? 'en' : Lab.lang;
    const text = beat.line === null ? '' : lang === 'zh' ? poem[beat.line] :
      cue && index >= 3 ? withCue[index - 3] : beat.meaning.en;
    const voiceRequested = play.voice && text && (window.speechSynthesis || Lab.recordingUrl?.(text, lang));
    let elapsed = false;
    let voiceDone = !voiceRequested;

    function advance() {
      if (current !== ticket) return;
      if (play.voice && Lab.speechHalted?.()) { halt(true); return; }
      if (!elapsed || !voiceDone) return;
      if (Lab.speechPaused?.() && voiceRequested) {
        clock = setTimeout(advance, 200);
        return;
      }
      clearTimeout(voiceLimit);
      if (index === beats.length - 1) {
        halt();
        return;
      }
      index++;
      step();
    }

    render();
    clock = setTimeout(() => { elapsed = true; advance(); }, duration);
    if (voiceRequested) {
      function finishVoice() {
        if (current !== ticket || voiceDone) return;
        voiceDone = true;
        clearTimeout(voiceLimit);
        advance();
      }
      // A browser voice can fail to send its end event. Never time out a paused reading.
      let allowance = 22000;
      function checkVoice() {
        if (current !== ticket || voiceDone) return;
        if (Lab.speechHalted?.()) { halt(true); return; }
        if (!Lab.speechPaused?.()) allowance -= 500;
        if (allowance <= 0) {
          finishVoice();
          if (current === ticket) Lab.stopSpeech();
        } else voiceLimit = setTimeout(checkVoice, 500);
      }
      checkVoice();
      Lab.unhalt?.();
      Lab.speak(text, { lang, inner: true, onend: finishVoice });
    }
  }

  function start(from = 0, voice = false) {
    halt();
    if (from === 0) revealStage();
    introAvailable = false;
    stageNote.setAttribute('aria-live', 'off');
    play = { from, voice };
    index = from;
    playing = true;
    step();
    rewindAnimation();
  }

  function seek(position, announce = true) {
    introAvailable = false;
    if (play) halt();
    index = position;
    stageNote.setAttribute('aria-live', announce ? 'polite' : 'off');
    render();
  }

  function renderCue() {
    clauseBoard.dataset.cue = cue;
    $('#cue').setAttribute('aria-pressed', String(cue));
    setText('#cue', cue ? T.remove : T.add);
    $('#condition').innerHTML = cue ? marked[0] : compact[0];
    $('#consequence').innerHTML = cue ? marked[1] : compact[1];
    setText('#cue-note', cue ? T.joined : T.close);
  }

  function renderPainting() {
    const painting = $('#painting');
    const detail = $('#scroll').dataset.detail === 'true';
    painting.alt = L(T.alt);
    $('#zoom').setAttribute('aria-pressed', String(detail));
    setText('#zoom', detail ? T.full : T.boat);
    setText('#painting-note', painting.dataset.failed ? T.noImage : detail ? T.detail : T.wide);
  }

  const questions = [
    [B('What does the speaker examine in the first two lines?', '前两句里，诗人拿起来察看什么？'),
      [B('A broken halberd', '一支折戟'), B('A bronze sparrow', '一只铜雀'), B('A wooden door', '一扇木门')], 0,
      B('“折戟” names the broken weapon. Line two shows the speaker cleaning it.', '“折戟”指折断的戟。第二句接着写拿起来磨洗。')],
    [B('Who is “周郎” in line three?', '第三句的“周郎”指谁？'),
      [B('Cao Cao', '曹操'), B('Zhou Yu', '周瑜'), B('Liu Bei', '刘备')], 1,
      B('“周郎” refers to Zhou Yu, who fought on Sun Quan’s side.', '“周郎”指周瑜。他是孙权一方的将领。')],
    [B('What condition does the third line ask us to consider?', '第三句提出了什么假设？'),
      [B('The sisters return home.', '二乔回到家中。'), B('The terrace is built in spring.', '铜雀台在春天建成。'), B('The east wind gives Zhou Yu no help.', '东风不给周瑜助力。')], 2,
      B('“东风不与周郎便” imagines a battle without the wind’s help for Zhou Yu.', '“东风不与周郎便”设想周瑜没有得到东风的助力。')],
    [B('Which English word introduces the condition in the translation?', '哪个英语单词在译文中引出条件？'),
      [B('Deep', 'Deep（深）'), B('If', 'If（如果）'), B('Locked', 'Locked（锁住）')], 1,
      B('“If” introduces the condition. “Would have” helps carry that supposition into the result.', 'if 引出条件。would have 让后一句的结果也保留假设的意思。')],
    [B('What does the image of the locked terrace suggest?', '铜雀台锁住二乔的画面暗示了什么？'),
      [B('Wu could have lost the battle.', '东吴可能兵败。'), B('Zhou Yu lived at the terrace.', '周瑜住在铜雀台。'), B('The battle took place in spring.', '战事发生在春天。')], 0,
      B('The sisters married leaders of Wu. Their imagined capture suggests a defeat for Wu.', '二乔嫁给了孙策和周瑜。诗人设想她们被囚，暗示东吴可能兵败。')],
    [B('Which statement belongs to the historical background?', '哪一项属于这首诗的历史背景？'),
      [B('The Qiao sisters were locked up.', '二乔被囚。'), B('The poem proves where the halberd came from.', '诗句证实了折戟的来历。'), B('Sun Quan and Liu Bei’s forces defeated Cao Cao.', '孙权和刘备联军击败曹操。')], 2,
      B('The battle took place in 208 CE. The captivity is the outcome Du Mu imagines.', '赤壁之战发生在公元208年。二乔被囚是杜牧设想的结局。')],
    [B('Where can a short pause mark the change from the find to the imagined ending?', '在哪里稍作停顿，可以读出诗意的转折？'),
      [B('After line one, “铁未销”', '“铁未销”后'), B('After line two, “认前朝”', '“认前朝”后'), B('After line three, “周郎便”', '“周郎便”后')], 1,
      B('Line two ends the account of the find. Line three introduces the condition.', '第二句写完了眼前的折戟。第三句开始设想。')]
  ].map(([q, options, answer, explain]) => ({ q, options, answer, explain }));

  Lab.ready(() => {
    // One pointer owns a preview. The track handles pointers so a native range
    // cannot emit a late input after Escape or a vertical scrolling gesture.
    const track = $('.rc-track');
    function scrub(event) {
      if (drag?.id !== event.pointerId) return;
      const rect = $('.rc-track-bed').getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      const next = Math.round(x * (beats.length - 1));
      if (next !== index) seek(next, false);
    }
    function cancelDrag() {
      if (!drag) return;
      const { id, position } = drag;
      drag = null;
      if (track.hasPointerCapture(id)) track.releasePointerCapture(id);
      seek(position, false);
    }
    track.addEventListener('pointerdown', event => {
      if (drag || !event.isPrimary || event.button !== 0) return;
      event.preventDefault();
      range.focus({ preventScroll: true });
      track.setPointerCapture(event.pointerId);
      drag = { id: event.pointerId, position: index };
      seek(index, false);
      scrub(event);
    });
    track.addEventListener('pointermove', scrub);
    track.addEventListener('pointerup', event => {
      if (event.pointerId !== drag?.id) return;
      scrub(event);
      drag = null;
      stageNote.setAttribute('aria-live', 'polite');
    });
    for (const type of ['pointercancel', 'lostpointercapture']) {
      track.addEventListener(type, event => { if (event.pointerId === drag?.id) cancelDrag(); });
    }
    window.addEventListener('blur', cancelDrag);
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      if (drag) cancelDrag();
      else if (playing) halt(true);
    }, true);
    document.addEventListener('pointerdown', event => {
      if (drag && !track.contains(event.target)) cancelDrag();
    }, true);
    range.addEventListener('input', () => {
      const value = Number(range.value);
      cancelDrag();
      seek(value);
    });
    $('#go-bank').onclick = () => seek(0);
    $('#go-ending').onclick = () => seek(4);
    $('#replay').onclick = () => start();
    $('#replay-voice').onclick = () => start(0, true);
    $('#pause').onclick = () => {
      if (playing) halt(true);
      else if (play) {
        if (play.from === 0) revealStage();
        playing = true;
        step();
      }
    };
    $('#reset').onclick = () => {
      cancelDrag();
      cue = false;
      renderCue();
      seek(0);
      rewindAnimation();
    };
    $('#cue').onclick = () => {
      introAvailable = false;
      if (play) halt();
      cue = !cue;
      renderCue();
      render();
    };
    $('#replay-ending').onclick = () => {
      if (play?.from === 3 && playing) halt();
      else start(3, true);
    };
    $('#pronunciation').onclick = event => {
      const button = event.currentTarget;
      const visible = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', String(visible));
      $('.rc-poem').dataset.pinyin = visible;
    };
    $('#zoom').onclick = () => {
      const scroll = $('#scroll');
      scroll.dataset.detail = scroll.dataset.detail !== 'true';
      renderPainting();
    };
    const painting = $('#painting');
    function paintingFailed() {
      painting.dataset.failed = 'true';
      painting.hidden = true;
      $('#zoom').hidden = true;
      renderPainting();
    }
    painting.addEventListener('error', paintingFailed, { once: true });
    if (painting.complete && !painting.naturalWidth) paintingFailed();
    const quiz = $('#quiz');
    Lab.quiz(quiz, questions, { count: questions.length });
    const question = $('.qtext', quiz);
    const feedback = $('.feedback', quiz);
    const next = $('.qnext', quiz);
    question.tabIndex = -1;
    feedback.setAttribute('role', 'status');
    feedback.setAttribute('aria-atomic', 'true');
    $('.explain', quiz).id = 'explanation';
    next.setAttribute('aria-describedby', 'explanation');

    // Keep the shared quiz's changing counter outside the recorded question.
    function syncQuiz() {
      $('.rc-count', quiz)?.remove();
      const counter = $('small', question);
      if (counter) {
        counter.removeAttribute('data-noread');
        counter.setAttribute('data-read-live', '');
        counter.className = 'rc-count pline';
        question.before(counter);
      }
      question.toggleAttribute('data-read-live', !counter);
      $('span[data-noread]', question)?.removeAttribute('data-noread');
    }
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt')) next.focus({ preventScroll: true });
      if (event.target === next) {
        syncQuiz();
        question.focus();
      }
    });
    // The shared footer prints the catalog's Chinese-only textbook reference.
    const footer = $('.lab-footer > p');
    if (footer) {
      footer.dataset.en = 'Textbook unit · Grade 8, Volume 1, Unit 6 · Du Mu’s Red Cliffs';
      footer.dataset.zh = '对应教材 · 统编语文八年级上册第六单元 · 杜牧《赤壁》';
      footer.textContent = Lab.lang === 'zh' ? footer.dataset.zh : footer.dataset.en;
    }
    Lab.onLang(() => {
      cancelDrag();
      syncQuiz();
      if (playing && play.voice) halt(true);
      renderCue();
      renderPainting();
      render();
    });

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const visible = entry.isIntersecting && entry.intersectionRatio >= 0.38;
        if (entry.target === $('.rc-stage')) inView = visible;
        else endingInView = visible;
      }
      if (inView && introAvailable && !reduced.matches && !document.hidden) start();
      else if (playing && !(play.from === 3 ? endingInView : inView)) halt(true);
      else render();
    }, { threshold: 0.38 });
    observer.observe($('.rc-stage'));
    observer.observe(clauseBoard);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelDrag();
      if (document.hidden && playing) halt(true);
      else if (!document.hidden && inView && introAvailable && !reduced.matches) start();
      else render();
    });
    reduced.addEventListener('change', () => {
      if (reduced.matches && playing && !play.voice) halt(true);
    });

    const both = pairs => pairs.flatMap(text => [[text.en, 'en'], [text.zh, 'zh']]);
    const fixedText = $$('.red-cliffs :is(button, label)[data-zh], .red-cliffs details p[data-zh]').map(el => B(el.dataset.en ?? el.textContent, el.dataset.zh));
    if (footer) fixedText.push(B(footer.dataset.en, footer.dataset.zh));
    const { alt, ...visibleLabels } = T;
    const quizLabels = [
      B('Correct!', '答对了！'), B('Next question', '下一题'), B('Play again', '再来一轮'),
      ...questions.map(({ options, answer }) => B('Not quite. Answer: ' + options[answer].en,
        '不对，正确答案：' + options[answer].zh))
    ];
    Lab.readAll(() => [
      ...poem.map(line => [line, 'zh', { style: 'verse', work: '赤壁' }]),
      ...withCue.map(line => [line, 'en']),
      ...both(beats.flatMap(beat => beat.meaning ? [beat.meaning, beat.note] : [beat.note])),
      ...both([beats[2].phase, ...Object.values(visibleLabels), ...fixedText, ...quizLabels])
    ]);
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(both(questions.flatMap(q => [q.q, ...q.options, q.explain])));
    }
  });
})();
