export const $ = id => document.getElementById(id);
export const words = (en, zh) => ({ en, zh });
export const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
export const digits = new Intl.NumberFormat('en-US');

export function text(id, value) {
  const node = typeof id === 'string' ? $(id) : id;
  if (node.textContent !== String(value)) node.textContent = value;
}

export function localize(node, en, zh) {
  node.dataset.en = en;
  node.dataset.zh = zh;
  text(node, Lab.L(words(en, zh)));
  return node;
}

export function playState(node, playing, play, pause) {
  node.setAttribute('aria-pressed', String(playing));
  const label = playing ? pause : play;
  localize(node, label.en, label.zh);
}

const watched = new WeakMap();
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) watched.get(entry.target)(entry.isIntersecting);
});
export function watch(el, callback) {
  watched.set(el, callback);
  observer.observe(el);
}

const running = new Set();
let frame = 0;
let last = 0;
function tick(now) {
  frame = 0;
  const dt = last ? Math.min(80, now - last) : 0;
  last = now;
  for (const draw of running) draw(dt, now);
  schedule();
}
function schedule() {
  if (running.size && !document.hidden) {
    if (!frame) frame = requestAnimationFrame(tick);
  } else {
    if (frame) cancelAnimationFrame(frame);
    last = frame = 0;
  }
}
document.addEventListener('visibilitychange', schedule);

// Intent to play is kept separately from visibility so scrolling back resumes the picture.
export function animation(target, draw, initial = false) {
  let visible = false;
  let playing = initial;
  function update() {
    if (playing && visible) running.add(draw);
    else running.delete(draw);
    schedule();
  }
  watch(target, inView => { visible = inView; update(); });
  return {
    get playing() { return playing; },
    set playing(next) { playing = next; update(); }
  };
}

export function listenRange(id, change, format = String) {
  const input = $(id);
  function update() {
    const value = input.valueAsNumber;
    const formatted = format(value);
    text(id + '-value', formatted);
    input.setAttribute('aria-valuetext', formatted);
    change(value);
  }
  input.addEventListener('input', update);
  return { input, update };
}

const animateGrowth = words('Animate growth', '播放生长过程');
const pauseGrowth = words('Pause growth', '暂停生长过程');
export const nextRound = words('Next round', '下一轮');
export function growth(id, draw, interval = 540) {
  const input = $(id + '-step');
  const button = $(id + '-play');
  let elapsed = 0;
  const timer = animation($(id + '-view'), dt => {
    elapsed += dt;
    if (elapsed < interval) return;
    elapsed -= interval;
    set(input.valueAsNumber + 1);
    if (input.valueAsNumber >= Number(input.max)) play(false);
  });
  function play(on) {
    timer.playing = on;
    playState(button, on, reduced.matches ? nextRound : animateGrowth, pauseGrowth);
  }
  function set(step) {
    input.value = step;
    input.setAttribute('aria-valuetext', input.value);
    text(id + '-step-value', input.value);
    draw(input.valueAsNumber, timer.playing);
  }
  input.addEventListener('input', () => { play(false); set(input.valueAsNumber); });
  button.addEventListener('click', () => {
    if (reduced.matches) {
      set(input.valueAsNumber < Number(input.max) ? input.valueAsNumber + 1 : Number(input.min));
      return;
    }
    if (timer.playing) { play(false); return; }
    elapsed = 0;
    play(true);
    const first = Number(input.min);
    set(input.valueAsNumber === first ? first + 1 : first);
  });
  reduced.addEventListener('change', () => play(false));
  play(false);
  set(input.valueAsNumber);
  return { set, stop: () => play(false) };
}

export function surface(id) {
  const canvas = $(id);
  return { canvas, g: canvas.getContext('2d'), w: canvas.width, h: canvas.height };
}

export function background({ g, w, h }, near = '#193743', far = '#0b1822') {
  g.clearRect(0, 0, w, h);
  const gradient = g.createRadialGradient(w * .51, h * .39, 4, w * .51, h * .43, w * .65);
  gradient.addColorStop(0, near);
  gradient.addColorStop(1, far);
  g.fillStyle = gradient;
  g.fillRect(0, 0, w, h);
}

export function path(g, points, close = false) {
  g.beginPath();
  g.moveTo(...points[0]);
  for (let i = 1; i < points.length; i++) g.lineTo(...points[i]);
  if (close) g.closePath();
}

export function fit(points, w, h, pad = 28) {
  let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
  for (const [x, y] of points) {
    left = Math.min(x, left);
    right = Math.max(x, right);
    top = Math.min(y, top);
    bottom = Math.max(y, bottom);
  }
  const scale = Math.min((w - 2 * pad) / (right - left || 1e-9), (h - 2 * pad) / (bottom - top || 1e-9));
  return ([x, y]) => [w / 2 + (x - (left + right) / 2) * scale, h / 2 + (y - (top + bottom) / 2) * scale];
}

export function rng(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
