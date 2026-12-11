(() => {
  'use strict';

  const MINT = '#83f6d2', GOLD = '#ffce91', GRID = '#284941';
  const widthHz = 4200, timeWidth = 0.016;
  const clamp = (x, low, high) => Math.min(high, Math.max(low, x));
  const tau = 2 * Math.PI;

  function surface(el) {
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return null;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const sw = Math.round(w * dpr), sh = Math.round(h * dpr);
    if (el.width !== sw || el.height !== sh) {
      el.width = sw;
      el.height = sh;
    }
    const g = el.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    return {g, w, h};
  }

  function grid(g, w, h, cols, rows) {
    g.beginPath();
    for (let col = 0; col <= cols; col++) {
      const x = Math.min(w - 0.5, Math.floor(w * col / cols) + 0.5);
      g.moveTo(x, 0);
      g.lineTo(x, h);
    }
    for (let row = 0; row <= rows; row++) {
      const y = Math.min(h - 0.5, Math.floor(h * row / rows) + 0.5);
      g.moveTo(0, y);
      g.lineTo(w, y);
    }
    g.lineWidth = 1;
    g.strokeStyle = GRID;
    g.stroke();
  }

  function curve(g, w, h, sample, glow = false) {
    g.beginPath();
    const mid = h / 2;
    for (let x = 0; x <= w; x++) {
      const y = mid - clamp(sample(x / w), -1, 1) * (mid - 6);
      if (x === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.lineJoin = 'round';
    if (glow) {
      g.lineWidth = 9;
      g.strokeStyle = '#83f6d21a';
      g.stroke();
      g.lineWidth = 5;
      g.strokeStyle = '#83f6d23b';
      g.stroke();
    }
    g.lineWidth = 2;
    g.strokeStyle = MINT;
    g.stroke();
    g.lineTo(w, mid);
    g.lineTo(0, mid);
    g.closePath();
    const fill = g.createLinearGradient(0, 0, 0, h);
    fill.addColorStop(0, '#83f6d249');
    fill.addColorStop(.5, '#83f6d20a');
    fill.addColorStop(1, '#83f6d22e');
    g.fillStyle = fill;
    g.fill();
  }

  function partials(patch, hz) {
    const out = [];
    const lowpass = frequency => {
      const ratio = frequency / patch.cutoff;
      return 1 / Math.hypot(1 - ratio ** 2, ratio * 10 ** (3 / 20));
    };
    const add = (ratio, level, phase = 0) => {
      const frequency = hz * ratio;
      if (frequency <= widthHz) out.push([frequency, level * lowpass(frequency), phase]);
    };
    if (patch.source === 'pluck') {
      for (let i = 1; i <= 12; i++) add(i, 0.88 / i ** 0.8, i / 3);
      return out;
    }
    const factor = patch.source === 'laser' ? 1.5 : patch.source === 'coin' ? 2 : 1;
    for (let i = 1; i <= 16; i++) {
      if (patch.wave === 'sine' && i > 1) break;
      if ((patch.wave === 'triangle' || patch.wave === 'square') && i % 2 === 0) continue;
      const level = patch.wave === 'triangle' ? 1 / i ** 2 : 1 / i;
      const reversed = (patch.wave === 'sawtooth' && i % 2 === 0) || (patch.wave === 'triangle' && i % 4 === 3);
      add(i * factor, level * (patch.source === 'basic' ? 1 : 0.72), reversed ? Math.PI : 0);
    }
    const extra = {
      organ: [[2, .24], [3, .13], [4, .08]],
      flute: [[2, .11], [3, .045]],
      bell: [[2.41, .38], [3.54, .23], [4.87, .14]]
    };
    for (const [ratio, strength] of extra[patch.source] || []) add(ratio, strength);
    return out;
  }

  function bars(g, w, h, columns) {
    const barW = w / columns.length;
    g.fillStyle = MINT;
    columns.forEach((intensity, i) => {
      const barH = intensity * (h - 6);
      if (barH < 1) return;
      g.fillRect(i * barW + 1, h - 2 - barH, Math.max(1, barW - 2), barH);
    });
  }

  function monitors(wave, freq, patch, hz, engine, live, level, motionPhase) {
    const waveform = surface(wave), spectrum = surface(freq);
    if (!waveform || !spectrum) return;
    const cols = Math.max(24, Math.floor(spectrum.w / 5));
    const levels = new Float32Array(cols);
    grid(waveform.g, waveform.w, waveform.h, 8, 4);
    const centre = Math.floor(waveform.h / 2) + .5;
    waveform.g.strokeStyle = '#56897b';
    waveform.g.beginPath();
    waveform.g.moveTo(0, centre);
    waveform.g.lineTo(waveform.w, centre);
    waveform.g.stroke();
    grid(spectrum.g, spectrum.w, spectrum.h, 8, 4);
    if (live && engine.scope) {
      const analyser = engine.scope;
      if (!engine.waveSamples) {
        engine.waveSamples = new Float32Array(analyser.fftSize);
        engine.freqSamples = new Float32Array(analyser.frequencyBinCount);
      }
      analyser.getFloatTimeDomainData(engine.waveSamples);
      analyser.getFloatFrequencyData(engine.freqSamples);
      const rate = engine.ctx.sampleRate;
      const n = Math.round(rate * timeWidth);
      let start = Math.max(0, analyser.fftSize - n - Math.round(rate / Math.max(hz, 90)));
      const end = analyser.fftSize - n - 1;
      for (let i = start; i < end; i++) {
        if (engine.waveSamples[i] <= 0 && engine.waveSamples[i + 1] > 0.001) {
          start = i;
          break;
        }
      }
      curve(waveform.g, waveform.w, waveform.h, x => 2.6 * engine.waveSamples[start + Math.round(x * n)], true);
      for (let bin = 1; bin < engine.freqSamples.length; bin++) {
        const col = Math.floor(bin * rate / analyser.fftSize / widthHz * cols);
        if (col >= cols) break;
        levels[col] = Math.max(levels[col], clamp((engine.freqSamples[bin] + 71) / 56, 0, 1));
      }
    } else {
      const components = partials(patch, hz);
      // Slow the visual phase so the repeating motion is visible between audio gestures.
      const displayTime = motionPhase / hz;
      const height = Math.min(.8, 1.18 * level) * (.94 + .06 * Math.cos(motionPhase * 2));
      curve(waveform.g, waveform.w, waveform.h, x => height * components.reduce(
        (sum, [f, gain, phase]) => sum + gain * Math.sin(tau * f * (timeWidth * x + displayTime) + phase), 0
      ), true);
      for (const [frequency, level] of components) {
        const col = Math.min(cols - 1, Math.floor(frequency / widthHz * cols));
        levels[col] = Math.max(levels[col], clamp(level ** 0.7 * 0.88, 0, 1));
      }
    }
    bars(spectrum.g, spectrum.w, spectrum.h, levels);
  }

  const ranges = {
    a: {min: .015, max: .65, step: .005},
    d: {min: .05, max: 1.10, step: .01},
    s: {min: 0, max: 1, step: .01},
    r: {min: .04, max: 1.50, step: .01}
  };
  const at = (key, value) => (value - ranges[key].min) / (ranges[key].max - ranges[key].min);
  const from = (key, t) => ranges[key].min + clamp(t, 0, 1) * (ranges[key].max - ranges[key].min);
  const geometry = (w, h) => ({left: 22, top: 23, width: w - 44, height: h - 46});
  const decayGap = width => Math.max(.21, 44 / width);
  function envPoints(patch, width) {
    const attack = .08 + .21 * at('a', patch.a);
    const sustain = attack + decayGap(width) + .10 * at('d', patch.d);
    return [[0, 0], [attack, 1], [sustain, patch.s], [.72, patch.s], [.82 + .18 * at('r', patch.r), 0]];
  }

  function shape(g, baseline, points) {
    g.beginPath();
    points.forEach(([x,y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
    g.lineWidth = 2;
    g.strokeStyle = MINT;
    g.stroke();
    g.lineTo(points.at(-1)[0], baseline);
    g.lineTo(points[0][0], baseline);
    g.closePath();
    g.fillStyle = '#83f6d223';
    g.fill();
  }

  function envelope(el, patch, handles) {
    const plot = surface(el);
    if (!plot) return;
    const {g, w, h} = plot;
    const m = geometry(w, h);
    const X = x => m.left + x * m.width, Y = y => m.top + (1 - y) * m.height;
    grid(g, w, h, 8, 4);
    g.setLineDash([4, 4]);
    g.beginPath();
    g.moveTo(X(.72), 8);
    g.lineTo(X(.72), h - 8);
    g.strokeStyle = GOLD;
    g.stroke();
    g.setLineDash([]);
    const points = envPoints(patch, m.width).map(([x,y]) => [X(x), Y(y)]);
    shape(g, Y(0), points);
    handles.forEach((button, i) => {
      const [x,y] = points[[1,2,4][i]];
      button.style.left = x + 'px';
      button.style.top = y + 'px';
    });
  }

  function dragEnvelope(handle, rect, patch, clientX, clientY) {
    const m = geometry(rect.width, rect.height);
    const t = (clientX - rect.left - m.left) / m.width;
    const v = 1 - (clientY - rect.top - m.top) / m.height;
    if (handle === 'a') return {a: from('a', (t - .08) / .21)};
    if (handle === 'r') return {r: from('r', (t - .82) / .18)};
    const attack = envPoints(patch, m.width)[1][0];
    return {d: from('d', (t - attack - decayGap(m.width)) / .10), s: clamp(v, 0, 1)};
  }

  function clue(el, kind, target, hz) {
    const plot = surface(el);
    if (!plot) return;
    const {g, w, h} = plot;
    grid(g, w, h, 8, 4);
    if (kind === 'wave') {
      const components = partials(target, hz);
      curve(g, w, h, x => .64 * components.reduce((sum, [f, gain, phase]) =>
        sum + gain * Math.sin(tau * f * timeWidth * x + phase), 0));
    } else if (kind === 'a') {
      const points = [[0, 0], [target.a, 1], [target.a + target.d, target.s], [.95, target.s]];
      shape(g, h - 4, points.map(([x,y]) => [4 + x * (w - 8), h - 4 - y * (h - 11)]));
    } else if (kind === 'cutoff') {
      const columns = new Float32Array(24);
      for (const [f, value] of partials(target, hz)) {
        const col = Math.min(columns.length - 1, Math.floor(f / widthHz * columns.length));
        columns[col] = Math.max(columns[col], clamp(value ** .65, 0, 1));
      }
      bars(g, w, h, columns);
    } else {
      const baseline = h - 5;
      const points = Array.from({length:101}, (_, i) => {
        const t = i / 100;
        let gain;
        if (kind === 'tail') {
          gain = Math.min(1, t / (target.source === 'pluck' ? .025 : .045)) *
            (target.source === 'pluck' ? Math.exp(-5 * t) : .85);
        } else {
          const strike = Math.exp(-24 * t) * Math.min(1, t * 80);
          const echo = t >= .2 ? .49 ** Math.floor(t / .2) * Math.exp(-42 * (t % .2)) : 0;
          const tail = .36 * (1 - Math.exp(-34 * t)) * Math.exp(-5.5 * t);
          gain = strike + (target.echo ? echo : 0) + (target.reverb ? tail : 0);
        }
        return [4 + t * (w - 8), baseline - gain * (h - 10)];
      });
      shape(g, baseline, points);
    }
  }

  function timeline(el, events, total, position) {
    const plot = surface(el);
    if (!plot) return;
    const {g, w, h} = plot;
    g.fillStyle = '#ffffff0b';
    g.fillRect(w / 4, 0, w / 4, h);
    g.fillRect(w * .75, 0, w / 4, h);
    grid(g, w, h, 16, 4);
    g.beginPath();
    g.moveTo(w / 2, 0);
    g.lineTo(w / 2, h);
    g.strokeStyle = '#779c8d';
    g.stroke();
    for (const note of events) {
      const left = note.at / total * w;
      const length = Math.max(4, Math.min(w - left, (note.duration ?? Math.max(.09, position - note.at)) / total * w));
      const y = h - 10 - (note.midi - 60) / 11 * (h - 20);
      g.fillStyle = note.at >= total / 2 ? GOLD : MINT;
      g.beginPath();
      g.roundRect(left, y - 2, length, 5, 2);
      g.fill();
    }
    if (position >= 0) {
      const x = Math.min(w - 1, position / total * w);
      g.fillStyle = '#f8fff8';
      g.fillRect(x, 0, 2, h);
    }
  }

  window.SynthPlots = {monitors, envelope, dragEnvelope, clue, timeline, ranges, clamp};
})();
