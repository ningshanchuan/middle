(() => {
  'use strict';

  const M = window.ResonanceModels;
  const $ = Lab.$;
  const $$ = Lab.$$;
  const pair = (en, zh) => ({ en, zh });
  const copy = {
    swingPicked: pair('Prediction set. Try it and watch the seat.', '猜好了。试一试，留意座板怎么摆。'),
    swingRunning: pair('Watch the seat. The mint arc shows how far it can swing.', '留意座板。浅绿色弧线标出了秋千能荡多远。'),
    swingSlow: pair('The slow rhythm gets it moving. Try quick pushes and compare the two arcs.', '慢推能让秋千荡起来。再试试快推，比一比弧线。'),
    swingNear: pair('★ The swing soars! The pushes arrive in step with the swing.', '★ 秋千荡高了！推力和秋千合拍。'),
    swingFast: pair('Even faster pushes miss the swing’s rhythm. Compare with the quick pushes.', '推得再快一些，反而和秋千错拍。和快推比一比。'),
    swingFine: pair('Follow the gold dot uphill. Can you get to the peak?', '沿着曲线把金色圆点往上移。能找到峰顶吗？'),
    swingPeak: pair('★ You reached the peak! Try sliding farther and watch the swing shrink again.', '★ 找到峰顶了！再往前拨，看看摆幅怎么变小。'),
    curve: pair('Steady swing at {f} Hz: about {a}° from center.', '频率为 {f} Hz 时，稳定摆幅约为 {a}°。'),
    waveReady: pair('Watch the middle dot. Test what happens when the rate doubles.', '盯住中点。试试频率加倍后会发生什么。'),
    waveCheck: pair('Surprise! At 220 Hz, the center stays still. It’s a node.', '看，在 220 Hz 时，中点反而不动。它是个波节。'),
    waveRight: pair('★ You spotted it! At 220 Hz, the center is a node and stays still.', '★ 猜对了！在 220 Hz 时，中点是波节，保持不动。'),
    waveStart: pair('At 110 Hz, the center moves most. Compare with twice that rate.', '在 110 Hz 时，中点振幅最大。和频率加倍时比一比。'),
    waveLoops: pair('Count the loops. The hollow markers stay fixed as the string moves.', '数一数有几段在摆动。弦动起来时，空心圆的位置不变。'),
    tubeLoops: pair('The left end is closed. Track the dots moving along the tube.', '左端封闭。留意小点沿着管子来回移动。'),
    waveCaption: pair('Watch the middle of the string. The motion is slowed so you can see it.', '留意琴弦的中点。动画放慢了，方便看清摆动。'),
    tubeCaption: pair('Dots show air sliding along the tube. The dashed curves show how far it moves.', '小点表示空气沿管子来回移动。虚线表示各处空气能移动多远。'),
    stringHint: pair('Both ends are fixed. These six harmonics are the first six whole-number multiples of 110 Hz.', '弦的两端都固定。这六档谐波是 110 Hz 的前六个整数倍。'),
    tubeHint: pair('Air stays still at the closed end. It moves most at the open end. The ideal tube uses odd multiples of 110 Hz.', '封闭端的空气不动，开口端的空气振幅最大。理想气柱的这些频率是 110 Hz 的奇数倍。'),
    audioError: pair('Audio is unavailable. You can still compare the pictures.', '声音暂时无法播放。还可以比较图案。'),
    tonePlaying: pair('Playing a short tone.', '正在播放短音。'),
    guitar: pair('A guitar string drives the body and the air inside it. They respond strongly to some frequencies.', '吉他弦带动琴身和里面的空气振动。它们在某些频率下振动更强。'),
    glass: pair('Hear that ring? A glass rings at its own pitch. A matching sound can strengthen its vibration.', '听到铃声般的声音了吗？玻璃杯有自己的音高。合拍的声音能让它振得更强。'),
    voice: pair('Vocal folds buzz. Your mouth and throat boost some frequencies, shaping a vowel.', '声带振动发出声音。口腔和咽部增强某些频率，就形成了不同的元音。'),
    sandReady: pair('Prediction set. Vibrate the plate to see where the grains go.', '猜好了。让板振动，看看沙粒往哪里跑。'),
    sandYes: pair('You found the quiet places. Sand gathers along the lines that hardly move.', '找到安静的地方了！沙粒沿着几乎不动的波节线聚起来。'),
    sandWhy: pair('The shaking parts scatter the grains. They gather on quiet lines called nodal lines.', '振动强的地方会把沙粒抖开。沙粒聚在几乎不动的波节线上。'),
    sandRunning: pair('Follow the grains as they slide across the plate.', '看看沙粒怎样在板上移动。'),
    sandChange: pair('The grains found a new set of quiet lines.', '沙粒聚成了一组新的波节线。'),
    sandCount: pair('{n} / 3 patterns', '已找到 {n} / 3 种图案'),
    sandDone: pair('★ Pattern collector', '★ 沙画收集员'),
    towerOff: pair('No ball', '未装大球'),
    towerOn: pair('Ball installed', '已装大球'),
    towerReady: pair('Prediction set. Watch the two roofs when you add the ball.', '猜好了。装上大球时，留意两座楼的楼顶。'),
    towerYes: pair('★ You calmed the right tower! The ball moves while the roof barely sways.', '★ 右楼稳多了！大球在摆动，楼顶却晃得很小。'),
    towerWhy: pair('Look at the roofs. The right tower sways less while the ball swings inside.', '看看楼顶。右楼里的大球在摆动，楼顶却晃得更小。'),
    towerGood: pair('★ Tuned! You brought the right tower below 3 cm of sway.', '★ 调好了！右楼的摆幅降到了 3 厘米以下。'),
    towerTry: pair('That setting lets the roof sway more. Try closer to 0.40 Hz.', '这个频率下楼顶晃得更大。往 0.40 Hz 调一调。'),
    energy: pair('At {a} cm, the wave carries {n} times as much energy as at 1 cm.', '振幅为 {a} 厘米时，波的能量是振幅为 1 厘米时的 {n} 倍。'),
    energyYes: pair('★ You got it! Double the height and the energy is four times as large.', '★ 猜对了！振幅加倍，波的能量变成 4 倍。'),
    energyWhy: pair('The picture shows four times the energy for twice the height.', '看图：振幅加倍，能量变成 4 倍。')
  };
  const tr = (key, values) => values ? Lab.fmt(copy[key], values) : Lab.L(copy[key]);
  const show = (id, value) => { $(id).hidden = !value; };
  const put = (id, value) => {
    const node = $(id);
    if (node.textContent !== value) node.textContent = value;
  };
  const context = id => $(id).getContext('2d');
  const focus = id => $(id).focus({ preventScroll:true });
  const presses = (selector, test) => $$(selector).forEach(button =>
    button.setAttribute('aria-pressed', String(test(button.dataset))));
  const actions = (selector, callback) => $$(selector).forEach(button =>
    button.addEventListener('click', () => callback(button.dataset)));
  const hz = (value, digits = 0) => value.toFixed(digits) + ' Hz';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  // Animate only while a running model is visible. Still view shows its displacement extrema.
  const scenes = new Map();
  let motion = !reduce.matches, frame = 0, last = 0;
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => { scenes.get(entry.target).visible = entry.isIntersecting; });
    schedule();
  });
  function scene(id, paint, active, finish = () => false) {
    const canvas = $(id);
    scenes.set(canvas, { paint, active, finish, visible:false });
    observer.observe(canvas);
    paint(0);
  }
  const needsFrame = s => (s.visible || s.finish()) && s.active();
  const moving = () => motion && !document.hidden && [...scenes.values()].some(needsFrame);
  function schedule() {
    if (frame || !moving()) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  function tick(now) {
    frame = 0;
    const dt = Math.min((now - last) / 1000, .05);
    for (const s of scenes.values()) {
      if (needsFrame(s)) s.paint(dt);
    }
    if (moving()) {
      last = now;
      frame = requestAnimationFrame(tick);
    }
  }
  function setMotion(value) {
    motion = value;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    if (!motion) {
      if (swing.rate) swing.elapsed = Math.max(swing.elapsed, 2.4);
      if (sand.target) sand.timer = SAND_TIME;
    }
    renderMotion();
    for (const s of scenes.values()) s.paint(0);
    renderSwing();
    renderSand();
    schedule();
  }
  function renderMotion() {
    $('#resMotion').setAttribute('aria-pressed', String(!motion));
    document.body.classList.toggle('res-still', !motion);
  }
  reduce.addEventListener('change', () => setMotion(!reduce.matches));
  document.addEventListener('visibilitychange', () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    schedule();
  });

  const swing = { selected:null, rate:null, result:null, elapsed:0, curveTime:0, revealed:false, tried:new Set() };
  const swingCtx = context('#swingArt'), curveCtx = context('#curveArt');
  function paintSwing(dt) {
    const { rate } = swing;
    const previous = swing.elapsed;
    const curveBefore = swing.curveTime;
    swing.elapsed += dt * 2.4;
    swing.curveTime += dt;
    const angle = rate ? (motion ? M.swingAngle(rate, swing.elapsed) : M.swingResponse(rate)) : 0;
    const push = rate ? (motion ? Math.sin(2 * Math.PI * rate * swing.elapsed) : 1) : swing.selected ? .7 : 0;
    const bound = rate ? M.swingResponse(rate) : 0;
    M.drawSwing(swingCtx, angle, bound, push);
    if (rate && (!dt || curveBefore < .9)) M.drawResponse(curveCtx, swing.tried, rate, motion ? Math.min(1, swing.curveTime / .9) : 1);
    if (previous < 2.4 && swing.elapsed >= 2.4) renderSwing();
  }
  function renderSwing() {
    presses('[data-rate]', ({rate}) => Number(rate) === swing.selected);
    const tested = Boolean(swing.rate) && (!motion || swing.elapsed >= 2.4 || swing.result === 'swingFine' || swing.result === 'swingPeak');
    swing.revealed ||= tested;
    show('#push', Boolean(swing.selected));
    show('#swingReset', Boolean(swing.selected));
    show('#swingKey', Boolean(swing.selected));
    show('[data-rate="0.80"]', swing.revealed);
    show('#swingReveal', swing.revealed);
    const result = swing.rate && !tested && swing.result !== 'swingPicked' ? 'swingRunning' : swing.result;
    put('#swingStatus', result ? tr(result) : '');
    if (swing.rate) {
      put('#curveValue', tr('curve', { f:swing.rate.toFixed(2), a:Math.round(M.swingResponse(swing.rate)) }));
      put('#fineRateValue', hz(swing.rate, 2));
      $('#fineRate').setAttribute('aria-valuetext', hz(swing.rate, 2));
    }
  }
  function runSwing(rate, result, record) {
    if (record) swing.tried.add(rate);
    if (!swing.rate) swing.curveTime = 0;
    swing.rate = rate;
    swing.elapsed = 0;
    swing.result = result;
    $('#fineRate').value = rate;
    renderSwing();
    paintSwing(0);
    schedule();
  }

  const wave = { n:1, tube:false, phase:1, active:false, explored:false, guess:null };
  const waveCtx = context('#waveArt');
  const waveMode = () => wave.tube ? 2 * wave.n - 1 : wave.n;
  const waveFrequency = () => 110 * waveMode();
  function paintWave(dt) {
    wave.phase += dt * 4;
    M.drawWave(waveCtx, waveMode(), wave.tube, motion ? Math.sin(wave.phase) : .92, wave.explored);
  }
  function renderWave() {
    put('#harmonicValue', hz(waveFrequency()));
    $('#harmonic').setAttribute('aria-valuetext', hz(waveFrequency()));
    $('#waveTube').setAttribute('aria-pressed', String(wave.tube));
    presses('[data-wave-guess]', ({waveGuess}) => waveGuess === wave.guess);
    show('#waveGuess', !wave.explored);
    show('#wavePrompt', !wave.explored);
    show('#waveTest', Boolean(wave.guess) && !wave.explored);
    show('#waveReset', Boolean(wave.guess));
    show('#waveKey', wave.explored);
    show('#waveReveal', wave.explored);
    put('#waveMedium', tr(wave.tube ? 'tubeHint' : 'stringHint'));
    put('#waveCap', tr(wave.tube ? 'tubeCaption' : 'waveCaption'));
    const result = wave.tube ? 'tubeLoops' : wave.explored ?
      (wave.n === 1 ? 'waveStart' : wave.n === 2 ? (wave.guess === 'still' ? 'waveRight' : 'waveCheck') : 'waveLoops') :
      (wave.guess ? 'waveReady' : null);
    put('#waveStatus', result ? tr(result) : '');
  }
  function changeWave() {
    wave.active = true;
    wave.phase = 1.2;
    renderWave();
    paintWave(0);
    schedule();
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
  let sound = null;

  const SAND_HZ = [180, 320, 480, 680];
  const SAND_TIME = 1.55;
  const sand = { circle:false, mode:0, start:M.scatter(false, 1280), target:null,
    timer:0, guess:null, status:null, found:new Set() };
  const sandCtx = context('#sandArt');
  function paintSand(dt) {
    const previous = sand.timer;
    sand.timer += dt;
    const progress = sand.target ? (motion ? Math.min(1, sand.timer / SAND_TIME) : 1) : 0;
    M.drawPlate(sandCtx, sand.circle, sand.start, sand.target, progress, sand.timer);
    if (sand.target && previous < SAND_TIME && sand.timer >= SAND_TIME) renderSand();
  }
  function renderSand() {
    const settled = Boolean(sand.target) && (!motion || sand.timer >= SAND_TIME);
    if (settled) sand.found.add(String(sand.circle) + sand.mode);
    show('#sandOptions', settled || sand.found.size > 0);
    show('#sandStart', Boolean(sand.guess));
    show('#sandReset', Boolean(sand.guess));
    show('#sandGuess', !sand.target);
    show('#sandPrompt', !sand.target);
    presses('[data-sand-guess]', ({sandGuess}) => sandGuess === sand.guess);
    presses('[data-shape]', ({shape}) => shape === (sand.circle ? 'circle' : 'square'));
    put('#sandStatus', sand.status ? tr(sand.target && !settled ? 'sandRunning' : sand.status) : '');
    put('#sandValue', hz(SAND_HZ[sand.mode]));
    $('#sandFrequency').setAttribute('aria-valuetext', hz(SAND_HZ[sand.mode]));
    const n = sand.found.size;
    put('#sandCount', n >= 3 ? tr('sandDone') : n ? tr('sandCount', {n}) : '');
  }
  function stirSand(status) {
    sand.start = M.scatter(sand.circle, 1280);
    sand.target = M.settle(sand.circle, sand.mode, sand.start);
    sand.timer = motion ? .055 : SAND_TIME;
    sand.status = status;
    renderSand();
    paintSand(0);
    schedule();
  }

  const tower = { attached:false, phase:1.0, tune:.40, started:false, guess:null,
    status:null, response:M.towerResponse(.40,false) };
  const towerCtx = context('#towerArt');
  const centimeters = (z, lang = Lab.lang) => Math.hypot(...z).toFixed(1) + (lang === 'zh' ? ' 厘米' : ' cm');
  function paintTower(dt) {
    tower.phase += dt * 2 * Math.PI * .40;
    M.drawTowers(towerCtx, tower.response, tower.attached, tower.phase, !motion);
  }
  function renderTower() {
    presses('[data-tower-guess]', ({towerGuess}) => towerGuess === tower.guess);
    show('#towerOptions', tower.attached);
    show('#damperWhy', tower.attached);
    show('#towerGuess', !tower.attached);
    show('#towerPrompt', !tower.attached);
    show('#damper', Boolean(tower.guess) && !tower.attached);
    show('#towerReset', Boolean(tower.guess));
    show('#towerReadout', tower.attached);
    put('#towerLegend', tr(tower.attached ? 'towerOn' : 'towerOff'));
    put('#towerStatus', tower.status ? tr(tower.status) : '');
    put('#towerValue', hz(tower.tune, 2));
    $('#towerTune').setAttribute('aria-valuetext', hz(tower.tune, 2));
    put('#swayLeft', centimeters(tower.response.left));
    put('#swayRight', centimeters(tower.response.right));
  }
  function changeTower() {
    tower.response = M.towerResponse(tower.tune, tower.attached);
    renderTower();
    paintTower(0);
    schedule();
  }

  let energyGuess = null, energyChanged = false;
  function renderEnergy() {
    const a = Number($('#energy').value);
    presses('[data-energy-guess]', ({energyGuess: choice}) => choice === energyGuess);
    show('#energyPlay', Boolean(energyGuess));
    put('#energyValue', a + (Lab.lang === 'zh' ? ' 厘米' : ' cm'));
    $('#energy').setAttribute('aria-valuetext', $('#energyValue').textContent);
    $('#energyBar').style.setProperty('--units', a ** 2);
    put('#energyResult', energyChanged ? tr('energy', { a, n:a ** 2 }) : energyGuess ? tr(energyGuess === '4' ? 'energyYes' : 'energyWhy') : '');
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
    renderMotion();
    renderSwing();
    renderWave();
    renderSand();
    renderTower();
    renderEnergy();
    renderAudioStatus();
    put('#soundStatus', sound ? tr(sound) : '');
    $$('[data-alt-zh]').forEach(img => {
      img.dataset.altEn ||= img.alt;
      img.alt = Lab.lang === 'zh' ? img.dataset.altZh : img.dataset.altEn;
    });
    $$('.res-screen').forEach(details => {
      const frame = $('iframe', details);
      if (frame) localizeVideo(frame, details);
    });
  }

  function wire() {
    $('#resMotion').addEventListener('click', () => setMotion(!motion));
    $$('.res-screen').forEach(details => {
      // Local files cannot send a site referrer. Their direct watch links stay available.
      if (location.protocol === 'file:') details.hidden = true;
      details.addEventListener('toggle', () => updateVideo(details));
    });
    actions('[data-rate]', ({ rate }) => {
      swing.selected = Number(rate);
      swing.result = 'swingPicked';
      renderSwing();
      if (!swing.rate) M.drawSwing(swingCtx, 0, 0, 1);
    });
    $('#push').addEventListener('click', () => {
      const rate = swing.selected;
      runSwing(rate, rate === .55 ? 'swingNear' : rate < .55 ? 'swingSlow' : 'swingFast', true);
    });
    $('#fineRate').addEventListener('input', e => {
      const rate = Number(e.target.value);
      runSwing(rate, rate === .54 ? 'swingPeak' : 'swingFine', false);
    });
    $('#swingReset').addEventListener('click', () => {
      Object.assign(swing, { selected:null, rate:null, result:null, elapsed:0, curveTime:0, revealed:false });
      swing.tried.clear();
      $('#swingExplore').open = false;
      $('#fineRate').value = '.55';
      renderSwing();
      paintSwing(0);
      focus('[data-rate]');
    });
    actions('[data-wave-guess]', ({ waveGuess }) => {
      wave.guess = waveGuess;
      changeWave();
    });
    $('#waveTest').addEventListener('click', () => {
      wave.n = 2;
      wave.explored = true;
      $('#harmonic').value = '2';
      changeWave();
      focus('#tone');
    });
    $('#harmonic').addEventListener('input', e => {
      stopTone();
      wave.n = Number(e.target.value);
      changeWave();
    });
    $('#waveTube').addEventListener('click', () => {
      stopTone();
      wave.tube = !wave.tube;
      wave.n = wave.tube ? 1 : 2;
      $('#harmonic').value = wave.n;
      changeWave();
    });
    $('#tone').addEventListener('click', () => {
      changeWave();
      playTone([[waveFrequency(),1]], .55, 'tone');
    });
    $('#waveReset').addEventListener('click', () => {
      stopTone();
      Object.assign(wave, { n:1, tube:false, phase:1, active:false, explored:false, guess:null });
      $('#harmonic').value = '2';
      $('#waveOptions').open = false;
      renderWave();
      paintWave(0);
      focus('[data-wave-guess]');
    });
    actions('[data-energy-guess]', ({energyGuess: choice}) => {
      energyGuess = choice;
      energyChanged = false;
      $('#energy').value = '2';
      renderEnergy();
    });
    $('#energy').addEventListener('input', () => {
      energyChanged = true;
      renderEnergy();
    });
    $('#energyReset').addEventListener('click', () => {
      energyGuess = null;
      energyChanged = false;
      $('#energy').value = '2';
      $('#energyOptions').open = false;
      renderEnergy();
      focus('[data-energy-guess]');
    });
    actions('[data-sound]', ({ sound:key }) => {
      sound = key;
      soundError = false;
      presses('[data-sound]', ({sound: selected}) => selected === key);
      put('#soundStatus', tr(key));
      show('#soundPicture', true);
      show('#soundMore', true);
      show('[data-sound="voice"]', true);
      const { partials, length } = timbres[key];
      const maxFrequency = partials.at(-1)[0];
      $('#soundBars').replaceChildren(...partials.map(([frequency, strength]) => {
        const bar = document.createElement('i');
        bar.style.setProperty('--strength', strength);
        bar.style.left = frequency / maxFrequency * 92 + '%';
        return bar;
      }));
      playTone(partials, length, 'sound');
    });
    actions('[data-sand-guess]', ({ sandGuess }) => {
      sand.guess = sandGuess;
      sand.status = 'sandReady';
      renderSand();
      paintSand(0);
    });
    $('#sandStart').addEventListener('click', () => {
      stirSand(sand.target ? sand.status : sand.guess === 'still' ? 'sandYes' : 'sandWhy');
    });
    actions('[data-shape]', ({ shape }) => {
      const circle = shape === 'circle';
      if (sand.circle !== circle) {
        sand.circle = circle;
        stirSand('sandChange');
      }
    });
    $('#sandFrequency').addEventListener('input', e => {
      sand.mode = Number(e.target.value);
      stirSand('sandChange');
    });
    $('#sandReset').addEventListener('click', () => {
      Object.assign(sand, { circle:false, mode:0, start:M.scatter(false,1280), target:null,
        timer:0, guess:null, status:null });
      sand.found.clear();
      $('#sandOptions').open = false;
      $('#sandFrequency').value = '0';
      renderSand();
      paintSand(0);
      focus('[data-sand-guess]');
    });
    actions('[data-tower-guess]', ({ towerGuess }) => {
      tower.guess = towerGuess;
      tower.started = true;
      tower.status = 'towerReady';
      renderTower();
      schedule();
    });
    $('#damper').addEventListener('click', () => {
      tower.attached = true;
      tower.started = true;
      tower.status = tower.guess === 'less' ? 'towerYes' : 'towerWhy';
      changeTower();
      focus('#towerOptions summary');
    });
    $('#towerTune').addEventListener('input', e => {
      tower.tune = Number(e.target.value);
      const { right } = M.towerResponse(tower.tune, true);
      tower.status = Math.hypot(...right) < 3 ? 'towerGood' : 'towerTry';
      changeTower();
    });
    $('#towerReset').addEventListener('click', () => {
      Object.assign(tower, { attached:false, started:false, phase:1.0, tune:.40, guess:null, status:null });
      $('#towerOptions').open = false;
      $('#towerTune').value = '.40';
      changeTower();
      focus('[data-tower-guess]');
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

  // Gather collapsed text and every possible readout in both languages.
  const localized = [
    ...$$('main [data-zh], .res-hero [data-zh]').map(el => pair(el.textContent.trim(), el.dataset.zh)),
    ...$$('[data-alt-zh]').map(el => pair(el.alt, el.dataset.altZh)),
    ...$$('[data-video]').map(el => pair(el.dataset.videoEn, el.dataset.videoZh)),
    ...$$('[data-nav]').map(el => pair(el.dataset.nav, el.dataset.navZh)),
    pair('Resonance Patterns in sand and bridges that dance', '共振 沙子画出的图案与会“跳舞”的桥'),
    pair('Full screen', '全屏'),
    pair('Exit full screen', '退出全屏'),
    ...Object.values(quizUI)
  ];
  const spoken = phrase => phrase.replace(/[♫★]+/g, '').trim();
  function dynamicSpeech(lang) {
    const values = [];
    for (let i = 25; i <= 95; i++) {
      const f = i / 100;
      values.push(Lab.fmt(copy.curve[lang], { f:f.toFixed(2), a:Math.round(M.swingResponse(f)) }), hz(f,2));
    }
    for (let i = 20; i <= 70; i++) {
      const f = i / 100;
      values.push(hz(f,2), centimeters(M.towerResponse(f,true).right, lang));
    }
    values.push(centimeters(M.towerResponse(.40,false).left, lang));
    for (let i = 1; i <= 6; i++) values.push(hz(i * 110), hz((2*i-1)*110));
    for (let i = 1; i <= 4; i++) values.push(Lab.fmt(copy.energy[lang], {a:i, n:i**2}), i + (lang === 'zh' ? ' 厘米' : ' cm'));
    for (let i = 0; i <= 10; i++) {
      if (i) values.push(lang === 'zh' ? `第 ${i} 题 / 共 10 题` : `Question ${i} of 10`);
      values.push(lang === 'zh' ? `完成！你答对了 ${i} / 10 题。` : `Finished! You got ${i} of 10 right.`);
    }
    values.push(Lab.fmt(copy.sandCount[lang], {n:1}), Lab.fmt(copy.sandCount[lang], {n:2}), ...SAND_HZ.map(f => hz(f)));
    return values.map(t => [t,lang]);
  }
  Lab.readAll(() => {
    const fixedNumbers = $$('.res-y-axis span,.res-x-axis span').map(el => pair(el.textContent, el.textContent));
    const states = Object.values(copy).filter(item => !item.en.includes('{'));
    const rows = [...speechRows([...localized, ...fixedNumbers, ...states]), ...['en','zh'].flatMap(dynamicSpeech)];
    return rows.map(([phrase,lang]) => [spoken(phrase),lang]);
  });

  Lab.ready(() => {
    scene('#swingArt', paintSwing, () => Boolean(swing.rate), () => swing.elapsed < 2.4 || swing.curveTime < .9);
    scene('#waveArt', paintWave, () => wave.active);
    scene('#sandArt', paintSand, () => Boolean(sand.target) && sand.timer < SAND_TIME, () => true);
    scene('#towerArt', paintTower, () => tower.started);
    wire();
    Lab.onLang(renderLanguage);
    const quizHost = $('#quiz');
    Lab.quiz(quizHost, quiz, { count:10 });
    $('.feedback', quizHost).setAttribute('role', 'status');
    $('.qtext', quizHost).tabIndex = -1;
    quizHost.addEventListener('click', e => {
      if (e.target.matches('.opt')) focus('#quiz .qnext');
      if (e.target.matches('.qnext')) focus('#quiz .qtext');
    });
  });
})();
