(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const pair = (en, zh) => ({ en, zh });
  const copy = {
    pause: pair('Pause', '暂停'), replay: pair('Replay', '重播'), play: pair('Play', '播放'),
    mix: pair('Mix', '开始溶解'), mixAgain: pair('Mix again', '再溶解一次'), continueMix: pair('Continue', '继续'),
    showStart: pair('Show start', '看起始状态'), showEnd: pair('Show result', '看最终结果'),
    stable: pair('At the starting temperature', '处于起始温度'),
    warmer: pair('↑ Above the start', '↑ 高于起始温度'), colder: pair('↓ Below the start', '↓ 低于起始温度'),
    sealed: pair('Insulated model. The cup exchanges no heat with the room.', '保温模式下，杯中溶液不与房间交换热量。'),
    exchange: pair('Room at 22 °C. Watch the curve return toward the dashed line.', '室温为 22 °C。观察曲线逐渐靠近虚线。'),
    into: pair('Dissolving → solution', '溶解过程 → 溶液'),
    out: pair('Solution → dissolving', '溶液 → 溶解过程'),
    intoRoom: pair('Solution → room', '溶液 → 房间'),
    outOfRoom: pair('Room → solution', '房间 → 溶液'),
    noFlow: pair('Energy transfer begins when the solute starts to dissolve.', '溶质开始溶解时，能量开始转移。'),
    endedFlow: pair('Dissolving has finished. Its energy bar holds the total.', '溶解已结束。溶解过程的柱形条显示总能量变化。'),
    noSolute: pair('With no solute, the water stays at 22 °C.', '没有溶质时，水保持在 22 °C。'),
    readyCup: pair('Ready to mix', '准备混合'),
    dissolving: pair('Solid is dissolving', '固体正在溶解'),
    dissolved: pair('All the solid has dissolved', '固体已完全溶解'),
    empty: pair('Water only', '杯中只有水'),
    scoopHint: pair('Tap a scoop or drag it into the cup.', '点一下加料按钮，也可以把它拖进杯中。'),
    soluteAdded: pair('Added 1 g of solute.', '已加入 1 克溶质。'),
    waterAdded: pair('Added 25 g of water.', '已加入 25 克水。'),
    soluteLimit: pair('The solute is at the 10 g limit.', '溶质已达到 10 克上限。'),
    waterLimit: pair('The water is at the 200 g limit.', '水已达到 200 克上限。'),
    missed: pair('Release over the cup to add the scoop.', '拖到杯子上方再松开，即可加料。'),
    packed: pair('In the crystal, opposite charges attract.', '在晶体内，带相反电荷的离子彼此吸引。'),
    separating: pair('Water molecules pull on the ions.', '水分子吸引离子，把离子从晶体中拉开。'),
    surrounded: pair('Water molecules surround the separated ions.', '水分子围住已经分开的离子。')
  };
  function show(node, wording) {
    const value = Lab.L(wording);
    if (node.dataset.wording !== value) {
      node.textContent = value;
      node.dataset.wording = value;
    }
  }
  function number(node, value) {
    if (node.textContent !== value) node.textContent = value;
  }
  const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
  const lerp = (a, b, f) => a + (b - a) * f;
  const smooth = f => { const t = clamp(f); return t * t * (3 - 2 * t); };
  const tau = 2 * Math.PI;
  const signed = (amount, digits) => {
    const value = Math.abs(amount).toFixed(digits);
    return (+value === 0 ? '' : amount < 0 ? '−' : '+') + value;
  };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const startTemp = 22;
  const heatPerGram = { warm: 730, cold: -230 }; // Approximate J transferred to the solution per gram.
  const waterHeat = 4.18;
  const runLength = 20;
  const graphMin = 10;
  const graphMax = 52;

  function rect(ctx, x, y, w, h, radius) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
  }
  function dot(ctx, x, y, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, tau);
    ctx.fill();
  }
  function line(ctx, x, y, toX, toY, color, width = 1) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(toX, toY);
    ctx.stroke();
  }
  function background(ctx, w, h, tint) {
    ctx.fillStyle = '#10182b';
    ctx.fillRect(0, 0, w, h);
    const glow = ctx.createRadialGradient(w / 2, h * .49, 0, w / 2, h * .49, Math.max(w, h) * .63);
    glow.addColorStop(0, tint);
    glow.addColorStop(1, '#10182b');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
    for (let x = w / 2 % 20; x < w; x += 20) line(ctx, x, 0, x, h, '#a6bbff0c');
    for (let y = h / 2 % 20; y < h; y += 20) line(ctx, 0, y, w, y, '#a6bbff0c');
  }
  function surface(canvas, paint) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return () => {};
    function draw() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      const scale = Math.min(devicePixelRatio || 1, 2);
      const pixelsW = Math.round(w * scale), pixelsH = Math.round(h * scale);
      if (canvas.width !== pixelsW || canvas.height !== pixelsH) {
        canvas.width = pixelsW;
        canvas.height = pixelsH;
      }
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      paint(ctx, w, h);
    }
    new ResizeObserver(draw).observe(canvas);
    return draw;
  }

  function paintPack(ctx, w, h, t, isHot) {
    const colors = isHot ? ['#fff0b1', '#ffad5e', '#f65490', '#8134a9'] : ['#e1fcff', '#83f0eb', '#219de7', '#4635ba'];
    background(ctx, w, h, isHot ? '#322044' : '#182f50');
    const size = Math.min(w * .72, h * .91, 315);
    ctx.save();
    ctx.translate(w / 2, h / 2 - (w < 220 ? 7 : 2));
    ctx.rotate(isHot ? .11 : -.11);
    ctx.scale(size / 200, size / 200);
    const spread = smooth(t);
    const shadow = ctx.createRadialGradient(0, 40, 8, 0, 36, 116);
    shadow.addColorStop(0, colors[2] + '81');
    shadow.addColorStop(1, colors[2] + '00');
    ctx.globalAlpha = .22 + spread * .78;
    ctx.fillStyle = shadow;
    ctx.fillRect(-120, -84, 240, 240);
    ctx.globalAlpha = 1;

    const foil = ctx.createLinearGradient(-80, -70, 80, 70);
    foil.addColorStop(0, '#7d6896');
    foil.addColorStop(.48, '#3e386d');
    foil.addColorStop(1, '#48346a');
    rect(ctx, -102, -63, 204, 126, 23);
    ctx.fillStyle = foil;
    ctx.fill();
    ctx.strokeStyle = '#b8a5dd';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.save();
    rect(ctx, -94, -55, 188, 110, 18);
    ctx.clip();
    ctx.fillStyle = '#30294f';
    ctx.fillRect(-95, -55, 190, 110);
    const x = lerp(-53, -2, spread);
    const envelope = ctx.createRadialGradient(x, 0, 1, x, 0, 25 + spread * 131);
    envelope.addColorStop(0, colors[0]);
    envelope.addColorStop(.21, colors[1]);
    envelope.addColorStop(.45, colors[2]);
    envelope.addColorStop(.71, colors[3]);
    envelope.addColorStop(1, '#30294f00');
    ctx.globalAlpha = smooth(t * 3);
    ctx.fillStyle = envelope;
    ctx.fillRect(-94, -55, 188, 110);
    for (let band = 1; band < 8; band++) {
      const radius = (band + .5) * (7 + spread * 13);
      ctx.beginPath();
      for (let j = 0; j <= 80; j++) {
        const angle = j / 80 * tau;
        const wave = Math.sin(angle * 3 + band * .37 + t * 6) * (2 + band * .38)
          + Math.cos(angle * 7 - band * .42 - t * 4) * 2;
        const px = x + Math.cos(angle) * (radius + wave), py = Math.sin(angle) * (radius + wave) * .65;
        if (j === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.lineWidth = band % 3 === 0 ? 1.3 : .65;
      ctx.strokeStyle = band % 3 === 0 ? colors[0] + '83' : '#d9e2ff50';
      ctx.stroke();
    }
    ctx.globalAlpha = 1 - .66 * spread;
    for (let i = 0; i < 29; i++) {
      const grainX = ((i * 37 + 14) % 167) - 83, grainY = ((i * 29 + 7) % 86) - 43;
      ctx.save();
      ctx.translate(grainX + Math.sin(t * 5 + i) * spread * 7, grainY);
      ctx.rotate(i * .78 + t);
      ctx.fillStyle = i % 3 === 0 ? '#ffe3ef95' : '#b7a3f367';
      ctx.fillRect(-1.3, -1.3, 2.6, 2.6);
      ctx.restore();
    }
    ctx.restore();
    ctx.setLineDash([1, 3]);
    rect(ctx, -97, -58, 194, 116, 18);
    ctx.strokeStyle = '#e4d6fc9a';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }

  function setupPacks() {
    const slider = $('pack-time'), button = $('pack-play');
    let t = reduced.matches ? 1 : .18, playing = false, previous = 0, frame = 0;
    const drawCold = surface($('cold-pack'), (ctx, w, h) => paintPack(ctx, w, h, t, false));
    const drawHot = surface($('hot-pack'), (ctx, w, h) => paintPack(ctx, w, h, t, true));
    function render() {
      const percent = Math.round(t * 100);
      slider.value = percent;
      slider.setAttribute('aria-valuetext', Lab.lang === 'zh' ? `百分之 ${percent}` : `${percent} percent`);
      number($('pack-time-value'), percent + '%');
      const progress = smooth(t);
      number($('cold-temp'), (startTemp - 10 * progress).toFixed(1) + ' °C');
      number($('hot-temp'), (startTemp + 17 * progress).toFixed(1) + ' °C');
      const action = reduced.matches ? (t === 1 ? copy.showStart : copy.showEnd)
        : playing ? copy.pause : t === 1 ? copy.replay : copy.play;
      show(button, action);
      drawCold();
      drawHot();
    }
    function tick(now) {
      if (previous) t = clamp(t + Math.min(now - previous, 50) / 4100);
      previous = now;
      playing = t < 1;
      render();
      frame = playing ? requestAnimationFrame(tick) : 0;
    }
    function stop() {
      cancelAnimationFrame(frame);
      playing = false;
    }
    function start() {
      if (reduced.matches) { t = t === 1 ? 0 : 1; render(); return; }
      if (t === 1) t = 0;
      playing = true;
      previous = 0;
      frame = requestAnimationFrame(tick);
      render();
    }
    button.addEventListener('click', () => {
      if (playing) { stop(); render(); } else start();
    });
    slider.addEventListener('input', () => { stop(); t = +slider.value / 100; render(); });
    reduced.addEventListener('change', () => { if (reduced.matches) stop(); render(); });
    Lab.onLang(render);
    if (reduced.matches) { t = 1; render(); } else start();
  }

  function snapshot(mix, t) {
    const duration = mix.stir ? 3 : 8;
    const elapsed = Math.min(t, duration);
    const heat = heatPerGram[mix.salt] * mix.solute;
    const supplied = heat * elapsed / duration;
    const loss = .15 * 105 / (mix.water + mix.solute);
    // Dissolving supplies or absorbs energy at a constant rate until finished.
    // With room exchange, heat flow is proportional to the temperature difference.
    const solution = mix.room
      ? (heat / duration) * -Math.expm1(-loss * elapsed) / loss * Math.exp(-loss * (t - elapsed))
      : supplied;
    return {
      solution, process: -supplied, room: supplied - solution,
      temp: startTemp + solution / ((mix.water + mix.solute) * waterHeat),
      fraction: elapsed / duration
    };
  }
  function paintCup(ctx, w, h, time, mix, moment) {
    const delta = moment.temp - startTemp;
    const color = delta >= .05 ? ['#ffb57b', '#a64b83'] : delta <= -.05 ? ['#76f4f0', '#335dbf'] : ['#a7d9fb', '#326a94'];
    background(ctx, w, h, '#213957');
    const compact = w < 440;
    const scale = Math.min(w / 350, h / 225, compact ? .91 : 1.48);
    ctx.save();
    ctx.translate(w * .50, h * .47);
    ctx.scale(scale, scale);
    const level = lerp(37, -37, (mix.water - 50) / 150);
    ctx.beginPath();
    ctx.moveTo(-98, -61);
    ctx.lineTo(-78, 87);
    ctx.quadraticCurveTo(-75, 101, -61, 102);
    ctx.lineTo(61, 102);
    ctx.quadraticCurveTo(75, 101, 78, 87);
    ctx.lineTo(98, -61);
    ctx.closePath();
    const glass = ctx.createLinearGradient(-98, 0, 98, 0);
    glass.addColorStop(0, '#99b7dc65');
    glass.addColorStop(.13, '#a4ccff20');
    glass.addColorStop(.82, '#9cc4ff18');
    glass.addColorStop(1, '#abd5fa82');
    ctx.fillStyle = glass;
    ctx.fill();
    ctx.strokeStyle = '#a5ccef';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.save();
    ctx.clip();
    const water = ctx.createLinearGradient(0, level - 10, 0, 104);
    water.addColorStop(0, color[0] + 'cc');
    water.addColorStop(.1, color[1] + 'b8');
    water.addColorStop(1, color[1]);
    ctx.fillStyle = water;
    ctx.beginPath();
    ctx.moveTo(-98, level);
    const wave = 3 * Math.sin(time * (mix.stir ? 4 : 1.8)) * (1 - moment.fraction * .85);
    ctx.bezierCurveTo(-52, level + wave + 5, 43, level - wave - 6, 98, level);
    ctx.lineTo(98, 108);
    ctx.lineTo(-98, 108);
    ctx.fill();
    for (let i = 0; i < mix.solute * 5; i++) {
      const grainX = ((i * 37) % 117) - 57;
      if (i / (mix.solute * 5) >= moment.fraction) {
        ctx.save();
        ctx.translate(grainX, 94 - i % 4 * 3);
        ctx.rotate(.75 + i);
        ctx.fillStyle = '#e6ecffbf';
        ctx.fillRect(-2, -2, 4, 4);
        ctx.restore();
      } else {
        const drift = Math.sin(i * 2 + time * (mix.stir ? 2.5 : 1.4)) * 9;
        const dispersal = smooth(moment.fraction * (1 + i % 7 / 5));
        const dispersedX = (i * (i * 19 + 61) % 127) - 63;
        const dispersedY = lerp(level + 8, 91, (i * (i * 13 + 11) % 83) / 82);
        dot(ctx, lerp(grainX, dispersedX, dispersal) + drift, lerp(92, dispersedY, dispersal),
          1.3 + i % 3 * .35, '#ecf9ffa3');
      }
    }
    ctx.restore();
    ctx.beginPath();
    ctx.ellipse(0, -62, 98, 13, 0, 0, tau);
    ctx.strokeStyle = '#bce0fa';
    ctx.stroke();
    for (let y = -23; y < 75; y += 18) line(ctx, 43, y, y % 36 === -23 ? 62 : 55, y, '#e6f4ffa8');

    // Draw the glass thermometer and its fixed starting-temperature marker.
    const top = -77, base = 63, x = 129;
    const marker = temp => lerp(base, top, clamp((temp - 10) / 44));
    rect(ctx, x - 8, top - 8, 16, base - top + 18, 8);
    ctx.fillStyle = '#1c2c46';
    ctx.fill();
    ctx.strokeStyle = '#b8d7f5';
    ctx.stroke();
    line(ctx, x, base, x, marker(moment.temp), color[0], 6);
    line(ctx, x + 10, marker(startTemp), x + 22, marker(startTemp), '#f1f4ff', 2);
    dot(ctx, x, base + 7, 11, '#b8d7f5');
    dot(ctx, x, base + 7, 8.5, color[0]);
    ctx.restore();
  }
  function paintGraph(ctx, w, h, t, mix) {
    ctx.clearRect(0, 0, w, h);
    const samples = Array.from({ length: 81 }, (_, i) => snapshot(mix, i / 4).temp);
    const x = seconds => 5 + seconds * (w - 10) / runLength;
    const y = temp => lerp(h - 9, 9, (temp - graphMin) / (graphMax - graphMin));
    ctx.setLineDash([4, 5]);
    line(ctx, 5, y(startTemp), w - 5, y(startTemp), '#b2c4e2');
    ctx.setLineDash([]);
    const color = mix.salt === 'warm' ? '#ffbd83' : '#79e2ff';
    ctx.beginPath();
    samples.forEach((temp, i) => { if (i === 0) ctx.moveTo(x(0), y(temp)); else ctx.lineTo(x(i / 4), y(temp)); });
    ctx.lineWidth = 2;
    ctx.strokeStyle = color + '66';
    ctx.stroke();
    const current = snapshot(mix, t).temp;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, x(t), h);
    ctx.clip();
    ctx.beginPath();
    ctx.moveTo(x(0), y(startTemp));
    samples.forEach((temp, i) => ctx.lineTo(x(i / 4), y(temp)));
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.restore();
    line(ctx, x(t), 2, x(t), h - 2, '#e1edff73');
    dot(ctx, x(t), y(current), 5, '#f3f6ff');
    dot(ctx, x(t), y(current), 2.7, color);
  }

  function setupCup() {
    const salt = $('salt'), solute = $('solute-grams'), water = $('water-grams');
    const stir = $('stir'), room = $('room'), slider = $('cup-time'), button = $('cup-play');
    const drop = $('cup-drop');
    const compare = [...document.querySelectorAll('[data-water]')];
    const scoops = [...document.querySelectorAll('[data-scoop]')];
    const mix = () => ({ salt: salt.value, solute: +solute.value, water: +water.value, stir: stir.checked, room: room.checked });
    let model = mix(), t = reduced.matches ? runLength : 0, moment = snapshot(model, t);
    let playing = false, previous = 0, frame = 0, touched = false, scoopMessage = copy.scoopHint;
    const drawCup = surface($('cup-canvas'), (ctx, w, h) => paintCup(ctx, w, h, t, model, moment));
    const drawGraph = surface($('graph-canvas'), (ctx, w, h) => paintGraph(ctx, w, h, t, model));
    const seconds = value => Lab.lang === 'zh' ? `${value} 秒` : `${value} s`;
    const grams = value => Lab.lang === 'zh' ? `${value} 克` : `${value} g`;
    function measurements() {
      const time = t.toFixed(1), temp = moment.temp.toFixed(1), change = signed(moment.temp - startTemp, 1);
      return pair(`At ${time} seconds, the solution is ${temp} degrees Celsius. The change is ${change} degrees.`,
        `${time} 秒时，溶液温度为 ${temp} 摄氏度，温差为 ${change} 度。`);
    }
    function energy(key, amount) {
      const bar = $(key + '-bar');
      number($(key + '-energy'), signed(amount, 0) + ' J');
      bar.className = amount < 0 ? 'loss' : 'gain';
      bar.style.width = (Math.abs(amount) / 7300 * 50) + '%';
    }
    function render() {
      model = mix();
      moment = snapshot(model, t);
      slider.value = t.toFixed(1);
      slider.setAttribute('aria-valuetext', seconds(t.toFixed(1)));
      solute.setAttribute('aria-valuetext', grams(model.solute));
      water.setAttribute('aria-valuetext', grams(model.water));
      number($('cup-time-value'), seconds(t.toFixed(1)));
      number($('solute-mass'), grams(model.solute));
      number($('water-mass'), grams(model.water));
      number($('cup-temp'), moment.temp.toFixed(1) + ' °C');
      number($('cup-change'), signed(moment.temp - startTemp, 1) + ' °C');
      show($('cup-trend'), moment.temp.toFixed(1) === '22.0' ? copy.stable : moment.temp > startTemp ? copy.warmer : copy.colder);
      show($('cup-note'), model.room ? copy.exchange : copy.sealed);
      show($('cup-phase'), !model.solute ? copy.empty : !t ? copy.readyCup : moment.fraction === 1 ? copy.dissolved : copy.dissolving);
      show($('flow-direction'), !model.solute ? copy.noSolute : !t ? copy.noFlow : moment.fraction === 1 ? copy.endedFlow
        : model.salt === 'warm' ? copy.into : copy.out);
      $('room-direction').hidden = !model.room || !model.solute || !t;
      show($('room-direction'), model.salt === 'warm' ? copy.intoRoom : copy.outOfRoom);
      show($('scoop-feedback'), scoopMessage);
      const action = reduced.matches ? (t === runLength ? copy.showStart : copy.showEnd)
        : playing ? copy.pause : t === runLength ? copy.mixAgain : t > 0 ? copy.continueMix : copy.mix;
      show(button, action);
      energy('process', moment.process);
      energy('solution', moment.solution);
      energy('room', moment.room);
      $('room-energy-row').hidden = !model.room;
      compare.forEach(tile => {
        const mass = +tile.dataset.water;
        const end = snapshot({ ...model, water: mass, room: false }, runLength);
        number(tile.querySelector('output'), signed(end.temp - startTemp, 1) + ' °C');
        tile.setAttribute('aria-pressed', mass === model.water);
      });
      drawCup();
      drawGraph();
    }
    function tick(now) {
      if (previous) t = clamp(t + Math.min(now - previous, 50) * .0034, 0, runLength);
      previous = now;
      playing = t < runLength;
      render();
      frame = playing ? requestAnimationFrame(tick) : 0;
    }
    function stop() {
      cancelAnimationFrame(frame);
      playing = false;
    }
    function start() {
      if (reduced.matches) { t = t === runLength ? 0 : runLength; render(); return; }
      if (t === runLength) t = 0;
      playing = true;
      previous = 0;
      frame = requestAnimationFrame(tick);
      render();
    }
    function adjust() {
      touched = true;
      if (!t && !playing) {
        if (reduced.matches) { t = runLength; render(); }
        else start();
      } else render();
    }
    button.addEventListener('click', () => {
      touched = true;
      if (playing) { stop(); render(); } else start();
    });
    slider.addEventListener('input', () => { stop(); touched = true; t = +slider.value; render(); });
    function changeSetup() { scoopMessage = copy.scoopHint; adjust(); }
    [salt, solute, water, stir, room].forEach(input => input.addEventListener('input', changeSetup));
    compare.forEach(tile => tile.addEventListener('click', () => { water.value = tile.dataset.water; changeSetup(); }));
    $('cup-read').addEventListener('click', event => {
      speakLiveValue(Lab.L(measurements()));
    });
    $('cup-reset').addEventListener('click', () => {
      stop();
      t = 0;
      salt.value = 'warm';
      solute.value = 5;
      water.value = 100;
      stir.checked = room.checked = false;
      touched = true;
      scoopMessage = copy.scoopHint;
      render();
    });
    reduced.addEventListener('change', () => { if (reduced.matches) stop(); render(); });
    scoops.forEach(scoop => {
      const control = $(scoop.dataset.scoop), addsSolute = control === solute;
      setupScoop(scoop, drop, () => {
        if (+control.value === +control.max) {
          scoopMessage = addsSolute ? copy.soluteLimit : copy.waterLimit;
          render();
        } else {
          control.stepUp();
          scoopMessage = addsSolute ? copy.soluteAdded : copy.waterAdded;
          adjust();
        }
      }, () => { scoopMessage = copy.missed; render(); });
    });
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.intersectionRatio >= .35)) return;
      observer.disconnect();
      if (!touched && !reduced.matches) start();
    }, { threshold: .35 });
    observer.observe(drop);
    Lab.onLang(render);
  }

  function setupScoop(button, target, add, miss) {
    let drag, suppressClick = false;
    const overCup = (x, y) => {
      const rect = target.getBoundingClientRect();
      return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
    };
    button.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
      suppressClick = false;
      button.setPointerCapture(event.pointerId);
    });
    button.addEventListener('pointermove', event => {
      if (event.pointerId !== drag?.id) return;
      if (!drag.ghost && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 8) return;
      if (!drag.ghost) {
        drag.ghost = document.createElement('span');
        drag.ghost.className = 'heat-button scoop-ghost';
        drag.ghost.setAttribute('aria-hidden', 'true');
        drag.ghost.textContent = '＋';
        document.body.appendChild(drag.ghost);
      }
      drag.ghost.style.left = event.clientX + 'px';
      drag.ghost.style.top = event.clientY + 'px';
      target.classList.toggle('drop-ready', overCup(event.clientX, event.clientY));
    });
    function finish(event) {
      if (event.pointerId !== drag?.id) return;
      const ghost = drag.ghost;
      drag = null;
      if (button.hasPointerCapture(event.pointerId)) button.releasePointerCapture(event.pointerId);
      if (ghost) {
        suppressClick = true;
        ghost.remove();
        target.classList.remove('drop-ready');
        if (event.type === 'pointerup') {
          if (overCup(event.clientX, event.clientY)) add();
          else miss();
        }
      }
    }
    button.addEventListener('pointerup', finish);
    button.addEventListener('pointercancel', finish);
    button.addEventListener('lostpointercapture', finish);
    button.addEventListener('click', event => { if (!suppressClick || event.detail === 0) add(); });
  }

  function molecule(ctx, x, y, angle, size, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.globalAlpha = alpha;
    line(ctx, 0, 0, size * .78, -size, '#e0c3e2', size * .52);
    line(ctx, 0, 0, size * .78, size, '#e0c3e2', size * .52);
    dot(ctx, size * .78, -size, size * .53, '#edf7ff');
    dot(ctx, size * .78, size, size * .53, '#edf7ff');
    dot(ctx, 0, 0, size * .78, '#ed8aa8');
    ctx.restore();
  }
  function paintParticles(ctx, w, h, p) {
    background(ctx, w, h, '#26374f');
    const s = Math.min(w / 360, h / 224);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(s, s);
    const destinations = [[-126, -60], [-7, -65], [114, -64], [-113, 62], [10, 63], [125, 60]];
    const ions = destinations.map(([tx, ty], i) => {
      const spread = smooth((p - .17 - i * .022) / .66);
      return { x: lerp((i % 3 - 1) * 27, tx, spread), y: lerp(i < 3 ? -14 : 14, ty, spread), positive: i % 2 === 0 };
    });
    ctx.save();
    ctx.globalAlpha = 1 - smooth((p - .1) / .52);
    for (const [a, b] of [[0,1],[1,2],[3,4],[4,5],[0,3],[1,4],[2,5]]) {
      line(ctx, ions[a].x, ions[a].y, ions[b].x, ions[b].y, '#c6d9fc', 1.6);
    }
    ctx.restore();
    ions.forEach((ion, i) => {
      const { x, y, positive } = ion;
      const orbit = smooth((p - .25 - i * .015) / .54);
      for (let k = 0; k < 3; k++) {
        const angle = k * tau / 3 + i * .83;
        const sx = lerp(Math.cos(i * 1.19 + k * .34) * 148, x + Math.cos(angle) * 23, orbit);
        const sy = lerp(Math.sin(i * 1.19 + k * .34) * 88, y + Math.sin(angle) * 23, orbit);
        const turn = lerp(i * 1.4 + k, angle + (positive ? 0 : Math.PI), orbit);
        if (p > .28) line(ctx, x, y, sx, sy, positive ? '#ffbd8360' : '#79e2ff60');
        molecule(ctx, sx, sy, turn, 5.7, .68 + .32 * orbit);
      }
      dot(ctx, x, y, 11.4, positive ? '#ffbd83' : '#79e2ff');
      line(ctx, x - 4, y, x + 4, y, '#11263a', 2);
      if (positive) line(ctx, x, y - 4, x, y + 4, '#11263a', 2);
    });
    ctx.restore();
  }
  function setupParticles() {
    const slider = $('particle-time'), button = $('particle-play');
    let progress = reduced.matches ? 1 : 0, frame = 0, previous = 0;
    const draw = surface($('particle-canvas'), (ctx, w, h) => paintParticles(ctx, w, h, progress));
    function render() {
      const percent = Math.round(progress * 100);
      slider.value = percent;
      number($('particle-time-value'), percent + '%');
      const phase = progress < .18 ? copy.packed : progress < .82 ? copy.separating : copy.surrounded;
      const position = Lab.lang === 'zh' ? `百分之 ${percent}。` : `${percent} percent. `;
      slider.setAttribute('aria-valuetext', position + Lab.L(phase));
      show($('particle-phase'), phase);
      const action = reduced.matches ? (progress === 1 ? copy.showStart : copy.showEnd)
        : frame ? copy.pause : progress === 1 ? copy.replay : copy.play;
      show(button, action);
      draw();
    }
    function tick(now) {
      if (previous) progress = clamp(progress + Math.min(now - previous, 50) / 3600);
      previous = now;
      frame = progress < 1 ? requestAnimationFrame(tick) : 0;
      render();
    }
    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    function play() {
      if (reduced.matches) {
        progress = progress === 1 ? 0 : 1;
      } else {
        if (progress === 1) progress = 0;
        previous = 0;
        frame = requestAnimationFrame(tick);
      }
      render();
    }
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.intersectionRatio >= .4)) return;
      observer.disconnect();
      if (!reduced.matches) play();
    }, { threshold: .4 });
    observer.observe($('particle-canvas'));
    button.addEventListener('click', () => {
      observer.disconnect();
      if (frame) { stop(); render(); } else play();
    });
    slider.addEventListener('input', () => {
      observer.disconnect();
      stop();
      progress = +slider.value / 100;
      render();
    });
    reduced.addEventListener('change', () => { if (reduced.matches) stop(); render(); });
    Lab.onLang(render);
  }

  const question = (q, options, answer, explain) => ({ q, options, answer, explain });
  const quiz = [
    question(pair('A sealed pack cools as its solid dissolves. Where does energy go?', '密封包内的固体溶解时，包变冷了。能量转移到了哪里？'), [pair('From the liquid to the dissolving process', '从液体转移到溶解过程'), pair('From the dissolving process to the liquid', '从溶解过程转移到液体'), pair('Nowhere, because the pack stays sealed', '密封包内没有能量转移')], 0, pair('Endothermic dissolving absorbs energy from the surrounding liquid. The liquid’s temperature falls.', '吸热溶解从周围液体吸收能量，使液体温度下降。')),
    question(pair('Water starts at 22 °C. The solution ends at 30 °C. What is ΔT?', '水的初温是 22 °C，溶液的末温是 30 °C。ΔT 是多少？'), [pair('−8 °C', '−8 °C'), pair('+8 °C', '+8 °C'), pair('+30 °C', '+30 °C')], 1, pair('Subtract the starting temperature from the final temperature. Warming gives a positive change.', '用末温减去初温。升温时，温差为正值。')),
    question(pair('What happens when water molecules form new attractions with solute particles?', '水分子与溶质粒子相互吸引、靠近时，会发生什么？'), [pair('Energy is released.', '释放能量。'), pair('Energy is required.', '需要吸收能量。'), pair('The water molecules split into ions.', '水分子分裂成离子。')], 0, pair('New attractions release energy. Pulling apart the particles that already attract one another takes energy.', '粒子形成新的相互吸引时释放能量。分开原本相互吸引的粒子则需要能量。')),
    question(pair('In the model, two insulated cups dissolve equal amounts of the same salt. Which changes temperature less?', '在模型中，两个保温杯溶解等质量的同种盐。哪一杯的温度变化幅度更小？'), [pair('The cup with less water', '水较少的一杯'), pair('The cup with more water', '水较多的一杯'), pair('Both cups change by the same amount.', '两杯的温度变化幅度相同。')], 1, pair('The same energy change is spread over more liquid. The temperature changes less.', '同样的能量变化分摊到更多液体上，温度变化的幅度就更小。')),
    question(pair('In the insulated model, what does stirring change for the same amount of dissolved solute?', '在保温模型中，同样多的溶质完全溶解，搅拌改变了什么？'), [pair('The direction of energy transfer', '能量转移的方向'), pair('The final temperature shift', '最终温度变化的幅度'), pair('The time needed to dissolve', '溶解所需的时间')], 2, pair('Stirring makes dissolving faster. After the same amount dissolves, the total energy transfer is the same.', '搅拌加快溶解。同样多的溶质完全溶解后，能量转移的总量相同。')),
    question(pair('A cup of solution is cooler than the room. Which way does heat pass through the cup wall?', '一杯溶液比室温低。热量通过杯壁向哪个方向传递？'), [pair('From the room to the cup', '从房间传向杯内'), pair('From the cup to the room', '从杯内传向房间'), pair('Heat transfer stops once dissolving ends.', '溶解结束后，热传递就停止了。')], 0, pair('Heat flows from warmer to cooler. The room can warm the cup after dissolving ends.', '热量从较热处传向较冷处。溶解结束后，房间仍可向杯内传热。')),
    question(pair('An insulated solution gains 500 J. What is the energy change of the dissolving process?', '保温杯中的溶液得到 500 焦耳。溶解过程的能量变化是多少？'), [pair('+500 J', '+500 J'), pair('0 J', '0 J'), pair('−500 J', '−500 J')], 2, pair('The dissolving process loses the same 500 J that the solution gains.', '溶解过程释放的 500 焦耳，正好等于溶液得到的能量。')),
    question(pair('A thermometer rises as a solid dissolves. What can you conclude from that alone?', '固体溶解时，温度计示数升高。仅凭这一现象，可以得出什么结论？'), [pair('A new substance must have formed.', '一定生成了新物质。'), pair('The mixture got warmer.', '混合物升温了。'), pair('The solid must have dissolved slowly.', '固体一定溶解得很慢。')], 1, pair('The reading shows warming. Identifying a chemical change requires evidence that a new substance formed.', '温度计显示混合物升温。判断化学变化还需要新物质生成的证据。'))
  ];

  function readTexts(items) {
    return items.flatMap(item => ['en', 'zh'].map(lang => [item[lang], lang]));
  }
  function setupQuiz() {
    const host = $('heat-quiz');
    Lab.quiz(host, quiz, { count: quiz.length, pool: quiz });
    const feedback = host.querySelector('.feedback');
    const explanation = host.querySelector('.explain');
    const questionText = host.querySelector('.qtext');
    const next = host.querySelector('.qnext');
    feedback.setAttribute('role', 'status');
    explanation.id = 'quiz-explanation';
    next.setAttribute('aria-describedby', explanation.id);
    questionText.tabIndex = -1;
    host.addEventListener('click', event => {
      if (event.detail !== 0) return;
      if (event.target.matches('.opt')) next.focus();
      if (event.target === next) questionText.focus();
    });
    if (Lab.collectAll) {
      const formatBoth = (text, values) => {
        const format = lang => text[lang].replace(/\{(\w+)\}/g, (_, key) => values[key]);
        return pair(format('en'), format('zh'));
      };
      const feedbackCopy = quiz.map(item => {
        const option = item.options[item.answer];
        return pair(Lab.UI.wrong.en + option.en, Lab.UI.wrong.zh + option.zh);
      });
      const counters = quiz.map((_, i) => formatBoth(Lab.UI.q, { n: i + 1, t: quiz.length }));
      const scores = Array.from({ length: quiz.length + 1 }, (_, s) => formatBoth(Lab.UI.done, { s, t: quiz.length }));
      Lab.registerPool(readTexts([
        ...quiz.flatMap(({ q, options, explain }) => [q, ...options, explain]),
        ...feedbackCopy, ...counters, ...scores, Lab.UI.right, Lab.UI.nextQ, Lab.UI.again
      ]));
    }
  }

  Lab.ready(() => {
    setupPacks();
    setupCup();
    setupParticles();
    setupQuiz();
    const staticCopy = [...document.querySelectorAll('main [data-zh], .heat-hero [data-zh]')]
      .map(node => pair(node.dataset.en ?? node.textContent, node.dataset.zh));
    const graphTicks = [...document.querySelectorAll('.graph-scale span')];
    Lab.onLang(() => {
      const title = pair('Why Dissolving Can Cool or Warm Water', '溶解为什么会使水变冷或变热');
      document.title = Lab.L(title) + ' · ' + Lab.L(Lab.UI.home);
      document.querySelectorAll('.lab-lang [data-lang]').forEach(button => {
        button.setAttribute('aria-pressed', button.dataset.lang === Lab.lang);
      });
      for (const [selector, label] of [['.lab-theme', Lab.UI.theme], ['.lab-voice', pair('Read-aloud voice', '朗读声音')]]) {
        const control = document.querySelector(selector);
        if (control) {
          control.title = Lab.L(label);
          control.setAttribute('aria-label', control.title);
        }
      }
    });
    Lab.readAll(() => [
      ...readTexts([...Object.values(copy), ...staticCopy, pair('Qurren · CC BY-SA 4.0', 'Qurren · CC BY-SA 4.0')]),
      ...graphTicks.filter(node => node.getClientRects().length).map(node => [node.textContent, Lab.lang])
    ]);
  });
})();

// Live values use the browser voice and never enter the recording inventory.
function speakLiveValue(text, options = {}) {
  if (Lab.collectAll || window.__cap) { options.onend?.(true); return null; }
  const synth = window.speechSynthesis;
  if (!synth || !window.SpeechSynthesisUtterance) { options.onend?.(false); return null; }
  Lab.stopSpeech();
  const utterance = new SpeechSynthesisUtterance(text);
  const lang = options.lang || Lab.lang;
  const voice = Lab.voiceFor?.(lang);
  utterance.lang = voice?.lang || (lang === 'zh' ? 'zh-CN' : 'en-US');
  if (voice) utterance.voice = voice;
  utterance.rate = (options.rate || .95) * (Lab.speakRate?.() || 1);
  utterance.onend = () => options.onend?.(true);
  utterance.onerror = () => options.onend?.(false);
  const speak = window.SpeechSynthesis?.prototype.speak || synth.speak;
  speak.call(synth, utterance);
  return utterance;
}
