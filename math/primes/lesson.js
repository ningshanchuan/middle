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
    '#sieve-actions': words('Sieve controls', '筛选操作'),
    '#spiral-modes': words('Choose a prime pattern', '选择一种质数图案'),
    '#euclid-groups': words('Beads per group', '每组的珠子数'),
    '#crt-jumps': words('Example troop counts', '示例人数')
  };
  const copy = {
    sieveStart: words('Start with 2. Keep it and cross out the other multiples of 2.', '从 2 开始。保留 2，划掉 2 的其他倍数。'),
    sieveDone: words('★ The sieve leaves 46 primes from 1 through 200.', '★ 从 1 筛到 200，留下了 46 个质数。'),
    sievePrime: words('Confirmed prime', '已确认是质数'),
    sieveComposite: words('Crossed out', '已划掉'),
    sieveUntested: words('Still in the sieve', '仍在筛中'),
    sieveAside: words('Set aside', '已排除'),
    treeStart: words('Start with the top block.', '先拆最上面的积木。'),
    treeChoose: words('Each pair in the tray makes the same block.', '拆分台里的每一对都能乘回原来的数。'),
    treeInvalid: words('Choose a whole number from 2 to 999.', '请输入 2 到 999 之间的整数。'),
    treeSplit: words('Try splitting another branch to uncover its prime leaves.', '再拆一根树枝，找出它的质数叶子。'),
    treeDone: words('★ Every leaf is now a prime.', '★ 现在每片叶子都是质数。'),
    treeAlready: words('This seed is already prime. The tree needs only one leaf.', '这个数本身就是质数，一片叶子就够了。'),
    parts: words('Prime factors', '质因数'),
    split: words('Split', '拆分'),
    multiply: words('times', '乘'),
    diagonal: words('Gold marks primes along two diagonals. Gaps interrupt both streaks.', '金色标出两条斜线上的质数。两条亮线上都有断点。'),
    twins: words('Twin primes are two primes two apart, like 11 and 13.', '相差 2 的两个质数叫孪生质数，比如 11 和 13。'),
    gaps: words('The primes 113 and 127 have a gap of 14. Every whole number between them is composite.', '113 和 127 都是质数，相差 14。它们之间的整数全是合数。'),
    year: words('Year', '年份'),
    predator: words('Model predator', '假想天敌'),
    cycle12: words('12-year model', '12 年模型'),
    cycle13: words('13-year cycle', '13 年周期'),
    cycle17: words('17-year cycle', '17 年周期'),
    clockComparison: words('With a four-year predator cycle, the first shared years are 12 and 52.', '天敌每 4 年出现一次。两种周期首次与它重逢分别在第 12 年和第 52 年。'),
    crtMatch: words('All three clues line up. 23 is the smallest positive match.', '三条线索都对上了。23 是符合线索的最小正整数。'),
    crtAgain: words('★ All three clues line up again. 128 is 105 more than 23.', '★ 三条线索又都对上了。128 比 23 多 105。'),
    crtJumpShort: words('At 38, only the groups of 7 have a different remainder from 23.', '增加到 38 人后，只有 7 人一组的余数变了。'),
    lockClosed: words('The lock remains closed.', '锁还关着。'),
    lockOpen: words('The lock is open.', '锁打开了。')
  };

  const write = (selector, value) => {
    const element = $(selector);
    const text = L(value);
    if (element.textContent !== text) element.textContent = text;
    if (element.matches('output[data-read-live]')) {
      element.lang = Lab.lang;
      element.dataset.readPara = JSON.stringify([text]);
    }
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
  const sieveNotes = sieveDivisors.map(n => words(
    'Keep ' + n + '. Cross out its other multiples.',
    '保留 ' + n + '，划掉它的其他倍数。'
  ));
  const sieveFinish = words('Reveal all 46 primes', '点亮全部 46 个质数');
  const sieveCells = integers(1, 200).map(n => {
    const tile = document.createElement('span');
    tile.className = 'sieve-cell';
    tile.textContent = n;
    $('#sieve-grid').append(tile);
    return tile;
  });
  let sievePass = 1;
  const sieveFinalStep = words('Every remaining number above 1 is prime. Reveal the survivors.', '留下的大于 1 的数全是质数。点亮它们吧。');
  function drawSieveArrays() {
    $('#sieve-arrays').replaceChildren(...[[9, 3], [11, 11]].map(([n, columns]) => {
      const example = document.createElement('div');
      example.className = 'sieve-array';
      example.textContent = n === 9 ? '3 × 3' : '1 × 11';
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
      const aside = n === 1;
      const prime = used.includes(n) || (finished && primes[n]);
      tile.classList.toggle('marked', Boolean(crossedBy));
      tile.classList.toggle('aside', aside);
      tile.classList.toggle('prime', Boolean(prime));
      tile.classList.toggle('active', Boolean(!finished && n === current));
      tile.classList.toggle('fresh', Boolean(animate && !finished && crossedBy && crossedBy === current));
      tile.style.setProperty('--delay', Math.min(index * 4, 135) + 'ms');
      const state = prime ? copy.sievePrime : crossedBy ? copy.sieveComposite : aside ? copy.sieveAside : copy.sieveUntested;
      tile.setAttribute('aria-label', n + ' · ' + L(state));
      tile.setAttribute('role', 'img');
    });
    $('#sieve-step').setAttribute('aria-disabled', String(finished));
    write('#sieve-step', sieveSteps[sievePass] || sieveFinish);
    write('#sieve-feedback', finished ? copy.sieveDone : sievePass === 6 ? sieveFinalStep
      : sievePass === 0 ? copy.sieveStart : sieveNotes[sievePass - 1]);
  }
  drawSieveArrays();
  $('#sieve-step').addEventListener('click', () => {
    if (sievePass > sieveDivisors.length) return;
    sievePass += 1;
    drawSieve(true);
  });
  $('#sieve-reset').addEventListener('click', () => {
    sievePass = 0;
    $('.sieve-scroll').scrollTop = 0;
    drawSieve();
    $('#sieve-step').focus({ preventScroll: true });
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
  root.children = [factorNode(2), factorNode(12)];
  let selected = root.children[1];
  let treeMessage = copy.treeChoose;
  let treeProduct = '';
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
    drawTree();
    $('#tree-pairs button')?.focus({ preventScroll: true });
  }
  function splitBranch(a, b) {
    treeProduct = a + ' × ' + b + ' = ' + a * b;
    selected.children = [factorNode(a), factorNode(b)];
    selected = null;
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
    const choices = selected ? factorPairs(selected.n) : [];
    $('#tree-pairs').replaceChildren(...choices.map(([a, b]) => {
      const pair = button(a + ' × ' + b);
      pair.setAttribute('aria-label', [a, L(copy.multiply), b].join(' '));
      pair.addEventListener('click', () => splitBranch(a, b));
      return pair;
    }));
    write('#tree-feedback', treeMessage);
    write('#tree-product', treeProduct);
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
  const coverCanvas = $('#cover-canvas');
  const coverZoom = $('#cover-zoom');
  const coverArt = document.createElement('canvas');
  let coverArtKey = '';
  const spiralCanvas = $('#spiral-canvas');
  const sizeControl = $('#spiral-size');
  const zoomControl = $('#spiral-zoom');
  const watchCanvas = $('#watch-canvas');
  let coverTrace = false;
  let coverFrame = 0;
  let coverProgress = 1;
  let pattern = 'diagonals';
  let plotLimit = bounds[sizeControl.valueAsNumber];
  let plotFrame = 0;
  let watchTrace = true;

  const plotRadius = limit => Math.ceil((Math.sqrt(limit) - 1) / 2);
  const tracePrime = (col, row) => col - row === -6 || col + row === 0;
  function prepareCanvas(canvas) {
    const width = canvas.getBoundingClientRect().width;
    if (!width) return null;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const resolution = Math.round(width * dpr);
    if (canvas.width !== resolution || canvas.height !== resolution) canvas.width = canvas.height = resolution;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(resolution / width, 0, 0, resolution / width, 0, 0);
    ctx.clearRect(0, 0, width, width);
    return { ctx, width };
  }

  function drawGuides(ctx, center, cell, radius) {
    const edge = (radius + .5) * cell;
    ctx.strokeStyle = '#ffd78e80';
    ctx.setLineDash([3, 4]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(center - edge, center - edge + 6 * cell);
    ctx.lineTo(center + edge - 6 * cell, center + edge);
    ctx.moveTo(center - edge, center + edge);
    ctx.lineTo(center + edge, center - edge);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function plotSpiral(canvas, limit, radius, mode, preview = false, path = false) {
    const surface = prepareCanvas(canvas);
    if (!surface) return;
    const { ctx, width } = surface;
    const cell = width / (radius * 2 + 2);
    const center = width / 2;
    const label = cell >= 27;
    if (mode === 'diagonals' && !label) drawGuides(ctx, center, cell, radius);

    for (let n = 1; n <= limit; n++) {
      const col = spiralX[n];
      const row = spiralY[n];
      if (Math.abs(col) > radius || Math.abs(row) > radius) continue;
      const prime = primes[n];
      const highlighted = prime && (
        (mode === 'diagonals' && tracePrime(col, row)) ||
        (mode === 'twins' && (primes[n - 2] || (n + 2 <= limit && primes[n + 2]))) ||
        (mode === 'gaps' && (n === 113 || n === 127))
      );
      const cx = center + col * cell;
      const cy = center + row * cell;
      if (label) {
        const box = cell - 3;
        if (preview) {
          ctx.fillStyle = n % 2 === 0 ? '#2b5060' : '#173441';
          ctx.fillRect(cx - box / 2, cy - box / 2, box, box);
          if (!prime) continue;
        }
        ctx.fillStyle = highlighted ? '#ffd78e' : prime ? '#a9edd6' : '#173441';
        const tile = preview ? box * .73 : box;
        ctx.beginPath();
        ctx.roundRect(cx - tile / 2, cy - tile / 2, tile, tile, prime ? tile / 2 : 3);
        ctx.fill();
      } else if (prime || n === 1 || (mode === 'gaps' && n > 113 && n < 127)) {
        ctx.fillStyle = highlighted ? '#ffd78e' : prime ? '#b4f3d8' : '#9ebbc8';
        const size = Math.max(.8, Math.min(highlighted ? 8 : 5, cell * (highlighted ? .83 : .54)));
        ctx.fillRect(cx - size / 2, cy - size / 2, size, size);
      }
    }

    if (path) {
      ctx.strokeStyle = '#f3bc74';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let n = 1; n <= limit; n++) {
        const x = center + (spiralX[n] - .27) * cell;
        const y = center + (spiralY[n] + .26) * cell;
        if (n === 1) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    if (!label) return;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 14px system-ui, sans-serif';
    for (let n = 1; n <= limit; n++) {
      const col = spiralX[n];
      const row = spiralY[n];
      if (Math.abs(col) > radius || Math.abs(row) > radius) continue;
      ctx.fillStyle = primes[n] ? '#0b222a' : '#e0f2f2';
      ctx.fillText(n, center + col * cell, center + row * cell);
    }
  }

  function paintCoverArt(width, scale) {
    const resolution = coverCanvas.width;
    const key = [width, resolution, scale, coverTrace].join(':');
    if (key === coverArtKey) return;
    coverArtKey = key;
    coverArt.width = coverArt.height = resolution;
    const ctx = coverArt.getContext('2d');
    ctx.setTransform(resolution / width, 0, 0, resolution / width, 0, 0);
    const center = width / 2;
    const cell = width / 214 * scale;
    if (coverTrace) drawGuides(ctx, center, cell, center / cell);
    for (let n = 2; n <= maximum; n++) {
      if (!primes[n]) continue;
      const col = spiralX[n];
      const row = spiralY[n];
      const x = col * cell;
      const y = row * cell;
      if (Math.abs(x) > center || Math.abs(y) > center) continue;
      const traced = coverTrace && tracePrime(col, row);
      ctx.fillStyle = traced ? '#ffe6a0' : '#a2e9cf';
      ctx.globalAlpha = traced ? 1 : .54 + .38 * (1 - Math.hypot(col, row) / 145);
      const size = Math.max(1, Math.min(traced ? 9 : 5.5, cell * (traced ? .94 : .59)));
      ctx.fillRect(center + x - size / 2, center + y - size / 2, size, size);
    }
  }

  function drawCover() {
    const surface = prepareCanvas(coverCanvas);
    if (!surface) return;
    const { ctx, width } = surface;
    const center = width / 2;
    const scale = 2 ** (coverZoom.valueAsNumber / 25);
    const ring = center * (.19 + 1.21 * coverProgress);
    const gradient = ctx.createRadialGradient(center, center, 0, center, center, center);
    gradient.addColorStop(0, '#33736a85');
    gradient.addColorStop(.58, '#174c536d');
    gradient.addColorStop(1, '#0b222a00');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, width);

    ctx.strokeStyle = '#a8e6d440';
    ctx.lineWidth = 1;
    for (const size of [.34, .6, .92]) {
      ctx.beginPath();
      ctx.arc(center, center, center * size, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.save();
    ctx.beginPath();
    ctx.arc(center, center, ring, 0, Math.PI * 2);
    ctx.clip();
    paintCoverArt(width, scale);
    ctx.drawImage(coverArt, 0, 0, width, width);
    ctx.restore();
    if (coverProgress < 1) {
      ctx.strokeStyle = '#bdf5d9' + Math.round(110 * (1 - coverProgress)).toString(16).padStart(2, '0');
      ctx.beginPath();
      ctx.arc(center, center, ring, 0, Math.PI * 2);
      ctx.stroke();
    }
    const value = (Math.round(scale * 10) / 10) + '×';
    write('#cover-scale', value);
    coverZoom.setAttribute('aria-valuetext', value);
    $('#cover-lines').setAttribute('aria-pressed', String(coverTrace));
  }

  function finishCover() {
    cancelAnimationFrame(coverFrame);
    coverProgress = 1;
    drawCover();
  }
  function replayCover() {
    cancelAnimationFrame(coverFrame);
    if (reducedMotion.matches) {
      finishCover();
      return;
    }
    const start = performance.now();
    coverProgress = 0;
    drawCover();
    function frame(now) {
      const elapsed = Math.min(1, Math.max(0, (now - start) / 2300));
      coverProgress = 1 - (1 - elapsed) ** 2;
      drawCover();
      if (elapsed < 1) coverFrame = requestAnimationFrame(frame);
    }
    coverFrame = requestAnimationFrame(frame);
  }
  $('#cover-lines').addEventListener('click', () => {
    coverTrace = !coverTrace;
    finishCover();
  });
  $('#cover-replay').addEventListener('click', replayCover);
  coverZoom.addEventListener('input', finishCover);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      finishCover();
      finishPlot();
    }
  });

  function redrawPlot() {
    const target = bounds[sizeControl.valueAsNumber];
    const baseRadius = plotRadius(target);
    const minimumRadius = pattern === 'gaps' ? 6 : 2;
    const lastZoomStep = Math.min(4, Math.max(1, Math.ceil(Math.log2(baseRadius / minimumRadius))));
    zoomControl.max = String(lastZoomStep);
    const radius = Math.max(minimumRadius, Math.round(baseRadius / zoomSteps[zoomControl.valueAsNumber]));
    plotSpiral(spiralCanvas, plotLimit, radius, pattern);
    const scale = (Math.round(baseRadius / radius * 10) / 10) + '×';
    write('#spiral-count', format(target));
    write('#spiral-scale', scale);
    sizeControl.setAttribute('aria-valuetext', format(target));
    zoomControl.setAttribute('aria-valuetext', scale);
  }

  function drawSpiralPanel() {
    press('[data-pattern]', pattern, 'pattern');
    write('#spiral-note', { diagonals: copy.diagonal, twins: copy.twins, gaps: copy.gaps }[pattern]);
    const stripHost = $('#spiral-strip');
    stripHost.replaceChildren();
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
      stripHost.append(strip);
    }
    redrawPlot();
  }
  function finishPlot() {
    cancelAnimationFrame(plotFrame);
    plotLimit = bounds[sizeControl.valueAsNumber];
    redrawPlot();
  }
  sizeControl.addEventListener('input', () => {
    const target = bounds[sizeControl.valueAsNumber];
    if (pattern === 'gaps' && sizeControl.valueAsNumber === 0) pattern = 'diagonals';
    cancelAnimationFrame(plotFrame);
    if (reducedMotion.matches || target <= plotLimit) {
      plotLimit = target;
    } else {
      const from = plotLimit;
      const start = performance.now();
      function frame(now) {
        const progress = Math.min(1, (now - start) / 520);
        plotLimit = Math.round(from + (target - from) * (1 - (1 - progress) ** 2));
        redrawPlot();
        if (progress < 1) plotFrame = requestAnimationFrame(frame);
      }
      plotFrame = requestAnimationFrame(frame);
    }
    drawSpiralPanel();
  });
  zoomControl.addEventListener('input', redrawPlot);
  onButtons('[data-pattern]', 'pattern', mode => {
    pattern = mode;
    if (mode === 'gaps' && sizeControl.valueAsNumber === 0) sizeControl.value = '1';
    if (mode !== 'diagonals') zoomControl.value = String(Math.max(0, Math.round(Math.log2(plotRadius(bounds[sizeControl.valueAsNumber]) / 10))));
    finishPlot();
    drawSpiralPanel();
  });
  $('#spiral-reset').addEventListener('click', () => {
    pattern = 'diagonals';
    sizeControl.value = '0';
    zoomControl.value = '0';
    finishPlot();
    drawSpiralPanel();
  });

  function drawWatch() {
    plotSpiral(watchCanvas, 25, 2, '', true, watchTrace);
    $('#watch-trace').setAttribute('aria-pressed', String(watchTrace));
  }
  $('#watch-trace').addEventListener('click', () => {
    watchTrace = !watchTrace;
    drawWatch();
  });
  const redrawCanvases = new ResizeObserver(entries => {
    for (const { target } of entries) {
      if (target === coverCanvas) drawCover();
      if (target === spiralCanvas) redrawPlot();
      if (target === watchCanvas) drawWatch();
    }
  });
  [coverCanvas, spiralCanvas, watchCanvas].forEach(canvas => redrawCanvases.observe(canvas));

  // Adding one leaves a remainder of one for every prime in the chosen list.
  let beadGroup = 5;
  const euclidCount = $('#euclid-count');
  const euclidGroups = [2, 3, 5];
  const euclidTag = (p, rest) => words('÷ ' + p + ' leaves ' + rest, '除以 ' + p + ' 余 ' + rest);
  const beadNote = (p, rest) => rest
    ? words('Groups of ' + p + ' leave one bead.', p + ' 颗一组，多出一颗。')
    : words('Groups of ' + p + ' use every bead.', p + ' 颗一组，刚好分完。');
  const euclidProduct = [
    words('2 × 3 × 5 = 30', '2×3×5＝30'),
    words('2 × 3 × 5 + 1 = 31', '2×3×5＋1＝31')
  ];
  function drawEuclid() {
    const count = euclidCount.valueAsNumber;
    const rest = count - 30;
    const beads = $('#euclid-beads');
    beads.replaceChildren(...integers(1, 30 / beadGroup).map(() => packet(beadGroup, 'bead-packet')));
    if (rest) beads.append(packet(rest, 'spare'));
    press('[data-bead-group]', beadGroup, 'beadGroup');
    write('#euclid-value', String(count));
    write('#euclid-output', euclidProduct[rest]);
    write('#euclid-group-note', beadNote(beadGroup, rest));
    $('#euclid-remainders').replaceChildren(...euclidGroups.map(n => {
      const item = document.createElement('span');
      item.textContent = L(euclidTag(n, rest));
      return item;
    }));
  }
  euclidCount.addEventListener('input', drawEuclid);
  onButtons('[data-bead-group]', 'beadGroup', size => {
    beadGroup = Number(size);
    drawEuclid();
  });

  // Year zero is shared by the model cycles. Show their first later shared year.
  const cycleChoices = [12, 13, 17];
  const predatorChoices = integers(2, 6);
  let clockSingle = false;
  function sharedYear(a, b) {
    for (let year = a; year <= a * b; year += a) if (year % b === 0) return year;
  }
  const clockMatch = (a, b) => words(
    'Cycles of ' + a + ' and ' + b + ' years first meet again in year ' + sharedYear(a, b) + '.',
    a + ' 年和 ' + b + ' 年周期在第 ' + sharedYear(a, b) + ' 年首次重逢。'
  );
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
    const cicada = Number($('#clock-cicada').value);
    const predator = Number($('#clock-predator').value);
    const show = clockSingle ? [cicada] : [12, 13];
    const meetings = show.map(n => sharedYear(n, predator));
    const horizon = Math.max(60, Math.ceil(Math.max(...meetings) / 12) * 12);
    const chart = $('#clock-chart');
    chart.replaceChildren(
      ...show.map((n, index) => chartRow(L(copy['cycle' + n]), 'cicada', n, [meetings[index]], horizon)),
      chartRow(L(copy.predator), 'predator', predator, meetings, horizon),
      chartRow(L(copy.year), 'axis', 0, [], horizon)
    );
    if (pulse && !reducedMotion.matches) chart.animate([{ opacity: .72 }, { opacity: 1 }], { duration: 260 });
    write('#clock-feedback', clockSingle ? clockMatch(cicada, predator) : copy.clockComparison);
  }
  $('#clock-controls').addEventListener('change', () => {
    clockSingle = true;
    drawClock(true);
  });
  $('#clock-reset').addEventListener('click', () => {
    clockSingle = false;
    $('#clock-cicada').value = '13';
    $('#clock-predator').value = '4';
    drawClock(true);
  });

  const clues = [[3, 2], [5, 3], [7, 2]];
  let crtJump = null;
  const troopCount = $('#crt-count');
  const troopValue = n => words(n + ' people', n + ' 人');
  const crtPartial = count => words(
    count + ' of 3 remainders match the clues.',
    '三个余数中，有 ' + count + ' 个符合线索。'
  );
  const crtRowText = (group, target, remainder) => {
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
      row.classList.toggle('match', remainder === target);
      label.textContent = L(crtRowText(group, target, remainder));
      row.append(label);
      const visual = document.createElement('div');
      visual.className = 'crt-dots';
      visual.setAttribute('aria-hidden', 'true');
      const groups = Math.floor(n / group);
      if (groups > 4) {
        visual.append(packet(group, 'crt-packet'));
        const times = document.createElement('span');
        times.className = 'crt-times';
        times.textContent = '× ' + groups;
        visual.append(times);
      } else {
        for (let i = 0; i < groups; i++) visual.append(packet(group, 'crt-packet'));
      }
      visual.append(packet(remainder, 'crt-loose'));
      row.append(visual);
      return row;
    }));
    const matchCount = clues.filter(([group, target]) => n % group === target).length;
    write('#crt-value', troopValue(n));
    troopCount.setAttribute('aria-valuetext', L(troopValue(n)));
    write('#crt-feedback', n === 23 ? copy.crtMatch : n === 128 ? copy.crtAgain
      : crtJump === 15 ? copy.crtJumpShort : crtPartial(matchCount));
    press('[data-crt-jump]', crtJump, 'crtJump');
  }
  troopCount.addEventListener('input', () => { crtJump = null; drawCRT(); });
  onButtons('[data-crt-jump]', 'crtJump', jump => {
    crtJump = Number(jump);
    troopCount.value = String(23 + crtJump);
    drawCRT();
  });
  $('#crt-reset').addEventListener('click', () => {
    crtJump = null;
    troopCount.value = '23';
    drawCRT();
  });

  const gears = [5, 7, 11, 13, 17, 19, 23, 29];
  const gearProduct = (left, right) => words(
    left + ' × ' + right + ' = ' + left * right, left + '×' + right + '＝' + left * right
  );
  const leftGear = $('#lock-left');
  const rightGear = $('#lock-right');
  function drawLock() {
    const left = gears[leftGear.valueAsNumber];
    const right = gears[rightGear.valueAsNumber];
    const product = left * right;
    const unlocked = product === 221;
    write('#gear-left', String(left));
    write('#gear-right', String(right));
    write('#lock-left-value', String(left));
    write('#lock-right-value', String(right));
    leftGear.setAttribute('aria-valuetext', String(left));
    rightGear.setAttribute('aria-valuetext', String(right));
    $('#lock-machine').classList.toggle('open', unlocked);
    write('#lock-product', gearProduct(left, right));
    write('#lock-feedback', unlocked ? copy.lockOpen : copy.lockClosed);
  }
  [leftGear, rightGear].forEach(gear => gear.addEventListener('input', drawLock));
  $('#lock-reset').addEventListener('click', () => {
    leftGear.value = '3';
    rightGear.value = '4';
    drawLock();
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
      words('Two trees for 36 start with 4 × 9 and 6 × 6. What do the two trees have in common at the end?', '分解 36，一棵树先拆成 4×9，另一棵先拆成 6×6。两棵树拆到最后，什么相同？'),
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
    drawWatch();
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
  const staticCopy = $$('header [data-zh], main [data-zh], header [data-zh-html], main [data-zh-html]').filter(el => !el.closest('[data-noread]')).map(el => {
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
    together(copy.treeDone, copy.parts), together(copy.treeAlready, copy.parts),
    ...euclidProduct, ...euclidGroups.flatMap(p => [0, 1].flatMap(rest => [euclidTag(p, rest), beadNote(p, rest)])),
    ...cycleChoices.flatMap(a => predatorChoices.map(b => clockMatch(a, b))),
    ...clues.flatMap(([group, target]) => integers(0, group - 1).map(r => crtRowText(group, target, r))),
    ...integers(0, clues.length - 1).map(crtPartial),
    ...integers(1, quiz.length).map(quizCount), ...integers(0, quiz.length).map(quizScore)
  ];
  Lab.readAll(() => speechRows([...staticCopy, ...panelCopy]).map(([text, lang]) => [spoken(text), lang]));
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
  Lab.ready(replayCover);
})();

