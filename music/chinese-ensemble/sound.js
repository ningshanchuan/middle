(() => {
  'use strict';
  const ensemble = window.ChineseEnsemble;
  const scale = [0, 2, 4, 7, 9];
  const hz = midi => 440 * 2 ** ((midi - 69) / 12);
  const profiles = {
    guzheng: [[1, .74, 1], [2, .28, .66], [3, .18, .45], [4.01, .09, .29], [5.02, .065, .23], [7.03, .035, .15]],
    pipa: [[1, .52, .56], [2, .47, .43], [3.01, .31, .30], [4.03, .16, .24], [5.05, .10, .19], [7.06, .07, .14]],
    guqin: [[1, .9, .83], [2, .20, .39], [3, .12, .29], [4.01, .05, .21]],
    harmonic: [[1, .91, .78], [2, .16, .42], [3, .035, .27]],
    erhu: [[1, .57, 1], [2, .27, 1], [3, .22, .97], [4, .15, .9], [5, .10, .82], [6, .068, .8], [7, .042, .75]],
    dizi: [[1, .85, 1], [2, .34, 1], [3, .22, .93], [4, .12, .9], [5, .12, .93], [6, .10, .83], [8, .06, .82]],
    plain: [[1, .88, 1], [2, .17, .96], [3, .04, .83]],
    drum: [[1, .97, 1], [1.59, .38, .72], [2.14, .24, .53], [2.91, .085, .39]],
    gong: [[1, .61, 1], [1.28, .45, .96], [1.52, .23, .89], [2.07, .24, .81], [2.74, .12, .74], [3.85, .085, .69]]
  };
  let context, mix, noise;

  function unlock(onFail) {
    try {
      if (!context) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return false;
        context = new AudioContext();
        mix = context.createDynamicsCompressor();
        mix.threshold.value = -16;
        mix.ratio.value = 4;
        const master = context.createGain();
        master.gain.value = .48;
        mix.connect(master).connect(context.destination);
        noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
        const data = noise.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = 2 * Math.random() - 1;
      }
      if (context.state === 'suspended' || context.state === 'interrupted') context.resume().catch(onFail);
      return context.state !== 'closed';
    } catch {
      return false;
    }
  }

  function note(kind, f, duration, {when, volume = .85, cents = 0, glide = 0} = {}) {
    if (!mix || context.state === 'closed') return null;
    const at = Math.max(context.currentTime, when ?? context.currentTime);
    const end = at + duration;
    const sustained = ['erhu', 'dizi', 'plain'].includes(kind);
    const attack = sustained ? .066 : kind === 'gong' ? .035 : .008;
    const bus = context.createGain();
    const oscillators = [];
    let stopped = false;
    bus.gain.setValueAtTime(volume, at);
    bus.connect(mix);

    for (const [ratio, weight, decay] of profiles[kind]) {
      const osc = context.createOscillator();
      const env = context.createGain();
      const finish = at + Math.max(attack + .023, duration * decay);
      osc.frequency.setValueAtTime(f * ratio, at);
      osc.detune.setValueAtTime(cents, at);
      if (glide) osc.detune.linearRampToValueAtTime(cents + glide, at + duration * .64);
      if (kind === 'drum') osc.frequency.exponentialRampToValueAtTime(f * ratio * .62, at + .11);
      env.gain.setValueAtTime(.0001, at);
      env.gain.exponentialRampToValueAtTime(weight * .14, at + attack);
      if (sustained) env.gain.setTargetAtTime(weight * .105, at + attack, .045);
      const fade = sustained ? Math.max(at + attack, finish - .085) : at + attack;
      env.gain.exponentialRampToValueAtTime(.0001, finish);
      if (sustained) {
        env.gain.cancelScheduledValues(at + attack + .001);
        env.gain.setValueAtTime(weight * .105, fade);
        env.gain.exponentialRampToValueAtTime(.0001, finish);
      }
      osc.connect(env).connect(bus);
      osc.start(at);
      osc.stop(end + .04);
      oscillators.push(osc);
    }

    if (kind !== 'harmonic' && kind !== 'gong') {
      const source = context.createBufferSource();
      source.buffer = noise;
      source.loop = true;
      const filter = context.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = kind === 'plain' || kind === 'dizi' ? 2400 : kind === 'drum' ? 820 : 1400;
      const env = context.createGain();
      const air = kind === 'plain' || kind === 'dizi' || kind === 'erhu';
      env.gain.setValueAtTime(.0001, at);
      env.gain.exponentialRampToValueAtTime(air ? .052 : .082, at + .012);
      if (air) env.gain.setValueAtTime(.029, Math.max(at + .013, end - .08));
      env.gain.exponentialRampToValueAtTime(.0001, air ? end : Math.min(end, at + .12));
      source.connect(filter).connect(env).connect(bus);
      source.start(at);
      source.stop(end + .04);
    }
    oscillators[0].onended = () => bus.disconnect();

    return {
      bend(value) {
        const time = context.currentTime;
        if (stopped || time >= end) return;
        oscillators.forEach(osc => {
          osc.detune.cancelScheduledValues(time);
          osc.detune.setTargetAtTime(value, time, .025);
        });
      },
      stop() {
        if (stopped || context.currentTime >= end) return;
        stopped = true;
        const time = context.currentTime;
        bus.gain.cancelScheduledValues(time);
        bus.gain.setValueAtTime(time < at ? 0 : volume, time);
        bus.gain.setTargetAtTime(0, time, .018);
      },
      end
    };
  }

  // A steady bow sounds only while the pointer is moving.
  function bow(cents) {
    if (!mix || context.state === 'closed') return null;
    const output = context.createGain();
    const nodes = profiles.erhu.map(([ratio, weight]) => {
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.frequency.value = hz(57) * ratio;
      osc.detune.value = cents;
      gain.gain.value = weight * .095;
      osc.connect(gain).connect(output);
      osc.start();
      return osc;
    });
    output.gain.value = .045;
    output.connect(mix);
    return {
      move(value, strength) {
        const time = context.currentTime;
        nodes.forEach(osc => osc.detune.setTargetAtTime(value, time, .035));
        output.gain.setTargetAtTime(strength, time, .036);
      },
      stop() {
        const time = context.currentTime;
        output.gain.setTargetAtTime(0, time, .02);
        nodes.forEach(osc => osc.stop(time + .15));
        nodes[0].onended = () => output.disconnect();
      }
    };
  }
  ensemble.sound = {unlock, note, bow, hz, scale, now: () => context?.currentTime ?? 0};
})();
