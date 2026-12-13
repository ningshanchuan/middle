(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const superscript = n => String(n).split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)] || '⁻').join('');
  const power = n => `10${superscript(n)}`;
  const unitPower = (unit, dimension) => unit + (dimension === 1 ? '' : superscript(dimension));
  const number = n => new Intl.NumberFormat(Lab.lang === 'zh' ? 'zh-CN' : 'en-US').format(n);
  const UNIT = [null, 'dm', 'cm', 'mm'];
  const NAMES = {
    m: pair('meters', '米'), dm: pair('decimeters', '分米'), cm: pair('centimeters', '厘米'),
    mm: pair('millimeters', '毫米'), 'µm': pair('micrometers', '微米')
  };
  const TEXT = {
    zoom: pair('Zoom into the grid', '放大网格'), rulerZoom: pair('Zoom into the marks', '放大刻度'),
    spread: pair('Spread the layers', '拉开各层'),
    replay: pair('Replay zoom', '重播放大'), unfold: pair('Replay unfolding', '重播展开'),
    pause: pair('Pause', '暂停'), resume: pair('Resume', '继续播放'),
    whole: pair('Show whole view', '看整体'), closeUp: pair('Show close-up', '看放大图'),
    showLayers: pair('Show layers', '看分层'),
    rulerMap: pair('Whole ruler', '整把米尺'), squareMap: pair('Whole square', '整个正方形'),
    cubeMap: pair('Closed cube', '合拢的立方体'),
    lengthLabel: pair('Length of the highlighted interval', '高亮区间的长度'),
    areaLabel: pair('Area of the highlighted tile', '高亮方格的面积'),
    volumeLabel: pair('Volume of one layer', '每组的体积'),
    lengthAxis: pair('X counts intervals along the whole ruler.', 'X 方向数的是整把米尺上有多少个小刻度。'),
    width: pair('X counts small units across one row of the whole shape.', 'X 方向数的是原图每行有多少个小单位。'),
    height: pair('Y counts small units from bottom to top.', 'Y 方向从下往上数小单位。'),
    depth: pair('Z counts small units from front to back.', 'Z 方向从前往后数小单位。'),
    lengthCaption: pair('Follow the outlined interval as finer ruler marks appear. The dot shows its location on the whole ruler.', '跟着描边的区间逐级放大。小图上的圆点标出它在整把米尺上的位置。'),
    areaCaption: pair('Follow the outlined tile as finer grid lines appear. The dot shows its location on the whole square.', '放大时会出现更细的网格。小图上的圆点标出描边方格在大正方形中的位置。'),
    volumeCaption: pair('Ten layers make the cube. The lower inset shows one decimeter face. Finer units divide that face into smaller squares.', '十组叠成整个立方体。右下小图放大了一个边长一分米的面。单位越小，这个面分成的小方格就越多。'),
    lengthHint: pair('Pick a smaller unit to reveal finer ruler marks as you zoom.', '选一个更小的单位，再放大看看更细的刻度。'),
    areaHint: pair('Try centimeters, then millimeters. Check how many small units fit across and up the square.', '先试厘米，再试毫米。看看横向和竖向各能排多少个小单位。'),
    volumeHint: pair('Spread the layers and try Z. The inset at the upper right shows the Z direction on the closed cube.', '拉开各组，再选 Z。右上角的小图会在合拢的立方体上标出这个方向。'),
    areaSample: pair('This rectangle models part of a microscope image.', '这个长方形代表显微图像中的一个区域。'),
    volumeSample: pair('This box models a tiny well made in a chip.', '这个长方体代表芯片上能盛液体的微槽。'),
    playFilm: pair('Play video', '播放视频'), closeFilm: pair('Close video', '关闭视频'),
    film: pair('Measuring area with tiled square units, by Khan Academy', '用小方格量面积，可汗学院'),
    voice: pair('Read-aloud voice', '朗读声音'),
    speechUnavailable: pair('Audio is unavailable in this browser. The values are displayed above.', '当前浏览器无法朗读。数值显示在上方。')
  };
  const CUBE_COUNT = 10;
  const VIEWS = {
    1: { label: TEXT.lengthLabel, caption: TEXT.lengthCaption, hint: TEXT.lengthHint, map: TEXT.rulerMap, control: TEXT.rulerZoom },
    2: { label: TEXT.areaLabel, caption: TEXT.areaCaption, hint: TEXT.areaHint, map: TEXT.squareMap, control: TEXT.zoom },
    3: { label: TEXT.volumeLabel, caption: TEXT.volumeCaption, hint: TEXT.volumeHint, map: TEXT.cubeMap, control: TEXT.spread }
  };
  const AXIS = [TEXT.width, TEXT.height, TEXT.depth];
  const SAMPLES = {
    area: { dimension: 2, start: 125, min: 80, max: 180, step: 5, sides: [96], note: TEXT.areaSample },
    volume: { dimension: 3, start: 24, min: 12, max: 36, step: 1, sides: [25, 20], note: TEXT.volumeSample }
  };
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const exhibit = { dimension: 2, prefix: 3, axis: 0, view: 0, elapsed: 0, playing: !motion.matches, paused: false };
  const bench = { sample: 'area', target: 'mm', notation: 'scientific', widths: { area: SAMPLES.area.start, volume: SAMPLES.volume.start } };
  let canvas, ctx, frame = 0, lastTime = null, visible = false;
  const widthRange = () => $('#sample-width');
  const drawText = (selector, value) => { $(selector).textContent = value; };
  const write = (element, text) => {
    element.textContent = text;
    element.dataset.readPara = JSON.stringify([text]);
  };
  const put = (selector, text) => write($(selector), L(text));
  const ease = t => t * t * (3 - 2 * t);
  const clamp = (x, min, max) => Math.max(min, Math.min(max, x));

  function line(x, y, x1, y1, color, weight = 1) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x1, y1);
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.stroke();
  }

  function axisLine([x, y], [x1, y1], tick = 5) {
    const length = Math.hypot(x1 - x, y1 - y);
    if (length < 5) return;
    const dx = (y1 - y) * tick / length;
    const dy = (x - x1) * tick / length;
    line(x, y, x1, y1, '#ffe09a', 3);
    line(x - dx, y - dy, x + dx, y + dy, '#ffe09a', 2);
    line(x1 - dx, y1 - dy, x1 + dx, y1 + dy, '#ffe09a', 2);
  }

  function flatMap(w, fraction, lengthOnly) {
    const x = w - 70, top = lengthOnly ? 25 : 13;
    const small = 54, height = lengthOnly ? 22 : small;
    ctx.fillStyle = '#0c2933';
    ctx.fillRect(x - 9, top - 7, small + 16, height + 15);
    ctx.fillStyle = '#163a49';
    ctx.fillRect(x, top, small, height);
    ctx.strokeStyle = '#81bdbe';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, top, small, height);
    for (let i = 1; i < 10; i++) {
      const d = small * i / 10;
      line(x + d, top, x + d, lengthOnly ? top + 4 : top + small, '#39646c', .65);
      if (!lengthOnly) line(x, top + d, x + small, top + d, '#39646c', .65);
    }
    ctx.fillStyle = '#ffe09a';
    ctx.beginPath();
    ctx.arc(x + fraction * small, top + (lengthOnly ? height / 2 : fraction * small), 3, 0, Math.PI * 2);
    ctx.fill();
    if (exhibit.axis === 0) axisLine([x, top + height + 5], [x + small, top + height + 5], 3);
    else axisLine([x - 5, top + height], [x - 5, top], 3);
  }

  function drawFlat(w, h) {
    const lengthOnly = exhibit.dimension === 1;
    const zoom = exhibit.view * exhibit.prefix;
    const sceneWidth = w - 116;
    const side = Math.min(sceneWidth - 26, h - 46, 390);
    const world = side * 10 ** zoom / (1 + .55 * ease(exhibit.view));
    const count = 10 ** exhibit.prefix;
    const tileIndex = Math.floor(count * .444);
    const focus = (tileIndex + .5) / count;
    const center = .5 + (focus - .5) * ease(Math.min(1, zoom));
    const x = sceneWidth / 2 - world * center;
    const y = h / 2 - world * center;
    const rulerTop = h / 2 - 30;
    const b = { left: 10, right: sceneWidth - 2, top: 10, bottom: h - 10 };
    const left = Math.max(b.left, x), right = Math.min(b.right, x + world);
    const top = lengthOnly ? rulerTop : Math.max(b.top, y);
    const bottom = lengthOnly ? rulerTop + 60 : Math.min(b.bottom, y + world);
    const cell = world / count;
    const tileX = x + cell * tileIndex, tileY = lengthOnly ? top : y + cell * tileIndex;

    ctx.save();
    ctx.beginPath();
    ctx.rect(b.left, b.top, b.right - b.left, b.bottom - b.top);
    ctx.clip();
    const fill = ctx.createLinearGradient(left, top, right, bottom);
    fill.addColorStop(0, '#163a49');
    fill.addColorStop(1, '#254f54');
    ctx.fillStyle = fill;
    ctx.fillRect(left, top, right - left, bottom - top);
    for (let level = 1; level <= exhibit.prefix; level++) {
      const step = world / 10 ** level;
      if (step < 4) continue;
      const opacity = Math.min(.76, .13 + (step - 4) / 62);
      const stroke = `rgba(154, 238, 219, ${opacity})`;
      const tick = lengthOnly ? 31 - level * 6 : bottom - top;
      for (let i = Math.ceil((left - x) / step); i <= Math.floor((right - x) / step); i++) {
        if (level === 1 || i % 10 !== 0) line(x + i * step, top, x + i * step, top + tick, stroke);
      }
      if (lengthOnly) continue;
      for (let i = Math.ceil((top - y) / step); i <= Math.floor((bottom - y) / step); i++) {
        if (level === 1 || i % 10 !== 0) line(left, y + i * step, right, y + i * step, stroke);
      }
    }
    ctx.strokeStyle = '#a1f4dc';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(x, lengthOnly ? rulerTop : y, world, lengthOnly ? 60 : world);
    ctx.fillStyle = 'rgba(255, 206, 113, .24)';
    const tileH = lengthOnly ? 60 : cell;
    if (!lengthOnly && exhibit.prefix > 1) {
      // Outline the larger cells that contain the target. They stay fixed on the same part of the grid.
      for (let level = 1; level < exhibit.prefix; level++) {
        const parent = world / 10 ** level;
        const index = Math.floor(focus * 10 ** level);
        if (parent < 12 || parent > w * 1.6) continue;
        ctx.strokeStyle = 'rgba(255, 224, 154, .52)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + index * parent, y + index * parent, parent, parent);
      }
    }
    ctx.fillRect(tileX, tileY, cell, tileH);
    ctx.strokeStyle = '#ffe09a';
    ctx.lineWidth = 2;
    ctx.strokeRect(tileX, tileY, cell, tileH);
    if (cell < 14) {
      ctx.strokeStyle = 'rgba(255, 224, 154, .8)';
      ctx.beginPath();
      ctx.arc(tileX + cell / 2, tileY + tileH / 2, 12, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Brackets track the full meter. Once that edge no longer fits, the inset still shows it.
    if (exhibit.axis === 0 && x >= b.left && x + world <= b.right && bottom + 8 <= b.bottom) {
      axisLine([x, bottom + 8], [x + world, bottom + 8]);
    } else if (exhibit.axis === 1 && x - 8 >= b.left && y >= b.top && y + world <= b.bottom) {
      axisLine([x - 8, y + world], [x - 8, y]);
    }
    ctx.restore();
    flatMap(w, focus, lengthOnly);
  }

  function face(points, fill) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    points.slice(1).forEach(point => ctx.lineTo(...point));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = '#88c9c9';
    ctx.lineWidth = .8;
    ctx.stroke();
  }

  function cubeInset(w) {
    ctx.fillStyle = '#0c2933';
    ctx.fillRect(w - 82, 6, 73, 74);
    const p = (x, y, z) => [w - 72 + 38 * x + 17 * z, 65 - 38 * y - 10 * z];
    face([p(0, 0, 0), p(1, 0, 0), p(1, 1, 0), p(0, 1, 0)], '#234e62');
    face([p(1, 0, 0), p(1, 0, 1), p(1, 1, 1), p(1, 1, 0)], '#1b6268');
    face([p(0, 1, 0), p(1, 1, 0), p(1, 1, 1), p(0, 1, 1)], '#428b82');
    const axes = [
      [p(0, -.14, 0), p(1, -.14, 0)],
      [p(-.14, 0, 0), p(-.14, 1, 0)],
      [p(1, 1.15, 0), p(1, 1.15, 1)]
    ];
    axisLine(...axes[exhibit.axis], 3);
  }

  function faceInset(w) {
    const x = w - 74, y = 117, side = 58;
    ctx.fillStyle = ['#534628', '#354f4b', '#275e60'][exhibit.prefix - 1];
    ctx.fillRect(x, y, side, side);
    const cells = 10 ** (exhibit.prefix - 1);
    for (let i = 1; i < cells; i++) {
      const offset = side * i / cells;
      const stroke = cells === 100 && i % 10 !== 0 ? 'rgba(174, 248, 234, .17)' : 'rgba(174, 248, 234, .69)';
      line(x + offset, y, x + offset, y + side, stroke, cells === 100 && i % 10 !== 0 ? .4 : .75);
      line(x, y + offset, x + side, y + offset, stroke, cells === 100 && i % 10 !== 0 ? .4 : .75);
    }
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#ffe09a';
    ctx.strokeRect(x, y, side, side);
  }

  function drawCube(w, h) {
    const sceneWidth = w - 116;
    const side = Math.min(sceneWidth * .56, h * .51);
    const gap = exhibit.view * .056;
    const thickness = 1 / CUBE_COUNT;
    const depthX = .52, depthY = .28;
    const originX = (sceneWidth - side * (1 + depthX)) / 2;
    const originY = (h + side * (1 + depthY + gap * (CUBE_COUNT - 1))) / 2;
    const p = (x, y, z) => [originX + side * (x + depthX * z), originY - side * (y + depthY * z)];
    function segment(a, b, color) { line(...a, ...b, color, .65); }
    const grid = 'rgba(154, 238, 219, .58)';
    for (let band = 0; band < CUBE_COUNT; band++) {
      const low = band * (thickness + gap), high = low + thickness;
      face([p(0, low, 0), p(1, low, 0), p(1, high, 0), p(0, high, 0)], '#234e62');
      face([p(1, low, 0), p(1, low, 1), p(1, high, 1), p(1, high, 0)], '#1b6268');
      face([p(0, high, 0), p(1, high, 0), p(1, high, 1), p(0, high, 1)],
        band === CUBE_COUNT - 1 ? '#947a48' : band % 2 ? '#428b82' : '#337c78');
      if (exhibit.axis === 1) line(...p(-.06, low, 0), ...p(-.06, high, 0), '#ffe09a', 3);
      for (let i = 1; i < CUBE_COUNT; i++) {
        const n = i / CUBE_COUNT;
        segment(p(n, low, 0), p(n, high, 0), grid);
        segment(p(1, low, n), p(1, high, n), grid);
        segment(p(n, high, 0), p(n, high, 1), grid);
        segment(p(0, high, n), p(1, high, n), grid);
      }
    }
    const top = 1 + gap * (CUBE_COUNT - 1);
    face([p(.6, top, .4), p(.7, top, .4), p(.7, top, .5), p(.6, top, .5)], '#ffe09a');
    if (exhibit.axis === 0) axisLine(p(0, -.07, 0), p(1, -.07, 0));
    if (exhibit.axis === 2) axisLine(p(1.08, top, 0), p(1.08, top, 1));
    cubeInset(w);
    faceInset(w);
  }

  function paint() {
    if (!ctx) return;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (w < 170 || h < 70) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const pxW = Math.round(w * dpr), pxH = Math.round(h * dpr);
    if (canvas.width !== pxW || canvas.height !== pxH) { canvas.width = pxW; canvas.height = pxH; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(169, 231, 233, .17)';
    for (let y = 13; y < h; y += 18) {
      for (let x = 13; x < w; x += 18) ctx.fillRect(x, y, 1, 1);
    }
    if (exhibit.dimension === 3) drawCube(w, h);
    else drawFlat(w, h);
  }

  function showMotionButton() {
    if (motion.matches) {
      put('#replay', exhibit.view > .5 ? TEXT.whole : exhibit.dimension === 3 ? TEXT.showLayers : TEXT.closeUp);
      return;
    }
    const label = exhibit.dimension === 3 ? TEXT.unfold : TEXT.replay;
    put('#replay', exhibit.playing ? TEXT.pause : exhibit.paused ? TEXT.resume : label);
  }

  function showView() {
    const value = String(Math.round(exhibit.view * 100));
    const pct = `${value}%`;
    const slider = $('#view-range');
    if (slider.value !== value) slider.value = value;
    if ($('#view-label').textContent !== pct) drawText('#view-label', pct);
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(tick);
  }

  function tick(now) {
    frame = 0;
    if (exhibit.playing && visible) {
      const duration = exhibit.dimension === 3 ? 1170 : 780 + exhibit.prefix * 1040;
      if (lastTime !== null) exhibit.elapsed += Math.min(now - lastTime, 60);
      lastTime = now;
      const t = Math.min(1, exhibit.elapsed / duration);
      exhibit.view = ease(t);
      showView();
      if (t === 1) { exhibit.playing = false; showMotionButton(); }
    } else lastTime = null;
    paint();
    if (exhibit.playing && visible) schedule();
  }

  function launch() {
    lastTime = null;
    exhibit.elapsed = 0;
    exhibit.paused = false;
    exhibit.playing = !motion.matches;
    exhibit.view = motion.matches ? 1 : 0;
    showView();
    showMotionButton();
    schedule();
  }

  function renderExhibit() {
    const { dimension, prefix, axis } = exhibit;
    const unit = UNIT[prefix], small = unitPower(unit, dimension), large = unitPower('m', dimension);
    const view = VIEWS[dimension];
    $$('[data-dimension]').forEach(btn => btn.setAttribute('aria-pressed', Number(btn.dataset.dimension) === dimension));
    $$('[data-axis]').forEach((btn, i) => {
      btn.hidden = i >= dimension;
      btn.setAttribute('aria-pressed', i === axis);
      $('output', btn).textContent = power(prefix);
    });
    $$('[data-axis-join]').forEach(join => { join.hidden = Number(join.dataset.axisJoin) >= dimension; });
    drawText('#edge-read', `1 m = ${number(10 ** prefix)} ${unit}`);
    drawText('#unit-label', `${unit} · ${power(-prefix)} m`);
    $('#unit-range').setAttribute('aria-valuetext', L(NAMES[unit]));
    put('#view-title', view.control);
    put('#exhibit-hint', view.hint);
    put('#axis-note', dimension === 1 ? TEXT.lengthAxis : AXIS[axis]);
    put('#inset-label', view.map);
    $('#face-label').hidden = dimension !== 3;
    put('#stage-label', view.label);
    put('#stageCaption', view.caption);
    const bandSize = dimension === 3 ? 10 ** (prefix * 3) / CUBE_COUNT : 1;
    drawText('#stage-value', `${number(bandSize)} ${small}`);
    const totalExp = prefix * dimension;
    drawText('#scale-total', `1 ${large} = ${power(totalExp)} ${small} = ${number(10 ** totalExp)} ${small}`);
    showMotionButton();
    showView();
    schedule();
  }

  function spokenUnit(unit, dimension) {
    const prefix = Lab.lang === 'zh' ? ['', '', '平方', '立方'] : ['', '', 'square ', 'cubic '];
    return prefix[dimension] + L(NAMES[unit]);
  }

  function speakValues(text, button) {
    const status = $('.value-status', button.parentElement);
    status.hidden = true;
    const showUnavailable = () => {
      put(`#${status.id}`, TEXT.speechUnavailable);
      status.hidden = false;
    };
    if (!window.speechSynthesis) {
      showUnavailable();
      return;
    }
    Lab.speak(text, { onend: ok => {
      if (ok === false && !Lab.speaking()) showUnavailable();
    } });
  }

  function speakExhibit() {
    const { dimension, prefix } = exhibit, unit = UNIT[prefix];
    const edge = number(10 ** prefix), total = number(10 ** (prefix * dimension));
    const small = spokenUnit(unit, dimension), large = spokenUnit('m', dimension);
    const spoken = Lab.lang === 'zh'
      ? `每条边长一米，也就是 ${edge} ${L(NAMES[unit])}。一${large}等于 ${total} ${small}。`
      : `Each edge is 1 meter, or ${edge} ${L(NAMES[unit])}. The same measurement is ${total} ${small}.`;
    const amount = dimension === 3 ? number(10 ** (prefix * 3 - 1)) : '1';
    const reading = Lab.lang === 'zh'
      ? `${dimension === 3 ? '每组' : '描边部分'}的度量是 ${amount} ${small}。`
      : ` ${dimension === 3 ? 'Each layer' : 'The outlined part'} measures ${amount} ${amount === '1' ? small.slice(0, -1) : small}.`;
    speakValues(spoken + reading, $('[data-read-value="exhibit"]'));
  }

  function calculateBench() {
    const sample = SAMPLES[bench.sample];
    const sides = [bench.widths[bench.sample], ...sample.sides];
    const count = sides.reduce((total, side) => total * side, 1);
    const edgeExp = bench.target === 'mm' ? -3 : -6;
    const conversionExp = edgeExp * sample.dimension;
    // Start with the exact integer measurement, so coefficient digits need no floating-point rounding.
    const digits = String(count);
    const countExp = digits.length - 1;
    const coefficient = String(Number(`${digits[0]}.${digits.slice(1)}`));
    return { sample, sides, count, edgeExp, conversionExp, countExp, coefficient, exponent: countExp + conversionExp };
  }

  function renderBench() {
    const { sample, sides, count, edgeExp, conversionExp, countExp, coefficient, exponent } = calculateBench();
    const { dimension, note, min, max, step } = sample;
    const original = unitPower('µm', dimension), target = unitPower(bench.target, dimension);
    const scientific = `${coefficient} × ${power(exponent)}`;
    const eNotation = `${coefficient}E${exponent}`;
    const range = widthRange();
    range.min = min; range.max = max; range.step = step; range.value = sides[0];
    range.setAttribute('aria-valuetext', `${sides[0]} ${L(NAMES['µm'])}`);
    $$('[data-sample],[data-target],[data-notation]').forEach(btn => {
      const key = Object.keys(btn.dataset)[0];
      btn.setAttribute('aria-pressed', btn.dataset[key] === bench[key]);
    });
    put('#sample-note', note);
    const model = $('#sample-model');
    model.classList.toggle('sample-volume', dimension === 3);
    model.style.setProperty('--sample-width', `${43 + 47 * sides[0] / max}%`);
    ['width', 'length', 'depth'].forEach((name, i) => {
      drawText(`#model-${name}`, sides[i] == null ? '' : `${sides[i]} µm`);
    });
    $('#model-depth-row').hidden = dimension === 2;
    drawText('#sample-width-label', `${sides[0]} µm`);
    drawText('#bench-result', `${bench.notation === 'e' ? eNotation : scientific} ${target}`);
    drawText('#bench-measure', `${sides.map(side => `${side} µm`).join(' × ')} = ${number(count)} ${original}`);
    drawText('#bench-factor', `1 µm = ${power(edgeExp)} ${bench.target} · 1 ${original} = ${power(conversionExp)} ${target}`);
    drawText('#bench-normalize', `${number(count)} × ${power(conversionExp)} = ${coefficient} × ${power(countExp)} × ${power(conversionExp)} = ${scientific}`);
  }

  function speakBench() {
    const { sample, sides, count, conversionExp, coefficient, exponent } = calculateBench();
    const original = spokenUnit('µm', sample.dimension), target = spokenUnit(bench.target, sample.dimension);
    const zh = Lab.lang === 'zh';
    const exp = n => zh ? (n < 0 ? `负 ${-n}` : n) : (n < 0 ? `negative ${-n}` : n);
    const display = bench.notation === 'e' ? (zh ? `读数为 ${coefficient} E ${exp(exponent)} ${target}。` : `The display reads ${coefficient} E ${exp(exponent)} ${target}. `) : '';
    const spoken = zh
      ? `把各边相乘，得到 ${count} ${original}。换成${target}，要乘十的${exp(conversionExp)}次方。结果是 ${coefficient} 乘十的${exp(exponent)}次方${target}。`
      : `Multiply the dimensions to get ${count} ${original}. To convert to ${target}, multiply by ten to the power of ${exp(conversionExp)}. The result is ${coefficient} times ten to the power of ${exp(exponent)} ${target}.`;
    speakValues(display + spoken, $('[data-read-value="bench"]'));
  }

  function renderLiter() {
    const range = $('#liter-layers');
    const layers = Number(range.value);
    const volume = number(layers * 100);
    const count = Lab.lang === 'zh' ? `${layers} 层` : `${layers} ${layers === 1 ? 'layer' : 'layers'}`;
    range.setAttribute('aria-valuetext', count);
    drawText('#liter-count', count);
    drawText('#liter-result', `${volume} cm³ = ${volume} mL${layers === 10 ? ' = 1 L' : ''}`);
    $$('#liter-stack span').forEach((layer, i) => { layer.dataset.filled = i < layers; });
  }

  function speakLiter() {
    const layers = Number($('#liter-layers').value);
    const volume = number(layers * 100);
    const text = Lab.lang === 'zh'
      ? `${layers} 层一共是 ${volume} 立方厘米，也就是 ${volume} 毫升。`
      : `The volume is ${volume} cubic centimeters, or ${volume} milliliters.`;
    speakValues(text, $('[data-read-value="liter"]'));
  }

  const quiz = [
    {
      q: pair('What does the prefix micro- mean?', '前缀“微”表示原单位的多少？'),
      options: [pair('One millionth', '百万分之一'), pair('One thousandth', '千分之一'), pair('One hundredth', '百分之一'), pair('One million times', '一百万倍')], answer: 0,
      explain: pair('One micrometer is 10⁻⁶ m, one millionth of a meter.', '1 微米等于 10⁻⁶ 米，也就是一米的百万分之一。')
    }, {
      q: pair('Convert 7 mm to meters.', '把 7 毫米换算成米。'),
      options: [pair('7 × 10³ meters', '7 × 10³ 米'), pair('7 × 10⁻³ meters', '7 × 10⁻³ 米'), pair('7 × 10⁻⁶ meters', '7 × 10⁻⁶ 米'), pair('7 × 10⁻² meters', '7 × 10⁻² 米')], answer: 1,
      explain: pair('One millimeter is 10⁻³ m, so multiply seven by 10⁻³.', '1 毫米等于 10⁻³ 米，所以用 7 乘 10⁻³。')
    }, {
      q: pair('How many square centimeters tile one square meter?', '一平方米可以铺下多少个一平方厘米的小方格？'),
      options: [pair('100 square centimeters', '100 平方厘米'), pair('200 square centimeters', '200 平方厘米'), pair('10,000 square centimeters', '10,000 平方厘米'), pair('1,000,000 square centimeters', '1,000,000 平方厘米')], answer: 2,
      explain: pair('Each edge fits 100 one-centimeter units. The square has 100 rows of 100 tiles, or 10,000 tiles.', '每条边能排下 100 个一厘米长的单位。100 行小方格，每行 100 个，一共 10,000 个。')
    }, {
      q: pair('A cube has an edge of 1 cm. How many cubes with 1 mm edges fit inside?', '棱长为 1 厘米的立方体里，能放多少个棱长为 1 毫米的小立方体？'),
      options: [pair('10 cubes', '10 个'), pair('30 cubes', '30 个'), pair('100 cubes', '100 个'), pair('1,000 cubes', '1,000 个')], answer: 3,
      explain: pair('Ten cubes fit along each edge. Ten layers with 100 cubes each give 10³ cubes.', '沿每条棱都能排 10 个。每层 100 个，一共 10 层，所以是 10³ 个。')
    }, {
      q: pair('An image region measures 45,000 µm². What is its area in mm²?', '图像中一个区域的面积为 45,000 平方微米，是多少平方毫米？'),
      options: [pair('4.5 × 10⁻² mm²', '4.5 × 10⁻² 平方毫米'), pair('4.5 × 10¹ mm²', '4.5 × 10¹ 平方毫米'), pair('4.5 × 10⁻⁵ mm²', '4.5 × 10⁻⁵ 平方毫米'), pair('4.5 × 10⁻⁸ mm²', '4.5 × 10⁻⁸ 平方毫米')], answer: 0,
      explain: pair('The area factor is (10⁻³)² = 10⁻⁶. Write 45,000 as 4.5 × 10⁴ and add the exponents.', '面积换算因数为 (10⁻³)² = 10⁻⁶。把 45,000 写成 4.5 × 10⁴，再把指数相加。')
    }, {
      q: pair('Which is the normalized form of 12 × 10⁻⁶?', '把 12 × 10⁻⁶ 写成标准的科学记数法，结果是什么？'),
      options: [pair('1.2 × 10⁻⁷', '1.2 × 10⁻⁷'), pair('1.2 × 10⁻⁵', '1.2 × 10⁻⁵'), pair('1.2 × 10⁻⁶', '1.2 × 10⁻⁶'), pair('0.12 × 10⁻⁴', '0.12 × 10⁻⁴')], answer: 1,
      explain: pair('Write 12 as 1.2 × 10¹. Adding 1 and −6 gives −5. The coefficient 1.2 is between 1 and 10.', '把 12 写成 1.2 × 10¹。把指数 1 和 −6 相加，得到 −5。系数 1.2 在 1 和 10 之间。')
    }, {
      q: pair('A calculator displays 1.2E-5 mm³. How do you read it?', '计算器显示 1.2E-5 mm³。它表示什么？'),
      options: [pair('(1.2 − 5) cubic millimeters', '(1.2 − 5) 立方毫米'), pair('1.2 × 10⁵ cubic millimeters', '1.2 × 10⁵ 立方毫米'), pair('1.2 × 10⁻⁵ cubic millimeters', '1.2 × 10⁻⁵ 立方毫米'), pair('1.2 × 10⁻⁵ square millimeters', '1.2 × 10⁻⁵ 平方毫米')], answer: 2,
      explain: pair('E-5 means multiply by 10⁻⁵. The unit is cubic millimeters.', 'E-5 表示乘以 10⁻⁵。体积单位是立方毫米。')
    }, {
      q: pair('One cube has a 100 µm edge. Another has a 1,000 µm edge. How many times as much volume does the larger cube have?', '两个立方体的棱长分别为 100 微米和 1,000 微米。后者的体积是前者的多少倍？'),
      options: [pair('10 times', '10 倍'), pair('30 times', '30 倍'), pair('100 times', '100 倍'), pair('1,000 times', '1,000 倍')], answer: 3,
      explain: pair('The edge is 10 times as long in each of three directions. Multiply 10 × 10 × 10.', '三个方向的棱长都变为原来的 10 倍，所以体积变为 10 × 10 × 10 倍。')
    }
  ];

  const plainQuiz = text => text.replace(/^[✅❌🎉]\s*/u, '').replace(/\s*[▶↺]$/u, '');
  const quizLine = (copy, values) => pair(...['en', 'zh'].map(lang => {
    let text = copy[lang];
    for (const [key, value] of Object.entries(values)) text = text.replace(`{${key}}`, value);
    return plainQuiz(text);
  }));

  function updateQuizReadout() {
    const question = $('#quiz .qtext');
    const counter = $('small', question);
    const copy = question.cloneNode(true);
    $$('small, rt, rp', copy).forEach(node => node.remove());
    const text = plainQuiz(copy.textContent);
    question.dataset.readPara = JSON.stringify(counter ? [counter.textContent, text] : [text]);
    ['.feedback', '.qnext'].forEach(selector => {
      const element = $(`#quiz ${selector}`);
      element.dataset.readPara = JSON.stringify(element.textContent ? [plainQuiz(element.textContent)] : []);
    });
  }

  function toggleFilm() {
    const host = $('#film-frame'), button = $('#load-film');
    if (host.hidden) {
      const video = document.createElement('iframe');
      const src = new URL('https://www.youtube-nocookie.com/embed/iNZZIb_-PA8');
      src.searchParams.set('autoplay', '1');
      src.searchParams.set('hl', Lab.lang === 'zh' ? 'zh-CN' : 'en');
      src.searchParams.set('cc_lang_pref', Lab.lang);
      video.src = src.href;
      video.title = L(TEXT.film);
      video.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      video.referrerPolicy = 'strict-origin-when-cross-origin';
      video.allowFullscreen = true;
      host.append(video);
      host.hidden = false;
    } else {
      host.replaceChildren();
      host.hidden = true;
    }
    button.setAttribute('aria-expanded', String(!host.hidden));
    put('#load-film', host.hidden ? TEXT.playFilm : TEXT.closeFilm);
  }

  Lab.ready(() => {
    canvas = $('#scale-canvas');
    ctx = canvas.getContext('2d');
    if (motion.matches) exhibit.view = 1;
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) lastTime = null;
      if (visible && exhibit.playing) schedule();
    }, { threshold: .12 });
    intersection.observe(canvas);
    new ResizeObserver(schedule).observe(canvas);
    motion.addEventListener('change', () => {
      if (motion.matches) {
        if (exhibit.playing) exhibit.view = 1;
        exhibit.playing = false;
        exhibit.paused = false;
      }
      renderExhibit();
    });

    $('#replay').onclick = () => {
      if (exhibit.playing) {
        exhibit.playing = false;
        exhibit.paused = true;
        lastTime = null;
      } else if (exhibit.paused && !motion.matches) {
        exhibit.paused = false;
        exhibit.playing = true;
        schedule();
      } else if (motion.matches) {
        exhibit.view = exhibit.view > .5 ? 0 : 1;
        schedule();
      } else launch();
      showView();
      showMotionButton();
    };
    $('#view-range').oninput = e => {
      exhibit.playing = false;
      exhibit.paused = false;
      exhibit.view = Number(e.target.value) / 100;
      showMotionButton();
      showView();
      schedule();
    };
    $('#unit-range').oninput = e => { exhibit.prefix = Number(e.target.value); renderExhibit(); };
    $$('[data-dimension]').forEach(btn => btn.onclick = () => {
      const next = Number(btn.dataset.dimension);
      if (next === exhibit.dimension) return;
      exhibit.dimension = next;
      exhibit.axis = Math.min(exhibit.axis, next - 1);
      launch();
      renderExhibit();
    });
    $$('[data-axis]').forEach(btn => btn.onclick = () => { exhibit.axis = Number(btn.dataset.axis); renderExhibit(); });
    const valueActions = { exhibit: speakExhibit, bench: speakBench, liter: speakLiter };
    $$('[data-read-value]').forEach(button => {
      const key = button.dataset.readValue;
      const status = document.createElement('p');
      status.className = 'value-status';
      status.id = `voice-status-${key}`;
      status.setAttribute('role', 'status');
      status.hidden = true;
      button.after(status);
      button.onclick = valueActions[key];
    });
    $$('[data-sample],[data-target],[data-notation]').forEach(btn => btn.onclick = () => {
      const key = Object.keys(btn.dataset)[0];
      bench[key] = btn.dataset[key];
      renderBench();
    });
    widthRange().oninput = e => { bench.widths[bench.sample] = Number(e.target.value); renderBench(); };
    for (let i = 0; i < CUBE_COUNT; i++) $('#liter-stack').append(document.createElement('span'));
    $('#liter-layers').oninput = renderLiter;
    $('#load-film').onclick = toggleFilm;

    const quizHost = $('#quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length, pool: quiz });
    const question = $('.qtext', quizHost);
    question.tabIndex = -1;
    question.setAttribute('role', 'heading');
    question.setAttribute('aria-level', '3');
    $('.feedback', quizHost).setAttribute('role', 'status');
    $('.explain', quizHost).id = 'quiz-explanation';
    const next = $('.qnext', quizHost);
    next.setAttribute('aria-describedby', 'quiz-explanation');
    quizHost.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      updateQuizReadout();
      if (button === next) question.focus();
      else next.focus();
    });

    // The shared footer adds the catalog's Chinese-only curriculum text. The alignment above is bilingual.
    $('.lab-footer > p')?.remove();
    Lab.onLang(() => {
      renderExhibit();
      renderBench();
      renderLiter();
      updateQuizReadout();
      $$('[data-alt-zh]').forEach(img => {
        img.dataset.altEn ??= img.alt;
        img.alt = Lab.lang === 'zh' ? img.dataset.altZh : img.dataset.altEn;
      });
      const video = $('#film-frame iframe');
      if (video) {
        video.title = L(TEXT.film);
        const src = new URL(video.src);
        if (src.searchParams.get('cc_lang_pref') !== Lab.lang) {
          src.searchParams.set('hl', Lab.lang === 'zh' ? 'zh-CN' : 'en');
          src.searchParams.set('cc_lang_pref', Lab.lang);
          src.searchParams.set('autoplay', '0');
          video.src = src.href;
        }
      }
      put('#load-film', video ? TEXT.closeFilm : TEXT.playFilm);
      $$('.value-status').forEach(status => {
        if (!status.hidden) write(status, L(TEXT.speechUnavailable));
      });
      const voice = $('.lab-voice'), theme = $('.lab-theme');
      voice.setAttribute('aria-label', L(TEXT.voice));
      voice.title = L(TEXT.voice);
      theme.setAttribute('aria-label', L(Lab.UI.theme));
      theme.title = L(Lab.UI.theme);
      $$('[data-voice-en]').forEach(el => {
        el.dataset.readPara = JSON.stringify([Lab.lang === 'zh' ? el.dataset.voiceZh : el.dataset.voiceEn]);
      });
    });

    const rows = items => items.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
    Lab.readAll(() => {
      const template = document.createElement('template');
      const written = $$('.scale-main [data-zh-html], .scale-main [data-zh]').flatMap(el => {
        if (el.dataset.zh != null) return rows([pair(el.dataset.en, el.dataset.zh)]);
        return ['en', 'zh'].flatMap(lang => {
          template.innerHTML = el.dataset[`${lang}Html`];
          return [template.content.textContent, ...Array.from(template.content.querySelectorAll('a'), link => link.textContent)]
            .map(text => [text, lang]);
        });
      });
      const formulas = $$('[data-voice-en]').map(el => pair(el.dataset.voiceEn, el.dataset.voiceZh));
      const nav = $$('[data-nav]').map(el => pair(el.dataset.nav, el.dataset.navZh));
      return [...written, ...rows([...Object.values(TEXT), ...nav, ...formulas])];
    });
    if (Lab.collectAll) {
      const { q, done, nextQ, again, right, wrong } = Lab.UI;
      Lab.registerPool(rows([
        ...quiz.flatMap(item => [item.q, ...item.options, item.explain, pair(
          plainQuiz(wrong.en + item.options[item.answer].en),
          plainQuiz(wrong.zh + item.options[item.answer].zh)
        )]),
        ...quiz.map((_, i) => quizLine(q, { n: i + 1, t: quiz.length })),
        ...Array.from({ length: quiz.length + 1 }, (_, s) => quizLine(done, { s, t: quiz.length })),
        ...[right, nextQ, again].map(copy => pair(plainQuiz(copy.en), plainQuiz(copy.zh)))
      ]));
    }
  });
})();
