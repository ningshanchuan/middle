(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const words = (en, zh) => ({ en, zh });
  const together = (first, second) => words(first.en + ' ' + second.en, first.zh + second.zh);
  const button = (text, className = 'prime-button') => {
    const element = document.createElement('button');
    element.type = 'button';
    element.className = className;
    element.textContent = text;
    return element;
  };
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const labels = {
    '#sieve-actions': words('Predict and sift', '先猜，再动手筛'),
    '#spiral-guess': words('Predict the prime pattern', '猜猜质数怎样排列'),
    '#spiral-modes': words('Choose a prime pattern', '选择一种质数图案'),
    '#euclid-choices': words('Predict whether a listed prime divides the result', '猜清单上有没有质数能整除结果'),
    '#euclid-groups': words('Beads per group', '每组的珠子数'),
    '#euclid-extra': words('Predict whether the larger result is prime', '猜新的结果是不是质数'),
    '#clock-choices': words('Predict the cycle that meets later', '猜哪个周期会更晚重逢'),
    '#crt-guesses': words('Predict the troop count', '猜猜一共有多少人'),
    '#lock-choices': words('Choose the prime gears', '选择一对质数齿轮')
  };
  const copy = {
    sieveStart: words('Choose 9 or 11 to start sifting.', '选 9 或 11，开始筛数字。'),
    sieveTwo: words('Count by twos from zero to find multiples of 2. Keep 2 and cross out the other positive multiples.', '从 0 开始每次加 2，就能找到 2 的倍数。保留 2，划掉其他正倍数。'),
    sieveThreeYes: words('Good eye! 9 makes a 3-by-3 square, so 11 survives.', '看得准！9 能排成 3 行 3 列，所以留下的是 11。'),
    sieveThreeNo: words('9 fits in a 3-by-3 square. 11 only fits in one row or column.', '9 能排成 3 行 3 列。11 只能排成一行或一列。'),
    primeDefinition: words('A prime has exactly two factors: 1 and itself.', '质数恰好有两个因数：1 和它本身。'),
    sieveOne: words('1 has just one positive factor, so we set it aside.', '1 只有一个正因数，所以先把它放在一边。'),
    sieveDone: words('★ You found 46 primes! These steps are called the Sieve of Eratosthenes.', '★ 你找到了 46 个质数！这个方法叫作埃拉托斯特尼筛法。'),
    sievePrime: words('Confirmed prime', '已确认是质数'),
    sieveComposite: words('Crossed out', '已划掉'),
    sieveUntested: words('Still in the sieve', '仍在筛中'),
    sieveAside: words('Set aside', '已排除'),
    treeStart: words('Start with the top block.', '先拆最上面的积木。'),
    treeChoose: words('Which pair fits? A factor divides the block’s number evenly.', '哪一对能拼回去？因数能整除积木上的数。'),
    treeTryAgain: words('That pair makes a different number. Try the other pair.', '这一对乘出了别的数。试试另一对。'),
    treeInvalid: words('Choose a whole number from 2 to 999.', '请输入 2 到 999 之间的整数。'),
    treeSplit: words('Nice split. Take another branch until the tree has only prime leaves.', '拆得好！再拆一根树枝，直到所有叶子都是质数。'),
    treeDone: words('★ Prime leaves found! Different splits give the same prime factors, including repeats.', '★ 找到所有质数叶子了！换一种拆法，质因数及其出现次数也一样。'),
    treeAlready: words('This seed is already prime. The tree needs only one leaf.', '这个数本身就是质数，一片叶子就够了。'),
    parts: words('Prime factors', '质因数'),
    split: words('Split', '拆分'),
    multiply: words('times', '乘'),
    cover: words('Trace the streaks', '照亮斜线'),
    spiralYes: words('★ You spotted it! Some diagonals have lots of primes.', '★ 你猜中了！有些斜线上的质数特别多。'),
    spiralNo: words('Up close, the dots look scattered. Step back to see diagonal streaks.', '凑近看，亮点似乎很散。拉远一点，就能看见斜线。'),
    diagonal: words('This is an Ulam spiral. Follow the gold dots along two sample streaks.', '这就是乌拉姆螺旋。沿着金点找找这两条斜线。'),
    twins: words('Twin primes are two primes two apart, like 11 and 13.', '相差 2 的两个质数叫孪生质数，比如 11 和 13。'),
    gaps: words('The primes 113 and 127 have a gap of 14. Every whole number between them is composite.', '113 和 127 都是质数，相差 14。它们之间的整数全是合数。'),
    euclidStart: words('Will one more bead fit?', '再来一颗珠子，还能分完吗？'),
    euclidNone: words('★ Exactly! One bead is left over every time. Here, 31 itself is prime.', '★ 猜对了！每种分法都多出一颗珠子。这一次，31 本身就是质数。'),
    euclidYes: words('One bead is left over every time. Here, 31 itself is prime.', '每种分法都多出一颗珠子。这一次，31 本身就是质数。'),
    euclidExtraYes: words('It looks prime, but 30,031 = 59 × 509. Both factors are new to the list.', '看起来像质数，但 30,031＝59×509。这两个质因数都不在清单里。'),
    euclidExtraNo: words('Exactly. 30,031 = 59 × 509. Both prime factors are new to the list.', '答对了！30,031＝59×509。这两个质因数都不在清单里。'),
    year: words('Year', '年份'),
    predator: words('Model predator', '假想天敌'),
    cycle12: words('12-year model', '12 年模型'),
    cycle13: words('13-year cycle', '13 年周期'),
    cycle17: words('17-year cycle', '17 年周期'),
    clockYes: words('★ The 13-year cycle takes longer. 12 already lands on a four-year mark.', '★ 13 年周期等得更久。第 12 年正好落在天敌的周期上。'),
    clockNo: words('Check the squares. 12 already lands on a four-year mark.', '看看方块。第 12 年正好落在天敌的周期上。'),
    clockLcm: words('The least common multiple is the first positive year they share.', '它们共有的第一个正整数年份，就是最小公倍数。'),
    crtStart: words('Pick a possible troop count to make the groups.', '选一个可能的人数，看看能怎么分组。'),
    crtMatch: words('★ All three clues match! 23 is the smallest positive answer.', '★ 三条线索全对上了！最小的正整数答案是 23。'),
    crtAgain: words('★ All three clues match again! 128 is 105 more than 23.', '★ 又全对上了！128 比 23 多了 105。'),
    crtJumpShort: words('15 makes full groups of 3 and 5. Look what happens to the groups of 7.', '15 能按 3 或 5 分完。看看 7 人一组的余数变了没有。'),
    crtJumpYes: words('105 is the smallest positive multiple of 3, 5 and 7. All three remainders stay the same.', '105 是 3、5、7 的最小公倍数。增加 105 人，三个余数都不变。'),
    lockLeft: words('11 × 19 makes 209. Try a pair with a product a little larger.', '11×19＝209。试试乘积再大一点的一对。'),
    lockOpen: words('★ It opens! 13 × 17 makes 221. Now try guessing the factors without any choices.', '★ 打开了！13×17＝221。想想如果没有选项，找因数会不会更难？')
  };
  const write = (selector, value) => {
    const element = $(selector);
    const text = L(value);
    if (element.textContent !== text) element.textContent = text;
  };
  const press = (selector, value, key) => {
    $$(selector).forEach(node => node.setAttribute('aria-pressed', String(node.dataset[key] === String(value))));
  };
  const onButtons = (selector, key, handler) => {
    $$(selector).forEach(node => node.addEventListener('click', () => handler(node.dataset[key], node)));
  };
  const activityJump = $('#activity-jump');
  document.addEventListener('click', event => {
    const link = event.target.closest('.lab-nav .links a, .prime-cover a[href^="#"], .mobile-jump a');
    const section = link && document.getElementById(link.hash.slice(1));
    if (!section || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (activityJump.contains(link)) activityJump.open = false;
    section.tabIndex = -1;
    section.focus({ preventScroll: true });
  });
  const integers = (start, end) => Array.from({ length: end - start + 1 }, (_, index) => index + start);
  const numberFormat = new Intl.NumberFormat('en-US');
  const format = number => numberFormat.format(number);
  const maximum = 40000;
  const primes = new Uint8Array(maximum + 1).fill(1, 2);
  for (let divisor = 2; divisor * divisor <= maximum; divisor++) {
    if (!primes[divisor]) continue;
    for (let multiple = divisor * divisor; multiple <= maximum; multiple += divisor) primes[multiple] = 0;
  }

  // The sieve keeps the number grid intact while each pass changes the marked cells.
  const sieveDivisors = [2, 3, 5, 7, 11, 13];
  const sieveSteps = sieveDivisors.map(n => words('Sift with ' + n, '用 ' + n + ' 筛一轮'));
  const sieveNotes = [3, 5, 7, 11].map(n => words(
    'Keep ' + n + '. Its other multiples all have more than two factors.',
    '保留 ' + n + '。它的其他倍数都有两个以上的因数。'
  ));
  const sieveFinish = words('Reveal all 46 primes', '点亮全部 46 个质数');
  const sieveCells = integers(1, 200).map(n => {
    const tile = document.createElement('span');
    tile.className = 'sieve-cell';
    tile.textContent = n;
    $('#sieve-grid').append(tile);
    return tile;
  });
  let sieveGuess = null;
  let sievePass = 0;
  const sieveFinalStep = words('Every remaining number above 1 is prime. Reveal the survivors.', '留下的大于 1 的数全是质数。点亮它们吧。');
  const getSieveMessage = () => {
    if (sievePass > 6) return copy.sieveDone;
    if (sieveGuess === null) return copy.sieveStart;
    if (sievePass === 0) return sieveGuess === 11 ? copy.sieveThreeYes : copy.sieveThreeNo;
    if (sievePass === 1) return copy.sieveTwo;
    return sievePass === 6 ? sieveFinalStep : sieveNotes[sievePass - 2];
  };
  function drawSieveArrays() {
    const arrays = $('#sieve-arrays');
    arrays.hidden = sievePass > 2;
    const shapes = sieveGuess === null ? [[9, 5], [11, 6]] : [[9, 3], [11, 11]];
    arrays.replaceChildren(...shapes.map(([n, columns]) => {
      const example = document.createElement('div');
      example.className = 'sieve-array';
      example.textContent = n;
      const dots = document.createElement('span');
      dots.className = 'sieve-array-dots';
      dots.style.setProperty('--columns', columns);
      for (let i = 0; i < n; i++) dots.append(document.createElement('i'));
      example.append(dots);
      return example;
    }));
  }
  function drawSieve(animate = false) {
    const used = sieveDivisors.slice(0, sievePass);
    const current = used.at(-1);
    const finished = sievePass > sieveDivisors.length;
    sieveCells.forEach((tile, index) => {
      const n = index + 1;
      const crossedBy = used.find(p => n !== p && n % p === 0);
      const aside = n === 1 && sievePass > 0;
      const prime = used.includes(n) || (finished && primes[n]);
      tile.classList.toggle('marked', Boolean(crossedBy));
      tile.classList.toggle('aside', aside);
      tile.classList.toggle('prime', Boolean(prime));
      tile.classList.toggle('active', Boolean(!finished && n === current));
      tile.classList.toggle('guessed', n === sieveGuess && sievePass < 3);
      tile.classList.toggle('fresh', Boolean(animate && !finished && crossedBy && crossedBy === current));
      tile.style.setProperty('--delay', Math.min(index * 4, 135) + 'ms');
      const state = prime ? copy.sievePrime : crossedBy ? copy.sieveComposite : aside ? copy.sieveAside : copy.sieveUntested;
      tile.setAttribute('aria-label', n + ' · ' + L(state));
      tile.setAttribute('role', 'img');
    });
    $('#sieve-step').hidden = sieveGuess === null || finished;
    $('#sieve-reset').hidden = sieveGuess === null;
    $('#sieve-legend').hidden = sievePass === 0;
    $('#sieve-why').hidden = !finished;
    $$("#sieve-actions [data-sieve-guess]").forEach(node => { node.hidden = sieveGuess !== null; });
    press('[data-sieve-guess]', sieveGuess, 'sieveGuess');
    write('#sieve-step', sieveSteps[sievePass] || sieveFinish);
    const message = getSieveMessage();
    write('#sieve-feedback', sieveGuess !== null && sievePass === 0 ? together(message, copy.primeDefinition)
      : sievePass === 1 ? together(copy.sieveOne, message) : message);
    drawSieveArrays();
  }
  function stepSieve() {
    sievePass += 1;
    drawSieve(true);
    if ($('#sieve-step').hidden) $('#sieve-reset').focus();
  }
  onButtons('[data-sieve-guess]', 'sieveGuess', guess => {
    sieveGuess = Number(guess);
    drawSieve();
    $('#sieve-step').focus({ preventScroll: true });
  });
  $('#sieve-step').addEventListener('click', stepSieve);
  $('#sieve-reset').addEventListener('click', () => {
    sievePass = 0;
    sieveGuess = null;
    $('#sieve-why').open = false;
    $('.sieve-scroll').scrollTop = 0;
    drawSieve();
    $('[data-sieve-guess]').focus();
  });

  // A factor tree stores the chosen pair at each branch. The tray supports tap, key and pointer drag.
  function factorPairs(n) {
    const pairs = [];
    for (let a = 2; a * a <= n; a++) {
      if (n % a === 0) pairs.push([a, n / a]);
    }
    return pairs;
  }
  const factorNode = n => ({ n, children: null });
  const tipNodes = node => node.children ? node.children.flatMap(tipNodes) : [node];
  let root = factorNode(24);
  let selected = null;
  let treeMessage = copy.treeStart;
  let treeProduct = '';
  let treeTried = false;
  let treeError = false;
  let drag = null;
  let suppressedTile = null;
  const tray = $('#tree-tray');
  function treeBranch(node) {
    const branch = document.createElement('div');
    branch.className = 'factor-node';
    branch.style.flexGrow = tipNodes(node).length;
    const chip = document.createElement('span');
    chip.className = 'factor-chip';
    chip.classList.toggle('leaf', Boolean(primes[node.n]));
    chip.classList.toggle('selected', node === selected);
    chip.textContent = node.n;
    branch.append(chip);
    if (node.children) {
      const children = document.createElement('div');
      children.className = 'factor-children';
      const leftShare = 50 * tipNodes(node.children[0]).length / tipNodes(node).length;
      children.style.setProperty('--branch-start', leftShare + '%');
      children.append(...node.children.map(treeBranch));
      branch.append(children);
    }
    return branch;
  }
  function chooseBranch(node) {
    selected = node;
    treeMessage = copy.treeChoose;
    treeProduct = '';
    $('#tree-more').open = false;
    drawTree();
    $('#tree-pairs button')?.focus({ preventScroll: true });
  }
  function splitBranch(a, b) {
    treeProduct = a + ' × ' + b + ' = ' + a * b;
    write('#tree-product', treeProduct);
    $('#tree-product').hidden = false;
    if (a * b !== selected.n) {
      treeMessage = copy.treeTryAgain;
      write('#tree-feedback', treeMessage);
      return;
    }
    selected.children = [factorNode(a), factorNode(b)];
    selected = null;
    treeTried = true;
    treeMessage = tipNodes(root).every(node => primes[node.n]) ? copy.treeDone : copy.treeSplit;
    drawTree();
    ($('#tree-pieces button') || $('#tree-reset')).focus({ preventScroll: true });
  }
  function handlePiece(piece, node) {
    piece.addEventListener('click', () => {
      if (suppressedTile === piece) return;
      chooseBranch(node);
    });
    piece.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      drag = { piece, node, id: event.pointerId, x: event.clientX, y: event.clientY, ghost: null };
    });
  }
  window.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.id) return;
    if (!drag.ghost) {
      if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 8) return;
      const ghost = document.createElement('span');
      ghost.className = 'prime-button tree-ghost';
      ghost.textContent = drag.node.n;
      ghost.setAttribute('aria-hidden', 'true');
      document.body.append(ghost);
      drag.ghost = ghost;
    }
    drag.ghost.style.left = event.clientX + 'px';
    drag.ghost.style.top = event.clientY + 'px';
    tray.classList.toggle('ready', tray.contains(document.elementFromPoint(event.clientX, event.clientY)));
  });
  function endDrag(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const { piece, node, ghost } = drag;
    drag = null;
    if (!ghost) return;
    ghost.remove();
    tray.classList.remove('ready');
    suppressedTile = piece;
    setTimeout(() => { suppressedTile = null; }, 0);
    if (event.type === 'pointerup' && tray.contains(document.elementFromPoint(event.clientX, event.clientY))) chooseBranch(node);
  }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  function drawTree() {
    const tips = tipNodes(root);
    const open = tips.filter(node => !primes[node.n]);
    const finished = open.length === 0;
    $('#tree-diagram').replaceChildren(treeBranch(root));
    $('#tree-diagram').setAttribute('role', 'img');
    const describeNode = node => node.children
      ? (Lab.lang === 'zh' ? node.n + ' 拆成 ' : node.n + ' splits into ') + node.children.map(describeNode).join(Lab.lang === 'zh' ? '、' : ' and ')
      : String(node.n);
    $('#tree-diagram').setAttribute('aria-label', describeNode(root));
    $('#tree-pieces').replaceChildren(...open.map(node => {
      const piece = button(String(node.n), 'prime-button tree-piece');
      piece.setAttribute('aria-label', L(copy.split) + ' ' + node.n);
      piece.setAttribute('aria-pressed', String(node === selected));
      handlePiece(piece, node);
      return piece;
    }));
    tray.hidden = finished;
    const choices = selected ? factorPairs(selected.n) : [];
    const makePair = ([a, b]) => {
      const pair = button(a + ' × ' + b);
      pair.setAttribute('aria-label', [a, L(copy.multiply), b].join(' '));
      pair.addEventListener('click', () => {
        press('[data-pair]', pair.dataset.pair, 'pair');
        splitBranch(a, b);
      });
      pair.dataset.pair = a + ':' + b;
      pair.setAttribute('aria-pressed', 'false');
      return pair;
    };
    const [first, second] = choices;
    const prediction = first ? [[first[0], first[1] + 1], first] : [];
    if (selected?.n % 3 === 1) prediction.reverse();
    $('#tree-pairs').replaceChildren(...prediction.map(makePair));
    $('#tree-more').hidden = !(second && treeTried);
    $('#tree-more-pairs').replaceChildren(...choices.slice(1).map(makePair));
    write('#tree-feedback', treeMessage);
    write('#tree-product', treeProduct);
    $('#tree-product').hidden = !treeProduct;
    write('#tree-error', treeError ? copy.treeInvalid : '');
    if (finished) {
      const recipe = document.createElement('span');
      recipe.className = 'tree-recipe';
      const factors = tips.map(node => node.n).sort((a, b) => a - b);
      recipe.textContent = L(copy.parts);
      const formula = document.createElement('span');
      formula.textContent = ' ' + factors.join(' × ');
      formula.dataset.noread = '';
      recipe.append(formula);
      $('#tree-feedback').append(recipe);
    }
  }
  function resetTree(n) {
    root = factorNode(n);
    selected = null;
    treeProduct = '';
    treeError = false;
    $('#tree-more').open = false;
    $('#tree-custom').removeAttribute('aria-invalid');
    treeMessage = primes[n] ? copy.treeAlready : copy.treeStart;
    drawTree();
  }
  $('#tree-reset').addEventListener('click', () => {
    resetTree(root.n);
    $('#tree-pieces button')?.focus({ preventScroll: true });
  });
  $('#tree-custom').addEventListener('input', () => {
    treeError = false;
    $('#tree-custom').removeAttribute('aria-invalid');
    write('#tree-error', '');
  });
  $('#tree-form').addEventListener('submit', event => {
    event.preventDefault();
    const field = $('#tree-custom');
    if (!field.validity.valid) {
      treeError = true;
      field.setAttribute('aria-invalid', 'true');
      write('#tree-error', copy.treeInvalid);
      field.focus();
      return;
    }
    resetTree(field.valueAsNumber);
    ($('#tree-pieces button') || $('#tree-reset')).focus({ preventScroll: true });
  });

  // Ulam's square spiral starts at (0, 0), then goes right, up, left, down.
  const spiralX = new Int16Array(maximum + 1);
  const spiralY = new Int16Array(maximum + 1);
  const directions = [[1, 0], [0, -1], [-1, 0], [0, 1]];
  let number = 1;
  let x = 0;
  let y = 0;
  for (let run = 1; number < maximum; run++) {
    for (let leg = 0; leg < 2 && number < maximum; leg++) {
      const [dx, dy] = directions[((run - 1) * 2 + leg) % directions.length];
      for (let i = 0; i < run && number < maximum; i++) {
        x += dx;
        y += dy;
        spiralX[++number] = x;
        spiralY[number] = y;
      }
    }
  }

  const bounds = [81, 625, 2500, 10000, 40000];
  const zoomSteps = [1, 2, 4, 8, 16];
  let coverTrace = false;
  let spiralGuess = null;
  let pattern = '';
  let plotLimit = bounds[0];
  let spiralFrame = 0;
  let spiralAnimating = false;
  const coverCanvas = $('#cover-canvas');
  const spiralCanvas = $('#spiral-canvas');
  const sizeControl = $('#spiral-size');
  const zoomControl = $('#spiral-zoom');
  const plotRadius = limit => Math.ceil((Math.sqrt(limit) - 1) / 2);
  function plotSpiral(canvas, limit, radius, mode, isCover = false) {
    const width = canvas.getBoundingClientRect().width;
    if (!width) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const resolution = Math.round(width * dpr);
    if (canvas.width !== resolution || canvas.height !== resolution) canvas.width = canvas.height = resolution;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(resolution / width, 0, 0, resolution / width, 0, 0);
    ctx.clearRect(0, 0, width, width);
    const cell = width / (radius * 2 + 2);
    const center = width / 2;
    const label = !isCover && cell >= 28;
    if (mode === 'diagonals') {
      ctx.strokeStyle = '#ffd78e70';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      const edge = (radius + .5) * cell;
      ctx.moveTo(center - edge, center - edge + 6 * cell);
      ctx.lineTo(center + edge - 6 * cell, center + edge);
      ctx.moveTo(center - edge, center + edge - 2 * cell);
      ctx.lineTo(center + edge - 2 * cell, center - edge);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if (label) {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 14px system-ui, sans-serif';
    }
    for (let n = 1; n <= limit; n++) {
      const col = spiralX[n];
      const row = spiralY[n];
      if (Math.abs(col) > radius || Math.abs(row) > radius) continue;
      const prime = primes[n];
      const highlighted = prime && (
        (mode === 'diagonals' && (col - row === -6 || col + row === -2)) ||
        (mode === 'twins' && (primes[n - 2] || (n + 2 <= limit && primes[n + 2]))) ||
        (mode === 'gaps' && (n === 113 || n === 127))
      );
      const cx = center + col * cell;
      const cy = center + row * cell;
      if (label) {
        ctx.fillStyle = highlighted ? '#ffd78e' : prime ? '#9cebd1' : '#183842';
        const box = cell - 3;
        ctx.beginPath();
        ctx.roundRect(cx - box / 2, cy - box / 2, box, box, prime ? 7 : 3);
        ctx.fill();
        ctx.fillStyle = prime ? '#0b222a' : '#c3e2d7';
        ctx.fillText(n, cx, cy + 1, box - 3);
      } else if (prime || (!isCover && n === 1) || (mode === 'gaps' && n > 113 && n < 127)) {
        ctx.fillStyle = highlighted ? '#ffd78e' : prime ? (mode === 'diagonals' ? '#75baad' : '#b4f3d8') : '#8cabb1';
        const size = Math.max(.8, Math.min(highlighted ? 8 : 5, cell * (highlighted ? .83 : .54)));
        ctx.fillRect(cx - size / 2, cy - size / 2, size, size);
      }
    }
  }
  function drawCover() {
    const mode = coverTrace ? 'diagonals' : '';
    plotSpiral(coverCanvas, maximum, 106, mode, true);
    $('#cover-lines').setAttribute('aria-pressed', String(coverTrace));
    write('#cover-lines', copy.cover);
  }
  $('#cover-lines').addEventListener('click', () => { coverTrace = !coverTrace; drawCover(); });

  function redrawPlot() {
    const target = bounds[sizeControl.valueAsNumber];
    const baseRadius = plotRadius(spiralAnimating ? target : plotLimit);
    const minimumRadius = pattern === 'gaps' ? 6 : 4;
    const lastZoomStep = Math.min(4, Math.max(0, Math.ceil(Math.log2(baseRadius / minimumRadius))));
    zoomControl.max = String(lastZoomStep);
    zoomControl.disabled = lastZoomStep === 0;
    const radius = Math.max(minimumRadius, Math.round(baseRadius / zoomSteps[zoomControl.valueAsNumber]));
    plotSpiral(spiralCanvas, plotLimit, radius, pattern);
    write('#spiral-count', format(target));
    write('#spiral-scale', (Math.round(baseRadius / radius * 10) / 10) + '×');
    sizeControl.setAttribute('aria-valuetext', format(target));
    zoomControl.setAttribute('aria-valuetext', $('#spiral-scale').textContent);
  }
  function drawSpiralPanel() {
    $('#spiral-controls').hidden = spiralGuess === null;
    $('#spiral-guess').hidden = spiralGuess !== null;
    press('[data-pattern]', pattern, 'pattern');
    const message = spiralGuess === null ? '' : spiralGuess === 'lines' ? copy.spiralYes : copy.spiralNo;
    write('#spiral-feedback', message);
    const detail = { diagonals: copy.diagonal, twins: copy.twins, gaps: copy.gaps }[pattern];
    const panel = $('#spiral-detail');
    panel.replaceChildren();
    if (detail) {
      const paragraph = document.createElement('p');
      paragraph.textContent = L(detail);
      panel.append(paragraph);
    }
    if (pattern === 'gaps' || pattern === 'twins') {
      const strip = document.createElement('div');
      strip.className = 'pattern-strip';
      strip.setAttribute('aria-hidden', 'true');
      const [start, end] = pattern === 'gaps' ? [113, 127] : [9, 16];
      for (let n = start; n <= end; n++) {
        const cell = document.createElement('span');
        cell.textContent = n;
        cell.classList.toggle('lit', pattern === 'gaps' ? n === 113 || n === 127 : n === 11 || n === 13);
        strip.append(cell);
      }
      panel.append(strip);
    }
    redrawPlot();
  }
  function jumpPlot(limit) {
    cancelAnimationFrame(spiralFrame);
    spiralAnimating = false;
    plotLimit = limit;
    redrawPlot();
  }
  function growPlot(target) {
    if (reducedMotion.matches) {
      jumpPlot(target);
      return;
    }
    const from = plotLimit;
    const start = performance.now();
    spiralAnimating = true;
    function frame(now) {
      const fraction = Math.min(1, (now - start) / 850);
      const progress = 1 - (1 - fraction) ** 3;
      plotLimit = Math.round(from + (target - from) * progress);
      spiralAnimating = fraction < 1;
      redrawPlot();
      if (spiralAnimating) spiralFrame = requestAnimationFrame(frame);
    }
    spiralFrame = requestAnimationFrame(frame);
  }
  onButtons('[data-spiral-guess]', 'spiralGuess', guess => {
    spiralGuess = guess;
    pattern = 'diagonals';
    sizeControl.value = '2';
    growPlot(bounds[2]);
    drawSpiralPanel();
    sizeControl.focus({ preventScroll: true });
  });
  sizeControl.addEventListener('input', () => {
    if (pattern === 'gaps' && sizeControl.valueAsNumber === 0) pattern = 'diagonals';
    jumpPlot(bounds[sizeControl.valueAsNumber]);
    drawSpiralPanel();
  });
  zoomControl.addEventListener('input', redrawPlot);
  onButtons('[data-pattern]', 'pattern', mode => {
    pattern = mode;
    if (mode === 'gaps' && sizeControl.valueAsNumber === 0) sizeControl.value = '1';
    jumpPlot(bounds[sizeControl.valueAsNumber]);
    if (mode !== 'diagonals') zoomControl.value = String(Math.max(0, Math.round(Math.log2(plotRadius(bounds[sizeControl.valueAsNumber]) / 10))));
    drawSpiralPanel();
  });
  $('#spiral-reset').addEventListener('click', () => {
    spiralGuess = null;
    pattern = '';
    sizeControl.value = '0';
    zoomControl.value = '0';
    $('#spiral-more').open = false;
    jumpPlot(bounds[0]);
    drawSpiralPanel();
    $('[data-spiral-guess]').focus();
  });
  const redrawCanvases = new ResizeObserver(() => { drawCover(); redrawPlot(); });
  redrawCanvases.observe(coverCanvas);
  redrawCanvases.observe(spiralCanvas);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches && spiralAnimating) jumpPlot(bounds[sizeControl.valueAsNumber]);
  });

  // Adding one leaves a remainder of one for every prime in the chosen list.
  let euclidGuess = null;
  let euclidExtra = null;
  let beadGroup = 5;
  const euclidOne = words('30 beads', '30 颗珠子');
  const euclidTag = p => words('÷ ' + p + ' leaves 1', '除以 ' + p + ' 余 1');
  const beadNote = p => words('Groups of ' + p + ' still leave one bead.', p + ' 颗一组，还是多出一颗。');
  const euclidFormula = words('2 × 3 × 5 + 1 = 31', '2×3×5＋1＝31');
  const euclidBeads = $('#euclid-beads');
  function drawBeads(revealed) {
    euclidBeads.replaceChildren(...integers(1, 30 / beadGroup).map(() => packet(beadGroup, 'bead-packet')));
    if (revealed) euclidBeads.append(packet(1, 'spare'));
    press('[data-bead-group]', beadGroup, 'beadGroup');
    write('#euclid-group-note', revealed ? beadNote(beadGroup) : '');
  }
  function drawEuclid() {
    const pack = [2, 3, 5];
    const revealed = euclidGuess !== null;
    $('#euclid-primes').replaceChildren(...pack.map(n => {
      const item = document.createElement('span');
      item.textContent = n;
      return item;
    }));
    drawBeads(revealed);
    write('#euclid-output', revealed ? euclidFormula : euclidOne);
    $('#euclid-remainders').replaceChildren(...(revealed ? pack : []).map(n => {
      const item = document.createElement('span');
      item.textContent = L(euclidTag(n));
      return item;
    }));
    press('[data-euclid-guess]', euclidGuess, 'euclidGuess');
    press('[data-euclid-extra]', euclidExtra, 'euclidExtra');
    const feedback = !revealed ? copy.euclidStart : euclidGuess === 'no' ? copy.euclidNone : copy.euclidYes;
    write('#euclid-feedback', feedback);
    write('#euclid-extra-feedback', euclidExtra ? euclidExtra === 'prime' ? copy.euclidExtraYes : copy.euclidExtraNo : '');
    $('#euclid-challenge').hidden = !revealed;
    $('#euclid-reset').hidden = !revealed;
    $('#euclid-proof').hidden = !revealed;
    $('#euclid-grouping').hidden = !revealed;
  }
  onButtons('[data-euclid-guess]', 'euclidGuess', guess => {
    euclidGuess = guess;
    euclidExtra = null;
    drawEuclid();
  });
  onButtons('[data-euclid-extra]', 'euclidExtra', guess => {
    euclidExtra = guess;
    drawEuclid();
  });
  onButtons('[data-bead-group]', 'beadGroup', size => {
    beadGroup = Number(size);
    drawBeads(true);
  });
  $('#euclid-reset').addEventListener('click', () => {
    euclidGuess = euclidExtra = null;
    beadGroup = 5;
    $('#euclid-challenge').open = false;
    $('#euclid-proof').open = false;
    $('#euclid-grouping').open = false;
    drawEuclid();
    $('[data-euclid-guess]').focus();
  });

  // Year zero is shared by the model cycles. Show their first later shared year.
  const cycleChoices = [12, 13, 17];
  const predatorChoices = integers(2, 6);
  let clockGuess = null;
  let clockSingle = false;
  function sharedYear(a, b) {
    for (let year = a; year <= a * b; year += a) if (year % b === 0) return year;
  }
  const clockMatch = (a, b) => words(
    'Cycles of ' + a + ' and ' + b + ' years first meet again in year ' + sharedYear(a, b) + '.',
    a + ' 年和 ' + b + ' 年周期在第 ' + sharedYear(a, b) + ' 年首次重逢。'
  );
  const firstComparison = words('Compare 12 years with 52 years.', '对比 12 年和 52 年。');
  function chartRow(label, kind, period, meeting, horizon) {
    const row = document.createElement('div');
    row.className = 'timeline-row';
    row.dataset.kind = kind;
    const name = document.createElement('span');
    name.className = 'timeline-name';
    name.textContent = label;
    const track = document.createElement('div');
    track.className = 'timeline-track';
    function mark(year, className, text = '') {
      const tick = document.createElement('span');
      tick.className = className;
      tick.style.setProperty('--at', (100 * year / horizon) + '%');
      tick.textContent = text;
      track.append(tick);
    }
    if (period) {
      for (let year = 0; year <= horizon; year += period) {
        mark(year, 'timeline-mark' + (meeting.includes(year) ? ' meet' : ''));
      }
      meeting.forEach(year => {
        mark(year, 'timeline-line');
        if (kind === 'cicada') mark(year, 'timeline-hit-label', year);
      });
    } else {
      for (let year = 0; year <= horizon; year += horizon / 4) mark(year, 'timeline-year', year);
      row.classList.add('axis');
    }
    row.append(name, track);
    return row;
  }
  function drawClock(pulse = false) {
    const revealed = clockGuess !== null;
    const cicada = Number($('#clock-cicada').value) || 13;
    const predator = Number($('#clock-predator').value) || 4;
    const show = clockSingle ? [cicada] : [12, 13];
    const meetings = revealed ? show.map(n => sharedYear(n, predator)) : [];
    const horizon = clockSingle ? Math.max(24, Math.ceil(meetings[0] / 12) * 12) : 60;
    const chart = $('#clock-chart');
    chart.setAttribute('aria-labelledby', 'clock-caption clock-feedback');
    chart.replaceChildren(
      ...show.map((n, index) => chartRow(L(copy['cycle' + n]), 'cicada', n, revealed ? [meetings[index]] : [], horizon)),
      chartRow(L(copy.predator), 'predator', predator, meetings, horizon),
      chartRow(L(copy.year), 'axis', 0, [], horizon)
    );
    if (pulse && !reducedMotion.matches) chart.animate([{ opacity: .72 }, { opacity: 1 }], { duration: 260 });
    let message = '';
    if (clockSingle) {
      const result = clockMatch(cicada, predator);
      message = words(result.en + ' ' + copy.clockLcm.en, result.zh + copy.clockLcm.zh);
    } else if (revealed) {
      const hint = clockGuess === 13 ? copy.clockYes : copy.clockNo;
      message = words(hint.en + ' ' + firstComparison.en, hint.zh + firstComparison.zh);
    }
    write('#clock-feedback', message);
    press('[data-clock-guess]', clockGuess, 'clockGuess');
    $('#clock-reset').hidden = !revealed;
    $('#clock-more').hidden = !revealed;
    $('#clock-history').hidden = !revealed;
  }
  function setClock(cicada, predator) {
    $('#clock-cicada').value = String(cicada);
    $('#clock-predator').value = String(predator);
  }
  onButtons('[data-clock-guess]', 'clockGuess', guess => {
    clockGuess = Number(guess);
    clockSingle = false;
    setClock(13, 4);
    drawClock(true);
  });
  $$('#clock-more select').forEach(control => control.addEventListener('change', () => { clockSingle = true; drawClock(true); }));
  $('#clock-reset').addEventListener('click', () => {
    clockGuess = null;
    clockSingle = false;
    setClock(13, 4);
    $('#clock-more').open = false;
    drawClock();
    $('[data-clock-guess]').focus();
  });

  const clues = [[3, 2], [5, 3], [7, 2]];
  let crtStarted = false;
  let crtSolved = false;
  let crtJump = null;
  const troopCount = $('#crt-count');
  const troopValue = n => words(n + ' people', n + ' 人');
  const crtPartial = count => words(
    count + ' of 3 clues match. Check the rows and try another count.',
    '对上了 ' + count + ' 条线索（共 3 条）。看看各排，再试一个人数。'
  );
  const crtRowText = (group, target, remainder) => {
    if (remainder === null) return words('Groups of ' + group + ' · need ' + target + ' left', group + ' 人一组 · 要余 ' + target);
    const match = remainder === target;
    return words(
      'Groups of ' + group + ' · ' + remainder + ' left · ' + (match ? '✓ matches' : '× need ' + target),
      group + ' 人一组 · 余 ' + remainder + ' · ' + (match ? '✓ 对上了' : '× 要余 ' + target)
    );
  };
  function packet(count, className) {
    const item = document.createElement('span');
    item.className = className;
    for (let i = 0; i < count; i++) item.append(document.createElement('i'));
    return item;
  }
  function drawCRT() {
    const n = troopCount.valueAsNumber;
    const board = $('#crt-board');
    board.replaceChildren(...clues.map(([group, target]) => {
      const row = document.createElement('div');
      row.className = 'crt-row';
      const label = document.createElement('p');
      const remainder = n % group;
      row.classList.toggle('match', crtStarted && remainder === target);
      label.textContent = L(crtRowText(group, target, crtStarted ? remainder : null));
      row.append(label);
      const visual = document.createElement('div');
      visual.className = 'crt-dots';
      visual.setAttribute('aria-hidden', 'true');
      const groups = Math.floor(n / group);
      if (!crtStarted || groups > 4) {
        visual.append(packet(group, 'crt-packet'));
        if (crtStarted) {
          const times = document.createElement('span');
          times.className = 'crt-times';
          times.textContent = '× ' + groups;
          visual.append(times);
        }
      } else {
        for (let i = 0; i < groups; i++) visual.append(packet(group, 'crt-packet'));
      }
      visual.append(packet(crtStarted ? remainder : target, 'crt-loose'));
      row.append(visual);
      return row;
    }));
    const matchCount = clues.filter(([group, target]) => n % group === target).length;
    const matched = crtStarted && matchCount === clues.length;
    if (matched) crtSolved = true;
    $('#crt-guesses').hidden = crtStarted;
    $('#crt-controls').hidden = !crtStarted;
    $('#crt-hint').hidden = !crtStarted || crtSolved;
    $('#crt-more').hidden = !crtSolved;
    $('#crt-history').hidden = !crtSolved;
    write('#crt-value', troopValue(n));
    troopCount.setAttribute('aria-valuetext', L(troopValue(n)));
    write('#crt-feedback', !crtStarted ? copy.crtStart : !matched ? crtPartial(matchCount) : n === 23 ? copy.crtMatch : copy.crtAgain);
    write('#crt-jump-feedback', crtJump === 105 ? copy.crtJumpYes : crtJump === 15 ? copy.crtJumpShort : '');
    press('[data-crt-jump]', crtJump, 'crtJump');
  }
  onButtons('[data-crt-guess]', 'crtGuess', guess => {
    crtStarted = true;
    troopCount.value = guess;
    drawCRT();
    troopCount.focus({ preventScroll: true });
  });
  troopCount.addEventListener('input', () => { crtJump = null; drawCRT(); });
  onButtons('[data-crt-jump]', 'crtJump', jump => {
    crtJump = Number(jump);
    troopCount.max = '140';
    troopCount.value = String(23 + crtJump);
    drawCRT();
  });
  $('#crt-reset').addEventListener('click', () => {
    crtStarted = false;
    crtSolved = false;
    crtJump = null;
    troopCount.max = '35';
    troopCount.value = '18';
    $('#crt-hint').open = $('#crt-more').open = false;
    drawCRT();
    $('[data-crt-guess]').focus();
  });

  let lockGuess = null;
  const gears = [[11, 19], [13, 17]];
  function drawLock() {
    const [left, right] = gears[lockGuess] || ['?', '?'];
    const unlocked = lockGuess === 1;
    write('#gear-left', String(left));
    write('#gear-right', String(right));
    $('#lock-machine').classList.toggle('open', unlocked);
    $('#lock-why').hidden = !unlocked;
    $('#lock-reset').hidden = lockGuess === null;
    press('[data-lock-guess]', lockGuess, 'lockGuess');
    write('#lock-feedback', [copy.lockLeft, copy.lockOpen][lockGuess] || '');
  }
  onButtons('[data-lock-guess]', 'lockGuess', guess => { lockGuess = Number(guess); drawLock(); });
  $('#lock-reset').addEventListener('click', () => {
    lockGuess = null;
    drawLock();
    $('[data-lock-guess]').focus();
  });

  const question = (q, options, answer, explain) => ({ q, options, answer, explain });
  const quiz = [
    question(
      words('Which number of dots can only form one row or one column?', '哪个数只能排成一行或一列？'),
      [words('9', '9'), words('15', '15'), words('11', '11'), words('21', '21')], 2,
      words('11 has only 1 and 11 as positive factors. The other numbers can make wider rectangles.', '11 的正因数只有 1 和 11。其他几个数都能排成多行多列。')
    ),
    question(
      words('Why does 1 go to the side of the sieve?', '为什么筛质数时要先把 1 放在一边？'),
      [words('It has just one positive factor.', '它只有一个正因数。'), words('It is even.', '它是偶数。'), words('It is a multiple of 2.', '它是 2 的倍数。'), words('It has three factors.', '它有三个因数。')], 0,
      words('A prime needs exactly two different positive factors. For 1, they would be the same.', '质数必须有两个不同的正因数。对 1 来说，1 和它本身是同一个数。')
    ),
    question(
      words('What happens to 7 and 49 when you sift with 7?', '筛去 7 的倍数时，7 和 49 怎么处理？'),
      [words('Cross both out.', '两个都划掉。'), words('Keep both.', '两个都保留。'), words('Keep only 49.', '只保留 49。'), words('Keep 7 and cross out 49.', '保留 7，划掉 49。')], 3,
      words('7 has only two positive factors. 49 has another factor because 7 × 7 = 49.', '7 只有两个正因数。49 还有因数 7，因为 7×7＝49。')
    ),
    question(
      words('Two trees for 36 start with 4 × 9 and 6 × 6. What matches?', '分解 36，一棵树先拆成 4×9，另一棵先拆成 6×6。最后什么相同？'),
      [words('The first pair', '第一对因数'), words('The prime leaves: 2, 2, 3, 3', '质数叶子：2、2、3、3'), words('Only the number of branches', '只有树枝数'), words('The leaves: 4 and 9', '叶子是 4 和 9')], 1,
      words('Different branches lead to the same prime factors, including the same repeats.', '拆法可以不同，但每个质因数出现的次数都一样。')
    ),
    question(
      words('What makes 11 and 13 twin primes?', '为什么 11 和 13 是孪生质数？'),
      [words('They are consecutive whole numbers.', '它们是相邻的整数。'), words('They both end in 1.', '个位都是 1。'), words('They are both prime and differ by 2.', '它们都是质数，而且相差 2。'), words('Their sum is prime.', '它们的和是质数。')], 2,
      words('Twin primes are exactly two apart. A gap between consecutive primes can also be larger.', '孪生质数刚好相差 2。相邻的两个质数也可能相差更多。')
    ),
    question(
      words('Multiply the primes on a finite list and add one. What must the result have?', '把清单上的有限个质数相乘再加 1。结果一定有什么？'),
      [words('A prime factor outside the list', '一个清单之外的质因数'), words('Every prime from the list as a factor', '清单上的每个质因数'), words('No prime factors at all', '没有质因数'), words('Exactly two prime factors', '恰好两个质因数')], 0,
      words('Each listed prime leaves remainder 1. Every whole number above 1 has a prime factor.', '用清单里的质数去除，都会余 1。每个大于 1 的整数至少有一个质因数。')
    ),
    question(
      words('Cycles of 17 and 6 years start together. In which year do they next meet?', '17 年和 6 年周期同时开始。下一次重逢在第几年？'),
      [words('23', '23'), words('17', '17'), words('34', '34'), words('102', '102')], 3,
      words('17 and 6 have no common factor above 1. Their first common multiple is 17 × 6.', '17 和 6 的公因数只有 1。它们的最小公倍数是 17×6。')
    ),
    question(
      words('23 fits all three troop clues. Which other count fits all three?', '23 人符合三条点兵线索。还有哪个人数也符合？'),
      [words('28', '28'), words('128', '128'), words('30', '30'), words('105', '105')], 1,
      words('Adding 105 preserves every remainder. It is divisible by 3, 5 and 7.', '加上 105，三个余数都不变，因为 105 能被 3、5、7 整除。')
    ),
    question(
      words('What is easy to do but hard to reverse in the RSA example?', 'RSA 的例子中，哪件事正着做容易，反过来难？'),
      [words('Multiplying two large primes', '把两个大质数相乘'), words('Adding two single digits', '把两个一位数相加'), words('Reading a public number', '读取一个公开的数'), words('Finding the last digit of a number', '找出一个数的个位')], 0,
      words('Multiplying is quick. Recovering the two large prime factors from their product is hard.', '相乘很快。从乘积反推出那两个大质数却很难。')
    )
  ];

  function localize() {
    Object.entries(labels).forEach(([selector, label]) => $(selector).setAttribute('aria-label', L(label)));
    const photo = $('.cicada-photo img');
    photo.alt = Lab.lang === 'zh' ? photo.dataset.altZh : 'A 17-year cicada with a red eye and amber wing veins';
    const home = $('.lab-nav .home');
    home?.setAttribute('aria-label', L(sharedCopy.home));
    $('.lab-nav .crumb a')?.setAttribute('aria-label', L(sharedCopy.math));
    const voice = $('.lab-voice');
    if (voice) voice.title = L(sharedCopy.voice);
    voice?.setAttribute('aria-label', L(sharedCopy.voice));
    const theme = $('.lab-theme');
    if (theme) theme.title = L(sharedCopy.theme);
    theme?.setAttribute('aria-label', L(sharedCopy.theme));
    $$('.lab-lang button').forEach(node => node.setAttribute('aria-pressed', String(node.dataset.lang === Lab.lang)));
    drawCover();
    drawSieve();
    drawTree();
    drawSpiralPanel();
    drawEuclid();
    drawClock();
    drawCRT();
    drawLock();
  }

  const htmlText = value => {
    const template = document.createElement('template');
    template.innerHTML = value;
    return template.content.textContent.trim();
  };
  const staticCopy = $$('header [data-zh], main [data-zh], header [data-zh-html], main [data-zh-html]').map(el => {
    if (el.dataset.zhHtml) return words(htmlText(el.dataset.enHtml ?? el.innerHTML), htmlText(el.dataset.zhHtml));
    return words((el.dataset.en ?? el.textContent).trim(), el.dataset.zh.trim());
  });
  const speechRows = entries => entries.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  const spoken = text => text.replace(/[\p{Extended_Pictographic}️‍☆★✓✔✗✘●○◆◇■□▶◀►◄]/gu, ' ').trim();
  const sharedCopy = {
    home: words('Genius Classroom', '天才课堂'),
    math: words('Math', '数学'),
    voice: words('Read-aloud voice', '朗读声音'),
    theme: words('Toggle dark mode', '切换深色模式'),
    right: words('✅ Correct!', '✅ 答对了！'),
    wrong: words('❌ Not quite. Answer: ', '❌ 不对，正确答案：'),
    next: words('Next question ▶', '下一题 ▶'),
    again: words('Play again ↺', '再来一轮 ↺'),
    footer: words('Enrichment · Common Core connection 6.NS.B.4', '课外拓展 · 联系美国共同核心标准 6.NS.B.4')
  };
  const quizCount = n => words('Question ' + n + ' of ' + quiz.length, '第 ' + n + ' 题 / 共 ' + quiz.length + ' 题');
  const quizScore = n => words(
    '🎉 Finished! You got ' + n + ' of ' + quiz.length + ' right.',
    '🎉 完成！你答对了 ' + n + ' / ' + quiz.length + ' 题。'
  );
  const panelCopy = [
    ...Object.values(copy), ...Object.values(labels), ...Object.values(sharedCopy),
    ...sieveSteps, ...sieveNotes, sieveFinish, sieveFinalStep,
    together(copy.sieveThreeYes, copy.primeDefinition), together(copy.sieveThreeNo, copy.primeDefinition),
    together(copy.sieveOne, copy.sieveTwo),
    together(copy.treeDone, copy.parts), together(copy.treeAlready, copy.parts),
    euclidFormula, euclidOne, ...[2, 3, 5].map(euclidTag), ...[2, 3, 5].map(beadNote),
    together(copy.clockYes, firstComparison), together(copy.clockNo, firstComparison),
    ...cycleChoices.flatMap(a => predatorChoices.map(b => together(clockMatch(a, b), copy.clockLcm))),
    ...clues.flatMap(([group, target]) => [null, ...integers(0, group - 1)].map(r => crtRowText(group, target, r))),
    ...integers(0, clues.length - 1).map(crtPartial),
    ...integers(1, 140).map(troopValue),
    ...integers(1, quiz.length).map(quizCount), ...integers(0, quiz.length).map(quizScore),
    words('Mariano Szklanny', 'Mariano Szklanny')
  ];
  Lab.readAll(() => speechRows([...staticCopy, ...panelCopy]).map(([text, lang]) => [spoken(text), lang]));
  Lab.readAll(() => {
    const credit = Lab.readUnits?.($('.cicada-photo figcaption'));
    return credit ? credit.parts.map(text => [text, credit.lang]) : [];
  });
  if (Lab.collectAll) {
    Lab.registerPool(speechRows(quiz.flatMap(item => {
      const answer = item.options[item.answer];
      return [item.q, ...item.options, item.explain, words(
        spoken(sharedCopy.wrong.en + answer.en),
        spoken(sharedCopy.wrong.zh + answer.zh)
      )];
    })));
  }

  Lab.ready(() => {
    const footer = $('.lab-footer > p');
    if (footer) {
      footer.textContent = '';
      const attribution = document.createElement('span');
      attribution.textContent = sharedCopy.footer.en;
      attribution.dataset.zh = sharedCopy.footer.zh;
      footer.append(attribution);
      Lab.translate(footer);
    }
    const quizHost = $('#quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    $('.qtext', quizHost).tabIndex = -1;
    $('.feedback', quizHost).setAttribute('role', 'status');
    $('.explain', quizHost).setAttribute('aria-live', 'polite');
    quizHost.addEventListener('click', event => {
      if (event.target.matches('.opt')) $('.qnext', quizHost).focus({ preventScroll: true });
      if (event.target.matches('.qnext')) $('.qtext', quizHost).focus();
    });
    Lab.readAll(() => $$('.lab-nav [data-zh], .lab-footer [data-zh]').flatMap(el => [
      [el.dataset.en || el.textContent, 'en'], [el.dataset.zh, 'zh']
    ]));
  });
  Lab.onLang(localize);
})();

