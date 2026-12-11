(() => {
  'use strict';

  const pair = (en, zh) => ({ en, zh });
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = t => clamp(t) ** 2 * (3 - 2 * clamp(t));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const playText = {
    play: pair('Play', '播放'),
    pause: pair('Pause', '暂停'),
    replay: pair('Replay', '重播')
  };

  function setText(element, value) {
    if (element.dataset.en === value.en && element.dataset.zh === value.zh) return;
    element.dataset.en = value.en;
    element.dataset.zh = value.zh;
    element.textContent = Lab.L(value);
  }

  function timeline({ button, action, duration, render, initial = 0, autoplay, watch }) {
    let value = initial;
    let playing = Boolean(autoplay && !motion.matches);
    let visible = !watch;
    let frame = 0;
    let prior = null;

    function refreshButton() {
      button.dataset.playing = String(playing);
      setText(action, playText[playing ? 'pause' : value >= 1 ? 'replay' : 'play']);
    }

    function queue() {
      if (playing && visible && !frame) frame = requestAnimationFrame(tick);
    }

    function tick(now) {
      frame = 0;
      if (!playing || !visible) return;
      if (prior !== null) value = Math.min(1, value + Math.min(now - prior, 65) / duration);
      prior = now;
      render(value);
      if (value === 1) stop();
      queue();
    }

    function stop() {
      playing = false;
      prior = null;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      refreshButton();
    }

    function seek(next) {
      stop();
      value = next;
      render(value);
      refreshButton();
    }

    button.addEventListener('click', () => {
      if (playing) return stop();
      if (value >= 1) value = 0;
      playing = true;
      render(value);
      refreshButton();
      queue();
    });
    if (watch) {
      new IntersectionObserver(([entry]) => {
        visible = entry.intersectionRatio >= .45;
        prior = null;
        queue();
      }, { threshold: 0.45 }).observe(watch);
    }
    motion.addEventListener('change', () => { if (motion.matches) stop(); });
    Lab.onLang(() => { render(value); refreshButton(); });
    refreshButton();
    queue();
    return { seek, pause: stop, redraw: () => render(value) };
  }

  function sizeCanvas(canvas) {
    const bounds = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.round(bounds.width * dpr);
    const height = Math.round(bounds.height * dpr);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w: width / dpr, h: height / dpr };
  }

  function rng(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function resizeCanvases(canvases, redraw) {
    let frame = 0;
    const observer = new ResizeObserver(() => {
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0;
        redraw();
      });
    });
    canvases.forEach(canvas => observer.observe(canvas));
    redraw();
  }

  function strokePath(ctx, points, color, width) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    points.slice(1).forEach(point => ctx.lineTo(...point));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function soilFloor(w, h, center) {
    const layer = document.createElement('canvas');
    layer.width = w;
    layer.height = h;
    const ctx = layer.getContext('2d');
    const random = rng(520);
    const floor = ctx.createLinearGradient(0, 0, w, h);
    floor.addColorStop(0, '#2b342b');
    floor.addColorStop(.45, '#21332d');
    floor.addColorStop(1, '#142822');
    ctx.fillStyle = floor;
    ctx.fillRect(0, 0, w, h);

    function pebble(x, y, rx, ry, tint) {
      const faces = 7;
      const vertices = Array.from({ length: faces }, (_, i) => {
        const angle = i * Math.PI * 2 / faces + random() * .3;
        return [x + Math.cos(angle) * rx * mix(.82, 1.1, random()), y + Math.sin(angle) * ry * mix(.78, 1.12, random())];
      });
      const [r, g, b] = tint;
      const sheen = ctx.createLinearGradient(x - rx, y - ry, x + rx, y + ry);
      sheen.addColorStop(0, `rgba(${r + 28},${g + 24},${b + 15},.73)`);
      sheen.addColorStop(.42, `rgba(${r},${g},${b},.56)`);
      sheen.addColorStop(1, `rgba(${r - 12},${g - 11},${b - 8},.22)`);
      ctx.beginPath();
      vertices.forEach(([vx, vy]) => ctx.lineTo(vx, vy));
      ctx.closePath();
      ctx.fillStyle = sheen;
      ctx.strokeStyle = '#c3b99b45';
      ctx.lineWidth = .85;
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(...vertices[4]);
      ctx.lineTo(x - rx * .12, y - ry * .48);
      ctx.lineTo(...vertices[6]);
      ctx.strokeStyle = '#f0d9a820';
      ctx.stroke();
    }

    const palette = [[110, 94, 64], [95, 114, 99], [118, 99, 83], [93, 115, 109]];
    for (let i = 0; i < 99; i++) {
      const x = random() * w;
      const y = random() * h;
      const rx = mix(3, Math.min(38, w * .061), random() ** 1.7);
      const ry = rx * mix(.54, 1.04, random());
      if (Math.abs(y - center(x / w)) < ry + 15 && rx > 8) continue;
      pebble(x, y, rx, ry, palette[i % palette.length]);
    }
    [[.17, .73, .112, .16], [.37, .23, .13, .19], [.54, .79, .12, .15], [.76, .29, .11, .19], [.92, .84, .12, .18]].forEach(([x, y, rw, rh], i) => {
      pebble(w * x, h * y, w * rw, h * rh, palette[i % palette.length]);
    });
    for (let i = 0; i < 3100; i++) {
      ctx.fillStyle = i % 3 === 0 ? '#e6c79c35' : '#071b1554';
      const size = .52 + random() * 1.1;
      ctx.fillRect(random() * w, random() * h, size, size);
    }
    const vignette = ctx.createRadialGradient(w * .49, h * .47, h * .13, w * .49, h * .47, w * .63);
    vignette.addColorStop(0, '#0d181500');
    vignette.addColorStop(1, '#0f1918c0');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);
    return layer;
  }

  function soilExhibit() {
    const canvas = $('#soil-scene');
    const slider = $('#soil-time');
    const output = $('#soil-percent');
    let surface;
    let floor;
    const center = x => surface.h * (.36 + x * .22 + Math.sin(x * Math.PI * 3.12 - .14) * .092 + Math.sin(x * 17) * .025);
    const random = rng(98);
    const hairs = Array.from({ length: 177 }, (_, i) => ({
      x: .021 + i * .0049,
      length: 8 + random() * 30,
      dir: i % 2 ? -1 : 1,
      lean: 4 + random() * 15
    }));

    function draw(progress) {
      const { ctx, w, h } = surface;
      const tip = mix(.13, .95, progress);
      const rootWidth = Math.min(21, w * .036);
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(floor, 0, 0, w, h);
      ctx.lineCap = 'round';

      for (const hair of hairs) {
        const length = hair.length * smooth((tip - hair.x - .19) / .12);
        if (length < 1) continue;
        const x = hair.x * w;
        const y = center(hair.x) + hair.dir * rootWidth * .34;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + hair.lean * .08, y + hair.dir * length * .67, x - hair.lean, y + hair.dir * length);
        ctx.strokeStyle = hair.dir < 0 ? '#f3db9baa' : '#e5cb8f82';
        ctx.lineWidth = .62 + length * .013;
        ctx.stroke();
      }

      const points = Array.from({ length: 86 }, (_, i) => {
        const x = mix(-.04, tip, i / 85);
        return [x * w, center(x)];
      });
      const [x, y] = points.at(-1);
      const [priorX, priorY] = points.at(-2);
      const angle = Math.atan2(y - priorY, x - priorX);
      const halo = ctx.createRadialGradient(x, y, 1, x, y, rootWidth * 3.7);
      halo.addColorStop(0, '#f7e7aa63');
      halo.addColorStop(1, '#f7e7aa00');
      ctx.fillStyle = halo;
      ctx.fillRect(x - rootWidth * 4, y - rootWidth * 4, rootWidth * 8, rootWidth * 8);
      strokePath(ctx, points.map(([px, py]) => [px, py + rootWidth * .33]), '#131c15bb', rootWidth + 4);
      const skin = ctx.createLinearGradient(0, 0, w, 0);
      skin.addColorStop(0, '#b6ad79');
      skin.addColorStop(.25, '#dbd09b');
      skin.addColorStop(.68, '#efe1ad');
      skin.addColorStop(1, '#fff2c6');
      strokePath(ctx, points, skin, rootWidth);
      strokePath(ctx, points.map(([px, py]) => [px, py - rootWidth * .19]), '#fff4cbb9', rootWidth * .24);
      strokePath(ctx, points.map(([px, py]) => [px, py + rootWidth * .26]), '#b3a06284', rootWidth * .17);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.ellipse(0, 0, rootWidth * .81, rootWidth * .5, 0, -Math.PI / 2, Math.PI / 2);
      ctx.fillStyle = '#fff0c0';
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(rootWidth * .05, 0, rootWidth * .5, rootWidth * .41, 0, -1.1, 1.1);
      ctx.strokeStyle = '#d0aa6677';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }

    function render(progress) {
      if (surface) draw(progress);
      const percent = Math.round(progress * 100);
      slider.value = percent;
      output.value = `${percent}%`;
      slider.setAttribute('aria-valuetext', output.value);
    }

    const clock = timeline({ button: $('#soil-play'), action: $('#soil-action'), duration: 12800, render,
      initial: motion.matches ? .68 : .18, autoplay: true, watch: canvas });
    slider.addEventListener('input', () => clock.seek(Number(slider.value) / 100));
    resizeCanvases([canvas], () => {
      surface = sizeCanvas(canvas);
      if (!surface.w || !surface.h) return;
      floor = soilFloor(surface.w, surface.h, center);
      clock.redraw();
    });
  }

  const bandDefaults = [.5, 2.5, 4, 5.5];
  const hours = 6;
  const rootLength = t => 6 + .34 * t;
  const hourText = t => pair(`${t.toFixed(1)} h`, `${t.toFixed(1)} 小时`);
  const startText = mm => pair(`Start: ${mm.toFixed(2)} mm`, `起始位置 ${mm.toFixed(2)} 毫米`);
  const zoomText = scale => pair(`${scale.toFixed(1)} times`, `${scale.toFixed(1)} 倍`);

  // A velocity profile measured from the advancing tip. Growth is the difference
  // in velocity between neighboring points, so the steepest gradient stretches most.
  function tissueSpeed(distanceToTip) {
    if (distanceToTip < .5) return .34;
    if (distanceToTip < 1.7) return .34 * mix(1, .89, (distanceToTip - .5) / 1.2);
    return .34 * .89 * clamp((3.65 - distanceToTip) / 1.95);
  }

  function bandPosition(start, time) {
    const steps = Math.ceil(time * 32);
    const dt = steps ? time / steps : 0;
    let position = start;
    for (let step = 0; step < steps; step++) {
      const t = step * dt;
      const firstSpeed = tissueSpeed(rootLength(t) - position);
      position += dt * tissueSpeed(rootLength(t + dt / 2) - (position + firstSpeed * dt / 2));
    }
    return position;
  }

  const distance = value => value.toFixed(2);
  const baseGap = bandDefaults[2] - bandDefaults[1];
  const finalGap = bandPosition(bandDefaults[2], hours) - bandPosition(bandDefaults[1], hours);
  const workedExample = pair(
    `Reset the bands and jump to 6 h. B–C goes from ${distance(baseGap)} to ${distance(finalGap)} mm. Subtract the start from the end to get a gain of ${distance(finalGap - baseGap)} mm. A–B barely changes.`,
    `恢复色带的起始摆法，再跳到 6 小时。B 到 C 的间距从 ${distance(baseGap)} 毫米增至 ${distance(finalGap)} 毫米。用最终间距减去起始间距，得到增长量 ${distance(finalGap - baseGap)} 毫米。A 到 B 的间距几乎不变。`
  );

  function bandExhibit() {
    const canvas = $('#band-scene');
    const slider = $('#band-time');
    const markers = $$('.dye-band');
    const frames = $$('#band-frames button');
    const rows = $$('.root-table tbody tr');
    const output = $('#band-clock');
    const tipLabel = $('#band-tip');
    const select = $('#band-select');
    const startOutput = $('#band-start');
    const left = $('#band-left');
    const right = $('#band-right');
    const letters = ['A', 'B', 'C', 'D'];
    const span = 8.45;
    let starts = [...bandDefaults];
    let currentTime = 0;
    let surface;
    let pointer;
    let selection = 0;
    let priorSample;
    const padding = () => Math.min(37, surface.w * .07);
    const screenX = mm => padding() + mm * (surface.w - 2 * padding()) / span;
    const minStart = i => i ? starts[i - 1] + .75 : .25;
    const maxStart = i => i === starts.length - 1 ? 5.5 : starts[i + 1] - .75;

    function draw(time, positions) {
      const { ctx, w, h } = surface;
      const y = h * .53;
      const tip = screenX(rootLength(time));
      const rootW = clamp(w * .046, 19, 33);
      ctx.clearRect(0, 0, w, h);
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#19352d');
      bg.addColorStop(1, '#10251f');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      for (let mm = 0; mm < span; mm += .25) {
        const x = screenX(mm);
        ctx.fillStyle = mm % 1 === 0 ? '#c9e2c62a' : '#c9e2c612';
        ctx.fillRect(x, y - 29, 1, mm % 1 === 0 ? 59 : 10);
        ctx.fillRect(x, y + 20, 1, 10);
      }

      const matureEnd = rootLength(time) - 3.65;
      for (let mm = .06; mm < matureEnd; mm += .13) {
        const x = screenX(mm);
        const length = Math.min(16, 9 + Math.cos(mm * 51) * 6) * smooth((matureEnd - mm) / .44);
        ctx.beginPath();
        ctx.moveTo(x, y - rootW * .37);
        ctx.quadraticCurveTo(x + 2, y - rootW / 2 - length * .68, x - 4, y - rootW / 2 - length);
        ctx.moveTo(x + 2, y + rootW * .38);
        ctx.quadraticCurveTo(x + 1, y + rootW / 2 + length * .6, x - 5, y + rootW / 2 + length);
        ctx.strokeStyle = '#dfd7978f';
        ctx.lineWidth = .75;
        ctx.stroke();
      }
      const skin = ctx.createLinearGradient(0, y - rootW / 2, 0, y + rootW / 2);
      skin.addColorStop(0, '#e7d9a7');
      skin.addColorStop(.36, '#fff0bb');
      skin.addColorStop(1, '#bfa96d');
      ctx.lineCap = 'round';
      strokePath(ctx, [[-20, y + 3], [tip - rootW * .5, y + 3]], '#081a15a0', rootW + 8);
      strokePath(ctx, [[-20, y], [tip - rootW * .5, y]], skin, rootW);
      strokePath(ctx, [[-10, y - rootW * .12], [tip - rootW * .49, y - rootW * .12]], '#fff4cc95', 2);
      ctx.lineCap = 'butt';
      positions.forEach((mm, i) => {
        const x = screenX(mm);
        const above = i % 2 === 0;
        ctx.fillStyle = '#b45c31';
        ctx.fillRect(x - 2, y - rootW / 2, 4, rootW);
        ctx.fillStyle = '#ffdf97';
        ctx.fillRect(x - .65, y - rootW / 2, 1.3, rootW);
        const offset = 44;
        const labelY = y + (above ? -offset : offset);
        strokePath(ctx, [[x, y + (above ? -rootW / 2 : rootW / 2)], [x, labelY]], '#ffd88db5', 1);
        markers[i].style.left = `${x}px`;
        markers[i].style.top = `${labelY - 22}px`;
      });
      strokePath(ctx, [[tip, y + rootW * .7], [tip, h - 32]], '#dce9ce9e', 1);
      tipLabel.style.left = `${tip}px`;
    }

    function renderSelection() {
      select.value = selection;
      startOutput.value = Lab.L(startText(starts[selection]));
      left.setAttribute('aria-disabled', String(starts[selection] === minStart(selection)));
      right.setAttribute('aria-disabled', String(starts[selection] === maxStart(selection)));
      markers.forEach((marker, i) => {
        const value = distance(starts[i]);
        const label = pair(`Band ${letters[i]}, start position ${value} mm`, `色带 ${letters[i]}，起始位置 ${value} 毫米`);
        marker.setAttribute('aria-label', Lab.L(label));
        marker.setAttribute('aria-pressed', String(i === selection));
      });
    }

    function render(progress) {
      currentTime = progress * hours;
      const sample = Math.round(currentTime * 10) / 10;
      const positions = starts.map(start => bandPosition(start, currentTime));
      if (surface?.w) draw(currentTime, positions);
      const sampleKey = `${Lab.lang}|${sample}`;
      if (sampleKey !== priorSample) {
        priorSample = sampleKey;
        slider.value = sample;
        output.value = Lab.L(hourText(sample));
        slider.setAttribute('aria-valuetext', output.value);
        frames.forEach(frame => frame.setAttribute('aria-pressed', String(sample === Number(frame.dataset.time))));
      }
      rows.forEach((row, i) => {
        const start = starts[i + 1] - starts[i];
        const now = positions[i + 1] - positions[i];
        const gain = Math.max(0, now - start);
        [distance(start), distance(now), `+${distance(gain)}`].forEach((value, index) => {
          const cell = row.cells[index + 1];
          if (cell.textContent !== value) cell.textContent = value;
        });
      });
    }

    const clock = timeline({ button: $('#band-play'), action: $('#band-action'), duration: 6600, render, autoplay: true, watch: canvas });
    Lab.onLang(renderSelection);

    function moveBand(index, next) {
      clock.pause();
      selection = index;
      starts[index] = clamp(next, minStart(index), maxStart(index));
      renderSelection();
      clock.redraw();
    }

    function closestStart(index, target) {
      // Keep the grabbed band under the pointer in the current frame, even
      // when its current position differs from its original position.
      let low = minStart(index) * 4;
      let high = maxStart(index) * 4;
      while (low < high) {
        const mid = Math.floor((low + high) / 2);
        if (bandPosition(mid / 4, currentTime) < target) low = mid + 1;
        else high = mid;
      }
      const after = low / 4;
      const before = Math.max(minStart(index), after - .25);
      return target - bandPosition(before, currentTime) <= bandPosition(after, currentTime) - target
        ? before : after;
    }

    markers.forEach((marker, index) => {
      marker.setAttribute('aria-describedby', 'band-help');
      marker.addEventListener('pointerdown', event => {
        if (!event.isPrimary || event.button !== 0) return;
        clock.pause();
        pointer = { id: event.pointerId, x: event.clientX, position: bandPosition(starts[index], currentTime) };
        marker.setPointerCapture(event.pointerId);
      });
      marker.addEventListener('pointermove', event => {
        if (pointer?.id !== event.pointerId) return;
        const delta = (event.clientX - pointer.x) * span / (surface.w - 2 * padding());
        moveBand(index, closestStart(index, pointer.position + delta));
      });
      marker.addEventListener('lostpointercapture', () => { pointer = null; });
      marker.addEventListener('keydown', event => {
        const delta = { ArrowLeft: -.25, ArrowRight: .25 }[event.key];
        if (!delta) return;
        event.preventDefault();
        moveBand(index, starts[index] + delta);
      });
      marker.addEventListener('click', () => moveBand(index, starts[index]));
    });
    select.addEventListener('change', () => moveBand(Number(select.value), starts[Number(select.value)]));
    left.addEventListener('click', () => moveBand(selection, starts[selection] - .25));
    right.addEventListener('click', () => moveBand(selection, starts[selection] + .25));
    frames.forEach(button => button.addEventListener('click', () => clock.seek(Number(button.dataset.time) / hours)));
    slider.addEventListener('input', () => clock.seek(Number(slider.value) / hours));
    $('#band-reset').addEventListener('click', () => {
      starts = [...bandDefaults];
      selection = 0;
      renderSelection();
      clock.seek(0);
    });
    resizeCanvases([canvas], () => { surface = sizeCanvas(canvas); clock.redraw(); });
  }

  const cellStages = [
    { title: pair('A cell in the division zone', '分生区里的一个细胞'),
      note: pair('The gold marks a cell near the root cap. Watch for a new wall across it.', '金色标出靠近根冠的一个细胞。留意它中间新形成的细胞壁。') },
    { title: pair('Two daughter cells', '两个子细胞'),
      note: pair('A new wall separates the two daughters. The gold outline now follows one of them.', '新的细胞壁把两个子细胞隔开。金色轮廓继续追踪其中一个。') },
    { title: pair('The cell stretches', '细胞逐渐伸长'),
      note: pair('The same daughter cell grows longer. Nearby cells also stretch, lengthening the root.', '同一个子细胞逐渐伸长。周围的细胞也在伸长，根就变长了。') },
    { title: pair('A root hair grows out', '根毛从表皮细胞长出'),
      note: pair('The hair is part of the same surface cell. It adds area in contact with the soil.', '根毛是同一个表皮细胞向外长出的部分。它增大了根与土壤的接触面积。') }
  ];

  function drawZones({ ctx, w, h }, progress) {
    const divisions = [.04, .345, .616, .866, .968];
    const y = h * .45;
    const half = h * .20;
    ctx.clearRect(0, 0, w, h);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(w * divisions[0], y - half);
    ctx.lineTo(w * .82, y - half);
    ctx.bezierCurveTo(w, y - half, w * 1.025, y + half, w * .82, y + half);
    ctx.lineTo(w * divisions[0], y + half);
    ctx.closePath();
    ctx.clip();
    const colors = ['#a1c39b', '#cfb370', '#ce9478', '#a6b9d6'];
    colors.forEach((color, index) => {
      const begin = w * divisions[index];
      const end = w * divisions[index + 1];
      ctx.fillStyle = color;
      ctx.fillRect(begin, y - half, end - begin + 2, 2 * half);
      const cells = [5, 5, 12, 4][index];
      for (let row = 0; row < 5; row++) {
        const cellY = y - half + row * half * .4;
        ctx.strokeStyle = '#273f3682';
        ctx.lineWidth = .8;
        ctx.strokeRect(begin, cellY, end - begin, half * .4);
        for (let column = 0; column < cells; column++) {
          const cellX = begin + (column + (row % 2 ? .5 : 0)) * (end - begin) / cells;
          strokePath(ctx, [[cellX, cellY], [cellX + (row % 2 ? 1.4 : -1), cellY + half * .4]], '#29443a87', .75);
          if (index === 2) {
            ctx.beginPath();
            ctx.arc(cellX + (end - begin) / cells * .5, cellY + half * .21, Math.min(1.6, half * .13), 0, Math.PI * 2);
            ctx.fillStyle = '#754c44a5';
            ctx.fill();
          }
        }
      }
    });
    const core = ctx.createLinearGradient(0, y - half, 0, y + half);
    core.addColorStop(0, '#ffffff16');
    core.addColorStop(.55, '#ffffff03');
    core.addColorStop(1, '#182d285e');
    ctx.fillStyle = core;
    ctx.fillRect(0, y - half, w, 2 * half);
    ctx.restore();

    for (let i = 0; i < 11; i++) {
      const x = (divisions[0] + .022 + i * .025) * w;
      const height = (.145 + .049 * Math.sin(i * 4.2)) * h;
      ctx.beginPath();
      ctx.moveTo(x, y - half);
      ctx.quadraticCurveTo(x - 1, y - half - height * .65, x - 7, y - half - height);
      ctx.moveTo(x + 2, y + half);
      ctx.quadraticCurveTo(x + 1, y + half + height * .68, x - 4, y + half + height);
      ctx.strokeStyle = '#bad5a3ce';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    divisions.slice(0, -1).forEach((begin, index) => {
      const end = divisions[index + 1];
      const bracketY = h * .84;
      strokePath(ctx, [[w * begin, bracketY - 3], [w * begin, bracketY], [w * end - 3, bracketY], [w * end - 3, bracketY - 3]], colors[index], 1);
      ctx.font = '800 14px system-ui, sans-serif';
      ctx.fillStyle = '#eef6e2';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(index + 1, w * (begin + end) / 2, bracketY + 3);
    });

    const drift = progress < .3 ? mix(.76, .7, progress / .3)
      : progress < .75 ? mix(.7, .33, (progress - .3) / .45) : mix(.33, .19, (progress - .75) / .25);
    const trackedX = w * drift;
    const trackedW = w * mix(.025, .058, smooth((progress - .35) / .4));
    const trackedY = y - half;
    ctx.fillStyle = '#698273';
    ctx.fillRect(trackedX - trackedW / 2, trackedY, trackedW, half * .4);
    ctx.strokeStyle = '#2e2916';
    ctx.lineWidth = 4;
    ctx.strokeRect(trackedX - trackedW / 2, trackedY, trackedW, half * .4);
    ctx.strokeStyle = '#ffe58f';
    ctx.lineWidth = 2;
    ctx.strokeRect(trackedX - trackedW / 2, trackedY, trackedW, half * .4);
    if (progress > .76) {
      const hair = h * .19 * smooth((progress - .76) / .24);
      ctx.beginPath();
      ctx.moveTo(trackedX, trackedY);
      ctx.quadraticCurveTo(trackedX + 2, trackedY - hair * .72, trackedX - 7, trackedY - hair);
      ctx.stroke();
    }
  }

  function drawCell({ ctx, w, h }, progress) {
    ctx.clearRect(0, 0, w, h);
    const y = h * .62;
    const cellH = h * .30;
    const radius = cellH * .19;
    const nucleiSplit = smooth((progress - .04) / .11);
    const divided = smooth((progress - .14) / .12);
    const stretch = smooth((progress - .32) / .43);
    const hair = smooth((progress - .72) / .28);
    const oldW = Math.min(w * .31, 112);
    const daughterW = mix(oldW / 2, Math.min(w * .31, 146), stretch);
    const sisterW = mix(oldW / 2, Math.min(w * .24, 112), stretch);
    const cellLeft = (w - daughterW - sisterW) / 2;
    const boundary = cellLeft + daughterW;
    const neighborW = oldW * .58;

    const light = ctx.createRadialGradient(w * .5, y, 3, w * .5, y, w * .52);
    light.addColorStop(0, '#89a97f37');
    light.addColorStop(1, '#89a97f00');
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, w, h);

    function wall(x, top, width, height, fill, stroke, lineWidth = 1.3) {
      ctx.beginPath();
      ctx.roundRect(x, top, width, height, radius);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }

    for (let x = -neighborW * .2; x < w; x += neighborW) {
      wall(x, y + cellH + 2, neighborW - 1, cellH * .7, '#89b69a21', '#9fc5a66a');
    }
    wall(cellLeft - neighborW - 2, y, neighborW, cellH, '#89b69a32', '#9fc5a678');
    wall(boundary + sisterW + 2, y, neighborW, cellH, '#89b69a31', '#9fc5a678');
    const glow = ctx.createLinearGradient(0, y, 0, y + cellH);
    glow.addColorStop(0, '#e8bc65');
    glow.addColorStop(.42, '#b88e48');
    glow.addColorStop(1, '#76543a');
    if (divided < 1) {
      wall(cellLeft, y, daughterW + sisterW, cellH, glow, '#ffe3a2', 2);
      const wallHalf = divided * cellH / 2;
      strokePath(ctx, [[boundary, y + cellH / 2 - wallHalf], [boundary, y + cellH / 2 + wallHalf]], '#fff2c4', 2);
    } else {
      wall(cellLeft, y, daughterW - 1, cellH, glow, '#ffe3a2', 2);
      wall(boundary + 1, y, sisterW - 1, cellH, '#88b39a73', '#c4d3ae', 1.4);
    }

    function nucleus(x, alpha) {
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.ellipse(x, y + cellH * .52, Math.min(cellH * .19, 8), cellH * .18, -.15, 0, Math.PI * 2);
      ctx.fillStyle = '#613f37';
      ctx.fill();
      ctx.strokeStyle = '#ffc993';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    nucleus(mix(boundary, cellLeft + daughterW * .5, nucleiSplit), 1);
    if (nucleiSplit > 0) nucleus(boundary + sisterW * .5 * nucleiSplit, nucleiSplit);

    if (hair > 0) {
      const base = cellLeft + daughterW * .54;
      const top = y - h * .48 * hair;
      const tip = base + 21 * hair;
      const spread = mix(3, 8, hair);
      ctx.beginPath();
      ctx.moveTo(base - spread, y + 4);
      ctx.bezierCurveTo(base - 5, mix(y, top, .5), tip - 9, top, tip - 2, top);
      ctx.bezierCurveTo(tip + 7, top - 3, tip + 5, top + 5, tip, top + 9);
      ctx.bezierCurveTo(base + 11, mix(y, top, .55), base + 7, y - 3, base + spread, y + 4);
      ctx.fillStyle = '#e8bd67';
      ctx.fill();
      ctx.strokeStyle = '#ffe3a2';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
  }

  function cellExhibit() {
    const diagram = $('#zone-scene');
    const closeup = $('#cell-scene');
    const slider = $('#cell-time');
    const output = $('#cell-percent');
    const frames = $$('.cell-frames button');
    let zoneSurface;
    let cellSurface;

    function render(progress) {
      if (zoneSurface?.w) drawZones(zoneSurface, progress);
      if (cellSurface?.w) drawCell(cellSurface, progress);
      const stage = progress < .26 ? 0 : progress < .405 ? 1 : progress < .75 ? 2 : 3;
      setText($('#cell-stage'), cellStages[stage].title);
      setText($('#cell-description'), cellStages[stage].note);
      const percent = Math.round(progress * 100);
      slider.value = percent;
      output.value = `${percent}%`;
      slider.setAttribute('aria-valuetext', output.value);
      frames.forEach((button, index) => button.setAttribute('aria-pressed', String(index === stage - 1)));
    }

    const clock = timeline({ button: $('#cell-play'), action: $('#cell-action'), duration: 8700, render, autoplay: true, watch: diagram });
    slider.addEventListener('input', () => clock.seek(Number(slider.value) / 100));
    frames.forEach(button => button.addEventListener('click', () => clock.seek(Number(button.dataset.cell) / 100)));
    resizeCanvases([diagram, closeup], () => {
      zoneSurface = sizeCanvas(diagram);
      cellSurface = sizeCanvas(closeup);
      clock.redraw();
    });
  }

  const quiz = [
    { q: pair('Which structure is at the leading end of a growing root?', '根尖向前生长时，哪个结构位于最前端？'),
      options: [pair('Root cap', '根冠'), pair('Root hair', '根毛'), pair('Maturation zone', '成熟区'), pair('Elongation zone', '伸长区')], answer: 0,
      explain: pair('The cap is at the tip. It shields the delicate dividing cells behind it.', '根冠位于最前端，保护后方正在分裂的娇嫩细胞。') },
    { q: pair('Which list starts at the tip and moves back toward older tissue?', '从根尖最前端往后，依次是哪四个区域？'),
      options: [pair('Division, cap, elongation, maturation', '分生区、根冠、伸长区、成熟区'), pair('Cap, maturation, division, elongation', '根冠、成熟区、分生区、伸长区'), pair('Cap, division, elongation, maturation', '根冠、分生区、伸长区、成熟区'), pair('Maturation, elongation, division, cap', '成熟区、伸长区、分生区、根冠')], answer: 2,
      explain: pair('The cap leads. The division zone comes next, followed by elongation and then maturation.', '根冠在最前端，随后是分生区，再往后是伸长区和成熟区。') },
    { q: pair('A new wall separates one root cell into two. Which change just happened?', '一道新的细胞壁把一个根细胞分成两个。刚才发生了什么变化？'),
      options: [pair('A cell made a root hair.', '一个细胞长出了根毛。'), pair('Cell division increased the number of cells.', '细胞分裂使细胞数目增加。'), pair('Elongation made one cell longer.', '细胞伸长使一个细胞变长。'), pair('The root cap moved to the maturation zone.', '根冠移到了成熟区。')], answer: 1,
      explain: pair('Division produces two daughter cells. In elongation, a cell grows longer.', '细胞分裂产生两个子细胞。细胞伸长是一个细胞变长。') },
    { q: pair('Where do cells lengthen rapidly and push the root tip forward?', '哪个区域的细胞迅速伸长，推动根尖向前生长？'),
      options: [pair('Maturation zone', '成熟区'), pair('Division zone', '分生区'), pair('Root cap', '根冠'), pair('Elongation zone', '伸长区')], answer: 3,
      explain: pair('Cells stretch quickly in the elongation zone. Together, they make the root longer.', '伸长区的许多细胞一起迅速伸长，使根变长。') },
    { q: pair('Where do the first root hairs usually appear?', '最先长出的根毛通常出现在哪个区域？'),
      options: [pair('At the front of the root cap', '根冠的最前端'), pair('In the maturation zone', '成熟区'), pair('In the division zone', '分生区'), pair('In the middle of the elongation zone', '伸长区中部')], answer: 1,
      explain: pair('In the maturation zone, some surface cells specialize by growing a hair.', '在成熟区，部分表皮细胞分化并长出根毛。') },
    { q: pair('How do root hairs help a root take up water and minerals?', '根毛怎样帮助根吸收水和无机盐？'),
      options: [pair('They increase the surface in contact with soil.', '它们增大根与土壤接触的表面积。'), pair('They make water inside the root.', '它们在根的内部制造水。'), pair('They form the cap that shields the tip.', '它们形成保护根尖的根冠。'), pair('They carry water through the stem.', '它们在茎内运输水。')], answer: 0,
      explain: pair('A root hair is an extension of one surface cell. Many hairs create more contact with soil.', '一根根毛是一个表皮细胞向外长出的部分。许多根毛增大了根与土壤的接触面积。') },
    { q: pair('Three gaps start at 1 mm. After four hours they are 1.0, 2.3, and 1.4 mm. Which stretch lengthened most?', '三段色带间距起初都是 1 毫米。4 小时后分别是 1.0、2.3 和 1.4 毫米。哪一段伸长最多？'),
      options: [pair('The first gap', '第一段'), pair('The third gap', '第三段'), pair('The second gap', '第二段'), pair('All three grew equally.', '三段伸长一样多。')], answer: 2,
      explain: pair('The second gap gained 1.3 mm. The first gained 0 mm and the third gained 0.4 mm.', '第二段增加了 1.3 毫米，第一段没有增加，第三段增加了 0.4 毫米。') },
    { q: pair('Which sequence goes from a cell to an organ system?', '哪一项按细胞、组织、器官、器官系统的顺序排列？'),
      options: [pair('Root, root system, epidermis, epidermal cell', '根、根系、表皮、表皮细胞'), pair('Epidermis, epidermal cell, root system, root', '表皮、表皮细胞、根系、根'), pair('Epidermal cell, root, epidermis, root system', '表皮细胞、根、表皮、根系'), pair('Epidermal cell, epidermis, root, root system', '表皮细胞、表皮、根、根系')], answer: 3,
      explain: pair('Epidermal cells form the epidermis. It is one tissue in a root. Many roots form the root system.', '表皮细胞组成表皮。表皮是根的一种组织。许多根组成根系。') }
  ];

  function fieldMedia() {
    const stage = $('#film-stage');
    const launch = $('#root-film');
    const close = $('#film-close');
    const filmTitle = pair('Caltech: microscope time-lapse of root growth', '加州理工学院：根尖生长显微延时视频');
    const zoom = $('#onion-zoom');
    const image = $('#onion-image');
    const scaleOutput = $('#onion-scale');
    let frame;

    function renderZoom() {
      const scale = Number(zoom.value);
      image.style.transform = `scale(${scale})`;
      scaleOutput.value = `${scale.toFixed(1)}×`;
      zoom.setAttribute('aria-valuetext', Lab.L(zoomText(scale)));
    }

    zoom.addEventListener('input', renderZoom);
    launch.addEventListener('click', () => {
      frame = document.createElement('iframe');
      frame.title = Lab.L(filmTitle);
      const locale = Lab.lang === 'zh' ? 'zh-CN' : 'en';
      frame.src = `https://www.youtube-nocookie.com/embed/bcMEIJInOjs?autoplay=1&playsinline=1&hl=${locale}&cc_lang_pref=${Lab.lang}`;
      frame.allow = 'autoplay; encrypted-media; picture-in-picture';
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.allowFullscreen = true;
      launch.hidden = true;
      close.hidden = false;
      stage.append(frame);
      frame.focus();
    });
    close.addEventListener('click', () => {
      frame.remove();
      frame = null;
      close.hidden = true;
      launch.hidden = false;
      launch.focus();
    });
    Lab.onLang(() => {
      renderZoom();
      if (frame) frame.title = Lab.L(filmTitle);
      $$('[data-alt-zh]').forEach(element => {
        element.dataset.altEn ??= element.alt;
        element.alt = Lab.lang === 'zh' ? element.dataset.altZh : element.dataset.altEn;
      });
      $$('[data-label-zh]').forEach(element => {
        element.dataset.labelEn ??= element.getAttribute('aria-label');
        element.setAttribute('aria-label', Lab.lang === 'zh' ? element.dataset.labelZh : element.dataset.labelEn);
      });
    });
    return filmTitle;
  }

  function setupQuiz() {
    const host = $('#root-quiz');
    Lab.quiz(host, quiz, { count: quiz.length });
    const question = $('.qtext');
    const next = $('.qnext');
    question.tabIndex = -1;
    $('.feedback').id = 'root-quiz-feedback';
    $('.explain').id = 'root-quiz-explanation';
    next.setAttribute('aria-describedby', 'root-quiz-feedback root-quiz-explanation');
    host.addEventListener('click', event => {
      if (event.target.closest('.opt')) next.focus();
      if (event.target.closest('.qnext')) question.focus();
    });
  }

  Lab.ready(() => {
    // The catalog keeps upcoming lessons out of its published navigation list.
    const crumb = $('.lab-nav .crumb');
    const entry = Lab.subject?.all?.find(topic => topic.id === document.body.dataset.topic);
    if (crumb && entry && !Lab.topic) {
      const current = document.createElement('span');
      current.className = 't';
      current.setAttribute('aria-current', 'page');
      const name = document.createElement('span');
      setText(name, entry);
      current.append('/ ', name);
      crumb.append(current);
    }
    soilExhibit();
    bandExhibit();
    cellExhibit();
    const filmTitle = fieldMedia();
    setText($('#band-example'), workedExample);
    setupQuiz();
    const navVoice = pair('Read-aloud voice', '朗读声音');
    const pageTitle = entry || pair('Watch a Root Grow From the Tip', '根怎样向前长');
    const description = pair('Watch a root grow through soil, measure growth with dye bands, and follow a cell from division to root hair.',
      '观察根尖生长，测量色带间距，追踪根毛的形成。');
    Lab.onLang(() => {
      document.title = `${Lab.L(pageTitle)} · ${Lab.L(Lab.UI.home)}`;
      $('meta[name="description"]').content = Lab.L(description);
      $('.lab-nav .home').setAttribute('aria-label', Lab.L(Lab.UI.home));
      if (Lab.subject) $('.lab-nav .crumb a').setAttribute('aria-label', Lab.L(Lab.subject));
      $$('.lab-lang button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang)));
      for (const [selector, label] of [['.lab-voice', navVoice], ['.lab-theme', Lab.UI.theme]]) {
        const control = $(selector);
        control.title = Lab.L(label);
        control.setAttribute('aria-label', control.title);
      }
    });

    const rows = texts => texts.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
    const exhibitText = [workedExample, filmTitle, navVoice, Lab.UI.theme, ...Object.values(playText),
      ...cellStages.flatMap(stage => [stage.title, stage.note])];
    const progressText = Array.from({ length: 101 }, (_, value) => pair(`${value}%`, `${value}%`));
    const timeText = Array.from({ length: 61 }, (_, value) => hourText(value / 10));
    const zoomReadouts = Array.from({ length: 21 }, (_, value) => {
      const scale = `${(1 + value / 10).toFixed(1)}×`;
      return pair(scale, scale);
    });
    const bandStarts = Array.from({ length: 22 }, (_, value) => startText((value + 1) / 4));
    const stageLabels = [...'ABCD1234'].map(label => pair(label, label));
    Lab.readAll(() => {
      const staticText = $$('main [data-zh], .root-hero [data-zh], .lab-nav [data-zh]')
        .map(element => pair(element.dataset.en ?? element.textContent, element.dataset.zh));
      const currentMeasurements = $$('.root-table td').map(element => [element.textContent, Lab.lang]);
      return [...rows([...staticText, ...exhibitText, ...progressText, ...timeText, ...zoomReadouts, ...bandStarts, ...stageLabels]), ...currentMeasurements];
    });
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      const { q, done, right, wrong, nextQ, again } = Lab.UI;
      const counters = quiz.map((_, index) => pair(...[q.en, q.zh].map(text =>
        text.replace('{n}', index + 1).replace('{t}', quiz.length))));
      const scores = Array.from({ length: quiz.length + 1 }, (_, score) => pair(...[done.en, done.zh].map(text =>
        text.replace('{s}', score).replace('{t}', quiz.length))));
      const bank = quiz.flatMap(question => {
        const answer = question.options[question.answer];
        return [question.q, ...question.options, question.explain, pair(wrong.en + answer.en, wrong.zh + answer.zh)];
      });
      Lab.registerPool(rows([...bank, ...counters, ...scores, right, nextQ, again]));
    }
  });
})();
