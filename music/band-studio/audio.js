(() => {
  'use strict';

  // In each two-bar clip, steps are eighth notes in 4/4.
  const stepsPerSection = 16;
  const moodChords = [
    [[48, 60, 64, 67, 71], [53, 60, 64, 65, 69]], // Cmaj7, Fmaj7
    [[45, 57, 60, 64, 67], [50, 57, 60, 62, 65]], // Am7, Dm7
    [[45, 57, 60, 64, 67], [53, 57, 60, 65, 72]], // Am7, F
    [[50, 57, 60, 64, 65], [55, 57, 60, 62, 67]]  // Dm9, Gsus4(add9)
  ];
  const tunes = [
    [[0, 76, 1.4], [2, 79, 1.4], [4, 81, 1.35], [6, 79, 1.55],
     [8, 76, 1.3], [10, 72, 1.4], [12, 74, 1.4], [14, 72, 1.85]],
    [[0, 76, 1.4], [2, 79, .8], [3, 81, .8], [4, 84, 1.65], [6, 79, 1.8],
     [8, 76, .8], [9, 79, .8], [10, 72, 1.4], [12, 74, .8], [13, 76, .8], [14, 72, 1.85]]
  ];
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  const secondsPerStep = tempo => 30 / tempo;
  const renderTail = 1.25;
  let liveContext, current;
  let playGeneration = 0;

  function noise(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 2147483648 - 1;
    };
  }

  function buildDesk(ctx) {
    const master = ctx.createGain();
    const safety = ctx.createDynamicsCompressor();
    safety.threshold.value = -13;
    safety.ratio.value = 8;
    master.gain.value = .82;
    safety.connect(master).connect(ctx.destination);

    const echoReturn = ctx.createGain();
    echoReturn.gain.value = .46;
    echoReturn.connect(safety);
    const delay = ctx.createDelay(.5);
    delay.delayTime.value = .31;
    const feedback = ctx.createGain();
    feedback.gain.value = .27;
    delay.connect(echoReturn);
    delay.connect(feedback).connect(delay);

    const reverb = ctx.createConvolver();
    const impulse = ctx.createBuffer(2, Math.round(ctx.sampleRate * 1.06), ctx.sampleRate);
    const random = noise(19);
    for (let channel = 0; channel < 2; channel++) {
      const samples = impulse.getChannelData(channel);
      for (let i = 0; i < samples.length; i++) {
        samples[i] = random() * (1 - i / samples.length) ** 2.4;
      }
    }
    reverb.buffer = impulse;
    const roomReturn = ctx.createGain();
    roomReturn.gain.value = .68;
    reverb.connect(roomReturn).connect(safety);

    const tracks = Array.from({length:4}, () => {
      const volume = ctx.createGain();
      const pan = ctx.createStereoPanner();
      const echo = ctx.createGain();
      const room = ctx.createGain();
      volume.connect(pan).connect(safety);
      pan.connect(echo).connect(delay);
      pan.connect(room).connect(reverb);
      return {volume, pan, echo, room};
    });

    const noiseBuffer = ctx.createBuffer(1, Math.round(ctx.sampleRate * .33), ctx.sampleRate);
    const samples = noiseBuffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = random();

    return {ctx, tracks, master, noiseBuffer, nodes:[safety, delay, feedback, reverb, roomReturn, echoReturn]};
  }

  function setMix(desk, mix, ramp = false) {
    function set(param, value) {
      if (ramp) param.setTargetAtTime(value, desk.ctx.currentTime, .018);
      else param.value = value;
    }
    mix.forEach((values, index) => {
      const track = desk.tracks[index];
      set(track.volume.gain, values.volume / 100);
      set(track.pan.pan, values.pan / 100);
      set(track.echo.gain, values.echo / 100);
      set(track.room.gain, values.reverb / 100);
    });
  }

  function tone({ctx}, out, at, note, length, peak, type, decay, attack = .012) {
    const osc = ctx.createOscillator();
    const envelope = ctx.createGain();
    osc.type = type;
    osc.frequency.value = hz(note);
    envelope.gain.setValueAtTime(.0001, at);
    envelope.gain.exponentialRampToValueAtTime(peak, at + attack);
    envelope.gain.exponentialRampToValueAtTime(peak * decay, at + length * .65);
    envelope.gain.exponentialRampToValueAtTime(.0001, at + length);
    osc.connect(envelope).connect(out);
    osc.start(at);
    osc.stop(at + length + .004);
  }

  function hit(desk, out, at, kind, strength) {
    const {ctx} = desk;
    const env = ctx.createGain();
    const lengths = {kick:.24, snare:.17, hat:.059};
    const levels = {kick:.24, snare:.16, hat:.058};
    const duration = lengths[kind];
    env.gain.setValueAtTime(.0001, at);
    env.gain.exponentialRampToValueAtTime(levels[kind] * strength, at + .004);
    env.gain.exponentialRampToValueAtTime(.0001, at + duration);
    env.connect(out);
    let source;
    if (kind === 'kick') {
      source = ctx.createOscillator();
      source.frequency.setValueAtTime(138, at);
      source.frequency.exponentialRampToValueAtTime(47, at + .095);
      source.connect(env);
    } else {
      source = ctx.createBufferSource();
      source.buffer = desk.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = kind === 'hat' ? 'highpass' : 'bandpass';
      filter.frequency.value = kind === 'hat' ? 7200 : 1600;
      filter.Q.value = .55;
      source.connect(filter).connect(env);
    }
    source.start(at);
    source.stop(at + duration + .004);
  }

  function step(desk, clips, mood, index, at, beat) {
    const [drums, bass, chords, melody] = clips;
    const [root, ...notes] = moodChords[mood][Math.floor(index / 8)];
    const barStep = index % 8;
    const [drumOut, bassOut, chordOut, tuneOut] = desk.tracks.map(track => track.volume);
    if (drums) {
      if (barStep === 0 || barStep === 4 || (drums === 2 && index === 11)) hit(desk, drumOut, at, 'kick', 1);
      if (barStep === 2 || barStep === 6 || (drums === 2 && index === 15)) hit(desk, drumOut, at, 'snare', barStep === 7 ? .62 : 1);
      if (drums === 2 || barStep % 2 === 0) hit(desk, drumOut, at, 'hat', barStep % 2 === 0 ? 1 : .6);
    }
    if (bass && (barStep === 0 || barStep === 4 || (bass === 2 && (barStep === 3 || barStep === 7)))) {
      const note = root - 12 + (bass === 2 && barStep === 4 ? 7 : 0);
      tone(desk, bassOut, at, note, beat * (barStep % 4 ? .85 : 2.7), .19, 'triangle', .46);
    }
    if (chords && (barStep === 0 || (chords === 2 && (barStep === 3 || barStep === 5)))) {
      notes.forEach((note, voice) => tone(desk, chordOut, at + voice * .007, note,
        beat * (chords === 1 ? 7.7 : 2.65), chords === 1 ? .062 : .069, chords === 1 ? 'triangle' : 'sine', .42, .022));
    }
    if (melody) {
      const note = tunes[melody - 1].find(event => event[0] === index);
      if (note) {
        tone(desk, tuneOut, at, note[1], note[2] * beat, .20, 'sine', .52);
        tone(desk, tuneOut, at, note[1] + 12, note[2] * beat * .57, .039, 'triangle', .29);
      }
    }
  }

  function stop() {
    if (!current) return;
    const session = current;
    const {desk} = session;
    current = null;
    clearInterval(session.timer);
    cancelAnimationFrame(session.frame);
    desk.master.gain.setTargetAtTime(0, desk.ctx.currentTime, .012);
    setTimeout(() => {
      desk.master.disconnect();
      desk.nodes.forEach(node => node.disconnect());
      desk.tracks.forEach(track => Object.values(track).forEach(node => node.disconnect()));
    }, 120);
  }

  async function resume(ctx) {
    if (ctx.state === 'running') return;
    let timer;
    try {
      await Promise.race([
        ctx.resume(),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error('Audio output did not start')), 2500);
        })
      ]);
    } finally {
      clearTimeout(timer);
    }
  }

  async function play(state, mode, section, showFrame, finish) {
    const generation = ++playGeneration;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) throw new Error('Web Audio unavailable');
    liveContext ||= new Audio();
    await resume(liveContext);
    if (generation !== playGeneration) return;
    stop();
    const desk = buildDesk(liveContext);
    setMix(desk, state.mix);
    const session = {desk, mode};
    current = session;
    const beat = secondsPerStep(state.tempo);
    const start = liveContext.currentTime + .075;
    if (mode === 'pan') {
      const pan = desk.tracks[3].pan.pan;
      pan.setValueAtTime(0, start);
      pan.setTargetAtTime(state.mix[3].pan / 100, start + 8 * beat, .018);
    }
    const looping = mode === 'loop' || mode === 'hero';
    const startSection = mode === 'part' || mode === 'loop' ? section : 0;
    const total = stepsPerSection * (mode === 'song' || mode === 'hero' ? state.clips.length : 1);
    const mood = state.mood;
    let next = 0;
    function schedule() {
      const horizon = liveContext.currentTime + .10;
      while ((looping || next < total) && start + next * beat < horizon) {
        const part = startSection + Math.floor((next % total) / stepsPerSection);
        const at = start + next * beat;
        if (at >= liveContext.currentTime - .025) {
          step(desk, state.clips[part], mood, next % stepsPerSection, Math.max(at, liveContext.currentTime + .003), beat);
        }
        next++;
      }
    }
    function animate() {
      const position = Math.max(0, (liveContext.currentTime - start) / beat);
      const inPhrase = looping ? position % total : Math.min(total, position);
      const stepIndex = Math.min(total - 1, Math.floor(inPhrase));
      const part = startSection + Math.floor(stepIndex / stepsPerSection);
      showFrame(mode, part, stepIndex % stepsPerSection,
        (startSection * stepsPerSection + inPhrase) / (stepsPerSection * state.clips.length));
      if (!looping && position >= total + renderTail / beat) {
        stop();
        finish();
        return;
      }
      session.frame = requestAnimationFrame(animate);
    }
    schedule();
    session.timer = setInterval(schedule, 26);
    session.frame = requestAnimationFrame(animate);
  }

  async function renderWav(state) {
    const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!Offline) throw new Error('Offline audio unavailable');
    const rate = 44100;
    const beat = secondsPerStep(state.tempo);
    const length = state.clips.length * stepsPerSection * beat + renderTail;
    const ctx = new Offline(2, Math.ceil(length * rate), rate);
    const desk = buildDesk(ctx);
    setMix(desk, state.mix);
    state.clips.forEach((clips, section) => {
      for (let i = 0; i < stepsPerSection; i++) {
        step(desk, clips, state.mood, i, (section * stepsPerSection + i) * beat, beat);
      }
    });
    const rendered = await ctx.startRendering();
    const left = rendered.getChannelData(0);
    const right = rendered.getChannelData(1);
    const data = new ArrayBuffer(44 + rendered.length * 4);
    const view = new DataView(data);
    function tag(offset, word) {
      for (let i = 0; i < word.length; i++) view.setUint8(offset + i, word.charCodeAt(i));
    }
    tag(0, 'RIFF');
    view.setUint32(4, data.byteLength - 8, true);
    tag(8, 'WAVE');
    tag(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 2, true);
    view.setUint32(24, rate, true);
    view.setUint32(28, rate * 4, true);
    view.setUint16(32, 4, true);
    view.setUint16(34, 16, true);
    tag(36, 'data');
    view.setUint32(40, data.byteLength - 44, true);
    for (let i = 0; i < rendered.length; i++) {
      view.setInt16(44 + i * 4, Math.round(Math.max(-1, Math.min(1, left[i])) * 32767), true);
      view.setInt16(46 + i * 4, Math.round(Math.max(-1, Math.min(1, right[i])) * 32767), true);
    }
    return new Blob([data], {type:'audio/wav'});
  }

  window.BandAudio = {
    play, renderWav, tune:tunes[0],
    stop() {
      playGeneration++;
      stop();
    },
    updateMix(mix, mode) {
      if (current && (mode ? current.mode === mode : ['song', 'part', 'loop'].includes(current.mode))) {
        setMix(current.desk, mix, true);
      }
    }
  };
})();
