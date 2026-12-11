(() => {
  const { o } = ScarcityData;
  const { $, $$, L } = Lab;
  const art = $('#islandCv');
  const plot = $('#ppfCv');
  const mix = $('#mixYr');
  const motion = $('#islandMotion');
  const robots = $('#robotOut');
  const pizzas = $('#pizzaOut');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const maximum = { robots: 70, pizzas: 140 };
  const initial = { robots: 50, pizzas: 100 };
  let capacity = { ...initial };
  let displayed = { ...initial };
  let point = { robots: 10, pizzas: 98 };
  let mixFraction = .2;
  let following = true;
  let playing = !reduced.matches;
  let visible = false;
  let pointer = null;
  let clock = 0;
  let demoStart = mixFraction;
  let previous = 0;
  let frame = 0;
  let transition = null;
  let eventName = null;
  let geometry;
  let stormAt = -Infinity;
  let artSize;
  let palette;

  const zoneLabels = {
    on: o('◆ On the curve · Efficient', '◆ 曲线上 · 生产有效率'),
    in: o('○ Inside · Possible, with room to produce more', '○ 曲线内 · 可以达到，还能增产'),
    out: o('× Outside · Beyond current capacity', '× 曲线外 · 超出当前生产能力')
  };
  const notes = {
    oven: o('New ovens raise the pizza limit. The robot limit stays the same.', '新烤炉提高了比萨的产量上限。机器人的产量上限不变。'),
    chip: o('Robot technology raises the robot limit. The pizza limit stays the same.', '机器人新技术提高了机器人的产量上限。比萨的产量上限不变。'),
    train: o('The crew learns new skills. The island can make more of both products.', '工人掌握了新技能。小岛的两种产品都能增产。'),
    storm: o('A hurricane damages equipment. Both production limits fall.', '飓风损坏设备。两种产品的产量上限都下降。'),
    reset: o('The original equipment and crew are back.', '小岛恢复了原来的设备和人员。')
  };
  const labels = {
    pizzas: o('Pizzas', '比萨'),
    robots: o('Robots', '机器人'),
    current: o('Current limit', '当前上限'),
    original: o('Original limit', '原始上限'),
    pause: o('Pause island demo', '暂停小岛演示'),
    play: o('Play island demo', '播放小岛演示')
  };
  Lab.registerPool(() => [...Object.values(zoneLabels), ...Object.values(notes), ...Object.values(labels)].map(t => [L(t), Lab.lang]));

  const clamp = (value, lo, hi) => Math.max(lo, Math.min(value, hi));
  const frontier = (x, caps) => caps.pizzas * Math.sqrt(Math.max(0, 1 - (x / caps.robots) ** 2));
  const update = (id, value) => {
    const node = $(id);
    const text = String(value);
    if (node.textContent !== text) node.textContent = text;
  };

  function loadPalette() {
    const style = getComputedStyle(document.body);
    const color = name => style.getPropertyValue(name).trim();
    palette = { ink: color('--ink'), quiet: color('--ink-2'), grid: color('--line'), green: color('--sc-green'), orange: color('--sc-orange'), surface: color('--sc-plot') };
  }

  function sizeCanvas(canvas) {
    const { width, height } = canvas.getBoundingClientRect();
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const backingWidth = Math.max(1, Math.round(width * ratio));
    const backingHeight = Math.max(1, Math.round(height * ratio));
    if (canvas.width !== backingWidth || canvas.height !== backingHeight) {
      canvas.width = backingWidth;
      canvas.height = backingHeight;
    }
    const g = canvas.getContext('2d');
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    return { g, width, height, ratio };
  }

  function measure() {
    artSize = sizeCanvas(art);
    const { g, width, height } = sizeCanvas(plot);
    const left = 45, right = width - 19, top = 49, bottom = height - 45;
    geometry = {
      g, width, height, left, right, top, bottom,
      x: value => left + value / maximum.robots * (right - left),
      y: value => bottom - value / maximum.pizzas * (bottom - top)
    };
    paint(performance.now());
  }

  function zone() {
    if (following) return 'on';
    if (point.robots > displayed.robots || point.pizzas > displayed.pizzas) return 'out';
    const delta = point.pizzas - frontier(point.robots, displayed);
    if (Math.abs(delta) <= .65) return 'on';
    return delta > 0 ? 'out' : 'in';
  }

  function drawPlot() {
    if (!geometry?.width) return;
    const { g, width, height, left, right, top, bottom, x, y } = geometry;
    const { ink, quiet, grid, green, orange, surface } = palette;
    g.clearRect(0, 0, width, height);
    g.font = '600 14px system-ui';
    g.textAlign = 'right';
    for (let value = 0; value <= maximum.pizzas; value += 20) {
      g.strokeStyle = grid;
      g.beginPath(); g.moveTo(left, y(value)); g.lineTo(right, y(value)); g.stroke();
      g.fillStyle = quiet;
      g.fillText(value, left - 7, y(value) + 5);
    }
    g.strokeStyle = quiet;
    g.beginPath(); g.moveTo(left, top); g.lineTo(left, bottom); g.lineTo(right, bottom); g.stroke();
    g.textAlign = 'center';
    for (let value = 0; value <= maximum.robots; value += 10) {
      g.fillText(value, x(value), bottom + 18);
    }
    g.fillStyle = ink;
    g.textAlign = 'left';
    g.fillText(L(labels.pizzas), 12, 22);
    g.textAlign = 'right';
    g.fillText(L(labels.robots), right, height - 8);

    function trace(caps, fromOrigin) {
      g.beginPath();
      if (fromOrigin) { g.moveTo(x(0), y(0)); g.lineTo(x(0), y(caps.pizzas)); }
      else g.moveTo(x(0), y(caps.pizzas));
      for (let i = 1; i <= 72; i++) {
        const angle = i / 72 * Math.PI / 2;
        g.lineTo(x(caps.robots * Math.sin(angle)), y(caps.pizzas * Math.cos(angle)));
      }
    }
    trace(displayed, true);
    g.closePath();
    g.globalAlpha = .11; g.fillStyle = green; g.fill(); g.globalAlpha = 1;
    trace(displayed, false);
    g.lineWidth = 3.3; g.strokeStyle = green; g.stroke();
    const shifted = Math.abs(displayed.robots - initial.robots) + Math.abs(displayed.pizzas - initial.pizzas) > .05;
    if (shifted) {
      trace(initial, false);
      g.setLineDash([5, 5]); g.lineWidth = 1.7; g.strokeStyle = quiet; g.stroke(); g.setLineDash([]);
    }
    for (let i = 0; i <= 5; i++) {
      const robot = i * 10;
      const px = x(robot), py = y(frontier(robot, initial));
      g.beginPath(); g.arc(px, py, 3, 0, Math.PI * 2);
      g.fillStyle = shifted ? quiet : green; g.fill();
      g.fillStyle = ink; g.textAlign = 'left';
      g.fillText('ABCDEF'[i], px + 4, py - 6);
    }
    const pointX = x(point.robots), pointY = y(point.pizzas);
    g.setLineDash([3, 4]); g.lineWidth = 1.4; g.strokeStyle = orange;
    g.beginPath(); g.moveTo(left, pointY); g.lineTo(pointX, pointY); g.lineTo(pointX, bottom); g.stroke();
    g.setLineDash([]);
    g.fillStyle = orange; g.strokeStyle = surface; g.lineWidth = 3;
    g.beginPath(); g.arc(pointX, pointY, 9, 0, Math.PI * 2); g.fill(); g.stroke();

    const legend = shifted ? [[labels.current, green, []], [labels.original, quiet, [4, 4]]] : [[labels.current, green, []]];
    let edge = width - 12;
    g.textAlign = 'right';
    for (const [label, color, dash] of legend.slice().reverse()) {
      const text = L(label);
      g.fillStyle = ink; g.fillText(text, edge, 22);
      edge -= g.measureText(text).width + 6;
      g.setLineDash(dash); g.strokeStyle = color; g.lineWidth = 2;
      g.beginPath(); g.moveTo(edge - 16, 17); g.lineTo(edge, 17); g.stroke();
      g.setLineDash([]);
      edge -= 26;
    }
  }

  function paint(now) {
    if (following) {
      const x = displayed.robots * mixFraction;
      point = { robots: x, pizzas: frontier(x, displayed) };
    }
    const r = Math.round(point.robots), p = Math.round(point.pizzas);
    robots.value = r;
    pizzas.value = p;
    const percent = Math.round(100 * mixFraction);
    mix.value = percent;
    update('#mixOut', percent + '%');
    update('#robotValue', r); update('#pizzaValue', p);
    update('#islandRobots', r); update('#islandPizza', p);
    const status = $('#ppfPill');
    const currentZone = zone();
    if (status.dataset.zone !== currentZone) status.dataset.zone = currentZone;
    update('#ppfPill', L(zoneLabels[currentZone]));
    drawPlot();
    if (artSize?.width) {
      const { g, width, height, ratio } = artSize;
      const rain = reduced.matches ? 0 : Math.max(0, 1 - (now - stormAt) / 650);
      ScarcityIslandArt.draw(g, width, height, ratio, clock / 1000, p, r, mixFraction, playing, rain);
    }
  }

  function tick(now) {
    frame = 0;
    if (playing && visible && !document.hidden) {
      clock += previous ? Math.min(50, now - previous) : 0;
      const target = .51 + .36 * Math.sin(clock / 2180 - 1.03);
      const blend = Math.min(1, clock / 1400);
      mixFraction = demoStart + (target - demoStart) * blend * blend * (3 - 2 * blend);
    }
    if (transition) {
      const fraction = clamp((now - transition.start) / 390, 0, 1);
      const eased = 1 - (1 - fraction) ** 3;
      for (const key of Object.keys(displayed)) displayed[key] = transition.from[key] + (capacity[key] - transition.from[key]) * eased;
      if (fraction === 1) transition = null;
    }
    previous = now;
    paint(now);
    if ((playing && visible && !document.hidden) || transition || now < stormAt + 650) schedule();
    else previous = 0;
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(tick);
  }

  function playState() {
    motion.textContent = playing ? 'Ⅱ' : '▶';
    motion.setAttribute('aria-label', L(playing ? labels.pause : labels.play));
  }

  function stopDemo() {
    playing = false;
    previous = 0;
    playState();
  }

  function announce() {
    $('#ppfAnnounce').textContent = L(zoneLabels[zone()]);
  }

  function renderLanguage() {
    playState();
    if (eventName) $('#eventNote').textContent = L(notes[eventName]);
    paint(performance.now());
  }

  motion.addEventListener('click', () => {
    if (playing) stopDemo();
    else {
      playing = true;
      following = true;
      clock = 0;
      demoStart = mixFraction;
      playState();
    }
    schedule();
  });

  mix.addEventListener('input', () => {
    stopDemo();
    following = true;
    mixFraction = +mix.value / 100;
    paint(performance.now());
  });
  mix.addEventListener('change', announce);

  function setPoint(r, p) {
    stopDemo();
    following = false;
    point = { robots: r, pizzas: p };
    mixFraction = clamp(r / displayed.robots, 0, 1);
    paint(performance.now());
  }
  for (const [slider, key] of [[robots, 'robots'], [pizzas, 'pizzas']]) {
    slider.addEventListener('input', () => {
      const next = { ...point, [key]: +slider.value };
      setPoint(next.robots, next.pizzas);
    });
    slider.addEventListener('change', announce);
  }
  $('#snapCurve').addEventListener('click', () => {
    stopDemo();
    following = true;
    paint(performance.now());
    announce();
  });

  function movePointer(event) {
    const rect = plot.getBoundingClientRect();
    const { left, right, top, bottom, y } = geometry;
    const r = clamp(Math.round((event.clientX - rect.left - left) / (right - left) * maximum.robots), 0, maximum.robots);
    const localY = event.clientY - rect.top;
    const p = clamp(Math.round((bottom - localY) / (bottom - top) * maximum.pizzas), 0, maximum.pizzas);
    const limit = frontier(r, displayed);
    const snapped = r <= displayed.robots && Math.abs(localY - y(limit)) <= 8;
    setPoint(r, snapped ? limit : p);
  }
  plot.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    pointer = event.pointerId;
    plot.setPointerCapture(pointer);
    movePointer(event);
  });
  plot.addEventListener('pointermove', event => {
    if (pointer === event.pointerId) movePointer(event);
  });
  function endPointer(event) {
    if (pointer !== event.pointerId) return;
    pointer = null;
    announce();
  }
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) plot.addEventListener(event, endPointer);

  function setEvent(name) {
    stopDemo();
    const { robots: r, pizzas: p } = capacity;
    const caps = {
      oven: { robots: r, pizzas: Math.min(135, p * 1.25) },
      chip: { robots: Math.min(66, r * 1.25), pizzas: p },
      train: { robots: Math.min(66, r * 1.15), pizzas: Math.min(135, p * 1.15) },
      storm: { robots: Math.max(4, r * .75), pizzas: Math.max(8, p * .75) },
      reset: initial
    };
    capacity = { ...caps[name] };
    if (name === 'reset') {
      mixFraction = .2;
      following = true;
    } else {
      following = false;
    }
    const now = performance.now();
    if (name === 'storm' && !reduced.matches) stormAt = now;
    if (reduced.matches) {
      displayed = { ...capacity };
      transition = null;
    } else {
      transition = { from: { ...displayed }, start: now };
    }
    eventName = name;
    $('#eventNote').textContent = L(notes[name]);
    $('#ppfAnnounce').textContent = L(notes[name]);
    paint(now);
    schedule();
  }

  $$('[data-ev]', $('#ppf')).forEach(button => button.addEventListener('click', () => setEvent(button.dataset.ev)));
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    previous = 0;
    if (visible) schedule();
  }).observe(art);
  document.addEventListener('visibilitychange', () => {
    previous = 0;
    if (!document.hidden) schedule();
  });
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      stopDemo();
      transition = null;
      displayed = { ...capacity };
      stormAt = -Infinity;
    }
    schedule();
  });
  addEventListener('labtheme', () => { loadPalette(); schedule(); });
  const resize = new ResizeObserver(measure);
  resize.observe(art.parentElement);
  resize.observe(plot.parentElement);
  loadPalette();
  measure();
  Lab.onLang(renderLanguage);
})();

