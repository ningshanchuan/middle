// One transport owns the audio and the visual playheads, including silent practice.
const wgSound = (() => {
  let context, noise, run, ticket = 0, active = '';
  const seconds = () => performance.now() / 1000;
  const silent = { current: seconds, output: seconds, bus: null };
  const colors = {
    bass: [125, 48, .20, .19, 'sine'],
    high: [410, 190, .13, .11, 'triangle'],
    rim: [980, 560, .05, .065, 'triangle', 3200],
    wood: [1440, 940, .06, .095, 'sine', 2100],
    bell: [1140, 1060, .16, .075, 'triangle'],
    gong: [237, 186, .63, .12, 'sine', 770],
    shake: [0, 0, .045, .057, 'sine', 7200],
    clap: [265, 170, .09, .06, 'triangle', 1650],
    click: [1110, 930, .046, .065, 'sine']
  };

  async function clock() {
    if (!window.AudioContext && !window.webkitAudioContext) return silent;
    try {
      if (!context) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        context = new Audio();
        noise = context.createBuffer(1, Math.ceil(context.sampleRate * .7), context.sampleRate);
        const data = noise.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      }
      if (context.state !== 'running') {
        await Promise.race([context.resume(), new Promise(resolve => setTimeout(resolve, 400))]);
      }
    } catch {
      return silent;
    }
    if (context.state !== 'running') return silent;
    const bus = context.createGain();
    bus.gain.value = .55;
    bus.connect(context.destination);
    return {
      bus,
      current: () => context.currentTime,
      output: () => {
        const stamp = context.getOutputTimestamp?.();
        if (stamp?.performanceTime > 0) {
          return Math.min(context.currentTime, stamp.contextTime + (performance.now() - stamp.performanceTime) / 1000);
        }
        return context.currentTime - (context.outputLatency || context.baseLatency || 0);
      }
    };
  }

  function strike(bus, time, voice, strength = 1) {
    if (!bus) return;
    const [from, to, length, volume, wave, band] = colors[voice];
    const envelope = context.createGain();
    envelope.gain.setValueAtTime(.0001, time);
    envelope.gain.exponentialRampToValueAtTime(volume * strength, time + .004);
    envelope.gain.exponentialRampToValueAtTime(.0001, time + length);
    envelope.connect(bus);
    if (from) {
      const tone = context.createOscillator();
      tone.type = wave;
      tone.frequency.setValueAtTime(from, time);
      tone.frequency.exponentialRampToValueAtTime(to, time + length);
      tone.connect(envelope);
      tone.start(time);
      tone.stop(time + length);
      tone.onended = () => envelope.disconnect();
    }
    if (band) {
      const splash = context.createBufferSource();
      const filter = context.createBiquadFilter();
      splash.buffer = noise;
      filter.type = 'bandpass';
      filter.frequency.value = band;
      filter.Q.value = voice === 'gong' ? 8 : .65;
      splash.connect(filter).connect(envelope);
      splash.start(time);
      splash.stop(time + length);
      if (!from) splash.onended = () => envelope.disconnect();
    }
  }

  function stop() {
    ticket++;
    active = '';
    if (!run) return;
    const { timer, frame, bus } = run;
    clearInterval(timer);
    cancelAnimationFrame(frame);
    // Disconnecting the bus cuts already-scheduled notes when changing activities.
    if (bus) bus.disconnect();
    run = null;
  }

  async function play(id, stepTime, schedule, draw, steps = Infinity, finish, onReady) {
    stop();
    active = id;
    const startTicket = ticket;
    const time = await clock();
    if (startTicket !== ticket) {
      time.bus?.disconnect();
      return;
    }
    const start = time.current() + .09;
    let next = 0;
    const cue = () => {
      const now = time.current();
      next = Math.max(next, Math.ceil((now - .02 - start) / stepTime));
      while (next < steps && start + next * stepTime < now + .10) {
        const at = Math.max(now, start + next * stepTime);
        schedule(next++, (voice, strength) => strike(time.bus, at, voice, strength));
      }
    };
    const position = () => (time.output() - start) / stepTime;
    run = { bus: time.bus, position };
    onReady(Boolean(time.bus));
    const tick = () => {
      const phase = position();
      if (phase >= steps) {
        stop();
        finish?.();
        return;
      }
      draw(phase);
      if (run) run.frame = requestAnimationFrame(tick);
    };
    cue();
    run.timer = setInterval(cue, 24);
    run.frame = requestAnimationFrame(tick);
  }

  async function preview(id, voice) {
    if (active) {
      if (active === id && run?.bus) strike(run.bus, context.currentTime + .008, voice, .6);
      return;
    }
    const previewTicket = ticket;
    const time = await clock();
    if (!time.bus) return;
    if (ticket !== previewTicket) {
      time.bus.disconnect();
      return;
    }
    strike(time.bus, time.current() + .008, voice, .6);
    setTimeout(() => time.bus.disconnect(), 200);
  }

  return { play, stop, preview, active: () => active, position: () => run?.position() ?? -Infinity };
})();
