(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const TOTAL = 12;
  const GOLD = 4;
  const MAX_MARKS = TOTAL * GOLD;
  const UNIT = 21;
  const ORIGIN = { x: 36, y: 269 };
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const studio = { blueMarks: 1, target: reduced.matches || Lab.collectAll ? 29 : 27, x: 7, y: 5, step: 0, rounded: false };
  const repair = { blueMarks: 1, target: 29, y: 5, revealed: false };

  const copy = {
    match: pair('Matches target', '达到目标'),
    under: pair('Below target', '低于目标'),
    over: pair('Above target', '高于目标'),
    onDot: pair('The diamond is on a whole-number dot. Tap it to build the exact mix.', '菱形落在整点上。点这个整点，就能拼出符合要求的方案。'),
    offDot: pair('The diamond slips into the gap. The crossing needs fractions of tiles.', '菱形滑进了整点之间。交点的坐标含有分数，整块砖拼不出来。'),
    blueOne: pair('One mark per blue tile. Four per gold tile.', '每块蓝砖有一个圆纹。每块金砖有四个。'),
    blueTwo: pair('Two marks per blue tile. Four per gold tile.', '每块蓝砖有两个圆纹。每块金砖有四个。'),
    replay: pair('Replay the glide', '重看交点滑动'),
    pause: pair('Pause the glide', '暂停滑动'),
    otherTarget: pair('Switch between 27 and 29', '在 27 和 29 之间切换'),
    load29: pair('Try 29 marks with one-mark blue tiles', '试试 29 个圆纹：蓝砖每块 1 个'),
    load35: pair('Try 35 marks with two-mark blue tiles', '试试 35 个圆纹：蓝砖每块 2 个'),
    oneBlueLess: pair('Remove one blue tile', '减少一块蓝砖'),
    oneBlueMore: pair('Add one blue tile', '增加一块蓝砖'),
    oneGoldLess: pair('Remove one gold tile', '减少一块金砖'),
    oneGoldMore: pair('Add one gold tile', '增加一块金砖'),
    closest: pair('This target is closest. Its neighbors are farther away.', '这个目标最接近原目标。它旁边的可行目标都更远。'),
    tied: pair('Both targets are equally close. Try each mix on the graph.', '两个目标与原目标一样近。可以分别到图上验证。'),
    showNearest: pair('Show closest totals', '查看最接近的方案'),
    hideNearest: pair('Hide closest totals', '收起最接近的方案'),
    lower: pair('Build the lower total', '拼出较低的方案'),
    use: pair('Build the closest total', '拼出最接近的方案'),
    addThree: pair('One blue tile traded for one gold tile adds three marks.', '用一块金砖换下一块蓝砖，圆纹数增加三个。'),
    addTwo: pair('One blue tile traded for one gold tile adds two marks.', '用一块金砖换下一块蓝砖，圆纹数增加两个。'),
    spokenTray: pair('{x} blue tiles and {y} gold tiles. {n} tiles, target 12. {m} marks, target {t}.', '蓝砖 {x} 块，金砖 {y} 块。共 {n} 块砖，目标是 12 块。共 {m} 个圆纹，目标是 {t} 个。'),
    spokenExact: pair('The crossing has x equal to {x}, and y equal to {y}.', '交点的横坐标是 {x}，纵坐标是 {y}。'),
    spokenRepair: pair('{x} blue tiles and {y} gold tiles make 12 tiles and {m} marks. The original goal was {t} marks.', '{x} 块蓝砖加 {y} 块金砖，一共 12 块、{m} 个圆纹。原目标是 {t} 个圆纹。'),
    swapReadout: pair('{y} gold tiles, {m} marks', '金砖 {y} 块，圆纹 {m} 个'),
    rounding: pair('Rounded mix ({x}, {y}). Tiles {n} / 12: {tileCheck}. Marks {m} / {t}: {markCheck}.', '四舍五入后是（{x}，{y}）。砖块 {n} / 12：{tileCheck}。圆纹 {m} / {t}：{markCheck}。')
  };

  const steps = [
    {
      title: pair('Give every tile the same base', '先算每块砖都有的底纹'),
      caption: pair('Circles show base marks. Diamonds show the extra marks from gold tiles.', '圆点表示底纹，菱形表示金砖多出来的圆纹。'),
      detail: pair('First count the marks on one blue tile as the base for each tile. Then count the extra marks on the gold tiles.', '先按每块蓝砖的圆纹数给每块砖计底纹，再数金砖多出的圆纹。')
    },
    {
      title: pair('Subtract the base', '减去底纹'),
      caption: pair('The base marks fade. Only the extra marks stay bright.', '底纹淡下去，只点亮多出来的圆纹。'),
      detail: pair('Subtract the same base amount on both sides. The blue count cancels. Every mark left belongs to a gold tile.', '等式两边都减去底纹总数。含 x 的项消去。剩下的圆纹都来自金砖。')
    },
    {
      title: pair('Group the extras', '给剩下的圆纹分组'),
      caption: pair('Solid outlines show full groups. A dashed outline shows an incomplete group.', '实线框表示完整的一组。虚线框表示还凑不满的一组。'),
      detail: pair('Divide by the extras per gold tile to find y. Subtract y from 12 to find x.', '用额外的圆纹总数除以每块金砖多出的圆纹数，求出 y。再用 12 减 y，求出 x。')
    }
  ];

  const question = (q, options, answer, explain) => ({ q, options, answer, explain });
  const quiz = [
    question(
      pair('There are 12 tiles. Blue tiles have one mark, and gold tiles have four. Which equations describe a goal of 29 marks?', '一共 12 块砖。每块蓝砖有 1 个圆纹，每块金砖有 4 个。圆纹目标是 29，哪个方程组符合条件？'),
      [pair('x + y = 12 and x + 4y = 29', 'x + y = 12，且 x + 4y = 29'), pair('x + 4y = 12 and x + y = 29', 'x + 4y = 12，且 x + y = 29'), pair('x + y = 12 and 4x + y = 29', 'x + y = 12，且 4x + y = 29')],
      0, pair('Count each tile once for the tile total. Then count one mark per blue tile and four per gold tile.', '算砖块总数时，每块都只计一次。算圆纹总数时，每块蓝砖计 1 个，每块金砖计 4 个。')
    ),
    question(
      pair('The lines cross at (19/3, 17/3). What does that point tell you?', '两条直线相交于 (19/3, 17/3)。这个交点说明什么？'),
      [pair('Neither equation has a solution.', '两个方程都无解。'), pair('The pair solves both equations, but it needs fractions of tiles.', '这组数满足两个方程，但两种砖的块数都是分数。'), pair('Only the tile equation is satisfied.', '只满足砖块数方程。')],
      1, pair('A crossing belongs to both lines. A physical mix also needs two nonnegative integer counts.', '交点同时在两条直线上。用整块砖拼图时，两种砖的块数还都必须是非负整数。')
    ),
    question(
      pair('Why can (−1, 13) never describe a tray of whole tiles?', '为什么 (−1, 13) 不可能表示一盘整砖的搭配？'),
      [pair('It includes a negative count.', '其中一个块数是负数。'), pair('It contains a fractional count.', '其中一个块数是分数。'), pair('Its two coordinates do not add to 12.', '两个坐标的和不是 12。')],
      0, pair('The two values add to 12, but negative one blue tile is impossible.', '两个数的和确实是 12，但蓝砖不能有负 1 块。')
    ),
    question(
      pair('Subtract x + y = 12 from x + 4y = 29. What does the resulting 3y count?', '用 x + 4y = 29 减去 x + y = 12。所得的 3y 表示什么？'),
      [pair('All the marks on blue tiles', '蓝砖上的所有圆纹'), pair('The number of gold tiles', '金砖的块数'), pair('The extra marks above one per tile', '每块砖先计一个底纹后，剩下的圆纹')],
      2, pair('Each gold tile adds three marks beyond the shared base of one. The subtraction leaves 17 extra marks.', '每块金砖比底纹多 3 个圆纹。减去共有的底纹后，还剩 17 个圆纹。')
    ),
    question(
      pair('Round (19/3, 17/3) to (6, 6). For the one-mark blue set, what do the counters show?', '把 (19/3, 17/3) 四舍五入为 (6, 6)。用每块蓝砖有 1 个圆纹的砖组，两项读数是多少？'),
      [pair('12 tiles and 29 marks', '12 块砖，29 个圆纹'), pair('12 tiles and 30 marks', '12 块砖，30 个圆纹'), pair('13 tiles and 30 marks', '13 块砖，30 个圆纹')],
      1, pair('Six plus six is 12. Six blue marks plus 24 gold marks is 30. Only the tile count matches.', '6 加 6 等于 12。6 个蓝砖圆纹加 24 个金砖圆纹等于 30。只有砖块数达到目标。')
    ),
    question(
      pair('Keep 12 tiles. Blue has one mark and gold has four. Which feasible mark goal is closest to 29?', '保留 12 块砖。每块蓝砖有 1 个圆纹，每块金砖有 4 个。哪个可行的圆纹目标最接近 29？'),
      [pair('28 marks', '28 个圆纹'), pair('27 marks', '27 个圆纹'), pair('30 marks', '30 个圆纹')],
      2, pair('The feasible totals rise by three. The neighbors of 29 are 27 and 30. Their distances are two and one.', '可行的圆纹数每次增加 3。29 两边最近的可行目标是 27 和 30，分别相差 2 和 1。')
    ),
    question(
      pair('Blue tiles have two marks. Gold tiles have four. With 12 tiles, which two buildable totals lie closest to 35?', '每块蓝砖有 2 个圆纹，每块金砖有 4 个。共用 12 块砖，能拼出的圆纹总数中，哪两个最接近 35？'),
      [pair('34 and 36', '34 和 36'), pair('33 and 37', '33 和 37'), pair('35 and 36', '35 和 36')],
      0, pair('Every tile has an even number of marks. The buildable even totals 34 and 36 are each one away.', '每块砖的圆纹数都是偶数。可行的 34 和 36 都与 35 相差 1。')
    ),
    question(
      pair('Use one-mark blue tiles. Change the goal to 30 marks. What confirms that (6, 6) works?', '每块蓝砖有 1 个圆纹。把圆纹目标改为 30。图上什么能说明 (6, 6) 是可行方案？'),
      [pair('The point is anywhere on the dashed mark line.', '这点在表示圆纹数的虚线上就行。'), pair('Both lines meet exactly at the grid dot (6, 6).', '两条直线恰好在整点 (6, 6) 相交。'), pair('The lines meet somewhere near (6, 6).', '两条直线在 (6, 6) 附近相交。')],
      1, pair('Both equations hold at their intersection. Because it is a grid dot, the plan uses whole tiles.', '交点坐标满足两个方程。交点又是整点，所以方案能用整块砖实现。')
    )
  ];

  let mainTiles, swapTiles, markCells;
  let demoTimer, cancelOpening, cancelElimination, cancelRepair;
  let nearestMixes = [];

  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const markTotal = (blueMarks, x, y) => blueMarks * x + GOLD * y;
  const signed = value => value > 0 ? '+' + value : String(value).replace('-', '−');
  const fraction = (n, d) => n % d === 0 ? String(n / d) : n + '/' + d;
  const xTerm = a => a === 1 ? 'x' : a + 'x';
  const px = x => ORIGIN.x + UNIT * x;
  const py = y => ORIGIN.y - UNIT * y;
  const names = (object, ...keys) => keys.map(key => object[key]);

  function spokenFraction(n, d) {
    return n % d === 0 ? String(n / d) : Lab.lang === 'zh' ? d + ' 分之 ' + n : n + ' over ' + d;
  }

  function speakEquation(lines) {
    const zh = Lab.lang === 'zh';
    const operators = zh
      ? { '=': '等于', '+': '加', '−': '减', '÷': '除以', '(': '左括号', ')': '右括号' }
      : { '=': 'equals', '+': 'plus', '−': 'minus', '÷': 'divided by', '(': 'open parenthesis', ')': 'close parenthesis' };
    const speech = lines.map(line => line
      .replace(/(\d+)\/(\d+)/g, (_, n, d) => spokenFraction(Number(n), Number(d)))
      .replace(/[=+−÷()]/g, sign => ' ' + operators[sign] + ' ')
      .replace(/\s+/g, ' '));
    Lab.speak(speech.join(zh ? '。' : '. '));
  }

  function exact() {
    const { blueMarks, target } = studio;
    const gap = GOLD - blueMarks;
    const extra = target - TOTAL * blueMarks;
    const xNum = TOTAL * gap - extra;
    return { gap, extra, xNum, x: xNum / gap, y: extra / gap };
  }

  function setText(selector, text) {
    const element = $(selector);
    const value = String(text);
    if (element.textContent !== value) element.textContent = value;
  }

  function setLabel(selector, label) {
    const element = $(selector);
    const value = L(label);
    if (element.dataset.mosaicText === value) return;
    element.dataset.mosaicText = value;
    element.textContent = value;
  }

  function makeTiles(host, count, angles) {
    const tiles = Array.from({ length: count }, (_, i) => {
      const tile = document.createElement('span');
      tile.className = 'tile';
      tile.dataset.marks = '0';
      tile.style.setProperty('--tile-delay', (i % 6 * 50 + Math.floor(i / 6) * 36) + 'ms');
      if (angles) tile.style.setProperty('--tile-angle', ((i % 3) - 1) * 1.8 + 'deg');
      tile.innerHTML = '<i></i><i></i><i></i><i></i>';
      return tile;
    });
    host.append(...tiles);
    return tiles;
  }

  function paintTiles(tiles, x, y, blueMarks) {
    tiles.forEach((tile, index) => {
      const marks = String(index < x ? blueMarks : index < x + y ? GOLD : 0);
      if (tile.dataset.marks !== marks) tile.dataset.marks = marks;
    });
  }

  function makeGrid() {
    const lines = [];
    const dots = [];
    const labels = [];
    for (let i = 0; i <= TOTAL; i++) {
      lines.push('M' + px(i) + ' ' + py(0) + 'V' + py(TOTAL), 'M' + px(0) + ' ' + py(i) + 'H' + px(TOTAL));
      if (i % 2 === 0) {
        labels.push('<text text-anchor="middle" x="' + px(i) + '" y="290">' + i + '</text>');
        if (i) labels.push('<text text-anchor="end" x="28" y="' + (py(i) + 5) + '">' + i + '</text>');
      }
      for (let j = 0; j <= TOTAL; j++) {
        const onTotal = i + j === TOTAL;
        dots.push('<circle ' + (onTotal ? 'class="total-dot" ' : '') +
          'cx="' + px(i) + '" cy="' + py(j) + '" r="' + (onTotal ? 2.7 : 1.55) + '"/>');
      }
    }
    $('#grid-mesh').innerHTML = '<path d="' + lines.join(' ') + '"/>' + dots.join('');
    $('#grid-ticks').innerHTML = labels.join('') +
      '<text class="axis-name" x="303" y="290">x</text><text class="axis-name" x="11" y="15">y</text>';
  }

  function moveGraphic(selector, x, y) {
    $(selector).style.transform = 'translate(' + x + 'px, ' + y + 'px)';
  }

  function paintGap(y) {
    const guide = $('#gap-guide');
    guide.toggleAttribute('hidden', Number.isInteger(y));
    if (Number.isInteger(y)) return;
    const low = Math.floor(y);
    const high = Math.ceil(y);
    const ends = [low, high].map(value => [px(TOTAL - value), py(value)]);
    const [line, ...circles] = guide.children;
    ends.forEach(([x, y], index) => {
      line.setAttribute('x' + (index + 1), x);
      line.setAttribute('y' + (index + 1), y);
      circles[index].setAttribute('cx', x);
      circles[index].setAttribute('cy', y);
    });
  }

  function paintGraph(crossing) {
    const { x, y, target, blueMarks } = studio;
    $('#marks-line').setAttribute('y1', py(0));
    $('#marks-line').setAttribute('y2', py(-TOTAL * blueMarks / GOLD));
    moveGraphic('#marks-line-shift', 0, -target * UNIT / GOLD);
    moveGraphic('#crossing-gem', px(crossing.x), py(crossing.y));
    moveGraphic('#pick-ring', px(x), py(y));
    const onDot = Number.isInteger(crossing.y);
    $('#crossing-gem').classList.toggle('on-dot', onDot);
    paintGap(crossing.y);
  }

  const comparison = (actual, goal) => actual === goal ? copy.match : actual < goal ? copy.under : copy.over;

  function counter(selector, actual, goal) {
    $(selector).dataset.match = actual === goal;
    setLabel(selector, comparison(actual, goal));
  }

  function updateStudio() {
    const { blueMarks, x, y, target } = studio;
    const crossing = exact();
    const marks = markTotal(blueMarks, x, y);
    paintTiles(mainTiles, x, y, blueMarks);
    paintGraph(crossing);
    const slider = $('#mark-target');
    slider.min = blueMarks * TOTAL;
    slider.value = target;
    const exactPair = '(' + fraction(crossing.xNum, crossing.gap) + ', ' + fraction(crossing.extra, crossing.gap) + ')';
    const values = {
      'blue-count': x, 'gold-count': y, 'blue-step-count': x, 'gold-step-count': y,
      'tile-count': x + y, 'mark-count': marks, 'mark-goal': target, 'target-value': target,
      'exact-point': exactPair, 'mark-rule': xTerm(blueMarks) + ' + 4y = ' + target
    };
    Object.entries(values).forEach(([id, value]) => setText('#' + id, value));
    $('#tile-tray').dataset.match = x + y === TOTAL && marks === target;
    setLabel('#swap-rules-text', blueMarks === 2 ? copy.load29 : copy.load35);
    setLabel('#tile-rule', blueMarks === 1 ? copy.blueOne : copy.blueTwo);
    counter('#tile-check', x + y, TOTAL);
    counter('#mark-check', marks, target);
    setLabel('#crossing-note', Number.isInteger(crossing.y) ? copy.onDot : copy.offDot);
    $('#round-feedback').hidden = !studio.rounded;
    if (studio.rounded) setText('#round-feedback', Lab.fmt(copy.rounding, {
      x, y, n: x + y, m: marks, t: target, tileCheck: L(comparison(x + y, TOTAL)), markCheck: L(comparison(marks, target))
    }));
    $$('button[data-piece]').forEach(button => {
      const value = studio[button.dataset.piece] + Number(button.dataset.change);
      button.setAttribute('aria-disabled', value < 0 || value > TOTAL);
    });
    updateElimination();
  }

  function describeTray() {
    const { x, y, blueMarks, target } = studio;
    return Lab.fmt(copy.spokenTray, { x, y, n: x + y, m: markTotal(blueMarks, x, y), t: target });
  }

  function describeCrossing() {
    const { xNum, gap, extra } = exact();
    return Lab.fmt(copy.spokenExact, { x: spokenFraction(xNum, gap), y: spokenFraction(extra, gap) });
  }

  function describeRepair() {
    const { y, blueMarks, target } = repair;
    const x = TOTAL - y;
    return Lab.fmt(copy.spokenRepair, { x, y, m: markTotal(blueMarks, x, y), t: target });
  }

  function choose(x, y, rounded = false) {
    stopPreview();
    studio.x = clamp(x, 0, TOTAL);
    studio.y = clamp(y, 0, TOTAL);
    studio.rounded = rounded;
    updateStudio();
    setText('#graph-announcement', rounded ? $('#round-feedback').textContent : describeTray());
  }

  function makeMarkMosaic() {
    return Array.from({ length: TOTAL }, () => {
      const cell = document.createElement('span');
      cell.className = 'mark-cell';
      cell.innerHTML = '<i></i><i></i><i></i><i></i>';
      $('#mark-mosaic').appendChild(cell);
      return { element: cell, dots: Array.from(cell.children) };
    });
  }

  function eliminationLines(crossing) {
    const { blueMarks, target } = studio;
    const { gap, extra, xNum } = crossing;
    const base = blueMarks * TOTAL;
    const total = 'x + y = 12';
    const marks = xTerm(blueMarks) + ' + 4y = ' + target;
    const division = fraction(extra, gap);
    if (studio.step === 0) return [total, marks];
    if (studio.step === 1) {
      const scaled = blueMarks === 1 ? total : blueMarks + '(x + y) = ' + base;
      return [marks, scaled, gap + 'y = ' + target + ' − ' + base + ' = ' + extra];
    }
    return ['y = ' + extra + ' ÷ ' + gap + ' = ' + division, 'x = 12 − ' + division + ' = ' + fraction(xNum, gap)];
  }

  function updateElimination() {
    const { blueMarks, step } = studio;
    const crossing = exact();
    $('#mark-mosaic').dataset.step = step;
    markCells.forEach(({ element, dots }, index) => {
      const extras = clamp(crossing.extra - index * crossing.gap, 0, crossing.gap);
      element.dataset.group = extras === crossing.gap ? 'full' : extras > 0 ? 'partial' : 'base';
      dots.forEach((dot, position) => {
        dot.className = position < blueMarks ? 'base' : position < blueMarks + extras ? 'extra' : 'blank';
      });
    });
    const { title, caption, detail } = steps[step];
    setLabel('#step-title', title);
    setLabel('#step-caption', caption);
    setLabel('#step-explanation', detail);
    $('#elimination-step').value = step;
    $('#elimination-step').setAttribute('aria-valuetext', L(title));
    setText('#step-value', (step + 1) + ' / ' + steps.length);
    $('#step-math').replaceChildren(...eliminationLines(crossing).map(line => {
      const block = document.createElement('span');
      block.style.display = 'block';
      block.textContent = line;
      return block;
    }));
  }

  function makeRail() {
    Array.from({ length: TOTAL + 1 }, (_, index) => {
      const tick = document.createElement('span');
      tick.className = 'rail-tick';
      tick.style.left = (100 * index / TOTAL) + '%';
      if (index % 3 === 0) tick.appendChild(document.createElement('i'));
      return tick;
    }).forEach(tick => $('#rail-ticks').appendChild(tick));
  }

  function updateRepair() {
    const { blueMarks, target, y, revealed } = repair;
    const x = TOTAL - y;
    const total = markTotal(blueMarks, x, y);
    const min = blueMarks * TOTAL;
    const width = MAX_MARKS - min;
    const trackPosition = marks => (100 * (marks - min) / width) + '%';
    const options = Array.from({ length: TOTAL + 1 }, (_, gold) => {
      const marks = markTotal(blueMarks, TOTAL - gold, gold);
      return { gold, marks, distance: Math.abs(marks - target) };
    });
    const distance = Math.min(...options.map(option => option.distance));
    nearestMixes = options.filter(option => option.distance === distance);
    paintTiles(swapTiles, x, y, blueMarks);
    setText('#swap-value', y);
    setText('#repair-target', target);
    setText('#repair-total', total);
    setText('#repair-delta', signed(total - target));
    setText('#repair-check', x + ' + ' + y + ' = 12　·　' + blueMarks + ' × ' + x + ' + 4 × ' + y + ' = ' + total);
    setLabel('#repair-swap-note', blueMarks === 1 ? copy.addThree : copy.addTwo);
    const swap = $('#swap-slider');
    swap.value = y;
    swap.setAttribute('aria-valuetext', Lab.fmt(copy.swapReadout, { y, m: total }));
    setLabel('#tie-case-text', blueMarks === 2 ? copy.load29 : copy.load35);
    $('#rail-target').style.left = trackPosition(target);
    $('#rail-choice').style.left = trackPosition(total);
    $$('.rail-tick').forEach((tick, index) => {
      if (tick.firstElementChild) tick.firstElementChild.textContent = options[index].marks;
    });
    $('#show-nearest').setAttribute('aria-expanded', revealed);
    setLabel('#nearest-toggle-text', revealed ? copy.hideNearest : copy.showNearest);
    $('#nearest-panel').hidden = !revealed;
    $('#nearest-second').hidden = nearestMixes.length < 2;
    setLabel('#nearest-text', nearestMixes.length === 2 ? copy.tied : copy.closest);
    setLabel('#nearest-first-text', nearestMixes.length === 2 ? copy.lower : copy.use);
    setText('#nearest-first-value', nearestMixes[0].marks);
    setText('#nearest-second-value', nearestMixes[1]?.marks ?? '');
    $('#nearest-first').setAttribute('aria-pressed', y === nearestMixes[0].gold);
    $('#nearest-second').setAttribute('aria-pressed', y === nearestMixes[1]?.gold);
  }

  function onView(selector, show) {
    if (reduced.matches || Lab.collectAll) return () => {};
    let observer, cancel;
    let active = true;
    const start = () => { if (active) cancel = show(); };
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        start();
      }, { threshold: .42 });
      observer.observe($(selector));
    } else {
      requestAnimationFrame(start);
    }
    return () => {
      active = false;
      observer?.disconnect();
      cancel?.();
    };
  }

  function stopPreview() {
    cancelOpening?.();
    clearTimeout(demoTimer);
    demoTimer = null;
    $('#tile-tray').classList.remove('is-shifting');
    setLabel('#replay-text', reduced.matches ? copy.otherTarget : copy.replay);
  }

  function preview(announce = false) {
    stopPreview();
    if (reduced.matches) {
      const target = studio.blueMarks === 1 && studio.target === 29 ? 27 : 29;
      Object.assign(studio, { blueMarks: 1, target, x: 7, y: 5, rounded: false });
      updateStudio();
      setText('#graph-announcement', describeCrossing());
      return;
    }
    Object.assign(studio, { blueMarks: 1, target: 27, x: 7, y: 5, rounded: false });
    updateStudio();
    setLabel('#replay-text', copy.pause);
    $('#tile-tray').classList.add('is-shifting');
    demoTimer = window.setTimeout(() => {
      stopPreview();
      studio.target = 29;
      updateStudio();
      if (announce) setText('#graph-announcement', describeCrossing());
    }, 1350);
  }

  function revealElimination() {
    const interval = window.setInterval(() => {
      studio.step++;
      updateElimination();
      if (studio.step === steps.length - 1) clearInterval(interval);
    }, 1450);
    return () => clearInterval(interval);
  }

  function revealRepair() {
    const timer = window.setTimeout(() => {
      repair.y = 6;
      updateRepair();
    }, 950);
    return () => clearTimeout(timer);
  }

  function registerSpeech() {
    const cleanup = value => Lab.speechNorm(value)
      .replace(/[✅❌🎉▶↺↑↻]/gu, '').trim();
    const labels = [...Object.values(copy).filter(text => !text.en.includes('{')), ...steps.flatMap(Object.values)];
    const nav = $$('main [data-nav]').map(element => pair(element.dataset.nav, element.dataset.navZh));
    const langLabels = [...labels, ...nav, ...names(Lab.UI, 'right', 'nextQ', 'again', 'theme')];
    Lab.readAll(() => {
      const lang = Lab.lang;
      const alt = $('#field img').alt;
      const opening = $$('main [data-zh], main [data-zh-html], .lab-nav [data-zh], .lab-footer [data-zh]')
        .filter(element => !element.closest('[data-noread]'))
        .map(element => element.dataset[lang] ?? element.dataset[lang + 'Html']?.replace(/<[^>]+>/g, ''));
      const staticFormulas = ['x + y = 12', 'x + 4y = 29', 'x + y = 12 x + 4y = 29', 'x', 'y', '0', '2', '4', '6', '8', '10', '12'];
      const currentBlocks = (Lab.blockTexts?.($('main')) || [])
        .map(([value]) => value);
      const clips = [...new Set([...opening, ...staticFormulas, ...currentBlocks, alt, ...langLabels.map(L)]
        .filter(Boolean).map(cleanup).filter(Boolean))];
      return clips.map(value => [value, lang]);
    });
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(quiz.flatMap(item => ['en', 'zh'].flatMap(lang => [
        ...[item.q, ...item.options, item.explain].map(text => [text[lang], lang]),
        [cleanup(Lab.UI.wrong[lang] + item.options[item.answer][lang]), lang]
      ])));
    }
  }

  Lab.ready(() => {
    const title = Lab.topic || Lab.subject?.all?.find(entry => entry.id === document.body.dataset.topic);
    const crumb = $('.lab-nav .crumb');
    if (!Lab.topic && title && crumb) {
      const item = document.createElement('span');
      item.className = 't';
      const label = document.createElement('span');
      label.textContent = title.en;
      label.dataset.zh = title.zh;
      item.append('/ ', label);
      crumb.append(item);
    }
    if (!Lab.topic) {
      const footer = $('.lab-footer p');
      const link = document.createElement('a');
      link.href = '../index.html#math';
      link.setAttribute('data-lab-link', '');
      link.dataset.zh = '浏览数学课';
      link.textContent = 'Browse math lessons';
      footer?.append(link);
    }
    mainTiles = makeTiles($('#tile-tray'), TOTAL * 2, true);
    swapTiles = makeTiles($('#repair-tray'), TOTAL, false);
    markCells = makeMarkMosaic();
    makeGrid();
    makeRail();
    updateStudio();
    updateRepair();

    $('#mark-target').addEventListener('input', event => {
      stopPreview();
      studio.target = Number(event.target.value);
      studio.rounded = false;
      updateStudio();
    });
    $('#mark-target').addEventListener('change', () => setText('#graph-announcement', describeCrossing()));
    $('#mosaic-graph').addEventListener('click', event => {
      const svg = $('#grid-svg');
      const svgPoint = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
      const x = (svgPoint.x - ORIGIN.x) / UNIT;
      const y = (ORIGIN.y - svgPoint.y) / UNIT;
      if (x >= -.6 && x <= TOTAL + .6 && y >= -.6 && y <= TOTAL + .6) choose(Math.round(x), Math.round(y));
    });
    const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowDown: [0, -1], ArrowUp: [0, 1] };
    $('#mosaic-graph').addEventListener('keydown', event => {
      const move = directions[event.key];
      if (!move) return;
      event.preventDefault();
      choose(studio.x + move[0], studio.y + move[1]);
    });
    $$('button[data-piece]').forEach(button => button.addEventListener('click', () => {
      if (button.getAttribute('aria-disabled') === 'true') return;
      const { piece, change } = button.dataset;
      const next = { x: studio.x, y: studio.y };
      next[piece] += Number(change);
      choose(next.x, next.y);
    }));
    $('#round-point').addEventListener('click', () => {
      const { x, y } = exact();
      choose(Math.round(x), Math.round(y), true);
    });
    $('#swap-rules').addEventListener('click', () => {
      stopPreview();
      studio.blueMarks = studio.blueMarks === 1 ? 2 : 1;
      studio.target = studio.blueMarks === 2 ? 35 : 29;
      studio.rounded = false;
      updateStudio();
      setText('#graph-announcement', describeTray() + ' ' + describeCrossing());
    });
    $('#mosaic-stage').addEventListener('pointerdown', event => {
      if (!event.target.closest('#replay-shift')) stopPreview();
    });
    $('#replay-shift').addEventListener('click', () => demoTimer ? stopPreview() : preview(true));
    $('#hear-tray').addEventListener('click', () => {
      stopPreview();
      Lab.speak(describeTray() + ' ' + describeCrossing());
    });

    $('#elimination-step').addEventListener('input', event => {
      cancelElimination?.();
      studio.step = Number(event.target.value);
      updateElimination();
    });
    $('.algebra-card').addEventListener('focusin', () => cancelElimination?.());
    $('.algebra-card').addEventListener('pointerdown', () => cancelElimination?.());
    $('#hear-algebra').addEventListener('click', () => speakEquation(eliminationLines(exact())));
    $('#swap-slider').addEventListener('input', event => {
      cancelRepair?.();
      repair.y = Number(event.target.value);
      updateRepair();
    });
    $('#tie-case').addEventListener('click', () => {
      repair.blueMarks = repair.blueMarks === 1 ? 2 : 1;
      repair.target = repair.blueMarks === 2 ? 35 : 29;
      repair.y = 5;
      updateRepair();
      setText('#repair-announcement', describeRepair());
    });
    $('#show-nearest').addEventListener('click', () => {
      repair.revealed = !repair.revealed;
      updateRepair();
    });
    ['#nearest-first', '#nearest-second'].forEach((selector, index) => $(selector).addEventListener('click', () => {
      repair.y = nearestMixes[index].gold;
      updateRepair();
      setText('#repair-announcement', describeRepair());
    }));
    $('.repair-card').addEventListener('focusin', () => cancelRepair?.());
    $('.repair-card').addEventListener('pointerdown', () => cancelRepair?.());
    $('#hear-repair').addEventListener('click', () => Lab.speak(describeRepair()));
    $('#send-repair').addEventListener('click', () => {
      const { blueMarks, y } = repair;
      const x = TOTAL - y;
      studio.blueMarks = blueMarks;
      studio.target = markTotal(blueMarks, x, y);
      choose(x, y);
      const graph = $('#mosaic-graph');
      graph.focus({ preventScroll: true });
      $('.plot-board').scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth', block: 'center' });
    });

    const bank = $('#mosaic-quiz');
    Lab.quiz(bank, quiz, { count: quiz.length });
    $('.feedback', bank).setAttribute('role', 'status');
    $('.qtext', bank).tabIndex = -1;
    $('.explain', bank).tabIndex = -1;
    bank.addEventListener('click', event => {
      if (event.target.closest('.qnext')) $('.qtext', bank).focus();
      else if (event.detail === 0 && event.target.closest('.opt')) $('.explain', bank).focus();
    });
    registerSpeech();

    const photo = $('#field img');
    const photoAlt = pair(photo.alt, photo.dataset.altZh);
    const voice = pair('Read-aloud voice', '朗读声音');
    Lab.onLang(() => {
      if (title) document.title = L(title) + ' · ' + L(Lab.UI.home);
      $('.lab-theme').setAttribute('aria-label', L(Lab.UI.theme));
      $('.lab-theme').title = L(Lab.UI.theme);
      $('.lab-voice').setAttribute('aria-label', L(voice));
      $('.lab-voice').title = L(voice);
      photo.alt = L(photoAlt);
      setText('#graph-announcement', '');
      setText('#repair-announcement', '');
      $$('[data-label]').forEach(button => button.setAttribute('aria-label', L(copy[button.dataset.label])));
      setLabel('#replay-text', reduced.matches ? copy.otherTarget : demoTimer ? copy.pause : copy.replay);
      updateStudio();
      updateRepair();
    });
    reduced.addEventListener('change', () => {
      stopPreview();
      cancelElimination();
      cancelRepair();
    });
    cancelOpening = onView('#mosaic-graph', preview);
    cancelElimination = onView('#mark-mosaic', revealElimination);
    cancelRepair = onView('#repair-rail', revealRepair);
  });
})();
