(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const heading = $('.field-hero h1');
  const title = { en: heading.dataset.en || heading.textContent, zh: heading.dataset.zh };
  const words = (en, zh) => ({ en, zh });
  const copy = {
    pause: words('Pause sweep', '暂停演示'),
    play: words('Play sweep', '播放演示'),
    empty: words('Choose a distance and record the three readings.', '选一个距离，记录三种力的读数。'),
    first: words('First reading saved. Move to a different distance for the second.', '已保存第一组读数。移动到另一个距离，记录第二组。'),
    repeat: words('That distance is already saved. Move to another mark.', '这个距离已经记录过了。把探头移到另一个位置。'),
    complete: words('Both readings are saved. The hollow markers link them to the curves.', '两组读数都已保存。图中的空心点标出了这两个位置。'),
    updated: words('New reading saved. The notebook now shows your two latest distances.', '已保存新读数。记录表现在显示最近两组距离。'),
    pull: words('Opposite poles face. The probe is pulled toward the source.', '异名磁极相对，探头被拉向左侧磁体。'),
    push: words('Matching poles face. The probe is pushed away from the source.', '同名磁极相对，探头被推离左侧磁体。'),
    compassDirection: words('Compass north points', '磁针北端的朝向'),
    moonForce: words('Earth’s pull on the Moon', '地球对月球的引力')
  };
  const near = 10;
  const far = 30;
  const benches = [
    { id: 'electric', name: words('Electric', '静电力'), color: '#6ce4ed', power: 2, start: 8.98755, unit: words('mN', '毫牛'), direction: 1 },
    { id: 'magnetic', name: words('Magnetic', '磁力'), color: '#ffad92', power: 4, start: 0.24, unit: words('mN', '毫牛'), direction: -1 },
    { id: 'gravity', name: words('Gravity', '引力'), color: '#c2aeff', power: 2, start: 6.67430, unit: words('nN', '纳牛'), direction: -1 }
  ];
  for (const bench of benches) {
    const suffix = bench.id[0].toUpperCase() + bench.id.slice(1);
    bench.live = $(`#live${suffix}`);
    bench.claim = $(`#claim${suffix}`);
    bench.current = $(`#${bench.id}Now`);
  }
  const [electric, magnetic, gravity] = benches;
  const distance = $('#distance');
  const gap = $('#chargeGap');
  const compass = $('#compass');
  const moonDistance = $('#moonDistance');
  const sweep = $('#sweep');
  const save = $('#save');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const trials = [];
  const ratio = (bench, at, base = near) => (base / at) ** bench.power;
  const percent = value => Number((100 * value).toFixed(2)) + '%';
  const measure = (value, lang = Lab.lang) => lang === 'zh' ? value + ' 厘米' : value + ' cm';
  const raw = (bench, at, lang = Lab.lang) => (ratio(bench, at) * bench.start).toFixed(3) + ' ' + bench.unit[lang];
  const withValue = (label, value, lang) => label[lang] + ' · ' + value;
  const degrees = (value, lang) => value + (lang === 'zh' ? ' 度' : '°');
  const pictures = $$('[data-alt-zh]').map(image => ({
    image, alt: words(image.alt, image.dataset.altZh)
  }));

  let reading = near;
  let shown = near;
  let frame = 0;
  let previousFrame = null;
  let sweepTime = 0;
  let playing = !reduced.matches;
  let inView = true;
  let flipped = false;
  let status = copy.empty;

  function setStatus(message) {
    status = message;
    $('#trialStatus').textContent = L(status);
  }

  function paintReadings() {
    distance.value = reading;
    distance.setAttribute('aria-valuetext', measure(reading));
    $('#distanceReadout').textContent = measure(reading);
    $('#liveColumn').textContent = measure(reading);
    for (const bench of benches) {
      const relative = percent(ratio(bench, reading));
      bench.live.textContent = relative;
      paintCell(bench.current, bench, reading);
    }
  }

  function paintCell(cell, bench, at) {
    if (at === undefined) {
      cell.textContent = '—';
      return;
    }
    if (!cell.firstElementChild) cell.innerHTML = '<span></span><span></span>';
    cell.children[0].textContent = raw(bench, at);
    cell.children[1].textContent = percent(ratio(bench, at));
  }

  function paintTrials() {
    for (const [index, suffix] of ['A', 'B'].entries()) {
      const at = trials[index];
      $(`#trial${suffix}`).textContent = at === undefined ? '—' : measure(at);
      for (const bench of benches) paintCell($(`#${bench.id}${suffix}`), bench, at);
    }
    $('#clearTrials').disabled = trials.length === 0;
    $('#claim').hidden = trials.length < 2;
    if (trials.length === 2) {
      const low = Math.min(...trials);
      const high = Math.max(...trials);
      for (const bench of benches) {
        bench.claim.textContent = withValue(bench.name, percent(ratio(bench, high, low)), Lab.lang);
      }
    }
  }

  function paintPlayback() {
    $('#sweepText').textContent = L(playing ? copy.pause : copy.play);
    sweep.hidden = reduced.matches;
  }

  function setPlaying(value) {
    playing = value && !reduced.matches;
    previousFrame = null;
    shown = reading;
    if (playing) {
      const progress = (reading - near) / (far - near);
      sweepTime = Math.acos(1 - 2 * progress) / (2 * Math.PI);
    }
    paintPlayback();
    requestDraw();
  }

  function setReading(value, snap = true) {
    const bounded = Math.max(near, Math.min(far, value));
    const next = Math.round(bounded);
    shown = snap ? next : bounded;
    if (reading !== next) {
      reading = next;
      paintReadings();
    }
    requestDraw();
  }

  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function draw(now) {
    frame = 0;
    if (playing && inView) {
      const elapsed = previousFrame === null ? 0 : Math.min(now - previousFrame, 50);
      previousFrame = now;
      sweepTime = (sweepTime + elapsed / 9800) % 1;
      shown = near + (far - near) * (1 - Math.cos(sweepTime * 2 * Math.PI)) / 2;
      const next = Math.round(shown);
      if (reading !== next) {
        reading = next;
        paintReadings();
      }
    }
    drawBench();
    drawPlot();
    if (playing && inView) requestDraw();
  }

  function canvasSize(canvas) {
    const { width, height } = canvas.getBoundingClientRect();
    const scale = Math.min(devicePixelRatio || 1, 2);
    const pixelsWide = Math.round(width * scale);
    const pixelsHigh = Math.round(height * scale);
    if (canvas.width !== pixelsWide || canvas.height !== pixelsHigh) {
      canvas.width = pixelsWide;
      canvas.height = pixelsHigh;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, width, height);
    return { ctx, width, height };
  }

  function line(ctx, x1, y1, x2, y2) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function disk(ctx, x, y, radius, fill, stroke) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }

  function box(ctx, x, y, width, height, radius, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fill();
  }

  function arrow(ctx, x, y, angle, length, color, weight, head) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    line(ctx, 0, 0, length, 0);
    ctx.beginPath();
    ctx.moveTo(length - head * .65, -head * .6);
    ctx.lineTo(length, 0);
    ctx.lineTo(length - head * .65, head * .6);
    ctx.stroke();
    ctx.restore();
  }

  function drawMagnet(ctx, x, y, reverse) {
    box(ctx, x - 20, y - 10, 20, 20, [5, 0, 0, 5], reverse ? '#a54751' : '#294d87');
    box(ctx, x, y - 10, 20, 20, [0, 5, 5, 0], reverse ? '#294d87' : '#a54751');
    ctx.font = 'bold 14px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff';
    ctx.fillText(reverse ? 'N' : 'S', x - 10, y + .5);
    ctx.fillText(reverse ? 'S' : 'N', x + 10, y + .5);
  }

  function drawObject(ctx, bench, x, y, isProbe) {
    const glow = ctx.createRadialGradient(x, y, 4, x, y, isProbe ? 37 : 28);
    glow.addColorStop(0, bench.color + '50');
    glow.addColorStop(1, bench.color + '00');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 38, y - 38, 76, 76);
    if (bench === magnetic) {
      drawMagnet(ctx, x, y, false);
      return;
    }
    const body = ctx.createRadialGradient(x - 4, y - 5, 0, x, y, 13);
    body.addColorStop(0, bench === electric ? '#d2fcff' : '#eee4ff');
    body.addColorStop(.53, bench.color);
    body.addColorStop(1, bench === electric ? '#277f98' : '#574d86');
    disk(ctx, x, y, 12, body);
    if (bench === electric) {
      ctx.strokeStyle = '#153f55';
      ctx.lineWidth = 2;
      line(ctx, x - 4, y, x + 4, y);
      line(ctx, x, y - 4, x, y + 4);
    } else {
      ctx.beginPath();
      ctx.ellipse(x, y, 16, 5, -.42, 0, Math.PI);
      ctx.strokeStyle = '#e2d8ff';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }

  const stage = $('#forceStage');
  const railOrigin = 41;
  const railMargin = 48;
  const railX = (at, width) => railOrigin + (width - railOrigin - railMargin) * at / far;
  function drawBench() {
    const { ctx, width, height } = canvasSize(stage);
    const inset = 30;
    const row = (height - inset) / benches.length;
    const x = railX(shown, width);
    for (const [index, bench] of benches.entries()) {
      const top = inset + index * row;
      const y = top + row * .58;
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#405678';
      line(ctx, 0, top, width, top);
      line(ctx, 0, y, width, y);
      for (let mark = 0; mark <= far; mark += 2.5) {
        const tick = railX(mark, width);
        const size = mark % 10 === 0 ? 7 : 3;
        line(ctx, tick, y + 13, tick, y + 13 + size);
      }
      ctx.strokeStyle = bench.color + '7a';
      line(ctx, railOrigin, y + 16, x, y + 16);
      ctx.strokeStyle = '#a1b4d5';
      ctx.setLineDash([2, 3]);
      line(ctx, railOrigin, y - 15, railOrigin, y + 24);
      line(ctx, x, y - 15, x, y + 24);
      ctx.setLineDash([]);
      drawObject(ctx, bench, railOrigin, y, false);
      drawObject(ctx, bench, x, y, true);
      ctx.lineWidth = 1.25;
      disk(ctx, x, y, 23, null, bench.color + 'b8');
      const direction = bench.direction;
      const offset = 28;
      arrow(ctx, x + direction * offset, y, direction > 0 ? 0 : Math.PI, 14, bench.color, 2, 7);
      const maxBar = 42;
      const strength = ratio(bench, shown);
      box(ctx, x - maxBar / 2, y + 23, maxBar, 3, 1.5, '#344561');
      box(ctx, x - maxBar / 2, y + 23, maxBar * strength, 3, 1.5, bench.color);
    }
  }

  const plot = $('#forcePlot');
  function drawPlot() {
    const { ctx, width, height } = canvasSize(plot);
    const left = 48;
    const right = width - 15;
    const top = 16;
    const bottom = height - 28;
    const px = at => left + (right - left) * (at - near) / (far - near);
    const py = value => bottom - (bottom - top) * value;
    ctx.font = '600 14px Nunito, "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#c9d6ed';
    for (const tick of [0, 25, 50, 75, 100]) {
      const y = py(tick / 100);
      ctx.strokeStyle = '#344460';
      ctx.lineWidth = 1;
      line(ctx, left, y, right, y);
      ctx.fillText(tick + '%', left - 5, y);
    }
    ctx.textAlign = 'center';
    for (const mark of [10, 15, 20, 25, 30]) ctx.fillText(mark, px(mark), bottom + 15);
    ctx.strokeStyle = '#8196b6';
    line(ctx, left, top, left, bottom);

    function trace(bench, last, opacity) {
      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.strokeStyle = bench.color;
      ctx.lineWidth = bench === electric ? 2 : 3;
      if (bench === gravity) {
        ctx.lineWidth = 4;
        ctx.setLineDash([6, 5]);
      }
      if (bench === magnetic) {
        ctx.lineCap = 'round';
        ctx.setLineDash([1, 4]);
      }
      ctx.beginPath();
      ctx.moveTo(left, top);
      for (let at = near + .2; at < last; at += .2) ctx.lineTo(px(at), py(ratio(bench, at)));
      ctx.lineTo(px(last), py(ratio(bench, last)));
      ctx.stroke();
      ctx.restore();
    }

    for (const bench of [electric, gravity, magnetic]) {
      trace(bench, far, .67);
      trace(bench, shown, 1);
    }
    for (const at of trials) {
      ctx.strokeStyle = '#617592';
      ctx.setLineDash([2, 5]);
      line(ctx, px(at), top, px(at), bottom);
      ctx.setLineDash([]);
      disk(ctx, px(at), py(ratio(electric, at)), 8, null, gravity.color);
      disk(ctx, px(at), py(ratio(magnetic, at)), 6, null, magnetic.color);
    }
    ctx.strokeStyle = '#b3c4e2';
    line(ctx, px(shown), top, px(shown), bottom);
    disk(ctx, px(shown), py(ratio(electric, shown)), 5, electric.color, gravity.color);
    if (shown > near + .35) disk(ctx, px(shown), py(ratio(magnetic, shown)), 3.5, magnetic.color);
  }

  const map = $('#magnetMap');
  const headings = [
    words('right', '右'), words('upper right', '右上'), words('up', '上'), words('upper left', '左上'),
    words('left', '左'), words('lower left', '左下'), words('down', '下'), words('lower right', '右下')
  ];
  function fieldAngle(dx, dy) {
    const radius = Math.hypot(dx, dy);
    const cos = dx / radius;
    const sin = dy / radius;
    return Math.atan2(3 * cos * sin, 3 * cos ** 2 - 1);
  }

  function compassDirection(at, lang) {
    const radians = at * Math.PI / 180;
    const angle = fieldAngle(Math.cos(radians), -Math.sin(radians));
    const index = (8 + Math.round(-angle / (Math.PI / 4))) % 8;
    return withValue(copy.compassDirection, headings[index][lang], lang);
  }

  function drawMap() {
    const { ctx, width, height } = canvasSize(map);
    const sourceX = width * .27;
    const probeX = width * .75;
    const y = height * .68;
    const spacing = width < 450 ? 22 : 27;
    for (let markY = 40; markY < height - 9; markY += spacing) {
      for (let markX = 14; markX < width - 10; markX += spacing) {
        const dx = markX - sourceX;
        const dy = markY - y;
        const r = Math.hypot(dx, dy);
        if (r < 24 || (Math.abs(markX - probeX) < 84 && Math.abs(dy) < 14)) continue;
        arrow(ctx, markX, markY, fieldAngle(dx, dy), 9, r < 88 ? '#8eacce' : '#6d86ac', 1, 3.5);
      }
    }
    ctx.strokeStyle = '#355274';
    line(ctx, 0, y, width, y);
    drawMagnet(ctx, sourceX, y, false);
    drawMagnet(ctx, probeX, y, flipped);
    const sign = flipped ? 1 : -1;
    arrow(ctx, probeX + sign * 26, y, flipped ? 0 : Math.PI,
      Math.min(47, width * .13), magnetic.color, 3.5, 9);
    const radius = Math.min(sourceX - 23, y - 54, 82);
    ctx.strokeStyle = '#819bbb';
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 5]);
    ctx.beginPath();
    ctx.arc(sourceX, y, radius, Math.PI, 2 * Math.PI);
    ctx.stroke();
    ctx.setLineDash([]);
    const angle = Number(compass.value) * Math.PI / 180;
    const dx = Math.cos(angle) * radius;
    const dy = -Math.sin(angle) * radius;
    const x = sourceX + dx;
    const compassY = y + dy;
    ctx.strokeStyle = '#a3f4e4';
    ctx.lineWidth = 1.5;
    disk(ctx, x, compassY, 15, '#142739', '#a3f4e4');
    const north = fieldAngle(dx, dy);
    arrow(ctx, x - 6 * Math.cos(north), compassY - 6 * Math.sin(north), north, 16, '#a3f4e4', 2, 6);
  }

  function paintCompass() {
    const at = Number(compass.value);
    const value = degrees(at, Lab.lang);
    const direction = compassDirection(at, Lab.lang);
    compass.setAttribute('aria-valuetext', value + '. ' + direction);
    $('#compassReadout').textContent = value;
    $('#compassStatus').textContent = direction;
    drawMap();
  }

  const chargeCanvas = $('#chargeStage');
  let chargeFrame = 0;
  let shownGap = Number(gap.value);
  function drawCharge() {
    const { ctx, width, height } = canvasSize(chargeCanvas);
    const panelWidth = width / 2;
    const closeness = (8 - shownGap) / 7;
    const mid = height * .56;
    const sampleLeft = Math.min(110, panelWidth * .42);
    const sampleWidth = panelWidth - sampleLeft - 10;
    const extent = sampleWidth - 24;
    function sign(x, y, positive) {
      disk(ctx, x, y, 5.9, positive ? '#f6ab8e' : '#89e2fa');
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = '#1c2a41';
      line(ctx, x - 2.4, y, x + 2.4, y);
      if (positive) line(ctx, x, y - 2.4, x, y + 2.4);
    }
    for (const material of [0, 1]) {
      const offset = material * panelWidth;
      const rod = offset + 14 + (sampleLeft - 40) * closeness;
      box(ctx, offset + sampleLeft, mid - 45, sampleWidth, 90, 12, material ? '#353453' : '#563b3c');
      box(ctx, rod - 7, mid - 47, 16, 94, 7, '#873f44');
      for (const y of [-27, 0, 27]) sign(rod + 1, mid + y, true);
      for (const y of [-25, 0, 25]) {
        for (let col = 0; col < 3; col++) {
          const fraction = col / 2;
          const x = offset + sampleLeft + 12 + fraction * extent;
          if (material === 0) {
            sign(x, mid + y - 6, true);
            sign(x - closeness * (2 + fraction * extent * .41), mid + y + 6, false);
          } else {
            sign(x + 2 + closeness * 3, mid + y - 6, true);
            sign(x - 2 - closeness * 3, mid + y + 6, false);
          }
        }
      }
    }
    ctx.strokeStyle = '#3a4d6d';
    line(ctx, panelWidth, 0, panelWidth, height);
  }

  function paintCharge() {
    const label = measure(Number(gap.value));
    gap.setAttribute('aria-valuetext', label);
    $('#chargeReadout').textContent = label;
    drawCharge();
  }

  function stopChargeIntro() {
    if (chargeFrame) cancelAnimationFrame(chargeFrame);
    chargeFrame = 0;
    shownGap = Number(gap.value);
    paintCharge();
  }

  function showChargeIntro() {
    if (reduced.matches || Number(gap.value) !== 4 || document.activeElement === gap) return;
    let start;
    function approach(now) {
      start ??= now;
      const progress = Math.min((now - start) / 2800, 1);
      shownGap = 4 - 3 * (1 - Math.cos(progress * 2 * Math.PI)) / 2;
      gap.value = Math.round(shownGap);
      paintCharge();
      chargeFrame = progress < 1 ? requestAnimationFrame(approach) : 0;
    }
    chargeFrame = requestAnimationFrame(approach);
  }

  const averageMoonDistance = 384400;
  const kilometers = (multiple, lang) =>
    (averageMoonDistance * multiple).toLocaleString('en-US') + (lang === 'zh' ? ' 千米' : ' km');
  const lunarForce = multiple => multiple ** -2;
  function paintMoon() {
    const multiple = Number(moonDistance.value);
    const value = kilometers(multiple, Lab.lang);
    const force = percent(lunarForce(multiple));
    moonDistance.setAttribute('aria-valuetext', value);
    $('#moonDistanceReadout').textContent = value;
    $('#moonForce').textContent = withValue(copy.moonForce, force, Lab.lang);
    $('#moonBar').style.width = force;
  }

  function paintFlip() {
    $('#flipMagnet').setAttribute('aria-pressed', String(flipped));
    $('#flipStatus').textContent = L(flipped ? copy.push : copy.pull);
    drawMap();
  }

  let drag = null;
  function dragReading(event, snap) {
    const rect = stage.getBoundingClientRect();
    setReading(far * (event.clientX - rect.left - railOrigin) / (rect.width - railOrigin - railMargin), snap);
  }
  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = { id: event.pointerId, startX: event.clientX, active: event.pointerType !== 'touch' };
    stage.setPointerCapture(event.pointerId);
    if (drag.active) {
      setPlaying(false);
      dragReading(event, false);
    }
  });
  stage.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    if (!drag.active && Math.abs(event.clientX - drag.startX) > 6) {
      drag.active = true;
      setPlaying(false);
    }
    if (drag.active) dragReading(event, false);
  });
  stage.addEventListener('pointerup', event => {
    if (drag?.id !== event.pointerId) return;
    setPlaying(false);
    dragReading(event, true);
    drag = null;
  });
  stage.addEventListener('lostpointercapture', () => {
    if (drag?.active) setReading(reading);
    drag = null;
  });
  distance.addEventListener('focus', () => { if (playing) setPlaying(false); });
  distance.addEventListener('input', () => {
    const value = Number(distance.value);
    setPlaying(false);
    setReading(value);
  });
  sweep.addEventListener('click', () => setPlaying(!playing));
  reduced.addEventListener('change', () => {
    setPlaying(false);
    stopChargeIntro();
  });
  save.addEventListener('click', () => {
    setPlaying(false);
    if (trials.includes(reading)) {
      setStatus(copy.repeat);
      return;
    }
    const updating = trials.length === 2;
    if (updating) trials.shift();
    trials.push(reading);
    paintTrials();
    setStatus(updating ? copy.updated : trials.length === 2 ? copy.complete : copy.first);
  });
  $('#clearTrials').addEventListener('click', () => {
    trials.length = 0;
    paintTrials();
    setStatus(copy.empty);
    requestDraw();
    save.focus({ preventScroll: true });
  });
  $('#flipMagnet').addEventListener('click', () => {
    flipped = !flipped;
    paintFlip();
  });
  compass.addEventListener('input', paintCompass);
  gap.addEventListener('input', stopChargeIntro);
  gap.addEventListener('focus', stopChargeIntro);
  gap.addEventListener('pointerdown', stopChargeIntro);
  moonDistance.addEventListener('input', paintMoon);

  const sizing = new ResizeObserver(entries => {
    for (const { target } of entries) {
      if (target === map) drawMap();
      else if (target === chargeCanvas) drawCharge();
      else requestDraw();
    }
  });
  for (const canvas of [stage, plot, map, chargeCanvas]) sizing.observe(canvas);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    previousFrame = null;
    if (inView) requestDraw();
  }).observe(stage);
  const revealCharge = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    revealCharge.disconnect();
    showChargeIntro();
  }, { threshold: .45 });
  revealCharge.observe(chargeCanvas);

  const questions = [
    {
      q: words('The model shows a force on each probe. What makes these examples of action at a distance?', '模型中的三个探头都受到了力。为什么它们是隔空作用的例子？'),
      options: [words('The forces act across a gap.', '物体之间有空隙，力仍然存在。'), words('All three arrows point in the same direction.', '三个箭头都指向同一方向。'), words('The three probes have the same mass.', '三个探头的质量都相同。')],
      answer: 0,
      explain: words('Each probe experiences a push or pull even with space between it and the source.', '即使探头与左侧物体之间有空隙，探头仍然受到推力或拉力。')
    },
    {
      q: words('Which change makes a fair test of distance on the magnet bench?', '在磁力测量台上，怎样才能单独研究距离的影响？'),
      options: [words('Move the probe magnet without flipping it.', '移动探头磁体，保持朝向不变。'), words('Move and flip the probe magnet together.', '移动探头磁体的同时将它翻转。'), words('Swap in a stronger magnet and move it.', '换一块更强的磁体，再移动它。')],
      answer: 0,
      explain: words('Change just one variable. Keep the same magnets and hold their pole orientations fixed.', '只改变一个因素。用原来的两块磁体，并保持磁极朝向不变。')
    },
    {
      q: words('The magnet centers are 20 cm apart. The gap between their ends is 18 cm. Which distance should you plot?', '两块磁体的中心相距 20 厘米，端面之间的空隙是 18 厘米。应该在图上记录哪个距离？'),
      options: [words('20 cm', '20 厘米'), words('18 cm', '18 厘米'), words('2 cm', '2 厘米')],
      answer: 0,
      explain: words('This plot always measures from the center of the source to the center of the probe.', '这张图统一使用左侧物体中心到探头中心的距离。')
    },
    {
      q: words('Electric force and gravity both read 25% at 20 cm. What does that tell you?', '在 20 厘米处，静电力和引力都显示为 25%。这说明什么？'),
      options: [words('Each is one quarter of its own reading at 10 cm.', '它们各自都剩下 10 厘米处读数的四分之一。'), words('They have the same force in newtons.', '它们用牛顿表示时，力的大小相等。'), words('Both forces lost one quarter of their starting value.', '它们都只减少了起始值的四分之一。')],
      answer: 0,
      explain: words('Each curve uses its own 10 cm force as 100%. The raw readings differ greatly.', '每条曲线都把自己的 10 厘米读数设为 100%。原始力值相差很大。')
    },
    {
      q: words('At 20 cm, the magnet model reads 6.25%. Electric force reads 25%. Which conclusion do the readings support?', '在 20 厘米处，磁力模型显示 6.25%，静电力显示 25%。哪条结论有读数支持？'),
      options: [words('In these setups, magnetic force lost a larger share of its starting value.', '在这两组装置中，磁力减少的比例更大。'), words('The magnetic force reached zero.', '磁力已经降到了零。'), words('Every magnet has exactly this curve at any distance.', '任何磁体在任何距离都遵循这条曲线。')],
      answer: 0,
      explain: words('In the models, magnetic force fell to one sixteenth of its starting value. Electric force fell to one quarter.', '模型里的磁力降到起始值的十六分之一，静电力降到四分之一。')
    },
    {
      q: words('You flip only the probe magnet. What happens to the force arrow and the map of the fixed magnet’s field?', '只翻转探头磁体。受力箭头和左侧磁体的磁场图分别怎样变化？'),
      options: [words('The force arrow reverses. The map stays the same.', '受力箭头反向，磁场图保持不变。'), words('Every arrow on the map reverses along with the force arrow.', '磁场图上的所有箭头都和受力箭头一起反向。'), words('The force arrow stays the same. The map reverses.', '受力箭头不变，磁场图反向。')],
      answer: 0,
      explain: words('Which poles face controls the push or pull. The map shows the field of the fixed magnet alone.', '相对的磁极决定相吸还是相斥。场图只画左侧固定磁体产生的磁场。')
    },
    {
      q: words('A positive rod comes near neutral copper. What happens to the copper’s electrons?', '带正电的棒靠近不带电的铜片。铜片里的电子会怎样变化？'),
      options: [words('More gather on the side nearer the rod.', '更多电子聚集在靠近棒的一侧。'), words('They all leave the copper and jump to the rod.', '它们全部离开铜片，跳到棒上。'), words('They turn into positive charges.', '它们变成正电荷。')],
      answer: 0,
      explain: words('In a conductor, electrons can move through the material. Their total stays the same in this model.', '导体里的电子可以在材料中移动。在这个模型中，电子总量保持不变。')
    },
    {
      q: words('You triple the distance between the same two masses. What fraction of their starting force remains?', '两物体的质量不变，中心距离变为原来的三倍。引力还剩原来的几分之几？'),
      options: [words('One ninth', '九分之一'), words('One third', '三分之一'), words('One twenty-seventh', '二十七分之一')],
      answer: 0,
      explain: words('Gravity follows an inverse-square rule. Three times the distance means dividing the force by three squared.', '引力遵循平方反比规律。距离变为三倍，力就除以三的平方。')
    }
  ];

  const quiz = $('#quiz');
  Lab.quiz(quiz, questions, { count: questions.length, pool: questions });
  const questionText = $('.qtext', quiz);
  const feedback = $('.feedback', quiz);
  const next = $('.qnext', quiz);
  questionText.tabIndex = -1;
  feedback.tabIndex = -1;
  feedback.classList.add('pline');
  next.classList.add('pline');
  function exposeScore() {
    questionText.querySelector('span[data-noread]')?.removeAttribute('data-noread');
  }
  quiz.addEventListener('click', event => {
    if (event.target.closest('.opt')) {
      feedback.focus();
    } else if (event.target.closest('.qnext')) {
      exposeScore();
      questionText.focus();
    }
  });
  Lab.ready(() => {
    const textbook = $('.lab-footer > p');
    if (!textbook || !Lab.topic?.std) return;
    const unit = document.createElement('span');
    unit.dataset.zh = Lab.topic.std;
    unit.textContent = 'Compulsory education physics in China · Charge interactions, magnetism and gravity';
    textbook.replaceChildren(textbook.firstElementChild, unit);
    Lab.translate(textbook);
  });
  Lab.onLang(lang => {
    document.title = title[lang] + (lang === 'zh' ? ' · 天才课堂' : ' · Genius Classroom');
    exposeScore();
    for (const link of $$('[data-phet]')) link.pathname = link.pathname.replace(/^\/(en|zh_CN)\//, lang === 'zh' ? '/zh_CN/' : '/en/');
    for (const { image, alt } of pictures) image.alt = alt[lang];
    paintReadings();
    paintTrials();
    paintPlayback();
    setStatus(status);
    paintFlip();
    paintCompass();
    paintCharge();
    paintMoon();
    requestDraw();
  });
  if (Lab.collectAll) {
    const bilingual = pair => Object.entries(pair).map(([lang, value]) => [value, lang]);
    const readouts = [];
    const details = $('.field-deeper');
    for (const lang of ['en', 'zh']) {
      for (let at = 1; at <= far; at++) {
        if (at <= 8 || at >= near) readouts.push([measure(at, lang), lang]);
        if (at < near) continue;
        for (const bench of benches) {
          const value = percent(ratio(bench, at));
          readouts.push([`${raw(bench, at, lang)} ${value}`, lang], [value, lang]);
          for (let base = near; base < at; base++) {
            const share = percent(ratio(bench, at, base));
            readouts.push([withValue(bench.name, share, lang), lang]);
          }
        }
        for (const th of $$('.field-table thead th span[data-zh]')) {
          readouts.push([(lang === 'zh' ? th.dataset.zh : th.dataset.en) + ' ' + measure(at, lang), lang]);
        }
      }
      for (const label of [0, 25, 50, 75, 100]) readouts.push([label + '%', lang]);
      for (const label of [10, 15, 20, 25, 30]) readouts.push([String(label), lang]);
      for (const label of ['N', 'S']) readouts.push([label, lang]);
      for (let at = 0; at <= 180; at += 15) {
        readouts.push([degrees(at, lang), lang], [compassDirection(at, lang), lang]);
      }
      for (let multiple = 1; multiple <= 3; multiple += .25) {
        readouts.push([kilometers(multiple, lang), lang],
          [withValue(copy.moonForce, percent(lunarForce(multiple)), lang), lang]);
      }
      const total = questions.length;
      for (let number = 1; number <= total; number++) {
        readouts.push([lang === 'zh' ? `第 ${number} 题 / 共 ${total} 题` : `Question ${number} of ${total}`, lang]);
      }
      for (let score = 0; score <= total; score++) {
        readouts.push([lang === 'zh' ? `完成！你答对了 ${score} / ${total} 题。` : `Finished! You got ${score} of ${total} right.`, lang]);
      }
      readouts.push([lang === 'zh' ? '答对了！' : 'Correct!', lang],
        [lang === 'zh' ? '下一题' : 'Next question', lang],
        [lang === 'zh' ? '再来一轮 ↺' : 'Play again ↺', lang]);
      for (const item of questions) {
        const result = item.options[item.answer][lang];
        readouts.push([lang === 'zh' ? '不对，正确答案：' + result : 'Not quite. Answer: ' + result, lang]);
      }
    }
    const pool = [...Object.values(copy).flatMap(bilingual),
      ...questions.flatMap(item => [item.q, ...item.options, item.explain].flatMap(bilingual)),
      ...pictures.flatMap(({ alt }) => bilingual(alt)),
      ...readouts];
    Lab.registerPool([...new Map(pool.map(row => [row.join('|'), row])).values()]);
    Lab.registerPool(() => {
      const wasOpen = details.open;
      const claim = $('#claim');
      const wasHidden = claim.hidden;
      details.open = true;
      claim.hidden = false;
      try {
        return [details, claim].flatMap(block => Lab.blockTexts?.(block) || []);
      } finally {
        details.open = wasOpen;
        claim.hidden = wasHidden;
      }
    });
  }
})();
