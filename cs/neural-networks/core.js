(() => {
  'use strict';

  const el = id => document.getElementById(id);
  const pair = (en, zh) => ({ en, zh });
  const rows = new Map();
  const readouts = new Map();
  const rendered = new WeakMap();
  function remember(text) {
    for (const lang of ['en', 'zh']) rows.set(lang + '|' + text[lang], [text[lang], lang]);
  }
  function bank(entries) {
    Object.values(entries).forEach(remember);
    return entries;
  }
  function say(id, text) {
    const host = el(id);
    const value = typeof text === 'object' ? Lab.L(text) : String(text);
    if (rendered.get(host) !== value) {
      rendered.set(host, value);
      host.textContent = value;
    }
    if (typeof text !== 'object') readouts.set(Lab.lang + '|' + id, [value, Lab.lang]);
  }
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  const winner = values => values.reduce((best, value, i) => value > values[best] ? i : best, 0);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  function random(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  // Logical drawing coordinates stay in CSS pixels at every device pixel ratio.
  function canvas(id) {
    const host = el(id);
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return null;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const pixelsWide = Math.round(w * ratio), pixelsHigh = Math.round(h * ratio);
    if (host.width !== pixelsWide) host.width = pixelsWide;
    if (host.height !== pixelsHigh) host.height = pixelsHigh;
    const ctx = host.getContext('2d');
    ctx.setTransform(pixelsWide / w, 0, 0, pixelsHigh / h, 0, 0);
    return { ctx, w, h };
  }
  function watchCanvas(ids, draw) {
    const observer = new ResizeObserver(() => draw());
    ids.forEach(id => observer.observe(el(id)));
  }

  function onView(host, show) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.intersectionRatio >= .35)) return;
      observer.disconnect();
      show();
    }, { threshold: .35 });
    observer.observe(host);
  }

  // Train dense layers with tanh hidden units. The final layer produces logits:
  // one for the dot lab (sigmoid), three for the sketch lab (softmax).
  class Network {
    constructor(sizes, seed) {
      const rng = random(seed);
      this.update = 0;
      this.layers = sizes.slice(1).map((outputs, i) => {
        const inputs = sizes[i], stride = inputs + 1, length = outputs * stride;
        const scale = Math.sqrt(6 / (inputs + outputs));
        const w = Float64Array.from({ length }, (_, j) => j % stride === inputs ? 0 : (2 * rng() - 1) * scale);
        return { inputs, outputs, stride, w, grad: new Float64Array(length),
          mean: new Float64Array(length), variance: new Float64Array(length),
          value: new Float64Array(outputs), delta: new Float64Array(outputs) };
      });
      this.binary = sizes.at(-1) === 1;
    }

    forward(input) {
      let previous = input;
      for (const layer of this.layers) {
        const { inputs, outputs, stride, w, value } = layer;
        const final = layer === this.layers.at(-1);
        for (let i = 0; i < outputs; i++) {
          const start = i * stride;
          let sum = w[start + inputs];
          for (let j = 0; j < inputs; j++) sum += w[start + j] * previous[j];
          value[i] = final ? sum : Math.tanh(sum);
        }
        previous = value;
      }
      if (this.binary) {
        previous[0] = 1 / (1 + Math.exp(-previous[0]));
      } else {
        const max = Math.max(...previous);
        let sum = 0;
        for (let i = 0; i < previous.length; i++) sum += previous[i] = Math.exp(previous[i] - max);
        for (let i = 0; i < previous.length; i++) previous[i] /= sum;
      }
      return previous;
    }

    predict(input) {
      const probabilities = this.forward(input);
      return this.binary ? Number(probabilities[0] >= .5) : winner(probabilities);
    }

    measure(examples) {
      let sum = 0, matches = 0;
      for (const { x, y } of examples) {
        const p = this.forward(x);
        const selected = this.binary ? (y ? p[0] : 1 - p[0]) : p[y];
        sum -= Math.log(Math.max(1e-12, selected));
        matches += this.binary ? Number(Number(p[0] >= .5) === y) : Number(winner(p) === y);
      }
      return { loss: sum / examples.length, matches };
    }

    train(examples, rate) {
      for (const layer of this.layers) layer.grad.fill(0);
      for (const { x, y } of examples) {
        const output = this.forward(x);
        for (let k = this.layers.length - 1; k >= 0; k--) {
          const layer = this.layers[k], next = this.layers[k + 1];
          const previous = k ? this.layers[k - 1].value : x;
          const { inputs, outputs, stride, value, grad, delta } = layer;
          for (let i = 0; i < outputs; i++) {
            let error = 0;
            if (next) {
              for (let j = 0; j < next.outputs; j++) error += next.w[j * next.stride + i] * next.delta[j];
              error *= 1 - value[i] * value[i];
            } else {
              error = output[i] - (this.binary ? y : Number(i === y));
            }
            delta[i] = error;
            const start = i * stride;
            for (let j = 0; j < inputs; j++) grad[start + j] += error * previous[j];
            grad[start + inputs] += error;
          }
        }
      }
      // Adam rescales each downhill update using a history of recent gradients.
      const step = ++this.update;
      const correctMean = 1 - .9 ** step, correctVariance = 1 - .999 ** step;
      for (const { w, grad, mean, variance } of this.layers) {
        for (let j = 0; j < w.length; j++) {
          const gradient = grad[j] / examples.length;
          mean[j] = .9 * mean[j] + .1 * gradient;
          variance[j] = .999 * variance[j] + .001 * gradient * gradient;
          w[j] -= rate * (mean[j] / correctMean) / (Math.sqrt(variance[j] / correctVariance) + 1e-8);
        }
      }
    }
  }

  window.NeuralLesson = { el, pair, bank, rows, readouts, say, clamp, winner, reduced, random, canvas, watchCanvas, onView, Network };
})();
