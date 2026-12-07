(() => {
  'use strict';
  const C = window.ChineseEnsemble;
  const {instruments, hui, message: M, pair, sound: S} = C;
  const $ = id => document.getElementById(id);
  const svgNS = 'http://www.w3.org/2000/svg';
  const commons = 'https://commons.wikimedia.org/wiki/File:';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const stage = $('ce-stage');
  const stageStatus = $('ce-stage-status');
  const mute = $('ce-mute');
  let muted = false;
  let instrument = instruments[0];
  let pressure = 0, finger = 0, membrane = true, cover = [true, true, true, true, true, true];
  let drawing, stageVoices = [], bowDrag, stageTimer, demoTimer, activeTrial, bowAnimations = [];
  let qinVoice, qinCompareTimer;
  const playedStage = new Set();
  const stopStage = () => {
    stageVoices.forEach(voice => voice.stop());
    stageVoices = [];
    cancelTrial();
    bowAnimations.forEach(animation => animation.cancel());
    bowAnimations = [];
    endGesture();
  };
  function stopQin() {
    qinVoice?.stop();
    clearTimeout(qinCompareTimer);
  }
  function audioFor(status) {
    if (muted) return false;
    return S.unlock(() => {
      if (!muted) set(status, M.unavailable);
    });
  }

  function set(el, value) {
    el.dataset.en = value?.en ?? '';
    el.dataset.zh = value?.zh ?? '';
    el.textContent = Lab.L(value);
  }
  const write = (id, value) => set($(id), value);
  function node(tag, cls, value) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (value) set(el, value);
    return el;
  }
  function button(value, action, kind = '') {
    const el = node('button', 'ce-button ' + kind, value);
    el.type = 'button';
    el.addEventListener('click', action);
    return el;
  }
  const pressed = (el, on) => el.setAttribute('aria-pressed', String(on));
  const timedStage = (kind, f, duration, opts) => {
    stageVoices = stageVoices.filter(item => item.end > S.now());
    if (muted) return;
    if (stageVoices.length >= 18) stageVoices.shift().stop();
    const voice = S.note(kind, f, duration, opts);
    if (voice) stageVoices.push(voice);
  };
  const stagePlayed = {
    guzheng: pair('The plucked string rings.', '拨过的弦响了。'),
    pipa: pair('One pluck, one bright note.', '拨一下，响起一个清亮的音。'),
    erhu: pair('The bow keeps the note going.', '弓在动，声音就能持续。'),
    dizi: pair('The bamboo tube carries the note.', '竹管里的空气振动，笛声就响了。'),
    percussion: pair('Watch the ripple spread after the strike.', '看看敲击后扩散的波纹。')
  };
  const swept = pair('Five strings rang in order. Listen as the notes overlap.', '五根弦依次响起。听听叠在一起的声音。');
  const tapped = {
    drum: pair('Short thump. Watch the drumhead.', '一声短响。看看鼓皮。'),
    gong: pair('The metal keeps ringing. Watch the ripple.', '锣声还在响。看看锣面上的波纹。'),
    roll: pair('Quick taps make a drum roll.', '快速连敲，打出一串鼓点。')
  };
  const stageProgress = instruments.map((_, i) => i === instruments.length - 1
    ? pair('★ All five instruments played!', '★ 五站通关！')
    : pair((i + 1) + ' of 5 stations played', '已体验 ' + (i + 1) + ' / 5 站'));
  function startStage(feedback = stagePlayed[instrument.id]) {
    if (activeTrial) stopStage();
    stopMixer();
    stopClip();
    stopQin();
    const ready = audioFor(stageStatus);
    if (!playedStage.has(instrument.id)) {
      playedStage.add(instrument.id);
      write('ce-stage-progress', stageProgress[playedStage.size - 1]);
      $('ce-stage-progress').hidden = false;
    }
    $('ce-technique').hidden = false;
    $('ce-mechanism').hidden = false;
    write('ce-stage-status', !ready && !muted ? M.unavailable : feedback);
  }
  function pulse(index = null, hit = '', duration = 520) {
    clearTimeout(stageTimer);
    drawing.classList.remove('sounding', 'drum', 'gong', 'tremolo');
    drawing.querySelectorAll('.hit').forEach(el => el.classList.remove('hit'));
    const strings = drawing.querySelectorAll('.ce-string');
    if (index !== null) strings[index]?.classList.add('hit');
    else strings.forEach(el => el.classList.add('hit'));
    drawing.classList.add('sounding');
    if (hit) drawing.classList.add(hit);
    stageTimer = setTimeout(() => {
      drawing.classList.remove('sounding', 'drum', 'gong', 'tremolo');
      drawing.querySelectorAll('.hit').forEach(el => el.classList.remove('hit'));
    }, duration);
  }
  function demonstrate() {
    clearTimeout(demoTimer);
    drawing.classList.add('demonstrate');
    demoTimer = setTimeout(() => drawing.classList.remove('demonstrate'), 850);
  }
  function pluckZheng(note) {
    timedStage('guzheng', S.hz(60 + S.scale[note]), 1.8, {cents: pressure * 2});
    pulse(note);
  }
  function strum() {
    startStage(swept);
    for (let i = 0; i < 5; i++) {
      timedStage('guzheng', S.hz(60 + S.scale[i]), 1.7, {when: S.now() + .045 * i, cents: pressure * 2, volume: .63});
    }
    pulse();
  }
  function pluckPipa(repeats = 1) {
    startStage();
    soundPipa(repeats);
  }
  function soundPipa(repeats) {
    const when = S.now();
    for (let i = 0; i < repeats; i++) timedStage('pipa', S.hz(64), .43, {when: when + .09 * i, volume: repeats > 1 ? .64 : .94});
    pulse(null, repeats > 1 ? 'tremolo' : '', (repeats - 1) * 90 + 430);
  }
  function updateFinger() {
    if (instrument.id !== 'erhu') return;
    $('ce-erhu-finger').setAttribute('cy', 113 + finger * .72);
    const field = $('ce-finger');
    if (field) {
      field.value = finger;
      $('ce-finger-out').textContent = finger + '%';
    }
  }
  function bendStrings(value) {
    drawing.querySelectorAll('.ce-string').forEach((string, i) => {
      const y = 107 + i * 23;
      const bridge = 367 + i * 22;
      string.setAttribute('d', 'M113 ' + (y + 4) + 'Q225 ' + (y + value * .24) +
        ' ' + bridge + ' ' + (y - 2) + 'Q510 ' + (y - 3) + ' 687 ' + y);
    });
  }
  function bowOnce(glide = false) {
    startStage();
    soundBow(glide ? (finger > 70 ? finger - 59 : Math.min(100, finger + 59)) : finger);
  }
  function soundBow(to) {
    const from = finger;
    timedStage('erhu', S.hz(57), 1.05, {cents: from * 7, glide: (to - from) * 7});
    pulse(null, '', 780);
    const bow = $('ce-bow-drawing');
    bowAnimations.forEach(animation => animation.cancel());
    bowAnimations = [];
    bow.removeAttribute('transform');
    finger = to;
    updateFinger();
    if (!reduce.matches) {
      bowAnimations.push(bow.animate([{translate: '-34px'}, {translate: '34px'}], {duration: 780, easing: 'ease-out'}));
      if (from !== to) bowAnimations.push($('ce-erhu-finger').animate([
        {translate: '0 ' + (from - to) * .72 + 'px'}, {translate: '0 0'}
      ], {duration: 672, easing: 'linear'}));
    }
  }
  function fluteNote(withBuzz, when = S.now()) {
    const open = cover.indexOf(false);
    const pitch = open < 0 ? 0 : [12, 11, 9, 7, 5, 4][open];
    timedStage(withBuzz ? 'dizi' : 'plain', S.hz(65 + pitch), .72, {volume: .75, when});
  }
  function blow(feedback = stagePlayed.dizi) {
    startStage(feedback);
    fluteNote(membrane);
    pulse();
  }
  function updateHoles() {
    const firstOpen = cover.indexOf(false);
    $('ce-air-column').setAttribute('x2', firstOpen < 0 ? 701 : 316 + firstOpen * 54);
    cover.forEach((covered, i) => {
      $('ce-hole-' + i)?.classList.toggle('ce-covered', covered);
      const control = $('ce-hole-key-' + i);
      if (control) pressed(control, covered);
    });
    if ($('ce-buzz')) pressed($('ce-buzz'), membrane);
    drawing.classList.toggle('ce-no-buzz', !membrane);
  }
  const holeStatus = C.holes.map(label => [
    pair(label.en + ' is open.', label.zh + '已放开。'),
    pair(label.en + ' is covered.', label.zh + '已盖住。')
  ]);
  const airStates = [
    pair('An open hole closer to the mouth gives a higher note.', '开孔越靠近吹孔，音越高。'),
    pair('The vibrating air column gains length. The note drops.', '振动的空气柱变长了，音就降低了。'),
    pair('The first open hole stays put, so the pitch stays the same.', '离吹孔最近的开孔没变，所以音高没变。')
  ];
  function toggleHole(i) {
    const before = cover.indexOf(false);
    cover[i] = !cover[i];
    const after = cover.indexOf(false);
    updateHoles();
    const newRank = after < 0 ? cover.length : after;
    const oldRank = before < 0 ? cover.length : before;
    blow(holeFeedback[i][+cover[i]][newRank < oldRank ? 0 : newRank > oldRank ? 1 : 2]);
  }
  const holeFeedback = holeStatus.map(options => options.map(status =>
    airStates.map(state => pair(status.en + ' ' + state.en, status.zh + state.zh))
  ));
  const membraneStatus = [
    pair('Membrane buzz off. Compare the sound.', '笛膜嗡鸣已关。听听音色的变化。'),
    pair('Membrane buzz on. Listen for the bright edge.', '笛膜嗡鸣已开。听听音色变亮了吗？')
  ];
  function strike(which, hits = 1) {
    startStage(hits > 1 ? tapped.roll : tapped[which]);
    soundStrike(which, hits);
  }
  function soundStrike(which, hits = 1) {
    const when = S.now();
    for (let i = 0; i < hits; i++) timedStage(which, which === 'gong' ? 121 : 147, which === 'gong' ? 2.5 : .37, {
      when: when + .086 * i, volume: hits === 1 ? .9 : .57
    });
    pulse(null, which, which === 'gong' ? 2100 : hits > 1 ? 950 : 440);
  }
  function field(id, label, value, change) {
    const wrapper = node('label', 'ce-field');
    wrapper.htmlFor = id;
    const output = node('output');
    output.htmlFor = id;
    output.id = id + '-out';
    output.textContent = value + '%';
    const input = node('input');
    Object.assign(input, {id, type: 'range', min: '0', max: '100', value: String(value)});
    input.addEventListener('input', () => {
      output.textContent = input.value + '%';
      change(+input.value);
    });
    wrapper.append(node('span', '', label), output, input);
    return wrapper;
  }
  const testLabel = pair('Test it', '试试看');
  const chosen = pair('Guess set. Test it to see and hear the change.', '猜想选好了。试试看，听听和看看有什么变化。');
  const testing = pair('Watch and listen for the change.', '留意画面和声音的变化。');
  const match = pair('Your guess matched.', '猜对了！');
  const look = pair('Here’s what happened.', '来看看刚才发生了什么。');
  const trialResults = Object.fromEntries(Object.entries(C.trials).map(([id, [, , , fact]]) => [
    id, [look, match].map(prefix => pair(prefix.en + ' ' + fact.en, prefix.zh + fact.zh))
  ]));
  const interrupted = pair('Ready when you are. Test your guess again.', '准备好了就再试一次，验证你的猜想。');
  function cancelTrial() {
    if (!activeTrial) return;
    activeTrial.timers.forEach(clearTimeout);
    set(activeTrial.result, interrupted);
    activeTrial = null;
  }
  const comparisons = {
    guzheng: [() => {
      pressure = 0;
      bendStrings(0);
      $('ce-pressure').value = 0;
      $('ce-pressure-out').value = '0%';
      pluckZheng(2);
    }, 320, () => {
      pressure = 100;
      stageVoices.forEach(voice => voice.bend(200));
      bendStrings(pressure);
      $('ce-pressure').value = pressure;
      $('ce-pressure-out').value = pressure + '%';
      pulse(2);
    }, 900],
    pipa: [() => soundPipa(1), 620, () => soundPipa(9), 1500],
    erhu: [() => {
      finger = 0;
      soundBow(finger);
    }, 1120, () => soundBow(59), 1830],
    dizi: [() => playBuzz(true), 800, () => playBuzz(false), 1500],
    percussion: [() => soundStrike('drum'), 620, () => soundStrike('gong'), 1640]
  };
  function playBuzz(on) {
    membrane = on;
    updateHoles();
    fluteNote(on);
    pulse();
  }
  function playTrial(result, options, matched) {
    stopStage();
    startStage();
    const id = instrument.id;
    const [first, gap, second, end] = comparisons[id];
    set(result, testing);
    first();
    activeTrial = {result, timers: [
      setTimeout(second, gap),
      setTimeout(() => {
        activeTrial = null;
        options.hidden = false;
        set(result, trialResults[id][+matched]);
      }, end)
    ]};
  }
  function instrumentControls() {
    const main = $('ce-play-controls');
    const advanced = $('ce-technique-controls');
    main.replaceChildren();
    advanced.replaceChildren();
    const [prompt, ...choices] = C.trials[instrument.id];
    const guessLine = node('div', 'ce-actions');
    const options = node('div', 'ce-stage-options');
    options.id = 'ce-stage-options';
    options.hidden = true;
    let guess = -1;
    const test = button(testLabel, () => {
      playTrial(result, options, guess === 0);
    }, 'ce-primary');
    test.hidden = true;
    const keys = choices.slice(0, 2).map((choice, i) => {
      const key = button(choice, () => {
        if (activeTrial) stopStage();
        guess = i;
        keys.forEach((option, index) => pressed(option, i === index));
        test.hidden = false;
        set(result, chosen);
      });
      pressed(key, false);
      return key;
    });
    const result = node('p', 'ce-status ce-stage-status');
    result.setAttribute('role', 'status');
    guessLine.append(...keys, test);
    advanced.append(node('p', '', prompt), guessLine, result, options);
    switch (instrument.id) {
      case 'guzheng':
        main.append(button(M.pluck, () => { startStage(); pluckZheng(2); }, 'ce-primary'), button(M.strum, strum));
        const notes = node('div', 'ce-actions');
        notes.append(...C.notes.map((label, index) => button(label, () => { startStage(); pluckZheng(index); }, 'ce-note-key')));
        options.append(field('ce-pressure', M.bend, pressure, value => {
          cancelTrial();
          pressure = value;
          stageVoices.forEach(voice => voice.bend(pressure * 2));
          bendStrings(value);
          pulse();
        }), node('p', '', M.bendWhy), notes);
        break;
      case 'pipa':
        main.append(button(M.pluck, () => pluckPipa(), 'ce-primary'));
        options.append(button(M.tremolo, () => pluckPipa(12)));
        break;
      case 'erhu':
        main.append(button(M.bow, () => bowOnce(), 'ce-primary'));
        options.append(field('ce-finger', M.slide, finger, value => {
          stopStage();
          finger = value;
          updateFinger();
          pulse();
        }), button(M.slidePlay, () => bowOnce(true)));
        break;
      case 'dizi': {
        main.append(button(M.blow, () => blow(), 'ce-primary'));
        const keys = node('div', 'ce-actions');
        C.holes.forEach((label, i) => {
          const key = button(label, () => toggleHole(i));
          key.id = 'ce-hole-key-' + i;
          keys.append(key);
        });
        const buzz = button(M.membrane, () => {
          membrane = !membrane;
          updateHoles();
          blow(membraneStatus[+membrane]);
        });
        buzz.id = 'ce-buzz';
        options.append(node('p', '', M.fingerHoles), keys, buzz);
        updateHoles();
        break;
      }
      case 'percussion':
        main.append(button(M.drum, () => strike('drum'), 'ce-primary'), button(M.gong, () => strike('gong')));
        options.append(button(M.roll, () => strike('drum', 9)));
        break;
    }
  }
  const voiceButtons = instruments.map(item => {
    const tab = node('button', 'ce-voice');
    tab.type = 'button';
    tab.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + item.icon + '"/></svg>';
    tab.append(node('span', '', item.name));
    tab.addEventListener('click', () => { if (item !== instrument) selectInstrument(item); });
    $('ce-voices').append(tab);
    return tab;
  });
  function selectInstrument(item) {
    stopStage();
    clearTimeout(stageTimer);
    clearTimeout(demoTimer);
    instrument = item;
    stage.dataset.voice = item.id;
    pressure = finger = 0;
    cover = [true, true, true, true, true, true];
    membrane = true;
    voiceButtons.forEach((tab, i) => pressed(tab, instruments[i] === item));
    write('ce-stage-hint', item.hint);
    write('ce-caption', item.caption);
    write('ce-technique-title', item.technique);
    write('ce-mechanism-text', item.why);
    write('ce-stage-status', null);
    $('ce-technique').open = false;
    $('ce-mechanism').open = false;
    $('ce-technique').hidden = true;
    $('ce-mechanism').hidden = true;
    $('ce-scene').innerHTML = C.figure(item.id);
    drawing = $('ce-scene').firstElementChild;
    instrumentControls();
  }
  $('ce-stage-reset').addEventListener('click', () => {
    selectInstrument(instrument);
    write('ce-stage-status', stageReset);
  });
  $('ce-show-vibration').addEventListener('click', () => {
    demonstrate();
    write('ce-stage-status', instrument.why);
  });
  $('ce-mechanism').addEventListener('toggle', () => {
    if ($('ce-mechanism').open) demonstrate();
  });

  const stageReset = pair('Instrument reset.', '乐器已还原。');
  const scene = $('ce-scene');
  function point(e) {
    const p = drawing.createSVGPoint();
    p.x = e.clientX;
    p.y = e.clientY;
    return p.matrixTransform(drawing.getScreenCTM().inverse());
  }
  function stringAt(y) {
    return Math.max(0, Math.min(4, Math.round((y - 107) / 23)));
  }
  function endGesture() {
    if (!bowDrag) return;
    clearTimeout(bowDrag.timer);
    bowDrag.voice?.stop();
    bowDrag = null;
  }
  scene.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0 || !drawing.contains(e.target)) return;
    const {x, y} = point(e);
    if (instrument.id === 'pipa') { pluckPipa(); return; }
    if (instrument.id === 'percussion') { strike(x < 400 ? 'drum' : 'gong'); return; }
    if (instrument.id === 'dizi') {
      const hole = Math.round((x - 316) / 54);
      if ($('ce-technique').open && !$('ce-stage-options').hidden && hole >= 0 && hole < 6 && Math.abs(y - 175) < 29) toggleHole(hole);
      else blow();
      return;
    }
    if (activeTrial) stopStage();
    scene.setPointerCapture(e.pointerId);
    startStage();
    endGesture();
    bowDrag = {pointer: e.pointerId, x, note: stringAt(y)};
    if (instrument.id === 'guzheng') pluckZheng(bowDrag.note);
    else {
      bowDrag.voice = muted ? null : S.bow(finger * 7);
      pulse();
    }
  });
  scene.addEventListener('pointermove', e => {
    if (bowDrag?.pointer !== e.pointerId) return;
    const {x, y} = point(e);
    if (instrument.id === 'guzheng') {
      const next = stringAt(y);
      if (next !== bowDrag.note) {
        const direction = Math.sign(next - bowDrag.note);
        for (let i = bowDrag.note + direction; i !== next; i += direction) pluckZheng(i);
        pluckZheng(next);
        bowDrag.note = next;
      }
      return;
    }
    const distance = Math.abs(x - bowDrag.x);
    bowDrag.x = x;
    if ($('ce-technique').open && !$('ce-stage-options').hidden) {
      finger = Math.round(Math.max(0, Math.min(100, (y - 80) * .85)));
      updateFinger();
    }
    $('ce-bow-drawing').setAttribute('transform', 'translate(' + (x - 400) * .30 + ' 0)');
    bowDrag.voice?.move(finger * 7, Math.min(.8, distance / 13));
    pulse();
    clearTimeout(bowDrag.timer);
    bowDrag.timer = setTimeout(() => bowDrag?.voice?.move(finger * 7, 0), 100);
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(event => scene.addEventListener(event, endGesture));


  const harmonicWait = pair('Guess set. Now touch the middle.', '猜想选好了。现在试试轻触弦的正中。');
  const qinCaption = pair('Watch the string move between its two ends.', '看琴弦在两端之间怎样振动。');
  const harmonicCaption = pair('Rings mark nearly still spots called nodes. Watch the curves between them.', '白圈标出几乎不动的点，叫作波节。看看波节之间曲线怎样变化。');
  const qinReset = pair('Back to the open string.', '回到空弦。');
  const markerMatch = pair('★ Same pitch. Both touches leave three sections free to vibrate.', '★ 一样高。轻触这两处，弦都能分成三段振动。');
  const markerShift = pair('Same pitch! The touch moves, but the same three sections vibrate.', '音高一样！轻触的位置换了，弦还是分成同样的三段振动。');
  let qGuess, qinFrame = 0;
  const middle = $('ce-half');
  const middleRing = $('ce-middle-ring');
  const qinGuess = $('ce-qin-guess');
  const qinFeedback = $('ce-qin-feedback');
  const huiPanel = $('ce-all-hui');
  const huiPlay = $('ce-compare-hui');
  const qButtons = [...document.querySelectorAll('[data-qguess]')];
  const hButtons = [...document.querySelectorAll('[data-huiguess]')];
  const huiX = fraction => 678 - 636 * fraction;
  function circle(x, y, r, color, stroke) {
    const el = document.createElementNS(svgNS, 'circle');
    Object.entries({cx: x, cy: y, r, fill: color, stroke, 'stroke-width': 2}).forEach(([key, value]) => el.setAttribute(key, value));
    return el;
  }
  const goldDots = hui.map(([n,d]) => circle(huiX(n / d), 50, 4.1, '#dab773', '#513924'));
  $('ce-hui-dots').append(...goldDots);
  function qinMode(mode, index = -1, animate = false) {
    cancelAnimationFrame(qinFrame);
    write('ce-qin-caption', mode === 1 ? qinCaption : harmonicCaption);
    goldDots.forEach((dot, i) => {
      dot.setAttribute('fill', i === index ? '#fff6d4' : '#dab773');
      dot.setAttribute('r', i === index ? '7' : '4.1');
    });
    const nodes = Array.from({length: mode - 1}, (_, i) => {
      const x = huiX((i + 1) / mode);
      return circle(x, 74, 4, '#30212b', '#fff6de');
    });
    $('ce-wave-nodes').replaceChildren(...nodes);
    const string = $('ce-wave-line');
    const shape = Array.from({length: 129}, (_, i) => Math.sin(mode * Math.PI * i / 128));
    const plot = amplitude => {
      const path = shape.map((y, i) => (i ? 'L' : 'M') + (42 + 636 * i / 128).toFixed(1) + ' ' + (74 + amplitude * y).toFixed(1)).join('');
      string.setAttribute('d', path);
    };
    if (!animate || reduce.matches) { plot(12); return; }
    const start = performance.now();
    function draw(t) {
      const ms = t - start;
      if (ms < 680) {
        plot(23 * Math.cos(ms * .025) * (1 - ms / 680));
        qinFrame = requestAnimationFrame(draw);
      } else plot(12);
    }
    plot(20);
    qinFrame = requestAnimationFrame(draw);
  }
  const huiKeys = hui.map((_, index) => {
    const key = button({en: String(index + 1), zh: String(index + 1)}, () => pickHui(index));
    key.title = Lab.L(C.huiLabels[index]);
    key.setAttribute('aria-label', key.title);
    pressed(key, false);
    return key;
  });
  $('ce-hui-keys').append(...huiKeys);
  function qinNote(index, feedback = null) {
    stopMixer();
    stopStage();
    stopClip();
    stopQin();
    const part = hui[index]?.[1] ?? 1;
    const ready = audioFor(qinFeedback);
    if (ready) qinVoice = S.note(index < 0 ? 'guqin' : 'harmonic', S.hz(48) * part, 1.45, {volume: .84});
    qinMode(part, index, true);
    huiKeys.forEach((key, i) => pressed(key, i === index));
    write('ce-qin-feedback', ready || muted ? feedback : M.unavailable);
  }
  function pickHui(index) {
    qinNote(index);
    write('ce-hui-result', C.huiFacts[index]);
  }
  $('ce-open-string').addEventListener('click', () => {
    qinNote(-1, M.open);
    qinGuess.hidden = false;
    middleRing.toggleAttribute('hidden', !qGuess);
    write('ce-hui-result', null);
  });
  qButtons.forEach(key => key.addEventListener('click', () => {
    qGuess = key.dataset.qguess;
    qButtons.forEach(el => pressed(el, el === key));
    middle.hidden = false;
    middleRing.removeAttribute('hidden');
    write('ce-qin-feedback', harmonicWait);
  }));
  middle.addEventListener('click', () => {
    middleRing.setAttribute('hidden', '');
    qinNote(6, qGuess === 'higher' ? M.higher : M.retry);
    huiPanel.hidden = false;
  });
  hButtons.forEach(key => key.addEventListener('click', () => {
    hButtons.forEach(el => pressed(el, el === key));
    huiPlay.hidden = false;
    write('ce-hui-compare-result', chosen);
  }));
  huiPlay.addEventListener('click', () => {
    const matched = hButtons.find(key => key.getAttribute('aria-pressed') === 'true')?.dataset.huiguess === 'same';
    pickHui(4);
    write('ce-hui-compare-result', null);
    qinCompareTimer = setTimeout(() => {
      pickHui(8);
      write('ce-hui-compare-result', matched ? markerMatch : markerShift);
    }, 820);
  });
  $('ce-qin-reset').addEventListener('click', () => {
    stopQin();
    qGuess = null;
    qButtons.forEach(el => pressed(el, false));
    huiKeys.forEach(el => pressed(el, false));
    qinGuess.hidden = true;
    middle.hidden = true;
    middleRing.setAttribute('hidden', '');
    hButtons.forEach(el => pressed(el, false));
    huiPlay.hidden = true;
    qinMode(1);
    write('ce-qin-feedback', qinReset);
    write('ce-hui-result', null);
    write('ce-hui-compare-result', null);
    huiPanel.open = false;
    huiPanel.hidden = true;
    huiPanel.querySelector('details').open = false;
  });
  qinMode(1);
  const qinDiagram = $('ce-wave');
  huiPanel.addEventListener('toggle', () => qinDiagram.classList.toggle('exploring', huiPanel.open));
  qinDiagram.addEventListener('click', event => {
    const p = qinDiagram.createSVGPoint();
    p.x = event.clientX;
    p.y = event.clientY;
    const point = p.matrixTransform(qinDiagram.getScreenCTM().inverse());
    if (point.y < 20 || point.y > 82) return;
    if (!huiPanel.open || !huiPanel.querySelector('details').open) {
      if (qGuess && Math.abs(point.x - huiX(.5)) < 56) middle.click();
      return;
    }
    let nearest = 0;
    hui.forEach(([n, d], i) => {
      const [nn, dd] = hui[nearest];
      if (Math.abs(huiX(n / d) - point.x) < Math.abs(huiX(nn / dd) - point.x)) nearest = i;
    });
    pickHui(nearest);
  });

  const mixFaster = pair('Follow the outline. The erhu joins and the beat keeps its pace.', '跟着方框看。二胡加入了，拍子还是一样快。');
  const activeLayer = pair('On', '已打开');
  const mutedLayer = pair('Off', '已关闭');
  const qinInstrument = {id: 'guqin', name: C.guqin, color: '#987c9e'};
  const lanes = [instruments[3], instruments[2], instruments[0], instruments[1], instruments[4], qinInstrument];
  // Each slot is a degree number in the five-note scale, except on the percussion row.
  const tune = [0, 2, 3, null, 4, 3, 2, null];
  const together = [
    tune,
    [0, 2, 3, 3, 4, 3, 2, null],
    [0, null, 3, null, 4, null, 2, null],
    [null, 2, null, 3, null, 3, null, 2],
    [0, null, null, 0, null, 0, null, 1],
    [0, null, 3, null, 4, null, 2, null]
  ];
  const quiet = [
    [0, null, 3, null, 4, null, 2, null],
    [0, null, 3, null, 4, null, 2, null],
    [null, null, 3, null, null, null, 2, null],
    [null, null, null, 3, null, null, null, 2],
    [null, null, null, null, null, null, null, 1],
    [0, null, 3, null, 4, null, 2, null]
  ];
  const presets = {
    solo: {description: M.solo, period: .37, enabled: ['dizi'], pattern: together},
    silk: {description: M.silkNote, period: .29, enabled: ['dizi', 'erhu', 'pipa'], pattern: together},
    quiet: {description: M.quietNote, period: .55, enabled: ['guqin'], pattern: quiet}
  };
  let mixType = 'solo', enabled = new Set(presets.solo.enabled), expanded = false, mixGuess;
  let mixRun = null;
  const trail = new Map();
  const trackList = $('ce-tracks');
  const guessBar = $('ce-mix-guess');
  const mixTest = $('ce-mix-test');
  const mixStatus = $('ce-mix-feedback');
  const mixKeys = [...guessBar.querySelectorAll('[data-mguess]')];
  const playMix = $('ce-mix-play');
  const scenePlay = $('ce-scene-play');
  const mixMore = $('ce-mix-more');
  const saveMix = $('ce-save-mix');
  const mixScene = $('ce-mood-scene');
  const mixClear = pair('Back to dizi alone. Play it to compare.', '回到笛子独奏。再放一次，比一比。');
  const sceneStar = pair('★ Soundtrack ready. Try the other scene for a different mood.', '★ 配乐完成！换个场景，试试另一种感觉。');
  const layerStates = Object.fromEntries(lanes.map(lane => [lane.id, [
    pair(lane.name.en + ' is off.', lane.name.zh + '声部已关闭。'),
    pair(lane.name.en + ' joins the mix.', lane.name.zh + '加入了合奏。')
  ]]));
  let remixed = false;
  function stopLane(id) {
    trail.get(id)?.forEach(voice => voice.stop());
    trail.delete(id);
  }
  function toggleLane(id) {
    const wasEnabled = enabled.delete(id);
    if (wasEnabled) stopLane(id);
    else enabled.add(id);
    remixed = mixType !== 'solo' && (enabled.size !== presets[mixType].enabled.length ||
      presets[mixType].enabled.some(layer => !enabled.has(layer)));
    renderMix();
    write('ce-mix-feedback', enabled.size ? layerStates[id][+!wasEnabled] : M.mixEmpty);
    if (mixType !== 'solo') write('ce-scene-feedback', enabled.size ? layerStates[id][+!wasEnabled] : M.mixEmpty);
  }
  const rows = lanes.map(lane => {
    const row = node('div', 'ce-track');
    row.style.setProperty('--track-color', lane.color);
    const key = button(lane.name, () => toggleLane(lane.id), 'ce-toggle');
    const label = node('span', 'ce-lane-label', lane.name);
    const steps = node('div', 'ce-steps');
    steps.setAttribute('aria-hidden', 'true');
    const tiles = Array.from({length: 8}, () => node('i', 'ce-step'));
    steps.append(...tiles);
    row.append(label, key, steps);
    (['dizi', 'erhu'].includes(lane.id) ? trackList : $('ce-extra-tracks')).append(row);
    return {lane, row, key, label, tiles};
  });
  const presetBtns = [['silk',M.silk], ['quiet',M.quiet]].map(([id,label]) => {
    const el = button(label, () => setMix(id));
    el.dataset.preset = id;
    return el;
  });
  $('ce-presets').append(...presetBtns);
  function renderMix() {
    const config = presets[mixType];
    rows.forEach(({row, key, label, tiles, lane}, i) => {
      row.hidden = lane.id === 'erhu' ? !expanded : lane.id !== 'dizi' && mixType === 'solo';
      const on = enabled.has(lane.id);
      row.classList.toggle('enabled', on);
      key.hidden = !expanded;
      label.hidden = expanded;
      pressed(key, on);
      key.setAttribute('aria-label', Lab.L(lane.name) + ' · ' + Lab.L(on ? activeLayer : mutedLayer));
      tiles.forEach((tile, beat) => tile.classList.toggle('has-note', config.pattern[i][beat] !== null));
    });
    presetBtns.forEach(el => pressed(el, el.dataset.preset === mixType));
    write('ce-mood', config.description);
    $('ce-mood').hidden = mixType === 'solo';
    write('ce-scene-name', mixType === 'solo' ? null : mixType === 'silk' ? M.silk : M.quiet);
    $('ce-scene-instruction').hidden = mixType === 'solo';
    mixScene.dataset.scene = mixType;
    mixScene.hidden = mixType === 'solo';
    scenePlay.hidden = mixScene.hidden;
    saveMix.hidden = !remixed || !enabled.size;
  }
  function drawMix(step) {
    rows.forEach(({row, tiles}) => {
      if (!row.hidden) tiles.forEach((tile, i) => tile.classList.toggle('current', step === i));
    });
  }
  function stopMixer() {
    if (!mixRun) return;
    clearInterval(mixRun.timer);
    cancelAnimationFrame(mixRun.frame);
    mixRun = null;
    [...trail.keys()].forEach(stopLane);
    drawMix(-1);
    write('ce-mix-play', M.playMix);
    set(scenePlay, M.playMix);
  }
  function playBeat(beat, at, period) {
    rows.forEach(({lane}, i) => {
      const degree = presets[mixType].pattern[i][beat];
      if (degree === null || !enabled.has(lane.id)) return;
      const key = lane.id;
      const kind = key === 'percussion' ? (degree ? 'gong' : 'drum') : key;
      const midi = key === 'dizi' ? 69 : key === 'guqin' ? 48 : 57;
      const frequency = key === 'percussion' ? (degree ? 121 : 147) : S.hz(midi + S.scale[degree]);
      const length = key === 'erhu' || key === 'dizi' ? period * (presets[mixType].pattern[i][(beat + 1) % 8] === null ? 1.65 : .9) : (key === 'guqin' ? 1.6 : .58);
      const voice = S.note(kind, frequency, length, {when: at, volume: key === 'dizi' ? .58 : .46});
      if (!voice) return;
      const voices = (trail.get(key) ?? []).filter(entry => entry.end > S.now());
      voices.push(voice);
      trail.set(key, voices);
    });
  }
  function runMixer() {
    stopStage();
    stopQin();
    stopClip();
    const ready = audioFor(mixStatus);
    const now = () => performance.now() / 1000;
    const period = presets[mixType].period;
    const first = now() + .055;
    const playback = {first, period, next: 0, now, timer: 0, frame: 0};
    mixRun = playback;
    function schedule() {
      const current = now();
      if (current - (first + playback.next * period) > period) playback.next = Math.ceil((current - first) / period);
      while (first + playback.next * period < current + .105) {
        const beat = playback.next++;
        if (ready) playBeat(beat % 8, S.now() + Math.max(0, first + beat * period - current), period);
      }
    }
    let last = -1;
    function show() {
      const beat = Math.floor((now() - first) / period);
      if (beat >= 0 && beat !== last) {
        drawMix(beat % 8);
        last = beat;
      }
      playback.frame = requestAnimationFrame(show);
    }
    schedule();
    playback.timer = setInterval(schedule, 50);
    playback.frame = requestAnimationFrame(show);
    write('ce-mix-play', M.stopMix);
    set(scenePlay, M.stopMix);
    if (!ready && !muted) write('ce-mix-feedback', M.unavailable);
    if (mixType === 'solo' && !expanded) guessBar.hidden = false;
  }
  function setMix(id) {
    stopMixer();
    mixType = id;
    enabled = new Set(presets[id].enabled);
    expanded = id !== 'solo';
    remixed = false;
    mixGuess = null;
    mixTest.hidden = true;
    mixKeys.forEach(el => pressed(el, false));
    guessBar.hidden = true;
    renderMix();
    write('ce-mix-feedback', id === 'solo' ? mixClear : presets[id].description);
    write('ce-scene-feedback', null);
    if (id !== 'solo') runMixer();
  }
  [playMix, scenePlay].forEach(key => key.addEventListener('click', () => {
    if (mixRun) stopMixer();
    else runMixer();
  }));
  $('ce-mix-reset').addEventListener('click', () => {
    setMix('solo');
    mixMore.open = false;
    mixMore.hidden = true;
  });
  mixKeys.forEach(key => key.addEventListener('click', () => {
    mixGuess = key.dataset.mguess;
    mixKeys.forEach(el => pressed(el, el === key));
    mixTest.hidden = false;
    write('ce-mix-feedback', chosen);
  }));
  mixTest.addEventListener('click', () => {
    expanded = true;
    enabled.add('erhu');
    guessBar.hidden = true;
    renderMix();
    mixMore.hidden = false;
    write('ce-mix-feedback', mixGuess === 'fuller' ? M.addErhu : mixFaster);
    if (!mixRun) runMixer();
    playMix.focus({preventScroll: true});
  });
  saveMix.addEventListener('click', () => write('ce-scene-feedback', sceneStar));
  write('ce-mix-play', M.playMix);
  set(scenePlay, M.playMix);
  renderMix();


  const recordings = {erhu: 'erquan', pipa: 'pipa', dizi: 'dizi', guqin: 'jiu-kuang'};
  const answers = [instruments[1], instruments[2], instruments[3], qinInstrument];
  const listening = $('ce-listening-top').parentElement;
  const playClip = $('ce-clip');
  const next = $('ce-next');
  const credits = $('ce-listen-credit');
  let roundIndex = 0, solved = false, heard = false, clip = null, listenStatus = null;
  const missed = new Set();
  const soundQuestion = pair('Which instrument made that sound?', '这是哪件乐器的声音？');
  const identify = pair('Make your guess or replay the clip.', '猜猜是哪件乐器，也可以重听。');
  const silentListen = pair('Sound is muted. Try the clue, or turn sound back on.', '现在是静音。可以看线索，也可以取消静音。');
  const listenWin = $('ce-listen-feedback');
  function stopClip() {
    if (!clip) return;
    const previous = clip;
    clip = null;
    previous.pause();
    listening.classList.remove('playing');
    write('ce-clip', M.clip);
  }
  function guessSound(id) {
    const round = C.rounds[roundIndex];
    if (!round || !heard || solved) return;
    if (id !== round.instrument) {
      missed.add(id);
      listenStatus = round.fix;
    } else {
      solved = true;
      missed.clear();
      listenStatus = round.fact;
    }
    renderListening();
    if (solved) next.focus();
    else answerKeys.find(key => !key.disabled)?.focus();
  }
  const answerKeys = answers.map(item => button(item.name, () => guessSound(item.id)));
  $('ce-answers').append(...answerKeys);
  function renderListening() {
    const round = C.rounds[roundIndex];
    $('ce-round').hidden = !round;
    playClip.hidden = !round;
    $('ce-listen-clue').hidden = !round;
    $('ce-answers').hidden = !round || !heard;
    next.hidden = !round || !solved;
    credits.hidden = !round || !solved;
    write('ce-listen-feedback', round ? listenStatus : M.win);
    write('ce-clip', clip ? M.stopClip : M.clip);
    if (!round) return;
    write('ce-round', C.roundLabels[roundIndex]);
    write('ce-clue', round.clue);
    write('ce-next', roundIndex === C.rounds.length - 1 ? M.finish : M.next);
    answerKeys.forEach((key, i) => {
      pressed(key, solved && answers[i].id === round.instrument);
      key.disabled = solved || missed.has(answers[i].id);
    });
    write('ce-record-source', round.credit);
    $('ce-record-source').href = round.source;
    set($('ce-record-license'), copyright[roundIndex]);
    $('ce-record-license').href = round.terms;
  }
  function advance(index) {
    stopClip();
    roundIndex = index;
    solved = false;
    heard = false;
    missed.clear();
    listenStatus = null;
    $('ce-listen-clue').open = false;
    renderListening();
    (C.rounds[roundIndex] ? playClip : $('ce-listen-reset')).focus();
  }
  async function startClip() {
    if (clip) { stopClip(); return; }
    const round = C.rounds[roundIndex];
    if (!round) return;
    stopStage();
    stopMixer();
    stopQin();
    heard = true;
    if (!solved) listenStatus = muted ? silentListen : identify;
    renderListening();
    if (muted) {
      $('ce-listen-clue').open = true;
      return;
    }
    const player = new Audio();
    const stem = 'chinese-ensemble/' + recordings[round.instrument];
    let fallback = player.canPlayType('audio/mpeg') && player.canPlayType('audio/ogg; codecs="vorbis"');
    player.src = stem + (player.canPlayType('audio/mpeg') ? '.mp3' : '.ogg');
    player.volume = .43;
    clip = player;
    listening.classList.add('playing');
    write('ce-clip', M.stopClip);
    const ended = () => { if (clip === player) stopClip(); };
    const play = async () => {
      const source = player.src;
      try {
        await player.play();
      } catch {
        if (player.src === source) fail();
      }
    };
    const fail = () => {
      if (clip !== player) return;
      if (fallback && [2, 4].includes(player.error?.code)) {
        fallback = false;
        player.src = stem + '.ogg';
        play();
        return;
      }
      stopClip();
      if (!solved) listenStatus = M.listenError;
      set(listenWin, M.listenError);
      $('ce-listen-clue').open = true;
    };
    player.addEventListener('timeupdate', () => { if (player.currentTime >= round.seconds) ended(); });
    player.addEventListener('ended', ended);
    player.addEventListener('error', fail);
    await play();
  }
  playClip.addEventListener('click', startClip);
  $('ce-listen-clue').addEventListener('toggle', event => {
    if (!event.target.open || heard) return;
    heard = true;
    renderListening();
  });
  $('ce-listen-reset').addEventListener('click', () => advance(0));
  next.addEventListener('click', () => advance(roundIndex + 1));
  const copyright = C.rounds.map(round => pair(round.license, round.license));
  renderListening();

  function external(href, value, cls) {
    const link = node('a', cls, value);
    Object.assign(link, {href, target: '_blank', rel: 'noopener'});
    return link;
  }
  const spotting = [
    pair('The bow keeps a note going. The other hand can slide while the bow moves.', '运弓让声音持续。弓在动时，另一只手也能滑动变音。'),
    pair('Look for fingertips taking turns. A burst of plucks can sound like one long note.', '看看轮流拨弦的手指。一串快拨，听起来像是一个长音。'),
    pair('Follow the flute, then the strings. They can put different details around the same tune.', '先听笛子，再听弦乐器。同一条旋律，各声部可以加上不同的小变化。')
  ];
  const checkSpot = pair('What to look for', '看看观察要点');
  const movieImages = C.movies.map((movie, i) => {
    const article = node('article', 'ce-media-card card');
    const figure = node('figure');
    const image = node('img');
    image.src = 'chinese-ensemble/' + movie.image;
    image.loading = 'lazy';
    image.alt = Lab.L(movie.alt);
    const credit = node('figcaption', 'ce-credit');
    credit.append(external(commons + movie.page, movie.credit));
    figure.append(image, credit);
    const copy = node('div', 'ce-media-copy');
    copy.append(node('h3', '', movie.title), node('p', '', movie.prompt));
    const watch = external('https://www.youtube.com/watch?v=' + movie.id, M.watch, 'ce-external');
    const answer = node('details');
    answer.append(node('summary', '', checkSpot), node('p', '', spotting[i]));
    copy.append(watch, node('p', 'ce-foot', M.movieCredit), answer);
    article.append(figure, copy);
    $('ce-media').append(article);
    return {image, watch};
  });
  const clipCredits = $('ce-all-credits');
  C.rounds.forEach((round, i) => {
    const entry = node('li');
    entry.append(external(round.source, round.credit), ' · ', external(round.terms, copyright[i]));
    clipCredits.append(entry);
  });

  const qinAlt = pair('A lacquered seven-string guqin held by the Metropolitan Museum of Art.', '纽约大都会艺术博物馆收藏的一张七弦漆面古琴。');
  const voiceHint = pair('Play the same note on two instruments. That difference in sound is called timbre.', '不同乐器奏同样高的音，听起来仍然不同。这种声音的特点叫音色。');
  const readerLabel = pair('Read-aloud voice', '朗读声音');
  const curriculumLabel = pair('Music and sound enrichment', '音乐与声学拓展');
  const shortTopic = pair('Play a Chinese Orchestra', '民乐坊');
  const muteState = [
    pair('Sound is on. Play a note to hear it.', '声音已开启。奏个音听一听。'),
    pair('Sound is muted. You can still play and watch.', '已静音。你还可以动手玩、看动画。')
  ];
  write('ce-timbre', voiceHint);
  const listenMute = $('ce-listen-mute');
  function toggleMute(status) {
    muted = !muted;
    pressed(mute, muted);
    pressed(listenMute, muted);
    stopStage();
    stopMixer();
    stopClip();
    stopQin();
    if (status === listenWin) {
      if (solved || !C.rounds[roundIndex]) return;
      listenStatus = muteState[+muted];
    }
    set(status, muteState[+muted]);
  }
  mute.addEventListener('click', () => toggleMute(stageStatus));
  listenMute.addEventListener('click', () => toggleMute(listenWin));
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return;
    stopStage();
    stopMixer();
    stopClip();
    stopQin();
  });

  selectInstrument(instrument);
  Lab.ready(() => {
    const footerNote = document.querySelector('.lab-footer > p');
    if (footerNote) set(footerNote, curriculumLabel);
    const breadcrumb = document.querySelector('.lab-nav .crumb .t > span');
    if (breadcrumb) set(breadcrumb, shortTopic);
  });
  Lab.onLang(() => {
    const nav = document.querySelector('.lab-nav');
    for (const [selector, label] of [['.home', Lab.UI.home], ['.crumb a', Lab.subject],
      ['.lab-voice', readerLabel], ['.lab-theme', Lab.UI.theme]]) {
      const control = nav?.querySelector(selector);
      if (control && label) {
        control.title = Lab.L(label);
        control.setAttribute('aria-label', control.title);
      }
    }
    huiKeys.forEach((key, i) => {
      key.title = Lab.L(C.huiLabels[i]);
      key.setAttribute('aria-label', key.title);
    });
    movieImages.forEach(({image, watch}, i) => {
      image.alt = Lab.L(C.movies[i].alt);
      watch.setAttribute('aria-label', Lab.L(M.watch) + ' ' + Lab.L(C.movies[i].title));
    });
    $('ce-qin-photo').alt = Lab.L(qinAlt);
    $('ce-answers').setAttribute('aria-label', Lab.L(soundQuestion));
    renderMix();
  });
  const quiz = $('ce-quiz');
  const quizCount = 8;
  Lab.quiz(quiz, C.quiz, {count: quizCount});
  const quizFeedback = quiz.querySelector('.feedback');
  const quizQuestion = quiz.querySelector('.qtext');
  const quizNext = quiz.querySelector('.qnext');
  const quizWhy = quiz.querySelector('.explain');
  const quizGood = pair('That matches!', '答对了！');
  const quizTry = pair('Here’s the clue.', '线索在这里。');
  quizQuestion.tabIndex = -1;
  quizFeedback.id = 'ce-quiz-feedback';
  quizWhy.id = 'ce-quiz-why';
  quizNext.setAttribute('aria-describedby', 'ce-quiz-feedback ce-quiz-why');
  quizFeedback.setAttribute('role', 'status');
  function renderQuizFeedback() {
    if (!quiz.querySelector('.opt.right')) return;
    quizFeedback.textContent = Lab.L(quiz.querySelector('.opt.wrong') ? quizTry : quizGood);
  }
  quiz.addEventListener('click', event => {
    if (event.target.closest('.opt')) {
      renderQuizFeedback();
      quizNext.focus();
    } else if (event.target.closest('.qnext')) quizQuestion.focus();
  });
  Lab.onLang(renderQuizFeedback);

  // The live reader finds visible paragraphs and captions. Supply all folded and
  // changing text too, so extraction does not have to drive every control.
  function textRows(values) {
    return values.flatMap(value => [['en', value.en], ['zh', value.zh]]
      .filter(([, value]) => value)
      .map(([lang, value]) => [value, lang]));
  }
  function readMarkup(markup) {
    const template = document.createElement('template');
    template.innerHTML = markup;
    return template.content.textContent.trim();
  }
  const staticText = [...document.querySelectorAll('.ce-hero [data-zh], .ce-hero [data-zh-html], main [data-zh]')]
    .map(el => ({
      en: el.dataset.en ?? (el.dataset.enHtml ? readMarkup(el.dataset.enHtml) : el.textContent.trim()),
      zh: el.dataset.zh ?? readMarkup(el.dataset.zhHtml)
    }));
  const values = Array.from({length: 101}, (_, n) => pair(n + '%', n + '%'));
  const numerals = hui.map((_, i) => pair(String(i + 1), String(i + 1)));
  const navText = [...document.querySelectorAll('[data-nav]')].map(el => pair(el.dataset.nav, el.dataset.navZh));
  const recordingRows = C.rounds.map(round => pair(
    round.credit.en + ' · ' + round.license, round.credit.zh + ' · ' + round.license
  ));
  const cleanRows = texts => textRows(texts).flatMap(([value, lang]) => {
    const clean = Lab.speechNorm(value.replace(/[★↗]/gu, ' '));
    return clean !== value ? [[value, lang], [clean, lang]] : [[value, lang]];
  });
  const quizCounters = Array.from({length: quizCount}, (_, i) => ({
    en: 'Question ' + (i + 1) + ' of ' + quizCount,
    zh: '第 ' + (i + 1) + ' 题 / 共 ' + quizCount + ' 题'
  }));
  const quizScores = Array.from({length: quizCount + 1}, (_, i) => ({
    en: '🎉 Finished! You got ' + i + ' of ' + quizCount + ' right.',
    zh: '🎉 完成！你答对了 ' + i + ' / ' + quizCount + ' 题。'
  }));
  Lab.readAll(() => cleanRows([...staticText, ...C.texts, ...values, ...numerals, ...navText, ...recordingRows]));
  if (Lab.collectAll) {
    Lab.registerPool(textRows([
      ...C.quiz.flatMap(({q, options, explain}) => [q, ...options, explain]),
      ...quizCounters, ...quizScores, Lab.UI.nextQ, Lab.UI.again, quizGood, quizTry
    ]));
  }
})();
