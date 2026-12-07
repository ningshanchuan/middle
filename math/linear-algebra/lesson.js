(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const art = window.LinearPond;
  const { identity, colors, apply, multiply, mix, circle, line, frame, grid, arrow, koi, lily, tile } = art;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const pair = (en, zh) => ({ en, zh });
  const reading = texts => texts.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  const number = n => String(Number(n.toFixed(2))).replace('-', '−');
  const coordinate = point => `(${point.map(number).join(', ')})`;
  const set = (id, value) => {
    const node = $(id);
    if (node.textContent !== String(value)) node.textContent = value;
  };
  const localize = (id, value) => set(id, L(value));
  const click = (selector, action) => $$(selector).forEach(node => node.addEventListener('click', () => action(node)));
  const degrees = n => n * Math.PI / 180;
  const turn = angle => [Math.cos(angle), Math.sin(angle), -Math.sin(angle), Math.cos(angle)];
  const ease = t => t * t * (3 - 2 * t);
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const moves = {
    rotate: [0, 1, -1, 0], shear: [1, 0, 1, 1], scale: [2, 0, 0, 1],
    reflect: [-1, 0, 0, 1], squash: [1, 0, 0, 0]
  };
  const text = {
    pause: pair('Pause demo', '暂停演示'),
    play: pair('Play demo', '播放演示'),
    step: pair('Next demo move', '演示下一个动作'),
    flip: pair('Flipped', '朝向翻转'),
    keep: pair('Same orientation', '朝向不变'),
    flat: pair('Flat', '压平'),
    base: pair('base 1', '底 1'),
    height: pair('height 1', '高 1'),
    orderSwap: pair('The finishes differ. The stretch always pulls sideways.', '两个终点不同。拉宽总是沿水平方向。'),
    orderSame: pair('The finishes match. Both dimensions double in either order.', '两个终点重合。无论顺序怎样，横竖都放大一倍。'),
    orderFirst: pair('Turn → widen', '先转 → 再拉宽'),
    orderSecond: pair('Widen → turn', '先拉宽 → 再转'),
    orderUniformFirst: pair('Turn → double', '先转 → 再放大'),
    orderUniformSecond: pair('Double → turn', '先放大 → 再转'),
    huntNear: pair('The arrows are close. Nudge the angle a little more.', '两支箭头快要共线了。再微调几度试试。'),
    huntFound: pair('★ Same line! Follow that line in both directions.', '★ 两支箭头共线！沿着这条直线往两头试试。'),
    huntFinished: pair('★ You found every matching line for this move.', '★ 这个变换的共线方向都找到了。'),
    huntRotate: pair('A quarter turn sends every arrow sideways. No arrow keeps its line.', '转四分之一圈，每支箭头都转到垂直方向。没有箭头留在原直线上。'),
    huntRevealTwo: pair('The two gold lines match. Try aiming along 0° and 90°.', '两条金线就是共线方向。试着对准 0° 和 90°。'),
    huntRevealOne: pair('One line matches. Try 0° to see the horizontal arrow stay put.', '只有一条直线符合。试试 0°，看看水平箭头怎样留在原处。'),
    huntGeneric: pair('Turn the solid arrow slowly. Watch for the two arrows to line up.', '慢慢转动实线箭头，留意两支箭头什么时候共线。'),
    hideHunt: pair('Hide matching lines', '收起共线方向'),
    showHunt: pair('Show matching lines', '标出共线方向'),
    commonsAlt: pair('Two sides of a pink parallelogram meet at the origin', '粉色平行四边形的两条边在原点相交'),
    nineAlt: pair('The cover of a 1776 edition of The Nine Chapters', '1776 年刻本《九章算术》的封面'),
    cayleyAlt: pair('A historical photograph of Arthur Cayley', '阿瑟·凯莱的历史照片'),
    neuralLink: pair('Explore neural networks →', '探索神经网络 →'),
    videoGrid: pair('Play on YouTube: How two arrows move a grid (English)', '在 YouTube 播放：两支箭头怎样带动网格（英语）'),
    videoArea: pair('Play on YouTube: Stretching and squashing area (English)', '在 YouTube 播放：方格面积怎样变化（英语）')
  };

  function canvasLabel(ctx, value, x, y) {
    ctx.save();
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#0b1d2d';
    ctx.lineWidth = 4;
    ctx.strokeText(value, x, y);
    ctx.fillStyle = colors.foam;
    ctx.fillText(value, x, y);
    ctx.restore();
  }

  function onFirstView(canvas, play) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      play();
    }, { threshold: .4 });
    observer.observe(canvas);
    return () => observer.disconnect();
  }
  function scene(id, draw) {
    const canvas = $(id);
    let request = 0;
    const refresh = () => {
      if (request) return;
      request = requestAnimationFrame(() => { request = 0; draw(canvas); });
    };
    new ResizeObserver(refresh).observe(canvas);
    return { canvas, refresh };
  }

  function animation() {
    let id = 0;
    return (duration, draw) => {
      cancelAnimationFrame(id);
      if (!duration || reducedMotion.matches) { draw(1); return; }
      const start = performance.now();
      const step = now => {
        const t = reducedMotion.matches ? 1 : clamp((now - start) / duration, 0, 1);
        draw(t);
        if (t < 1) id = requestAnimationFrame(step);
      };
      id = requestAnimationFrame(step);
    };
  }

  function mountGrid() {
    const handles = [$('#handle-right'), $('#handle-up')];
    const selectArrow = $('#grid-arrow'), selectMove = $('#grid-preset');
    const animate = animation();
    const fish = [[[-1.52, .88], 1.34, 1], [[.8, -1.25], .87, .86], [[-1.26, -1.44], .58, .77]];
    const pads = [[[-2.04, -2.04], .45], [[-1.47, -2.32], .22], [[1.86, 1.73], .4], [[2.34, 1.9], .23]];
    const corners = ([x, y], w, h) => [[-w, -h], [-w, h], [w, -h], [w, h]].map(([a, b]) => [x + a, y + b]);
    const bounds = [...fish.flatMap(([p, r]) => corners(p, r * 1.07, r * .5)),
      ...pads.flatMap(([p, r]) => corners(p, r, r)), [1, 1]];
    const determinant = ([a, c, b, d]) => a * d - b * c;
    const demoMoves = [
      t => turn(ease(t) * Math.PI / 2),
      t => mix(moves.rotate, [1, 0, .8, 1], ease(t)),
      t => mix([1, 0, .8, 1], moves.squash, ease(t)),
      t => mix(moves.squash, moves.reflect, ease(t)),
      t => mix(moves.reflect, identity, ease(t))
    ];
    let target = identity, display = identity, chart, playing = !reducedMotion.matches;
    let onScreen = false, demoFrame = 0, previousTime = 0, elapsed = 0, demoStep = 0;

    const pond = scene('#grid-canvas', canvas => {
      const extent = Math.max(3.12, ...bounds.flatMap(p => apply(display, p).map(n => Math.abs(n) + .47)));
      chart = frame(canvas, extent * 2);
      if (!chart) return;
      const { ctx, map, width, height } = chart;
      grid(chart, identity, 'ghost');
      grid(chart, display, 'moved');
      art.ripples(chart, display);
      pads.forEach(([p, r]) => lily(chart, p, display, r));
      fish.forEach(([p, size, opacity]) => koi(chart, p, display, size, opacity));
      tile(chart, display);
      const origin = map([0, 0]);
      const tips = [map([1, 0], display), map([0, 1], display)];
      arrow(ctx, origin, tips[0], colors.mint, 3.4);
      arrow(ctx, origin, tips[1], colors.peach, 3.1, [6, 5]);
      circle(ctx, ...origin, 5, '#173540', colors.foam, 1.8);
      const hit = tips.map(([x, y]) => [clamp(x, 27, width - 27), clamp(y, 27, height - 27)]);
      if (Math.abs(hit[0][0] - hit[1][0]) < 48 && Math.abs(hit[0][1] - hit[1][1]) < 48) {
        // Keep both controls reachable when the arrow tips cross or coincide.
        const axis = Math.abs(hit[0][0] - hit[1][0]) >= Math.abs(hit[0][1] - hit[1][1]) ? 0 : 1;
        const edge = (axis ? height : width) - 27;
        const low = clamp((hit[0][axis] + hit[1][axis]) / 2 - 25, 27, edge - 50);
        const first = hit[0][axis] <= hit[1][axis] ? 0 : 1;
        hit[first][axis] = low;
        hit[1 - first][axis] = low + 50;
      }
      handles.forEach((handle, i) => {
        const [x, y] = tips[i], [ux, uy] = hit[i];
        if (x !== ux || y !== uy) line(ctx, [[x, y], [ux, uy]], i ? colors.peach : colors.mint, 1.2, [2, 3]);
        handle.style.transform = `translate(${ux}px, ${uy}px)`;
        handle.style.opacity = '1';
      });
    });

    function update(matrix = target, describe = true) {
      const det = Number(determinant(matrix).toFixed(2));
      set('#tile-area', number(Math.abs(det)));
      set('#tile-det', (det > 0 ? '+' : '') + number(det));
      localize('#tile-sign', det < 0 ? text.flip : det > 0 ? text.keep : text.flat);
      const [a, c, b, d] = matrix;
      $$('#grid-matrix span').forEach((slot, i) => {
        const value = number([a, b, c, d][i]);
        if (slot.textContent !== value) slot.textContent = value;
      });
      if (describe) {
        const right = coordinate([a, c]), up = coordinate([b, d]);
        localize('#grid-a11y', pair(`Solid tip ${right}. Dashed tip ${up}.`, `实线箭头尖端 ${right}。虚线箭头尖端 ${up}。`));
      }
    }

    const updatePlay = () => localize('#grid-play', reducedMotion.matches ? text.step : playing ? text.pause : text.play);
    function pause() {
      if (!playing) return;
      cancelAnimationFrame(demoFrame);
      demoFrame = previousTime = 0;
      playing = false;
      target = display.slice();
      update(target);
      updatePlay();
    }
    function runDemo(now) {
      if (previousTime) elapsed += Math.min(now - previousTime, 50);
      previousTime = now;
      const stepTime = 2200;
      const index = Math.floor(elapsed / stepTime) % demoMoves.length;
      display = demoMoves[index](clamp((elapsed % stepTime - 170) / 1540, 0, 1));
      pond.refresh();
      update(display, false);
      demoFrame = requestAnimationFrame(runDemo);
    }
    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (!onScreen) {
        cancelAnimationFrame(demoFrame);
        demoFrame = previousTime = 0;
      } else if (playing && !demoFrame) {
        demoFrame = requestAnimationFrame(runDemo);
      }
    });
    visibility.observe(pond.canvas);

    function change(matrix, duration = 420, quarter = false) {
      const from = quarter ? identity : display;
      target = matrix;
      animate(duration, t => {
        display = t === 1 ? target : quarter ? turn(ease(t) * Math.PI / 2) : mix(from, target, ease(t));
        pond.refresh();
      });
      update();
    }

    function moveTip(arrowIndex, value, byKey = false) {
      const snapped = value.map(n => clamp(Math.round(n * 4) / 4, -2, 2));
      const index = arrowIndex * 2;
      if (target[index] === snapped[0] && target[index + 1] === snapped[1]) return;
      const matrix = target.slice();
      matrix.splice(index, 2, ...snapped);
      selectMove.value = '';
      change(matrix, byKey ? 100 : 65);
      if (byKey) set('#grid-key-status', $('#grid-a11y').textContent);
    }
    function nudge(arrowIndex, x, y) {
      pause();
      const index = arrowIndex * 2;
      moveTip(arrowIndex, [target[index] + x / 2, target[index + 1] + y / 2], true);
    }
    const keys = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
    handles.forEach((handle, i) => {
      let pointer = null;
      handle.addEventListener('focus', pause);
      handle.addEventListener('pointerdown', event => {
        if (!chart || event.button !== 0 || pointer) return;
        pause();
        change(display, 0);
        pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, unit: chart.unit, tip: target.slice(i * 2, i * 2 + 2) };
        handle.setPointerCapture(event.pointerId);
        handle.dataset.drag = 'true';
        selectArrow.value = String(i);
      });
      handle.addEventListener('pointermove', event => {
        if (pointer?.id !== event.pointerId) return;
        moveTip(i, [pointer.tip[0] + (event.clientX - pointer.x) / pointer.unit, pointer.tip[1] - (event.clientY - pointer.y) / pointer.unit]);
      });
      handle.addEventListener('lostpointercapture', () => { pointer = null; delete handle.dataset.drag; });
      handle.addEventListener('keydown', event => {
        if (!Object.hasOwn(keys, event.key)) return;
        event.preventDefault();
        selectArrow.value = String(i);
        nudge(i, ...keys[event.key]);
      });
    });
    selectMove.addEventListener('change', () => {
      pause();
      const id = selectMove.value;
      if (id) change(moves[id], 460, id === 'rotate');
    });
    click('[data-nudge]', button => nudge(+selectArrow.value, ...button.dataset.nudge.split(',').map(Number)));
    click('#grid-reset', () => {
      pause();
      demoStep = 0;
      selectArrow.value = '0';
      selectMove.value = '';
      change(identity);
    });
    click('#grid-play', () => {
      if (playing) { pause(); return; }
      animate(0, () => {});
      selectMove.value = '';
      if (reducedMotion.matches) {
        change(demoMoves[demoStep](1), 0);
        demoStep = (demoStep + 1) % demoMoves.length;
        return;
      }
      elapsed = 0;
      playing = true;
      updatePlay();
      if (onScreen) demoFrame = requestAnimationFrame(runDemo);
    });
    reducedMotion.addEventListener('change', event => {
      if (event.matches) pause();
      updatePlay();
    });
    Lab.onLang(() => {
      set('#grid-key-status', '');
      update(playing ? display : target);
      updatePlay();
    });
    pond.refresh();
  }

  function mountTileDemos() {
    const slide = $('#area-slide'), height = $('#squash-height');
    const area = scene('#area-canvas', canvas => {
      const f = frame(canvas, 2.7, [.45, .75]);
      if (!f) return;
      const { ctx, map } = f;
      const outline = [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]];
      line(ctx, outline.map(p => map(p)), '#d3dfd8ba', 1.4, [4, 4]);
      tile(f, [1, 0, Number(slide.value), 1]);
      line(ctx, [map([-1.18, 0]), map([-1.18, 1])], colors.foam, 1.5);
      line(ctx, [map([-1.24, 0]), map([-1.12, 0])], colors.foam, 1.5);
      line(ctx, [map([-1.24, 1]), map([-1.12, 1])], colors.foam, 1.5);
      line(ctx, [map([0, 0]), map([1, 0])], colors.mint, 3);
      canvasLabel(ctx, L(text.height), ...map([-1.18, 1.27]));
      canvasLabel(ctx, L(text.base), ...map([.5, -.25]));
    });
    const squash = scene('#squash-canvas', canvas => {
      const f = frame(canvas, 3.1);
      if (!f) return;
      const { ctx, map } = f;
      line(ctx, [map([-8, 0]), map([8, 0])], '#a3d4c4a0', 1.8);
      line(ctx, [map([1, -1]), map([1, 1])], '#c9e5db', 1.25, [3, 4]);
      canvasLabel(ctx, 'y = 0', ...map([-.65, -.2]));
      for (const [y, color, radius] of [[1, colors.mint, 8], [-1, colors.peach, 4]]) {
        const start = map([1, y]), end = map([1, y * Number(height.value) / 100]);
        circle(ctx, ...start, 6, null, color, 1.4);
        circle(ctx, ...end, radius, color, '#163442', 1);
        canvasLabel(ctx, `(1, ${number(y)})`, ...map([.35, y]));
      }
    });
    function update() {
      set('#area-value', number(Number(slide.value)));
      set('#squash-value', height.value + '%');
      height.setAttribute('aria-valuetext', L(pair(`${height.value} percent`, `百分之 ${height.value}`)));
      area.refresh();
      squash.refresh();
    }
    slide.addEventListener('input', update);
    height.addEventListener('input', update);
    Lab.onLang(update);
  }
  function mountRoute() {
    const first = [2, 1], second = [-1, 2], start = [0, 0];
    const slider = $('#route-scale');
    const animate = animation();
    let factor = 1, phase = 0;
    const finish = () => [first[0] + second[0] * factor, first[1] + second[1] * factor];
    const route = scene('#route-canvas', canvas => {
      const f = frame(canvas, 9.8, [.35, .60]);
      if (!f) return;
      const { ctx, map } = f;
      grid(f);
      lily(f, [-1.25, -1.15], identity, .45);
      lily(f, [-1.42, .04], identity, .24);
      const end = finish();
      const at = phase <= 1 ? mix(start, first, phase) : mix(first, end, phase - 1);
      arrow(ctx, map(start), map(end), colors.gold, 2.3, [2, 5]);
      arrow(ctx, map(start), map(first), colors.mint);
      arrow(ctx, map(first), map(end), colors.peach, 3, [6, 5]);
      circle(ctx, ...map(start), 4, colors.foam);
      circle(ctx, ...map(end), 10, null, colors.gold, 1.5);
      const [x0, y0] = map(start), [x1, y1] = map(first), [x2, y2] = map(end);
      canvasLabel(ctx, 'O', x0 - 13, y0 + 15);
      canvasLabel(ctx, factor === 0 ? 'A/B' : 'A', x1 + 20, y1 - 8);
      if (factor !== 0) canvasLabel(ctx, 'B', x2 + 12, y2 + 15);
      koi(f, at, identity, .56);
    });
    function update() {
      set('#route-factor', `${number(factor)}×`);
      slider.setAttribute('aria-valuetext', L(pair(`${number(factor)} times`, `${number(factor)} 倍`)));
      set('#route-coordinates', coordinate(finish()));
    }
    function play() {
      animate(1180, t => {
        phase = t < .48 ? ease(t / .48) : 1 + ease((t - .48) / .52);
        route.refresh();
      });
    }
    const cancelIntro = onFirstView(route.canvas, play);
    slider.addEventListener('input', () => {
      cancelIntro();
      factor = Number(slider.value);
      animate(0, () => { phase = 2; route.refresh(); });
      update();
    });
    click('#route-replay', () => { cancelIntro(); play(); });
    click('#route-reset', () => {
      cancelIntro();
      slider.value = '1';
      factor = 1;
      animate(0, () => { phase = 0; route.refresh(); });
      update();
    });
    Lab.onLang(update);
    route.refresh();
  }

  function mountOrder() {
    const rotate = moves.rotate, nose = [1, 1];
    const uniform = $('#order-uniform');
    const animate = animation();
    let reversed = false, matrix = identity;
    const stretch = () => [2, 0, 0, uniform.checked ? 2 : 1];
    const result = reverse => reverse ? multiply(rotate, stretch()) : multiply(stretch(), rotate);
    const demo = scene('#order-canvas', canvas => {
      const f = frame(canvas, 6.25, [.59, .61]);
      if (!f) return;
      const { ctx, map } = f;
      grid(f);
      koi(f, [.605, 1], identity, .5, .27);
      const end = apply(result(!reversed), nose);
      circle(ctx, ...map(end), 10, '#0b1d2d', colors.foam, 1.6);
      const now = apply(matrix, nose);
      line(ctx, [map([0, 0]), map(now)], '#b3dfd175', 1.5, [3, 4]);
      koi(f, [.605, 1], matrix, .5);
      circle(ctx, ...map(now), 4.5, colors.gold);
      circle(ctx, ...map([0, 0]), 4, colors.mint);
    });
    function update() {
      const order = uniform.checked ? (reversed ? text.orderUniformSecond : text.orderUniformFirst) : (reversed ? text.orderSecond : text.orderFirst);
      localize('#order-steps', order);
      localize('#order-feedback', uniform.checked ? text.orderSame : text.orderSwap);
      set('#order-coordinates', coordinate(apply(result(reversed), nose)));
    }
    function play() {
      function partial(isTurn, t) { return isTurn ? turn(t * Math.PI / 2) : mix(identity, stretch(), t); }
      update();
      animate(1250, t => {
        matrix = t < .49 ? partial(!reversed, ease(t / .49)) : multiply(partial(reversed, ease((t - .49) / .51)), partial(!reversed, 1));
        demo.refresh();
      });
    }
    const cancelIntro = onFirstView(demo.canvas, play);
    click('#order-swap', () => { cancelIntro(); reversed = !reversed; play(); });
    click('#order-replay', () => { cancelIntro(); play(); });
    click('#order-reset', () => {
      cancelIntro();
      uniform.checked = false;
      reversed = false;
      play();
    });
    uniform.addEventListener('change', () => { cancelIntro(); play(); });
    Lab.onLang(update);
    demo.refresh();
  }

  function mountHunt() {
    const maps = {
      stretch: { matrix: [2, 0, 0, .5], solutions: [0, 90] },
      shear: { matrix: moves.shear, solutions: [0] },
      reflect: { matrix: moves.reflect, solutions: [0, 90] },
      rotate: { matrix: moves.rotate, solutions: [] }
    };
    const aim = $('#probe-angle');
    const select = $('#hunt-move');
    const reveal = $('#hunt-reveal');
    const found = new Set();
    let mode = 'stretch', angle = 32, showLines = false;
    const vector = () => [Math.cos(degrees(angle)) * 1.44, Math.sin(degrees(angle)) * 1.44];
    const hunt = scene('#hunt-canvas', canvas => {
      const f = frame(canvas, 7.65);
      if (!f) return;
      const { ctx, map, unit } = f;
      const { matrix, solutions } = maps[mode];
      grid(f, identity, 'ghost');
      grid(f, matrix, 'moved');
      const zero = map([0, 0]);
      circle(ctx, ...zero, 1.44 * unit, null, '#c8e9e36f', 1.25);
      solutions.filter(a => found.has(a) || showLines).forEach(a => {
        const end = [Math.cos(degrees(a)) * 9, Math.sin(degrees(a)) * 9];
        line(ctx, [map(end.map(n => -n)), map(end)], colors.gold, 1.6, [3, 6]);
      });
      const v = vector(), w = apply(matrix, v);
      arrow(ctx, zero, map(w), colors.peach, 5, [5, 5]);
      arrow(ctx, zero, map(v), colors.mint, 2.4);
      circle(ctx, ...map(w), 7, null, colors.peach, 1.4);
      circle(ctx, ...zero, 4.5, colors.foam);
    });
    function update() {
      const { solutions } = maps[mode];
      const lineAngle = angle % 180;
      const matched = solutions.includes(lineAngle);
      if (matched) found.add(lineAngle);
      const near = solutions.some(a => {
        const distance = Math.abs(lineAngle - a);
        return Math.min(distance, 180 - distance) <= 8;
      });
      let note = text.huntGeneric;
      if (!solutions.length) note = text.huntRotate;
      else if (matched) note = found.size === solutions.length ? text.huntFinished : text.huntFound;
      else if (showLines) note = solutions.length === 1 ? text.huntRevealOne : text.huntRevealTwo;
      else if (near) note = text.huntNear;
      localize('#hunt-feedback', note);
      $('#hunt-feedback').dataset.star = String(matched);
      set('#hunt-count', `${found.size} / ${solutions.length}`);
      set('#probe-degrees', `${angle}°`);
      aim.setAttribute('aria-valuetext', L(pair(`${angle} degrees`, `${angle} 度`)));
      reveal.disabled = !solutions.length;
      reveal.setAttribute('aria-pressed', String(showLines));
      localize('#hunt-reveal', showLines ? text.hideHunt : text.showHunt);
      hunt.refresh();
    }
    function resetAngle() {
      angle = 32;
      aim.value = '32';
      showLines = false;
      found.clear();
      update();
    }
    aim.addEventListener('input', () => { angle = Number(aim.value); update(); });
    select.addEventListener('change', () => { mode = select.value; resetAngle(); });
    click('#hunt-reveal', () => { showLines = !showLines; update(); });
    click('#hunt-reset', () => { select.value = mode = 'stretch'; resetAngle(); });
    Lab.onLang(update);
  }
  const apps = {
    sprite: {
      settings: [0, 360, 0], unit: '°',
      goal: pair('Turn the game fish toward the target above it.', '拖动滑块，把小鱼转向上方的靶心。'),
      label: pair('Sprite angle', '角色角度'),
      caption: pair('Guide the bright nose into the target ring.', '沿着圆轨道，把鱼鼻尖转进靶心。'),
      title: pair('Every point on the sprite turns', '角色身上的每一点一起转'),
      why: pair('A sprite is a small game character image. A rotation matrix turns every point through the same angle.', '游戏角色的小图叫精灵图。旋转矩阵会把它的每个点转过相同的角度。'),
      example: pair('At 90°, a point one step to the right lands one step above. Its distance from the center stays the same.', '转 90° 时，中心右边一格的点会转到中心上方一格。它离中心的距离没变。'),
      hit: value => Math.abs(value - 90) <= 7,
      win: pair('★ Target hit! The nose stays the same distance from the center.', '★ 命中！鼻尖到中心的距离一直没变。')
    },
    model: {
      settings: [0, 360, 25], unit: '°',
      goal: pair('Spin the block until the striped face looks like a line.', '转动方块，试着把条纹面转成一条线。'),
      label: pair('Model angle', '模型角度'),
      caption: pair('Follow the solid outline around the striped face as the block spins.', '方块转动时，盯住条纹面周围的实线。'),
      title: pair('A screen shows a flat view', '屏幕显示的是平面图'),
      why: pair('A 3 × 3 matrix rotates the block’s 3D points. A projection gives them positions on a flat screen.', '三行三列的矩阵转动方块上的三维点。投影把这些点放到平面屏幕上。'),
      example: pair('At 90°, this striped face is edge-on. The model still has the same shape in 3D.', '转到 90° 时，你正对条纹面的侧边。方块的三维形状没有变。'),
      hit: value => Math.abs(value % 180 - 90) <= 5,
      win: pair('★ The striped face is almost edge-on.', '★ 条纹面快缩成一条线了。')
    },
    filter: {
      settings: [0, 200, 100], unit: '%',
      goal: pair('Slide the blue component down to zero. Compare the two rows.', '把蓝色分量调到零，比较上下两排色块。'),
      label: pair('Blue in the filtered row', '下排的蓝色比例'),
      caption: pair('The original colors sit above the dotted line. The filtered colors appear below.', '虚线上面是原色，下面是加了滤镜的颜色。'),
      title: pair('A matrix can change color values', '矩阵可以改变颜色分量'),
      why: pair('The matrix scales the blue value of each pixel, a tiny dot in the image. Red and green stay fixed.', '图像上的小点叫像素。这个矩阵只调节每个像素的蓝色，红色和绿色不变。'),
      example: pair('The first swatch starts with blue 91. At 200%, it reads 182. Values above 255 stop at 255.', '第一块原来的蓝色分量是 91。调到 200% 就变成 182。最大值是 255。'),
      hit: value => value === 0,
      win: pair('★ Blue is zero. Red and green still make a range of colors.', '★ 蓝色分量归零。红色和绿色还能调出好几种颜色。')
    },
    ai: {
      settings: [0, 8, 2], unit: '',
      goal: pair('Raise the top input until the bottom output reaches zero.', '调大左上方的输入，直到右下方的输出为零。'),
      label: pair('Top input', '左上方的输入值'),
      caption: pair('Two inputs sit at left. Follow the dashed connection to the bottom output.', '两个输入在左边。沿虚线找到右下方的输出。'),
      title: pair('A layer mixes numbers, then applies a cutoff', '一层网络先混合数字，再把负数归零'),
      why: pair('A layer is one step in a neural network. A matrix mixes its inputs. A cutoff changes negative results to zero.', '一层就是神经网络中的一个运算步骤。矩阵先混合输入，再把结果中的负数归零。'),
      example: pair('With inputs 5 and 4, the top output is 5 + 4 = 9. The bottom starts at 4 − 5 = −1 and becomes 0.', '输入 5 和 4 时，上方输出 5 + 4 = 9。下方先算 4 − 5 = −1，再把结果改成 0。'),
      hit: value => value >= 4,
      win: pair('★ The bottom output reached zero. This node subtracts the top input from 4.', '★ 右下方的输出达到零了。这一路先用 4 减去左上方的输入。')
    }
  };
  const aiInputs = value => [value, 4];
  const aiOutputs = value => apply([1, -1, 1, 1], aiInputs(value)).map(n => Math.max(0, n));
  const aiReading = value => {
    const [first, second] = aiOutputs(value);
    return pair(`Top output: ${first}. Bottom output: ${second}.`, `上方输出 ${first}，下方输出 ${second}。`);
  };
  const blue = (channel, percent) => Math.min(255, Math.round(channel * percent / 100));
  const filterReading = value => pair(`First swatch’s blue: 91 → ${blue(91, value)} out of 255.`, `第一块的蓝色分量从 91 变为 ${blue(91, value)}，满值为 255。`);
  const appValue = (app, value) => app.unit === '°' ? pair(`${value} degrees`, `${value} 度`) :
    app.unit === '%' ? pair(`${value} percent`, `百分之 ${value}`) : pair(String(value), String(value));

  function mountApps() {
    const slider = $('#app-control');
    const pick = $('#app-picks');
    const link = $('#neural-link');
    const network = window.LAB_CATALOG?.find(subject => subject.id === 'cs')?.topics?.find(topic => topic.id === 'neural-networks');
    if (network && !network.soon) {
      link.href = '../cs/neural-networks.html';
      link.dataset.en = text.neuralLink.en;
      link.dataset.zh = text.neuralLink.zh;
      Lab.translate(link.parentElement);
    }
    let mode = 'sprite', won = false;
    const modelPoints = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]];
    const modelEdges = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
    const swatches = [[224, 110, 91], [255, 198, 94], [74, 184, 148], [84, 133, 201], [177, 122, 224], [239, 232, 192]];

    function model(f, angle) {
      const { ctx, map } = f, cos = Math.cos(angle), sin = Math.sin(angle);
      const project = ([x, y, z]) => {
        const depth = -x * sin + z * cos;
        return map([x * cos + z * sin, y * .94 - depth * .34]);
      };
      const vertices = modelPoints.map(project);
      art.polygon(ctx, [4, 5, 6, 7].map(i => vertices[i]), '#f8b98540', colors.gold, 2);
      modelEdges.forEach(([a, b], i) => line(ctx, [vertices[a], vertices[b]], i >= 4 && i < 8 ? colors.gold : colors.mint, 2, i < 4 ? [5, 6] : []));
      for (let i = -.6; i < .7; i += .4) line(ctx, [project([i, -1, 1]), project([i, 1, 1])], colors.gold, 1.3);
      vertices.forEach(point => circle(ctx, ...point, 3, colors.foam));
    }

    function filter(f, percent) {
      const { ctx, height, width } = f;
      const step = Math.min((width - 32) / swatches.length, 68);
      const row = Math.min(63, height * .23), x0 = (width - step * swatches.length) / 2;
      line(ctx, [[x0, height / 2], [width - x0, height / 2]], colors.foam, 1, [4, 6]);
      swatches.forEach(([r, g, b], i) => {
        const x = x0 + i * step + 2;
        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.fillRect(x, height / 2 - row - 14, step - 4, row);
        ctx.fillStyle = `rgb(${r}, ${g}, ${blue(b, percent)})`;
        ctx.fillRect(x, height / 2 + 14, step - 4, row);
      });
    }

    function networkDiagram(f, value) {
      const { ctx, height, width } = f, x = width * .26, y = height * .25;
      const inputs = [[x, y], [x, height - y]], outputs = [[width - x, y], [width - x, height - y]];
      inputs.forEach((point, i) => outputs.forEach((end, j) => {
        line(ctx, [point, end], i === 0 && j === 1 ? colors.peach : colors.mint, 1.8, i === 0 && j === 1 ? [6, 6] : []);
      }));
      const values = [...aiInputs(value), ...aiOutputs(value)];
      [...inputs, ...outputs].forEach(([cx, cy], i) => {
        circle(ctx, cx, cy, 25, '#122c3a', i < 2 ? colors.mint : colors.gold, 2);
        ctx.font = '700 17px Nunito, sans-serif';
        ctx.fillStyle = colors.foam;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(values[i], cx, cy);
      });
    }

    const demo = scene('#app-canvas', canvas => {
      const f = frame(canvas, 5.1);
      if (!f) return;
      const value = Number(slider.value), angle = degrees(value);
      if (mode === 'sprite') {
        const { ctx, map, unit } = f;
        const nose = [1.31, -.033];
        grid(f);
        circle(ctx, ...map([0, 0]), unit * Math.hypot(...nose), null, '#c1eee17e', 1.4);
        circle(ctx, ...map(nose, moves.rotate), 12, '#234751', colors.foam, 2);
        koi(f, [0, 0], identity, 1.66, .24);
        koi(f, [0, 0], turn(angle), 1.66);
        circle(ctx, ...map(nose, turn(angle)), 4, colors.gold, '#122c3a', 1);
        circle(ctx, ...map([0, 0]), 4, colors.gold);
      }
      if (mode === 'model') { grid(f); model(f, angle); }
      if (mode === 'filter') filter(f, value);
      if (mode === 'ai') networkDiagram(f, value);
    });
    function update() {
      const app = apps[mode], value = Number(slider.value);
      localize('#app-goal', app.goal);
      localize('#app-label', app.label);
      localize('#app-caption', app.caption);
      localize('#app-rule', app.title);
      localize('#app-explanation', app.why);
      localize('#app-example', app.example);
      const reading = mode === 'ai' ? aiReading(value) : mode === 'filter' ? filterReading(value) : null;
      set('#app-reading', reading ? L(reading) : '');
      set('#app-feedback', won ? L(app.win) : '');
      set('#app-status', won ? L(app.win) : '');
      demo.canvas.setAttribute('aria-describedby', reading ? 'app-reading' : 'app-goal');
      set('#app-value', value + app.unit);
      slider.setAttribute('aria-valuetext', [L(appValue(app, value)), reading && L(reading)].filter(Boolean).join('. '));
      link.hidden = mode !== 'ai';
      demo.refresh();
    }
    function initSlider() {
      const [min, max, value] = apps[mode].settings;
      won = false;
      slider.min = min;
      slider.max = max;
      slider.value = value;
      update();
    }
    pick.addEventListener('change', () => { mode = pick.value; initSlider(); });
    slider.addEventListener('input', () => {
      won ||= apps[mode].hit(Number(slider.value));
      update();
    });
    click('#app-reset', () => { initSlider(); slider.focus(); });
    initSlider();
    Lab.onLang(update);
  }
  const question = (q, options, answer, explain) => ({ q, options, answer, explain });
  const quiz = [
    question(pair('The koi swims 2 squares right, then 1 square left. Where does it finish?', '锦鲤先向右游 2 格，再向左游 1 格。它停在哪儿？'),
      [pair('1 square right of the start', '起点右边 1 格'), pair('3 squares right of the start', '起点右边 3 格'), pair('1 square left of the start', '起点左边 1 格')], 0,
      pair('The arrows go tip to tail. The second move cancels one square of the first.', '两个箭头首尾相接。第二段路抵消了第一段路的一格。')),
    question(pair('What does multiplying a movement arrow by −2 do?', '表示移动的箭头乘上 −2，会怎样？'),
      [pair('Turns it a quarter turn', '转四分之一圈'), pair('Doubles its length and reverses it', '长度翻倍，方向反过来'), pair('Shortens it by two squares', '缩短两格')], 1,
      pair('The 2 doubles its length. The minus sign reverses its direction.', '数字 2 让长度翻倍。负号让方向反过来。')),
    question(pair('What do the two columns of the pond’s matrix record?', '鱼池矩阵的两列分别记录了什么？'),
      [pair('The fish’s original length and width', '锦鲤原来的长和宽'), pair('The grid’s total number of lines', '网格的线条总数'), pair('The new coordinates of the two starting arrows', '两个起始箭头变换后的坐标')], 2,
      pair('Once you place both arrows, their combinations place every other grid point.', '只要定下这两个箭头，就能用它们组合出其他网格点。')),
    question(pair('A move has determinant −2. What happens to the gold tile?', '一次变换的行列式是 −2。金色方格会怎样？'),
      [pair('Half the area, same orientation', '面积减半，朝向不变'), pair('Twice the area, flipped', '面积翻倍，朝向翻转'), pair('Zero area', '面积变成零')], 1,
      pair('The 2 gives the area multiplier. The minus sign tells you the orientation flips.', '绝对值 2 表示面积变成两倍。负号表示朝向翻转。')),
    question(pair('Two different dots land on the same point after a squash. What did you lose?', '两个不同的点压扁后重合了。你失去了什么信息？'),
      [pair('Which starting dot made that finish', '这个终点对应的是哪个起点'), pair('The location of the shared finish', '共同终点的位置'), pair('The position of the origin', '原点的位置')], 0,
      pair('Both starts give the same output. Knowing that output leaves more than one possibility.', '两个起点给出同一个终点。只知道终点，没法确定原来的起点。')),
    question(pair('Why might swapping a turn and a sideways stretch change the finish?', '为什么交换旋转和拉宽的顺序，结果可能不同？'),
      [pair('A second move forgets the first', '第二步会把第一步忘掉'), pair('Stretching always moves the center', '拉伸总会移动中心'), pair('The stretch acts on a differently aimed shape', '拉伸时，图形的朝向可能已经不同')], 2,
      pair('The stretch always acts horizontally. A turn changes what lies along that direction.', '拉宽始终沿水平方向。旋转会改变图形在水平方向上的样子。')),
    question(pair('Which arrow could be an eigenvector for a move?', '哪种箭头可能是这次变换的特征向量？'),
      [pair('A nonzero arrow that stays on its line', '变换后仍留在原直线上的非零箭头'), pair('An arrow turned sideways', '转到垂直方向的箭头'), pair('The zero arrow', '零向量')], 0,
      pair('An eigenvector can stretch, shrink or reverse. It starts with a direction.', '特征向量可以变长、变短或反向。它原来必须有方向。')),
    question(pair('Which demo applies a matrix to red, green and blue values?', '哪个演示把矩阵用在红、绿、蓝三个颜色分量上？'),
      [pair('Rotating the 3D box', '旋转三维方盒'), pair('Turning the koi sprite', '转动游戏里的锦鲤'), pair('Applying the image filter', '给图像加滤镜')], 2,
      pair('The filter mixes or scales color channels. Here it scales the blue channel.', '滤镜可以混合或调整颜色分量。这里调节的是蓝色分量。'))
  ];

  function mountQuiz() {
    const host = $('#linear-quiz');
    Lab.quiz(host, quiz, { count: quiz.length, pool: quiz });
    const progress = $('.qtext', host);
    progress.tabIndex = -1;
    host.addEventListener('click', event => {
      if (event.target.closest('.opt')) $('.qnext', host).focus();
      if (event.target.closest('.qnext')) progress.focus();
    });
    const feedback = $('.feedback', host);
    feedback.setAttribute('role', 'status');
    $('.explain', host).id = 'quiz-why';
    $('.qnext', host).setAttribute('aria-describedby', 'quiz-why');
  }

  function registerReadings() {
    const plain = html => {
      const template = document.createElement('template');
      template.innerHTML = html;
      template.content.querySelectorAll('rt, [data-noread]').forEach(node => node.remove());
      return template.content.textContent.trim();
    };
    const staticTexts = $$('header [data-zh], main [data-zh], .la-skip')
      .filter(node => !node.closest('[data-noread]'))
      .map(node => pair(node.dataset.en ?? node.textContent.trim(), node.dataset.zh));
    $$('header [data-zh-html], main [data-zh-html]').filter(node => !node.closest('[data-noread]')).forEach(node => {
      staticTexts.push(pair(plain(node.dataset.enHtml ?? node.innerHTML), plain(node.dataset.zhHtml)));
    });
    const appTexts = Object.values(apps).flatMap(app => [app.goal, app.label, app.caption, app.title, app.why, app.example, app.win]);
    const outputs = Array.from({ length: 9 }, (_, i) => aiReading(i));
    const filterOutputs = Array.from({ length: 201 }, (_, i) => filterReading(i));
    const labels = [];
    for (let i = 0; i <= 360; i++) labels.push(pair(`${i}°`, `${i}°`));
    for (let i = 0; i <= 200; i++) labels.push(pair(`${i}%`, `${i}%`));
    for (let i = -2; i <= 2; i += .5) {
      const factor = number(i), end = coordinate([2 - i, 1 + 2 * i]);
      labels.push(pair(`${factor}×`, `${factor}×`), pair(`Finish ${end}`, `终点 ${end}`), pair(end, end));
    }
    for (let i = -128; i <= 128; i++) {
      const n = number(i / 16), signed = (i > 0 ? '+' : '') + n;
      const sign = i < 0 ? text.flip : i > 0 ? text.keep : text.flat;
      labels.push(pair(n, n), pair(signed, signed), pair(`${signed} ${sign.en}`, `${signed} ${sign.zh}`));
      if (i >= 0) labels.push(pair(`${n} square units`, `${n} 平方单位`));
    }
    const orderFinishes = ['(−2, 1)', '(−1, 2)', '(−2, 2)', '(−2, 2)'];
    [text.orderFirst, text.orderSecond, text.orderUniformFirst, text.orderUniformSecond].forEach(({ en, zh }, i) => {
      labels.push(pair(`${en} ${orderFinishes[i]}`, `${zh} ${orderFinishes[i]}`));
    });
    for (const count of ['0 / 2', '1 / 2', '2 / 2', '0 / 1', '1 / 1', '0 / 0']) {
      labels.push(pair(`Lines found ${count}`, `找到的直线 ${count}`));
    }
    Lab.readAll(() => reading([...staticTexts, ...Object.values(text), ...appTexts, ...outputs, ...filterOutputs, ...labels]));

    if (Lab.collectAll && Lab.registerPool) {
      const quizUI = [Lab.UI.right, Lab.UI.nextQ, Lab.UI.again];
      for (let i = 0; i <= quiz.length; i++) {
        if (i) quizUI.push(pair(Lab.UI.q.en.replace('{n}', i).replace('{t}', quiz.length), Lab.UI.q.zh.replace('{n}', i).replace('{t}', quiz.length)));
        quizUI.push(pair(Lab.UI.done.en.replace('{s}', i).replace('{t}', quiz.length), Lab.UI.done.zh.replace('{s}', i).replace('{t}', quiz.length)));
      }
      Lab.registerPool(reading([...quizUI, ...quiz.flatMap(item => [item.q, ...item.options, item.explain,
        pair(Lab.UI.wrong.en + item.options[item.answer].en, Lab.UI.wrong.zh + item.options[item.answer].zh)])]));
    }
  }
  Lab.ready(() => {
    registerReadings();
    mountGrid();
    mountTileDemos();
    mountRoute();
    mountOrder();
    mountHunt();
    mountApps();
    mountQuiz();
    const footerText = $('.lab-footer > p');
    if (footerText) footerText.hidden = true; // The lesson has a bilingual curriculum panel.
    Lab.onLang(() => {
      $('#commons-diagram').alt = L(text.commonsAlt);
      $('[data-video="grid"]').setAttribute('aria-label', L(text.videoGrid));
      $('[data-video="area"]').setAttribute('aria-label', L(text.videoArea));
      $('#nine-chapters-photo').alt = L(text.nineAlt);
      $('#cayley-photo').alt = L(text.cayleyAlt);
      const navLabels = [
        ['.lab-nav .home', Lab.UI.home],
        ['.lab-nav .crumb a', Lab.subject],
        ['.lab-theme', Lab.UI.theme],
        ['.lab-voice', pair('Read-aloud voice', '朗读声音')]
      ];
      navLabels.forEach(([selector, label]) => {
        const control = $(selector);
        if (!control || !label) return;
        control.setAttribute('aria-label', L(label));
        if (control.hasAttribute('title')) control.title = L(label);
      });
      $$('.lab-lang button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang)));
    });
  });
})();
