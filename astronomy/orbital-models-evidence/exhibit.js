(() => {
  'use strict';

  const $ = Lab.$;
  const t = (en, zh) => ({en, zh});
  const words = {
    play: t('Play', '播放'),
    pause: t('Pause', '暂停'),
    replay: t('Replay', '重播'),
    sun: t('Sun', '太阳'),
    earth: t('Earth', '地球'),
    mars: t('Mars', '火星'),
    venus: t('Venus', '金星'),
    epicycle: t('Epicycle center', '本轮圆心'),
    eastward: t('Drifting east', '向东移动'),
    westward: t('Drifting west · retrograde', '向西移动 · 逆行'),
    dark: t('Dark disk', '全暗'),
    nearDark: t('Nearly dark', '几乎全暗'),
    crescent: t('Crescent', '弯月相'),
    half: t('Half lit', '接近半圆相'),
    gibbous: t('Gibbous', '凸相'),
    nearFull: t('Nearly full', '接近全相'),
    full: t('Full disk', '全相'),
    marsSun: t('Earth takes the inner orbit and overtakes Mars. Both move around the Sun.', '地球走内圈，赶上并超过火星。两颗行星都绕太阳运行。'),
    marsEarth: t('Earth stays fixed. Mars follows a small circle, the epicycle. Its center moves around Earth.', '地球静止。火星绕着小圆运动，这个小圆叫本轮。本轮的圆心绕地球移动。'),
    copernicus: t('Earth and Venus orbit the Sun. The Sun stays at the center of the diagram.', '地球和金星都绕太阳运行。图中的太阳保持在中心。'),
    ptolemy: t('Earth stays fixed. Venus’s small circle stays on the near side of the Sun in this setup.', '地球静止。在这一模型中，金星的小圆始终在太阳靠近地球的一侧。'),
    tycho: t('The Sun orbits a fixed Earth. Venus follows the Sun around Earth while orbiting it. The view through the telescope stays the same as in Copernicus’s model.', '太阳绕静止的地球运行，金星则绕太阳运行。望远镜里看到的金星与哥白尼模型相同。'),
    trail: t('Orange dots trace the path of Mars, including where it doubles back against the stars.', '橙色光点标出火星的轨迹，其中有一段在恒星背景前折返。'),
    sketch: t('Galileo’s sketches showing disks and crescents of Venus alongside other planetary drawings.', '伽利略的草图，画有金星的圆面、弯月形及其他行星。'),
    hubble: t('Hubble’s photograph of the orange disk of Mars against black space.', '哈勃拍下的火星，橙红色的圆面衬在黑色太空中。'),
    related: t('Related astronomy lessons', '相关天文课程'),
    curriculum: t('Grade 7 Earth and Maps enrichment · Georgia S6E1a', '人教版七年级上册《地球和地图》科学史拓展 · 美国佐治亚州 S6E1a'),
    description: t('Follow Mars as it loops through the stars, then use Venus’s phases to test historical models of the solar system.', '跟随火星在星空中折返，再用金星的位相检验历史上的太阳系模型。'),
    voice: t('Read-aloud voice', '朗读声音'),
    fullScreen: t('Full screen', '全屏'),
    exitFullScreen: t('Exit full screen', '退出全屏'),
    schematicSize: t('Disk size is illustrative', '圆面大小为示意'),
    angularSize: t('Disk width · {n} arcseconds', '视直径 · {n} 角秒'),
    day: t('Day {n}', '第 {n} 天'),
    lit: t('{n}% lit', '亮面占 {n}%'),
    degrees: t('{n} degrees', '{n} 度')
  };
  const bilingual = ({en, zh}) => [[en, 'en'], [zh, 'zh']];
  const withNumber = (pair, n) => t(pair.en.replace('{n}', n), pair.zh.replace('{n}', n));
  const phaseText = percent => {
    const phase = phaseName(percent);
    const lit = withNumber(words.lit, percent);
    return t(`${phase.en} · ${lit.en}`, `${phase.zh} · ${lit.zh}`);
  };
  Lab.readAll(() => {
    // Include collapsed and alternate exhibit text alongside the normal page scan.
    const labels = Lab.$$('.orbit-hero [data-zh], main [data-zh], main [data-zh-html], .lab-nav [data-zh], .lab-footer [data-zh]');
    const template = document.createElement('template');
    const plain = html => { template.innerHTML = html; return template.content.textContent; };
    const staticText = labels.map(({dataset}) => dataset.enHtml === undefined ? dataset : t(plain(dataset.enHtml), plain(dataset.zhHtml)));
    const credits = Lab.$$('.orbit-credit').map(el => {
      const credit = lang => Array.from(el.childNodes, node => node.dataset?.[lang] ?? node.textContent).join('').trim();
      return t(credit('en'), credit('zh'));
    });
    return [...Object.values(words).filter(pair => !pair.en.includes('{n}')), ...staticText, ...credits, Lab.UI.theme].flatMap(bilingual);
  });
  const values = (max, format, start = 0) => Array.from({length: max - start + 1}, (_, i) => format(start + i)).flatMap(bilingual);
  Lab.registerPool(() => [
    ...values(200, day => withNumber(words.day, day)),
    ...values(360, angle => t(`${angle}°`, `${angle}°`)),
    ...values(100, phaseText),
    ...values(61, size => withNumber(words.angularSize, size), 10)
  ]);

  const fullTurn = Math.PI * 2;
  const radians = Math.PI / 180;
  const limit = (value, min, max) => Math.max(min, Math.min(max, value));
  const circlePoint = (radius, angle) => ({x: radius * Math.cos(angle), y: radius * Math.sin(angle)});
  const sunColor = '#ffd18a';
  const earthColor = '#9be6ff';
  const marsColor = '#ff936b';
  const venusColor = '#ffe0a5';
  const sightColor = '#a4e1f5';
  const mutedColor = '#afc2dc';
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function disc(ctx, x, y, color, radius) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, fullTurn);
    ctx.fill();
  }

  function orbit(ctx, x, y, radius, yRadius, color, dash = []) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.ellipse(x, y, radius, yRadius, 0, 0, fullTurn);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function line(ctx, from, to, color, dash = []) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function vector(ctx, from, to, color, dash = []) {
    line(ctx, from, to, color, dash);
    const direction = Math.atan2(to.y - from.y, to.x - from.x);
    for (const turn of [-0.52, 0.52]) {
      const offset = circlePoint(9, direction + turn);
      line(ctx, to, {x: to.x - offset.x, y: to.y - offset.y}, color);
    }
  }

  function label(ctx, name, x, y, color, align = 'center') {
    ctx.font = '650 14px system-ui, sans-serif';
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#0b1527';
    ctx.strokeText(Lab.L(name), x, y);
    ctx.fillStyle = color;
    ctx.fillText(Lab.L(name), x, y);
  }

  function planet(ctx, point, color, radius) {
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = 13;
    disc(ctx, point.x, point.y, color, radius);
    ctx.restore();
    disc(ctx, point.x - radius * .2, point.y - radius * .27, '#fff8dc9c', radius * .29);
  }

  function mapLabels(ctx, width, height, markers) {
    ctx.font = '650 14px system-ui, sans-serif';
    const places = [];
    for (const {point, name, color} of markers) {
      const half = ctx.measureText(Lab.L(name)).width / 2 + 3;
      const choices = [
        {x: point.x, y: point.y - 19},
        {x: point.x, y: point.y + 19},
        {x: point.x + half + 13, y: point.y},
        {x: point.x - half - 13, y: point.y},
        {x: point.x, y: point.y + 35},
        {x: point.x, y: point.y - 35}
      ].map(({x, y}) => ({x: limit(x, half + 6, width - half - 6), y: limit(y, 50, height - 12)}));
      const place = choices.find(({x, y}) =>
        places.every(p => Math.abs(p.y - y) >= 17 || Math.abs(p.x - x) >= p.half + half) &&
        markers.every(m => Math.abs(m.point.y - y) > 15 || Math.abs(m.point.x - x) > half + 9)
      ) || choices[0];
      places.push({...place, half});
      label(ctx, name, place.x, place.y, color);
    }
  }

  function surface(id) {
    const element = $(id);
    const ctx = element.getContext('2d');
    let previousWidth = 0;
    let previousHeight = 0;
    return {
      element,
      draw(paint) {
        if (!ctx) return;
        const width = element.clientWidth;
        const height = element.clientHeight;
        if (!width || !height) return;
        const ratio = Math.min(devicePixelRatio || 1, 2);
        const w = Math.round(width * ratio);
        const h = Math.round(height * ratio);
        const resized = w !== previousWidth || h !== previousHeight;
        if (resized) {
          element.width = previousWidth = w;
          element.height = previousHeight = h;
        }
        ctx.setTransform(w / width, 0, 0, h / height, 0, 0);
        ctx.clearRect(0, 0, width, height);
        ctx.save();
        paint(ctx, width, height, resized);
        ctx.restore();
      }
    };
  }

  // Viewport-aware playback and native keyboard/touch scrubbing for both instruments.
  function transport({host, slider, button, clock, initial, speed, timestamp, paint}) {
    const max = +slider.max;
    let value = initial;
    let playing = !reduceMotion.matches;
    let visible = false;
    let frame = 0;
    let previous = 0;

    function syncText() {
      const action = playing ? words.pause : value === max ? words.replay : words.play;
      putText(button, Lab.L(action));
    }

    function render() {
      const rounded = Math.round(value);
      if (+slider.value !== rounded) slider.value = rounded;
      const time = timestamp(rounded);
      if (clock.textContent !== time) clock.textContent = time;
      paint(value);
    }

    function queue() {
      if (playing && visible && !document.hidden && !frame) frame = requestAnimationFrame(tick);
    }

    function tick(now) {
      frame = 0;
      if (!playing || !visible || document.hidden) {
        previous = 0;
        return;
      }
      if (previous) value = Math.min(max, value + Math.min(now - previous, 48) * speed / 1000);
      previous = now;
      render();
      if (value === max) setPlaying(false);
      queue();
    }

    function setPlaying(next) {
      playing = next;
      previous = 0;
      syncText();
      queue();
    }

    function seek(next) {
      value = limit(next, 0, max);
      setPlaying(false);
      render();
    }

    button.addEventListener('click', () => {
      if (!playing && value === max) value = 0;
      setPlaying(!playing);
      render();
    });
    slider.addEventListener('input', () => seek(+slider.value));
    slider.addEventListener('pointerdown', () => setPlaying(false));
    slider.addEventListener('focus', () => setPlaying(false));
    document.addEventListener('visibilitychange', () => { previous = 0; queue(); });
    reduceMotion.addEventListener('change', event => {
      if (event.matches) setPlaying(false);
    });
    const watch = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      previous = 0;
      queue();
    });
    watch.observe(host);
    Lab.onLang(() => { syncText(); render(); });
    return {seek, render, value: () => value};
  }

  // Align the orbits near day 100. Tilt Mars around the x-axis, then rotate both
  // orbits so the passage takes place away from the line where their planes meet.
  const tilt = 3.6 * radians;
  const alignment = 45 * radians;
  function marsPositions(day) {
    const offset = day - 100;
    const e = circlePoint(1, alignment + fullTurn * offset / 365.256);
    const m = circlePoint(1.524, alignment + fullTurn * offset / 686.980);
    const center = {x: m.x, y: m.y * Math.cos(tilt)};
    const relative = {x: center.x - e.x, y: center.y - e.y};
    const z = m.y * Math.sin(tilt);
    return {e, center, relative, z};
  }

  function skyCoordinate(day) {
    const {relative, z} = marsPositions(day);
    return {
      x: Math.atan2(relative.y, relative.x),
      y: Math.atan2(z, Math.hypot(relative.x, relative.y))
    };
  }

  const samples = Array.from({length: 201}, (_, day) => skyCoordinate(day));
  const bounds = {
    minX: Math.min(...samples.map(point => point.x)),
    maxX: Math.max(...samples.map(point => point.x)),
    minY: Math.min(...samples.map(point => point.y)),
    maxY: Math.max(...samples.map(point => point.y))
  };
  const stars = Array.from({length: 480}, (_, i) => {
    const seed = n => (Math.sin((i + 1) * n) * 43758.5453) % 1 + 1;
    return [seed(12.9898) % 1, seed(78.233) % 1, seed(37.719) % 1, seed(32.893) % 1];
  });
  let skyPlate;

  function makeSky(width, height, resolution, project) {
    const plate = document.createElement('canvas');
    plate.width = resolution.width;
    plate.height = resolution.height;
    const ctx = plate.getContext('2d');
    ctx.scale(plate.width / width, plate.height / height);
    const starCount = Math.round(limit(width * height / 620, 125, stars.length));
    for (const [x, y, size, brightness] of stars.slice(0, starCount)) {
      disc(ctx, x * width, y * height, `rgba(220,232,255,${.14 + brightness * .65})`, .28 + size * size * .89);
    }
    for (const [x, y, size, brightness] of stars.slice(0, 15)) {
      const px = x * width;
      const py = y * height;
      const glow = ctx.createRadialGradient(px, py, 0, px, py, 7);
      glow.addColorStop(0, `rgba(162,193,255,${.24 + brightness * .32})`);
      glow.addColorStop(1, '#a2c1ff00');
      disc(ctx, px, py, glow, 7);
      disc(ctx, px, py, '#e8f1fc', .8 + size);
    }
    ctx.strokeStyle = '#9eb9df22';
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 6]);
    ctx.strokeRect(15.5, 45.5, width - 31, height - 79);
    ctx.setLineDash([]);

    // Split by the sign of longitude change. Dashes identify the reverse
    // motion independently of the color of the trail.
    let start = 0;
    while (start < samples.length - 1) {
      const reverse = samples[start + 1].x < samples[start].x;
      let end = start + 1;
      while (end < samples.length - 1 && (samples[end + 1].x < samples[end].x) === reverse) end++;
      ctx.beginPath();
      const first = project(samples[start]);
      ctx.moveTo(first.x, first.y);
      for (let j = start + 1; j <= end; j++) {
        const point = project(samples[j]);
        ctx.lineTo(point.x, point.y);
      }
      ctx.save();
      ctx.shadowColor = reverse ? '#ff7548' : '#ffae82';
      ctx.shadowBlur = 9;
      ctx.setLineDash(reverse ? [5, 4] : []);
      ctx.lineWidth = reverse ? 2.5 : 1.5;
      ctx.strokeStyle = reverse ? '#ffae88' : '#dba38e';
      ctx.stroke();
      ctx.restore();
      start = end;
    }
    for (let j = 0; j < samples.length; j += 10) {
      const point = project(samples[j]);
      disc(ctx, point.x, point.y, '#ffd2ae', j % 50 ? 2.1 : 3.1);
    }
    return plate;
  }

  function drawSky(ctx, width, height, day, resized) {
    const pad = width * .105;
    const project = point => ({
      x: pad + (width - 2 * pad) * (point.x - bounds.minX) / (bounds.maxX - bounds.minX),
      y: height - 54 - (height - 114) * (point.y - bounds.minY) / (bounds.maxY - bounds.minY)
    });
    if (resized || !skyPlate) skyPlate = makeSky(width, height, ctx.canvas, project);
    ctx.drawImage(skyPlate, 0, 0, width, height);
    const steps = Math.min(25, Math.floor(day));
    for (let i = steps; i > 0; i--) {
      line(ctx, project(skyCoordinate(day - i)), project(skyCoordinate(day - i + 1)), `rgba(255,211,151,${.10 + .8 * (1 - i / 25)})`);
    }
    const active = project(skyCoordinate(day));
    const halo = ctx.createRadialGradient(active.x, active.y, 1, active.x, active.y, 29);
    halo.addColorStop(0, '#ffc397bd');
    halo.addColorStop(.31, '#ff824c6e');
    halo.addColorStop(1, '#ff824c00');
    disc(ctx, active.x, active.y, halo, 29);
    orbit(ctx, active.x, active.y, 11, 11, '#ffd9b6b0');
    disc(ctx, active.x, active.y, marsColor, 5.2);
    disc(ctx, active.x - 1, active.y - 1, '#ffe2bc', 2.4);
  }

  function drawMarsMap(ctx, width, height, day, model) {
    const earthCentered = model === 'earth';
    const {e, center, relative} = marsPositions(day);
    const origin = {x: width / 2, y: height * .56};
    const scale = Math.min(width - 36, height - 78) * (earthCentered ? .181 : .268);
    const project = point => ({x: origin.x + scale * point.x, y: origin.y - scale * point.y});
    const observer = earthCentered ? origin : project(e);
    const mars = project(earthCentered ? relative : center);
    const sun = earthCentered ? project({x: -e.x, y: -e.y}) : origin;
    orbit(ctx, origin.x, origin.y, scale, scale, earthCentered ? '#ffce9e67' : '#79caea70');
    orbit(ctx, origin.x, origin.y, 1.524 * scale, 1.524 * scale * Math.cos(tilt), '#ffad8769');
    const hub = project(center);
    if (earthCentered) {
      orbit(ctx, hub.x, hub.y, scale, scale, '#ffce9eb3', [3, 4]);
      disc(ctx, hub.x, hub.y, '#ffe0ba', 2.3);
    }
    vector(ctx, observer, mars, sightColor, [4, 4]);
    planet(ctx, sun, sunColor, 8);
    planet(ctx, observer, earthColor, 5.4);
    planet(ctx, mars, marsColor, 5.9);
    const markers = [
      {point: sun, color: sunColor, name: words.sun},
      {point: observer, color: earthColor, name: words.earth},
      {point: mars, color: marsColor, name: words.mars}
    ];
    if (earthCentered) markers.push({point: hub, color: mutedColor, name: words.epicycle});
    mapLabels(ctx, width, height, markers);
  }

  const venusOrbit = {
    solar: {earthX: -1, center: 0, radius: .723},
    ptolemy: {earthX: -1, center: -.58, radius: .21}
  };

  function venusGeometry(angle, model) {
    const orbit = model === 'ptolemy' ? venusOrbit.ptolemy : venusOrbit.solar;
    const earth = {x: orbit.earthX, y: 0};
    const sun = {x: 0, y: 0};
    const venus = {x: orbit.center - orbit.radius * Math.cos(angle), y: orbit.radius * Math.sin(angle)};
    const toSun = {x: -venus.x, y: -venus.y};
    const toEarth = {x: earth.x - venus.x, y: -venus.y};
    const distance = Math.hypot(toEarth.x, toEarth.y);
    const cosine = limit((toSun.x * toEarth.x + toSun.y * toEarth.y) / (Math.hypot(toSun.x, toSun.y) * distance), -1, 1);
    const direction = venus.y < 0 ? -1 : 1;
    // A complete phase cycle spans about 584 Earth days.
    const orientation = -angle * 583.92 / 365.256;
    return {orbit, earth, sun, venus, cosine, distance, direction, orientation};
  }

  function drawVenusMap(ctx, width, height, geometry, model) {
    const {orbit: ring, earth, sun, venus, orientation} = geometry;
    const earthCentered = model !== 'copernicus';
    const ptolemaic = model === 'ptolemy';
    const origin = earthCentered ? earth : sun;
    const extent = model === 'tycho' ? 1 + ring.radius : 1;
    const scale = Math.min(width - 45, height - 90) / (2 * extent);
    const center = {x: width / 2, y: height * .565};
    const c = Math.cos(orientation);
    const s = Math.sin(orientation);
    const project = point => {
      const x = point.x - origin.x;
      const y = point.y - origin.y;
      return {x: center.x + scale * (x * c - y * s), y: center.y - scale * (x * s + y * c)};
    };
    const earthPoint = project(earth);
    const sunPoint = project(sun);
    const venusPoint = project(venus);
    const hub = project({x: ring.center, y: 0});
    const radius = ring.radius * scale;
    orbit(ctx, center.x, center.y, scale, scale, earthCentered ? '#ffce9e74' : '#79caea82');
    orbit(ctx, hub.x, hub.y, radius, radius, '#ffce9eb3', ptolemaic ? [4, 4] : []);
    vector(ctx, earthPoint, venusPoint, sightColor, [4, 4]);
    vector(ctx, sunPoint, venusPoint, '#ffd48b');
    planet(ctx, earthPoint, earthColor, 5.8);
    planet(ctx, sunPoint, sunColor, 8);
    planet(ctx, venusPoint, venusColor, 5.6);
    mapLabels(ctx, width, height, [
      {point: earthPoint, name: words.earth, color: earthColor},
      {point: sunPoint, name: words.sun, color: sunColor},
      {point: venusPoint, name: words.venus, color: venusColor}
    ]);
  }

  function phaseName(percent) {
    if (percent === 0) return words.dark;
    if (percent === 1) return words.nearDark;
    if (percent < 47) return words.crescent;
    if (percent <= 53) return words.half;
    if (percent < 94) return words.gibbous;
    return percent === 100 ? words.full : words.nearFull;
  }

  function drawVenusDisc(ctx, width, height, {cosine, distance, direction}, ptolemaic) {
    const x = width / 2;
    const y = height * .55;
    const maxRadius = Math.min(height * .34, width * .22);
    // Use one magnification for the circular solar model. The historical
    // Ptolemaic sketch shows the illumination geometry at a fixed size.
    const radius = maxRadius * (ptolemaic ? .62 : .277 / distance);
    const glow = ctx.createRadialGradient(x, y, radius * .7, x, y, radius * 1.9);
    glow.addColorStop(0, '#ffe2a84b');
    glow.addColorStop(.48, '#a88e5466');
    glow.addColorStop(1, '#a88e5400');
    disc(ctx, x, y, glow, radius * 1.9);
    for (const [fraction, color] of [[1.25, '#bdb2cc30'], [1.5, '#bdb2cc1a']]) {
      orbit(ctx, x, y, radius * fraction, radius * fraction, color);
    }
    ctx.translate(x, y);
    ctx.scale(direction, 1);
    disc(ctx, 0, 0, '#212538', radius);
    orbit(ctx, 0, 0, radius, radius, '#e4d4bd67');

    // Project the terminator as a half ellipse. Its signed width is
    // the cosine of the angle Sun–Venus–Earth times the disk radius.
    const k = .55228475;
    const terminator = -cosine * radius;
    ctx.beginPath();
    ctx.arc(0, 0, radius, -Math.PI / 2, Math.PI / 2);
    ctx.bezierCurveTo(k * terminator, radius, terminator, k * radius, terminator, 0);
    ctx.bezierCurveTo(terminator, -k * radius, k * terminator, -radius, 0, -radius);
    ctx.closePath();
    ctx.clip();
    const lit = ctx.createRadialGradient(radius * .4, -radius * .28, 1, 0, 0, radius * 1.17);
    lit.addColorStop(0, '#fff3d3');
    lit.addColorStop(.72, '#f6cc99');
    lit.addColorStop(1, '#ba805f');
    disc(ctx, 0, 0, lit, radius);
    for (let band = -2; band <= 2; band++) {
      const offset = band * radius * .29;
      ctx.beginPath();
      ctx.moveTo(-radius, offset + radius * .17);
      ctx.bezierCurveTo(-radius * .43, offset - radius * .27, radius * .22, offset + radius * .29, radius, offset - radius * .11);
      ctx.lineWidth = radius * .1;
      ctx.strokeStyle = band % 2 ? '#a8663918' : '#fff5d135';
      ctx.stroke();
    }
  }

  function bindModels(name, update) {
    document.querySelectorAll(`input[name="${name}"]`).forEach(radio => {
      radio.addEventListener('change', () => { if (radio.checked) update(radio.value); });
    });
  }

  function selectStop(buttons, key, value) {
    for (const button of buttons) {
      putAttribute(button, 'aria-pressed', String(+button.dataset[key] === Math.round(value)));
    }
  }

  function putText(element, value) {
    if (element.textContent !== value) element.textContent = value;
  }

  function putAttribute(element, attribute, value) {
    if (element.getAttribute(attribute) !== value) element.setAttribute(attribute, value);
  }

  function dragTime(canvas, transport) {
    let drag;
    canvas.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      drag = {pointer: event.pointerId, x: event.clientX, day: transport.value(), started: false};
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove', event => {
      if (!drag || event.pointerId !== drag.pointer) return;
      const dx = event.clientX - drag.x;
      if (!drag.started && Math.abs(dx) < 5) return;
      drag.started = true;
      transport.seek(drag.day + dx * 200 / canvas.clientWidth);
    });
    canvas.addEventListener('lostpointercapture', () => { drag = undefined; });
  }

  Lab.ready(() => {
    const sky = surface('#mars-sky');
    const marsMap = surface('#mars-map');
    const venusMap = surface('#venus-map');
    const scope = surface('#venus-disc');
    const marsSlider = $('#mars-time');
    const marsClock = $('#mars-clock');
    const marsNote = $('#mars-model-note');
    const drift = $('#mars-drift');
    const venusNote = $('#venus-model-note');
    const phase = $('#venus-phase');
    const sizeDisplay = $('#venus-size');
    const marsStops = Lab.$$('[data-mars-day]');
    const venusStops = Lab.$$('[data-venus-angle]');
    const archive = Lab.$$('[data-archive]');
    const footerNote = $('.lab-footer > p');
    const home = $('.lab-nav .home');
    const subject = $('.lab-nav .crumb a');
    const voice = $('.lab-voice');
    const theme = $('.lab-theme');
    const description = $('meta[name="description"]');
    let marsModel = 'sun';
    let venusModel = 'copernicus';
    function translateDetails() {
      marsNote.textContent = Lab.L(marsModel === 'sun' ? words.marsSun : words.marsEarth);
      venusNote.textContent = Lab.L(words[venusModel]);
      $('#trail-image').alt = Lab.L(words.trail);
      $('#sketch-image').alt = Lab.L(words.sketch);
      $('#hubble-image').alt = Lab.L(words.hubble);
      $('#orbit-related').setAttribute('aria-label', Lab.L(words.related));
      description.content = Lab.L(words.description);
      home.setAttribute('aria-label', Lab.L(Lab.UI.home));
      if (subject) subject.setAttribute('aria-label', Lab.L(Lab.subject));
      for (const [button, caption] of [[voice, words.voice], [theme, Lab.UI.theme]]) {
        button.title = Lab.L(caption);
        button.setAttribute('aria-label', button.title);
      }
      $('.lab-vpanel')?.remove();
      if (footerNote) footerNote.textContent = Lab.L(words.curriculum);
    }

    const mars = transport({
      host: $('#mars-console'),
      slider: marsSlider,
      button: $('#mars-play'),
      clock: marsClock,
      initial: +marsSlider.value, speed: 13,
      timestamp: day => Lab.L(withNumber(words.day, day)),
      paint(day) {
        const westward = skyCoordinate(day + .1).x < skyCoordinate(day - .1).x;
        const direction = Lab.L(westward ? words.westward : words.eastward);
        putText(drift, direction);
        putAttribute(marsSlider, 'aria-valuetext', `${marsClock.textContent} · ${direction}`);
        sky.draw((ctx, width, height, resized) => drawSky(ctx, width, height, day, resized));
        marsMap.draw((ctx, width, height) => drawMarsMap(ctx, width, height, day, marsModel));
        selectStop(marsStops, 'marsDay', day);
      }
    });

    const venusSlider = $('#venus-position');
    const venus = transport({
      host: $('#venus-console'),
      slider: venusSlider,
      button: $('#venus-play'),
      clock: $('#venus-angle'),
      initial: +venusSlider.value, speed: 18,
      timestamp: angle => `${angle}°`,
      paint(angle) {
        const geometry = venusGeometry(angle * radians, venusModel);
        const percent = Math.round((1 + geometry.cosine) * 50);
        const phaseLabel = Lab.L(phaseText(percent));
        const ptolemaic = venusModel === 'ptolemy';
        const diameter = Math.round(16.69 / geometry.distance);
        const size = Lab.L(ptolemaic ? words.schematicSize : withNumber(words.angularSize, diameter));
        putText(phase, phaseLabel);
        putText(sizeDisplay, size);
        const degrees = Lab.L(withNumber(words.degrees, Math.round(angle)));
        putAttribute(venusSlider, 'aria-valuetext', `${degrees} · ${phaseLabel} · ${size}`);
        venusMap.draw((ctx, width, height) => drawVenusMap(ctx, width, height, geometry, venusModel));
        scope.draw((ctx, width, height) => drawVenusDisc(ctx, width, height, geometry, ptolemaic));
        selectStop(venusStops, 'venusAngle', angle);
      }
    });

    dragTime(sky.element, mars);
    marsStops.forEach(button => button.addEventListener('click', () => mars.seek(+button.dataset.marsDay)));
    venusStops.forEach(button => button.addEventListener('click', () => venus.seek(+button.dataset.venusAngle)));
    bindModels('mars-model', model => {
      marsModel = model;
      marsNote.textContent = Lab.L(marsModel === 'sun' ? words.marsSun : words.marsEarth);
      mars.render();
    });
    bindModels('venus-model', model => {
      venusModel = model;
      venusNote.textContent = Lab.L(words[venusModel]);
      venus.render();
    });
    bindModels('archive-image', image => {
      for (const panel of archive) panel.hidden = panel.dataset.archive !== image;
    });
    Lab.onLang(translateDetails);
    const sizeObserver = new ResizeObserver(entries => {
      if (entries.some(({target}) => target === sky.element || target === marsMap.element)) mars.render();
      if (entries.some(({target}) => target === scope.element || target === venusMap.element)) venus.render();
    });
    [sky, marsMap, venusMap, scope].forEach(view => sizeObserver.observe(view.element));
  });
})();
