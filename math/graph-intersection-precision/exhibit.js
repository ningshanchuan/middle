(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const pair = (en, zh) => ({ en, zh });
  const L = Lab.L;
  const text = (id, value) => {
    const el = $(id);
    if (el.dataset.rendered !== value) {
      el.textContent = value;
      el.dataset.rendered = value;
    }
  };
  const rows = [
    { x: 1, y: -4, c: -8, color: 'a', dash: [] },
    { x: 2, y: -5, c: -5, color: 'b', dash: [9, 6] }
  ];
  const xExact = 20 / 3;
  const yExact = 11 / 3;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const scheme = matchMedia('(prefers-color-scheme: dark)');
  const markerOrders = [
    [pair('Left · B above A', '左标记：B 在 A 上方'), pair('Left · A above B', '左标记：A 在 B 上方')],
    [pair('Right · B above A', '右标记：B 在 A 上方'), pair('Right · A above B', '右标记：A 在 B 上方')]
  ];
  const across = pair('The crossing is between the markers.', '交点在两枚标记之间。');
  const ahead = pair('The crossing is to the right of both.', '交点在两枚标记的右边。');
  const behind = pair('The crossing is to the left of both.', '交点在两枚标记的左边。');
  const matched = pair('The y tiles cancel. The dotted line now pins down x.', '两行的 y 项抵消。点线确定了 x 的值。');
  const unmatched = pair('Both variables remain. The dotted line still shares the crossing.', '两个变量都还在。点线仍经过原来的交点。');
  const xCancels = pair('The x tiles cancel. The dotted line now pins down y.', '两行的 x 项抵消。点线确定了 y 的值。');
  const replay = pair('Replay zoom', '重播镜头');
  const pause = pair('Pause zoom', '暂停镜头');
  const resume = pair('Resume zoom', '继续放大');
  const speechUnavailable = pair('This browser could not read the values aloud.', '浏览器暂时无法朗读这些读数。');
  const costs = [pair('Plan A costs less.', 'A 方案更便宜。'), pair('Both plans cost the same.', '两种方案费用相同。'), pair('Plan B costs less.', 'B 方案更便宜。')];
  const messages = [...markerOrders.flat(), across, ahead, behind, matched, unmatched, xCancels, replay, pause, resume, speechUnavailable, ...costs];

  const palette = {
    dark: { a: '#71ead6', b: '#d5b3ff', mark: '#ffd480', ink: '#c7dbea', grid: '#325064', axis: '#72899b', hole: '#122836' },
    light: { a: '#006d64', b: '#5c42a6', mark: '#915300', ink: '#38516b', grid: '#d0dce7', axis: '#7c92a5', hole: '#eef3f9' }
  };
  const miniColors = () => {
    const theme = document.documentElement.dataset.theme;
    return theme === 'dark' || (!theme && scheme.matches) ? palette.dark : palette.light;
  };
  const yAt = (row, x) => (row.c - row.x * x) / row.y;
  const clamp = (n, low, high) => Math.max(low, Math.min(n, high));
  const minus = value => String(value).replaceAll('-', '−');
  const decimal = (n, places) => minus(n.toFixed(places));
  const signed = n => (n > 0 ? '+' : '') + minus(n);
  const clean = n => Number(n.toFixed(8));

  function canvasFor(id) {
    const element = $(id);
    return { element, ctx: element.getContext('2d'), width: 0, height: 0 };
  }

  function sizeCanvas(plot) {
    const w = plot.element.clientWidth;
    const h = plot.element.clientHeight;
    if (!plot.ctx || !w || !h) return false;
    const pixelRatio = Math.min(devicePixelRatio || 1, 2);
    if (plot.element.width !== Math.round(w * pixelRatio) || plot.element.height !== Math.round(h * pixelRatio)) {
      plot.element.width = Math.round(w * pixelRatio);
      plot.element.height = Math.round(h * pixelRatio);
    }
    plot.width = w;
    plot.height = h;
    plot.ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    plot.ctx.clearRect(0, 0, w, h);
    return true;
  }

  function gridStep(span, count) {
    const guess = span / count;
    const base = 10 ** Math.floor(Math.log10(guess));
    return ([1, 2, 5].find(n => n * base >= guess) || 10) * base;
  }

  function stroke(ctx, x1, y1, x2, y2, color, width = 1, dash = []) {
    ctx.beginPath();
    ctx.setLineDash(dash);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function dot(ctx, x, y, r, color, fill = true) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    if (fill) {
      ctx.fillStyle = color;
      ctx.fill();
    } else {
      ctx.lineWidth = 2;
      ctx.strokeStyle = color;
      ctx.stroke();
    }
  }

  function chart(plot, view, colors, { numbered = true } = {}) {
    if (!sizeCanvas(plot)) return null;
    const { ctx, width, height } = plot;
    const { xmin, xmax, ymin, ymax } = view;
    const digits = step => Math.max(0, -Math.floor(Math.log10(step)));
    const top = numbered ? 22 : 9;
    const bottom = height - (numbered ? 26 : 9);
    const yStep = gridStep(ymax - ymin, Math.max(2, Math.floor((bottom - top) / 37)));
    ctx.font = '700 14px Nunito, system-ui, sans-serif';
    const yLabelWidth = Math.max(...[ymin, ymax].map(y => ctx.measureText(decimal(y, digits(yStep))).width));
    const left = numbered ? Math.ceil(yLabelWidth) + 13 : 10;
    const right = width - (numbered ? 33 : 10);
    if (right <= left || bottom <= top) return null;
    const dx = (right - left) / (xmax - xmin);
    const dy = (bottom - top) / (ymax - ymin);
    const sx = x => left + (x - xmin) * dx;
    const sy = y => bottom - (y - ymin) * dy;
    const xStep = gridStep(xmax - xmin, Math.max(2, Math.floor((right - left) / (numbered ? 76 : 32))));
    ctx.fillStyle = colors.ink;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    for (let i = Math.ceil(xmin / xStep); i <= xmax / xStep; i++) {
      const x = sx(i * xStep);
      stroke(ctx, x, top, x, bottom, i === 0 ? colors.axis : colors.grid);
      if (numbered) ctx.fillText(decimal(i * xStep, digits(xStep)), x, bottom + 13);
    }
    ctx.textAlign = 'right';
    for (let i = Math.ceil(ymin / yStep); i <= ymax / yStep; i++) {
      const y = sy(i * yStep);
      stroke(ctx, left, y, right, y, i === 0 ? colors.axis : colors.grid);
      if (numbered) ctx.fillText(decimal(i * yStep, digits(yStep)), left - 6, y);
    }
    stroke(ctx, left, top, left, bottom, colors.axis);
    stroke(ctx, left, bottom, right, bottom, colors.axis);
    if (numbered) {
      ctx.fillText('x', width - 4, bottom + 13);
      ctx.fillText('y', left - 6, 12);
    }
    const clip = () => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(left, top, right - left, bottom - top);
      ctx.clip();
    };
    const line = (row, width = 2.6, opacity = 1) => {
      ctx.globalAlpha = opacity;
      if (row.y === 0) {
        if (row.x) stroke(ctx, sx(row.c / row.x), top, sx(row.c / row.x), bottom, colors[row.color], width, row.dash);
      } else {
        stroke(ctx, left, sy(yAt(row, xmin)), right, sy(yAt(row, xmax)), colors[row.color], width, row.dash);
      }
      ctx.globalAlpha = 1;
    };
    return { left, right, top, bottom, sx, sy, dx, dy, clip, line };
  }

  const mainPlot = canvasFor('crossing-plot');
  const equationPlot = canvasFor('elimination-plot');
  const residualPlot = canvasFor('residual-plot');
  const comparison = [canvasFor('shallow-plot'), canvasFor('steep-plot')];
  const wide = { x: 3.8, y: 3.2, zoom: 1 };
  const close = { x: xExact, y: yExact, zoom: 7 };
  const maxZoom = Number($('zoom').max);
  let camera = { ...wide };
  let markers = [6, 7.5];
  let tourFrame = 0;
  let tourProgress = 1;
  let mainChart;
  let drag;

  function mainView() {
    const halfX = 22 / camera.zoom;
    const halfY = 7.8 / camera.zoom;
    return { xmin: camera.x - halfX, xmax: camera.x + halfX, ymin: camera.y - halfY, ymax: camera.y + halfY };
  }

  function diamond(ctx, x, y, r, color) {
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.lineTo(x + r, y);
    ctx.lineTo(x, y + r);
    ctx.lineTo(x - r, y);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function drawMain(progress = tourProgress) {
    const colors = palette.dark;
    const map = chart(mainPlot, mainView(), colors);
    if (!map) return;
    mainChart = map;
    const { ctx } = mainPlot;
    const { sx, sy, top, bottom, left, right } = map;
    map.clip();
    const markerXs = markers.map(sx);
    ctx.fillStyle = '#ffd48014';
    const bandStart = clamp(markerXs[0], left, right);
    const bandEnd = clamp(markerXs[1], left, right);
    ctx.fillRect(bandStart, top, bandEnd - bandStart, bottom - top);
    rows.forEach(row => map.line(row, 12, .1));
    rows.forEach(row => map.line(row, 2.6));
    markerXs.forEach((x, index) => {
      stroke(ctx, x, top, x, bottom, colors.mark, 1.3, [3, 6]);
      dot(ctx, x, sy(yAt(rows[0], markers[index])), 3.8, colors.a, true);
      dot(ctx, x, sy(yAt(rows[1], markers[index])), 5, colors.b, false);
    });
    const crossX = sx(xExact);
    const crossY = sy(yExact);
    if (progress < 0.78) {
      rows.forEach((row, i) => {
        const x = xExact + (i ? 1 : -1) * (0.78 - progress) * 17;
        dot(ctx, sx(x), sy(yAt(row, x)), 10, '#ffffff19');
        dot(ctx, sx(x), sy(yAt(row, x)), 4, colors[row.color]);
      });
    } else {
      const glow = (progress - 0.78) / 0.22;
      ctx.globalAlpha = Math.min(1, glow * 2 + .1);
      dot(ctx, crossX, crossY, 12 + 20 * Math.sin(glow * Math.PI), '#ffd4802b');
      dot(ctx, crossX, crossY, 9, colors.mark, false);
      dot(ctx, crossX, crossY, 3, '#fff4d9');
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    markerXs.forEach((x, i) => {
      if (x < left || x > right) return;
      const y = top + (i ? 36 : 0);
      stroke(ctx, x, top, x, y, colors.mark, 1);
      diamond(ctx, x, y, 8, colors.mark);
    });
  }

  function zoomOutput() {
    $('zoom').value = camera.zoom;
    const multiplier = clean(Math.round(camera.zoom * 10) / 10);
    text('zoom-value', `${multiplier}×`);
    $('zoom').setAttribute('aria-valuetext', L(pair(`${multiplier} times`, `${multiplier} 倍`)));
  }

  function updateTourButton() {
    text('tour', L(tourFrame ? pause : tourProgress < 1 ? resume : replay));
  }

  function stopTour(complete = true) {
    cancelAnimationFrame(tourFrame);
    tourFrame = 0;
    if (complete) tourProgress = 1;
    updateTourButton();
  }

  function moveCamera(next) {
    stopTour();
    camera = next;
    zoomOutput();
    drawMain();
  }

  function playTour(from = 0) {
    if (motion.matches) {
      moveCamera({ ...close });
      return;
    }
    const duration = 2700;
    const started = performance.now() - from * duration;
    function frame(now) {
      tourProgress = clamp((now - started) / duration, 0, 1);
      const t = tourProgress * tourProgress * (3 - 2 * tourProgress);
      camera = {
        x: wide.x + (close.x - wide.x) * t,
        y: wide.y + (close.y - wide.y) * t,
        zoom: wide.zoom * (close.zoom / wide.zoom) ** t
      };
      zoomOutput();
      drawMain();
      tourFrame = tourProgress < 1 ? requestAnimationFrame(frame) : 0;
      if (!tourFrame) updateTourButton();
    }
    tourProgress = from;
    tourFrame = requestAnimationFrame(frame);
    updateTourButton();
  }

  function renderMarkers() {
    const [left, right] = markers;
    const leftOfCrossing = left < xExact;
    const rightOfCrossing = right > xExact;
    const bracketed = leftOfCrossing && rightOfCrossing;
    $('left-marker').max = decimal(right - .1, 1);
    $('right-marker').min = decimal(left + .1, 1);
    $('left-marker').value = left;
    $('right-marker').value = right;
    text('left-value', decimal(left, 1));
    text('right-value', decimal(right, 1));
    text('left-order', L(markerOrders[0][Number(leftOfCrossing)]));
    text('right-order', L(markerOrders[1][Number(!rightOfCrossing)]));
    text('bracket-status', L(bracketed ? across : rightOfCrossing ? behind : ahead));
    text('bracket-value', bracketed ? `${decimal(left, 1)} < x < ${decimal(right, 1)}` : '');
  }

  function setMarker(index, value) {
    const low = index ? markers[0] + .1 : 3;
    const high = index ? 11 : markers[1] - .1;
    markers[index] = clean(clamp(Math.round(value * 10) / 10, low, high));
    renderMarkers();
    drawMain();
  }

  function pointerPosition(event) {
    const box = mainPlot.element.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  }

  function wireMainPlot() {
    const canvas = mainPlot.element;
    const markerIds = ['left-marker', 'right-marker'];
    let startedByStudent = false;
    $('tour').addEventListener('click', () => {
      startedByStudent = true;
      if (tourFrame) stopTour(false);
      else playTour(tourProgress < 1 ? tourProgress : 0);
    });
    $('zoom').addEventListener('input', event => {
      startedByStudent = true;
      moveCamera({ ...camera, zoom: Number(event.target.value) });
    });
    $('recenter').addEventListener('click', () => {
      startedByStudent = true;
      moveCamera({ ...close, zoom: camera.zoom });
    });
    $('fit-markers').addEventListener('click', () => {
      startedByStudent = true;
      const low = Math.min(markers[0], xExact);
      const high = Math.max(markers[1], xExact);
      const ys = rows.flatMap(row => [yAt(row, low), yAt(row, high)]);
      const bottom = Math.min(...ys);
      const top = Math.max(...ys);
      moveCamera({ x: (low + high) / 2, y: (bottom + top) / 2, zoom: Math.min(30 / (high - low), 10 / (top - bottom), maxZoom) });
    });
    markerIds.forEach((id, i) => $(id).addEventListener('input', event => {
      startedByStudent = true;
      stopTour();
      setMarker(i, Number(event.target.value));
    }));

    canvas.addEventListener('pointerdown', event => {
      if (!mainChart || !event.isPrimary || event.button !== 0) return;
      startedByStudent = true;
      stopTour();
      const p = pointerPosition(event);
      const map = mainChart;
      const distances = markers.map((x, i) => {
        const px = map.sx(x);
        return px >= map.left && px <= map.right ? Math.hypot(p.x - px, p.y - map.top - i * 36) : Infinity;
      });
      const closest = Math.min(...distances);
      const marker = closest <= 22 ? distances.indexOf(closest) : -1;
      drag = { id: event.pointerId, ...p, camera: { ...camera }, map, marker, markerX: markers[marker] };
      canvas.setPointerCapture(event.pointerId);
      canvas.classList.add('dragging');
    });
    canvas.addEventListener('pointermove', event => {
      if (!drag || event.pointerId !== drag.id) return;
      const p = pointerPosition(event);
      const dx = (p.x - drag.x) / drag.map.dx;
      const dy = (p.y - drag.y) / drag.map.dy;
      if (drag.marker >= 0) {
        setMarker(drag.marker, drag.markerX + dx);
      } else {
        moveCamera({ ...camera, x: clamp(drag.camera.x - dx, -12, 25), y: clamp(drag.camera.y + dy, -6, 14) });
      }
    });
    canvas.addEventListener('lostpointercapture', () => {
      drag = null;
      canvas.classList.remove('dragging');
    });
    canvas.addEventListener('keydown', event => {
      const stepX = 4.4 / camera.zoom;
      const stepY = 1.56 / camera.zoom;
      const delta = { ArrowLeft: [-stepX, 0], ArrowRight: [stepX, 0], ArrowUp: [0, stepY], ArrowDown: [0, -stepY] }[event.key];
      let next;
      if (delta) next = { ...camera, x: clamp(camera.x + delta[0], -12, 25), y: clamp(camera.y + delta[1], -6, 14) };
      else if (event.key === 'Home') next = { ...close, zoom: camera.zoom };
      else if (['+', '=', '-'].includes(event.key)) next = { ...camera, zoom: clamp(camera.zoom * (event.key === '-' ? .8 : 1.25), 1, maxZoom) };
      if (!next) return;
      event.preventDefault();
      startedByStudent = true;
      moveCamera(next);
    });
    motion.addEventListener('change', () => { if (motion.matches && tourProgress < 1) moveCamera({ ...close }); });
    const visible = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      visible.disconnect();
      if (!startedByStudent) playTour();
    }, { threshold: .15 });
    visible.observe(canvas);
  }

  function rowTimes(row, n) {
    return { ...row, x: row.x * n, y: row.y * n, c: row.c * n };
  }

  function tileValues() {
    const a = rowTimes(rows[0], +$('multiple-a').value);
    const b = rowTimes(rows[1], +$('multiple-b').value);
    const d = { x: b.x - a.x, y: b.y - a.y, c: b.c - a.c, color: 'mark', dash: [2, 5] };
    return { a, b, d };
  }

  function variable(coefficient, letter) {
    if (!coefficient) return '0';
    const magnitude = Math.abs(coefficient);
    return `${coefficient < 0 ? '−' : ''}${magnitude === 1 ? '' : magnitude}${letter}`;
  }

  function secondTerm(row) {
    if (!row.y) return '+ 0';
    return (row.y > 0 ? '+ ' : '− ') + variable(Math.abs(row.y), 'y');
  }

  function drawElimination() {
    const colors = miniColors();
    const map = chart(equationPlot, { xmin: 2, xmax: 11.2, ymin: .5, ymax: 7 }, colors);
    if (!map) return;
    map.clip();
    rows.forEach(row => map.line(row));
    map.line(tileValues().d, 2.9);
    dot(equationPlot.ctx, map.sx(xExact), map.sy(yExact), 5.3, colors.mark);
    equationPlot.ctx.restore();
  }

  function renderTiles() {
    const values = tileValues();
    Object.entries(values).forEach(([key, row]) => {
      text(`${key}-x`, variable(row.x, 'x'));
      text(`${key}-y`, secondTerm(row));
      text(`${key}-c`, minus(row.c));
    });
    ['a', 'b'].forEach(key => {
      const value = $(`multiple-${key}`).value;
      text(`multiple-${key}-value`, `×${value}`);
      $(`multiple-${key}`).setAttribute('aria-valuetext', L(pair(`${value} times`, `${value} 倍`)));
    });
    const aligned = values.d.y === 0;
    document.querySelector('.tile-stack').classList.toggle('aligned', aligned);
    text('tile-message', L(aligned ? matched : values.d.x === 0 ? xCancels : unmatched));
    drawElimination();
  }

  let precision = '0';
  let liveProbe;

  function renderResiduals() {
    const exact = precision === 'exact';
    const places = Number(precision);
    const xLabel = exact ? '20/3' : decimal(xExact, places);
    const yLabel = exact ? '11/3' : decimal(yExact, places);
    const probeX = exact ? xExact : Number(xLabel);
    const probeY = exact ? yExact : Number(yLabel);
    text('probe-pair', exact ? `(${xLabel}, ${yLabel})` : `≈ (${xLabel}, ${yLabel})`);
    const gaps = rows.map((row, i) => {
      const letter = row.color;
      const slope = i ? '0.40' : '0.25';
      const intercept = i ? 1 : 2;
      const gap = exact ? 0 : clean(probeY - yAt(row, probeX));
      const bar = $(`bar-${letter}`);
      const extent = Math.abs(gap) / .25 * 50;
      bar.style.setProperty('--bar-width', `${extent}%`);
      bar.style.setProperty('--bar-start', `${gap < 0 ? 50 - extent : 50}%`);
      text(`residual-${letter}`, signed(gap));
      text(`sub-${letter}`, `${yLabel} − (${slope} × ${exact ? `(${xLabel})` : xLabel} + ${intercept}) = ${minus(gap)}`);
      return gap;
    });
    document.querySelectorAll('[data-precision]').forEach(button => button.setAttribute('aria-pressed', String(precision === button.dataset.precision)));
    liveProbe = { xLabel, yLabel, probeX, probeY, gaps };
    drawResidualPlot();
  }

  function drawResidualPlot() {
    if (!liveProbe) return;
    const { probeX: x, probeY: y, gaps } = liveProbe;
    const halfY = precision === 'exact' ? .004 : Math.max(...gaps.map(Math.abs)) * 1.6;
    const halfX = halfY * 2.1;
    const colors = miniColors();
    const map = chart(residualPlot, { xmin: x - halfX, xmax: x + halfX, ymin: y - halfY, ymax: y + halfY }, colors);
    if (!map) return;
    const { ctx } = residualPlot;
    const px = map.sx(x);
    const py = map.sy(y);
    map.clip();
    rows.forEach(row => map.line(row));
    stroke(ctx, px, map.top, px, map.bottom, colors.axis, 1, [3, 4]);
    if (precision !== 'exact') {
      rows.forEach((row, i) => {
        const offset = i ? 15 : -15;
        const predicted = map.sy(y - gaps[i]);
        const color = colors[row.color];
        stroke(ctx, px + offset, py, px + offset, predicted, color, 2.2, row.dash);
        stroke(ctx, px, predicted, px + offset, predicted, color, 1.5);
        stroke(ctx, px, py, px + offset, py, color, 1.5);
      });
    }
    diamond(ctx, px, py, 7, colors.mark);
    ctx.restore();
  }

  function drawSensitivity() {
    const colors = miniColors();
    const lift = Number($('lift').value);
    const view = { xmin: -2.05, xmax: .95, ymin: -1.12, ymax: .88 };
    comparison.forEach((plot, i) => {
      const slope = i ? .85 : .4;
      const shift = lift / (slope - .25);
      const map = chart(plot, view, colors, { numbered: false });
      if (!map) return;
      map.clip();
      map.line({ ...rows[0], c: 0 });
      map.line({ x: slope, y: -1, c: -lift, color: 'b', dash: [8, 4] });
      const { ctx } = plot;
      const y = map.sy(view.ymin + .21);
      if (lift) {
        const x = map.sx(-shift);
        const origin = map.sx(0);
        stroke(ctx, origin, map.sy(0), origin, y, colors.axis, 1, [3, 4]);
        stroke(ctx, x, map.sy(-shift / 4), x, y, colors.axis, 1, [3, 4]);
        stroke(ctx, x, y, origin, y, colors.mark, 2);
        stroke(ctx, x, y - 4, x, y + 4, colors.mark, 2);
        stroke(ctx, origin, y - 4, origin, y + 4, colors.mark, 2);
      }
      dot(ctx, map.sx(0), map.sy(0), 5.5, colors.hole);
      dot(ctx, map.sx(0), map.sy(0), 5.5, colors.mark, false);
      dot(ctx, map.sx(-shift), map.sy(-shift / 4), 3.8, colors.mark);
      ctx.restore();
      text(i ? 'steep-distance' : 'shallow-distance', decimal(shift, 2));
    });
    text('lift-value', `+${decimal(lift, 2)}`);
  }

  function wireSensitivity() {
    const lift = $('lift');
    let frame = 0;
    if (!motion.matches) lift.value = 0;
    const reveal = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      reveal.disconnect();
      if (motion.matches) return;
      const started = performance.now();
      function easeIn(now) {
        const t = clamp((now - started) / 900, 0, 1);
        const next = Number((.12 * t * t * (3 - 2 * t)).toFixed(2));
        if (next !== Number(lift.value)) {
          lift.value = next;
          drawSensitivity();
        }
        frame = t < 1 ? requestAnimationFrame(easeIn) : 0;
      }
      frame = requestAnimationFrame(easeIn);
    }, { threshold: .3 });
    reveal.observe(document.querySelector('.sensitivity-views'));
    lift.addEventListener('input', () => {
      reveal.disconnect();
      cancelAnimationFrame(frame);
      drawSensitivity();
    });
    motion.addEventListener('change', () => {
      if (!motion.matches || !frame) return;
      cancelAnimationFrame(frame);
      frame = 0;
      lift.value = .12;
      drawSensitivity();
    });
  }

  function rentalValues() {
    const hours = Number($('hours').value);
    return { hours, a: 4 + 3 * hours, b: 6 + 2 * hours };
  }

  const dollars = value => `$${Number.isInteger(value) ? value : value.toFixed(2)}`;

  function renderRental() {
    const { hours, a, b } = rentalValues();
    text('hours-value', String(hours));
    text('price-a', dollars(a));
    text('price-b', dollars(b));
    text('rental-message', L(costs[Math.sign(a - b) + 1]));
  }

  function speakLive(words) {
    const unavailable = () => text('speech-status', L(speechUnavailable));
    text('speech-status', '');
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return unavailable();
    Lab.stopSpeech();
    const utterance = new SpeechSynthesisUtterance(L(words));
    utterance.lang = Lab.lang === 'zh' ? 'zh-CN' : 'en-US';
    const voice = Lab.voiceFor?.(Lab.lang);
    if (voice) utterance.voice = voice;
    utterance.rate = clamp(.95 * (Lab.speakRate?.() || 1), .5, 1.6);
    utterance.onerror = event => {
      if (!['canceled', 'interrupted'].includes(event.error)) unavailable();
    };
    speechSynthesis.speak(utterance);
  }

  function wireReadouts() {
    $('read-bracket').addEventListener('click', () => {
      const left = $('left-value').textContent;
      const right = $('right-value').textContent;
      const zoom = $('zoom').value;
      const x = decimal(camera.x, 2);
      const y = decimal(camera.y, 2);
      const orders = [$('left-order').textContent, $('right-order').textContent, $('bracket-status').textContent];
      speakLive(pair(`Zoom ${zoom} times. View centered near ${x}, ${y}. Left marker ${left}. Right marker ${right}. ${orders.join('. ')}`,
        `放大 ${zoom} 倍。视窗中心约为 ${x}，${y}。左标记 ${left}。右标记 ${right}。${orders.join('。')}`));
    });
    $('read-tiles').addEventListener('click', () => {
      const { a, b, d } = tileValues();
      const equation = row => `${variable(row.x, 'x')} ${secondTerm(row)} = ${minus(row.c)}`;
      speakLive(pair(`Row A, ${equation(a)}. Row B, ${equation(b)}. B minus A, ${equation(d)}.`,
        `A 行，${equation(a)}。B 行，${equation(b)}。B 减 A，${equation(d)}。`));
    });
    $('read-probe').addEventListener('click', () => {
      const { xLabel, yLabel, gaps } = liveProbe;
      speakLive(pair(`x is ${xLabel}. y is ${yLabel}. A residual ${signed(gaps[0])}. B residual ${signed(gaps[1])}.`,
        `横坐标 ${xLabel}。纵坐标 ${yLabel}。A 的残差 ${signed(gaps[0])}。B 的残差 ${signed(gaps[1])}。`));
    });
    $('read-shift').addEventListener('click', () => {
      const lift = $('lift-value').textContent;
      const shallow = $('shallow-distance').textContent;
      const steep = $('steep-distance').textContent;
      speakLive(pair(`Lift ${lift}. Shallow crossing shifts ${shallow}. Steeper crossing shifts ${steep}.`,
        `抬高 ${lift}。小角度交点横移 ${shallow}。大角度交点横移 ${steep}。`));
    });
    $('read-rentals').addEventListener('click', () => {
      const { hours, a, b } = rentalValues();
      speakLive(pair(`For ${hours} hours, Plan A costs ${a} dollars and Plan B costs ${b} dollars.`,
        `租 ${hours} 小时，A 方案收费 ${a} 美元，B 方案收费 ${b} 美元。`));
    });
  }

  const questions = [
    {
      q: pair('What does the crossing of the two tracks represent?', '两条轨道直线的交点表示什么？'),
      options: [pair('A pair that satisfies both equations', '同时满足两个方程的一对坐标'), pair('A pair that satisfies only A', '只满足 A 的一对坐标'), pair('The starting height of each track', '两条轨道各自的起始高度'), pair('Two different x-values with the same y-value', '同一个 y 对应的两个不同 x 值')],
      answer: 0,
      explain: pair('The same point lies on both lines. Substituting its x and y makes both equations true.', '同一个点在两条直线上。把它的横、纵坐标代入，两个方程都成立。')
    },
    {
      q: pair('At x = 6.6, A is higher. At x = 6.7, B is higher. What can you report?', 'x = 6.6 时 A 在上方，x = 6.7 时 B 在上方。能得出什么结论？'),
      options: [pair('The exact x is 6.6.', '精确的 x 是 6.6。'), pair('The crossing has 6.6 < x < 6.7.', '交点的横坐标满足 6.6 < x < 6.7。'), pair('The exact y is 6.7.', '精确的 y 是 6.7。'), pair('The crossing lies to the right of x = 6.7.', '交点在 x = 6.7 的右侧。')],
      answer: 1,
      explain: pair('The lines swap order inside this interval. The endpoints bound the crossing’s x-coordinate.', '两条线在这个区间内互换上下位置。两个端点夹住了交点的横坐标。')
    },
    {
      q: pair('What changes when you zoom in on a graph?', '放大图象时，什么会改变？'),
      options: [pair('The exact solution', '方程组的精确解'), pair('The equations', '两条直线的方程'), pair('The visible window and grid spacing in graph units', '可见范围和每格代表的单位长度'), pair('Which line lies higher at a fixed x', '在同一个 x 处哪条直线在上方')],
      answer: 2,
      explain: pair('Zooming redraws a smaller area with finer grid spacing. Both equations and their crossing stay fixed.', '放大后，图上显示的范围更小，可以画出更细的方格。方程和交点始终相同。')
    },
    {
      q: pair('After multiplying row A by 5 and row B by 4, what is B minus A?', 'A 行乘 5、B 行乘 4 后，用 B 减 A 得到什么？'),
      options: [pair('13x − 40y = −60', '13x − 40y = −60'), pair('3x − 40y = 20', '3x − 40y = 20'), pair('3x = −20', '3x = −20'), pair('3x = 20', '3x = 20')],
      answer: 3,
      explain: pair('Subtract each column. You get 8x − 5x, −20y − (−20y), and −20 − (−40). The y terms cancel.', '按列相减，得到 8x − 5x、−20y − (−20y)、−20 − (−40)。y 项抵消。')
    },
    {
      q: pair('Once x = 20/3, which y gives the exact crossing?', '已求得 x = 20/3，交点的精确纵坐标是什么？'),
      options: [pair('11/3', '11/3'), pair('3.67', '3.67'), pair('20/3', '20/3'), pair('10/3', '10/3')],
      answer: 0,
      explain: pair('Use A: (20/3) ÷ 4 + 2 = 5/3 + 6/3 = 11/3. The decimal 3.67 is rounded.', '代入 A，得到 (20/3) ÷ 4 + 2 = 5/3 + 6/3 = 11/3。3.67 是近似值。')
    },
    {
      q: pair('At the rounded pair (6.67, 3.67), A predicts y = 3.6675. What is A’s residual?', '用近似坐标 (6.67, 3.67) 检验时，A 算出的 y 是 3.6675。A 的残差是多少？'),
      options: [pair('−0.0025', '−0.0025'), pair('+0.0025', '+0.0025'), pair('0', '0'), pair('+0.025', '+0.025')],
      answer: 1,
      explain: pair('Subtract the predicted y from the chosen y. The difference 3.67 − 3.6675 = +0.0025 places the point just above A.', '用所选的 y 减去算出的 y。3.67 − 3.6675 = +0.0025，说明这个点略高于 A。')
    },
    {
      q: pair('B moves up by the same amount in both comparison plots. Which crossing moves farther sideways?', '比较图中的 B 都抬高相同的距离，哪一个交点横移得更远？'),
      options: [pair('The steeper crossing', '大角度的交点'), pair('Both move the same distance.', '横移距离相同。'), pair('The shallow crossing', '小角度的交点'), pair('Neither crossing moves.', '两个交点都不动。')],
      answer: 2,
      explain: pair('When slopes are close, the vertical distance between the lines changes slowly as x changes. Lifting one line by the same amount moves the crossing farther sideways.', '斜率越接近，直线间的竖直间距随 x 变化得越慢。同样的抬高量会让交点横移得更远。')
    },
    {
      q: pair('Two bike rentals cost 4 + 3x and 6 + 2x dollars for x hours. What does the crossing (2, 10) tell you?', '租自行车 x 小时，两种方案分别收费 4 + 3x 和 6 + 2x 美元。交点 (2, 10) 表示什么？'),
      options: [pair('Both cost $2 for 10 hours.', '租 10 小时，两种方案都收费 2 美元。'), pair('Only the first costs $10 for 2 hours.', '租 2 小时，只有第一种方案收费 10 美元。'), pair('Both cost $10 to start.', '两种方案的起租费都是 10 美元。'), pair('Both cost $10 for 2 hours.', '租 2 小时，两种方案都收费 10 美元。')],
      answer: 3,
      explain: pair('Here x is the number of hours and y is the cost. Both expressions give 10 when x = 2.', '这里 x 是租用时长，y 是费用。把 x = 2 代入两个式子，结果都是 10。')
    }
  ];

  const readings = items => items.flatMap(item => [[item.en, 'en'], [item.zh, 'zh']]);
  const photo = document.querySelector('.field-photo img');
  const photoAlt = photo.alt;
  Lab.readAll(() => {
    const extraText = document.querySelectorAll('main label [data-zh], main button[data-zh], main summary[data-zh], main a[data-zh], .tile-row strong[data-zh], #plot-keys');
    const controls = [...extraText].map(el => pair(el.dataset.en, el.dataset.zh));
    const places = [...document.querySelectorAll('[data-precision][data-aria-zh]')].map(el => pair(el.dataset.ariaEn, el.dataset.ariaZh));
    const fullScreen = [pair('Full screen', '全屏'), pair('Exit full screen', '退出全屏')];
    return readings([...messages, ...controls, ...places, ...fullScreen, pair(photoAlt, photo.dataset.altZh)]);
  });
  if (Lab.collectAll) {
    const quizUI = [Lab.UI.right, Lab.UI.wrong, Lab.UI.nextQ, Lab.UI.again];
    const quizTexts = questions.flatMap(({ q, options, explain, answer }) => [
      q, ...options, explain,
      pair(Lab.UI.wrong.en + options[answer].en, Lab.UI.wrong.zh + options[answer].zh)
    ]);
    Lab.registerPool(readings([...quizUI, ...quizTexts]));
    Lab.readAll(() => [...document.querySelectorAll('main details')].flatMap(detail => {
      const wasOpen = detail.open;
      detail.open = true;
      try { return Lab.blockTexts(detail); }
      finally { detail.open = wasOpen; }
    }));
  }

  function wireQuiz() {
    const quiz = $('quiz');
    const start = $('start-quiz');
    start.addEventListener('click', () => {
      start.hidden = true;
      quiz.hidden = false;
      Lab.quiz(quiz, questions, { count: questions.length });
      quiz.querySelector('.qtext').tabIndex = -1;
      const feedback = quiz.querySelector('.feedback');
      feedback.setAttribute('role', 'status');
      quiz.querySelector('.qtext').focus();
    });
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt')) quiz.querySelector('.qnext').focus({ preventScroll: true });
      if (event.target.closest('.qnext')) quiz.querySelector('.qtext').focus();
    });
  }

  Lab.ready(() => {
    wireMainPlot();
    wireReadouts();
    document.querySelectorAll('button[data-readout]').forEach(button => {
      button.addEventListener('click', () => button.after($('speech-status')), { capture: true });
    });
    document.querySelectorAll('main output[data-noread]').forEach(output => output.setAttribute('aria-live', 'off'));
    ['multiple-a', 'multiple-b'].forEach(id => $(id).addEventListener('input', renderTiles));
    $('match').addEventListener('click', () => {
      $('multiple-a').value = 5;
      $('multiple-b').value = 4;
      renderTiles();
    });
    document.querySelector('.precision-options').addEventListener('click', event => {
      const button = event.target.closest('[data-precision]');
      if (!button) return;
      precision = button.dataset.precision;
      renderResiduals();
    });
    wireSensitivity();
    $('hours').addEventListener('input', renderRental);
    const resize = new ResizeObserver(entries => {
      entries.forEach(({ target }) => {
        if (target === mainPlot.element && !tourFrame) drawMain();
        else if (target === equationPlot.element) drawElimination();
        else if (target === residualPlot.element) drawResidualPlot();
      });
      if (entries.some(({ target }) => comparison.some(plot => plot.element === target))) drawSensitivity();
    });
    [mainPlot, equationPlot, residualPlot, ...comparison].forEach(({ element }) => resize.observe(element));
    const redrawMiniatures = () => { drawElimination(); drawResidualPlot(); drawSensitivity(); };
    window.addEventListener('labtheme', redrawMiniatures);
    scheme.addEventListener('change', redrawMiniatures);
    document.fonts?.ready.then(() => { drawMain(); redrawMiniatures(); });
    wireQuiz();
  });

  const ariaLabels = [...document.querySelectorAll('[data-aria-zh]')];
  ariaLabels.forEach(el => { el.dataset.ariaEn = el.getAttribute('aria-label'); });
  Lab.onLang(() => {
    ariaLabels.forEach(el => el.setAttribute('aria-label', L(pair(el.dataset.ariaEn, el.dataset.ariaZh))));
    photo.alt = L(pair(photoAlt, photo.dataset.altZh));
    document.title = `${L(pair('A Crossing Hidden Between Grid Lines', '藏在方格线之间的交点'))} · ${L(Lab.UI.home)}`;
    const voice = document.querySelector('.lab-voice');
    const theme = document.querySelector('.lab-theme');
    if (voice) voice.setAttribute('aria-label', L(pair('Read-aloud voice', '朗读声音')));
    if (theme) {
      theme.title = L(Lab.UI.theme);
      theme.setAttribute('aria-label', theme.title);
    }
    text('speech-status', '');
    updateTourButton();
    zoomOutput();
    renderMarkers();
    renderTiles();
    renderResiduals();
    drawSensitivity();
    renderRental();
    if (!tourFrame) drawMain();
  });
})();
