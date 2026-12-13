(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const pair = (en, zh) => ({ en, zh });
  const lex = {
    pause: pair('Pause motion', '暂停动画'), play: pair('Play motion', '播放动画'),
    fairPhoto: pair('An illuminated blue tiger and glowing red flowers at night.', '夜色中，发光的蓝色虎图旁亮着红色花灯。'),
    voice: pair('Read-aloud voice', '朗读声音'),
    curriculum: pair('Curriculum extension · PEP Grade 7 inequalities and Grade 8 linear functions.',
      '教材拓展 · 人教版七年级下册“不等式与不等式组”与八年级下册“一次函数”的衔接。'),
    fits: pair('✓ Fits', '✓ 符合'), full: pair('= Exactly full', '= 刚好用满'), over: pair('× Over limit', '× 超出上限'),
    both: pair('This design fits both limits.', '这个方案同时符合两项限制。'),
    budgetOnly: pair('It fits the budget but needs more slots.', '费用在预算内，但挂杆格数不够。'),
    railOnly: pair('It fits the rail but needs more budget.', '挂杆格数够用，但费用超出预算。'),
    neither: pair('It needs more budget and more slots.', '预算和挂杆格数都不够。'),
    star: pair('★ Both limits used exactly', '★ 两项资源刚好用满'),
    diamondCount: pair('whole-number designs', '个可行的整数组合'),
    trueSide: pair('True. The point is on the shaded side.', '成立。这个点在涂色的一侧。'),
    falseSide: pair('False. The point is outside the shading.', '不成立。这个点在涂色区域之外。'),
    solidPoint: pair('The point is on the solid boundary and is included.', '这个点在实线上，属于解集。'),
    dashedPoint: pair('The point is on the dashed boundary and is excluded.', '这个点在虚线上，不属于解集。'),
    solid: pair('Solid boundary. Equality is allowed.', '实线是边界，允许取等号。'),
    dashed: pair('Dashed boundary. Equality is excluded.', '虚线是边界，不允许取等号。'),
    strip: pair('A whole strip meets both limits.', '整条带状区域同时符合两个条件。'),
    strictStrip: pair('The strip fits, with its upper edge excluded.', '带状区域符合两个条件，但上边界不在解集内。'),
    line: pair('Only the shared line meets both limits.', '只有两条边界共有的那条直线符合两个条件。'),
    gap: pair('No overlap. The system has no solution.', '没有公共区域，不等式组无解。'),
    strictGap: pair('The lines coincide. The strict limit excludes the line, so there is no solution.', '两条边界重合。上限不允许取等号，所以不等式组无解。'),
    loadFits: pair('This load fits both limits.', '这种装法同时符合两项限制。'),
    weightOnly: pair('The weight fits. The load needs more space.', '重量符合要求，但需要更多空间。'),
    slotsOnly: pair('The space fits. The load is too heavy.', '空间够用，但箱子太重了。'),
    loadNeither: pair('The load is too heavy and takes too much space.', '箱子太重，占用的空间也太多。'),
    le: pair('Less than or equal to', '小于或等于'), lt: pair('Less than', '小于'),
    ge: pair('Greater than or equal to', '大于或等于'), gt: pair('Greater than', '大于')
  };

  function setText(id, value) {
    const el = $(id);
    // Keep any pinyin ruby that the shared annotator has placed on this string.
    if (el.dataset.studioText !== value) {
      el.dataset.studioText = value;
      el.textContent = value;
    }
  }

  function range(id) {
    const slider = $(id);
    const output = document.querySelector(`output[for="${id}"]`);
    return {
      slider,
      get value() { return Number(slider.value); },
      set value(value) { slider.value = value; },
      sync() { if (output.value !== slider.value) output.value = slider.value; }
    };
  }

  const small = range('small-count'), large = range('large-count');
  const budget = range('budget-limit'), space = range('space-limit');
  const probeX = range('probe-x'), probeY = range('probe-y');
  const lower = range('lower-bound'), upper = range('upper-bound');
  const glass = range('glass-count'), stand = range('stand-count');
  const strictTop = $('strict-top');
  const signOptions = Array.from(document.querySelectorAll('input[name="side"]'));
  const signs = { le: '≤', lt: '<', ge: '≥', gt: '>' };
  const numericSign = value => String(value).replace('-', '−');
  const product = value => value < 0 ? `(${numericSign(value)})` : value;
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const quantity = (count, item) => `${count} ${item}${count === 1 ? '' : 's'}`;
  const limitState = (used, max) => Lab.L(used > max ? lex.over : used === max ? lex.full : lex.fits);
  const coordinates = (x, y) => `(${numericSign(x)}, ${numericSign(y)})`;
  const pointResult = (id, x, y, result) => setText(id, `${coordinates(x, y)} · ${Lab.L(result)}`);
  const sources = {};

  // All conditions use ax + by ≤ c (or < c). Negate a, b and c for a lower limit.
  const condition = (a, b, c, color, strict = false) => ({ a, b, c, color, strict });
  const distance = (line, [x, y]) => line.a * x + line.b * y - line.c;
  const inside = (line, point) => line.strict ? distance(line, point) < 0 : distance(line, point) <= 0;

  // Clip a polygon to one side of a line. Drawing strict regions uses the same fill;
  // the line style and point tests carry the exact boundary semantics.
  function clip(vertices, line) {
    const clipped = [];
    vertices.forEach((end, index) => {
      const start = vertices[(index + vertices.length - 1) % vertices.length];
      const startDistance = distance(line, start);
      const endDistance = distance(line, end);
      if ((startDistance <= 0) !== (endDistance <= 0)) {
        const t = startDistance / (startDistance - endDistance);
        clipped.push([start[0] + t * (end[0] - start[0]), start[1] + t * (end[1] - start[1])]);
      }
      if (endDistance <= 0) clipped.push(end);
    });
    return clipped;
  }

  function gridPoints(domain, lines) {
    const points = [];
    for (let x = domain.xMin; x <= domain.xMax; x++) {
      for (let y = domain.yMin; y <= domain.yMax; y++) {
        const point = [x, y];
        if (lines.every(line => inside(line, point))) points.push(point);
      }
    }
    return points;
  }

  function fit(canvas) {
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return null;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const pixelWidth = Math.round(width * ratio), pixelHeight = Math.round(height * ratio);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);
    return { ctx, width, height };
  }

  const themeKeys = {
    background: '--plot-bg', grid: '--plot-grid', axis: '--plot-axis', mint: '--mint', violet: '--violet',
    gold: '--plot-gold', overlap: '--plot-overlap', highlight: '--plot-highlight', ink: '--ink'
  };
  let colors;
  function readColors() {
    const style = getComputedStyle(document.body);
    colors = Object.fromEntries(Object.entries(themeKeys).map(([key, variable]) => [key, style.getPropertyValue(variable).trim()]));
  }

  function chart(id, domain, reveal = false) {
    const canvas = $(id);
    const { xMin, xMax, yMin, yMax } = domain;
    const view = () => ({ left: 37, right: canvas.clientWidth - 22, top: 22, bottom: canvas.clientHeight - 32 });
    const polygon = [[xMin, yMin], [xMax, yMin], [xMax, yMax], [xMin, yMax]];
    let state;
    let sweep = 1;

    function draw() {
      const fitted = fit(canvas);
      if (!state || !fitted) return;
      const { ctx, width, height } = fitted;
      const { lines, points = [], selected, marks = [], sharedLine, noOverlap, coincident, plotLabels } = state;
      const { left, right, top, bottom } = view();
      const px = x => left + (x - xMin) * (right - left) / (xMax - xMin);
      const py = y => bottom - (y - yMin) * (bottom - top) / (yMax - yMin);
      const segment = (x0, y0, x1, y1) => { ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); };

      function trace(vertices) {
        ctx.beginPath();
        vertices.forEach(([x, y], index) => index ? ctx.lineTo(px(x), py(y)) : ctx.moveTo(px(x), py(y)));
        ctx.closePath();
      }

      function tint(vertices, color, direction, fill = true) {
        if (vertices.length < 3) return;
        ctx.save();
        trace(vertices);
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.11;
        if (fill) ctx.fill();
        ctx.clip();
        ctx.globalAlpha = 0.24;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = left - height; x <= right + height; x += 9) segment(x, top, x + direction * (bottom - top), bottom);
        ctx.stroke();
        ctx.restore();
      }

      function drawBoundary(line) {
        const { a, b, c, color, strict } = line;
        ctx.strokeStyle = colors[color];
        ctx.lineWidth = 2.4;
        ctx.setLineDash(strict ? [7, 5] : []);
        ctx.beginPath();
        if (b !== 0) segment(px(xMin), py((c - a * xMin) / b), px(xMax), py((c - a * xMax) / b));
        else segment(px(c / a), py(yMin), px(c / a), py(yMax));
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.fillStyle = colors.background;
      ctx.fillRect(0, 0, width, height);
      ctx.save();
      ctx.beginPath();
      ctx.rect(left - 1, top - 1, right - left + 2, bottom - top + 2);
      ctx.clip();
      lines.forEach((line, index) => tint(clip(polygon, line), colors[line.color], index === 0 ? 1 : -1));
      if (lines.length > 1 && !noOverlap && sharedLine === undefined) {
        const overlap = lines.reduce((vertices, line) => clip(vertices, line), polygon);
        if (overlap.length >= 3) {
          trace(overlap);
          ctx.fillStyle = colors.overlap;
          ctx.fill();
          tint(overlap, colors.mint, 1, false);
          tint(overlap, colors.violet, -1, false);
        }
      }

      if (sweep < 1) {
        ctx.save();
        ctx.beginPath();
        const highlighted = lines.reduce((vertices, line) => clip(vertices, line), polygon);
        trace(highlighted);
        ctx.clip();
        const head = left - 70 + sweep * (right - left + 140);
        const sheen = ctx.createLinearGradient(head - 64, 0, head + 64, 0);
        sheen.addColorStop(0, 'transparent');
        sheen.addColorStop(0.5, colors.gold);
        sheen.addColorStop(1, 'transparent');
        ctx.fillStyle = sheen;
        ctx.globalAlpha = 0.20;
        ctx.fillRect(left, top, right - left, bottom - top);
        ctx.restore();
      }

      ctx.strokeStyle = colors.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = xMin; x <= xMax; x++) segment(px(x), top, px(x), bottom);
      for (let y = yMin; y <= yMax; y++) segment(left, py(y), right, py(y));
      ctx.stroke();
      ctx.strokeStyle = colors.axis;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      segment(left, py(0), right, py(0));
      segment(px(0), top, px(0), bottom);
      ctx.stroke();
      if (coincident) drawBoundary(lines[1]);
      else lines.forEach(drawBoundary);
      if (sharedLine !== undefined) {
        ctx.strokeStyle = colors.gold;
        ctx.lineWidth = 4;
        ctx.beginPath();
        segment(left, py(sharedLine), right, py(sharedLine));
        ctx.stroke();
      }
      ctx.restore();

      points.forEach(([x, y]) => {
        const atX = px(x), atY = py(y);
        ctx.beginPath();
        ctx.moveTo(atX, atY - 4.3);
        ctx.lineTo(atX + 4.3, atY);
        ctx.lineTo(atX, atY + 4.3);
        ctx.lineTo(atX - 4.3, atY);
        ctx.closePath();
        ctx.fillStyle = colors.gold;
        ctx.fill();
      });

      ctx.font = '700 14px ui-monospace, Consolas, monospace';
      ctx.fillStyle = colors.axis;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      const xLabelStep = (right - left) / (xMax - xMin) < 28 ? 2 : 1;
      for (let x = xMin; x <= xMax; x += xLabelStep) ctx.fillText(numericSign(x), px(x), bottom + 17);
      ctx.textAlign = 'right';
      const yLabelStep = (bottom - top) / (yMax - yMin) < 18 ? 2 : 1;
      for (let y = yMin; y <= yMax; y++) {
        if (y === 0 || y % yLabelStep === 0) ctx.fillText(numericSign(y), left - 10, py(y));
      }
      ctx.fillText('y', left - 10, top - 13);
      ctx.fillText('x', width - 5, py(0));

      function tag(label, x, y, tintColor) {
        ctx.font = '800 14px ui-monospace, Consolas, monospace';
        const labelWidth = ctx.measureText(label).width + 13;
        const tx = clamp(x - labelWidth / 2, 3, width - labelWidth - 3);
        const ty = clamp(y, 2, height - 25);
        ctx.fillStyle = colors.highlight;
        ctx.strokeStyle = tintColor;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(tx, ty, labelWidth, 22, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = colors.ink;
        ctx.textAlign = 'center';
        ctx.fillText(label, tx + labelWidth / 2, ty + 11);
      }

      if (plotLabels) {
        const { low, high, strict } = plotLabels;
        tag(`y ≥ ${numericSign(low)}`, left + (right - left) * 0.23, py(low) - 27, colors.mint);
        tag(`y ${strict ? '<' : '≤'} ${numericSign(high)}`, left + (right - left) * 0.76, py(high) + 5, colors.violet);
      }
      marks.forEach(([x, y]) => {
        ctx.fillStyle = colors.background;
        ctx.strokeStyle = colors.mint;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px(x), py(y), 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        tag(coordinates(x, y), px(x), py(y) - 28, colors.mint);
      });
      if (selected) {
        const [x, y] = selected;
        const hit = lines.every(line => inside(line, selected));
        ctx.beginPath();
        ctx.arc(px(x), py(y), 9, 0, Math.PI * 2);
        ctx.fillStyle = colors.highlight;
        ctx.strokeStyle = colors.ink;
        ctx.lineWidth = 2;
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = hit ? colors.gold : colors.ink;
        ctx.beginPath();
        ctx.arc(px(x), py(y), hit ? 4.3 : 2.8, 0, Math.PI * 2);
        ctx.fill();
        tag(coordinates(x, y), px(x) + 14, py(y) + (y === yMin ? -32 : 12), colors.ink);
      }
    }

    function moveWith(xRange, yRange, render) {
      let pointer = null;
      function select(x, y) {
        const nextX = clamp(x, xMin, xMax);
        const nextY = clamp(y, yMin, yMax);
        if (nextX === xRange.value && nextY === yRange.value) return;
        xRange.value = nextX;
        yRange.value = nextY;
        render();
      }
      function move(event) {
        const { left, right, top, bottom } = view();
        const rect = canvas.getBoundingClientRect();
        const x = (event.clientX - rect.left - canvas.clientLeft - left) / (right - left);
        const y = (rect.top + canvas.clientTop + bottom - event.clientY) / (bottom - top);
        select(Math.round(xMin + x * (xMax - xMin)), Math.round(yMin + y * (yMax - yMin)));
      }
      canvas.addEventListener('pointerdown', event => {
        if (!event.isPrimary || event.button !== 0) return;
        pointer = event.pointerId;
        canvas.setPointerCapture(pointer);
        move(event);
      });
      canvas.addEventListener('pointermove', event => { if (event.pointerId === pointer) move(event); });
      canvas.addEventListener('lostpointercapture', () => { pointer = null; });
      const arrowSteps = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowDown: [0, -1], ArrowUp: [0, 1] };
      canvas.addEventListener('keydown', event => {
        const step = arrowSteps[event.key];
        if (!step || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        select(xRange.value + step[0], yRange.value + step[1]);
      });
    }

    if (reveal) {
      const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
      const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        if (reducedMotion.matches) return;
        const start = performance.now();
        function illuminate(now) {
          sweep = reducedMotion.matches ? 1 : Math.min((now - start) / 1400, 1);
          draw();
          if (sweep < 1) requestAnimationFrame(illuminate);
        }
        requestAnimationFrame(illuminate);
      }, { threshold: 0.35 });
      observer.observe(canvas);
    }
    new ResizeObserver(draw).observe(canvas);
    return { draw, moveWith, update(next) { state = next; draw(); } };
  }

  const studioDomain = { xMin: 0, xMax: 12, yMin: 0, yMax: 8 };
  const boundaryDomain = { xMin: -2, xMax: 8, yMin: -2, yMax: 6 };
  const overlapDomain = { xMin: -3, xMax: 5, yMin: -3, yMax: 7 };
  const packingDomain = { xMin: 0, xMax: 6, yMin: 0, yMax: 6 };
  const studioPlot = chart('studio-plot', studioDomain);
  const boundaryPlot = chart('boundary-plot', boundaryDomain, true);
  const overlapPlot = chart('overlap-plot', overlapDomain, true);
  const packingPlot = chart('packing-plot', packingDomain);

  function renderStudio() {
    [small, large, budget, space].forEach(control => control.sync());
    const x = small.value, y = large.value, maxCost = budget.value, maxSlots = space.value;
    const cost = 2 * x + 5 * y, slots = 2 * x + y;
    const costFits = cost <= maxCost, slotsFit = slots <= maxSlots;
    const summary = costFits ? (slotsFit ? lex.both : lex.budgetOnly) : (slotsFit ? lex.railOnly : lex.neither);
    const lines = [condition(2, 5, maxCost, 'mint'), condition(2, 1, maxSlots, 'violet')];
    const points = gridPoints(studioDomain, lines);
    const countEn = `${points.length} ${lex.diamondCount.en}`;
    const countZh = `${points.length} ${lex.diamondCount.zh}`;
    setText('studio-count', Lab.L(pair(countEn, countZh)));
    setText('budget-rule', `2x + 5y ≤ ${maxCost}`);
    setText('space-rule', `2x + y ≤ ${maxSlots}`);
    setText('budget-math', `2 × ${x} + 5 × ${y} = ${cost}`);
    setText('space-math', `2 × ${x} + ${y} = ${slots}`);
    setText('budget-result', limitState(cost, maxCost));
    setText('space-result', limitState(slots, maxSlots));
    setText('wall-budget', `${costFits ? '✓' : '×'} ${cost} / ${maxCost}`);
    setText('wall-space', `${slotsFit ? '✓' : '×'} ${slots} / ${maxSlots}`);
    pointResult('studio-summary', x, y, summary);
    $('studio-star').hidden = cost !== maxCost || slots !== maxSlots;
    setText('studio-star', Lab.L(lex.star));
    studioPlot.update({ lines, points, selected: [x, y] });
    wall.update({ x, y, costFits, slotsFit, maxSlots });
    sources.studio = pair(
      `${quantity(x, 'small lantern')}, ${quantity(y, 'large lantern')}. Cost ${cost} out of ${maxCost}. Slots ${slots} out of ${maxSlots}. ${summary.en} ${countEn}.${cost === maxCost && slots === maxSlots ? ' Both limits are used exactly.' : ''}`,
      `小灯笼 ${x} 盏，大灯笼 ${y} 盏。费用 ${cost}，预算 ${maxCost}。占 ${slots} 格，上限 ${maxSlots} 格。${summary.zh}${countZh}。${cost === maxCost && slots === maxSlots ? '两项资源刚好用满。' : ''}`
    );
  }

  function renderBoundary() {
    [probeX, probeY].forEach(control => control.sync());
    const x = probeX.value, y = probeY.value;
    const sign = signOptions.find(option => option.checked).value;
    const direction = sign.startsWith('g') ? -1 : 1;
    const strict = !sign.endsWith('e');
    const line = condition(direction, direction * 2, direction * 6, 'mint', strict);
    const total = x + 2 * y;
    const verdict = total === 6 ? (strict ? lex.dashedPoint : lex.solidPoint)
      : (inside(line, [x, y]) ? lex.trueSide : lex.falseSide);
    setText('boundary-rule', `x + 2y ${signs[sign]} 6`);
    setText('boundary-math', `${product(x)} + 2 × ${product(y)} = ${numericSign(total)}`);
    pointResult('boundary-result', x, y, verdict);
    boundaryPlot.update({ lines: [line], selected: [x, y], marks: [[0, 3], [6, 0]] });
    const boundaryStyle = strict ? lex.dashed : lex.solid;
    sources.boundary = pair(
      `x plus two y is ${lex[sign].en.toLowerCase()} six. ${boundaryStyle.en} At (${x}, ${y}), x plus two y equals ${total}. ${verdict.en}`,
      `x 加 2y ${lex[sign].zh} 6。${boundaryStyle.zh}在 (${x}, ${y}) 处，x 加 2y 等于 ${total}。${verdict.zh}`
    );
  }

  function renderOverlap() {
    [lower, upper].forEach(control => control.sync());
    const low = lower.value, high = upper.value, strict = strictTop.checked;
    const sharedLine = low === high && !strict ? low : undefined;
    const noOverlap = low > high || (low === high && strict);
    const result = low > high ? lex.gap : low === high ? (strict ? lex.strictGap : lex.line) : (strict ? lex.strictStrip : lex.strip);
    const lines = [condition(0, -1, -low, 'mint'), condition(0, 1, high, 'violet', strict)];
    setText('lower-rule', `y ≥ ${numericSign(low)}`);
    setText('upper-rule', `y ${strict ? '<' : '≤'} ${numericSign(high)}`);
    setText('overlap-result', Lab.L(result));
    $('upper-rule').classList.toggle('strict', strict);
    overlapPlot.update({ lines, sharedLine, noOverlap, coincident: low === high, plotLabels: { low, high, strict } });
    sources.overlap = pair(
      `y is at least ${low}. y is ${strict ? 'less than' : 'at most'} ${high}. ${result.en}`,
      `y 大于或等于 ${low}。y ${strict ? '小于' : '小于或等于'} ${high}。${result.zh}`
    );
  }

  function drawCart(x, y, slots) {
    const bed = $('cart-bed');
    bed.style.setProperty('--slot-count', Math.max(12, slots));
    const crates = [];
    let column = 1;
    for (const [count, size, type] of [[x, 1, 'glass'], [y, 3, 'stand']]) {
      for (let index = 0; index < count; index++) {
        const crate = document.createElement('i');
        crate.className = `crate ${type}`;
        crate.style.gridColumn = `${column} / span ${size}`;
        crate.classList.toggle('spills', column + size > 13);
        crates.push(crate);
        column += size;
      }
    }
    bed.replaceChildren(...crates);
  }

  function renderPacking() {
    [glass, stand].forEach(control => control.sync());
    const x = glass.value, y = stand.value;
    const weight = 4 * x + 2 * y, slots = x + 3 * y;
    const lines = [condition(4, 2, 16, 'mint'), condition(1, 3, 12, 'violet')];
    const result = weight <= 16 ? (slots <= 12 ? lex.loadFits : lex.weightOnly) : (slots <= 12 ? lex.slotsOnly : lex.loadNeither);
    setText('weight-result', Lab.L(pair(`${weight} of 16 kg`, `${weight} / 16 千克`)) + ` · ${limitState(weight, 16)}`);
    setText('slots-result', Lab.L(pair(`${slots} of 12 slots`, `${slots} / 12 格`)) + ` · ${limitState(slots, 12)}`);
    pointResult('packing-result', x, y, result);
    [[weight, 16, 'weight-fill'], [slots, 12, 'slots-fill']].forEach(([used, max, id]) => {
      $(id).style.transform = `scaleX(${Math.min(used / max, 1)})`;
      $(id).dataset.over = used > max;
    });
    drawCart(x, y, slots);
    packingPlot.update({ lines, points: gridPoints(packingDomain, lines), selected: [x, y] });
    sources.packing = pair(
      `${quantity(x, 'glass crate')} and ${quantity(y, 'stand crate')}. ${weight} of 16 kilograms. ${slots} of 12 slots. ${result.en}`,
      `玻璃箱 ${x} 个，展架箱 ${y} 个。重 ${weight} 千克，上限 16 千克。占 ${slots} 格，上限 12 格。${result.zh}`
    );
  }

  function lanternWall() {
    const canvas = $('lantern-wall');
    const button = $('wall-motion');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const lamps = new Map();
    let model, visible = false, playing = !reducedMotion.matches, pending = 0;
    let phase = 0, last = 0, gold = 0;

    function glow(ctx, x, y, radius, color) {
      const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
      light.addColorStop(0, color);
      light.addColorStop(1, 'transparent');
      ctx.fillStyle = light;
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }

    function room(ctx, w, h, time) {
      const background = ctx.createLinearGradient(0, 0, w * 0.44, h);
      background.addColorStop(0, '#0d152d');
      background.addColorStop(0.57, '#202444');
      background.addColorStop(1, '#13172d');
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, w, h);

      glow(ctx, w * 0.58, h * 0.57, Math.max(w * 0.5, h * 0.78), '#7360a04a');
      ctx.strokeStyle = '#9590c82b';
      ctx.lineWidth = 1;
      const span = w / 4;
      for (let i = 0; i < 4; i++) {
        const x = i * span + 6, y = h * 0.22;
        ctx.beginPath();
        ctx.moveTo(x, h * 0.81);
        ctx.lineTo(x, y + span * 0.23);
        ctx.quadraticCurveTo(x + span * 0.48, y - span * 0.24, x + span - 12, y + span * 0.23);
        ctx.lineTo(x + span - 12, h * 0.81);
        ctx.stroke();
      }
      for (let i = 0; i < 42; i++) {
        const x = ((i * 37 + 23) % 113) / 113 * w;
        const y = ((i * 19 + 7) % 103) / 103 * h * 0.72;
        const opacity = 0.16 + 0.13 * Math.sin(i * 0.74 + time * 0.8);
        ctx.fillStyle = `rgba(242, 212, 171, ${opacity})`;
        ctx.beginPath();
        ctx.arc(x, y, i % 6 === 0 ? 1.6 : 0.85, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#0c102555';
      ctx.fillRect(0, h * 0.84, w, h);
      ctx.strokeStyle = '#9996c546';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.84);
      ctx.lineTo(w, h * 0.84);
      ctx.stroke();
    }

    function lightBand(ctx, w, h, color, offset, active, direction) {
      const beam = ctx.createLinearGradient(w * (direction === 1 ? 0.08 : 0.92), 0, w * 0.5, h);
      beam.addColorStop(0, '#ffffff00');
      beam.addColorStop(0.58, color + (active ? '61' : '18'));
      beam.addColorStop(1, color + '00');
      ctx.fillStyle = beam;
      const from = direction === 1 ? -w * 0.13 : w * 1.13;
      const to = direction === 1 ? w * 0.88 : w * 0.12;
      const shape = new Path2D();
      shape.moveTo(from, h * 0.34 + offset);
      shape.lineTo(to, h * 0.75 + offset);
      shape.lineTo(to - direction * w * 0.23, h * 0.91 + offset);
      shape.lineTo(from, h * 0.5 + offset);
      shape.closePath();
      ctx.fill(shape);
      return shape;
    }

    function lantern(ctx, lamp, railY, unit, height, time, lit) {
      const tall = lamp.tall;
      const x = lamp.x + Math.sin(time * 1.25 + lamp.index * 0.84) * Math.min(3, unit * 0.13);
      const y = railY + height * (tall ? 0.236 : 0.207) + Math.sin(time * 0.8 + lamp.index) * 2;
      const half = Math.min(tall ? 23 : 41, unit * (tall ? 0.43 : 0.82));
      const radius = height * (tall ? 0.139 : 0.105);
      ctx.save();
      ctx.globalAlpha = lamp.alpha;
      glow(ctx, x, y, Math.max(26, half * 2.5), lit ? (tall ? '#ff8a706f' : '#ffad496c') : '#fc9d7037');
      ctx.strokeStyle = '#efd2a778';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(lamp.x, railY);
      ctx.lineTo(x, y - radius);
      ctx.moveTo(x, y + radius);
      ctx.lineTo(x, y + radius + height * 0.055);
      ctx.stroke();

      const paper = ctx.createLinearGradient(x - half, y, x + half, y);
      paper.addColorStop(0, tall ? '#b63b62' : '#b75638');
      paper.addColorStop(0.23, tall ? '#ff8a84' : '#ffab64');
      paper.addColorStop(0.53, tall ? '#ffd2ac' : '#fff1ac');
      paper.addColorStop(0.76, tall ? '#fe997f' : '#ffc16e');
      paper.addColorStop(1, tall ? '#bd425a' : '#b55443');
      ctx.fillStyle = paper;
      ctx.beginPath();
      ctx.moveTo(x - half * 0.49, y - radius);
      ctx.bezierCurveTo(x - half * 1.15, y - radius * 0.7, x - half * 1.16, y + radius * 0.72, x - half * 0.49, y + radius);
      ctx.lineTo(x + half * 0.49, y + radius);
      ctx.bezierCurveTo(x + half * 1.16, y + radius * 0.72, x + half * 1.15, y - radius * 0.7, x + half * 0.49, y - radius);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#9246566e';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      for (const rib of [-0.73, -0.42, 0, 0.42, 0.73]) {
        ctx.moveTo(x + half * rib * 0.63, y - radius);
        ctx.bezierCurveTo(x + half * rib * 1.09, y - radius * 0.57, x + half * rib * 1.09, y + radius * 0.57, x + half * rib * 0.63, y + radius);
      }
      ctx.stroke();

      ctx.fillStyle = '#e9b870';
      ctx.fillRect(x - half * 0.55, y - radius - 2, half * 1.1, 3.4);
      ctx.fillRect(x - half * 0.48, y + radius - 1, half * 0.96, 3.4);
      ctx.fillStyle = '#eea36d';
      ctx.beginPath();
      ctx.moveTo(x, y + radius + height * 0.019);
      ctx.lineTo(x - 2.7, y + radius + height * 0.063);
      ctx.lineTo(x + 2.7, y + radius + height * 0.063);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function draw(now = performance.now()) {
      pending = 0;
      if (!model) return;
      const elapsed = last ? Math.min(now - last, 34) : 16.7;
      const moving = playing && visible;
      const ease = moving ? 1 - Math.exp(-elapsed / 100) : 1;
      if (moving) phase += elapsed / 1000;
      last = playing && visible ? now : 0;
      const fitted = fit(canvas);
      if (!fitted) return;
      const { ctx, width: w, height: h } = fitted;
      const { x, y, maxSlots, costFits, slotsFit } = model;
      const unit = (w - 35) / Math.max(maxSlots + 1, 2 * x + y + 1, 13);
      const start = (w - Math.max(maxSlots, 2 * x + y) * unit) / 2;
      const railY = h * 0.32, scaleY = h * 0.79;
      const lit = costFits && slotsFit;
      room(ctx, w, h, phase);
      const budgetBeam = lightBand(ctx, w, h, '#78e2cb', Math.sin(phase * 0.65) * 9, costFits, 1);
      const railBeam = lightBand(ctx, w, h, '#b7a5f5', Math.cos(phase * 0.56) * 10, slotsFit, -1);
      gold += (Number(lit) - gold) * ease;
      ctx.save();
      ctx.clip(budgetBeam);
      ctx.clip(railBeam);
      ctx.globalAlpha = gold;
      glow(ctx, w * 0.5, h * 0.68, Math.max(w * 0.32, h * 0.37), '#ffd37feb');
      ctx.restore();
      ctx.strokeStyle = '#dfbe9680';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(start - 5, railY);
      ctx.lineTo(start + maxSlots * unit + 5, railY);
      ctx.stroke();

      let slot = 0;
      const targets = new Set();
      for (let i = 0; i < Math.max(x, y); i++) {
        for (const [count, tall, size, key] of [[x, false, 2, `small-${i}`], [y, true, 1, `tall-${i}`]]) {
          if (i >= count) continue;
          const position = start + (slot + size / 2) * unit;
          if (!lamps.has(key)) lamps.set(key, { tall, x: position, alpha: 0, index: slot });
          const lamp = lamps.get(key);
          lamp.target = position;
          targets.add(key);
          slot += size;
        }
      }
      for (const [key, lamp] of lamps) {
        const alpha = targets.has(key) ? 1 : 0;
        lamp.alpha += (alpha - lamp.alpha) * ease;
        lamp.x += (lamp.target - lamp.x) * ease;
        if (lamp.alpha < 0.02) lamps.delete(key);
        else lantern(ctx, lamp, railY, unit, h, phase, lit);
      }

      const activeSlots = Math.max(maxSlots, 2 * x + y);
      for (let i = 0; i < activeSlots; i++) {
        const occupied = i < 2 * x + y;
        const overflow = i >= maxSlots;
        ctx.fillStyle = overflow ? '#ffab97' : occupied ? '#ffdb9b' : '#b0aad174';
        const barWidth = Math.min(23, unit * 0.6);
        ctx.fillRect(start + (i + 0.5) * unit - barWidth / 2, scaleY - (overflow ? 7 : 2), barWidth, overflow ? 9 : 4);
      }
      if (playing && visible) schedule();
    }

    function schedule() { if (!pending) pending = requestAnimationFrame(draw); }
    function syncButton() {
      setText('wall-motion', Lab.L(playing ? lex.pause : lex.play));
      if (playing && visible) schedule();
    }
    button.addEventListener('click', () => { playing = !playing; last = 0; syncButton(); schedule(); });
    reducedMotion.addEventListener('change', event => {
      if (event.matches) playing = false;
      last = 0;
      syncButton();
      schedule();
    });
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; last = 0; if (visible) schedule(); }).observe(canvas);
    new ResizeObserver(schedule).observe(canvas);
    return { syncButton, update(next) { model = next; schedule(); } };
  }

  const wall = lanternWall();
  const bind = (controls, render) => controls.forEach(({ slider }) => slider.addEventListener('input', render));
  bind([small, large, budget, space], renderStudio);
  bind([probeX, probeY], renderBoundary);
  bind([lower, upper], renderOverlap);
  bind([glass, stand], renderPacking);
  signOptions.forEach(option => option.addEventListener('change', renderBoundary));
  strictTop.addEventListener('change', renderOverlap);
  studioPlot.moveWith(small, large, renderStudio);
  boundaryPlot.moveWith(probeX, probeY, renderBoundary);
  packingPlot.moveWith(glass, stand, renderPacking);

  function setStudio(x, y) {
    small.value = x;
    large.value = y;
    budget.value = 24;
    space.value = 16;
    renderStudio();
  }
  $('studio-reset').addEventListener('click', () => setStudio(4, 3));
  $('studio-demo').addEventListener('click', () => setStudio(7, 2));

  const speak = type => {
    const lines = sources[type][Lab.lang];
    if (lines) Lab.speak(lines, { lang: Lab.lang });
  };
  for (const type of ['studio', 'boundary', 'overlap', 'packing']) {
    $(`${type}-say`).addEventListener('click', () => speak(type));
  }

  const bothLanguages = items => items.flatMap(item => [[item.en, 'en'], [item.zh, 'zh']]);
  const textOfHTML = html => {
    const template = document.createElement('template');
    template.innerHTML = html;
    return template.content.textContent.trim();
  };
  const staticText = [...document.querySelectorAll(':is(.lab-nav, .lab-footer, .limits-hero, .limits-main) :is([data-zh], [data-zh-html])')]
    .map(el => el.dataset.zhHtml
      ? pair(textOfHTML(el.dataset.enHtml || el.innerHTML), textOfHTML(el.dataset.zhHtml))
      : pair((el.dataset.en || el.textContent).trim(), el.dataset.zh.trim()));
  const fixedMath = [...document.querySelectorAll('.limits-main :is(th,td,.formula,.axis-name b,.sign-switch label span):not([id]):not([data-zh])')]
    .map(el => el.textContent.trim());
  const tickLabels = Array.from({ length: studioDomain.xMax - overlapDomain.xMin + 1 }, (_, i) => numericSign(i + overlapDomain.xMin));
  fixedMath.push(...tickLabels, coordinates(0, 3), coordinates(6, 0));
  const liveReadouts = [...document.querySelectorAll('.limits-main [id]:is(.formula,.ledger-status,[role="status"], .gauges p, .wall-meters b, #studio-count), .limits-main output')];
  Lab.readAll(() => [
    ...bothLanguages([...staticText, ...Object.values(lex), Lab.UI.theme, ...fixedMath.map(value => pair(value, value)), ...Object.values(sources)]),
    ...liveReadouts.filter(el => !el.hidden).map(el => [el.textContent, Lab.lang])
  ]);

  function redrawPlots() {
    readColors();
    [studioPlot, boundaryPlot, overlapPlot, packingPlot].forEach(plot => plot.draw());
  }
  window.addEventListener('labtheme', redrawPlots);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', redrawPlots);
  readColors();
  Lab.onLang(() => {
    for (const [selector, label] of [['.lab-voice', lex.voice], ['.lab-theme', Lab.UI.theme]]) {
      const control = document.querySelector(selector);
      control.title = Lab.L(label);
      control.setAttribute('aria-label', control.title);
    }
    document.querySelector('.lab-nav .home').setAttribute('aria-label', Lab.L(Lab.UI.home));
    document.querySelector('.lab-nav .crumb a').setAttribute('aria-label', Lab.L(Lab.subject));
    document.querySelector('.lab-footer > p').textContent = Lab.L(lex.curriculum);
    $('fair-image').alt = Lab.L(lex.fairPhoto);
    signOptions.forEach(option => option.setAttribute('aria-label', Lab.L(lex[option.value])));
    wall.syncButton();
    renderStudio();
    renderBoundary();
    renderOverlap();
    renderPacking();
  });

  const question = (en, zh, options, whyEn, whyZh) => ({ q: pair(en, zh), options, answer: 0, explain: pair(whyEn, whyZh) });
  const math = value => pair(value, value);
  const quiz = [
    question('Small lanterns cost 2 each. Large ones cost 5 each. Which rule keeps the total cost at 24 or less?',
      '小灯笼每盏花费 2，大灯笼每盏花费 5。总费用不能超过 24，怎样列式？',
      ['2x + 5y ≤ 24', '5x + 2y ≤ 24', '2x + 5y ≥ 24', 'x + y ≤ 24'].map(math),
      'Add the two costs, 2x and 5y. “At most” includes 24 and all smaller totals.', '把费用 2x 和 5y 相加。“不超过”包含 24，也允许比 24 小。'),
    question('Which line style is used for the boundary of x + 2y < 6?', '画 x + 2y < 6 的图象时，边界线用什么线型？',
      [pair('Dashed, with equality excluded', '虚线，不允许取等号'), pair('Solid, with equality included', '实线，允许取等号'),
        pair('Solid, with equality excluded', '实线，不允许取等号'), pair('Dashed, with equality included', '虚线，允许取等号')],
      'Points on x + 2y = 6 give equality. The sign < excludes those points.', '边界 x + 2y = 6 上的点使两边相等，符号 < 排除了这些点。'),
    question('The origin makes x + 2y ≥ 6 false. Which side should be shaded?', '把原点代入 x + 2y ≥ 6，不等式不成立。应该涂哪一侧？',
      [pair('The side opposite the origin', '原点所在侧的另一侧'), pair('The side containing the origin', '含原点的一侧'),
        pair('Both sides', '两侧都涂'), pair('Only the boundary', '只涂边界线')],
      'Substitute (0, 0) to get 0 ≥ 6, which is false. The other side makes the inequality true.', '代入 (0, 0) 得到 0 ≥ 6，不成立。另一侧的点使不等式成立。'),
    question('Which design fits both 2x + 5y ≤ 24 and 2x + y ≤ 16?', '哪种方案同时符合 2x + 5y ≤ 24 和 2x + y ≤ 16？',
      ['(7, 2)', '(9, 1)', '(2, 5)', '(9, 3)'].map(math),
      'At (7, 2), cost is 24 and slots are 16. Both limits include equality.', '(7, 2) 的费用是 24，占 16 格。两项限制都允许取等号。'),
    question('A point is shaded for the budget only. What does it represent?', '一个整点只在预算的涂色范围内。它表示什么？',
      [pair('Enough budget, too few slots', '预算够用，挂杆格数不够'), pair('Enough slots, too little budget', '挂杆格数够用，预算不够'),
        pair('Enough budget and slots', '预算和挂杆格数都够用'), pair('Too little budget and too few slots', '预算和挂杆格数都不够')],
      'A design needs both conditions. The point is outside the shading for the rail slots.', '可行方案必须同时满足两个条件。这个点落在挂杆限制的涂色范围之外。'),
    question('Which values satisfy both y ≥ 4 and y < 4?', '哪些 y 值同时满足 y ≥ 4 和 y < 4？',
      [pair('No values', '没有这样的值'), math('y = 4'), math('y = 5'), math('y = 3.5')],
      'The first inequality requires y to be at least 4. No such value satisfies y < 4.', 'y ≥ 4 要求 y 至少为 4。这样的 y 都不满足 y < 4。'),
    question('Why does (2.5, 1) fail as a lantern design, even inside the shaded overlap?', '即使 (2.5, 1) 落在公共区域内，为什么它不能用作灯笼方案？',
      [pair('The counts must be whole numbers.', '灯笼的盏数必须是整数。'), pair('The counts must be equal.', '两种灯笼的盏数必须相等。'),
        pair('Only points on the axes work.', '只有坐标轴上的点才可行。'), pair('Only the crossing of the lines works.', '只有两条线的交点才可行。')],
      'The graph includes fractions. A display uses whole lanterns, so both coordinates must be whole numbers.', '图上可以有分数坐标。展墙用的是整盏灯笼，所以两个坐标都要取整数。'),
    question('The cart holds 16 kg and 12 slots. With 2 glass crates and 4 stand crates, which limit is exceeded?',
      '运输车最多承重 16 千克，有 12 格空间。装 2 个玻璃箱和 4 个展架箱，会超出哪项限制？',
      [pair('Space only', '只超出空间限制'), pair('Weight only', '只超出重量限制'),
        pair('Both limits', '两项都超出'), pair('Neither limit', '两项都符合')],
      'The weight is 4 × 2 + 2 × 4 = 16 kg. The load takes 2 + 3 × 4 = 14 slots.', '重量是 4 × 2 + 2 × 4 = 16 千克，刚好符合。空间需要 2 + 3 × 4 = 14 格，超出了 12 格。'),
    question('Which points satisfy both y ≥ 4 and y ≤ 4?', '哪些点同时满足 y ≥ 4 和 y ≤ 4？',
      [pair('Every point on y = 4', '直线 y = 4 上的所有点'), pair('Only (0, 4)', '只有 (0, 4)'), pair('Every point above y = 4', '直线 y = 4 上方的所有点'), pair('No points', '没有这样的点')],
      'Both rules allow y = 4. They place no restriction on x, so the whole horizontal line works.', '两个条件都允许 y = 4，对 x 没有限制，所以这条水平线上的点都是解。'),
    question('Which equation gives the boundary for the starting rail limit 2x + y ≤ 16?', '初始挂杆限制是 2x + y ≤ 16。哪一个方程表示它的边界？',
      ['2x + y = 16', '2x + 5y = 24', 'x + 2y = 16', 'x + y = 16'].map(math),
      'Replace ≤ with =. Every point on the boundary uses exactly 16 slots.', '把 ≤ 换成 =。边界上的每个点都对应正好用满 16 格。')
  ];
  const questionsPerRound = 8;
  if (Lab.collectAll) {
    const { q: counter, right, wrong, nextQ, done, again } = Lab.UI;
    const format = (line, fields) => pair(
      line.en.replace(/\{(\w+)\}/g, (_, key) => fields[key]),
      line.zh.replace(/\{(\w+)\}/g, (_, key) => fields[key])
    );
    const results = Array.from({ length: questionsPerRound + 1 }, (_, s) => format(done, { s, t: questionsPerRound }));
    const progress = Array.from({ length: questionsPerRound }, (_, index) => format(counter, { n: index + 1, t: questionsPerRound }));
    const entries = quiz.flatMap(({ q, options, answer, explain }) => [
      q, ...options, explain, pair(wrong.en + options[answer].en, wrong.zh + options[answer].zh)
    ]);
    Lab.registerPool(bothLanguages([...entries, right, nextQ, again, ...results, ...progress]));
  }
  const quizHost = $('quiz');
  Lab.quiz(quizHost, quiz, { count: questionsPerRound });
  const quizPrompt = quizHost.querySelector('.qtext');
  const quizNext = quizHost.querySelector('.qnext');
  quizPrompt.tabIndex = -1;
  quizHost.querySelector('.feedback').id = 'quiz-feedback';
  quizHost.querySelector('.explain').id = 'quiz-explanation';
  quizHost.addEventListener('click', event => {
    if (event.target.closest('.opt') && !quizNext.hidden && quizNext.style.display !== 'none') {
      quizNext.setAttribute('aria-describedby', 'quiz-feedback quiz-explanation');
      quizNext.focus({ preventScroll: true });
    } else if (event.target === quizNext) {
      quizNext.removeAttribute('aria-describedby');
      quizPrompt.focus();
    }
  });
})();
