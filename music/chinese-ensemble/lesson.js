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
  let drawing, stageVoices = [], bowDrag, stageTimer, demoTimer, bowAnimations = [];
  let qinVoice, qinCompareTimer;
  const playedStage = new Set();
  const stopStage = () => {
    stageVoices.forEach(voice => voice.stop());
    stageVoices = [];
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
    stopMixer();
    stopClip();
    stopQin();
    const ready = audioFor(stageStatus);
    if (!playedStage.has(instrument.id)) {
      playedStage.add(instrument.id);
      write('ce-stage-progress', stageProgress[playedStage.size - 1]);
    }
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
    pair('Membrane buzz on. Listen for the bright edge.', '笛膜嗡鸣已开。听听明亮的嗡鸣。')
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
  function instrumentControls() {
    const main = $('ce-play-controls');
    const options = $('ce-technique-controls');
    main.replaceChildren();
    options.replaceChildren();
    switch (instrument.id) {
      case 'guzheng':
        main.append(button(M.pluck, () => { startStage(); pluckZheng(2); }, 'ce-primary'), button(M.strum, strum));
        const notes = node('div', 'ce-actions');
        notes.append(...C.notes.map((label, index) => button(label, () => { startStage(); pluckZheng(index); }, 'ce-note-key')));
        options.append(field('ce-pressure', M.bend, pressure, value => {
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
        $('ce-finger').addEventListener('change', () => bowOnce());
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
    const explanation = C.mechanics[item.id];
    write('ce-mechanism-title', explanation.title);
    write('ce-mechanism-text', explanation.why);
    write('ce-stage-example', explanation.example);
    write('ce-stage-link', explanation.world);
    $('ce-stage-labels').replaceChildren(...explanation.labels.map(([label, value]) => {
      const entry = node('div');
      entry.append(node('dt', '', label), node('dd', '', value));
      return entry;
    }));
    write('ce-stage-status', null);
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
    $('ce-scene').scrollIntoView({block: 'nearest', behavior: reduce.matches ? 'instant' : 'smooth'});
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
      if (hole >= 0 && hole < 6 && Math.abs(y - 175) < 29) toggleHole(hole);
      else blow();
      return;
    }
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
    finger = Math.round(Math.max(0, Math.min(100, (y - 80) * .85)));
    updateFinger();
    $('ce-bow-drawing').setAttribute('transform', 'translate(' + (x - 400) * .30 + ' 0)');
    bowDrag.voice?.move(finger * 7, Math.min(.8, distance / 13));
    pulse();
    clearTimeout(bowDrag.timer);
    bowDrag.timer = setTimeout(() => bowDrag?.voice?.move(finger * 7, 0), 100);
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(event => scene.addEventListener(event, endGesture));


  const qinPreviewText = pair('The display slows the vibration so you can see it.', '画面放慢了弦的振动，方便观察。');
  const qinReset = pair('Back to the open string.', '回到空弦。');
  const markerMatch = pair('Same pitch. Both touches bring out the three-section pattern.', '两处音高相同，都让弦分成三段振动。');
  const midpoint = pair('Two halves vibrate twice as fast as the open string.', '弦的两半振动的频率是空弦的两倍。');
  const qinDiagram = $('ce-wave');
  const qinPreviewButton = $('ce-qin-preview');
  const qinFeedback = $('ce-qin-feedback');
  const huiX = fraction => 678 - 636 * fraction;
  let qinFrame = 0, qinVisible = false, qinPreview = true, qinIndex = 6;
  function circle(x, y, r, color, stroke) {
    const el = document.createElementNS(svgNS, 'circle');
    Object.entries({cx: x, cy: y, r, fill: color, stroke, 'stroke-width': 2}).forEach(([key, value]) => el.setAttribute(key, value));
    return el;
  }
  const goldDots = hui.map(([n,d]) => circle(huiX(n / d), 92, 4.6, '#dab773', '#513924'));
  $('ce-hui-dots').append(...goldDots);
  const waveSamples = Array.from({length: 97}, (_, i) => [(42 + 636 * i / 96).toFixed(1), i / 96]);
  const shapes = Array.from({length: 8}, (_, i) => waveSamples.map(([, t]) => Math.sin((i + 1) * Math.PI * t)));
  const wave = $('ce-wave-line');
  const trailWave = $('ce-wave-trail');
  function qinPlot(mode, amplitude, echo = 0) {
    const shape = shapes[mode - 1];
    const path = height => waveSamples.map(([x], i) =>
      (i ? 'L' : 'M') + x + ' ' + (117 + height * shape[i]).toFixed(1)).join('');
    wave.setAttribute('d', path(amplitude));
    trailWave.setAttribute('d', path(echo));
  }
  function qinMode(index) {
    qinIndex = index;
    const mode = hui[index]?.[1] ?? 1;
    goldDots.forEach((dot, i) => {
      dot.setAttribute('fill', i === index ? '#fff6d4' : '#dab773');
      dot.setAttribute('r', i === index ? '8' : '4.6');
    });
    $('ce-wave-nodes').replaceChildren(...Array.from({length: mode - 1}, (_, i) =>
      circle(huiX((i + 1) / mode), 117, 5.2, '#30212b', '#fff6de')));
    return mode;
  }
  function qinPreviewLoop() {
    cancelAnimationFrame(qinFrame);
    if (!qinPreview || !qinVisible || document.hidden || reduce.matches) {
      qinPlot(qinMode(qinIndex), 25, -12);
      return;
    }
    let start;
    const sequence = [6, 4, 3, 8, -1];
    let previous;
    let mode;
    function draw(t) {
      const elapsed = t - (start ??= t);
      const index = sequence[Math.floor(elapsed / 2150) % sequence.length];
      if (index !== previous) {
        mode = qinMode(index);
        previous = index;
      }
      const phase = elapsed % 2150;
      const swell = Math.sin(Math.PI * phase / 2150) ** 2;
      qinPlot(mode, (9 + 28 * swell) * Math.cos(phase * .012), -17 * swell);
      qinFrame = requestAnimationFrame(draw);
    }
    qinFrame = requestAnimationFrame(draw);
  }
  function previewQin(on) {
    qinPreview = on;
    pressed(qinPreviewButton, on && !reduce.matches);
    qinPreviewLoop();
  }
  qinPreviewButton.addEventListener('click', () => {
    stopQin();
    previewQin(!qinPreview);
    if (!qinPreview) return;
    huiKeys.forEach(key => pressed(key, false));
    pressed($('ce-half'), false);
    write('ce-qin-feedback', qinPreviewText);
  });
  function syncQinMotion() {
    qinPreviewButton.hidden = reduce.matches;
    previewQin(qinPreview);
  }
  reduce.addEventListener('change', syncQinMotion);
  const huiKeys = hui.map((_, index) => {
    const key = button({en: String(index + 1), zh: String(index + 1)}, () => pickHui(index));
    key.title = Lab.L(C.huiLabels[index]);
    key.setAttribute('aria-label', key.title);
    pressed(key, false);
    return key;
  });
  $('ce-hui-keys').append(...huiKeys);
  function qinNote(index, feedback) {
    stopMixer();
    stopStage();
    stopClip();
    stopQin();
    qinPreview = false;
    pressed(qinPreviewButton, false);
    cancelAnimationFrame(qinFrame);
    const mode = qinMode(index);
    const ready = audioFor(qinFeedback);
    if (ready) qinVoice = S.note(index < 0 ? 'guqin' : 'harmonic', S.hz(48) * mode, 1.45, {volume: .84});
    huiKeys.forEach((key, i) => pressed(key, i === index));
    pressed($('ce-half'), index === 6);
    write('ce-qin-feedback', ready || muted ? feedback : M.unavailable);
    qinPlot(mode, 28, -14);
    if (reduce.matches) return;
    const start = performance.now();
    function draw(t) {
      const elapsed = t - start;
      if (elapsed < 780) {
        const ring = (1 - elapsed / 780) ** 2;
        qinPlot(mode, 25 + 18 * Math.cos(elapsed * .032) * ring, -12 - 9 * ring);
        qinFrame = requestAnimationFrame(draw);
      } else qinPlot(mode, 25, -12);
    }
    qinFrame = requestAnimationFrame(draw);
  }
  function pickHui(index) {
    qinNote(index, index === 6 ? midpoint : C.huiFacts[index]);
  }
  $('ce-open-string').addEventListener('click', () => qinNote(-1, M.open));
  $('ce-half').addEventListener('click', () => pickHui(6));
  $('ce-compare-hui').addEventListener('click', () => {
    pickHui(4);
    qinCompareTimer = setTimeout(() => qinNote(8, markerMatch), 820);
  });
  $('ce-qin-reset').addEventListener('click', () => {
    stopQin();
    qinIndex = -1;
    previewQin(false);
    huiKeys.forEach(key => pressed(key, false));
    pressed($('ce-half'), false);
    write('ce-qin-feedback', qinReset);
  });
  qinDiagram.addEventListener('click', event => {
    const p = qinDiagram.createSVGPoint();
    p.x = event.clientX;
    p.y = event.clientY;
    const {x, y} = p.matrixTransform(qinDiagram.getScreenCTM().inverse());
    if (x < 42 || x > 678 || y < 58 || y > 171) return;
    let nearest = 0;
    hui.forEach(([n, d], i) => {
      const [nn, dd] = hui[nearest];
      if (Math.abs(huiX(n / d) - x) < Math.abs(huiX(nn / dd) - x)) nearest = i;
    });
    pickHui(nearest);
  });
  syncQinMotion();
  new IntersectionObserver(([entry]) => {
    qinVisible = entry.isIntersecting;
    if (qinPreview) qinPreviewLoop();
  }).observe(qinDiagram);

  const activeLayer = pair('On', '已打开');
  const mutedLayer = pair('Off', '已关闭');
  const qinInstrument = {id: 'guqin', name: C.guqin, color: '#987c9e'};
  const lanes = [instruments[3], instruments[2], instruments[0], instruments[1], instruments[4], qinInstrument];
  // Each slot is a degree number in the five-note scale, except on the percussion row.
  const tune = [0, 2, 3, null, 4, 3, 2, 1];
  const together = [
    tune,
    [0, 2, 3, 3, 4, 3, 2, 1],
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
    solo: {description: M.solo, tempo: 162, enabled: ['dizi'], pattern: together},
    silk: {description: M.silkNote, tempo: 207, enabled: ['dizi', 'erhu', 'pipa'], pattern: together},
    quiet: {description: M.quietNote, tempo: 109, enabled: ['guqin'], pattern: quiet}
  };
  let mixType = 'solo', enabled = new Set(presets.solo.enabled);
  const tempo = $('ce-tempo');
  let previewMixFrame = 0, mixVisible = false, mixTouched = false;
  let mixRun = null;
  const trail = new Map();
  const trackList = $('ce-tracks');
  const mixStatus = $('ce-mix-feedback');
  const playMix = $('ce-mix-play');
  const scenePlay = $('ce-scene-play');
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
    const steps = node('div', 'ce-steps');
    steps.setAttribute('aria-hidden', 'true');
    const tiles = Array.from({length: 8}, () => node('i', 'ce-step'));
    steps.append(...tiles);
    row.append(key, steps);
    trackList.append(row);
    return {lane, row, key, tiles};
  });
  const presetBtns = [['silk',M.silk], ['quiet',M.quiet]].map(([id,label]) => {
    const el = button(label, () => setMix(id));
    el.dataset.preset = id;
    return el;
  });
  $('ce-presets').append(...presetBtns);
  function renderMix() {
    const config = presets[mixType];
    rows.forEach(({row, key, tiles, lane}, i) => {
      const on = enabled.has(lane.id);
      row.classList.toggle('enabled', on);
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
  function runMixer(from = 0) {
    mixTouched = true;
    cancelAnimationFrame(previewMixFrame);
    stopStage();
    stopQin();
    stopClip();
    const ready = audioFor(mixStatus);
    const now = () => performance.now() / 1000;
    const period = 60 / Number(tempo.value);
    const first = now() + .035 - from * period;
    const playback = {first, period, next: from, timer: 0, frame: 0};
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
  }
  function setMix(id) {
    stopMixer();
    mixType = id;
    enabled = new Set(presets[id].enabled);
    remixed = false;
    tempo.value = presets[id].tempo;
    $('ce-tempo-out').value = tempo.value;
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
    mixTouched = true;
    cancelAnimationFrame(previewMixFrame);
    drawMix(-1);
    setMix('solo');
  });
  tempo.addEventListener('input', () => {
    $('ce-tempo-out').value = tempo.value;
    if (!mixRun) return;
    const beat = Math.max(0, Math.floor((performance.now() / 1000 - mixRun.first) / mixRun.period));
    stopMixer();
    runMixer(beat % 8);
  });
  function previewMix() {
    cancelAnimationFrame(previewMixFrame);
    if (!mixVisible || mixTouched || reduce.matches || document.hidden) return;
    const start = performance.now();
    let previous = -1;
    function show(t) {
      const beat = Math.max(0, Math.floor((t - start) / (60000 / Number(tempo.value))));
      if (beat !== previous) drawMix(beat < 8 ? beat : -1);
      previous = beat;
      if (beat < 8) previewMixFrame = requestAnimationFrame(show);
    }
    previewMixFrame = requestAnimationFrame(show);
  }
  new IntersectionObserver(([entry]) => {
    mixVisible = entry.isIntersecting;
    previewMix();
  }, {threshold: .2}).observe(trackList);
  reduce.addEventListener('change', () => {
    if (!mixRun) drawMix(-1);
    previewMix();
  });
  saveMix.addEventListener('click', () => write('ce-scene-feedback', sceneStar));
  write('ce-mix-play', M.playMix);
  set(scenePlay, M.playMix);
  renderMix();


  const recordings = {erhu: 'erquan', pipa: 'pipa', dizi: 'dizi', guqin: 'jiu-kuang'};
  const listening = $('ce-listening-top').parentElement;
  const playClip = $('ce-clip');
  const listenWin = $('ce-listen-feedback');
  const listenNames = [instruments[2].name, instruments[1].name, instruments[3].name, C.guqin];
  const listenTitles = [
    pair('Moon Reflected in Erquan Spring', '《二泉映月》'),
    pair('Pipa recital in Beijing', '北京琵琶演奏会'),
    pair('A bamboo flute solo', '竹笛独奏'),
    pair('Jiu Kuang', '《酒狂》')
  ];
  const silentListen = pair('Sound is muted. The description tells you what to listen for.', '现在是静音。可以看看声音说明。');
  let roundIndex = 0, clip = null;
  function stopClip() {
    if (!clip) return;
    const previous = clip;
    clip = null;
    previous.pause();
    listening.classList.remove('playing');
    write('ce-clip', M.clip);
  }
  function renderListening() {
    write('ce-record-title', listenTitles[roundIndex]);
    write('ce-record-cue', C.rounds[roundIndex].fact);
    recordKeys.forEach((key, i) => pressed(key, i === roundIndex));
  }
  const recordKeys = listenNames.map((name, i) => button(name, () => {
    stopClip();
    roundIndex = i;
    renderListening();
    startClip();
  }));
  $('ce-recordings').append(...recordKeys);
  async function startClip() {
    if (clip) { stopClip(); return; }
    stopStage();
    stopMixer();
    stopQin();
    const round = C.rounds[roundIndex];
    write('ce-listen-feedback', muted ? silentListen : round.clue);
    if (muted) return;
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
      set(listenWin, M.listenError);
    };
    player.addEventListener('timeupdate', () => { if (player.currentTime >= round.seconds) ended(); });
    player.addEventListener('ended', ended);
    player.addEventListener('error', fail);
    await play();
  }
  playClip.addEventListener('click', startClip);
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
  const tryGesture = pair('Try it on the stage', '去舞台试试');
  const movieImages = C.movies.map((movie, i) => {
    const article = node('article', 'ce-media-card card');
    const figure = node('figure');
    const image = node('img');
    image.src = 'chinese-ensemble/' + movie.image;
    image.loading = 'lazy';
    image.alt = Lab.L(movie.alt);
    const credit = node('figcaption', 'ce-credit');
    credit.dataset.noread = '';
    credit.append(external(commons + movie.page, movie.credit));
    figure.append(image, credit);
    const copy = node('div', 'ce-media-copy');
    copy.append(node('h3', '', movie.title), node('p', '', movie.prompt));
    const watch = external('https://www.youtube.com/watch?v=' + movie.id, M.watch, 'ce-external');
    const detail = node('p', 'ce-observation', spotting[i]);
    const instrument = [instruments[2], instruments[1], instruments[3]][i];
    const tryIt = node('a', 'ce-try-link', tryGesture);
    tryIt.href = '#stage';
    tryIt.addEventListener('click', () => {
      selectInstrument(instrument);
      voiceButtons[instruments.indexOf(instrument)].focus({preventScroll: true});
    });
    const videoCredit = node('p', 'ce-foot ce-credit', M.movieCredit);
    videoCredit.dataset.noread = '';
    copy.append(watch, tryIt, detail, videoCredit);
    article.append(figure, copy);
    $('ce-media').append(article);
    return {image, watch};
  });
  const clipCredits = $('ce-all-credits');
  C.rounds.forEach((round, i) => {
    const entry = node('li');
    entry.append(external(round.source, round.credit), ' · ', external(round.terms, {en: round.license, zh: round.license}));
    clipCredits.append(entry);
  });

  const qinAlt = {en: 'A lacquered seven-string guqin held by the Metropolitan Museum of Art.', zh: '纽约大都会艺术博物馆收藏的一张七弦漆面古琴。'};
  const readerLabel = pair('Read-aloud voice', '朗读声音');
  const curriculumLabel = pair('Music and sound enrichment', '音乐与声学拓展');
  const shortTopic = pair('Play a Chinese Orchestra', '民乐坊');
  const muteState = [
    pair('Sound is on. Play a note to hear it.', '声音已开启。奏个音听一听。'),
    pair('Sound is muted. You can still play and watch.', '已静音。你还可以动手玩、看动画。')
  ];
  const muteControls = [[mute, stageStatus], [$('ce-listen-mute'), listenWin], [$('ce-qin-mute'), qinFeedback]];
  muteControls.forEach(([control, status]) => control.addEventListener('click', () => {
    muted = !muted;
    muteControls.forEach(([button]) => pressed(button, muted));
    stopStage();
    stopMixer();
    stopClip();
    stopQin();
    set(status, muteState[+muted]);
  }));
  document.addEventListener('visibilitychange', () => {
    if (qinPreview) qinPreviewLoop();
    previewMix();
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
    document.querySelectorAll('[data-zh-label]').forEach(el => {
      el.dataset.enLabel ??= el.getAttribute('aria-label');
      el.setAttribute('aria-label', Lab.L({en: el.dataset.enLabel, zh: el.dataset.zhLabel}));
    });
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
  const staticText = [...document.querySelectorAll('main [data-zh], main [data-zh-html]')]
    .filter(el => !el.closest('[data-noread]'))
    .map(el => ({
      en: el.dataset.en ?? (el.dataset.enHtml ? readMarkup(el.dataset.enHtml) : el.textContent.trim()),
      zh: el.dataset.zh ?? readMarkup(el.dataset.zhHtml)
    }));
  const percentValues = Array.from({length: 101}, (_, n) => pair(n + '%', n + '%'));
  const tempoValues = Array.from({length: 145}, (_, n) => pair(String(n + 72), String(n + 72)));
  const numerals = hui.map((_, i) => pair(String(i + 1), String(i + 1)));
  const navText = [...document.querySelectorAll('[data-nav]')].map(el => pair(el.dataset.nav, el.dataset.navZh));
  const diagramFrequencies = [131, 262, 392].map(hz => pair('≈ ' + hz + ' Hz', '≈ ' + hz + ' Hz'));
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
  Lab.readAll(() => cleanRows([...staticText, ...C.texts, ...percentValues, ...tempoValues, ...numerals, ...navText, ...diagramFrequencies]));
  if (Lab.collectAll) {
    Lab.registerPool(textRows([
      ...C.quiz.flatMap(({q, options, explain}) => [q, ...options, explain]),
      ...quizCounters, ...quizScores, Lab.UI.nextQ, Lab.UI.again, quizGood, quizTry
    ]));
  }
})();
