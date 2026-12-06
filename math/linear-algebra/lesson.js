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
  const show = (id, value, star = false) => {
    const element = $(id);
    element.hidden = !value;
    element.dataset.star = String(star);
    const text = L(value);
    if (element.dataset.current !== text) {
      element.dataset.current = text;
      element.textContent = text;
    }
  };
  const set = (id, value) => {
    const node = $(id);
    if (node.textContent !== String(value)) node.textContent = value;
  };
  const press = (selector, key, value) => $$(selector).forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset[key] === value));
  });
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
    turnYes: pair('★ Up! Everything turned a quarter circle around the pin.', '★ 是向上！整个鱼池都绕着圆钉转了四分之一圈。'),
    turnNo: pair('See the upward tip? A quarter turn counterclockwise takes it there.', '看到朝上的箭头了吗？逆时针转四分之一圈，箭头就指向那儿。'),
    tryTips: pair('Drag either round handle to move the whole pond.', '拖一拖圆手柄，看看整座鱼池怎么变。'),
    drag: pair('Two arrow tips set the whole grid. Try changing the other tip.', '两个箭头的尖端决定整张网格。再试试另一个吧。'),
    dragLimit: pair('That tip has reached the edge. Try another direction.', '箭头尖已经到边界了。换个方向试试。'),
    guessTurn: pair('Make a guess, then watch the pond turn.', '先猜一猜，再看鱼池转动。'),
    guessArea: pair('Watch the top edge slide.', '看看方格的上边怎么滑动。'),
    guessSquash: pair('Watch both dots slide down to the same height.', '看看两个点怎样移到同一高度。'),
    rotate: pair('The fish turns around the pin. The tile keeps its size.', '锦鲤绕着钉子转。方格的大小没变。'),
    shear: pair('The top slides sideways. The tile keeps its height.', '上边横着滑过去了。方格的高没变。'),
    scale: pair('The tile is twice as wide. Its area doubles.', '方格变成原来的两倍宽，面积也翻了一倍。'),
    reflect: pair('The fish faces the other way. The tile keeps its area.', '锦鲤掉了个头。方格的面积没变。'),
    squash: pair('★ Flat tile! The tile has zero area because the arrows share one line.', '★ 压扁成功！两支箭头共线，方格面积变成了零。'),
    flip: pair('flipped', '朝向翻转'),
    keep: pair('same orientation', '朝向未翻转'),
    flat: pair('flat', '压平'),
    areaYes: pair('★ Same area! The tile keeps both its base and its height.', '★ 面积没变！方格的底和高都没变。'),
    areaNo: pair('It looks different! Check the base and height. Both stayed the same.', '形状确实变了！看看底和高，它们都没变。'),
    systemYes: pair('★ Both dots land at (1, 0). Their heights both become zero.', '★ 两个点都落在 (1, 0)。它们的纵坐标都变成了零。'),
    systemNo: pair('The starting heights differ. Squashing erases them, so both land at (1, 0).', '两个点起初一高一低。压扁后，它们都落在 (1, 0)。'),
    routeYes: pair('★ One square right! You found the finish column.', '★ 向右一格！你找到了终点所在的那一列。'),
    routeNo: pair('Check where the fish lands. Two right and one left leave one square right.', '看看锦鲤停在哪儿：向右两格再向左一格，终点就在右边一格。'),
    routeTry: pair('Follow the fish as it takes both moves.', '跟着锦鲤，看它怎样游完两段路。'),
    routeAdded: pair('The dotted shortcut is the sum of the two arrows.', '虚线是条捷径，也就是两个向量相加的结果。'),
    routeReverse: pair('A negative multiplier points the second arrow back the other way.', '乘上负数，第二个箭头就会反向。'),
    routeZero: pair('Zero erases the second move. The fish stops at the first arrow’s tip.', '乘上零，第二段路就没了。锦鲤停在第一个箭头的尖端。'),
    routeStretch: pair('Both parts of the second move change by the same factor.', '第二段路的横向、竖向距离都乘上了同一个数。'),
    orderTry: pair('That’s the first finish. Swap the moves to see if your guess holds.', '这是第一种顺序的终点。换个顺序，看看你猜得准不准。'),
    orderFollow: pair('Follow the bright dot at the nose.', '盯住鱼鼻尖的亮点。'),
    orderYes: pair('★ Two finishes! The stretch always pulls sideways, even after a turn.', '★ 有两个终点！即使转过了，拉宽也始终沿水平方向。'),
    orderNo: pair('See the gap? The stretch always pulls sideways. Turning first changes what it stretches.', '看到两个终点之间的距离了吗？拉宽总是沿水平方向。先转再拉，结果就变了。'),
    orderSwap: pair('The two finishes differ. Watch what the sideways stretch does before and after the turn.', '两个终点不同。看看横向拉伸放在旋转前后有什么差别。'),
    orderSame: pair('This time the finishes match. Doubling in every direction works in either order.', '这次两个终点重合。各个方向都放大一倍，先转后转都一样。'),
    orderFirst: pair('Turn → widen', '先转 → 再拉宽'),
    orderSecond: pair('Widen → turn', '先拉宽 → 再转'),
    orderUniformFirst: pair('Turn → double', '先转 → 再放大'),
    orderUniformSecond: pair('Double → turn', '先放大 → 再转'),
    huntNear: pair('Close! Nudge your aim a few more degrees.', '快重合了！再微调几度试试。'),
    huntStretchPrompt: pair('Imagine pulling a game map wider and shorter. Which arrow will stay on its line?', '想象把游戏地图拉宽、压矮。哪支箭头还会留在原来的直线上？'),
    huntShearPrompt: pair('The top of the map slides sideways. Can you find a direction that stays put?', '地图的上边往旁边滑。你能找出一个方向，让箭头留在原处吗？'),
    huntReflectPrompt: pair('The map flips like a mirror image. Which arrows still share their original lines?', '地图像照镜子一样翻了过来。哪些箭头还留在原来的直线上？'),
    huntRotatePrompt: pair('The map turns a quarter turn. Try to find a match.', '地图转了四分之一圈。试试能不能找到共线的方向。'),
    huntDiagonal: pair('The wider grid pulled the arrow sideways. Try aiming straight up.', '拉宽的网格把箭头拽偏了。试试竖直向上。'),
    huntFound: pair('★ Same line! The arrow changed length or direction along that line.', '★ 找到一条！箭头的长短或朝向变了，但它还在原直线上。'),
    huntFoundFixed: pair('★ Same line! This arrow stayed exactly where it was.', '★ 找到一条！这支箭头留在了原处。'),
    huntFinished: pair('★ You found every line for this move.', '★ 这个变换的所有特征方向都找到了。'),
    huntRotate: pair('A quarter turn sends every arrow sideways. No arrow keeps its line.', '四分之一圈会让每个箭头转到垂直方向。没有箭头留在原直线上。'),
    huntRotateTry: pair('Aim anywhere. Can the turned arrow ever line up?', '随便挑个方向试试。转过之后，两支箭头还能共线吗？'),
    huntRevealTwo: pair('The gold lines are the two solutions. Try 0° and 90°.', '两条金线就是答案。试试 0° 和 90°。'),
    huntRevealOne: pair('One line works. Try 0°. A horizontal arrow stays put when the grid slants.', '只有一条直线符合。试试 0°。网格斜推时，水平箭头不动。'),
    huntGeneric: pair('Try another angle. Can you make the dashed arrow share the solid arrow’s line?', '换个角度试试。能让虚线箭头和实线箭头落在同一条线上吗？'),
    hideHunt: pair('Hide solution', '隐藏答案'),
    showHunt: pair('Show solution', '显示答案'),
    commonsAlt: pair('Two sides of a pink parallelogram meet at the origin', '粉色平行四边形的两条边在原点相交'),
    neuralLink: pair('Explore neural networks →', '探索神经网络 →'),
    videoGrid: pair('Play on YouTube: How two arrows move a grid (English)', '在 YouTube 播放：两支箭头怎样带动网格（英语）'),
    videoArea: pair('Play on YouTube: Where did the area go? (English)', '在 YouTube 播放：方格的面积去哪儿了？（英语）')
  };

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
    const tools = $('#grid-tools'), selectArrow = $('#grid-arrow'), selectMove = $('#grid-preset');
    const squash = $('#squash-details');
    const animate = animation();
    const fish = [-1.5, .76];
    const pads = [[[-2, -1.95], .47], [[-1.22, -2.31], .24], [[2.1, 1.9], .32]];
    const corners = ([x, y], w, h) => [[-w, -h], [-w, h], [w, -h], [w, h]].map(([a, b]) => [x + a, y + b]);
    const bounds = [...corners(fish, 1.17, .55), ...pads.flatMap(([p, r]) => corners(p, r, r)), [1, 1], [1, -1]];
    let target = identity, display = identity, chart, ready = false;
    let message, guess, areaGuess, systemGuess, preset, moving = false;
    const determinant = ([a, c, b, d]) => a * d - b * c;
    const pond = scene('#grid-canvas', canvas => {
      const extent = Math.max(3.58, ...bounds.flatMap(p => apply(display, p).map(n => Math.abs(n) + .62)));
      chart = frame(canvas, extent * 2);
      if (!chart) return;
      const { ctx, map, width, height } = chart;
      grid(chart, identity, 'ghost');
      grid(chart, display, 'moved');
      pads.forEach(([p, r]) => lily(chart, p, display, r));
      if (display.some((n, i) => Math.abs(n - identity[i]) > .18)) koi(chart, fish, identity, 1.1, .23);
      koi(chart, fish, display, 1.1);
      tile(chart, display);
      const origin = map([0, 0]);
      const tips = [map([1, 0], display), map([0, 1], display)];
      arrow(ctx, origin, tips[0], colors.mint, 3.4);
      arrow(ctx, origin, tips[1], colors.peach, 3.1, [6, 5]);
      circle(ctx, ...origin, 5, '#233c4b', colors.foam, 1.8);
      if (tools.open && squash.open) {
        [[1, 1], [1, -1]].forEach((p, i) => {
          const old = map(p), next = map(p, display), color = i ? colors.peach : colors.mint;
          line(ctx, [old, next], color, 1, [2, 5]);
          circle(ctx, ...old, 6, null, color, 1.4);
          circle(ctx, ...next, i ? 4 : 8, color);
        });
      }
      const hit = tips.map(([x, y]) => [clamp(x, 24, width - 24), clamp(y, 24, height - 24)]);
      if (Math.abs(hit[0][0] - hit[1][0]) < 48 && Math.abs(hit[0][1] - hit[1][1]) < 48) {
        // Keep both controls reachable when the tips cross or land on the same point.
        const axis = Math.abs(hit[0][0] - hit[1][0]) >= Math.abs(hit[0][1] - hit[1][1]) ? 0 : 1;
        const limit = (axis ? height : width) - 48;
        const low = clamp((hit[0][axis] + hit[1][axis]) / 2 - 25, 24, limit - 26);
        const first = hit[0][axis] <= hit[1][axis] ? 0 : 1;
        hit[first][axis] = low;
        hit[1 - first][axis] = low + 50;
      }
      handles.forEach((handle, i) => {
        const [x, y] = tips[i];
        const [ux, uy] = hit[i];
        if (x !== ux || y !== uy) line(ctx, [[x, y], [ux, uy]], i ? colors.peach : colors.mint, 1.2, [2, 3]);
        handle.style.transform = `translate(${ux}px, ${uy}px)`;
        handle.style.opacity = '1';
      });
    });
    const areaDemo = scene('#area-canvas', canvas => {
      const f = frame(canvas, 2.6, [.29, .73]);
      if (!f) return;
      const { ctx, map } = f;
      const m = areaGuess ? display : identity;
      const outline = [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]];
      line(ctx, outline.map(p => map(p)), '#d3dfd8ba', 1.4, [4, 4]);
      tile(f, m);
      line(ctx, [map([-.13, 0]), map([-.13, 1])], colors.foam, 1.5);
      line(ctx, [map([0, 0]), map([1, 0])], colors.mint, 3);
    });
    const squashDemo = scene('#squash-canvas', canvas => {
      const f = frame(canvas, 3.25);
      if (!f) return;
      const { ctx, map } = f;
      line(ctx, [map([-8, 0]), map([8, 0])], '#a3d4c4a0', 1.8);
      for (const [height, color, radius] of [[1, colors.mint, 8], [-1, colors.peach, 4]]) {
        const start = map([1, height]);
        const end = map([1, height], systemGuess ? display : identity);
        line(ctx, [start, end], color, 1.25, [3, 4]);
        circle(ctx, ...start, 6, null, color, 1.4);
        circle(ctx, ...end, radius, color, '#163442', 1);
      }
    });

    function update() {
      $('#pond-tools').hidden = !ready;
      handles.forEach(handle => { handle.hidden = !ready; });
      $('#grid-extra').hidden = !ready || !tools.open;
      selectMove.value = preset || '';
      const det = determinant(target);
      set('#tile-area', number(Math.abs(det)));
      set('#tile-det', (det > 0 ? '+' : '') + number(det));
      set('#tile-sign', L(det < 0 ? text.flip : det > 0 ? text.keep : text.flat));
      const [a, c, b, d] = target;
      $$('#grid-matrix span').forEach((slot, i) => { slot.textContent = number([a, b, c, d][i]); });
      const right = coordinate([a, c]), up = coordinate([b, d]);
      set('#grid-a11y', L(pair(`Solid tip ${right}. Dashed tip ${up}.`, `实线箭头尖端 ${right}。虚线箭头尖端 ${up}。`)));
      show('#grid-feedback', message, !moving && (message === text.turnYes || message === text.squash));
      $('#drag-tip').hidden = !ready || moving;
      const areaNote = areaGuess && (moving ? text.guessArea : text[areaGuess === 'same' ? 'areaYes' : 'areaNo']);
      const systemNote = systemGuess && (moving ? text.guessSquash : text[systemGuess === 'together' ? 'systemYes' : 'systemNo']);
      show('#area-feedback', areaNote, areaNote === text.areaYes);
      show('#system-feedback', systemNote, systemNote === text.systemYes);
      $('#system-why').hidden = !systemGuess || moving;
      press('[data-turn]', 'turn', guess);
      press('[data-area]', 'area', areaGuess);
      press('[data-system]', 'system', systemGuess);
    }

    function change(matrix, hints = {}) {
      const from = hints.replay ? identity : display;
      const duration = hints.duration ?? 480;
      const finalMessage = hints.message === undefined ? (determinant(matrix) === 0 ? text.squash : text.drag) : hints.message;
      target = matrix;
      preset = hints.preset;
      guess = hints.guess;
      areaGuess = hints.area;
      systemGuess = hints.system;
      moving = duration > 0 && !reducedMotion.matches;
      message = moving ? (guess ? text.guessTurn : null) : finalMessage;
      if (hints.replay) display = from;
      animate(duration, t => {
        display = t === 1 ? matrix : hints.quarterTurn ? turn(ease(t) * Math.PI / 2) : mix(from, matrix, ease(t));
        pond.refresh();
        areaDemo.refresh();
        squashDemo.refresh();
        if (t === 1) {
          moving = false;
          message = finalMessage;
          update();
        }
      });
      update();
    }

    function moveTip(arrowIndex, value, byKey = false) {
      const snapped = value.map(n => clamp(Math.round(n * 2) / 2, -2, 2));
      const k = arrowIndex * 2;
      if (target[k] === snapped[0] && target[k + 1] === snapped[1]) {
        if (byKey) show('#grid-feedback', text.dragLimit);
        return;
      }
      const matrix = target.slice();
      matrix.splice(k, 2, ...snapped);
      change(matrix, { duration: 0 });
      if (byKey) set('#grid-key-status', $('#grid-a11y').textContent);
    }
    function nudge(arrowIndex, x, y) {
      const k = arrowIndex * 2;
      moveTip(arrowIndex, [target[k] + x / 2, target[k + 1] + y / 2], true);
    }
    const keys = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
    handles.forEach((handle, i) => {
      let pointer = null;
      handle.addEventListener('pointerdown', event => {
        if (!chart || event.button !== 0 || pointer) return;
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
      handle.addEventListener('click', event => {
        if (event.detail !== 0) return;
        show('#grid-feedback', text.tryTips);
        set('#grid-key-status', $('#grid-a11y').textContent);
      });
      handle.addEventListener('keydown', event => {
        if (!Object.hasOwn(keys, event.key)) return;
        event.preventDefault();
        selectArrow.value = String(i);
        nudge(i, ...keys[event.key]);
      });
    });
    tools.addEventListener('toggle', () => { update(); pond.refresh(); });
    squash.addEventListener('toggle', pond.refresh);
    click('[data-turn]', button => {
      ready = true;
      change(moves.rotate, {
        preset: 'rotate', guess: button.dataset.turn, replay: true,
        quarterTurn: true, message: text[button.dataset.turn === 'up' ? 'turnYes' : 'turnNo']
      });
    });
    selectMove.addEventListener('change', () => {
      const id = selectMove.value;
      if (!id) change(identity, { message: text.tryTips });
      else change(moves[id], { preset: id, replay: id === 'rotate', quarterTurn: id === 'rotate', message: text[id] });
    });
    click('[data-area]', button => change(moves.shear, { preset: 'shear', area: button.dataset.area, replay: true, message: text.shear }));
    click('[data-system]', button => change(moves.squash, { preset: 'squash', system: button.dataset.system, replay: true, message: text.squash }));
    click('[data-nudge]', button => nudge(+selectArrow.value, ...button.dataset.nudge.split(',').map(Number)));
    click('#grid-reset', () => {
      ready = squash.open = tools.open = $('#nudge-tools').open = false;
      selectArrow.value = '0';
      change(identity, { message: null });
      $('[data-turn="up"]').focus();
    });
    Lab.onLang(() => {
      set('#grid-key-status', '');
      update();
    });
    pond.refresh();
  }

  function mountRoute() {
    const first = [2, 1], second = [-1, 2], start = [0, 0];
    const slider = $('#route-scale');
    const animate = animation();
    let picked, factor = 1, phase = 0, message = null, changed = false;
    const finish = () => [first[0] + second[0] * factor, first[1] + second[1] * factor];
    const route = scene('#route-canvas', canvas => {
      const f = frame(canvas, 9.4, [.35, .61]);
      if (!f) return;
      const { ctx, map } = f;
      grid(f);
      lily(f, [-1.55, -1.15], identity, .55);
      lily(f, [-1.68, .04], identity, .32);
      const end = finish();
      const at = phase <= 1 ? mix(start, first, phase) : mix(first, end, phase - 1);
      if (picked && phase >= 2) {
        arrow(ctx, map(start), map(end), colors.gold, 2, [2, 5]);
        circle(ctx, ...map(end), 12, null, colors.gold, 1.5);
      }
      arrow(ctx, map(start), map(first), colors.mint);
      if (picked) arrow(ctx, map(first), map(end), colors.peach, 3, [6, 5]);
      // The pale guide shows the second arrow before it joins the trip.
      else arrow(ctx, map([-1.35, .7]), map([-2.35, 2.7]), colors.peach, 2.5, [6, 5]);
      circle(ctx, ...map(start), 4, colors.foam);
      koi(f, at, identity, .62);
    });
    function update() {
      const arrived = picked && phase === 2;
      $('#route-more').hidden = $('#route-endpoint').hidden = !arrived;
      if (arrived) route.canvas.setAttribute('aria-describedby', 'route-endpoint');
      else route.canvas.removeAttribute('aria-describedby');
      const reading = `${number(factor)}×`;
      set('#route-factor', reading);
      slider.setAttribute('aria-valuetext', L(pair(`${number(factor)} times`, `${number(factor)} 倍`)));
      set('#route-coordinates', coordinate(finish()));
      press('[data-route]', 'route', picked);
      let note = picked && !arrived ? text.routeTry : message;
      if (changed) note = factor < 0 ? text.routeReverse : factor === 0 ? text.routeZero : factor === 1 ? text.routeAdded : text.routeStretch;
      show('#route-feedback', note, note === text.routeYes);
    }
    click('[data-route]', button => {
      picked = button.dataset.route;
      slider.value = '1';
      factor = 1;
      changed = false;
      message = text[picked === 'one' ? 'routeYes' : 'routeNo'];
      phase = 0;
      animate(1180, t => {
        phase = t < .48 ? ease(t / .48) : 1 + ease((t - .48) / .52);
        route.refresh();
        if (t === 1) update();
      });
      update();
    });
    slider.addEventListener('input', () => {
      factor = Number(slider.value);
      changed = true;
      animate(0, () => { phase = 2; route.refresh(); });
      update();
    });
    click('#route-reset', () => {
      picked = null;
      slider.value = '1';
      factor = 1;
      changed = false;
      message = null;
      animate(0, () => { phase = 0; route.refresh(); });
      update();
      $('[data-route="one"]').focus();
    });
    Lab.onLang(update);
    route.refresh();
  }

  function mountOrder() {
    const rotate = moves.rotate, nose = [1, 1];
    const uniform = $('#order-uniform');
    const animate = animation();
    let picked, reversed = false, compared = false, played = false, phase = 0, matrix = identity, note;
    const stretch = () => [2, 0, 0, uniform.checked ? 2 : 1];
    const result = reverse => reverse ? multiply(rotate, stretch()) : multiply(stretch(), rotate);
    const demo = scene('#order-canvas', canvas => {
      const f = frame(canvas, 6.45, [.59, .63]);
      if (!f) return;
      const { ctx, map } = f;
      grid(f);
      if (picked) koi(f, [.605, 1], identity, .5, .27);
      if (compared && phase === 1) {
        const end = apply(result(!reversed), nose);
        circle(ctx, ...map(end), 10, '#0b1d2d', colors.foam, 1.6);
      }
      const now = apply(matrix, nose);
      line(ctx, [map([0, 0]), map(now)], '#b3dfd175', 1.5, [3, 4]);
      koi(f, [.605, 1], matrix, .5);
      circle(ctx, ...map(now), 4.5, colors.gold);
      circle(ctx, ...map([0, 0]), 4, colors.mint);
    });
    function update() {
      $('#order-more').hidden = !played;
      $('#order-progress').hidden = !picked || phase < 1;
      if (!$('#order-progress').hidden) demo.canvas.setAttribute('aria-describedby', 'order-progress');
      else demo.canvas.removeAttribute('aria-describedby');
      press('[data-order]', 'order', picked);
      const feedback = phase === 1 ? note : picked && text.orderFollow;
      show('#order-feedback', feedback, feedback === text.orderYes);
      const order = uniform.checked ? (reversed ? text.orderUniformSecond : text.orderUniformFirst) : (reversed ? text.orderSecond : text.orderFirst);
      set('#order-steps', L(order));
      set('#order-coordinates', coordinate(apply(result(reversed), nose)));
    }
    function play() {
      function partial(isTurn, t) { return isTurn ? turn(t * Math.PI / 2) : mix(identity, stretch(), t); }
      phase = 0;
      matrix = identity;
      demo.refresh();
      animate(1250, t => {
        phase = t;
        matrix = t < .49 ? partial(!reversed, ease(t / .49)) : multiply(partial(reversed, ease((t - .49) / .51)), partial(!reversed, 1));
        demo.refresh();
        if (t === 1) { played = true; update(); }
      });
      update();
    }
    click('[data-order]', button => {
      picked = button.dataset.order;
      reversed = compared = played = false;
      uniform.checked = false;
      note = text.orderTry;
      play();
    });
    click('#order-swap', () => {
      reversed = !reversed;
      note = uniform.checked ? text.orderSame : !compared ? text[picked === 'different' ? 'orderYes' : 'orderNo'] : text.orderSwap;
      compared = true;
      play();
    });
    click('#order-replay', play);
    click('#order-reset', () => {
      picked = null;
      uniform.checked = false;
      reversed = compared = played = false;
      note = null;
      $('#order-details').open = $('#order-math').open = false;
      animate(0, () => { phase = 0; matrix = identity; demo.refresh(); });
      update();
      $('[data-order="same"]').focus();
    });
    uniform.addEventListener('change', () => {
      note = text[uniform.checked ? 'orderSame' : 'orderSwap'];
      compared = true;
      play();
    });
    Lab.onLang(update);
    demo.refresh();
  }

  function mountHunt() {
    const maps = {
      stretch: { matrix: [2, 0, 0, .5], solutions: [0, 90], prompt: text.huntStretchPrompt },
      shear: { matrix: moves.shear, solutions: [0], prompt: text.huntShearPrompt },
      reflect: { matrix: moves.reflect, solutions: [0, 90], prompt: text.huntReflectPrompt },
      rotate: { matrix: moves.rotate, solutions: [], prompt: text.huntRotatePrompt }
    };
    const aim = $('#probe-angle');
    const select = $('#hunt-move');
    const found = new Set();
    let mode = 'stretch', angle = 32, showLines = false, started = false, tried = false, guess = null;
    const vector = () => [Math.cos(degrees(angle)) * 1.44, Math.sin(degrees(angle)) * 1.44];
    const hunt = scene('#hunt-canvas', canvas => {
      const f = frame(canvas, 7.65);
      if (!f) return;
      const { ctx, map, unit } = f;
      const { matrix, solutions } = maps[mode];
      grid(f, identity, 'ghost');
      if (started) grid(f, matrix, 'moved');
      const zero = map([0, 0]);
      circle(ctx, ...zero, 1.44 * unit, null, '#c8e9e36f', 1.25);
      solutions.filter(a => found.has(a) || showLines).forEach(a => {
        const end = [Math.cos(degrees(a)) * 9, Math.sin(degrees(a)) * 9];
        line(ctx, [map(end.map(n => -n)), map(end)], colors.gold, 1.6, [3, 6]);
      });
      const v = vector(), w = apply(matrix, v);
      if (started) arrow(ctx, zero, map(w), colors.peach, 5, [5, 5]);
      arrow(ctx, zero, map(v), colors.mint, 2.4);
      if (started) circle(ctx, ...map(w), 7, null, colors.peach, 1.4);
      circle(ctx, ...zero, 4.5, colors.foam);
    });

    function update() {
      const { matrix, solutions, prompt } = maps[mode];
      const lineAngle = angle % 180;
      const matched = solutions.includes(lineAngle);
      if (matched && tried) found.add(lineAngle);
      const v = vector(), w = apply(matrix, v);
      const fixed = Math.hypot(v[0] - w[0], v[1] - w[1]) < .00001;
      const near = solutions.some(a => {
        const distance = Math.abs(lineAngle - a);
        return Math.min(distance, 180 - distance) <= 8;
      });
      let note = text.huntGeneric;
      if (guess === '45') note = text.huntDiagonal;
      if (near) note = text.huntNear;
      if (matched) note = fixed ? text.huntFoundFixed : text.huntFound;
      if (matched && found.size === solutions.length) note = text.huntFinished;
      if (showLines && !matched) note = solutions.length === 1 ? text.huntRevealOne : text.huntRevealTwo;
      if (!solutions.length) note = tried ? text.huntRotate : text.huntRotateTry;
      show('#hunt-prompt', prompt);
      $('#hunt-guess').hidden = mode !== 'stretch';
      show('#hunt-feedback', started ? note : null, matched);
      $('#hunt-more').hidden = !started;
      $('#hunt-tally').hidden = !started || (!solutions.length && !tried);
      $('#hunt-why').hidden = !found.size && (!showLines || !solutions.length);
      set('#hunt-count', `${found.size} / ${solutions.length}`);
      set('#probe-degrees', `${angle}°`);
      aim.setAttribute('aria-valuetext', L(pair(`${angle} degrees`, `${angle} 度`)));
      select.value = mode;
      press('[data-aim]', 'aim', guess);
      $('#hunt-reveal').setAttribute('aria-pressed', String(showLines));
      show('#hunt-reveal', showLines ? text.hideHunt : text.showHunt);
      $('#hunt-reveal').hidden = !solutions.length;
      hunt.refresh();
    }
    click('[data-aim]', button => {
      guess = button.dataset.aim;
      if (mode !== 'stretch') {
        found.clear();
        showLines = false;
      }
      mode = 'stretch';
      angle = Number(guess);
      aim.value = String(angle);
      started = tried = true;
      update();
    });
    aim.addEventListener('input', () => { angle = Number(aim.value); guess = null; tried = true; update(); });
    select.addEventListener('change', () => {
      mode = select.value;
      guess = null;
      angle = 32;
      aim.value = String(angle);
      tried = false;
      showLines = false;
      found.clear();
      update();
    });
    click('#hunt-reveal', () => { showLines = !showLines; update(); });
    click('#hunt-reset', () => {
      aim.value = '32';
      angle = 32;
      mode = 'stretch';
      guess = null;
      started = tried = showLines = $('#hunt-tools').open = false;
      found.clear();
      update();
      $('[data-aim="45"]').focus();
    });
    Lab.onLang(update);
  }

  const apps = {
    sprite: {
      settings: [0, 360, 0], unit: '°',
      goal: pair('Can you point the game fish toward the target above it?', '能让游戏里的小鱼朝向上方的靶心吗？'),
      label: pair('Turn the sprite', '转动游戏角色'),
      caption: pair('Guide the bright spot on the nose into the target ring.', '让鼻尖的亮点转进靶心。'),
      why: pair('A rotation matrix turns every point on a sprite, a game character’s picture.', '游戏角色的图案叫精灵图。旋转矩阵带着图上的每个点一起转。'),
      hit: value => Math.abs(value - 90) <= 7,
      win: pair('★ Target hit! The nose stays the same distance from the center.', '★ 命中！鼻尖到中心的距离一直没变。')
    },
    model: {
      settings: [0, 360, 25], unit: '°',
      goal: pair('Can you turn the striped face of the game block edge-on?', '能把游戏方块转到带条纹的那面只剩一条线吗？'),
      label: pair('Spin the model', '旋转模型'),
      caption: pair('Follow the striped face as the block spins.', '方块转动时，盯住带条纹的那一面。'),
      why: pair('A 3×3 matrix turns the block’s 3D points. The screen shows their flat projection.', '3×3 矩阵转动方块上的三维坐标。屏幕显示的是它们的平面投影。'),
      hit: value => Math.abs(value % 180 - 90) <= 5,
      win: pair('★ You nearly lined up the striped face edge-on.', '★ 找到了！条纹面几乎缩成了一条线。')
    },
    filter: {
      settings: [0, 200, 100], unit: '%',
      goal: pair('What colors will be left if you take all the blue out?', '抽掉所有蓝色分量，会剩下什么颜色？'),
      label: pair('Blue in the filtered row', '滤镜保留的蓝色比例'),
      caption: pair('Compare the original colors on top with the filtered row below.', '把上方的原色和下方加了滤镜的颜色比一比。'),
      why: pair('A color matrix adjusts red, green and blue values. This one scales only blue.', '颜色矩阵可以调整红、绿、蓝的数值。这个滤镜只调节蓝色。'),
      hit: value => value === 0,
      win: pair('★ At 0%, red and green still make a range of colors.', '★ 蓝色分量归零时，红色和绿色还能调出好几种颜色。')
    },
    ai: {
      settings: [0, 8, 2], unit: '',
      goal: pair('Can you raise the top input until the bottom output reads zero?', '把左上方的输入调大，能让右下方的输出变成零吗？'),
      label: pair('Top input', '左上方的输入值'),
      caption: pair('Two numbers enter at left. Follow the dashed connection to the bottom output.', '两个数从左边输入。沿虚线找到右下方的输出。'),
      why: pair('A neural layer mixes inputs with a matrix. Then a cutoff can set negatives to zero.', '神经网络的一层可以用矩阵混合输入，再把负数变成零。'),
      hit: value => value >= 4,
      win: pair('★ The bottom output reached zero! This node starts by subtracting the top input from 4.', '★ 右下方的输出达到零了！这一路先用 4 减去左上方的输入。')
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
    let mode = 'sprite', tried = false, won = false;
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
      show('#app-goal', app.goal);
      show('#app-label', app.label);
      show('#app-caption', app.caption);
      show('#app-explanation', tried ? app.why : null);
      const reading = mode === 'ai' ? aiReading(value) : mode === 'filter' ? filterReading(value) : null;
      show('#app-reading', reading);
      show('#app-feedback', won ? app.win : null, won);
      set('#app-status', won ? L(app.win) : '');
      demo.canvas.setAttribute('aria-describedby', reading ? 'app-reading' : 'app-goal');
      set('#app-value', value + app.unit);
      slider.setAttribute('aria-valuetext', [L(appValue(app, value)), L(reading)].filter(Boolean).join('. '));
      $('#app-reset').hidden = !tried;
      link.hidden = mode !== 'ai';
      demo.refresh();
    }
    function initSlider() {
      const [min, max, value] = apps[mode].settings;
      tried = won = false;
      slider.min = min;
      slider.max = max;
      slider.value = value;
      update();
    }
    pick.addEventListener('change', () => { mode = pick.value; initSlider(); });
    slider.addEventListener('input', () => {
      tried = true;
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
    const staticTexts = $$('header [data-zh], main [data-zh], .la-skip').map(node => pair(node.dataset.en ?? node.textContent.trim(), node.dataset.zh));
    const plain = html => {
      const template = document.createElement('template');
      template.innerHTML = html;
      template.content.querySelectorAll('rt').forEach(node => node.remove());
      return template.content.textContent.trim();
    };
    $$('header [data-zh-html], main [data-zh-html]').forEach(node => {
      staticTexts.push(pair(plain(node.dataset.enHtml ?? node.innerHTML), plain(node.dataset.zhHtml)));
    });
    const appTexts = Object.values(apps).flatMap(app => [app.goal, app.label, app.caption, app.why, app.win]);
    const outputs = Array.from({ length: 9 }, (_, i) => aiReading(i));
    const filterOutputs = Array.from({ length: 201 }, (_, i) => filterReading(i));
    const loc = values => values.map(value => pair(value, value));
    const routePositions = Array.from({ length: 9 }, (_, i) => coordinate([4 - i / 2, -3 + i]));
    const tileValues = Array.from({ length: 65 }, (_, i) => number((i - 32) / 4));
    const orderFinishes = ['(−2, 1)', '(−1, 2)', '(−2, 2)'];
    const counts = ['0 / 2', '1 / 2', '2 / 2', '0 / 1', '1 / 1', '0 / 0'];
    const numbers = loc([...tileValues, ...tileValues.slice(33).map(n => `+${n}`), ...routePositions, ...orderFinishes, ...counts]);
    const readouts = [];
    for (let i = 0; i <= 360; i++) readouts.push(`${i}°`);
    for (let i = 0; i <= 200; i++) readouts.push(`${i}%`);
    for (let i = -2; i <= 2; i += .5) readouts.push(`${number(i)}×`);
    const routeLabels = routePositions.map(end => pair(`Finish ${end}`, `终点 ${end}`));
    const orderLabels = [text.orderFirst, text.orderSecond, text.orderUniformFirst, text.orderUniformSecond].map(({ en, zh }, i) => {
      const end = orderFinishes[Math.min(i, 2)];
      return pair(`${en} ${end}`, `${zh} ${end}`);
    });
    const areaLabels = tileValues.slice(32).map(n => pair(`${n} square units`, `${n} 平方单位`));
    const signedLabels = tileValues.map((n, i) => {
      const label = i < 32 ? text.flip : i > 32 ? text.keep : text.flat;
      const sign = i > 32 ? '+' : '';
      return pair(`${sign}${n} ${label.en}`, `${sign}${n} ${label.zh}`);
    });
    const tallyLabels = counts.map(count => pair(`Lines found ${count}`, `找到的直线 ${count}`));
    const credits = pair('Diagram by Jitse Niesen · Public domain · Wikimedia Commons', '绘图：Jitse Niesen（伊策·尼森） · 公有领域 · 维基共享资源');
    Lab.readAll(() => reading([...staticTexts, ...Object.values(text), ...appTexts, ...outputs, ...filterOutputs,
      ...numbers, ...loc(readouts), ...routeLabels, ...orderLabels, ...areaLabels, ...signedLabels, ...tallyLabels, credits]));

    if (window.Lab && Lab.collectAll && Lab.registerPool) {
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
