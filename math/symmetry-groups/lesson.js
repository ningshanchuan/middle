(() => {
  'use strict';
  const $ = Lab.$;
  const L = Lab.L;
  const words = (en, zh) => ({en, zh});
  const show = (id, copy) => {
    const element = $(id), value = L(copy);
    if (element.textContent !== value) element.textContent = value;
  };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const asReadRows = entries => entries.flatMap(entry => [[entry.en, 'en'], [entry.zh, 'zh']]);

  const shapes = [
    {sides: 3, angle: -90, name: words('Equilateral triangle (D₃)', '正三角形（D₃）'),
      count: words('3 turns (including I) + 3 flips = 6 symmetries', '3 种旋转（含 I）＋3 种轴对称＝6 种对称变换')},
    {sides: 4, angle: -135, name: words('Square (D₄)', '正方形（D₄）'),
      count: words('4 turns (including I) + 4 flips = 8 symmetries', '4 种旋转（含 I）＋4 种轴对称＝8 种对称变换')},
    {sides: 6, angle: -90, name: words('Ideal snowflake (D₆)', '理想雪花（D₆）'),
      count: words('6 turns (including I) + 6 flips = 12 symmetries', '6 种旋转（含 I）＋6 种轴对称＝12 种对称变换')}
  ];
  const square = shapes[1];
  const identity = {turn: 0, flip: false};
  const quarter = {turn: 1, flip: false};
  const mirror = {turn: 0, flip: true};
  const colors = ['#769385','#459677','#417eac','#7766b4','#bd7b40','#ad5b7b','#a39831','#518b9c'];
  const symbols = ['I','R','R²','R³','R⁴','R⁵'];
  const squareMirrors = [
    ['V', words('Vertical flip', '沿竖直轴翻折')],
    ['D₁', words('Diagonal flip (/)', '沿对角线（／）翻折')],
    ['H', words('Horizontal flip', '沿水平轴翻折')],
    ['D₂', words('Diagonal flip (\\)', '沿对角线（＼）翻折')]
  ];
  const noMoves = words('The tile is at its starting position.', '图形在起始位置。');
  const mod = (value, n) => (value % n + n) % n;
  // An orientation is a vertical flip (if requested), followed by a clockwise turn.
  function combine(first, second, n) {
    return {
      turn: mod(second.turn + (second.flip ? -first.turn : first.turn), n),
      flip: first.flip !== second.flip
    };
  }
  function describe(move, n) {
    if (!move.flip && !move.turn) return ['I', words('Identity (stay put)', '单位元（原地不动）')];
    const angle = move.turn * 360 / n;
    if (!move.flip) return [symbols[move.turn], words('Turn ' + angle + '° clockwise', '顺时针旋转 ' + angle + '°')];
    if (n === 4) return squareMirrors[move.turn];
    if (!move.turn) return squareMirrors[0];
    const axis = angle / 2;
    return ['F' + '₀₁₂₃₄₅'[move.turn], words('Flip across a line ' + axis + '° clockwise from vertical', '沿由竖直轴顺时针转过 ' + axis + '° 得到的轴翻折')];
  }
  const moveLabel = (move, n) => {
    const [symbol, copy] = describe(move, n);
    return words(symbol + ' · ' + copy.en, symbol + ' · ' + copy.zh);
  };
  const squareOptionLabels = [
    words('I · Stay put', 'I · 原地不动'), words('R · 90° turn', 'R · 旋转 90°'),
    words('R² · 180° turn', 'R² · 旋转 180°'), words('R³ · 270° turn', 'R³ · 旋转 270°'),
    words('V · Vertical flip', 'V · 竖直轴翻折'), words('D₁ · Diagonal /', 'D₁ · 对角线 ／'),
    words('H · Horizontal flip', 'H · 水平轴翻折'), words('D₂ · Diagonal \\', 'D₂ · 对角线 ＼')
  ];
  const listMoves = n => Array.from({length: 2 * n}, (_, index) => ({turn: index % n, flip: index >= n}));
  const squareMoves = listMoves(4);
  const moveIndex = (move, n) => move.turn + (move.flip ? n : 0);

  function polygonPoints(n, start, radius) {
    return Array.from({length: n}, (_, index) => {
      const theta = (start + 360 * index / n) * Math.PI / 180;
      return [Math.cos(theta) * radius, Math.sin(theta) * radius];
    });
  }
  function snowflake(major, minor) {
    return polygonPoints(12, -90, 1).map(([x, y], index) => {
      const radius = index % 2 ? minor : major;
      return [x * radius, y * radius];
    });
  }
  const tileArt = new Map();
  function makeTile(prefix, shape, radius) {
    const points = polygonPoints(shape.sides, shape.angle, radius);
    const isSnow = shape.sides === 6;
    const outline = isSnow ? snowflake(radius, radius * .38) : points;
    const shell = outline.map(point => point.join(',')).join(' ');
    const inset = outline.map(point => point.map(v => v * .75).join(',')).join(' ');
    const etch = points.map(([x, y]) => 'M0 0L' + (x * .72) + ' ' + (y * .72)).join('');
    const marks = points.slice(0, 2).map((_, index) => {
      const color = index === 0 ? '#f7c872' : '#effff8';
      return '<g><circle r="12" fill="' + color + '" stroke="#102e2d" stroke-width="2"/>' +
        '<text dominant-baseline="central" text-anchor="middle" fill="#102e2d" font-size="17" font-weight="900">' +
        (index === 0 ? 'A' : 'B') + '</text></g>';
    }).join('');
    const stage = $('#' + prefix + 'Stage'), pose = $('#' + prefix + 'Pose'), moving = $('#' + prefix + 'Motion');
    let markers = $('#' + prefix + 'Marks');
    if (!markers) {
      markers = document.createElementNS(stage.namespaceURI, 'g');
      markers.id = prefix + 'Marks';
      moving.after(markers);
    }
    markers.innerHTML = marks;
    $('#' + prefix + 'Outline').innerHTML = '<polygon class="tile-original" points="' + shell + '"/>';
    pose.innerHTML = '<polygon class="tile-shell" points="' + shell +
      '"/><polygon class="tile-etch" points="' + inset + '"/><path class="tile-etch" d="' + etch + '"/>';
    tileArt.set(prefix, {pose, points: points.slice(0, 2), markers: [...markers.children]});
    drawPose(prefix, identity, shape.sides);
  }
  function rotatePoint(x, y, angle) {
    const rad = angle * Math.PI / 180;
    return [x * Math.cos(rad) - y * Math.sin(rad), x * Math.sin(rad) + y * Math.cos(rad)];
  }
  function paintTile(prefix, angle, reflect, motionAngle = 0, squash = 1, axis = 0) {
    const tile = tileArt.get(prefix);
    tile.pose.setAttribute('transform', 'rotate(' + angle + ') scale(' + reflect + ' 1)');
    tile.points.forEach(([x, y], index) => {
      let [xx, yy] = rotatePoint(x * reflect, y, angle);
      [xx, yy] = rotatePoint(xx, yy, -axis);
      [xx, yy] = rotatePoint(xx * squash, yy, axis + motionAngle);
      tile.markers[index].setAttribute('transform', 'translate(' + xx + ' ' + yy + ')');
    });
  }
  function drawPose(prefix, move, n) {
    paintTile(prefix, 360 * move.turn / n, move.flip ? -1 : 1);
  }
  async function animateMove(prefix, current, next, n) {
    const end = combine(current, next, n);
    const angle = next.turn * 360 / n;
    const moving = $('#' + prefix + 'Motion');
    if (!reduced.matches && (next.flip || angle)) {
      const axis = angle / 2;
      const line = $('#' + prefix + 'Mirror');
      line.setAttribute('transform', 'rotate(' + axis + ')');
      if (next.flip) line.removeAttribute('hidden');
      await new Promise(resolve => {
        const start = performance.now();
        function frame(now) {
          const fraction = Math.max(0, Math.min(1, (now - start) / 420));
          const t = (1 - Math.cos(Math.PI * fraction)) / 2;
          moving.setAttribute('transform', next.flip
            ? 'rotate(' + axis + ') scale(' + (1 - 2 * t) + ' 1) rotate(' + (-axis) + ')'
            : 'rotate(' + (angle * t) + ')');
          paintTile(prefix, 360 * current.turn / n, current.flip ? -1 : 1,
            next.flip ? 0 : angle * t, next.flip ? 1 - 2 * t : 1, next.flip ? axis : 0);
          if (fraction < 1) requestAnimationFrame(frame);
          else resolve();
        }
        requestAnimationFrame(frame);
      });
      moving.removeAttribute('transform');
      line.setAttribute('hidden', '');
    }
    drawPose(prefix, end, n);
    return end;
  }

  function translateSelect(element, labels) {
    const previous = element.selectedIndex;
    element.replaceChildren(...labels.map((label, index) => new Option(L(label), index)));
    element.selectedIndex = Math.max(0, previous);
  }
  function pointText(move) {
    const corners = [[-1, 1], [1, 1], [1, -1], [-1, -1]];
    const [x, y] = corners[mod(move.turn + (move.flip ? 1 : 0), 4)];
    const point = '(' + x + ', ' + y + ')';
    return words('A began at (−1, 1). Now A is at ' + point + '.', 'A 点从 (−1, 1) 出发，现在位于 ' + point + '。');
  }
  const otherPoint = words('Look at A and B to tell the moves apart.', '也可以观察 B 点，区分不同变换。');
  const machineState = (move, n) => {
    const label = moveLabel(move, n);
    return words('Net move: ' + label.en, '合成结果：' + label.zh);
  };
  const historyStep = (index, move, n) => {
    const name = describe(move, n)[1];
    return words('Move ' + index + '. ' + name.en, '第 ' + index + ' 步。' + name.zh);
  };

  const fitOptions = [
    words('Pick a guess', '选一个猜想'),
    words('It will match', '会重合'),
    words('It will miss', '不会重合')
  ];
  const promises = [
    words('★ You called it!', '★ 猜对了！'),
    words('Try watching the outline.', '再仔细看看虚线轮廓。'),
    words('Watch the outline.', '看看虚线轮廓。')
  ];
  const tileFit = words('The corner moved. The outline still fits. A move like this is a symmetry.', '顶点换了位置，轮廓却仍然重合。这样的变换叫对称变换。');
  const tileReset = words('Back at the start. Try another turn or flip.', '回到起点了。再试试旋转或翻折。');
  const cornerNames = [words('Top left', '左上角'), words('Top right', '右上角'), words('Bottom right', '右下角'), words('Bottom left', '左下角')];
  const cornerOf = move => mod(move.turn + Number(move.flip), 4);
  const join = (...items) => words(items.map(item => item.en).join(' '), items.map(item => item.zh).join(''));
  const turnButton = n => words('↻ Turn ' + (360 / n) + '°', '↻ 顺时针转 ' + (360 / n) + '°');
  const scrubCopy = (n, angle) => angle % (360 / n)
    ? words(angle + '°. The outline misses.', angle + '°，轮廓没有重合。')
    : words(angle + '°. The outline fits.', angle + '°，轮廓刚好重合。');

  function setupMachine() {
    const select = $('#shapeSelect'), guess = $('#tileGuess'), scrub = $('#scrubTile');
    const turn = $('#turnTile'), flip = $('#flipTile'), reset = $('#resetTile'), details = $('#tileDetails');
    let shape = square, pose = identity, history = [], explored = false, locked = false;
    let angle = null, status = noMoves;
    makeTile('tile', shape, 86);
    function render() {
      show('#turnTile', turnButton(shape.sides));
      $('#tilePrediction').hidden = explored;
      flip.hidden = $('#tileExtras').hidden = !explored;
      show('#tileNow', status);
      show('#shapeCount', shape.count);
      show('#tilePoint', shape === square ? pointText(pose) : otherPoint);
      $('#tilePoint').hidden = angle !== null;
      $('#tileAngle').textContent = scrub.value + '°';
      scrub.setAttribute('aria-valuetext', L(scrubCopy(shape.sides, +scrub.value)));
      const recent = history.slice(-8).map(move => describe(move, shape.sides)[0]).join(' → ');
      $('#tileHistory').textContent = recent ? (history.length > 8 ? '… → ' : '') + recent : L(noMoves);
    }
    function restart() {
      pose = identity;
      angle = null;
      scrub.value = '0';
      history = [];
      drawPose('tile', pose, shape.sides);
      status = tileReset;
      render();
    }
    async function step(move) {
      if (locked) return;
      locked = true;
      for (const button of [turn, flip, reset]) button.setAttribute('aria-disabled', 'true');
      select.disabled = scrub.disabled = true;
      if (angle !== null) {
        angle = null;
        scrub.value = '0';
        drawPose('tile', pose, shape.sides);
      }
      try {
        pose = await animateMove('tile', pose, move, shape.sides);
        history.push(move);
        status = explored ? machineState(pose, shape.sides) : join(promises[+guess.value === 1 ? 0 : +guess.value === 2 ? 1 : 2], tileFit);
        explored = true;
      } finally {
        locked = false;
        select.disabled = scrub.disabled = false;
        for (const button of [turn, flip, reset]) button.removeAttribute('aria-disabled');
        render();
      }
    }
    select.onchange = () => {
      shape = shapes[+select.value];
      scrub.max = 360 / shape.sides;
      scrub.step = +scrub.max / 6;
      makeTile('tile', shape, 86);
      restart();
    };
    scrub.oninput = () => {
      angle = +scrub.value;
      paintTile('tile', angle, 1);
      status = scrubCopy(shape.sides, angle);
      render();
    };
    details.ontoggle = () => {
      if (!details.open && angle !== null) {
        angle = null;
        scrub.value = '0';
        drawPose('tile', pose, shape.sides);
        status = machineState(pose, shape.sides);
        render();
      }
    };
    turn.onclick = () => step(quarter);
    flip.onclick = () => step(mirror);
    reset.onclick = () => { if (!locked) restart(); };
    Lab.onLang(() => {
      const firstLoad = select.options.length === 0;
      translateSelect(select, shapes.map(item => item.name));
      if (firstLoad) select.value = '1';
      translateSelect(guess, fitOptions);
      render();
    });
    return () => [status, ...(explored ? [shape.name, shape.count] : []),
      ...(angle === null && shape === square ? [pointText(pose)] : []),
      ...history.slice(-8).map((move, index) => historyStep(index + 1, move, shape.sides))];
  }

  const cellSymbol = index => describe(squareMoves[index], 4)[0];
  const tableProgress = count => count === 64
    ? words('★ All 64 cells discovered!', '★ 64 格全部填完了！')
    : words(count + ' of 64 cells discovered', '已发现 ' + count + ' / 64 格');
  const pickPair = words('Take a guess, then play both moves.', '先猜一猜，再播放这两步。');
  const waitPair = words('Follow the gold A.', '盯住金色的 A 点。');
  const tableReset = words('Table cleared. Pick two moves to start again.', '表格已清空。选两步重新开始。');
  const chooseTurn = words('Choose a corner', '选一个角');
  const landing = point => words('A lands at ' + point.en.toLowerCase() + '.', 'A 点落在' + point.zh + '。');
  const pairGuessCopy = [
    words('Here’s where it lands.', '看看 A 点落在哪里。'),
    words('★ Good prediction!', '★ 猜对了！'),
    words('Look at the second move again.', '可以再看看第二步。')
  ];
  const orderExamples = [[1, 4], [4, 1]];
  const movesName = index => squareOptionLabels[index];
  function pairPlan(first, second) {
    const a = describe(squareMoves[first], 4)[1], b = describe(squareMoves[second], 4)[1];
    return words(a.en + ' → ' + b.en, a.zh + ' → ' + b.zh);
  }
  function pairCopy(first, second, result) {
    const name = describe(squareMoves[result], 4)[1];
    return words(cellSymbol(first) + ' → ' + cellSymbol(second) + ' gives ' + cellSymbol(result) + '. ' + name.en + '.',
      cellSymbol(first) + ' → ' + cellSymbol(second) + ' 得到 ' + cellSymbol(result) + '。' + name.zh + '。');
  }
  function tableCellCopy(first, second, result) {
    const a = movesName(first), b = movesName(second);
    if (result === undefined) return words(a.en + ', then ' + b.en + '. Undiscovered.', a.zh + '，再' + b.zh + '。尚未发现。');
    const c = movesName(result);
    return words(a.en + ', then ' + b.en + '. Result: ' + c.en + '.', a.zh + '，再' + b.zh + '。结果是' + c.zh + '。');
  }
  function product(first, second) {
    return moveIndex(combine(squareMoves[first], squareMoves[second], 4), 4);
  }
  function comparisonCopy(first, second) {
    const plan = pairPlan(first, second);
    return join(words(plan.en + '.', plan.zh + '。'), landing(cornerNames[cornerOf(squareMoves[product(first, second)])]));
  }
  function setupTable() {
    const firstSelect = $('#firstMove'), secondSelect = $('#secondMove'), guess = $('#pairGuess');
    const board = $('#cayley'), body = document.createElement('tbody'), head = document.createElement('thead');
    const found = new Map();
    const controls = [$('#runPair'), $('#runFromTable'), $('#swapPair'), $('#resetTable')];
    const tabs = [$('#showTurns'), $('#showFlips')];
    const labels = squareMoves.map(move => moveLabel(move, 4));
    let first = 1, second = 4, bank = 1, locked = false, outcome, prediction = 0;
    let tableStatus, compared = false, hasRun = false, focusCell = [1, 0];
    makeTile('pair', square, 70);
    board.append(head, body);

    function selectPair(a, b) {
      if (locked) return;
      first = a;
      second = b;
      bank = Math.floor(b / 4);
      focusCell = [a, b % 4];
      guess.value = '0';
      outcome = tableStatus = undefined;
      drawPose('pair', identity, 4);
      render();
    }
    function renderGrid() {
      const headers = Array.from({length: 4}, (_, col) => col + bank * 4);
      const heading = (index, scope) => '<th scope="' + scope + '" data-head="' + index + '">' + cellSymbol(index) + '</th>';
      if (!body.children.length) {
        head.innerHTML = '<tr><th><span aria-hidden="true">↓ →</span></th>' + headers.map(index => heading(index, 'col')).join('') + '</tr>';
        body.innerHTML = squareMoves.map((_, row) => '<tr>' + heading(row, 'row') + headers.map((_, col) =>
          '<td><button type="button" data-row="' + row + '" data-col="' + col + '"></button></td>').join('') + '</tr>').join('');
      }
      Lab.$$('th[data-head]', board).forEach(th => {
        const index = th.scope === 'row' ? +th.dataset.head : headers[th.cellIndex - 1];
        th.textContent = cellSymbol(index);
        th.classList.toggle('selected-heading', index === (th.scope === 'row' ? first : second));
        th.title = L(labels[index]);
        th.setAttribute('aria-label', L(labels[index]));
      });
      Lab.$$('button', body).forEach(cell => {
        const row = +cell.dataset.row, col = +cell.dataset.col, secondMove = headers[col];
        const result = found.get(row * 8 + secondMove);
        cell.textContent = result === undefined ? '·' : cellSymbol(result);
        cell.classList.toggle('found', result !== undefined);
        if (result !== undefined) cell.style.setProperty('--move-color', colors[result]);
        cell.setAttribute('aria-pressed', String(row === first && secondMove === second));
        cell.setAttribute('aria-disabled', String(locked));
        cell.tabIndex = focusCell[0] === row && focusCell[1] === col ? 0 : -1;
        const description = L(tableCellCopy(row, secondMove, result));
        cell.setAttribute('aria-label', description);
        cell.title = description;
      });
      tabs.forEach((button, index) => button.setAttribute('aria-pressed', String(index === bank)));
    }
    function visibleResult() {
      if (locked) return waitPair;
      if (outcome === undefined) return pickPair;
      return join(pairGuessCopy[prediction && (prediction - 1 === cornerOf(squareMoves[outcome]) ? 1 : 2)], landing(cornerNames[cornerOf(squareMoves[outcome])]));
    }
    function render() {
      firstSelect.value = first;
      secondSelect.value = second;
      show('#pairPlan', pairPlan(first, second));
      show('#tableCount', tableProgress(found.size));
      show('#pairResult', visibleResult());
      show('#tableResult', tableStatus || pairPlan(first, second));
      $('#swapPair').hidden = $('#readTable').hidden = !hasRun;
      $('#orderCompare').hidden = !orderExamples.some(([a, b]) => found.has(a * 8 + b));
      $('#orderWhy').hidden = !compared;
      orderExamples.forEach(([a, b], index) => {
        const element = $(index ? '#flipTurn' : '#turnFlip');
        element.hidden = !found.has(a * 8 + b);
        element.textContent = L(comparisonCopy(a, b));
      });
      renderGrid();
    }
    async function run() {
      if (locked) return;
      locked = true;
      prediction = +guess.value;
      controls.forEach(button => button.setAttribute('aria-disabled', 'true'));
      firstSelect.disabled = secondSelect.disabled = guess.disabled = true;
      drawPose('pair', identity, 4);
      tableStatus = waitPair;
      render();
      try {
        const mid = await animateMove('pair', identity, squareMoves[first], 4);
        const end = await animateMove('pair', mid, squareMoves[second], 4);
        outcome = moveIndex(end, 4);
        found.set(first * 8 + second, outcome);
        tableStatus = pairCopy(first, second, outcome);
        compared ||= orderExamples.every(([a, b]) => found.has(a * 8 + b));
        hasRun = true;
      } finally {
        locked = false;
        controls.forEach(button => button.removeAttribute('aria-disabled'));
        firstSelect.disabled = secondSelect.disabled = guess.disabled = false;
        render();
      }
    }
    firstSelect.onchange = () => selectPair(+firstSelect.value, second);
    secondSelect.onchange = () => selectPair(first, +secondSelect.value);
    board.onclick = event => {
      const cell = event.target.closest('button');
      if (cell) selectPair(+cell.dataset.row, +cell.dataset.col + bank * 4);
    };
    board.onkeydown = event => {
      const steps = {ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0]}[event.key];
      const cell = event.target.closest('button');
      if (!steps || !cell) return;
      event.preventDefault();
      focusCell = [mod(+cell.dataset.row + steps[0], 8), mod(+cell.dataset.col + steps[1], 4)];
      renderGrid();
      $('button[tabindex="0"]', board).focus();
    };
    tabs.forEach((button, index) => {
      button.onclick = () => {
        bank = index;
        renderGrid();
      };
    });
    $('#runPair').onclick = $('#runFromTable').onclick = run;
    $('#swapPair').onclick = () => selectPair(second, first);
    $('#resetTable').onclick = () => {
      if (locked) return;
      found.clear();
      compared = false;
      selectPair(1, 4);
      tableStatus = tableReset;
      render();
    };
    Lab.onLang(() => {
      for (const select of [firstSelect, secondSelect]) translateSelect(select, squareOptionLabels);
      translateSelect(guess, [chooseTurn, ...cornerNames]);
      render();
    });
    return () => [pairPlan(first, second), visibleResult(), tableProgress(found.size),
      ...(tableStatus ? [tableStatus] : []), ...orderExamples.filter(([a, b]) => found.has(a * 8 + b)).map(([a, b]) => comparisonCopy(a, b))];
  }

  const motifs = [
    {
      name: words('Lattice corner', '窗格折角'),
      note: words('Garden windows in China use repeated shapes. Make a matching pair with the mirror switch.',
        '中国园林的窗格常用重复的木格或石格构成。加入镜像，就能拼出一对相互对应的折角。'),
      art: '<path d="M-6 8V-8H8V-3H0V2H4V8Z" fill="#79ceb4" stroke="#b0e5d4" stroke-width=".8"/><circle cx="7" cy="6" r="2" fill="#f7c872"/>'
    },
    {
      name: words('Glazed kite', '彩釉风筝形'),
      note: words('Tiles meet edge to edge at Spain’s Alhambra. Turn these kite shapes to make a rosette.',
        '西班牙阿尔罕布拉宫的几何瓷砖一块紧挨一块。试着旋转这个风筝形，把它拼成一朵团花。'),
      art: '<path d="M0-11 9 1 0 9-6 1Z" fill="#efbe70" stroke="#ffdda2" stroke-width=".9"/><path d="M0-11V9L-6 1Z" fill="#62ae9a"/><circle cx="3" cy="1" r="1.8" fill="#102e2d"/>'
    },
    {
      name: words('Tiled fish', '小鱼镶嵌'),
      note: words('M. C. Escher made animal tilings. These fish below interlock like pieces in a jigsaw.',
        '埃舍尔曾用动物造型做平面镶嵌。这里原创的小鱼图案用正方形单元铺满平面。换一种变换，看看鱼头朝向哪里。'),
      art: '<path d="M-10-5-4-2Q2-11 10-2Q5 7-4 4L-10 8Z" fill="#8cdcc1" stroke="#c5f6df" stroke-width=".7"/><path d="M-3 3Q0-2 5-3" fill="none" stroke="#438878"/><circle cx="6" cy="-2" r="1.5" fill="#112f2e"/>'
    }
  ];
  const patternModes = [
    words('A frieze repeats along a strip, like a border on a notebook.', '带状图案沿一个方向重复，像笔记本封面上的花边。'),
    words('Wallpaper repeats in two directions. This one repeats across and down.', '平面图案沿两个不平行的方向重复。这个图案可以横着铺，也可以竖着铺。')
  ];
  const patternTurns = [words('Add half-turns', '加入旋转半周的副本'), words('Add quarter-turns', '加入旋转四分之一圈的副本')];
  const patternOptions = [fitOptions[0], words('Same design', '花纹不变'), words('Different design', '花纹会变')];
  const slideCopy = words('A matching copy slid into the frame. This move is called a translation.', '一模一样的花纹滑进了金框。这样的移动叫平移。');
  const slideFeedback = [promises[0], words('Look at the copy that slid in.', '看看滑进金框的那一格。'), words('The design matches again.', '框里的花纹还是一样。')];
  const patternWatching = words('Watch the white outline move one repeat.', '看白框向右移动一格。');
  const patternEdit = words('Try another slide with your new pattern.', '用新图案再试一次平移。');
  const copyCount = count => words(count + (count === 1 ? ' stamp in each repeat.' : ' stamps in each repeat.'), '每个单元有 ' + count + ' 个纹样。');

  function setupStudio() {
    const select = $('#motifSelect'), guess = $('#patternGuess');
    const reflect = $('#patternMirror'), turn = $('#patternTurn');
    const slide = $('#slidePattern'), field = $('#patternField'), tracer = $('#movingUnit');
    const modeButtons = [$('#stripPattern'), $('#planePattern')];
    const fish = $('#fishTiling'), caption = $('#fishCaption');
    const fishCaption = words(caption.dataset.en || caption.textContent, caption.dataset.zh);
    const tileColors = ['#85cdb5', '#edbd78', '#dae9ba', '#5baf9b'];
    const tiles = [];
    for (let row = -1; row <= 2; row++) {
      for (let col = -1; col <= 6; col++) {
        const fill = tileColors[mod(row + col * 2, tileColors.length)];
        tiles.push('<use href="#fishTile" fill="' + fill + '" x="' + (78 * col) + '" y="' + (56 * row) + '"/>');
      }
    }
    $('#fishTiles').innerHTML = tiles.join('');
    let mode = 0, animations = [], explored = false, status = copyCount(1), copies = 1;
    function render() {
      const motif = motifs[+select.value];
      modeButtons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === mode)));
      show('#patternTurnLabel', patternTurns[mode]);
      show('#patternModeText', patternModes[mode]);
      show('#patternMotifText', motif.note);
      $('#studioExtras').hidden = !explored;
      fish.hidden = motif !== motifs[2];
      const amount = turn.checked ? (mode ? 4 : 2) : 1;
      copies = amount * (reflect.checked ? 2 : 1);
      const forms = [];
      for (let index = 0; index < amount; index++) {
        const angle = index * 360 / amount;
        const frame = '<g transform="rotate(' + angle + ')">';
        forms.push(frame + '<g transform="translate(13 -26)">' + motif.art + '</g></g>');
        if (reflect.checked) forms.push(frame + '<g transform="scale(-1 1) translate(13 -26)">' + motif.art + '</g></g>');
      }
      $('#symRepeat').innerHTML = '<rect width="96" height="96" fill="#173e37"/>' +
        '<path d="M96 0H0V96" fill="none" stroke="#5b8d7f" stroke-width="1.2"/>' +
        '<g transform="translate(48 48)">' + forms.join('') + '</g>';
      $('#symRepeat').setAttribute('y', '72');
      $('#patternCrop').setAttribute('y', mode ? '0' : '72');
      $('#patternCrop').setAttribute('height', mode ? '240' : '96');
      show('#slideResult', status);
    }
    function stopSlide() {
      for (const animation of animations) animation.cancel();
      animations = [];
      tracer.setAttribute('hidden', '');
      slide.removeAttribute('aria-disabled');
    }
    function edit() {
      stopSlide();
      guess.value = '0';
      render();
      status = join(copyCount(copies), patternEdit);
      show('#slideResult', status);
    }
    slide.onclick = () => {
      if (animations.length) return;
      const result = join(slideFeedback[+guess.value === 1 ? 0 : +guess.value === 2 ? 1 : 2], slideCopy);
      function finish() {
        stopSlide();
        explored = true;
        status = result;
        render();
      }
      if (reduced.matches || !field.animate) {
        finish();
        return;
      }
      status = patternWatching;
      show('#slideResult', status);
      slide.setAttribute('aria-disabled', 'true');
      tracer.removeAttribute('hidden');
      animations = [field, tracer].map(element => element.animate(
        [{transform: 'translateX(0)'}, {transform: 'translateX(96px)'}],
        {duration: 650, easing: 'ease-in-out'}));
      animations[0].onfinish = finish;
    };
    reflect.onchange = turn.onchange = select.onchange = edit;
    modeButtons.forEach((button, index) => {
      button.onclick = () => {
        mode = index;
        edit();
      };
    });
    $('#resetPattern').onclick = () => {
      mode = 0;
      select.value = '0';
      reflect.checked = turn.checked = false;
      edit();
    };
    Lab.onLang(() => {
      translateSelect(select, motifs.map(motif => motif.name));
      translateSelect(guess, patternOptions);
      render();
    });
    return () => [status, ...(explored ? [patternModes[mode], motifs[+select.value].name, motifs[+select.value].note] : []),
      ...(fish.hidden ? [] : [fishCaption])];
  }

  const goal = Array.from({length: 16}, (_, index) => (index + 1) % 16);
  const starts = [[...goal.slice(0, 13), 0, 14, 15], [...goal.slice(0, 13), 15, 14, 0]];
  const puzzlePrompts = [
    words('Try sliding 14 into the space. Can you find the last move?', '先把 14 滑进空格。你能找到最后一步吗？'),
    words('Only 14 and 15 have traded places. Try a few slides.', '只有 14 和 15 换了位置。试着滑动几步。')
  ];
  const puzzleOptions = [fitOptions[0], words('Yes, it can be solved', '可以复原'), words('No, it can’t be solved', '无法复原')];
  const puzzleSolved = words('★ Solved! Every tile is in order.', '★ 解开了！数字块都排好了。');
  const illegalSlide = words('Try a tile touching the space along an edge.', '试试和空格共边的数字块。');
  const puzzleMove = tile => words('Slid tile ' + tile + '.', '数字块 ' + tile + ' 滑进了空格。');
  const parityWord = odd => odd ? words('The sum is odd.', '和是奇数。') : words('The sum is even.', '和是偶数。');
  const puzzleWhy = words('The goal has an odd sum. The swapped board stays even after every legal slide.', '目标的和是奇数。换过数字块的开局，无论怎么合法滑动，和都是偶数。');
  const puzzleFeedback = [words('Here’s the trick.', '谜底就在这里。'), words('It looks close. Check the sum after each slide.', '看起来只差一点。每滑一步，都可以看看两数之和。'), promises[0]];
  const emptySlot = words('Empty space', '空格');
  const tileName = (tile, adjacent) => adjacent ? words('Slide tile ' + tile, '滑动数字块 ' + tile) : words('Tile ' + tile, '数字块 ' + tile);
  const inversionCount = n => words('Inversions: ' + n + '.', '逆序数为 ' + n + '。');
  const blankCount = n => words('Blank row from bottom: ' + n + '.', '空格在倒数第 ' + n + ' 行。');
  const sumCount = n => words('Sum: ' + n + '.', '两数之和为 ' + n + '。');
  function setupPuzzle() {
    const play = $('#puzzleBoard'), guess = $('#puzzleGuess');
    const presets = [$('#nearPuzzle'), $('#swappedPuzzle')];
    const buttons = goal.map(() => {
      const button = document.createElement('button');
      button.type = 'button';
      return button;
    });
    play.replaceChildren(...buttons);
    let tiles, mode, status, inversions, blankFromBottom, focusIndex, answer;
    const row = index => Math.floor(index / 4);
    function legal(index, empty) {
      return Math.abs(row(index) - row(empty)) + Math.abs(index % 4 - empty % 4) === 1;
    }
    function render() {
      const blank = tiles.indexOf(0);
      const visible = tiles.filter(Boolean);
      inversions = 0;
      visible.forEach((tile, index) => {
        for (let next = index + 1; next < visible.length; next++) {
          if (tile > visible[next]) inversions++;
        }
      });
      blankFromBottom = 4 - row(blank);
      show('#puzzleStatus', status);
      $('#puzzlePrediction').hidden = mode !== 1 || !!answer;
      $('#parityPanel').hidden = !answer;
      if (answer) show('#parityAnswer', answer);
      show('#parityNow', parityWord((inversions + blankFromBottom) % 2));
      $('#inversions').textContent = inversions;
      $('#blankRow').textContent = blankFromBottom;
      $('#paritySum').textContent = inversions + blankFromBottom;
      presets.forEach((button, index) => button.setAttribute('aria-pressed', String(index === mode)));
      buttons.forEach((button, index) => {
        const tile = tiles[index], adjacent = legal(index, blank);
        button.textContent = tile || '';
        button.classList.toggle('blank', !tile);
        button.classList.toggle('legal', adjacent);
        button.classList.toggle('flagged', mode === 1 && (tile === 14 || tile === 15));
        button.setAttribute('aria-label', L(tile ? tileName(tile, adjacent) : emptySlot));
        button.tabIndex = index === focusIndex ? 0 : -1;
      });
    }
    function load(index) {
      mode = index;
      answer = undefined;
      guess.value = '0';
      status = puzzlePrompts[index];
      tiles = starts[index].slice();
      focusIndex = index === 0 ? 14 : 13;
      render();
    }
    buttons.forEach((button, index) => {
      button.onclick = event => {
        const blank = tiles.indexOf(0);
        if (!legal(index, blank)) {
          status = illegalSlide;
          render();
          return;
        }
        const tile = tiles[index];
        const destination = buttons[blank];
        const x = button.offsetLeft - destination.offsetLeft, y = button.offsetTop - destination.offsetTop;
        [tiles[index], tiles[blank]] = [tiles[blank], tile];
        const solved = tiles.every((value, slot) => value === goal[slot]);
        status = solved ? puzzleSolved : puzzleMove(tile);
        focusIndex = buttons.findIndex((_, slot) => legal(slot, index));
        if (legal(index + 1, index) && index % 4 < 3) focusIndex = index + 1;
        render();
        if (!reduced.matches && destination.animate) {
          for (const item of play.getAnimations({subtree: true})) item.cancel();
          destination.animate([{transform: 'translate(' + x + 'px, ' + y + 'px)', zIndex: 1}, {transform: 'none', zIndex: 1}],
            {duration: 175, easing: 'ease-out'});
        }
        if (event.detail === 0) buttons[focusIndex].focus();
      };
    });
    play.onkeydown = event => {
      const index = buttons.indexOf(event.target);
      const next = {ArrowLeft: index % 4 ? index - 1 : index, ArrowRight: index % 4 < 3 ? index + 1 : index,
        ArrowUp: index >= 4 ? index - 4 : index, ArrowDown: index < 12 ? index + 4 : index}[event.key];
      if (index < 0 || next === undefined) return;
      event.preventDefault();
      buttons[focusIndex].tabIndex = -1;
      focusIndex = next;
      buttons[next].tabIndex = 0;
      buttons[next].focus();
    };
    presets.forEach((button, index) => { button.onclick = () => load(index); });
    $('#resetPuzzle').onclick = () => load(mode);
    $('#puzzleReveal').onclick = () => {
      answer = join(puzzleFeedback[+guess.value], puzzleWhy);
      render();
      $('#parityAnswer').focus();
    };
    load(0);
    Lab.onLang(() => {
      translateSelect(guess, puzzleOptions);
      render();
    });
    return () => [status, ...(answer ? [answer, inversionCount(inversions), blankCount(blankFromBottom),
      sumCount(inversions + blankFromBottom), parityWord((inversions + blankFromBottom) % 2)] : []),
      ...[0, 1, 2, 3].map(index => {
        const cells = tiles.slice(index * 4, index * 4 + 4);
        return words('Row ' + (index + 1) + '. ' + cells.map(tile => tile || 'space').join(', ') + '.',
          '第 ' + (index + 1) + ' 行。' + cells.map(tile => tile || '空格').join('，') + '。');
      })];
  }

  const publicDomain = words('Public domain', '公有领域');
  const photos = [
    {
      src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/da/Gardens-window.JPG/500px-Gardens-window.JPG',
      full: 'https://upload.wikimedia.org/wikipedia/commons/d/da/Gardens-window.JPG',
      page: 'https://commons.wikimedia.org/wiki/File:Gardens-window.JPG',
      credit: 'Shizhao · JesseW900',
      license: publicDomain,
      kind: words('China · Garden window', '中国 · 园林窗格'),
      en: 'A window at Hupao Spring in Hangzhou. Find a bent line and look for its mirror partner.',
      zh: '杭州虎跑泉的园林窗格。沿着窗格的一条折线走，找找它在另一侧的镜像。'
    },
    {
      src: 'https://upload.wikimedia.org/wikipedia/commons/1/12/Alhambra-p3-closeup.jpg',
      page: 'https://commons.wikimedia.org/wiki/File:Alhambra-p3-closeup.jpg',
      credit: 'Dmharvey', license: 'CC BY-SA 3.0', kind: words('Spain · Alhambra', '西班牙 · 阿尔罕布拉宫'),
      en: 'Tiles at the Alhambra in Granada, Spain. Find where three matching shapes meet. Imagine a 120° turn there.',
      zh: '西班牙格拉纳达阿尔罕布拉宫的瓷砖。找一个三个相同图形相接的点，想象围绕它旋转 120°。'
    },
    {
      src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0b/Snowflake_-_By_Wilson_Bentley_ca._1905_-_MoPA.jpg/500px-Snowflake_-_By_Wilson_Bentley_ca._1905_-_MoPA.jpg',
      full: 'https://upload.wikimedia.org/wikipedia/commons/0/0b/Snowflake_-_By_Wilson_Bentley_ca._1905_-_MoPA.jpg',
      page: 'https://commons.wikimedia.org/wiki/File:Snowflake_-_By_Wilson_Bentley_ca._1905_-_MoPA.jpg',
      credit: 'Wilson A. Bentley · MoPA', license: publicDomain,
      kind: words('Snow crystal', '雪晶'),
      en: 'Wilson Bentley photographed this crystal around 1905 in the US. Compare its six arms. Can you spot small differences?',
      zh: '约在 1905 年，威尔逊·本特利在美国拍下了这枚雪晶。比较它的六条枝杈，你能找出细节上的差别吗？'
    },
    {
      type: 'youtube', yt: 'mH0oCDa74tE', credit: '3Blue1Brown', license: 'YouTube',
      kind: words('Video · English', '视频 · 英语'),
      en: 'Start with the snowflake and square. When does swapping the moves change the result?',
      zh: '先看影片开头的雪花和方砖。什么时候交换操作顺序，会得到不同的结果？'
    }
  ];
  const question = (q, options, explain) => ({q, options, explain, answer: 0});
  const quiz = [
    question(words('Which move is a symmetry of a square on a fixed outline?', '下面哪种变换能让正方形与原来的轮廓重合？'), [
      words('Turn it 90° about its center.', '绕中心旋转 90°。'),
      words('Turn it 45° about its center.', '绕中心旋转 45°。'),
      words('Slide it one side length to the right.', '向右平移一个边长。'),
      words('Double its side lengths.', '把边长变成原来的两倍。')
    ], words('Each corner reaches the next corner. Every side lines up with a side of the outline.',
      '旋转四分之一圈后，每个顶点来到相邻顶点的位置，每条边也都和原来的一条边重合。')),
    question(words('Do a quarter turn clockwise, then another quarter turn clockwise. What is the net move?',
      '连续两次顺时针旋转 90°，合起来等于什么变换？'), [
      words('A 180° turn', '旋转 180°'), words('A vertical flip', '沿竖直轴翻折'),
      words('A 90° turn', '旋转 90°'), words('The identity', '原地不动')
    ], words('The two turns add to 180°. Corner A goes to the opposite corner of the square.', '两个 90° 相加是 180°。A 点转到了正方形的对角。')),
    question(words('What does a vertical flip followed by the same vertical flip give?', '连续两次沿同一条竖直轴翻折，结果是什么？'), [
      words('The identity I', '单位元 I'), words('A half-turn', '旋转半周'),
      words('A diagonal flip', '沿对角线翻折'), words('A horizontal flip', '沿水平轴翻折')
    ], words('The second flip sends every point back. A reflection is its own inverse.', '第二次翻折把每个点都送回原处。轴对称变换的逆变换就是它本身。')),
    question(words('A starts at (−1, 1). R is a clockwise quarter turn. V flips left to right. Which order sends A to (1, −1)?',
      'A 点在 (−1, 1)。R 表示顺时针旋转 90°，V 表示沿竖直轴翻折。哪个顺序会把 A 送到 (1, −1)？'), [
      words('V first, then R', '先 V，再 R'), words('R first, then V', '先 R，再 V'),
      words('Both orders', '两种顺序都可以'), words('Neither order', '两种顺序都不行')
    ], words('V takes A from upper left to upper right. R then takes it to lower right. In the other order, A ends up back at upper left.',
      'V 把 A 从左上角送到右上角，R 再把它送到右下角。交换顺序，A 最后会回到左上角。')),
    question(words('In the Cayley table, the row is first and the column is second. What belongs in row R², column R³?',
      '在凯莱表中先做行标的变换，再做列标的变换。R² 行、R³ 列应填什么？'), [
      words('R (90° turn)', 'R（旋转 90°）'), words('I (stay put)', 'I（原地不动）'),
      words('V (vertical flip)', 'V（沿竖直轴翻折）'), words('R³ (270° turn)', 'R³（旋转 270°）')
    ], words('180° + 270° = 450°. Take away one full 360° turn and 90° remains.', '180°＋270°＝450°。减去一整圈 360°，还剩 90°。')),
    question(words('How many symmetries does the ideal six-armed snowflake have, including the identity?',
      '理想的六臂雪花共有多少种对称变换？把原地不动也算在内。'), [
      words('12 symmetries', '12 种'), words('6 symmetries', '6 种'), words('8 symmetries', '8 种'), words('3 symmetries', '3 种')
    ], words('There are six turns including the identity, and six reflection axes.', '有 6 种旋转（含原地不动），还有 6 条对称轴，每条对应一种翻折。')),
    question(words('Which property makes a wallpaper pattern different from a frieze strip?', '平面图案和带状图案的主要区别是什么？'), [
      words('It repeats by slides in two independent directions.', '它沿两个不平行的方向平移重复。'),
      words('It must have a reflection axis.', '它一定有对称轴。'),
      words('It must have sixfold rotational symmetry.', '它一定有六重旋转对称。'),
      words('It has exactly one direction of translation.', '它只有一个平移方向。')
    ], words('A frieze repeats along its length. A wallpaper pattern repeats in two directions that are not parallel.', '带状图案沿条带方向重复，平面图案沿两个不平行的方向重复。')),
    question(words('In the 15-puzzle, 14 and 15 are swapped from the goal. Why can no legal moves solve it?',
      '从目标局面出发，只交换 14 和 15。为什么无法通过合法滑动复原？'), [
      words('Its sum stays even. The goal has an odd sum.', '它的两数之和始终是偶数，目标局面的和却是奇数。'),
      words('A vertical slide always fixes it.', '竖着滑一步就一定能复原。'),
      words('An even sum always becomes odd after a slide.', '和为偶数时，滑一步就会变成奇数。'),
      words('The blank cannot move from the last row.', '空格无法离开最后一行。')
    ], words('Add inversions and the blank’s row from the bottom. Legal slides keep that sum odd or even.',
      '逆序数加上空格的倒数行号，交换后的开局得到偶数，目标局面得到奇数。合法滑动不会改变这个和的奇偶性。')),
    question(words('Which move undoes a 90° clockwise turn?', '哪种变换可以撤销一次顺时针 90° 的旋转？'), [
      words('A 270° clockwise turn', '顺时针旋转 270°'), words('Another 90° clockwise turn', '再顺时针旋转 90°'),
      words('A 180° clockwise turn', '顺时针旋转 180°'), words('A vertical flip', '沿竖直轴翻折')
    ], words('Together, 90° and 270° make 360°, one full turn.', '90° 和 270° 加起来是 360°，刚好转了一整圈。')),
    question(words('Which move always works on a repeating strip?', '带状图案做哪种变换后一定会重合？'), [
      words('Slide one whole repeat along the strip.', '沿条带方向平移一个完整单元。'), words('Slide half a repeat along the strip.', '沿条带方向平移半个单元。'),
      words('Turn a quarter turn.', '旋转四分之一圈。'), words('Slide straight across the strip.', '垂直于条带方向平移。')
    ], words('Each complete repeat slides into the place of its neighbor.', '每个完整单元都平移到旁边相同的单元所在的位置。'))
  ];
  const mediaOpen = words('Look closer', '放大看看');
  const mediaSource = words('Original on Wikimedia Commons', '维基共享资源原图');
  const videoSource = words('Watch on YouTube', '在 YouTube 上观看');
  const mediaCredit = item => words(
    'Credit: ' + item.credit + ' · ' + (item.license === publicDomain ? publicDomain.en : item.license),
    '来源：' + item.credit + ' · ' + (item.license === publicDomain ? publicDomain.zh : item.license));
  const mediaLabel = item => words(mediaOpen.en + ' · ' + item.kind.en, mediaOpen.zh + ' · ' + item.kind.zh);
  const mediaRecovery = words('Open the original if the image cannot load here.', '如果图片未能加载，可以打开原图。');

  function setupGallery() {
    const gallery = $('#symGallery'), dialog = $('#symMedia'), viewer = $('#mediaView');
    const source = $('#mediaSource'), close = $('#closeMedia');
    let index = 0;
    function decorate() {
      Lab.$$('.lp-card', gallery).forEach((card, i) => {
        const wrap = $('.lp-imgwrap', card), item = photos[i];
        if (!wrap || $('.sym-media-trigger', wrap)) return;
        // The gallery’s shared default opens a pointer-only overlay. This lesson uses a modal dialog.
        card.removeAttribute('data-lp-id');
        card.removeAttribute('title');
        const trigger = document.createElement('button');
        trigger.className = 'sym-media-trigger';
        trigger.type = 'button';
        trigger.setAttribute('aria-label', L(mediaLabel(item)));
        trigger.setAttribute('aria-haspopup', 'dialog');
        if (!item.yt) {
          const cue = document.createElement('span');
          cue.textContent = L(mediaOpen);
          cue.setAttribute('aria-hidden', 'true');
          trigger.append(cue);
        }
        trigger.onclick = () => open(i);
        wrap.append(trigger);
      });
    }
    function renderCaption() {
      const item = photos[index];
      show('#mediaTitle', item.kind);
      show('#mediaCaption', item);
      show('#mediaCredit', mediaCredit(item));
      show('#mediaSource', item.yt ? videoSource : mediaSource);
      if (viewer.firstElementChild?.tagName === 'IFRAME') viewer.firstElementChild.title = L(item.kind);
      if (viewer.firstElementChild?.tagName === 'IMG') viewer.firstElementChild.alt = L(item);
      if (viewer.firstElementChild?.tagName === 'P') viewer.firstElementChild.textContent = L(mediaRecovery);
    }
    function open(next) {
      index = next;
      const item = photos[index];
      source.href = item.yt ? 'https://www.youtube.com/watch?v=' + item.yt : item.page;
      if (item.yt && location.protocol !== 'file:') {
        const frame = document.createElement('iframe');
        frame.referrerPolicy = 'strict-origin-when-cross-origin';
        frame.allow = 'encrypted-media; picture-in-picture; fullscreen';
        frame.src = 'https://www.youtube-nocookie.com/embed/' + item.yt + '?rel=0&playsinline=1';
        viewer.replaceChildren(frame);
      } else {
        const img = new Image();
        img.referrerPolicy = 'no-referrer';
        img.onerror = () => {
          const note = document.createElement('p');
          note.textContent = L(mediaRecovery);
          viewer.replaceChildren(note);
        };
        img.src = item.yt ? 'https://i.ytimg.com/vi/' + item.yt + '/hqdefault.jpg' : item.full || item.src;
        viewer.replaceChildren(img);
      }
      renderCaption();
      dialog.showModal();
      close.focus();
    }
    close.onclick = () => dialog.close();
    dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
    dialog.onclose = () => {
      viewer.replaceChildren();
      Lab.$$('.sym-media-trigger', gallery)[index]?.focus();
    };
    LabPhotos.render(gallery, photos.map(item => ({
      ...item,
      get license() { return L(item.license); }
    })));
    decorate();
    new MutationObserver(decorate).observe(gallery, {childList: true, subtree: true});
    Lab.onLang(() => { if (dialog.open) renderCaption(); });
    return () => photos.flatMap(item => [item.kind, item, mediaCredit(item), mediaLabel(item)]);
  }

  const quizPositive = words('★ You got it.', '★ 答对了。');
  const quizNudge = words('Try this idea:', '可以这样想：');
  function quizFeedback(q, correct) {
    return correct ? quizPositive : join(quizNudge, q.options[q.answer]);
  }
  function setupQuiz() {
    const element = $('#quiz');
    Lab.quiz(element, quiz, {count: quiz.length, pool: quiz});
    const feedback = $('.feedback', element), explain = $('.explain', element);
    const questionText = $('.qtext', element), next = $('.qnext', element);
    questionText.tabIndex = feedback.tabIndex = -1;
    function update() {
      if (!feedback.textContent) return;
      const q = quiz.find(item => L(item.explain) === explain.textContent);
      if (q) feedback.textContent = L(quizFeedback(q, !$('.opt.wrong', element)));
    }
    element.addEventListener('click', event => {
      if (event.target.closest('.opt')) {
        update();
        if (event.detail === 0) feedback.focus();
      } else if (event.target === next && event.detail === 0) {
        questionText.focus();
      }
    });
    Lab.onLang(update);
  }

  const footerCopy = words('Math enrichment · Symmetry, rotation and translation', '数学拓展 · 轴对称、旋转与平移');
  const voiceLabel = words('Read-aloud voice', '朗读声音');
  function translateSharedControls() {
    show('.lab-footer > p', footerCopy);
    for (const [selector, copy] of [['.lab-theme', Lab.UI.theme], ['.lab-voice', voiceLabel]]) {
      const control = $(selector);
      control.setAttribute('aria-label', L(copy));
      control.title = L(copy);
    }
  }

  function registerReading(panels) {
    const reading = [
      noMoves, tileReset, footerCopy, voiceLabel, Lab.UI.theme, ...fitOptions, ...cornerNames, chooseTurn, ...patternOptions, ...puzzleOptions,
      ...promises.map(item => join(item, tileFit)),
      ...squareOptionLabels, pickPair, waitPair, tableReset,
      ...cornerNames.flatMap(point => pairGuessCopy.map(item => join(item, landing(point)))),
      ...orderExamples.map(([a, b]) => comparisonCopy(a, b)),
      ...patternModes, ...patternTurns, ...slideFeedback.map(item => join(item, slideCopy)), patternWatching,
      ...[1, 2, 4, 8].flatMap(count => [copyCount(count), join(copyCount(count), patternEdit)]),
      ...motifs.flatMap(item => [item.name, item.note]),
      ...puzzlePrompts, puzzleSolved, illegalSlide, ...puzzleFeedback.map(item => join(item, puzzleWhy)),
      parityWord(true), parityWord(false), emptySlot, mediaOpen, mediaSource, videoSource, mediaRecovery,
      ...goal.filter(Boolean).flatMap(tile => [words(String(tile), String(tile)), puzzleMove(tile), tileName(tile, true), tileName(tile, false)]),
      ...Array.from({length: 106}, (_, n) => inversionCount(n)),
      ...Array.from({length: 109}, (_, n) => sumCount(n + 1)),
      ...[1, 2, 3, 4].map(blankCount),
      ...Array.from({length: 65}, (_, count) => tableProgress(count)),
      ...quiz.map(item => quizFeedback(item, false)), quizPositive, Lab.UI.again, Lab.UI.nextQ
    ];
    for (const shape of shapes) {
      const n = shape.sides;
      reading.push(shape.name, shape.count, turnButton(n));
      for (const move of listMoves(n)) {
        reading.push(moveLabel(move, n), machineState(move, n));
        if (move.turn === 0 || move.turn === 1) {
          for (let step = 1; step <= 8; step++) reading.push(historyStep(step, move, n));
        }
      }
      for (let step = 0; step <= 6; step++) reading.push(scrubCopy(n, step * 60 / n));
    }
    for (const move of squareMoves) reading.push(pointText(move));
    for (let first = 0; first < 8; first++) {
      for (let second = 0; second < 8; second++) {
        const outcome = product(first, second);
        reading.push(tableCellCopy(first, second), tableCellCopy(first, second, outcome), pairCopy(first, second, outcome), pairPlan(first, second));
      }
    }
    const format = (copy, fields) => words(
      copy.en.replace(/\{(\w+)\}/g, (_, key) => fields[key]),
      copy.zh.replace(/\{(\w+)\}/g, (_, key) => fields[key]));
    for (let n = 1; n <= quiz.length; n++) reading.push(format(Lab.UI.q, {n, t: quiz.length}));
    for (let s = 0; s <= quiz.length; s++) reading.push(format(Lab.UI.done, {s, t: quiz.length}));

    // Register closed challenges and controls as well as the visible reading blocks.
    Lab.readAll(() => asReadRows([
      ...reading, ...Object.values(panels).flatMap(readPanel => readPanel()),
      ...Lab.$$('main [data-zh], .sym-hero [data-zh]')
        .map(el => words(el.dataset.en ?? el.textContent, el.dataset.zh))
    ]));
    Lab.registerPool(asReadRows(quiz.flatMap(item => [item.q, ...item.options, item.explain])));
  }
  function readSeries(items) {
    const lang = Lab.lang;
    const step = index => {
      if (index < items.length && Lab.lang === lang) {
        Lab.speak(items[index][lang], {lang, onend: ok => { if (ok) step(index + 1); }});
      }
    };
    Lab.unhalt();
    step(0);
  }
  Lab.ready(() => {
    Lab.onLang(translateSharedControls);
    const panels = {machine: setupMachine(), table: setupTable(), patterns: setupStudio(),
      puzzle: setupPuzzle(), gallery: setupGallery()};
    Lab.$$('.sym-listen').forEach(button => {
      button.onclick = () => readSeries(panels[button.dataset.listen]());
    });
    setupQuiz();
    registerReading(panels);
  });
})();
