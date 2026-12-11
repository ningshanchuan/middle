(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const all = selector => [...document.querySelectorAll(selector)];
  const {ranges, clamp} = SynthPlots;
  const pitch = SynthAudio.pitch;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pairs = [];
  const o = (en, zh) => {
    const item = {en, zh};
    pairs.push(item);
    return item;
  };
  const flat = items => items.flatMap(({en, zh}) => [[en, 'en'], [zh, 'zh']]);
  const t = item => Lab.L(item);
  const lastText = new WeakMap();
  function put(element, item) {
    const value = t(item);
    if (lastText.get(element) !== value) {
      element.textContent = value;
      lastText.set(element, value);
    }
  }

  const waves = {
    sine:     {name:o('Sine', '正弦波'), line:'M1 10 Q8 -5 16 10 T31 10'},
    triangle: {name:o('Triangle', '三角波'), line:'M1 10 L8 2 L23 18 L31 10'},
    square:   {name:o('Square', '方波'), line:'M1 16 L1 4 L16 4 L16 16 L31 16 L31 4'},
    sawtooth: {name:o('Saw', '锯齿波'), line:'M1 17 L16 3 L16 17 L31 3'}
  };
  const waveIcon = wave => '<svg aria-hidden="true" class="wave-icon" viewBox="0 0 32 20"><path d="' + waves[wave].line + '"/></svg>';
  const steps = [o('Wave', '波形'), o('Shape', '包络'), o('Filter', '滤波'), o('Effects', '效果')];
  const params = {
    a:o('Attack', '起音'), d:o('Decay', '衰减'), s:o('Sustain level', '延音电平'), r:o('Release', '释音')
  };
  const handleLabels = [
    o('Attack: time from silence to peak', '起音：从无声到最响的时间'),
    o('Decay and sustain: left or right changes time, up or down changes level', '衰减和延音：左右键调时间，上下键调响度'),
    o('Release: time to fade after letting go', '释音：松键后声音渐渐消失的时间')
  ];
  const seconds = o('s', '秒'), milliseconds = o('ms', '毫秒'), hertz = o('Hz', '赫兹');
  const defaultPatch = {source:'basic', wave:'sine', a:.025, d:.18, s:.72, r:.17, cutoff:9000, echo:false, reverb:false};
  const defaults = {
    flute:{name:o('Flute', '长笛'), icon:'≋', patch:{wave:'sine', a:.24, d:.29, s:.78, r:.32, cutoff:3100}, note:o('A gentle swell and a strong low component give it a breathy shape.', '起音缓缓增强，低频成分突出，听起来像吹奏。')},
    organ:{name:o('Organ', '风琴'), icon:'▥', patch:{wave:'sine', a:.025, d:.12, s:.93, r:.15, cutoff:4500}, note:o('Several tones sound together. The level stays high while you hold the key.', '几个频率的声音同时响起。按住键，声音就持续。')},
    pluck:{name:o('Guzheng-like pluck', '古筝风格拨弦'), icon:'⌁', patch:{wave:'sawtooth', a:.015, d:.55, s:.46, r:.48, cutoff:5600}, note:o('A tiny burst of noise repeats and softens, like a vibrating string.', '一小段噪声反复循环，渐渐变柔，模拟琴弦振动。')},
    bell:{name:o('Bell', '钟声'), icon:'◈', patch:{wave:'sine', a:.015, d:.62, s:.46, r:1.25, reverb:true}, note:o('Several frequencies ring together. Their ratios give this sound its metallic edge.', '几个频率一起振响。它们的比例让声音带有金属质感。')},
    laser:{name:o('Laser', '激光音效'), icon:'↘', patch:{wave:'sawtooth', a:.015, d:.28, s:0, r:.09, cutoff:4400}, note:o('The pitch dives. A saw wave gives the swoop a buzzy edge.', '音高快速下滑。锯齿波让它带一点嗡嗡声。')},
    coin:{name:o('Coin pickup', '捡金币音效'), icon:'✦', patch:{wave:'square', a:.015, d:.24, s:0, r:.11, cutoff:5100}, note:o('A square wave jumps upward in pitch for a retro game sound.', '方波的音高突然跳高，听起来像复古游戏音效。')}
  };
  const presets = Object.entries(defaults);
  const recipe = id => ({...defaultPatch, ...defaults[id].patch, source:id});
  const basicName = o('Custom sound', '自制音色');
  const presetIntro = o('Try the same key with several sounds.', '用不同音色弹同一个键。');
  const audioUnavailable = o('Audio is unavailable here. You can still play and compare the shapes.', '当前无法播放声音，你仍然可以弹奏并比较图形。');
  const muteText = [o('Mute', '静音'), o('Unmute', '取消静音')];
  const motionText = [o('Pause display', '暂停动画'), o('Resume display', '继续动画')];
  const reducedText = o('Motion reduced', '已减少动画');
  const screenMode = [o('Signal model', '信号模型'), o('Live signal', '实时信号')];
  const controlLabel = o('Sound controls', '声音控制');
  const caseControlLabel = o('Sound comparisons', '音色对照');
  const signalPaths = o('Sound paths', '声音的传播路径');
  const playComparison = o('▶ Play both', '▶ 依次播放');
  const stopComparison = o('■ Stop comparison', '■ 停止对比');
  const comparisons = [
    {
      kind:'wave', duration:.4, gap:.66,
      labels:[waves.sine.name, waves.square.name], samples:[{wave:'sine'}, {wave:'square'}],
      caption:o('Both waves repeat at the same rate. Their shapes differ because the square wave adds higher frequencies.', '两种波形重复得一样快。方波有额外的高频成分，所以形状不同。')
    },
    {
      kind:'a', duration:.78, gap:1.02,
      labels:[o('Quick rise', '快速变响'), o('Slow rise', '慢慢变响')],
      samples:[{a:.025, r:.12}, {a:.58, r:.12}],
      caption:o('Follow each line from the left. A slower rise can sound like the start of a breath.', '沿着线从左往右看。缓缓变响的开头，就像轻轻吹出一个音。')
    },
    {
      kind:'cutoff', duration:.48, gap:.72,
      labels:[o('Open filter', '较高的截止频率'), o('Closed filter', '较低的截止频率')],
      samples:[{wave:'sawtooth', cutoff:9000}, {wave:'sawtooth', cutoff:510}],
      caption:o('The less bright sound has shorter bars on the right. The filter reduces those higher frequencies.', '柔和的声音在右侧的柱子较矮。滤波器削弱了那些高频成分。')
    },
    {
      kind:'effects', duration:.13, gap:1.32,
      labels:[o('Echo', '回声'), o('Reverb', '混响')],
      samples:[{echo:true, r:.065}, {reverb:true, r:.065}],
      caption:o('Look for separate echo peaks and the smoother tail of reverb.', '回声是一个个分开的峰，混响是一段连续淡出的余音。')
    }
  ];
  const instrumentComparison = {
    kind:'tail', duration:1.32, gap:1.86,
    labels:[o('Guzheng-like pluck', '古筝风格拨弦'), o('Held synth note', '按住的合成器音')],
    samples:[recipe('pluck'), recipe('organ')],
    caption:o('Try both models. Watch the pluck fade while the held note stays strong.', '试听这两种模拟音色。拨弦声渐渐变弱，按住的合成器音仍然响亮。')
  };
  const notes = [
    ['C','A'], ['C♯','W'], ['D','S'], ['D♯','E'], ['E','D'], ['F','F'], ['F♯','T'],
    ['G','G'], ['G♯','Y'], ['A','H'], ['A♯','U'], ['B','J']
  ].map(([note, key], i) => ({
    midi:60+i, note, key, name:o(note + '4', note + '4'),
    aria:o(note.replace('♯', ' sharp') + ' 4, computer key ' + key,
      note.replace(/^([A-G])♯/, '升 $1') + ' 4，电脑键 ' + key)
  }));
  const shortcut = new Map(notes.map(note => [note.key.toLowerCase(), note]));
  const keyButtons = new Map(notes.map(note => [note.midi, []]));
  const down = new Map();
  let patch = recipe('bell'), lastNote = 60, presetId = 'bell', selected = 0;
  let monitorUntil = 0, monitorFrame = 0, screenLive = false, studioVisible = true, motionPaused = false;
  let activeComparison = null;
  const engine = new SynthAudio(() => {
    put($('audioStatus'), audioUnavailable);
    put($('loopAudioStatus'), audioUnavailable);
    put($('detectiveAudioStatus'), audioUnavailable);
  });

  function button(label, data, value) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'instrument-btn';
    el.dataset[data] = value;
    el.textContent = t(label);
    return el;
  }

  function renderSteps() {
    all('#synthSteps button').forEach((el, i) => {
      put(el, steps[i]);
      el.setAttribute('aria-pressed', String(i === selected));
    });
    all('[data-panel],[data-guide]').forEach(el => {
      el.hidden = +(el.dataset.panel ?? el.dataset.guide) !== selected;
    });
  }

  function goPanel(i) {
    cancelComparison();
    selected = i;
    renderSteps();
    renderComparison($('studioTrial'), comparisons[i]);
    drawControls();
  }

  function drawComparison(host) {
    const {kind, labels, samples, caption} = host.comparison;
    const playButton = host.querySelector('button');
    const playing = activeComparison?.host === host;
    put(playButton, playing ? stopComparison : playComparison);
    put(host.querySelector('.comparison-caption'), caption);
    put(host.querySelector('.comparison-status'), playing ? labels[activeComparison.part] : '');
    host.querySelectorAll('figure').forEach((figure, i) => {
      put(figure.querySelector('figcaption'), labels[i]);
      figure.classList.toggle('is-playing', playing && activeComparison.part === i);
      SynthPlots.clue(figure.querySelector('canvas'), kind, {...defaultPatch, ...samples[i]}, pitch(60));
    });
  }

  function cancelComparison() {
    if (!activeComparison) return;
    const {host, later, finish} = activeComparison;
    activeComparison = null;
    clearTimeout(later);
    clearTimeout(finish);
    engine.stop('comparison');
    drawComparison(host);
  }

  function playComparisonPair(host) {
    if (activeComparison?.host === host) {
      cancelComparison();
      return;
    }
    cancelComparison();
    const {gap, duration, samples} = host.comparison;
    const hasAudio = engine.enable();
    const play = part => {
      if (hasAudio) engine.voice(60, {...defaultPatch, ...samples[part]}, {group:'comparison', duration});
      activeComparison.part = part;
      drawComparison(host);
    };
    const later = setTimeout(() => play(1), gap * 1000);
    const finish = setTimeout(() => {
      activeComparison = null;
      drawComparison(host);
    }, (gap + duration + .15) * 1000);
    activeComparison = {host, later, finish, part:0};
    play(0);
  }

  function renderComparison(host, comparison) {
    host.comparison = comparison;
    if (!host.firstChild) {
      const captionId = host.id + 'Caption';
      const figures = [0, 1].map(i =>
        '<figure><canvas role="img" aria-labelledby="' + host.id + 'Sample' + i + ' ' + captionId +
        '"></canvas><figcaption id="' + host.id + 'Sample' + i + '"></figcaption></figure>').join('');
      host.innerHTML = '<div class="comparison-plots">' + figures + '</div><p class="comparison-caption" id="' +
        captionId + '"></p><div class="synth-actions"><button type="button" class="instrument-btn"></button>' +
        '<p class="comparison-status" role="status"></p></div>';
      host.querySelector('button').onclick = () => playComparisonPair(host);
    }
    drawComparison(host);
  }

  const cutoffOf = raw => 220 * (9000 / 220) ** (raw / 100);
  const rawCutoff = hz => Math.round(100 * Math.log(hz / 220) / Math.log(9000 / 220));
  function showValue(key, value) {
    if (key === 's') return Math.round(value * 100) + '%';
    if (key === 'a') return Math.round(value * 1000) + ' ' + t(milliseconds);
    return value.toFixed(2) + ' ' + t(seconds);
  }
  const hzText = value => Math.round(value).toLocaleString(Lab.lang === 'zh' ? 'zh-CN' : 'en-US') + ' ' + t(hertz);
  function formatRange(input, output, value) {
    output.value = value;
    input.setAttribute('aria-valuetext', value);
  }

  function drawControls() {
    const cutoff = rawCutoff(patch.cutoff);
    $('cutoffRange').value = cutoff;
    $('cutoffDial').style.setProperty('--turn', (-135 + 2.7 * cutoff) + 'deg');
    formatRange($('cutoffRange'), $('cutoffValue'), hzText(patch.cutoff));
    const handles = all('[data-handle]');
    const values = [showValue('a',patch.a), showValue('d',patch.d) + ', ' + showValue('s',patch.s), showValue('r',patch.r)];
    handles.forEach((el, i) => el.setAttribute('aria-label', t(handleLabels[i]) + '. ' + values[i]));
    for (const key of Object.keys(params)) {
      const input = $('env-' + key);
      input.value = patch[key];
      formatRange(input, $('envValue-' + key), showValue(key, patch[key]));
    }
    if (selected === 1) SynthPlots.envelope($('envelopeCanvas'), patch, handles);
    if (selected === 3) SynthPlots.clue($('effectCanvas'), 'effects', patch, pitch(lastNote));
    all('#waveChoices button').forEach(el => el.setAttribute('aria-pressed', String(patch.source === 'basic' && el.dataset.wave === patch.wave)));
    all('[data-effect]').forEach(el => el.setAttribute('aria-pressed', String(patch[el.dataset.effect])));
    all('#presetChoices button').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.preset === presetId)));
    put($('presetTip'), presetId ? defaults[presetId].note : presetIntro);
    put($('screenPatch'), patch.source === 'basic' ? basicName : defaults[patch.source].name);
  }

  function changePatch(change, clearPreset = true) {
    Object.assign(patch, change);
    if (clearPreset) presetId = null;
    for (const voice of engine.voices) {
      if (voice.group === 'keys' || voice.group === 'preview') voice.update(patch);
    }
    drawControls();
    updateMonitors();
  }

  function renderNote() {
    put($('noteName'), notes[lastNote - 60].name);
    put($('noteHz'), hzText(pitch(lastNote)));
  }

  function updateMonitors(now = performance.now()) {
    cancelAnimationFrame(monitorFrame);
    if (!studioVisible || document.hidden) return;
    const held = engine.ctx && [...down.values()].some(key => key.voice && engine.time() < key.voice.at + 7);
    const motion = !reduced.matches && !motionPaused;
    screenLive = !!(motion && !engine.muted && engine.ctx?.state === 'running' &&
      (now < monitorUntil || held));
    put($('signalMode'), screenMode[Number(screenLive)]);
    const phase = motion && !screenLive ? now / 1850 : 0;
    SynthPlots.monitors($('scope'), $('spectrum'), patch, pitch(lastNote), engine, screenLive, patch.s, phase);
    monitorFrame = motion ? requestAnimationFrame(updateMonitors) : 0;
  }

  function drawMotionControl() {
    const paused = motionPaused || reduced.matches;
    const control = $('scopeMotion');
    put(control, reduced.matches ? reducedText : motionText[Number(paused)]);
    control.setAttribute('aria-pressed', String(paused));
    control.disabled = reduced.matches;
  }

  function showNote(midi, secondsSounding) {
    lastNote = midi;
    monitorUntil = performance.now() + secondsSounding * 1000;
    renderNote();
    updateMonitors();
  }

  function refreshKeys(midi) {
    const held = [...down.values()].some(key => key.midi === midi);
    for (const el of keyButtons.get(midi)) el.classList.toggle('is-held', held);
  }

  function playKey(token, note, duration) {
    if (down.has(token)) return;
    cancelComparison();
    const voice = engine.enable() ? engine.voice(note.midi, patch, {group:'keys', duration}) : null;
    const event = recordNote(note.midi, duration);
    down.set(token, {midi:note.midi, voice:duration == null ? voice : null, event});
    if (duration != null) setTimeout(() => releaseKey(token), duration * 1000);
    refreshKeys(note.midi);
    showNote(note.midi, duration == null ? .24 : duration + patch.r + .18);
  }

  function releaseKey(token) {
    const key = down.get(token);
    if (!key) return;
    down.delete(token);
    if (key.voice && engine.time() < key.voice.at + 6.9) key.voice.end();
    if (key.event && key.event.duration == null) finishNote(key.event);
    refreshKeys(key.midi);
    if (key.voice) monitorUntil = performance.now() + (patch.r + (patch.echo || patch.reverb ? .8 : .13)) * 1000;
    updateMonitors();
  }

  function preview(sound, group = 'preview', midi = 60, duration = .86) {
    cancelComparison();
    if (engine.enable()) {
      engine.stop(group === 'detective' ? 'detective' : 'preview');
      engine.voice(midi, sound, {group, duration});
    }
    if (group === 'preview') showNote(midi, duration + sound.r + (sound.echo || sound.reverb ? .8 : .12));
  }

  function resetPatch() {
    for (const key of [...down.keys()]) releaseKey(key);
    engine.stop('keys');
    engine.stop('preview');
    patch = recipe('bell');
    presetId = 'bell';
    goPanel(0);
    showNote(60, 0);
  }

  function choosePreset(id) {
    presetId = id;
    changePatch(recipe(id), false);
    preview(patch, 'preview', lastNote, id === 'laser' || id === 'coin' ? .32 : .76);
  }

  function piano(host) {
    let white = 0;
    for (const note of notes) {
      const black = note.note.includes('♯');
      const key = document.createElement('button');
      key.type = 'button';
      key.className = 'synth-key ' + (black ? 'black' : 'white');
      key.dataset.midi = note.midi;
      if (black) key.style.setProperty('--key-position', white);
      else white++;
      key.innerHTML = '<b></b><small aria-hidden="true">' + note.key + '</small>';
      let lastPointer = -Infinity;
      key.onpointerdown = e => {
        if (e.button !== 0) return;
        lastPointer = performance.now();
        e.preventDefault();
        key.focus({preventScroll:true});
        key.setPointerCapture(e.pointerId);
        playKey('pointer' + e.pointerId, note);
      };
      key.onpointerup = key.onpointercancel = key.onlostpointercapture = e => {
        lastPointer = performance.now();
        releaseKey('pointer' + e.pointerId);
      };
      key.onclick = e => {
        // Touch browsers can emit a zero-detail click after the note's pointer events.
        if (e.detail === 0 && !e.pointerType && !e.sourceCapabilities?.firesTouchEvents &&
          performance.now() - lastPointer > 350) playKey(Symbol(), note, .32);
      };
      host.append(key);
      keyButtons.get(note.midi).push(key);
    }
  }

  function setupStudio() {
    steps.forEach((step, i) => {
      const el = button(step, 'step', i);
      el.onclick = () => goPanel(i);
      $('synthSteps').append(el);
    });
    for (const [wave, data] of Object.entries(waves)) {
      const el = button(data.name, 'wave', wave);
      el.innerHTML = waveIcon(wave) + '<span></span>';
      el.onclick = () => {
        changePatch({wave, source:'basic'});
        preview(patch, 'preview', lastNote, .45);
      };
      $('waveChoices').append(el);
    }
    for (const [id, item] of presets) {
      const el = button(item.name, 'preset', id);
      el.innerHTML = '<span aria-hidden="true">' + item.icon + '</span><span></span>';
      el.onclick = () => choosePreset(id);
      $('presetChoices').append(el);
    }
    for (const [key, config] of Object.entries(ranges)) {
      const row = document.createElement('label');
      row.htmlFor = 'env-' + key;
      row.innerHTML = '<span id="envLabel-' + key + '"></span><output id="envValue-' + key + '" for="env-' + key +
        '"></output><input type="range" id="env-' + key + '" aria-labelledby="envLabel-' + key + '">';
      $('envelopeSliders').append(row);
      const input = $('env-' + key);
      for (const prop of ['min','max','step']) input[prop] = config[prop];
      input.oninput = () => changePatch({[key]:+input.value});
    }

    const patchFromHandle = values => Object.fromEntries(Object.entries(values).map(([key, value]) => {
      const {min, max, step} = ranges[key];
      return [key, clamp(+((Math.round((value - min) / step) * step + min).toFixed(3)), min, max)];
    }));
    let envelopeDrag = null;
    all('[data-handle]').forEach(el => {
      const handle = el.dataset.handle;
      el.onpointerdown = e => {
        if (e.button !== 0) return;
        e.preventDefault();
        el.focus({preventScroll:true});
        el.setPointerCapture(e.pointerId);
        envelopeDrag = {handle, id:e.pointerId};
      };
      el.onkeydown = e => {
        const move = {ArrowLeft:-1, ArrowDown:-1, ArrowRight:1, ArrowUp:1}[e.key];
        if (!move) return;
        e.preventDefault();
        const key = handle !== 'ds' ? handle : (e.key === 'ArrowDown' || e.key === 'ArrowUp' ? 's' : 'd');
        changePatch(patchFromHandle({[key]:patch[key] + move * ranges[key].step * (e.shiftKey ? 10 : 4)}));
      };
      el.onlostpointercapture = () => { envelopeDrag = null; };
    });

    $('cutoffRange').oninput = e => changePatch({cutoff:cutoffOf(+e.target.value)});
    const dial = $('cutoffDial');
    let dialStart = null;
    dial.onpointerdown = e => {
      if (e.button !== 0) return;
      e.preventDefault();
      dial.setPointerCapture(e.pointerId);
      dialStart = {id:e.pointerId, x:e.clientX, y:e.clientY, value:rawCutoff(patch.cutoff)};
    };
    dial.onlostpointercapture = () => { dialStart = null; };
    document.addEventListener('pointermove', e => {
      if (e.pointerId === envelopeDrag?.id) {
        const delta = SynthPlots.dragEnvelope(envelopeDrag.handle,
          $('envelopeCanvas').getBoundingClientRect(), patch, e.clientX, e.clientY);
        changePatch(patchFromHandle(delta));
      }
      if (e.pointerId === dialStart?.id) {
        const travel = (e.clientX - dialStart.x + dialStart.y - e.clientY) * .66;
        changePatch({cutoff:cutoffOf(clamp(Math.round(dialStart.value + travel), 0, 100))});
      }
    });
    const endPointer = e => {
      if (e.pointerId === envelopeDrag?.id) envelopeDrag = null;
      if (e.pointerId === dialStart?.id) dialStart = null;
      releaseKey('pointer' + e.pointerId);
    };
    document.addEventListener('pointerup', endPointer);
    document.addEventListener('pointercancel', endPointer);
    window.addEventListener('blur', () => { envelopeDrag = dialStart = null; });
    all('[data-effect]').forEach(el => el.onclick = () => changePatch({[el.dataset.effect]:!patch[el.dataset.effect]}));

    $('ringBell').onclick = () => choosePreset('bell');
    $('scopeMotion').onclick = () => {
      motionPaused = !motionPaused;
      drawMotionControl();
      updateMonitors();
    };
    $('synthReset').onclick = resetPatch;
    $('synthMute').onclick = () => {
      engine.mute(!engine.muted);
      put($('synthMute'), muteText[Number(engine.muted)]);
      $('synthMute').setAttribute('aria-pressed', String(engine.muted));
      updateMonitors();
    };
    $('auditionNote').onclick = () => {
      const sound = selected === 3 ? {...patch, a:.015, r:.065} : patch;
      preview(sound, 'preview', lastNote, selected === 3 ? .13 : .92);
    };
    document.querySelector('.comparison-drawer').addEventListener('toggle', () => {
      if (document.querySelector('.comparison-drawer').open) drawComparison($('studioTrial'));
    });
    piano($('mainKeyboard'));
    piano($('loopKeyboard'));
    document.addEventListener('keydown', e => {
      const note = shortcut.get(e.key.toLowerCase());
      if (!note || e.repeat || e.ctrlKey || e.metaKey || e.altKey ||
        e.target.closest('input,select,textarea,a,[contenteditable],#lab-nav') ||
        (!e.target.closest('#studio,#loop') && e.target !== document.body)) return;
      e.preventDefault();
      playKey('computer' + e.code, note);
    });
    document.addEventListener('keyup', e => releaseKey('computer' + e.code));
  }

  const cases = [
    {
      title:o('Wave', '波形'), heading:o('Change the waveform', '改变波形'), kind:'wave',
      prompt:o('Switch shapes on the same note. Listen for the buzzy edge of the square wave.', '同一个音，换种波形。留意方波带来的嗡嗡声。'),
      clue:o('Look at the corners and the flat stretches of the reference wave.', '看看参考波形的转角和平坦的部分。'),
      target:{wave:'square'}, start:'sine',
      tip:o('Both sounds repeat at the same rate. Try changing their shapes.', '两种声音重复得一样快。试着改变形状。')
    },
    {
      title:o('Swell', '起音'), heading:o('Stretch the swell', '拉长起音'), field:o('Attack time', '起音时间'),
      prompt:o('Slide right for a longer rise. Play your sound to hear that swell.', '向右滑动，声音会更慢变响。再试听自己的音色。'),
      clue:o('Follow the reference line from left to right. It starts with a gradual rise.', '从左往右看参考线。一开始，声音缓缓增强。'),
      kind:'a', target:{wave:'triangle', a:.46}, start:.10, min:.02, max:.65, step:.01,
      tip:o('A longer attack makes the start gentler.', '起音越长，开头越柔和。')
    },
    {
      title:o('Brightness', '明亮度'), heading:o('Sweep the filter', '扫动滤波频率'), field:o('Cutoff frequency', '截止频率'),
      prompt:o('Slide left to shorten the high bars. Play your sound for a mellower tone.', '向左滑动，右侧的高频柱会变矮。试听一下，声音更柔和了。'),
      clue:o('The reference spectrum shows which frequencies are strongest after filtering.', '参考频谱显示滤波后哪些频率成分最强。'),
      kind:'cutoff', target:{wave:'sawtooth', cutoff:cutoffOf(38)}, start:82, min:0, max:100, step:1,
      tip:o('Both sounds start with a saw wave. The filter changes its brightness.', '两种声音都从锯齿波开始。滤波改变它的明亮度。')
    }
  ];
  const earned = cases.map(() => false);
  const guesses = cases.map(item => item.start);
  let caseIndex = 0, lastCaseSample = null;
  const star = o('★ Close match', '★ 找到了相近的音色');
  const timeAxis = o('Time runs left to right.', '时间从左往右。');
  const frequencyAxis = o('Low frequencies on the left, high frequencies on the right.', '左边是低频，右边是高频。');
  const caseListen = [o('Reference sound selected', '已选参考音色'), o('Your sound selected', '已选你的音色')];
  const earnedCases = cases.map(({title}) => o(title.en + ', star earned', title.zh + '，已获得星星'));

  function drawCase() {
    const item = cases[caseIndex];
    SynthPlots.clue($('clueCanvas'), item.kind, {...defaultPatch, ...item.target}, pitch(62));
    SynthPlots.clue($('guessCanvas'), item.kind, guessPatch(), pitch(62));
  }

  function paintGuess() {
    const item = cases[caseIndex];
    const value = guesses[caseIndex];
    all('#guessField [data-guess]').forEach(el => el.setAttribute('aria-pressed', String(value === el.dataset.guess)));
    const range = $('caseRange');
    if (range) {
      range.value = value;
      formatRange(range, $('guessValue'), item.kind === 'a' ? showValue('a', value) : hzText(cutoffOf(value)));
    }
    const target = item.kind === 'cutoff' ? rawCutoff(item.target.cutoff) : item.target[item.kind];
    const gap = item.kind === 'wave' ? Number(value !== target) : Math.abs(value - target) / (item.max - item.min);
    const match = gap <= .1;
    if (match && !earned[caseIndex]) {
      earned[caseIndex] = true;
      renderCaseTabs();
    }
    $('matchFill').style.width = (1 - gap) * 100 + '%';
    put($('matchFeedback'), item.tip);
    put($('caseStar'), match ? star : '');
  }

  function renderCaseTabs() {
    cases.forEach((item, i) => {
      const el = $('case-' + i);
      put(el, t(item.title) + (earned[i] ? ' ★' : ''));
      el.setAttribute('aria-label', t(earned[i] ? earnedCases[i] : item.title));
      el.setAttribute('aria-pressed', String(i === caseIndex));
    });
  }

  function renderCase() {
    renderCaseTabs();
    const item = cases[caseIndex];
    put($('casePrompt'), item.prompt);
    put($('clueCaption'), item.clue);
    put($('caseAxis'), item.kind === 'cutoff' ? frequencyAxis : timeAxis);
    put($('guessHeading'), item.heading);
    $('guessField').replaceChildren();
    if (item.kind === 'wave') {
      const row = document.createElement('div');
      row.className = 'guess-options';
      for (const [id, wave] of Object.entries(waves)) {
        const option = button(wave.name, 'guess', id);
        option.onclick = () => setGuess(id);
        row.append(option);
      }
      $('guessField').append(row);
    } else {
      $('guessField').innerHTML = '<label for="caseRange"><span id="caseLabel"></span><output id="guessValue" for="caseRange"></output></label><input id="caseRange" type="range" aria-labelledby="caseLabel">';
      put($('caseLabel'), item.field);
      const range = $('caseRange');
      for (const prop of ['min','max','step']) range[prop] = item[prop];
      range.oninput = () => setGuess(+range.value);
    }
    paintGuess();
    drawCase();
    drawCaseSample();
  }

  function drawCaseSample() {
    [$('hearTarget'), $('hearGuess')].forEach((el, i) => {
      if (lastCaseSample !== i) el.removeAttribute('aria-current');
      else el.setAttribute('aria-current', 'true');
    });
    put($('caseSample'), lastCaseSample == null ? '' : caseListen[lastCaseSample]);
  }

  function setGuess(value) {
    guesses[caseIndex] = value;
    paintGuess();
    drawCase();
  }

  function guessPatch() {
    const item = cases[caseIndex];
    const value = guesses[caseIndex];
    return {...defaultPatch, ...item.target, [item.kind]:item.kind === 'cutoff' ? cutoffOf(value) : value};
  }

  function setupDetective() {
    cases.forEach((item, i) => {
      const el = button(item.title, 'case', i);
      el.id = 'case-' + i;
      el.onclick = () => {
        engine.stop('detective');
        caseIndex = i;
        lastCaseSample = null;
        renderCase();
      };
      $('caseButtons').append(el);
    });
    const listen = index => {
      lastCaseSample = index;
      drawCaseSample();
      preview(index ? guessPatch() : {...defaultPatch, ...cases[caseIndex].target}, 'detective', 62, .88);
    };
    $('hearTarget').onclick = () => listen(0);
    $('hearGuess').onclick = () => listen(1);
    $('resetGuess').onclick = () => {
      lastCaseSample = null;
      drawCaseSample();
      setGuess(cases[caseIndex].start);
    };
  }

  const beat = .6, loopLength = 16 * beat;
  const example = [[0,60,.78],[2,64,.63],[3.5,67,.61],[5,64,.59],[6,62,.86],
    [8,67,.46],[9,67,.37],[10,69,.52],[11.5,67,.34],[12,64,.51],[13,62,.47],[14,60,1.67]]
    .map(([position, midi, duration]) => ({
      at:position * beat, midi, duration:duration * beat,
      patch:recipe(position < 8 ? 'flute' : 'pluck')
    }));
  let events = [], loopMode = 'idle', loopStart = 0, loopTimer = 0, nextLoopEvent = 0;
  let loopHasAudio = false, loopFrame = 0;
  const loopTexts = {
    empty:o('Example melody preview.', '上方是示例旋律。'),
    armed:o('Start whenever you’re ready. Your first note starts the recording.', '准备好就弹。第一个音会启动录音。'),
    recording:o('Recording. Play the keys below.', '正在录音。试试下面的琴键。'),
    recorded:o('Riff ready. Play it on repeat.', '录好了。来循环播放吧。'),
    playing:o('Playing on repeat.', '正在循环播放。'),
    demo:o('Listen for the reply in bar three.', '听听第 3 小节的回应。'),
    full:o('The track is full. Stop to hear what you made.', '音轨录满了。点停止，再听听你的作品。')
  };
  let loopText = loopTexts.empty;
  const recordedCount = o('Notes in loop', '循环中的音符数');
  const footerTopic = o('Music and physics enrichment', '音乐与物理课外拓展');
  const clock = () => performance.now() / 1000;

  function updateLoopButtons() {
    $('recordLoop').hidden = loopMode !== 'idle';
    $('playLoop').hidden = loopMode !== 'idle' || !events.length;
    $('stopLoop').hidden = loopMode === 'idle';
    $('exampleLoop').hidden = loopMode !== 'idle';
    $('clearLoop').hidden = loopMode !== 'idle' || !events.length;
    put($('loopStatus'), loopText);
    put($('recordedCount'), t(recordedCount) + ' · ' + events.length);
  }

  function recordNote(midi, duration) {
    if (loopMode === 'armed') {
      events = [];
      startLoop('recording');
    }
    if (loopMode !== 'recording' || events.length >= 128) return;
    const at = clock() - loopStart;
    if (at >= loopLength) return;
    const event = {midi, at, duration:duration == null ? null : Math.min(duration, loopLength - at), patch:{...patch}};
    events.push(event);
    if (events.length === 128) loopText = loopTexts.full;
    updateLoopButtons();
    drawLoop();
    return event;
  }

  function finishNote(event) {
    if (event.duration != null) return;
    const elapsed = clock() - loopStart;
    event.duration = Math.min(Math.max(.075, elapsed - event.at), loopLength - event.at);
  }

  function drawLoop() {
    const elapsed = Math.max(0, clock() - loopStart);
    let pos = loopMode === 'idle' ? -1 : elapsed % loopLength;
    if (reduced.matches && pos >= 0) pos = Math.floor(pos / (4 * beat)) * 4 * beat;
    const shown = events.length || loopMode !== 'idle' ? events : example;
    SynthPlots.timeline($('loopCanvas'), shown, loopLength, pos);
  }

  function tickLoop() {
    const elapsed = clock() - loopStart;
    if (loopMode === 'recording' && elapsed >= loopLength) {
      endLoop();
      return;
    }
    if (loopMode === 'playing' && loopHasAudio && elapsed >= -.12) {
      while (true) {
        const cycle = Math.floor(nextLoopEvent / events.length);
        const event = events[nextLoopEvent % events.length];
        const when = cycle * loopLength + event.at;
        if (when > elapsed + .105) break;
        if (when > elapsed - .11) engine.voice(event.midi, event.patch, {
          group:'loop', start:engine.time() + when - elapsed, duration:event.duration
        });
        nextLoopEvent++;
      }
    }
  }

  function animateLoop() {
    loopFrame = requestAnimationFrame(animateLoop);
    drawLoop();
  }

  function endLoop() {
    if (loopMode === 'recording') events.forEach(finishNote);
    if (loopMode === 'playing') {
      engine.stop('loop');
    }
    const moveFocus = document.activeElement === $('stopLoop');
    loopMode = 'idle';
    clearInterval(loopTimer);
    cancelAnimationFrame(loopFrame);
    loopText = events.length ? loopTexts.recorded : loopTexts.empty;
    updateLoopButtons();
    if (moveFocus) $(events.length ? 'playLoop' : 'recordLoop').focus({preventScroll:true});
    drawLoop();
  }

  function startLoop(mode, message = loopTexts[mode]) {
    cancelComparison();
    loopHasAudio = mode === 'playing' && engine.enable();
    loopMode = mode;
    loopStart = clock() + (mode === 'playing' ? .07 : 0);
    nextLoopEvent = 0;
    loopText = message;
    updateLoopButtons();
    tickLoop();
    loopTimer = setInterval(tickLoop, 25);
    animateLoop();
  }

  function setupLoop() {
    $('recordLoop').onclick = () => {
      cancelComparison();
      loopMode = 'armed';
      loopText = loopTexts.armed;
      updateLoopButtons();
      $('loopKeyboard').firstElementChild.focus();
    };
    $('playLoop').onclick = () => {
      startLoop('playing');
      $('stopLoop').focus({preventScroll:true});
    };
    $('stopLoop').onclick = endLoop;
    $('clearLoop').onclick = () => {
      events = [];
      loopText = loopTexts.empty;
      updateLoopButtons();
      drawLoop();
      $('recordLoop').focus({preventScroll:true});
    };
    $('exampleLoop').onclick = () => {
      events = example.slice();
      startLoop('playing', loopTexts.demo);
      $('stopLoop').focus({preventScroll:true});
    };
    function releaseAll() {
      for (const key of [...down.keys()]) releaseKey(key);
    }
    window.addEventListener('blur', releaseAll);
    document.addEventListener('visibilitychange', () => {
      updateMonitors();
      if (!document.hidden) return;
      cancelComparison();
      releaseAll();
      if (loopMode !== 'idle') endLoop();
      engine.stop();
    });
  }

  function language() {
    const footer = document.querySelector('.lab-footer > p');
    if (footer) put(footer, footerTopic);
    put($('synthMute'), muteText[Number(engine.muted)]);
    const navLabels = [['.lab-theme', themeTip], ['.lab-voice', voiceTip], ['.lab-nav .home', Lab.UI.home],
      ['.lab-nav .crumb a', Lab.subject]];
    for (const [selector, label] of navLabels) {
      const el = document.querySelector(selector);
      if (!el || !label) continue;
      el.title = t(label);
      el.setAttribute('aria-label', t(label));
    }
    put($('signalMode'), screenMode[Number(screenLive)]);
    drawMotionControl();
    $('synthSteps').setAttribute('aria-label', t(controlLabel));
    $('caseButtons').setAttribute('aria-label', t(caseControlLabel));
    document.querySelector('.signal-flow').setAttribute('aria-label', t(signalPaths));
    if ($('audioStatus').textContent) {
      for (const id of ['audioStatus','loopAudioStatus','detectiveAudioStatus']) put($(id), audioUnavailable);
    }
    for (const [wave, data] of Object.entries(waves)) put(document.querySelector('[data-wave="' + wave + '"] span'), data.name);
    for (const [id, data] of presets) put(document.querySelector('[data-preset="' + id + '"] span:last-child'), data.name);
    for (const key of Object.keys(params)) put($('envLabel-' + key), params[key]);
    for (const note of notes) {
      for (const el of keyButtons.get(note.midi)) {
        el.setAttribute('aria-label', t(note.aria));
        el.setAttribute('aria-keyshortcuts', note.key);
        put(el.firstChild, note.note);
      }
    }
    all('img[data-zh-alt]').forEach(el => {
      el.dataset.enAlt ||= el.alt;
      el.alt = Lab.lang === 'zh' ? el.dataset.zhAlt : el.dataset.enAlt;
    });
    renderNote();
    renderSteps();
    drawComparison($('studioTrial'));
    drawComparison($('listenTrial'));
    drawControls();
    renderCase();
    updateLoopButtons();
    window.LabPinyin?.refresh();
  }

  function plain(html) {
    const box = document.createElement('div');
    box.innerHTML = html.replace('<span>', ' ');
    return box.textContent.trim();
  }
  // Include closed panels, buttons, and other labels outside the shared reader’s visible blocks.
  const statics = all('header [data-zh],header [data-zh-html],main [data-zh],main [data-zh-alt]').flatMap(el => {
    if (el.closest('[data-noread]')) return [];
    if (el.dataset.zhAlt) return [[el.alt, 'en'], [el.dataset.zhAlt, 'zh']];
    if (el.dataset.zhHtml) return [[plain(el.dataset.enHtml ?? el.innerHTML), 'en'], [plain(el.dataset.zhHtml), 'zh']];
    return [[(el.dataset.en ?? el.textContent).trim(), 'en'], [el.dataset.zh, 'zh']];
  });
  const navSpeech = all('main section[data-nav]').flatMap(el => [[el.dataset.nav, 'en'], [el.dataset.navZh, 'zh']]);
  const themeTip = o('Toggle dark mode', '切换深色模式');
  const voiceTip = o('Read-aloud voice', '朗读声音');
  o('Full screen', '全屏');
  o('Exit full screen', '退出全屏');
  const numbers = (start, end, formatter) => Array.from({length:end - start + 1}, (_, i) => formatter(i + start));
  const numberSpeech = ['en', 'zh'].flatMap(lang => {
    const unit = (value, suffix) => `${value} ${suffix[lang]}`;
    const hz = value => unit(Math.round(value).toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US'), hertz);
    const tones = notes.flatMap(({midi, note, key}) => [note, key, hz(pitch(midi)),
      `${note}4 ${hz(pitch(midi))}`]);
    const cutoffs = [...numbers(0, 100, i => hz(cutoffOf(i))),
      ...presets.map(([id]) => hz(recipe(id).cutoff))];
    return [...tones, ...cutoffs, ...numbers(3, 130, n => unit(5 * n, milliseconds)),
      ...numbers(4, 150, n => unit((n / 100).toFixed(2), seconds)),
      ...numbers(0, 100, n => `${n}%`),
      ...numbers(0, 128, n => `${recordedCount[lang]} · ${n}`)].map(value => [value, lang]);
  });
  const spoken = ([text, lang]) => [text.replace(/^[▶♪★●■] */u, '').trim(), lang];
  Lab.readAll(() => [...statics, ...navSpeech, ...flat(pairs), ...numberSpeech].map(spoken));

  setupStudio();
  setupDetective();
  setupLoop();
  renderComparison($('studioTrial'), comparisons[0]);
  renderComparison($('listenTrial'), instrumentComparison);
  Lab.onLang(language);
  Lab.ready(() => {
    const plots = new ResizeObserver(() => {
      updateMonitors();
      drawControls();
      drawCase();
      drawLoop();
      drawComparison($('studioTrial'));
      drawComparison($('listenTrial'));
    });
    for (const id of ['scope','envelopeCanvas','effectCanvas','clueCanvas','loopCanvas','studioTrial','listenTrial']) plots.observe($(id));
    new IntersectionObserver(entries => {
      studioVisible = entries[0].isIntersecting;
      updateMonitors();
    }).observe($('scope'));
    reduced.addEventListener('change', () => {
      drawMotionControl();
      updateMonitors();
      drawLoop();
    });
    updateMonitors();
    drawLoop();
  });
})();
