(() => {
  'use strict';

  const M = window.ResonanceModels;
  const $ = Lab.$;
  const $$ = Lab.$$;
  const pair = (en, zh) => ({ en, zh });
  const copy = {
    curve: pair('Steady swing: about {a}° from center.', '稳定后，摆幅约为 {a} 度。'),
    stringCaption: pair('Watch the marked spots as the string moves. The motion is slowed.', '留意琴弦上标记的点。动画放慢了，方便观察。'),
    tubeCaption: pair('Dots show air moving along the tube. The dashed shape marks how far it travels.', '小点代表沿管子振动的空气。虚线标出了各处的振幅。'),
    stringExample: pair('Two fixed ends. The modes are whole-number multiples of 110 Hz.', '两端固定。各振型的频率是 110 赫兹的整数倍。'),
    tubeExample: pair('Closed end on the left. The modes are odd multiples of 110 Hz.', '左端封闭。各振型的频率是 110 赫兹的奇数倍。'),
    audioError: pair('Audio is unavailable. You can still compare the patterns.', '声音暂时无法播放。仍可以比较图案。'),
    tonePlaying: pair('Playing a short tone.', '正在播放短音。'),
    guitar: pair('The model guitar starts at 196 Hz. In a real guitar, the string drives the body and the air inside.', '吉他合成音从 196 赫兹开始。琴弦带动琴身和里面的空气振动。'),
    glass: pair('The model glass rings strongest at 520 Hz. A matching sound can reinforce a real glass’s vibration.', '玻璃杯合成音中，520 赫兹最强。频率合拍的声音能增强真实玻璃杯的振动。'),
    voice: pair('Vocal folds buzz. The mouth and throat boost some frequencies, shaping a vowel.', '声带振动发声。口腔和咽部增强某些频率，从而形成不同的元音。'),
    sandCount: pair('{n} / 3 patterns collected', '已收集 {n} / 3 种图案'),
    sandDone: pair('★ Three patterns collected', '★ 已收集三种图案'),
    towerOff: pair('Right: no ball', '右楼：无钢球'),
    towerOn: pair('Right: ball installed', '右楼：已装钢球'),
    addBall: pair('Install the ball', '装上钢球'),
    removeBall: pair('Remove the ball', '取下钢球'),
    towerCompare: pair('With the ball out, both roofs sway by the same amount.', '取下钢球后，两楼的摆幅相同。'),
    towerAdjust: pair('Slide toward 0.40 Hz and watch the right roof’s sway.', '往 0.40 赫兹调，留意右楼摆幅的变化。'),
    towerTuned: pair('The right roof is below 3 cm of sway.', '右楼摆幅不到 3 厘米。'),
    energy: pair('At {a} cm, the energy is {n}× the 1 cm value.', '振幅为 {a} 厘米时，能量是 1 厘米时的 {n} 倍。')
  };
  const tr = (key, values) => values ? Lab.fmt(copy[key], values) : Lab.L(copy[key]);
  const put = (id, value) => {
    const node = $(id);
    if (node.dataset.resText === value) return;
    node.dataset.resText = value;
    node.textContent = value;
  };
  const value = (id, output, text) => {
    put(output, text);
    $(id).setAttribute('aria-valuetext', text);
  };
  const context = id => $(id).getContext('2d');
  const focus = id => $(id)?.focus({ preventScroll:true });
  const presses = (attribute, selected) => $$('[data-' + attribute + ']').forEach(button => {
    button.setAttribute('aria-pressed', String(button.getAttribute('data-' + attribute) === selected));
  });
  const actions = (selector, callback) => $$(selector).forEach(button =>
    button.addEventListener('click', () => callback(button.dataset)));
  const hz = (number, digits = 0) => number.toFixed(digits) + ' Hz';
  const cm = (number, lang = Lab.lang) => number + (lang === 'zh' ? ' 厘米' : ' cm');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  // Run only the scenes in view. Static mode uses a representative frame.
  const scenes = new Map();
  let motion = !reduce.matches, frame = 0, last = 0;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) scenes.get(entry.target).visible = entry.isIntersecting;
    schedule();
  });
  function scene(id, paint, active = () => true) {
    const canvas = $(id);
    scenes.set(canvas, { paint, active, visible:false });
    observer.observe(canvas);
    paint(0);
  }
  const needsFrame = scene => scene.visible && scene.active();
  function schedule() {
    if (frame || !motion || document.hidden || ![...scenes.values()].some(needsFrame)) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  function tick(now) {
    frame = 0;
    const dt = Math.min((now - last) / 1000, .05);
    for (const scene of scenes.values()) {
      if (needsFrame(scene)) scene.paint(dt);
    }
    schedule();
  }
  function setMotion(value) {
    motion = value;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    $('#resMotion').setAttribute('aria-pressed', String(!motion));
    document.body.classList.toggle('res-still', !motion);
    if (!motion) sand.timer = SAND_TIME;
    for (const scene of scenes.values()) scene.paint(0);
    renderSand();
    schedule();
  }

  const swing = { rate:.54, ...M.swingMotion(.54, 1.1) };
  const swingCtx = context('#swingArt'), curveCtx = context('#curveArt');
  function paintSwing(dt) {
    const { rate, phase, angle, velocity } = swing;
    if (dt) Object.assign(swing, M.swingMotion(rate, phase, dt * 1.55, angle, velocity));
    const bound = M.swingResponse(rate);
    M.drawSwing(swingCtx, motion ? swing.angle : bound, bound, motion ? Math.sin(swing.phase) : 1);
  }
  function renderSwing() {
    const rate = swing.rate;
    value('#fineRate', '#fineRateValue', hz(rate, 2));
    put('#curveValue', tr('curve', { a:Math.round(M.swingResponse(rate)) }));
    M.drawResponse(curveCtx, rate);
    paintSwing(0);
  }

  const wave = { n:1, tube:false, phase:1 };
  const waveCtx = context('#waveArt');
  const waveMode = () => wave.tube ? 2 * wave.n - 1 : wave.n;
  const waveFrequency = () => 110 * waveMode();
  function paintWave(dt) {
    wave.phase += dt * 3.5;
    M.drawWave(waveCtx, waveMode(), wave.tube, motion ? Math.sin(wave.phase) : .92);
  }
  function renderWave() {
    value('#harmonic', '#harmonicValue', hz(waveFrequency()));
    presses('medium', wave.tube ? 'tube' : 'string');
    put('#waveMedium', tr(wave.tube ? 'tubeExample' : 'stringExample'));
    put('#waveCap', tr(wave.tube ? 'tubeCaption' : 'stringCaption'));
    paintWave(0);
  }

  let audio, clip = null, audioRequest = 0, toneStatus = null, soundError = false;
  function stopTone() {
    audioRequest++;
    toneStatus = null;
    renderAudioStatus();
    if (!clip) return;
    const time = audio.currentTime;
    if (clip.gain.cancelAndHoldAtTime) clip.gain.cancelAndHoldAtTime(time);
    else {
      clip.gain.cancelScheduledValues(time);
      clip.gain.setValueAtTime(Math.min(.055, clip.gain.value), time);
    }
    clip.gain.linearRampToValueAtTime(0, time + .025);
    clip = null;
  }
  async function playTone(partials, length, status) {
    stopTone();
    soundError = false;
    renderAudioStatus();
    const request = audioRequest;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      audio ||= new Audio();
      await audio.resume();
      if (request !== audioRequest) return;
      const now = audio.currentTime;
      const level = audio.createGain();
      level.gain.setValueAtTime(0, now);
      level.gain.linearRampToValueAtTime(.055, now + .035);
      level.gain.exponentialRampToValueAtTime(.0001, now + length);
      level.connect(audio.destination);
      clip = level;
      if (status === 'tone') {
        toneStatus = 'tonePlaying';
        renderAudioStatus();
      }
      const total = partials.reduce((sum, [, gain]) => sum + gain, 0);
      for (const [f, gain] of partials) {
        const oscillator = audio.createOscillator();
        const partial = audio.createGain();
        oscillator.frequency.value = f;
        partial.gain.value = gain / total;
        oscillator.connect(partial).connect(level);
        oscillator.start(now);
        oscillator.stop(now + length);
      }
      setTimeout(() => {
        level.disconnect();
        if (clip === level) clip = null;
        if (request === audioRequest && status === 'tone') {
          toneStatus = null;
          renderAudioStatus();
        }
      }, (length + .05) * 1000);
    } catch (_) {
      if (request !== audioRequest) return;
      if (status === 'sound') soundError = true;
      else toneStatus = 'audioError';
      renderAudioStatus();
    }
  }
  function renderAudioStatus() {
    put('#toneStatus', toneStatus ? tr(toneStatus) : '');
    put('#soundError', soundError ? tr('audioError') : '');
  }
  const timbres = {
    guitar: { partials:[[196,1],[392,.50],[588,.22],[784,.09]], length:.75 },
    glass: { partials:[[520,1],[1255,.14],[1690,.09]], length:1.0 },
    voice: { partials:[[140,.18],[280,.30],[420,.70],[560,1],[700,.67],[840,.12],[980,.15],[1120,.24]], length:.75 }
  };
  let sound = 'guitar';
  function renderSound() {
    const { partials } = timbres[sound];
    presses('sound', sound);
    put('#soundStatus', tr(sound));
    $('#soundBars').replaceChildren(...partials.map(([frequency, strength]) => {
      const bar = document.createElement('i');
      bar.style.setProperty('--strength', strength);
      bar.style.left = frequency / 1800 * 100 + '%';
      return bar;
    }));
  }

  const SAND_HZ = [180, 320, 480, 680];
  const SAND_TIME = 1.65;
  const sand = { circle:true, mode:3, guides:false, start:[], target:[], timer:0, found:new Set() };
  const sandCtx = context('#sandArt');
  function paintSand(dt) {
    sand.timer = Math.min(SAND_TIME, sand.timer + dt);
    M.drawPlate(sandCtx, sand.circle, sand.mode, sand.start, sand.target,
      sand.timer / SAND_TIME, sand.timer, sand.guides);
    if (sand.timer === SAND_TIME) {
      sand.found.add(String(sand.circle) + sand.mode);
      renderSand();
    }
  }
  function renderSand() {
    presses('shape', sand.circle ? 'circle' : 'square');
    $('#sandGuides').setAttribute('aria-pressed', String(sand.guides));
    $('#sandLegend').hidden = !sand.guides;
    value('#sandFrequency', '#sandValue', hz(SAND_HZ[sand.mode]));
    const n = sand.found.size;
    put('#sandCount', n >= 3 ? tr('sandDone') : tr('sandCount', { n }));
  }
  function stirSand(intro = false) {
    sand.start = M.scatter(sand.circle, 1700);
    sand.target = M.settle(sand.circle, sand.mode, sand.start);
    sand.timer = motion ? (intro ? .17 : 0) : SAND_TIME;
    renderSand();
    paintSand(0);
    schedule();
  }

  const tower = { attached:true, phase:.9, tune:.40, response:M.towerResponse(.40,true) };
  let displayedTower = tower.response;
  const towerCtx = context('#towerArt');
  const magnitude = coordinates => Math.hypot(...coordinates);
  function paintTower(dt) {
    tower.phase += dt * 2 * Math.PI * .40;
    if (!motion) displayedTower = tower.response;
    else if (dt) {
      const mix = 1 - Math.exp(-12 * dt);
      displayedTower = Object.fromEntries(Object.entries(tower.response).map(([part, target]) => [
        part, target.map((coordinate, i) => displayedTower[part][i] + mix * (coordinate - displayedTower[part][i]))
      ]));
    }
    M.drawTowers(towerCtx, displayedTower, tower.attached, tower.phase, !motion);
  }
  function renderTower() {
    tower.response = M.towerResponse(tower.tune, tower.attached);
    put('#damper', tr(tower.attached ? 'removeBall' : 'addBall'));
    put('#towerLegend', tr(tower.attached ? 'towerOn' : 'towerOff'));
    value('#towerTune', '#towerValue', hz(tower.tune, 2));
    put('#swayLeft', cm(magnitude(tower.response.left).toFixed(1)));
    put('#swayRight', cm(magnitude(tower.response.right).toFixed(1)));
    const status = !tower.attached ? 'towerCompare' : magnitude(tower.response.right) < 3 ? 'towerTuned' : 'towerAdjust';
    put('#towerStatus', tr(status));
    paintTower(0);
  }

  function renderEnergy() {
    const a = Number($('#energy').value);
    value('#energy', '#energyValue', cm(a));
    $('#energyBar').style.setProperty('--units', a ** 2);
    put('#energyResult', tr('energy', { a, n:a ** 2 }));
  }

  const videoTitle = ({videoEn, videoZh}) => Lab.lang === 'zh' ? videoZh : videoEn;
  function localizeVideo(frame, details) {
    frame.title = videoTitle(details.dataset);
    const language = Lab.lang === 'zh' ? 'zh-Hans' : 'en';
    const src = 'https://www.youtube-nocookie.com/embed/' + details.dataset.video + '?hl=' + language + '&cc_lang_pref=' + language + '&playsinline=1';
    if (frame.src !== src) frame.src = src;
  }
  function updateVideo(details) {
    const player = $('.res-player', details);
    if (!details.open) {
      player.replaceChildren();
      return;
    }
    if (player.firstChild) return;
    const frame = document.createElement('iframe');
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.allow = 'encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    localizeVideo(frame, details);
    player.append(frame);
  }

  function renderLanguage() {
    renderSwing();
    renderWave();
    renderSand();
    renderTower();
    renderEnergy();
    renderAudioStatus();
    put('#soundStatus', tr(sound));
    $$('[data-alt-zh]').forEach(img => {
      img.dataset.altEn ||= img.alt;
      img.alt = Lab.lang === 'zh' ? img.dataset.altZh : img.dataset.altEn;
    });
    $$('.res-screen').forEach(details => {
      const iframe = $('iframe', details);
      if (iframe) localizeVideo(iframe, details);
    });
  }

  function wire() {
    $('#resMotion').addEventListener('click', () => setMotion(!motion));
    reduce.addEventListener('change', () => setMotion(!reduce.matches));
    document.addEventListener('visibilitychange', () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      schedule();
    });
    $$('.res-screen').forEach(details => {
      if (location.protocol === 'file:') details.hidden = true;
      details.addEventListener('toggle', () => updateVideo(details));
    });
    $('#fineRate').addEventListener('input', event => {
      swing.rate = Number(event.target.value);
      renderSwing();
    });
    $('#swingReset').addEventListener('click', () => {
      Object.assign(swing, { phase:0, angle:0, velocity:0 });
      paintSwing(0);
    });
    $('#harmonic').addEventListener('input', event => {
      stopTone();
      wave.n = Number(event.target.value);
      wave.phase = 1;
      renderWave();
    });
    actions('[data-medium]', ({ medium }) => {
      stopTone();
      wave.tube = medium === 'tube';
      renderWave();
    });
    $('#tone').addEventListener('click', () => playTone([[waveFrequency(),1]], .55, 'tone'));
    $('#energy').addEventListener('input', renderEnergy);
    $('#energyReset').addEventListener('click', () => {
      $('#energy').value = '2';
      renderEnergy();
    });
    actions('[data-sound]', ({ sound:key }) => {
      sound = key;
      renderSound();
      const { partials, length } = timbres[key];
      playTone(partials, length, 'sound');
    });
    $('#sandStart').addEventListener('click', () => stirSand());
    $('#sandGuides').addEventListener('click', () => {
      sand.guides = !sand.guides;
      renderSand();
      paintSand(0);
    });
    actions('[data-shape]', ({ shape }) => {
      const circle = shape === 'circle';
      if (circle === sand.circle) return;
      sand.circle = circle;
      stirSand();
    });
    $('#sandFrequency').addEventListener('input', event => {
      sand.mode = Number(event.target.value);
      stirSand();
    });
    $('#damper').addEventListener('click', () => {
      tower.attached = !tower.attached;
      renderTower();
    });
    $('#towerTune').addEventListener('input', event => {
      tower.tune = Number(event.target.value);
      tower.attached = true;
      renderTower();
    });
  }

  const speechRows = items => items.flatMap(({ en, zh }) => [[en,'en'], [zh,'zh']]);
  const quiz = window.ResonanceQuiz;
  const quizUI = {
    correct: pair('Correct!', '答对了！'),
    incorrect: pair('Not quite. Answer: ', '不对，正确答案：'),
    next: pair('Next question', '下一题'),
    again: pair('Play again', '再来一轮')
  };
  if (Lab.collectAll) Lab.registerPool(speechRows(quiz.flatMap(q => [
    q.q, ...q.options, q.explain,
    pair(quizUI.incorrect.en + q.options[q.answer].en, quizUI.incorrect.zh + q.options[q.answer].zh)
  ])));

  // Include collapsed content, labels and every numerical state in both languages.
  const localized = [
    ...$$('main [data-zh], .res-hero [data-zh]')
      .filter(el => !el.closest('[data-noread]'))
      .map(el => pair(el.textContent.trim(), el.dataset.zh)),
    ...$$('main [data-zh-html]').map(el => {
      const template = document.createElement('template');
      template.innerHTML = el.dataset.zhHtml;
      return pair(el.textContent.trim(), template.content.textContent.trim());
    }),
    ...$$('[data-alt-zh]').map(el => pair(el.alt, el.dataset.altZh)),
    ...$$('[data-video]').map(el => pair(el.dataset.videoEn, el.dataset.videoZh)),
    ...$$('[data-nav]').map(el => pair(el.dataset.nav, el.dataset.navZh)),
    ...$$('.res-y-axis span, .res-x-axis span, .res-spectrum-axis span, output')
      .map(el => pair(el.textContent, el.textContent)),
    pair('Full screen', '全屏'),
    pair('Exit full screen', '退出全屏'),
    ...Object.values(quizUI)
  ];
  function dynamicSpeech(lang) {
    const values = [];
    for (let i = 25; i <= 95; i++) {
      const f = i / 100;
      values.push(Lab.fmt(copy.curve[lang], { a:Math.round(M.swingResponse(f)) }), hz(f,2));
    }
    for (let i = 20; i <= 70; i++) {
      const f = i / 100;
      values.push(hz(f,2), cm(magnitude(M.towerResponse(f,true).right).toFixed(1), lang));
    }
    values.push(cm(magnitude(M.towerResponse(.40,false).left).toFixed(1), lang));
    for (let i = 1; i <= 6; i++) values.push(hz(i * 110), hz((2*i-1)*110));
    for (let i = 1; i <= 4; i++) values.push(Lab.fmt(copy.energy[lang], { a:i, n:i ** 2 }), cm(i, lang));
    for (let i = 0; i <= 10; i++) {
      if (i) values.push(lang === 'zh' ? `第 ${i} 题 / 共 10 题` : `Question ${i} of 10`);
      values.push(lang === 'zh' ? `完成！你答对了 ${i} / 10 题。` : `Finished! You got ${i} of 10 right.`);
    }
    for (let n = 0; n < 3; n++) values.push(Lab.fmt(copy.sandCount[lang], { n }));
    values.push(...SAND_HZ.map(f => hz(f)));
    return values.map(text => [text,lang]);
  }
  Lab.readAll(() => {
    const states = Object.values(copy).filter(item => !item.en.includes('{'));
    const rows = [...speechRows([...localized, ...states]), ...['en','zh'].flatMap(dynamicSpeech)];
    return rows.map(([phrase,lang]) => [phrase.replace(/★/g, '').trim(), lang]);
  });

  Lab.ready(() => {
    stirSand(true);
    scene('#sandArt', paintSand, () => sand.timer < SAND_TIME);
    scene('#swingArt', paintSwing);
    scene('#waveArt', paintWave);
    scene('#towerArt', paintTower);
    setMotion(motion);
    renderSound();
    renderLanguage();
    wire();
    Lab.onLang(renderLanguage);
    const quizHost = $('#quiz');
    Lab.quiz(quizHost, quiz, { count:10 });
    $('.feedback', quizHost).setAttribute('role', 'status');
    $('.qtext', quizHost).tabIndex = -1;
    quizHost.addEventListener('click', event => {
      if (event.target.matches('.opt')) focus('#quiz .qnext');
      if (event.target.matches('.qnext')) focus('#quiz .qtext');
    });
  });
})();
