(() => {
  'use strict';
  const $ = Lab.$;
  const $$ = Lab.$$;
  const pair = (en, zh) => ({ en, zh });
  const language = Lab.L;
  // The catalog hides scheduled topics from normal navigation before publication.
  if (!Lab.topic && Lab.subject) {
    const entry = Lab.subject.all?.find(topic => topic.id === document.body.dataset.topic);
    const crumb = $('.lab-nav .crumb');
    if (entry && crumb) {
      Lab.topic = entry;
      const path = document.createElement('span');
      const title = document.createElement('span');
      path.className = 't';
      title.textContent = entry.en;
      title.dataset.zh = entry.zh;
      path.append('/ ', title);
      crumb.append(path);
      Lab.translate(path);
    }
  }
  const reading = [];
  const line = (en, zh) => {
    const text = pair(en, zh);
    reading.push(text);
    return text;
  };
  const write = (id, text) => {
    const node = $(id);
    const value = language(text);
    if (node.textContent !== value) node.textContent = value;
  };
  const status = (id, text, tone = '') => {
    write(id, text);
    $(id).dataset.tone = tone;
  };
  const visible = (id, shown) => { $(id).hidden = !shown; };
  const pressed = (node, current) => node.setAttribute('aria-pressed', String(current));
  const blank = pair('', '');
  const same = (a, b) => a.every((bit, i) => bit === b[i]);
  const parity = bits => bits.reduce((sum, bit) => sum ^ bit, 0);

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const exhibitObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      exhibitObserver.unobserve(target);
      target.dispatchEvent(new Event('exhibitview'));
    });
  }, { threshold:.18 }) : null;
  function onView(node, play) {
    if (!exhibitObserver) {
      play();
      return;
    }
    node.addEventListener('exhibitview', play, { once:true });
    exhibitObserver.observe(node);
  }

  const initialCards = [
    [1, 0, 1, 1, 0],
    [0, 1, 1, 0, 1],
    [1, 1, 0, 0, 1],
    [0, 0, 1, 1, 0],
    [1, 0, 0, 1, 0]
  ];
  const corners = [7, 10, 25, 28];
  const hiddenFlips = [22, 5, 32, 27, 13, 35];
  const grid = { cards:[], border:true, mystery:false, cornerFlip:false, fixed:false, active:0, round:0 };
  const gridCopy = {
    even:line('All rows and columns are even.', '每行每列的黑牌数都是偶数。'),
    bare:line('Check cards are off the table. Deal the border to make every line even.', '校验牌收起来了。加上校验边，就能把每条线凑成偶数。'),
    multi:line('Several lines are odd. Follow the marks to see what each flip changed.', '有几条线是奇数。顺着标记，看看每次翻牌改变了哪里。'),
    corners:line('Four corners flipped. Every row and column still passes.', '四角都翻了，每一行、每一列却仍能通过检查。'),
    fixed:line('★ Repaired. Every line is even again.', '★ 修复成功。每条线又都是偶数了。')
  };
  const gridHints = Array.from({ length:6 }, (_, row) =>
    Array.from({ length:6 }, (_, col) =>
      pair(`Row ${row + 1} and column ${col + 1} are odd.`, `第 ${row + 1} 行和第 ${col + 1} 列的黑牌数是奇数。`)));
  const gridAxis = Array.from({ length:2 }, (_, axis) => Array.from({ length:6 }, (_, i) => {
    const tag = document.createElement('span');
    tag.className = 'ec-axis';
    tag.style.gridArea = axis ? `1 / ${i + 2}` : `${i + 2} / 1`;
    tag.setAttribute('aria-hidden', 'true');
    return tag;
  }));
  const gridNodes = Array.from({ length:36 }, (_, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.style.gridArea = `${Math.floor(index / 6) + 2} / ${index % 6 + 2}`;
    button.onclick = () => {
      grid.cards[index] ^= 1;
      finishGridEdit(grid.mystery && grid.cards.every((bit, i) => bit === fullBoardState[i]));
    };
    button.onfocus = () => {
      gridNodes[grid.active].tabIndex = -1;
      grid.active = index;
      button.tabIndex = 0;
    };
    button.onkeydown = event => {
      const delta = { ArrowLeft:-1, ArrowRight:1, ArrowUp:-6, ArrowDown:6 }[event.key];
      if (typeof delta !== 'number') return;
      event.preventDefault();
      const col = index % 6;
      const edge = grid.border ? 5 : 4;
      if ((delta === -1 && col === 0) || (delta === 1 && col === edge)) return;
      gridNodes[index + delta]?.focus();
    };
    return button;
  });
  const parityGrid = $('#parity-grid');
  parityGrid.append(...gridAxis.flat(), ...gridNodes);
  function fullBoard(data) {
    const rows = data.map(row => [...row, parity(row)]);
    rows.push(rows[0].map((_, col) => parity(rows.map(row => row[col]))));
    return rows.flat();
  }
  let fullBoardState = fullBoard(initialCards);
  function boardLines() {
    const odd = predicate => Array.from({ length:6 }, (_, i) => i)
      .filter(i => parity(grid.cards.filter((_, index) => predicate(index, i))));
    return {
      rows:odd((index, row) => Math.floor(index / 6) === row),
      cols:odd((index, col) => index % 6 === col)
    };
  }
  function gridCrossing({ rows, cols }) {
    return rows.length === 1 && cols.length === 1 ? rows[0] * 6 + cols[0] : -1;
  }
  function updateGrid() {
    const { rows, cols } = grid.border ? boardLines() : { rows:[], cols:[] };
    const crossing = gridCrossing({ rows, cols });
    const fixable = crossing >= 0 && grid.cards.filter((bit, i) => bit !== fullBoardState[i]).length === 1;
    gridAxis.forEach((axis, i) => axis.forEach((tag, j) => {
      tag.textContent = language(i ? pair(`C${j + 1}`, `列${j + 1}`) : pair(`R${j + 1}`, `行${j + 1}`));
      tag.classList.toggle('is-odd', (i ? cols : rows).includes(j));
    }));
    gridNodes.forEach((node, i) => {
      const row = Math.floor(i / 6);
      const col = i % 6;
      const check = row === 5 || col === 5;
      const bit = grid.cards[i];
      const face = bit ? pair('dark, 1', '黑面，1') : pair('light, 0', '白面，0');
      const kind = check ? pair('check card', '校验牌') : pair('card', '牌');
      const rowOdd = rows.includes(row);
      const colOdd = cols.includes(col);
      node.disabled = check && !grid.border;
      node.tabIndex = !node.disabled && i === grid.active ? 0 : -1;
      node.className = 'ec-tile';
      node.classList.toggle('is-check', check);
      node.classList.toggle('is-one', !node.disabled && bit === 1);
      node.classList.toggle('is-empty', node.disabled);
      node.classList.toggle('is-row', rowOdd);
      node.classList.toggle('is-col', colOdd);
      node.classList.toggle('is-end', (rowOdd && col === 5) || (colOdd && row === 5));
      node.classList.toggle('is-mark', !grid.mystery && i === crossing);
      node.classList.toggle('is-preview', grid.cornerFlip && corners.includes(i));
      node.textContent = node.disabled ? '·' : String(bit);
      const axis = pair(`Row ${row + 1}, column ${col + 1}`, `第 ${row + 1} 行，第 ${col + 1} 列`);
      node.setAttribute('aria-label', [axis, kind, face].map(language).join(' · '));
    });
    const note = !grid.border ? gridCopy.bare : grid.fixed ? gridCopy.fixed :
      crossing >= 0 ? gridHints[rows[0]][cols[0]] : rows.length || cols.length ? gridCopy.multi :
      grid.cornerFlip ? gridCopy.corners : gridCopy.even;
    $('#grid-status').toggleAttribute('data-read-live', grid.border && !grid.fixed && crossing >= 0);
    status('#grid-status', note, grid.fixed ? 'good' : '');
    $('#grid-fix').disabled = !fixable;
    $('#grid-corners').disabled = !grid.border;
    pressed($('#grid-border'), grid.border);
    pressed($('#grid-corners'), grid.cornerFlip);
  }
  function finishGridEdit(fixed = false) {
    Object.assign(grid, { mystery:false, cornerFlip:false, fixed });
    updateGrid();
  }
  function dealBoard(flip = -1, mystery = false) {
    fullBoardState = fullBoard(initialCards);
    Object.assign(grid, { border:true, cards:fullBoardState.slice(), cornerFlip:false, fixed:false, mystery });
    if (flip >= 0) grid.cards[flip] ^= 1;
    updateGrid();
  }
  $('#grid-fix').onclick = () => {
    const crossing = gridCrossing(boardLines());
    grid.cards[crossing] ^= 1;
    finishGridEdit(true);
    gridNodes[crossing].focus({ preventScroll:true });
  };
  $('#grid-next').onclick = () => dealBoard(hiddenFlips[grid.round++ % hiddenFlips.length], true);
  $('#grid-reset').onclick = () => dealBoard();
  $('#grid-border').onclick = () => {
    grid.border = !grid.border;
    if (grid.border) {
      const data = initialCards.map((_, row) => grid.cards.slice(row * 6, row * 6 + 5));
      fullBoardState = fullBoard(data);
      grid.cards = fullBoardState.slice();
    } else if (grid.active % 6 === 5 || grid.active >= 30) {
      grid.active = 0;
    }
    finishGridEdit();
  };
  $('#grid-corners').onclick = () => {
    const flip = !grid.cornerFlip;
    grid.cards = fullBoardState.slice();
    if (flip) corners.forEach(i => { grid.cards[i] ^= 1; });
    Object.assign(grid, { cornerFlip:flip, fixed:false, mystery:false });
    updateGrid();
  };
  onView(parityGrid, () => parityGrid.classList.add('ec-visit'));


  const message = [0, 1, 1, 0];
  const dataSlots = [2, 4, 5, 6];
  const checkGroups = [[0, 2, 4, 6], [1, 2, 5, 6], [3, 4, 5, 6]];
  const slotWeights = [1, 2, 4];
  const checks = bits => checkGroups.map(group => parity(group.map(i => bits[i])));
  const pointedSlot = flags => flags.reduce((slot, flag, i) => slot + flag * slotWeights[i], 0);
  function encodeHamming(data) {
    const bits = Array(7).fill(0);
    dataSlots.forEach((slot, i) => { bits[slot] = data[i]; });
    checks(bits).forEach((flag, i) => { bits[slotWeights[i] - 1] = flag; });
    return bits;
  }
  function decodeHamming(received) {
    const bits = received.slice();
    const slot = pointedSlot(checks(bits));
    if (slot) bits[slot - 1] ^= 1;
    return dataSlots.map(i => bits[i]);
  }
  const moveDirections = [
    line('Left', '向左'),
    line('Right', '向右')
  ];
  const schemes = [
    {
      title:line('No protection', '直接发送'), amount:line('4 bits sent · 0 extra', '发 4 位 · 不多发'),
      bits:message, isExtra:() => false, decode:bits => bits
    },
    {
      title:line('Three copies', '每位发三遍'), amount:line('12 bits sent · 8 extra', '发 12 位 · 多发 8 位'),
      bits:message.flatMap(bit => [bit, bit, bit]), isExtra:i => i % 3 !== 0,
      decode:bits => message.map((_, i) => Number(bits.slice(i * 3, i * 3 + 3).reduce((a, b) => a + b) >= 2))
    },
    {
      title:line('Hamming (7,4)', '汉明码（7,4）'), amount:line('7 bits sent · 3 checks', '发 7 位 · 含 3 位校验'),
      bits:encodeHamming(message), isExtra:i => !dataSlots.includes(i), decode:decodeHamming
    }
  ];
  const laneOutcomes = [
    line('All four moves match', '四步全都正确'),
    line('1 move changed', '有 1 步变了'),
    line('2 moves changed', '有 2 步变了'),
    line('3 moves changed', '有 3 步变了'),
    line('4 moves changed', '有 4 步变了')
  ];
  function makeMoves(bits) {
    const node = document.createElement('p');
    node.className = 'ec-moves';
    showMoves(node, bits);
    return node;
  }
  function showMoves(node, bits) {
    node.setAttribute('role', 'img');
    node.setAttribute('aria-label', bits.map(bit => language(moveDirections[bit])).join(', '));
    node.replaceChildren(...bits.map(bit => {
      const arrow = document.createElement('span');
      arrow.textContent = bit ? '→' : '←';
      arrow.setAttribute('aria-hidden', 'true');
      return arrow;
    }));
  }
  function receiveLane(scheme, failed) {
    const lane = document.createElement('article');
    lane.className = 'ec-lane';
    const heading = document.createElement('div');
    const title = document.createElement('h3');
    title.textContent = language(scheme.title);
    const amount = document.createElement('p');
    amount.textContent = language(scheme.amount);
    heading.append(title, amount);
    const packet = document.createElement('div');
    packet.className = 'ec-bit-string';
    const received = scheme.bits.map((bit, i) => bit ^ Number(failed(i)));
    packet.setAttribute('role', 'img');
    const receivedLabel = received.map((bit, i) => {
      const extra = scheme.isExtra(i) ? language(pair(', extra', '，额外发送')) : '';
      const changed = failed(i) ? language(pair(', flipped', '，已翻转')) : '';
      return `${bit}${extra}${changed}`;
    });
    packet.setAttribute('aria-label', language(pair('Received bits: ', '收到的位：')) + receivedLabel.join(' · '));
    packet.append(...received.map((bit, i) => {
      const square = document.createElement('span');
      square.className = 'ec-bit';
      square.textContent = String(bit);
      if (scheme.isExtra(i)) square.classList.add('is-check');
      if (failed(i)) square.classList.add('is-flipped');
      square.setAttribute('aria-hidden', 'true');
      return square;
    }));
    const decoded = scheme.decode(received);
    const wrong = decoded.filter((bit, i) => bit !== message[i]).length;
    const result = document.createElement('div');
    result.className = 'ec-lane-result';
    const outcome = document.createElement('p');
    outcome.className = wrong ? 'is-warn' : 'is-good';
    outcome.textContent = language(laneOutcomes[wrong]);
    result.append(outcome, makeMoves(decoded));
    lane.append(heading, packet, result);
    return lane;
  }
  const channelCopy = {
    compared:line('Both codes saved all four moves from one flip.', '只翻转一位时，两种纠错码都保住了四步指令。'),
    clean:line('Every lane delivered the original moves.', '三条线路都传对了原来的指令。'),
    split:line('Some moves changed along the way.', '有些动作在路上变了。')
  };
  const sliderValues = Array.from({ length:46 }, (_, chance) =>
    pair(`Chance each bit flips ${chance}%`, `每位翻转的概率 ${chance}%`));
  const noiseInput = $('#noise');
  let noiseSample = null;
  function updateSignal() {
    const noise = Number(noiseInput.value);
    const failed = noiseSample ? i => noiseSample[i] < noise / 100 : i => i === 1;
    showMoves($('#moves'), message);
    showMoves($('#vote-moves'), [0, 1, 0]);
    $('#signal-lanes').replaceChildren(...schemes.map(scheme => receiveLane(scheme, failed)));
    $('#noise-value').textContent = `${noise}%`;
    noiseInput.setAttribute('aria-valuetext', language(sliderValues[noise]));
    const clean = schemes.every(scheme => same(scheme.decode(scheme.bits.map((bit, i) => bit ^ Number(failed(i)))), message));
    status('#signal-status', noiseSample ? channelCopy[clean ? 'clean' : 'split'] : channelCopy.compared);
  }
  const trace = $('.ec-signal-trace');
  function playSignal() {
    if (reducedMotion.matches) return;
    trace.querySelectorAll('span').forEach((pulse, i) => {
      pulse.getAnimations().forEach(animation => animation.cancel());
      pulse.animate([
        { transform:'translateX(0)', opacity:0 },
        { opacity:1, offset:.14 },
        { opacity:1, offset:.84 },
        { transform:'translateX(var(--ec-trace-run))', opacity:0 }
      ], { duration:780, delay:100 * i, easing:'ease-out' });
    });
  }
  const rollSignal = () => Array.from({ length:12 }, () => Math.random());
  noiseInput.oninput = () => {
    noiseSample ??= rollSignal();
    updateSignal();
    playSignal();
  };
  $('#send-again').onclick = () => { noiseSample = rollSignal(); updateSignal(); playSignal(); };
  $('#signal-reset').onclick = () => {
    noiseSample = null;
    noiseInput.value = 10;
    updateSignal();
    playSignal();
  };
  onView($('[data-motion-exhibit] .ec-vote'), playSignal);

  const hamFlips = new Set([5]);
  const hamCopy = {
    even:line('Every check counts an even number of ones.', '每组中的 1 都是偶数个。'),
    beyond:line('Several bits flipped. The checks can point to the wrong slot.', '翻了好几位。检查可能会指错位置。'),
    missed:line('Every check passes even though several bits flipped.', '有好几位翻转了，但每组检查都通过了。')
  };
  const hamPositions = Array.from({ length:7 }, (_, i) =>
    line(`The odd checks point to slot ${i + 1}.`, `变成奇数的检查组指向第 ${i + 1} 位。`));
  const hamChecks = checkGroups.map((group, i) => {
    const slots = group.map(slot => slot + 1).join(' · ');
    return [
      line(`Check ${slotWeights[i]} (${slots}) · even ✓`, `检查 ${slotWeights[i]}（${slots}）· 偶数 ✓`),
      line(`Check ${slotWeights[i]} (${slots}) · odd !`, `检查 ${slotWeights[i]}（${slots}）· 奇数 !`)
    ];
  });
  const hamNodes = schemes[2].bits.map((_, i) => {
    const node = document.createElement('button');
    node.type = 'button';
    node.className = 'ec-btn ec-secondary ec-h-tile';
    node.innerHTML = '<small aria-hidden="true"></small><span aria-hidden="true"></span>';
    node.onclick = () => {
      if (hamFlips.has(i)) hamFlips.delete(i);
      else hamFlips.add(i);
      updateHamming();
    };
    return node;
  });
  $('#ham-bits').append(...hamNodes);
  const hamCheckNodes = checkGroups.map(() => document.createElement('p'));
  $('#ham-checks').append(...hamCheckNodes);
  function updateHamming() {
    const bits = schemes[2].bits.map((bit, i) => bit ^ Number(hamFlips.has(i)));
    const flags = checks(bits);
    const slot = pointedSlot(flags);
    hamNodes.forEach((node, i) => {
      const bit = bits[i];
      const extra = schemes[2].isExtra(i);
      const role = extra ? pair('check bit', '校验位') : pair('data bit', '数据位');
      node.firstElementChild.textContent = String(i + 1);
      node.lastElementChild.textContent = String(bit);
      node.setAttribute('aria-label', language(pair(`Slot ${i + 1}, ${role.en}, value ${bit}`, `第 ${i + 1} 位，${role.zh}，值为 ${bit}`)));
      node.classList.toggle('is-check', extra);
      node.classList.toggle('is-point', i + 1 === slot);
      pressed(node, hamFlips.has(i));
    });
    flags.forEach((flag, i) => {
      hamCheckNodes[i].textContent = language(hamChecks[i][flag]);
      hamCheckNodes[i].classList.toggle('is-warn', flag === 1);
    });
    const note = hamFlips.size === 0 ? hamCopy.even : !slot ? hamCopy.missed :
      hamFlips.size === 1 ? hamPositions[slot - 1] : hamCopy.beyond;
    status('#ham-status', note, hamFlips.size > 1 ? 'warn' : '');
  }
  $('#ham-reset').onclick = () => { hamFlips.clear(); hamFlips.add(5); updateHamming(); };


  // Version 3 fixes the module count so the same damage can be compared at all four levels.
  const symbolSize = 29;
  const quiet = 4;
  const moduleSize = 8;
  const levels = {
    L: { limit:53, note:line('L · About 7% of codewords recoverable · Text limit 53 bytes', 'L · 约可恢复 7% 的码字 · 文字上限 53 字节') },
    M: { limit:42, note:line('M · About 15% of codewords recoverable · Text limit 42 bytes', 'M · 约可恢复 15% 的码字 · 文字上限 42 字节') },
    Q: { limit:32, note:line('Q · About 25% of codewords recoverable · Text limit 32 bytes', 'Q · 约可恢复 25% 的码字 · 文字上限 32 字节') },
    H: { limit:24, note:line('H · About 30% of codewords recoverable · Text limit 24 bytes', 'H · 约可恢复 30% 的码字 · 文字上限 24 字节') }
  };
  const secrets = line('MEET AT THE MOON', '月球上见');
  const heroText = {
    hit:line('“MEET AT THE MOON”', '“月球上见”'),
    miss:line('Message unreadable', '消息无法读取')
  };
  const qrText = {
    success:line('✓ Message recovered', '✓ 消息已恢复'),
    mismatch:line('The scanner read a different message.', '扫描器读出了另一条消息。'),
    miss:line('Scan failed. Try a smaller mark or a different level.', '没扫出来。试试缩小污渍，或换个等级。'),
    empty:line('Enter a short message to make a code.', '写一句短话，就能生成二维码。'),
    tooLong:line('Too many bytes for this level. Use shorter text or a lower level.', '字节数超过本级上限。请缩短文字，或调低等级。')
  };
  const studio = {
    level:'H', text:'', custom:false, symbol:null, damaged:new Set(),
    keyX:14, keyY:14, pointer:null, last:null
  };
  const encoder = new TextEncoder();
  qrcode.stringToBytes = value => Array.from(encoder.encode(value));
  const byteSize = value => encoder.encode(value).length;


  function makeSymbol(value, level) {
    const code = qrcode(3, level);
    code.addData(value, 'Byte');
    code.make();
    return code;
  }
  function paintCode(canvas, code, damaged) {
    const ctx = canvas.getContext('2d', { willReadFrequently:true });
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (!code) return;
    for (let y = 0; y < symbolSize; y++) {
      for (let x = 0; x < symbolSize; x++) {
        const covered = damaged.has(y * symbolSize + x);
        if (!covered && !code.isDark(y, x)) continue;
        ctx.fillStyle = covered ? '#ffdcbf' : '#171323';
        ctx.fillRect((x + quiet) * moduleSize, (y + quiet) * moduleSize, moduleSize, moduleSize);
      }
    }
  }
  function readCode(canvas) {
    const pixels = canvas.getContext('2d', { willReadFrequently:true }).getImageData(0, 0, canvas.width, canvas.height);
    return jsQR(pixels.data, pixels.width, pixels.height, { inversionAttempts:'dontInvert' })?.data ?? null;
  }
  function stamp(damaged, x, y, w, h) {
    for (let row = Math.max(0, y); row < Math.min(y + h, symbolSize); row++) {
      for (let col = Math.max(0, x); col < Math.min(x + w, symbolSize); col++) {
        damaged.add(row * symbolSize + col);
      }
    }
  }
  function scanSweep(frame) {
    if (reducedMotion.matches) return;
    const beam = frame.querySelector('.ec-beam');
    beam.getAnimations().forEach(animation => animation.cancel());
    beam.animate([
      { opacity:0, transform:'translateY(0)' },
      { opacity:1, offset:.13 },
      { opacity:.9, offset:.86 },
      { opacity:0, transform:`translateY(${frame.clientHeight * .8}px)` }
    ], { duration:620, easing:'ease-out' });
  }

  const heroCanvas = $('#hero-code');
  const heroSlider = $('#hero-damage');
  const heroTicket = $('.ec-ticket');
  const heroReadout = $('#hero-status');
  const heroCodeName = line('QR code with an adjustable smudge', '可以调整污渍大小的二维码');
  const damageSizes = [0, 3, 6, 8, 12, 15, 19, 23, 29];
  function heroDamage(size) {
    const damage = new Set();
    const start = Math.floor((symbolSize - size) / 2);
    stamp(damage, start, start, size, size);
    return damage;
  }
  const heroCoverage = damageSizes.map(size => {
    const percent = Math.round(100 * heroDamage(size).size / symbolSize ** 2);
    return line(`Smudge size ${percent}%`, `污渍大小 ${percent}%`);
  });
  function updateHero() {
    const value = language(secrets);
    const size = Number(heroSlider.value);
    const damage = heroDamage(damageSizes[size]);
    heroCanvas.setAttribute('aria-label', language(heroCodeName));
    paintCode(heroCanvas, makeSymbol(value, 'H'), damage);
    const decoded = readCode(heroCanvas);
    const match = decoded === value;
    status('#hero-status', match ? heroText.hit : heroText.miss, match ? 'good' : 'warn');
    const percent = Math.round(100 * damage.size / symbolSize ** 2);
    $('#hero-value').textContent = `${percent}%`;
    heroSlider.setAttribute('aria-valuetext', language(heroCoverage[size]));
  }
  function playHero() {
    scanSweep(heroTicket);
    if (reducedMotion.matches) return;
    heroReadout.getAnimations().forEach(animation => animation.cancel());
    heroReadout.animate([{ opacity:.28 }, { opacity:1 }], { duration:620, easing:'ease-in' });
  }
  heroSlider.oninput = () => { updateHero(); playHero(); };
  $('#hero-scan').onclick = () => { updateHero(); playHero(); };
  onView($('.ec-hero-art'), playHero);

  const studioCanvas = $('#studio-code');
  const studioFrame = $('.ec-qr-frame');
  const studioCodeName = line('QR painting area', '二维码涂画区');
  const studioInput = $('#qr-message');
  const levelButtons = $$('#qr-levels button');
  let queuedScan = 0;
  function updateCounts() {
    $('#qr-covered').textContent = String(studio.damaged.size);
    $('#qr-percent').textContent = `${(100 * studio.damaged.size / (symbolSize ** 2)).toFixed(1)}%`;
    $('#qr-bytes').textContent = `${byteSize(studio.text)} / ${levels[studio.level].limit}`;
  }
  function scanStudio(animate = false) {
    clearTimeout(queuedScan);
    queuedScan = 0;
    const decoded = studio.symbol ? readCode(studioCanvas) : null;
    const match = decoded === studio.text;
    const note = !studio.symbol ? blank : decoded === null ? qrText.miss : match ? qrText.success : qrText.mismatch;
    status('#qr-status', note, match ? 'good' : 'warn');
    const message = $('#qr-decoded');
    if (message.textContent !== (decoded ?? '')) message.textContent = decoded ?? '';
    if (animate && studio.symbol) scanSweep(studioFrame);
  }
  function repaintStudio() {
    paintCode(studioCanvas, studio.symbol, studio.damaged);
    updateCounts();
  }
  function rebuildStudio() {
    const level = levels[studio.level];
    const valid = Boolean(studio.text.trim()) && byteSize(studio.text) <= level.limit;
    studio.symbol = valid ? makeSymbol(studio.text, studio.level) : null;
    ['#qr-scan', '#qr-smudge', '#qr-corner'].forEach(id => { $(id).disabled = !valid; });
    studioInput.setAttribute('aria-invalid', String(!valid));
    studioCanvas.setAttribute('aria-label', language(studioCodeName));
    status('#qr-input-status', valid ? blank : studio.text.trim() ? qrText.tooLong : qrText.empty, valid ? '' : 'warn');
    if (!valid) $('#qr-editor').open = true;
    levelButtons.forEach(button => {
      pressed(button, button.dataset.level === studio.level);
      button.setAttribute('aria-label', language(levels[button.dataset.level].note));
    });
    write('#qr-level-note', level.note);
    repaintStudio();
    scanStudio();
  }
  function editDamage(change, animate = false) {
    const before = studio.damaged.size;
    change();
    if (before !== studio.damaged.size) repaintStudio();
    if (animate) scanStudio(true);
    else if (before !== studio.damaged.size && !queuedScan) queuedScan = setTimeout(scanStudio, 75);
  }


  function paintStroke(from, to) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const steps = Math.max(Math.abs(dx), Math.abs(dy), 1);
    editDamage(() => {
      for (let step = 0; step <= steps; step++) {
        const x = Math.round(from.x + dx * step / steps);
        const y = Math.round(from.y + dy * step / steps);
        stamp(studio.damaged, x - 1, y - 1, 3, 3);
      }
    });
  }
  function pointerCell(event) {
    const rect = studioCanvas.getBoundingClientRect();
    return {
      x:Math.floor((event.clientX - rect.left) * studioCanvas.width / rect.width / moduleSize) - quiet,
      y:Math.floor((event.clientY - rect.top) * studioCanvas.height / rect.height / moduleSize) - quiet
    };
  }
  studioCanvas.onpointerdown = event => {
    if (!event.isPrimary || event.button !== 0 || !studio.symbol) return;
    const cell = pointerCell(event);
    if (cell.x < 0 || cell.y < 0 || cell.x >= symbolSize || cell.y >= symbolSize) return;
    studio.pointer = event.pointerId;
    studio.last = cell;
    studioCanvas.setPointerCapture(event.pointerId);
    paintStroke(cell, cell);
  };
  studioCanvas.onpointermove = event => {
    if (event.pointerId !== studio.pointer || !studio.last) return;
    const cell = pointerCell(event);
    paintStroke(studio.last, cell);
    studio.last = cell;
  };
  studioCanvas.onlostpointercapture = () => { studio.pointer = null; studio.last = null; };
  const directions = { ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, -1], ArrowDown:[0, 1] };
  function brushCursor() {
    const cursor = $('.ec-qr-cursor');
    const size = symbolSize + 2 * quiet;
    cursor.style.left = `${(studio.keyX + quiet) / size * 100}%`;
    cursor.style.top = `${(studio.keyY + quiet) / size * 100}%`;
    cursor.style.width = cursor.style.height = `${100 / size}%`;
  }
  studioCanvas.onkeydown = event => {
    if (event.key in directions) {
      event.preventDefault();
      const [dx, dy] = directions[event.key];
      studio.keyX = Math.max(0, Math.min(symbolSize - 1, studio.keyX + dx));
      studio.keyY = Math.max(0, Math.min(symbolSize - 1, studio.keyY + dy));
      brushCursor();
    } else if (event.key === ' ' && studio.symbol) {
      event.preventDefault();
      const cell = { x:studio.keyX, y:studio.keyY };
      paintStroke(cell, cell);
    }
  };
  $('#qr-smudge').onclick = () => editDamage(() => stamp(studio.damaged, 9, 9, 12, 11), true);
  $('#qr-corner').onclick = () => editDamage(() => stamp(studio.damaged, 0, 0, 8, 8), true);
  $('#qr-clear').onclick = () => editDamage(() => studio.damaged.clear(), true);
  $('#qr-scan').onclick = () => scanStudio(true);
  $('#qr-reset').onclick = () => {
    Object.assign(studio, { level:'H', custom:false, keyX:14, keyY:14 });
    studio.damaged.clear();
    $('#qr-editor').open = false;
    startText();
    rebuildStudio();
    brushCursor();
  };
  studioInput.addEventListener('input', () => {
    studio.custom = true;
    studio.text = studioInput.value;
    rebuildStudio();
  });
  levelButtons.forEach(button => {
    button.onclick = () => {
      studio.level = button.dataset.level;
      rebuildStudio();
      scanSweep(studioFrame);
    };
  });
  onView($('.ec-qr-stage'), () => scanSweep(studioFrame));

  const world = {
    neptune:{
      title:line('A faint signal from Neptune', '来自海王星的微弱信号'),
      trouble:line('Radio signals weaken as they spread through space.', '无线电信号在太空中向四周扩散，渐渐变弱。'),
      fix:line('Voyager 2 sent check data with each picture so receivers could repair some errors.', '旅行者 2 号把校验数据和照片一起发送。接收端就能修复部分错误。'),
      url:'https://www.nasa.gov/solar-system/30-years-ago-voyager-2s-historic-neptune-flyby/'
    },
    voyager:{
      title:line('Listening from Earth', '在地球上接收信号'),
      trouble:line('Earth turns, so one antenna cannot always see the spacecraft.', '地球在转动，一座天线无法一直对着探测器。'),
      fix:line('The Deep Space Network uses dishes in California, Spain and Australia to track distant probes.', '深空网络在美国加州、西班牙和澳大利亚设有天线，用来追踪遥远的探测器。'),
      url:'https://www.nasa.gov/solar-system/30-years-ago-voyager-2s-historic-neptune-flyby/'
    },
    cd:{
      title:line('A scratch across a music CD', '音乐光盘上的一道划痕'),
      trouble:line('A scratch can block a player from reading a stretch of audio data.', '一道划痕可能让播放器读不到连续的一段声音数据。'),
      fix:line('The disc spreads nearby data out. Reed–Solomon checks can recover some of the missing data.', '光盘把相邻数据分开存。里德—所罗门校验能找回部分漏读的数据。'),
      url:'https://mediatheoryjournal.org/2021/06/23/eamonn-bell-interleaving-and-the-audio-cd/'
    },
    phone:{
      title:line('5G signals amid interference', '干扰中的 5G 信号'),
      trouble:line('Interference can make a phone misread bits.', '受到干扰时，手机可能会把数据位读错。'),
      fix:line('A 5G data channel uses low-density parity-check codes. They combine many small, overlapping checks to recover data.', '5G 数据信道使用低密度奇偶校验码。许多小组的校验互相重叠，合力找回数据。'),
      url:'https://www.etsi.org/deliver/etsi_ts/138200_138299/138212/17.02.00_60/ts_138212v170200p.pdf'
    }
  };
  let pickedWorld = 'neptune';
  const worldGroup = line('Choose a scene', '选择场景');
  const worldButtons = $$('#world-buttons button');
  const worldPhotos = $$('[data-world-photo]');
  function updateWorld() {
    const story = world[pickedWorld];
    write('#world-title', story.title);
    write('#world-trouble', story.trouble);
    write('#world-fix', story.fix);
    $('#world-source').href = story.url;
    $('#world-buttons').setAttribute('aria-label', language(worldGroup));
    worldButtons.forEach(button => pressed(button, button.dataset.world === pickedWorld));
    worldPhotos.forEach(figure => { figure.hidden = figure.dataset.worldPhoto !== pickedWorld; });
  }
  worldButtons.forEach(button => {
    button.onclick = () => {
      pickedWorld = button.dataset.world;
      updateWorld();
    };
  });


  const filmFallback = line('Open the video on YouTube when viewing this lesson from disk.', '直接打开本地课件时，请到 YouTube 观看这段视频。');
  const filmLanguage = pair('en', 'zh-CN');
  const films = $$('#videos details');
  function updateFilmLabels() {
    films.forEach(film => {
      const player = film.querySelector('.ec-film-player');
      const frame = player.querySelector('iframe');
      if (frame) {
        frame.title = film.querySelector('summary span').textContent;
        const locale = language(filmLanguage);
        if (frame.dataset.locale !== locale) {
          frame.dataset.locale = locale;
          frame.src = `https://www.youtube-nocookie.com/embed/${film.dataset.youtube}?rel=0&playsinline=1&hl=${locale}`;
        }
      }
      const note = player.querySelector('p');
      if (note) note.textContent = language(filmFallback);
    });
  }
  films.forEach(film => film.addEventListener('toggle', () => {
    const player = film.querySelector('.ec-film-player');
    if (!film.open) {
      player.replaceChildren();
    } else if (player.firstChild) {
      return;
    } else if (location.protocol === 'file:') {
      const note = document.createElement('p');
      note.textContent = language(filmFallback);
      player.append(note);
    } else {
      const frame = document.createElement('iframe');
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.allow = 'encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      player.append(frame);
      updateFilmLabels();
    }
  }));

  const quiz = [
    {
      q:line('A row has three dark cards. Which extra card makes the count even?', '一行里有三张黑牌。添哪张牌，黑牌数会变成偶数？'),
      options:[line('A dark card', '黑牌'), line('A light card', '白牌'), line('Either color', '哪种都行')],
      answer:0, explain:line('One more dark card brings the count to four.', '再添一张黑牌，就有四张黑牌了。')
    },
    {
      q:line('One card flipped. Row 2 and column 4 both have an odd number of dark cards. Which card flipped?', '只翻了一张牌。第 2 行和第 4 列的黑牌数都是奇数。翻的是哪张牌？'),
      options:[line('Row 4, column 2', '第 4 行第 2 列'), line('Row 2, column 4', '第 2 行第 4 列'), line('Any card in row 2', '第 2 行的任意一张')],
      answer:1, explain:line('The flipped card is where the row and column with odd counts cross.', '翻过的牌在黑牌数为奇数的行和列的交点。')
    },
    {
      q:line('A single even-parity check fails. What do you know?', '一条偶校验没有通过。你能知道什么？'),
      options:[line('The first bit flipped.', '第一位翻转了。'), line('Every bit is wrong.', '每一位都错了。'), line('An odd number of bits flipped.', '有奇数个位翻转了。')],
      answer:2, explain:line('One check can spot an odd number of flips. It cannot locate them.', '一条检查能发现奇数次翻转，却无法确定是哪几位。')
    },
    {
      q:line('You send 1 three times. It arrives as 1, 0, 1. What wins?', '把 1 发了三遍，收到 1、0、1。多数投票的结果是什么？'),
      options:[line('1, by two votes', '1，有两票'), line('0, because it is in the middle', '0，因为它在中间'), line('A tie', '平票')],
      answer:0, explain:line('Two copies still say 1, so 1 wins the majority vote.', '两份都还是 1，所以多数票选 1。')
    },
    {
      q:line('How do Hamming’s overlapping checks find one flipped bit?', '汉明码的重叠检查怎么找出一位翻转？'),
      options:[line('Each check sees every bit.', '每组检查都看所有位。'), line('Each slot has a unique mix of checks.', '每个位置都对应一组独特的检查组合。'), line('Each bit is sent seven times.', '每一位都发七遍。')],
      answer:1, explain:line('A flip fails every check that includes it. Only one slot has that combination.', '翻转一位，它所在的检查组都会变奇。只有一个位置对应这一组检查。')
    },
    {
      q:line('Which sends fewer extra bits for four moves?', '同样发四步指令，哪种方案多发的位更少？'),
      options:[line('Sending each bit three times', '每位发三遍'), line('They send the same amount.', '两种方案多发的一样多。'), line('Using Hamming (7,4)', '使用汉明码（7,4）')],
      answer:2, explain:line('Hamming adds three check bits. Three copies add eight extra bits.', '汉明码加三个位。每位发三遍，一共多发八个位。')
    },
    {
      q:line('What changes from L to H without adding more squares?', '二维码的方格数不变，从 L 换成 H，会怎样？'),
      options:[line('More room for checks, less room for text', '校验空间更多，文字空间更少'), line('More room for text and checks', '文字和校验的空间都更多'), line('Only the color changes.', '只有颜色变了。')],
      answer:0, explain:line('More check data uses space that could have held text.', '多存的校验数据会占用原本能放文字的空间。')
    },
    {
      q:line('Could covering one big corner square stop a scan at level H?', '用了 H 级，挡住一个角上的大方框还可能扫不出来吗？'),
      options:[line('Yes. The scanner uses those squares to locate the code.', '可能。扫描器用这些方框定位。'), line('Only if the message is in English.', '只有消息是英文才会这样。'), line('No. H recovers all kinds of damage.', '不会。H 级能修复任何破损。')],
      answer:0, explain:line('The scanner first needs to locate the code. Error correction works on the data.', '扫描器得先找到码的位置，才能对读到的数据纠错。')
    }
  ];
  const quizHost = $('#quiz');
  const quizGame = Lab.quiz(quizHost, quiz, { count:quiz.length, pool:quiz });
  const question = $('.qtext', quizHost);
  const nextQuestion = $('.qnext', quizHost);
  let quizFinished = false;
  question.tabIndex = -1;
  question.setAttribute('role', 'heading');
  question.setAttribute('aria-level', '3');
  $('.feedback', quizHost).setAttribute('role', 'status');
  quizHost.addEventListener('click', event => {
    if (event.target.closest('.opt')) {
      visible('#quiz-reset', true);
      nextQuestion.focus();
    } else if (event.target === nextQuestion) {
      const finished = !$('.opt', quizHost);
      visible('#quiz-reset', !finished && !quizFinished);
      quizFinished = finished;
      question.focus();
    }
  });
  $('#quiz-reset').onclick = () => {
    quizGame.restart();
    visible('#quiz-reset', false);
    question.focus();
  };

  const baseReading = $$('main [data-zh], header [data-zh], main [data-zh-html], header [data-zh-html]')
    .filter(node => !node.closest('[data-noread]'))
    .map(node => {
      if (!node.dataset.zhHtml) return pair(node.dataset.en ?? node.textContent, node.dataset.zh);
      const chinese = document.createElement('div');
      chinese.innerHTML = node.dataset.zhHtml;
      const english = document.createElement('div');
      english.innerHTML = node.dataset.enHtml ?? node.innerHTML;
      english.querySelectorAll('em').forEach(node => node.before(' '));
      return pair(english.textContent, chinese.textContent);
    });
  const readRows = texts => texts.flatMap(text => ['en', 'zh'].map(lang => {
    const copy = text[lang].replace(/[\p{Extended_Pictographic}️‍☆★✓✔✗✘●○◆◇■□▶◀►◄]/gu, ' ');
    return [Lab.speechNorm(copy), lang];
  }));
  const fill = (text, fields) => Object.fromEntries(Object.entries(text).map(([lang, value]) =>
    [lang, value.replace(/\{(\w+)\}/g, (_, key) => fields[key])]));
  const quizSpeech = [Lab.UI.right, Lab.UI.nextQ, Lab.UI.again];
  for (let i = 0; i <= quiz.length; i++) {
    if (i) quizSpeech.push(fill(Lab.UI.q, { n:i, t:quiz.length }));
    quizSpeech.push(fill(Lab.UI.done, { s:i, t:quiz.length }));
  }
  const questionPool = quiz.flatMap(q => {
    const answer = q.options[q.answer];
    const wrong = pair(Lab.UI.wrong.en + answer.en, Lab.UI.wrong.zh + answer.zh);
    return [q.q, ...q.options, q.explain, wrong];
  });
  const levelNames = Object.keys(levels).map(level => pair(level, level));
  Lab.readAll(() => {
    const count = `${$('#qr-covered').textContent} / ${symbolSize ** 2} (${$('#qr-percent').textContent})`;
    const bytes = $('#qr-bytes').textContent;
    const decoded = $('#qr-decoded').textContent;
    return [
      ...readRows([...baseReading, ...reading, ...quizSpeech, ...questionPool, ...levelNames,
        pair(`Squares covered ${count}`, `遮住的方格 ${count}`),
        pair(`Bytes used ${bytes}`, `已用字节数 ${bytes}`)]),
      [Lab.speechNorm(decoded), Lab.lang]
    ];
  });
  Lab.registerPool(() => readRows([...questionPool, ...laneOutcomes, ...Object.values(channelCopy)]));

  const startText = () => {
    if (!studio.custom) studioInput.value = language(secrets);
    studio.text = studioInput.value;
  };
  dealBoard(22);
  brushCursor();
  Lab.onLang(() => {
    updateGrid();
    updateSignal();
    updateHamming();
    updateHero();
    startText();
    rebuildStudio();
    updateWorld();
    updateFilmLabels();
  });
})();
