(() => {
  'use strict';

  const pitch = midi => 440 * 2 ** ((midi - 69) / 12);
  const AUDIO = window.AudioContext || window.webkitAudioContext;

  class SynthAudio {
    constructor(unavailable) {
      this.unavailable = unavailable;
      this.voices = new Set();
      this.strings = new Map();
      this.effects = new Map();
      this.muted = false;
    }

    enable() {
      if (!AUDIO) {
        this.unavailable();
        return false;
      }
      try {
        if (!this.ctx) this.build();
        if (this.ctx.state !== 'running') this.ctx.resume().catch(this.unavailable);
        return true;
      } catch {
        this.unavailable();
        return false;
      }
    }

    build() {
      const ctx = this.ctx = new AUDIO();
      this.mix = ctx.createGain();
      this.scope = ctx.createAnalyser();
      this.scope.fftSize = 2048;
      this.scope.smoothingTimeConstant = 0.62;
      this.limiter = ctx.createWaveShaper();
      // This curve bounds even the sum of multiple notes and both effect returns.
      this.limiter.curve = Float32Array.from({length: 1025}, (_, i) => Math.tanh((i - 512) / 512 * 2.4));
      this.out = ctx.createGain();
      this.out.gain.value = this.muted ? 0 : 0.18;
      this.mix.connect(this.scope).connect(this.limiter).connect(this.out).connect(ctx.destination);
    }

    mute(value) {
      this.muted = value;
      if (this.ctx) this.out.gain.setTargetAtTime(value ? 0 : 0.18, this.ctx.currentTime, 0.012);
    }

    time() { return this.ctx ? this.ctx.currentTime : performance.now() / 1000; }

    makeEffects() {
      const ctx = this.ctx;
      const echo = ctx.createDelay(1);
      echo.delayTime.value = 0.25;
      const repeats = ctx.createGain();
      repeats.gain.value = 0.36;
      const echoOut = ctx.createGain();
      echoOut.gain.value = 0.75;
      echo.connect(repeats).connect(echo);
      echo.connect(echoOut).connect(this.mix);

      if (!this.room) {
        const samples = Math.ceil(ctx.sampleRate * 0.88);
        this.room = ctx.createBuffer(2, samples, ctx.sampleRate);
        let seed = 441;
        for (let channel = 0; channel < 2; channel++) {
          const data = this.room.getChannelData(channel);
          for (let i = Math.round(ctx.sampleRate * 0.012); i < samples; i++) {
            seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
            data[i] = (seed / 0x80000000 - 1) * (1 - i / samples) ** 3.6;
          }
        }
      }
      const reverb = ctx.createConvolver();
      reverb.buffer = this.room;
      const roomOut = ctx.createGain();
      roomOut.gain.value = 0.8;
      reverb.connect(roomOut).connect(this.mix);
      return [echo, reverb, repeats, echoOut, roomOut];
    }

    pluck(midi, hz) {
      if (!this.strings.has(midi)) {
        const rate = this.ctx.sampleRate;
        const period = Math.max(2, Math.round(rate / hz - 0.5));
        const buffer = this.ctx.createBuffer(1, Math.round(rate * 2.6), rate);
        const data = buffer.getChannelData(0);
        let seed = 0x112ff + midi;
        for (let i = 0; i < period; i++) {
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
          data[i] = seed / 0x80000000 - 1;
        }
        // Each round trip loses a little energy. The averaging damps high components first.
        for (let i = period; i < data.length; i++) {
          data[i] = 0.499 * (data[i - period] + (data[i - period - 1] || 0));
        }
        this.strings.set(midi, {buffer, rate: hz * (period + 0.5) / rate});
      }
      const cached = this.strings.get(midi);
      const source = this.ctx.createBufferSource();
      source.buffer = cached.buffer;
      source.playbackRate.value = cached.rate;
      return source;
    }

    voice(midi, patch, {group, start, duration} = {}) {
      if (!this.ctx) return null;
      if (this.voices.size >= 12) {
        const oldest = this.voices.values().next().value;
        this.voices.delete(oldest);
        oldest.end(this.ctx.currentTime, true);
      }
      const ctx = this.ctx;
      const at = Math.max(ctx.currentTime + 0.004, start ?? 0);
      const hz = pitch(midi);
      const nodes = [];
      const sources = [];
      const keep = node => { nodes.push(node); return node; };
      const amp = keep(ctx.createGain());
      const filter = keep(ctx.createBiquadFilter());
      filter.type = 'lowpass';
      filter.Q.value = -3;
      filter.frequency.value = patch.cutoff;
      amp.connect(filter).connect(this.mix);
      // Studio notes have both sends so the effect switches can change while a key is held.
      const sends = [];
      if (patch.echo || patch.reverb || group === 'keys' || group === 'preview') {
        if (!this.effects.has(group)) this.effects.set(group, this.makeEffects());
        const returns = this.effects.get(group);
        for (const [index, active] of [patch.echo, patch.reverb].entries()) {
          const send = keep(ctx.createGain());
          send.gain.value = active ? (index ? 0.75 : 0.64) : 0;
          filter.connect(send).connect(returns[index]);
          sends.push(send);
        }
      }
      const attach = (source, gain, ring) => {
        const level = keep(ctx.createGain());
        level.gain.setValueAtTime(gain, at);
        if (ring) level.gain.exponentialRampToValueAtTime(0.0001, at + ring);
        keep(source).connect(level).connect(amp);
        sources.push(source);
        return source;
      };
      const osc = (type, ratio, gain, ring) => {
        const source = ctx.createOscillator();
        source.type = type;
        source.frequency.value = hz * ratio;
        return attach(source, gain, ring);
      };
      switch (patch.source) {
        case 'flute':
          osc(patch.wave, 1, 0.83);
          osc('sine', 2, 0.11);
          osc('sine', 3, 0.045);
          break;
        case 'organ':
          osc(patch.wave, 1, 0.62);
          osc('sine', 2, 0.24);
          osc('sine', 3, 0.13);
          osc('sine', 4, 0.08);
          break;
        case 'pluck':
          attach(this.pluck(midi, hz), 1.30);
          break;
        case 'bell':
          osc(patch.wave, 1, 0.56, 2.9);
          osc('sine', 2.41, 0.38, 0.72);
          osc('sine', 3.54, 0.23, 0.45);
          osc('sine', 4.87, 0.14, 0.30);
          break;
        case 'laser': {
          const laser = osc(patch.wave, 2, 0.61);
          laser.frequency.exponentialRampToValueAtTime(hz * 0.48, at + 0.28);
          break;
        }
        case 'coin': {
          const coin = osc(patch.wave, 1.5, 0.56);
          coin.frequency.setValueAtTime(hz * 2, at + 0.092);
          break;
        }
        default:
          osc(patch.wave, 1, patch.wave === 'sine' ? 0.83 : 0.64);
      }

      const peak = 0.29;
      const {a, d, s, r} = patch;
      amp.gain.setValueAtTime(0, at);
      amp.gain.linearRampToValueAtTime(peak, at + a);
      amp.gain.linearRampToValueAtTime(peak * s, at + a + d);
      let releaseAt = Infinity;
      let releaseLevel = 0;
      let releaseTime = r;
      const levelAt = when => {
        const t = Math.max(0, when - at);
        if (when >= releaseAt) return releaseLevel * Math.max(0, 1 - (when - releaseAt) / releaseTime);
        if (t < a) return peak * t / a;
        return peak * (1 - (1 - s) * Math.min(1, (t - a) / d));
      };
      const voice = {
        group, at, midi,
        update: next => {
          filter.frequency.setTargetAtTime(next.cutoff, ctx.currentTime, 0.025);
          sends.forEach((send, i) => send.gain.setTargetAtTime(i ? (next.reverb ? 0.75 : 0) : (next.echo ? 0.64 : 0), ctx.currentTime, 0.016));
        },
        end: (when = ctx.currentTime, fast = false) => {
          const time = Math.max(at, fast ? when : Math.max(when, at + 0.075));
          if (!fast && releaseAt !== Infinity) return;
          releaseLevel = (fast && when < at) ? 0 : levelAt(time);
          releaseAt = time;
          releaseTime = fast ? 0.025 : r;
          amp.gain.cancelScheduledValues(time);
          amp.gain.linearRampToValueAtTime(releaseLevel, time);
          amp.gain.linearRampToValueAtTime(0, time + releaseTime);
          sources.forEach(source => source.stop(time + releaseTime + 0.008));
        }
      };
      let remaining = sources.length;
      for (const source of sources) {
        source.onended = () => {
          if (--remaining) return;
          this.voices.delete(voice);
          nodes.forEach(node => node.disconnect());
        };
        source.start(at);
        source.stop(at + 7);
      }
      this.voices.add(voice);
      if (duration != null) voice.end(at + duration);
      return voice;
    }

    stop(group) {
      if (!this.ctx) return;
      this.voices.forEach(voice => {
        if (!group || voice.group === group) voice.end(this.ctx.currentTime, true);
      });
      for (const [name, returns] of this.effects) {
        if (group && group !== name) continue;
        returns.forEach(node => node.disconnect());
        this.effects.delete(name);
      }
    }
  }

  window.SynthAudio = SynthAudio;
  SynthAudio.pitch = pitch;
})();
