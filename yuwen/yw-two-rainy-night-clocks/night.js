(() => {
  const $ = id => document.getElementById(id);
  const all = selector => [...document.querySelectorAll(selector)];
  const b = (en, zh) => ({ en, zh });
  const L = Lab.L;
  function set(id, words) {
    const node = $(id);
    const value = L(words);
    if (node.dataset.written !== value) {
      node.textContent = value;
      node.dataset.written = value;
    }
  }
  const candleStates = [
    {
      label: b('Rain now', '眼前的雨'),
      line: b('You ask when I’ll return. I have no date yet. Night rain in Bashan swells the autumn pool.', '君问归期未有期，巴山夜雨涨秋池。'),
      note: b('His return remains uncertain. This rain is falling now.', '归期还未定。眼前正在下雨。'),
      track: b('First mention: the speaker talks about the rain falling tonight.', '第一处：诗人说的是今晚正在下的雨。'),
    },
    {
      label: b('Imagined reunion', '想象中的相聚'),
      line: b('When will we trim the candlewick together by the west window,', '何当共剪西窗烛，'),
      note: b('何当 asks when they can meet again and trim the candlewick together by the west window.', '“何当”是问什么时候才能相聚，在西窗下一起剪烛芯。'),
      track: b('The speaker imagines a future reunion. The pool rises in tonight’s rain.', '相聚是诗人对将来的想象。池水是在今晚的雨中涨起来的。'),
    },
    {
      label: b('Tonight recalled', '回望今夜'),
      line: b('and talk about this rainy night in Bashan?', '却话巴山夜雨时。'),
      note: b('The beam leads back to the pool. With 却话, the speaker imagines talking about tonight’s rain when they meet again.', '烛光照回池水。“却话”是说两人将来相聚时会谈起今晚这场雨。'),
      track: b('Second mention: he imagines speaking later about the same rain. Both mentions point to tonight.', '第二处：想象将来说起同一场雨。两处说的都是今晚的雨。'),
    },
  ];
  const guestStates = [
    {
      line: b('In the plum-rain season, rain falls on every home. By grassy ponds, frogs call everywhere.', '黄梅时节家家雨，青草池塘处处蛙。'),
      note: b('The poem opens on rain and frogs. The model doorway is still empty.', '诗从雨声和蛙鸣写起。模型中的门口还空着。'),
      caption: b('“I’m waiting for someone.”', '“我在等一个人。”'),
      compare: b('This caption follows the empty doorway before midnight. Move time forward to reach the poem’s ending.', '这句配的是夜半前的空门。把时钟向前拨，看看原诗的结尾。'),
    },
    {
      line: b('We agreed to meet. Midnight has just come in the model.', '已经约好见面。模型刚到夜半。'),
      note: b('The door is still empty. Move one notch farther for 过, “past.”', '门口还空着。再向前拨一格，才是“过”夜半。'),
      caption: b('“Midnight. Still no guest.”', '“夜半了，客人还没来。”'),
      compare: b('The model has reached midnight. In the poem, 过 tells us that the wait continues past midnight.', '模型刚到夜半。原诗说等到了夜半以后。'),
    },
    {
      line: b('It’s past midnight, and my guest still hasn’t come. I idly tap a game piece. A speck of wick ash falls.', '有约不来过夜半，闲敲棋子落灯花。'),
      note: b('The guest is still absent at this point. Notice the small action at the end.', '写到这里，客人仍未到。留意末句里那一下轻敲。'),
      caption: b('“Past midnight. Still no guest.”', '“过了夜半，客人还没来。”'),
      compare: b('The little tap ends the poem. The door stays quiet. What happens later is open.', '诗停在这一声轻敲上。门外没有动静，后来怎样仍是空白。'),
    },
  ];
  const addedEnding = {
    caption: b('“My guest will arrive at one.”', '“客人会在凌晨一点到。”'),
    before: b('This added caption promises an arrival. The figure appears when the model reaches one.', '这句添写给出了到达时间。模型到凌晨一点时，门口才出现人影。'),
    after: b('The figure is the translator’s invention. The poem ends with a tap and falling wick ash.', '门口的人影来自译者的添写。原诗收在棋子轻敲、灯花落下。'),
    line: b('A figure arrives in the added ending.', '添写的结局里，有人到了。'),
    note: b('The invented caption brings the guest through the door. Switch back to follow the poem.', '添写的译句让客人进了门。切回原诗，看看诗停在哪里。'),
  };
  const motionWords = {
    paused: b('Resume motion', '继续播放'),
    running: b('Pause motion', '暂停画面'),
    stills: b('Play stills', '播放静帧'),
    pauseStills: b('Pause stills', '暂停静帧'),
    resumeStills: b('Resume stills', '继续静帧'),
  };
  const mentionLabels = [b('Bashan rain, first mention', '巴山夜雨，第一处'), b('Bashan rain, second mention', '巴山夜雨，第二处')];
  const doorway = [b('The doorway stays empty in this scene.', '此刻，门口仍空着。'), b('The added caption brings a figure to the door.', '添写的译句让门口出现了人影。')];
  const tapFeedback = b('The piece touches down. Watch the wick ash fall.', '棋子落下，灯花随即落下。');
  const clockSpeechFailure = b('This device could not read the time. The model time is shown above.', '本机暂时无法朗读。模型时刻显示在上方。');
  const imageAlt = b('A landscape in ink and light color on silk, with a small boat below a rain-swept shore.', '绢本设色的江岸风雨图，下方有一叶小舟。');
  const zoomWords = [b('Look closer at the boat', '放大看小舟'), b('Show the full scroll', '看整幅画')];
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const replaySteps = [
    { at: 1.2, candle: 1, clock: 1 },
    { at: 3.7, candle: 2, clock: 3 },
    { at: 6.2, clock: 4 },
    { at: 8.1, clock: 5, tap: true },
  ];
  const introSteps = replaySteps.slice(0, 2).map(({ at, candle }) => ({ at, candle }));
  const sequence = steps => ({ steps, elapsed: 0, index: 0 });
  const state = { candle: 0, clock: 0, added: false, paused: false, sequence: media.matches ? null : sequence(introSteps), time: 0, tap: -10 };
  const clockStage = () => state.clock < 4 ? 0 : state.clock === 4 ? 1 : 2;
  const arrived = () => state.added && state.clock === 8;
  function timeReadout() {
    const minutes = (23 * 60 + state.clock * 15) % (24 * 60);
    return [Math.floor(minutes / 60), minutes % 60].map(n => String(n).padStart(2, '0')).join(':');
  }
  function renderCandle() {
    const scene = candleStates[state.candle];
    set('candle-value', scene.label);
    set('candle-line', scene.line);
    set('candle-note', scene.note);
    set('track-note', scene.track);
    $('candle').value = state.candle;
    $('candle').setAttribute('aria-valuetext', L(scene.label));
    $('candle').style.setProperty('--position', (state.candle * 50) + '%');
    all('[data-candle]').forEach(button => button.setAttribute('aria-pressed', Number(button.dataset.candle) === state.candle));
    all('[data-mention]').forEach(button => {
      const first = button.dataset.mention === '1';
      if (button.closest('#say-now, #say-later')) button.setAttribute('aria-label', L(mentionLabels[first ? 0 : 1]));
      button.setAttribute('aria-pressed', state.candle === (first ? 0 : 2));
    });
    $('say-now').classList.toggle('is-active', state.candle === 0);
    $('say-later').classList.toggle('is-active', state.candle === 2);
    $('rain-now').classList.toggle('is-active', state.candle !== 1);
    $('talk-later').classList.toggle('is-active', state.candle === 1);
  }
  function renderGuest() {
    const scene = guestStates[clockStage()];
    const time = timeReadout();
    $('clock-value').textContent = time;
    $('door-clock').textContent = time;
    $('clock').value = state.clock;
    $('clock').style.setProperty('--position', (state.clock * 12.5) + '%');
    $('clock').setAttribute('aria-valuetext', time);
    $('wait-track').style.setProperty('--position', (state.clock * 12.5) + '%');
    set('guest-line', arrived() ? addedEnding.line : scene.line);
    set('guest-note', arrived() ? addedEnding.note : scene.note);
    set('door-caption', state.added ? addedEnding.caption : scene.caption);
    set('door-note', state.added ? (arrived() ? addedEnding.after : addedEnding.before) : scene.compare);
    set('door-scene', doorway[Number(arrived())]);
    $('door-preview').classList.toggle('arrived', arrived());
    $('one-jump').hidden = !state.added;
    all('.stops [data-clock]').forEach(button => {
      const stage = [0, 4, 5].indexOf(Number(button.dataset.clock));
      button.setAttribute('aria-pressed', stage === clockStage());
    });
    all('[data-ending]').forEach(button => button.setAttribute('aria-pressed', (button.dataset.ending === 'added') === state.added));
  }
  function renderMotion() {
    let key = state.paused ? 'paused' : 'running';
    if (media.matches) key = !state.sequence ? 'stills' : state.paused ? 'resumeStills' : 'pauseStills';
    set('motion', motionWords[key]);
    set('motion-below', motionWords[key]);
  }

  let frame = 0;
  let previous = null;
  let reunionLight = 0;
  let recallLight = 0;
  let drag = null;
  const visible = new Set();
  function paint(force = false) {
    const tapAge = state.time - state.tap;
    if (force || visible.has('candle-art')) window.RainNightArt?.drawCandle(state.time, reunionLight, recallLight);
    if (force || visible.has('guest-art')) window.RainNightArt?.drawGuest(state.time, state.clock, arrived(), tapAge);
  }
  function syncFrame() {
    const playingSequence = state.sequence && (state.sequence.steps === introSteps ? visible.has('candle-art') : visible.size);
    const running = !document.hidden && !state.paused && (playingSequence || (!media.matches && visible.size));
    if (running && !frame) frame = requestAnimationFrame(tick);
    if (!running) {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = null;
    }
  }
  function tick(now) {
    frame = 0;
    const elapsed = previous === null ? 0 : Math.min((now - previous) / 1000, .05);
    previous = now;
    if (!media.matches) state.time += elapsed;
    let stepped = false;
    const play = state.sequence;
    if (play && !drag && (play.steps !== introSteps || visible.has('candle-art')) && !Lab.speaking()) {
      play.elapsed += elapsed;
      const next = play.steps[play.index];
      if (next && play.elapsed >= next.at) {
        play.index++;
        stepped = true;
        state.candle = next.candle ?? state.candle;
        state.clock = next.clock ?? state.clock;
        if (next.tap) state.tap = state.time - (media.matches ? .57 : 0);
        renderCandle();
        renderGuest();
        if (play.index === play.steps.length) {
          state.sequence = null;
          renderMotion();
        }
      }
    }
    if (media.matches) {
      if (stepped) updatePicture();
    } else {
      const blend = 1 - Math.exp(-elapsed * 12);
      reunionLight += ((state.candle > 0 ? 1 : 0) - reunionLight) * blend;
      recallLight += ((state.candle === 2 ? 1 : 0) - recallLight) * blend;
      paint();
    }
    syncFrame();
  }
  function updatePicture(force = false) {
    if (force || media.matches || state.paused || !visible.has('candle-art')) {
      reunionLight = state.candle > 0 ? 1 : 0;
      recallLight = state.candle === 2 ? 1 : 0;
    }
    paint(true);
    syncFrame();
  }
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) visible.add(entry.target.id);
      else visible.delete(entry.target.id);
    });
    updatePicture();
  });
  ['candle-art', 'guest-art'].forEach(id => observer.observe($(id)));
  document.addEventListener('visibilitychange', syncFrame);
  media.addEventListener('change', () => {
    if (media.matches && state.sequence?.steps === introSteps) state.sequence = null;
    renderMotion();
    updatePicture(true);
  });

  function choose(key, value, preview = false, restore = false) {
    if (!preview) state.sequence = null;
    state[key] = value;
    if (key === 'candle') renderCandle();
    else renderGuest();
    renderMotion();
    updatePicture(restore);
  }
  function connectRange(id) {
    const range = $(id);
    range.addEventListener('pointerdown', event => {
      if (event.isPrimary && event.button === 0 && !drag) drag = { id, pointer: event.pointerId, before: state[id] };
    });
    range.addEventListener('input', () => choose(id, Number(range.value), drag?.id === id));
  }
  function finishDrag(event, commit) {
    if (!drag || (event.pointerId != null && event.pointerId !== drag.pointer)) return;
    const { id, before } = drag;
    drag = null;
    if (commit && state[id] === before) return;
    choose(id, commit ? state[id] : before, !commit, !commit);
  }
  window.addEventListener('pointerup', event => finishDrag(event, true));
  window.addEventListener('pointercancel', event => finishDrag(event, false));
  window.addEventListener('lostpointercapture', event => finishDrag(event, false));
  window.addEventListener('blur', event => finishDrag(event, false));
  connectRange('candle');
  connectRange('clock');
  all('[data-candle]').forEach(button => button.addEventListener('click', () => choose('candle', Number(button.dataset.candle))));
  all('[data-clock]').forEach(button => button.addEventListener('click', () => choose('clock', Number(button.dataset.clock))));
  all('[data-mention]').forEach(button => button.addEventListener('click', () => choose('candle', button.dataset.mention === '1' ? 0 : 2)));
  all('[data-ending]').forEach(button => button.addEventListener('click', () => {
    choose('added', button.dataset.ending === 'added');
  }));
  $('read-clock').addEventListener('click', () => {
    const note = $('clock-speech-note');
    const fail = () => { set('clock-speech-note', clockSpeechFailure); note.hidden = false; };
    note.hidden = true;
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      fail();
      return;
    }
    const [hour, minute] = timeReadout().split(':');
    const chinese = Lab.lang === 'zh';
    const text = chinese
      ? Number(hour) + '点' + (Number(minute) ? Number(minute) + '分' : '整')
      : ((Number(hour) % 12) || 12) + ':' + minute + (Number(hour) < 12 ? ' a.m.' : ' p.m.');
    Lab.stopSpeech();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = chinese ? 'zh-CN' : 'en-US';
    utterance.rate = Lab.speakRate();
    utterance.onerror = event => { if (!['canceled', 'interrupted'].includes(event.error)) fail(); };
    window.speechSynthesis.speak(utterance);
  });
  $('tap').addEventListener('click', () => {
    state.tap = state.time - (media.matches || state.paused ? .57 : 0);
    $('tap-note').hidden = false;
    set('tap-note', tapFeedback);
    updatePicture();
  });

  function reset(withReplay) {
    Object.assign(state, {
      candle: 0, clock: 0, added: false, paused: false, time: 0, tap: -10,
      sequence: withReplay ? sequence(replaySteps) : null,
    });
    drag = null;
    $('tap-note').hidden = true;
    $('clock-speech-note').hidden = true;
    previous = null;
    renderCandle();
    renderGuest();
    renderMotion();
    updatePicture(true);
  }
  function returnToOpening(withReplay) {
    reset(withReplay);
    $('motion').focus({ preventScroll: true });
    $('nights').scrollIntoView({ block: 'start', behavior: 'instant' });
  }
  $('replay').addEventListener('click', () => returnToOpening(true));
  $('start-over').addEventListener('click', () => returnToOpening(false));
  function toggleMotion() {
    if (media.matches && !state.sequence) {
      returnToOpening(true);
      return;
    }
    state.paused = !state.paused;
    renderMotion();
    syncFrame();
  }
  $('motion').addEventListener('click', toggleMotion);
  $('motion-below').addEventListener('click', toggleMotion);

  $('scroll-zoom').addEventListener('click', () => {
    const zoomed = $('scroll-frame').classList.toggle('zoomed');
    $('scroll-zoom').setAttribute('aria-pressed', zoomed);
    set('scroll-zoom', zoomWords[Number(zoomed)]);
  });
  function missingImage() {
    $('scroll-image').hidden = true;
    $('image-fallback').hidden = false;
    $('scroll-zoom').hidden = true;
  }
  $('scroll-image').addEventListener('error', missingImage);
  if ($('scroll-image').complete && !$('scroll-image').naturalWidth) missingImage();

  Lab.onLang(() => {
    renderCandle();
    renderGuest();
    renderMotion();
    set('tap-note', tapFeedback);
    set('clock-speech-note', clockSpeechFailure);
    $('scroll-image').alt = L(imageAlt);
    set('scroll-zoom', zoomWords[Number($('scroll-frame').classList.contains('zoomed'))]);
    const footerUnit = document.querySelector('.lab-footer > p');
    if (footerUnit) {
      footerUnit.textContent = L(b('Unified Chinese textbook · Grade 7, volumes 1 and 2 · Poems for Recitation',
        '统编语文七年级上、下册 · 课外古诗词诵读'));
    }
  });
  Lab.readAll(() => [
    ...candleStates.flatMap(scene => Object.values(scene)),
    ...guestStates.flatMap(scene => Object.values(scene)),
    ...Object.values(addedEnding), ...Object.values(motionWords), ...zoomWords,
    ...doorway, tapFeedback, clockSpeechFailure,
  ].flatMap(words => [[words.en, 'en'], [words.zh, 'zh']]));
  paint(true);
})();
