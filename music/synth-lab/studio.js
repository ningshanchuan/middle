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
  const nextLabels = [
    o('Shape it →', '塑造声音 →'), o('Add a filter →', '试试滤波 →'),
    o('Add effects →', '加上效果 →'), o('Try your ear →', '挑战听力 →')
  ];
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
  const presetIntro = o('Pick a recipe to hear it. It will load on the piano.', '点一个音色试听，它也会载入琴键。');
  const audioUnavailable = o('Audio is unavailable here. You can still play and compare the shapes.', '当前无法播放声音，你仍然可以弹奏并比较图形。');
  const muteText = [o('Mute', '静音'), o('Unmute', '取消静音')];
  const screenMode = [o('Model preview', '模型预览'), o('Live signal', '实时信号')];
  const testBoth = o('▶ Test both sounds', '▶ 测试两种声音');
  const testing = o('Playing comparison', '正在对比播放');
  const matchPrediction = o('★ You called it!', '★ 猜对了！');
  const rethinkPrediction = o('Hear the difference?', '听出区别了吗？');
  const trialData = [
    {
      kind:'wave', answer:1, duration:.4, gap:.66,
      prompt:o('Which shape will make a buzz?', '猜猜哪种波形会发出嗡嗡声？'),
      labels:[o('Smooth curve', '圆滑的曲线'), o('Square corners', '方方的转角')], icons:['sine','square'],
      sampleLabels:[waves.sine.name, waves.square.name],
      samples:[{wave:'sine'}, {wave:'square'}],
      caption:o('Both waves repeat at the same rate. Look at their different shapes.', '两种波形重复得一样快。看看它们的形状有什么不同。'),
      why:o('Square buzzes more. Its extra higher frequencies change the sound’s character, called timbre.', '方波更有嗡嗡声。额外的高频成分改变了声音的特点，也就是音色。')
    },
    {
      kind:'a', answer:1, duration:.78, gap:1.02,
      prompt:o('Which rise will sound like someone blowing gently into a flute?', '哪条上升线更像轻轻吹长笛时的声音？'),
      labels:[o('Quick rise', '快速变响'), o('Slow rise', '慢慢变响')],
      samples:[{a:.025, r:.12}, {a:.58, r:.12}],
      caption:o('Follow each line from the left. Higher means a stronger signal.', '从左往右看。线条越高，信号越强。'),
      why:o('The slow rise swells like a breath. That first rise is called the attack.', '慢的那段像吹气，声音渐渐变响。最初变响的阶段叫起音。')
    },
    {
      kind:'cutoff', answer:1, duration:.48, gap:.72,
      prompt:o('Which side of the sound graph will shrink under a blanket?', '给声音盖上毯子，图上哪一边的柱子会变矮？'),
      labels:[o('Left side', '左边'), o('Right side', '右边')],
      sampleLabels:[o('Clear speaker', '原来的声音'), o('Muffled speaker', '盖上毯子的声音')],
      samples:[{wave:'sawtooth', cutoff:9000}, {wave:'sawtooth', cutoff:510}],
      caption:o('Look for shorter bars on the right. Those bars show higher frequencies.', '看看右边变矮的柱子。它们代表较高的频率。'),
      why:o('The right side shrinks. A low-pass filter weakens high frequencies and softens the sound.', '右边的柱子变矮。低通滤波器削弱高频，声音就变柔和了。')
    },
    {
      kind:'effects', answer:0, duration:.13, gap:1.32,
      prompt:o('You clap once. Where will you hear separate claps come back?', '只拍一次手。在哪里能听见一声声清楚的回响？'),
      labels:[o('Across a canyon', '山谷里'), o('Inside a hall', '大厅里')],
      sampleLabels:[o('Echo', '回声'), o('Reverb', '混响')],
      samples:[{echo:true, r:.065}, {reverb:true, r:.065}],
      caption:o('Look for separated peaks or one fading tail.', '看看是分开的几个峰，还是连成一片的余音。'),
      why:o('An echo repeats clearly. In this demo, repeats come every quarter second. Reverb blends reflections.', '回声能听出一次次重复。这里每隔四分之一秒重复一次。混响把反射声混在一起。')
    }
  ];
  const instrumentTrial = {
    kind:'tail', answer:0, duration:1.32, gap:1.86,
    labels:[o('Guzheng-style pluck', '古筝风格拨弦'), o('Held synth note', '按住的合成器音')],
    samples:[recipe('pluck'), recipe('organ')],
    prompt:o('Guess which sound grows quiet first. Then watch the two performances below.', '猜猜哪种声音先变轻，再看看下面的两段演奏。'),
    caption:o('Watch how the pluck fades while the held note keeps going.', '看看拨弦声怎样减弱，再看看长音怎样持续。'),
    why:o('The pluck fades first. A vibrating string loses energy after you pluck it.', '拨弦声先变轻。拨弦后，振动的琴弦会渐渐失去能量。')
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
  let patch = {...defaultPatch}, lastNote = 60, presetId = null, selected = 0, unlocked = 0;
  let monitorUntil = 0, monitorFrame = 0, screenLive = false, studioVisible = true;
  let activeTrial = null;
  const engine = new SynthAudio(() => {
    $('audioStatus').hidden = false;
    put($('audioStatus'), audioUnavailable);
    $('loopAudioStatus').hidden = false;
    put($('loopAudioStatus'), audioUnavailable);
    $('detectiveAudioStatus').hidden = false;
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
      el.disabled = i > unlocked;
      el.setAttribute('aria-pressed', String(i === selected));
    });
    all('[data-panel]').forEach((el, i) => { el.hidden = selected !== i; });
    all('[data-options]').forEach((el, i) => { el.hidden = selected !== i; });
    put($('nextPanel'), nextLabels[selected]);
  }

  function goPanel(i, focus = true) {
    cancelTrial();
    unlocked = Math.max(i, unlocked);
    selected = i;
    $('studioOptions').open = false;
    renderSteps();
    renderTrial($('studioTrial'), trialData[i]);
    drawControls();
    if (focus) document.querySelector('[data-panel="' + i + '"] h3').focus();
  }

  function drawTrial(host) {
    const trial = host.trial;
    const figures = host.querySelectorAll('figure');
    const feedback = host.querySelector('.synth-discovery');
    put(host.querySelector('.trial-prompt'), trial.prompt);
    const test = host.querySelector('.trial-test');
    test.hidden = trial.choice == null;
    put(test, trial.playing ? testing : testBoth);
    host.querySelectorAll('[data-prediction]').forEach((button, i) => {
      put(button.querySelector('span'), trial.labels[i]);
      button.setAttribute('aria-pressed', String(trial.choice === i));
    });
    host.querySelector('.trial-visuals').hidden = !trial.playing && !trial.tested;
    put(host.querySelector('.trial-caption'), trial.caption);
    figures.forEach((figure, i) => {
      put(figure.querySelector('figcaption'), (trial.sampleLabels || trial.labels)[i]);
      figure.classList.toggle('is-playing', trial.playing && trial.part === i);
      SynthPlots.clue(figure.querySelector('canvas'), trial.kind,
        {...defaultPatch, ...trial.samples[i]}, pitch(60));
    });
    feedback.hidden = !trial.tested;
    put(feedback.querySelector('strong'), trial.choice == null ? '' :
      trial.choice === trial.answer ? matchPrediction : rethinkPrediction);
    put(feedback.querySelector('span'), trial.why);
  }

  function cancelTrial() {
    if (!activeTrial) return;
    const {host, later, finish} = activeTrial;
    activeTrial = null;
    clearTimeout(later);
    clearTimeout(finish);
    engine.stop('trial');
    host.trial.playing = false;
    drawTrial(host);
  }

  function testTrial(host) {
    cancelTrial();
    const trial = host.trial;
    const hasAudio = engine.enable();
    const play = part => {
      if (hasAudio) engine.voice(60, {...defaultPatch, ...trial.samples[part]}, {group:'trial', duration:trial.duration});
      trial.part = part;
      drawTrial(host);
    };
    trial.playing = true;
    trial.tested = false;
    play(0);
    const later = setTimeout(() => play(1), trial.gap * 1000);
    const finish = setTimeout(() => {
      activeTrial = null;
      trial.playing = false;
      trial.tested = true;
      drawTrial(host);
    }, (trial.gap + trial.duration + .15) * 1000);
    activeTrial = {host, later, finish};
  }

  function renderTrial(host, trial) {
    host.trial = trial;
    const captionId = host.id + 'Caption';
    const figure = i => `<figure><canvas role="img" aria-labelledby="${host.id}Sample${i} ${captionId}"></canvas><figcaption id="${host.id}Sample${i}"></figcaption></figure>`;
    host.innerHTML = `<p class="trial-prompt" id="${host.id}Prompt"></p>
      <div class="trial-choices" role="group" aria-labelledby="${host.id}Prompt"></div>
      <button type="button" class="instrument-btn trial-test"></button>
      <div class="trial-visuals" hidden><div>${figure(0)}${figure(1)}</div><p class="trial-caption" id="${captionId}"></p></div>
      <p class="synth-discovery" role="status" hidden><strong></strong> <span></span></p>`;
    const row = host.querySelector('.trial-choices');
    trial.labels.forEach((label, i) => {
      const el = button(label, 'prediction', i);
      el.innerHTML = (trial.icons ? waveIcon(trial.icons[i]) : '') + '<span></span>';
      el.onclick = () => {
        cancelTrial();
        trial.choice = i;
        trial.tested = false;
        drawTrial(host);
      };
      row.append(el);
    });
    host.querySelector('.trial-test').onclick = () => testTrial(host);
    drawTrial(host);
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
    all('#waveChoices button').forEach(el => el.setAttribute('aria-pressed', String(patch.source !== 'pluck' && el.dataset.wave === patch.wave)));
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

  function updateMonitors() {
    if (monitorFrame) cancelAnimationFrame(monitorFrame);
    const held = engine.ctx && [...down.values()].some(key => key.voice && engine.time() < key.voice.at + 7);
    screenLive = !!(!reduced.matches && studioVisible && engine.ctx &&
      (performance.now() < monitorUntil || held));
    const live = screenLive && engine.ctx.state === 'running' && engine.time() > 0;
    put($('signalMode'), screenMode[Number(live)]);
    if (studioVisible) {
      SynthPlots.monitors($('scope'), $('spectrum'), patch, pitch(lastNote), engine, live, .24 + .76 * patch.s);
    }
    monitorFrame = screenLive ? requestAnimationFrame(updateMonitors) : 0;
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
    cancelTrial();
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
    cancelTrial();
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
    patch = {...defaultPatch};
    presetId = null;
    trialData.forEach(trial => {
      trial.choice = null;
      trial.tested = false;
    });
    unlocked = 0;
    goPanel(0, false);
    showNote(60, 0);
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
      el.onclick = () => {
        presetId = id;
        changePatch(recipe(id), false);
        preview(patch, 'preview', 60, id === 'laser' || id === 'coin' ? .32 : .76);
      };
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

    $('synthReset').onclick = resetPatch;
    $('synthMute').onclick = () => {
      engine.mute(!engine.muted);
      put($('synthMute'), muteText[Number(engine.muted)]);
      $('synthMute').setAttribute('aria-pressed', String(engine.muted));
    };
    $('studioOptions').ontoggle = drawControls;
    $('auditionNote').onclick = () => preview(patch, 'preview', lastNote, selected === 3 ? .13 : .92);
    $('nextPanel').onclick = () => {
      if (selected < 3) goPanel(selected + 1);
      else {
        cancelTrial();
        const console = $('synthConsole');
        const focusDetective = () => {
          $('detective').scrollIntoView({behavior:reduced.matches ? 'instant' : 'smooth'});
          $('hearTarget').focus({preventScroll:true});
        };
        if (document.fullscreenElement === console) document.exitFullscreen().then(focusDetective, focusDetective);
        else {
          if (console.classList.contains('lab-fs-active')) window.LabFS?.toggle(console);
          focusDetective();
        }
      }
    };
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
      title:o('Wave', '波形'), heading:o('Match the wave', '找出相同波形'), kind:'wave',
      prompt:o('Listen for a smooth, buzzy, or reedy sound.', '仔细听：声音圆润，带嗡嗡声，还是像簧片？'),
      clue:o('Look at the corners and the flat stretches of this wave.', '看看波形的转角和平坦的部分。'),
      target:{wave:'square'}, start:'sine',
      success:o('The square wave matches. Its extra frequencies add buzz.', '方波匹配了。它有更多频率成分，所以带嗡嗡声。'),
      hint:o('Listen for the buzzy edge. A rounded wave sounds smoother.', '留意那一点嗡嗡声。曲线圆滑的波形听起来更柔和。')
    },
    {
      title:o('Swell', '起音'), heading:o('Match the swell', '找出相同的起音'), field:o('Attack time', '起音时间'),
      prompt:o('Pay attention to how long the note takes to get loud.', '留意声音要花多久才达到最响。'),
      clue:o('This is the mystery sound’s envelope. Notice how slowly the line climbs.', '这是目标音色的包络。看左侧的上升有多缓。'),
      kind:'a', target:{wave:'triangle', a:.46}, start:.10, min:.02, max:.65, step:.01,
      success:o('You matched the slow rise. The attack controls that first swell.', '你找到了相近的起音。起音决定声音一开始怎样增强。'),
      up:o('Try a longer attack. The mystery sound grows more slowly.', '试试更长的起音。目标声音增强得更慢。'),
      down:o('Try a shorter attack. The mystery sound grows faster.', '试试更短的起音。目标声音增强得更快。')
    },
    {
      title:o('Brightness', '明亮度'), heading:o('Match the brightness', '找出相同的明亮度'), field:o('Cutoff frequency', '截止频率'),
      prompt:o('Listen for the sharp edge, as if you were taking a blanket off a speaker.', '留意明亮的声音，就像把音箱上的毯子揭开。'),
      clue:o('This is the mystery sound’s spectrum. Compare the tall bars with the small ones.', '这是目标音色的频谱。比一比高柱和低柱。'),
      kind:'cutoff', target:{wave:'sawtooth', cutoff:cutoffOf(38)}, start:82, min:0, max:100, step:1,
      success:o('You matched the darker tone. Lower cutoff weakens more high frequencies.', '你找到了相近的柔和音色。截止频率越低，高频被削弱得越多。'),
      up:o('Turn the cutoff up a little. The mystery sound is brighter.', '把截止频率调高一点。目标声音更明亮。'),
      down:o('Turn the cutoff down. The mystery sound is softer around the edges.', '把截止频率调低。目标声音听起来更柔和。')
    }
  ];
  const best = [0, 0, 0];
  const guesses = cases.map(item => item.start);
  let caseIndex = 0, score = null, matchMessage = null;
  const scoreLabels = Array.from({length:21}, (_,i) => o(i * 5 + '% match', '相似度 ' + i * 5 + '%'));
  const noScore = o('Listen to both sounds, then check a guess.', '两个声音都听一遍，再检查你的猜测。');
  const caseListen = [o('Mystery sound selected', '已选目标音色'), o('Your sound selected', '已选你的音色')];
  const caseLabels = cases.map((item, i) => o('Case ' + (i + 1) + ': ' + item.title.en, '第 ' + (i + 1) + ' 案：' + item.title.zh));
  const earnedCases = caseLabels.map(item => o(item.en + ', star earned', item.zh + '，已获得星星'));
  let lastCaseSample = null;

  function drawCase() {
    const item = cases[caseIndex];
    SynthPlots.clue($('clueCanvas'), item.kind, {...defaultPatch, ...item.target}, pitch(62));
    SynthPlots.clue($('guessCanvas'), item.kind, guessPatch(), pitch(62));
  }

  function paintGuess() {
    const item = cases[caseIndex];
    all('#guessField [data-guess]').forEach(el => el.setAttribute('aria-pressed', String(guesses[caseIndex] === el.dataset.guess)));
    const range = $('caseRange');
    if (range) {
      range.value = guesses[caseIndex];
      const value = item.kind === 'a' ? showValue('a', guesses[caseIndex]) : hzText(cutoffOf(guesses[caseIndex]));
      formatRange(range, $('guessValue'), value);
    }
    $('matchFill').style.width = (score || 0) + '%';
    const message = score == null ? t(noScore) :
      (score >= 90 ? '★ ' : '') + t(scoreLabels[score / 5]) + ' · ' + t(matchMessage);
    put($('matchFeedback'), message);
  }

  function renderCaseTabs() {
    cases.forEach((item, i) => {
      const el = $('case-' + i);
      put(el, t(item.title) + (best[i] >= 90 ? ' ★' : ''));
      el.setAttribute('aria-label', t(best[i] >= 90 ? earnedCases[i] : caseLabels[i]));
      el.setAttribute('aria-pressed', String(i === caseIndex));
    });
  }

  function renderCase() {
    renderCaseTabs();
    const item = cases[caseIndex];
    put($('casePrompt'), item.prompt);
    put($('clueCaption'), item.clue);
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
    $('hearTarget').classList.toggle('is-comparing', lastCaseSample === 0);
    $('hearGuess').classList.toggle('is-comparing', lastCaseSample === 1);
    put($('caseSample'), lastCaseSample == null ? '' : caseListen[lastCaseSample]);
  }

  function setGuess(value) {
    guesses[caseIndex] = value;
    score = null;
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
        score = null;
        lastCaseSample = null;
        $('caseClue').open = false;
        renderCase();
      };
      $('caseButtons').append(el);
    });
    $('caseClue').ontoggle = drawCase;
    const listen = index => {
      $('guessCard').hidden = false;
      lastCaseSample = index;
      drawCaseSample();
      preview(index ? guessPatch() : {...defaultPatch, ...cases[caseIndex].target}, 'detective', 62, .88);
    };
    $('caseClue').addEventListener('toggle', () => {
      if ($('caseClue').open) $('guessCard').hidden = false;
    });
    $('hearTarget').onclick = () => listen(0);
    $('hearGuess').onclick = () => listen(1);
    $('resetGuess').onclick = () => {
      lastCaseSample = null;
      drawCaseSample();
      setGuess(cases[caseIndex].start);
    };
    $('checkGuess').onclick = () => {
      const item = cases[caseIndex];
      const value = guesses[caseIndex];
      const target = item.kind === 'cutoff' ? rawCutoff(item.target.cutoff) : item.target[item.kind];
      const gap = item.kind === 'wave' ? (value === target ? 0 : value === 'sine' ? 1 : .65) :
        Math.abs(value - target) / (item.max - item.min);
      score = Math.max(0, Math.round((1 - gap) * 20) * 5);
      matchMessage = score >= 90 ? item.success : item.hint || (value < target ? item.up : item.down);
      best[caseIndex] = Math.max(best[caseIndex], score);
      renderCaseTabs();
      paintGuess();
    };
  }

  const beat = .6, loopLength = 16 * beat;
  let events = [], loopMode = 'idle', loopStart = 0, loopTimer = 0, nextLoopEvent = 0;
  let loopHasAudio = false, loopFrame = 0;
  const loopTexts = {
    empty:o('Play the example or record a few notes.', '可以先听示例，也可以自己录几个音。'),
    armed:o('Start whenever you’re ready. Your first note starts the recording.', '准备好就弹。第一个音会启动录音。'),
    recording:o('Recording. Play the keys below.', '正在录音。试试下面的琴键。'),
    recorded:o('Riff ready. Play it on repeat.', '录好了。来循环播放吧。'),
    playing:o('Playing on repeat.', '正在循环播放。'),
    demo:o('Listen for the reply in bar three.', '听听第 3 小节的回应。'),
    full:o('The track is full. Stop to hear what you made.', '音轨录满了。点停止，再听听你的作品。')
  };
  let loopText = loopTexts.empty;
  const recordedCount = o('Notes recorded', '已录音符');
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
    SynthPlots.timeline($('loopCanvas'), events, loopLength, pos);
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
    cancelTrial();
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
      cancelTrial();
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
      const melody = [[0,60,.78],[2,64,.63],[3.5,67,.61],[5,64,.59],[6,62,.86],
        [8,67,.46],[9,67,.37],[10,69,.52],[11.5,67,.34],[12,64,.51],[13,62,.47],[14,60,1.67]];
      events = melody.map(([position,midi,duration]) => ({
        at:position * beat, midi, duration:duration * beat,
        patch:recipe(position < 8 ? 'flute' : 'pluck')
      }));
      startLoop('playing', loopTexts.demo);
      $('stopLoop').focus({preventScroll:true});
    };
    function releaseAll() {
      for (const key of [...down.keys()]) releaseKey(key);
    }
    window.addEventListener('blur', releaseAll);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) return;
      cancelTrial();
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
    put($('signalMode'), screenMode[Number(!!screenLive && engine.ctx?.state === 'running' && engine.time() > 0)]);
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
    drawTrial($('studioTrial'));
    drawTrial($('listenTrial'));
    drawControls();
    renderCase();
    updateLoopButtons();
  }

  function plain(html) {
    const box = document.createElement('div');
    box.innerHTML = html.replace('<span>', ' ');
    return box.textContent.trim();
  }
  // Include closed panels, buttons, and other labels outside the shared reader’s visible blocks.
  const statics = all('header [data-zh],header [data-zh-html],main [data-zh],main [data-zh-alt]').flatMap(el => {
    if (el.dataset.zhAlt) return [[el.alt, 'en'], [el.dataset.zhAlt, 'zh']];
    if (el.dataset.zhHtml) return [[plain(el.innerHTML), 'en'], [plain(el.dataset.zhHtml), 'zh']];
    return [[el.textContent.trim(), 'en'], [el.dataset.zh, 'zh']];
  });
  const caseSpeech = cases.flatMap(item => scoreLabels.flatMap((label, i) => {
    const hints = i >= 18 ? [item.success] : [item.hint, item.up, item.down].filter(Boolean);
    return hints.flatMap(hint => [[label.en + ' · ' + hint.en, 'en'], [label.zh + ' · ' + hint.zh, 'zh']]);
  }));
  const trialSpeech = [...trialData, instrumentTrial].flatMap(trial =>
    [matchPrediction, rethinkPrediction].flatMap(result => [
      [result.en.replace(/^★ /, '') + ' ' + trial.why.en, 'en'],
      [result.zh.replace(/^★ /, '') + ' ' + trial.why.zh, 'zh']
    ]));
  const navSpeech = all('main section[data-nav]').flatMap(el => [[el.dataset.nav, 'en'], [el.dataset.navZh, 'zh']]);
  const credits = all('.synth-gallery figcaption small:last-child').flatMap(el => {
    const english = el.textContent.trim();
    return [[english, 'en'], [english.replace('Photo: ', '照片：').replace('Source','来源'), 'zh']];
  });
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
  Lab.readAll(() => [...statics, ...navSpeech, ...flat(pairs), ...trialSpeech, ...caseSpeech, ...credits, ...numberSpeech]);

  setupStudio();
  setupDetective();
  setupLoop();
  renderTrial($('studioTrial'), trialData[0]);
  renderTrial($('listenTrial'), instrumentTrial);
  Lab.onLang(language);
  Lab.ready(() => {
    const plots = new ResizeObserver(() => {
      updateMonitors();
      drawControls();
      drawCase();
      drawLoop();
      drawTrial($('studioTrial'));
      drawTrial($('listenTrial'));
    });
    for (const id of ['scope','envelopeCanvas','clueCanvas','loopCanvas','studioTrial','listenTrial']) plots.observe($(id));
    new IntersectionObserver(entries => {
      studioVisible = entries[0].isIntersecting;
      updateMonitors();
    }).observe($('scope'));
    reduced.addEventListener('change', () => {
      updateMonitors();
      drawLoop();
    });
    updateMonitors();
    drawLoop();
  });
})();
