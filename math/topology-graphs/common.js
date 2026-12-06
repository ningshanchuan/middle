(() => {
  'use strict';

  // Keep these scripts classic so the lesson also runs from file://.
  const { $, $$, L } = window.Lab;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const copy = [];

  function pair(en, zh) {
    const value = { en, zh };
    copy.push(value);
    return value;
  }

  function show(selector, value) {
    const el = $(selector);
    const text = L(value);
    if (el.dataset.topoText !== text) {
      el.dataset.topoText = text;
      el.textContent = text;
    }
  }

  function pressed(selector, key, selection) {
    $$(selector).forEach(button => button.setAttribute('aria-pressed', button.dataset[key] === String(selection)));
  }

  function place(element, x, y) {
    element.style.left = `${x / 4}%`;
    element.style.top = `${y / 2.8}%`;
    return element;
  }

  function mapLabel(x, y, text, variant = '') {
    const el = document.createElement('span');
    el.className = `map-label ${variant}`;
    el.textContent = L(text);
    return place(el, x, y);
  }

  function animate(duration, draw, done = () => {}) {
    if (motion.matches) {
      draw(1);
      done();
      return () => {};
    }
    let frame;
    const start = performance.now();
    const step = now => {
      const t = Math.min(1, (now - start) / duration);
      draw(t);
      if (t < 1) frame = requestAnimationFrame(step);
      else done();
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }

  const ease = t => t * t * (3 - 2 * t);

  window.TopoGraphs = { $, $$, L, pair, copy, show, pressed, mapLabel, animate, ease };
})();
