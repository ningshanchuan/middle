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

  const boardText = {
    deal:line('Deal the first check card', '添上第一张检查卡'),
    dealPrompt:line('The top row has three dark cards. What makes it an even count?', '第一行有三张黑牌。添哪张，黑牌数就会变成偶数？'),
    retry:line('A white card leaves three dark cards. Try making four.', '添白牌还是三张黑牌。试着凑成四张吧。'),
    dealt:line('Four is even. Each new card is a parity bit that keeps its line even.', '四是偶数。每张检查卡都是一个奇偶校验位，让所在行或列的黑牌数保持偶数。'),
    flip:line('Flip any card', '随手翻一张牌'),
    predict:line('Which lines turn odd?', '哪几条线会变成奇数？'),
    good:line('You got both lines. One flip changes two counts.', '两条线都找对了。翻一张牌，两个计数都会变。'),
    surprise:line('Surprise! A card belongs to a row and a column. Both counts change.', '看，两条线都变了！一张牌同时在一行和一列里。'),
    fix:line('Repair the crossing', '修好交点上的卡'),
    fixPrompt:line('Follow both marked lines. Flip the card where they meet.', '沿着标出的一行一列走，点一下交点上的牌。'),
    fixRetry:line('Follow the two marked lines to the same card.', '顺着两条标出的线走，找到它们相交的那张牌。'),
    fixed:line('Every line is even again', '每行每列都恢复成偶数了'),
    fixedPrompt:line('That extra border just revealed the hidden change.', '多加的那一圈牌，帮你找到了变化。'),
    fixedStatus:line('★ Card repaired. Ready for a mystery flip?', '★ 卡片修好了。来找找偷偷翻过的牌吧？'),
    mystery:line('Deal a mystery flip', '偷偷翻一张'),
    hidden:line('Which card moved?', '哪张卡被翻过？'),
    cornerGood:line('★ Every line stays even. Each affected line had two flips.', '★ 每条线仍是偶数。受影响的每条线都翻了两张。'),
    cornerSurprise:line('They slipped through! Each affected line had two flips, so it stayed even.', '它们躲过检查啦！受影响的每条线都翻了两张，黑牌数仍是偶数。')
  };
  const stepText = [
    line('Step 1 of 3 · Deal', '第 1 步（共 3 步）· 摆牌'),
    line('Step 2 of 3 · Flip', '第 2 步（共 3 步）· 翻牌'),
    line('Step 3 of 3 · Find', '第 3 步（共 3 步）· 找牌'),
    line('Trick complete', '魔术成功')
  ];
  const gridHints = Array.from({ length:6 }, (_, i) =>
    Array.from({ length:6 }, (_, j) =>
      line(`Row ${i + 1} and column ${j + 1} are odd.`, `第 ${i + 1} 行和第 ${j + 1} 列的黑牌数是奇数。`)));
  const initialCards = [
    [1, 0, 1, 1, 0],
    [0, 1, 1, 0, 1],
    [1, 1, 0, 0, 1],
    [0, 0, 1, 1, 0],
    [1, 0, 0, 1, 0]
  ];
  const corners = [7, 10, 25, 28];
  const hiddenFlips = [22, 5, 32, 27, 13, 35];
  const grid = { stage:0, cards:[], hint:blank, tone:'', flipped:-1, active:0,
    cornerGuess:null, mystery:false, mysteryIndex:0 };
  const gridNodes = Array.from({ length:36 }, (_, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.addEventListener('click', () => touchCard(index));
    button.addEventListener('focus', () => {
      gridNodes[grid.active].tabIndex = -1;
      grid.active = index;
      button.tabIndex = 0;
    });
    button.addEventListener('keydown', event => {
      const delta = { ArrowLeft:-1, ArrowRight:1, ArrowUp:-6, ArrowDown:6 }[event.key];
      if (typeof delta !== 'number') return;
      event.preventDefault();
      gridNodes[Math.max(0, Math.min(35, index + delta))].focus();
    });
    return button;
  });
  $('#parity-grid').append(...gridNodes);
  const cornerNodes = corners.map(() => document.createElement('span'));
  $('#corner-preview').append(...cornerNodes);
  function fullBoard() {
    const rows = initialCards.map(row => [...row, parity(row)]);
    rows.push(rows[0].map((_, col) => parity(rows.map(row => row[col]))));
    return rows.flat();
  }
  function boardLines() {
    const odd = predicate => Array.from({ length:6 }, (_, i) => i)
      .filter(i => parity(grid.cards.filter((_, index) => predicate(index, i))));
    return {
      rows:odd((index, row) => Math.floor(index / 6) === row),
      cols:odd((index, col) => index % 6 === col)
    };
  }
  function updateGrid() {
    const { stage, cards, cornerGuess, mystery } = grid;
    const { rows, cols } = stage === 3 ? boardLines() : { rows:[], cols:[] };
    const crossing = rows[0] * 6 + cols[0];
    const cornerPreview = stage === 4 && $('#parity-limit').open;
    const playable = stage === 1 || stage === 3;
    gridNodes.forEach((node, i) => {
      const row = Math.floor(i / 6);
      const col = i % 6;
      const check = row === 5 || col === 5;
      const bit = cards[i];
      const face = [pair('white', '白面'), pair('black', '黑面')][bit] ?? pair('empty', '空位');
      const kind = check ? pair('check card', '检查卡') : pair('card', '卡片');
      const rowOdd = rows.includes(row);
      const colOdd = cols.includes(col);
      const endMark = (rowOdd && col === 5) || (colOdd && row === 5);
      const axis = pair(`Row ${row + 1}, column ${col + 1}`, `第 ${row + 1} 行，第 ${col + 1} 列`);
      node.disabled = !playable;
      node.tabIndex = playable && i === grid.active ? 0 : -1;
      node.className = 'ec-tile';
      node.classList.toggle('is-check', check);
      node.classList.toggle('is-one', bit === 1);
      node.classList.toggle('is-empty', bit === null);
      node.classList.toggle('is-first', stage === 0 && row === 0);
      node.classList.toggle('is-row', rowOdd);
      node.classList.toggle('is-col', colOdd);
      node.classList.toggle('is-end', endMark);
      node.classList.toggle('is-mark', (stage === 2 && i === grid.flipped) ||
        (!mystery && i === crossing) || (cornerGuess !== null && corners.includes(i)));
      node.classList.toggle('is-preview', cornerPreview && corners.includes(i));
      node.textContent = bit === null ? '·' : bit === 1 ? '●' : '○';
      node.setAttribute('aria-label', [axis, kind, face].map(language).join(' · '));
    });
    cornerNodes.forEach((node, i) => {
      const bit = cards[corners[i]];
      node.className = `ec-tile${bit === 1 ? ' is-one' : ''}`;
      node.textContent = bit === 1 ? '●' : '○';
    });
    write('#grid-step', stepText[Math.min(stage, 2) + Number(stage === 4)]);
    write('#grid-title', [boardText.deal, boardText.flip, boardText.predict,
      mystery ? boardText.hidden : boardText.fix, boardText.fixed][stage]);
    write('#grid-prompt', [boardText.dealPrompt, blank, blank, boardText.fixPrompt, boardText.fixedPrompt][stage]);
    const hint = stage === 3 && mystery && grid.hint === blank ? gridHints[rows[0]][cols[0]] : grid.hint;
    status('#grid-status', hint, grid.tone);
    status('#grid-corner-note', cornerGuess === null ? blank :
      cornerGuess ? boardText.cornerSurprise : boardText.cornerGood, 'good');
    write('#grid-next', boardText.mystery);
    visible('#grid-choices', stage === 0);
    visible('#grid-predict', stage === 2);
    visible('#grid-next', stage === 4);
    visible('#grid-reset', stage !== 0 || grid.hint !== blank);
    visible('#parity-why', stage === 4);
    visible('#parity-limit', stage === 4);
    visible('#corner-choices', cornerGuess === null);
    visible('#grid-corners', cornerGuess !== null);
  }
  function resetGrid() {
    Object.assign(grid, {
      stage:0, cards:[...initialCards.flatMap(row => [...row, null]), ...Array(6).fill(null)],
      hint:blank, tone:'', flipped:-1, active:0, cornerGuess:null, mystery:false, mysteryIndex:0
    });
    $('#parity-limit').open = $('#parity-why').open = false;
    updateGrid();
  }
  function setGridStage(stage, hint, tone = '') {
    Object.assign(grid, { stage, hint, tone });
    updateGrid();
  }
  function touchCard(index) {
    if (grid.stage === 1) {
      grid.cards[index] ^= 1;
      grid.flipped = index;
      setGridStage(2, blank);
      $('#grid-title').focus();
      return;
    }
    if (grid.stage !== 3) return;
    const { rows, cols } = boardLines();
    if (index !== rows[0] * 6 + cols[0]) {
      setGridStage(3, boardText.fixRetry, 'warn');
      return;
    }
    grid.cards[index] ^= 1;
    setGridStage(4, boardText.fixedStatus, 'good');
    $('#grid-next').focus();
  }
  $('#guess-zero').onclick = () => {
    grid.cards[5] = 0;
    setGridStage(0, boardText.retry, 'warn');
  };
  $('#guess-one').onclick = () => {
    grid.cards = fullBoard();
    setGridStage(1, boardText.dealt, 'good');
    gridNodes[grid.active].focus();
  };
  function predictLines(correct) {
    setGridStage(3, correct ? boardText.good : boardText.surprise, 'good');
    gridNodes[grid.active].focus();
  }
  $('#grid-row-only').onclick = () => predictLines(false);
  $('#grid-row-col').onclick = () => predictLines(true);
  $('#grid-next').onclick = () => {
    grid.cards = fullBoard();
    grid.cornerGuess = null;
    grid.mystery = true;
    grid.active = 0;
    grid.cards[hiddenFlips[grid.mysteryIndex++ % hiddenFlips.length]] ^= 1;
    $('#parity-limit').open = $('#parity-why').open = false;
    setGridStage(3, blank);
    gridNodes[grid.active].focus();
  };
  $('#grid-reset').onclick = () => { resetGrid(); $('#guess-one').focus(); };
  $('#parity-limit').addEventListener('toggle', updateGrid);
  function tryCorners(guess) {
    grid.cornerGuess = guess;
    corners.forEach(i => { grid.cards[i] ^= 1; });
    updateGrid();
    $(guess === null ? '#corners-even' : '#grid-corners').focus();
  }
  $('#corners-odd').onclick = () => tryCorners(true);
  $('#corners-even').onclick = () => tryCorners(false);
  $('#grid-corners').onclick = () => tryCorners(null);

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
  const channelCopy = {
    left:line('★ Left wins, two votes to one. Your character takes the right path.', '★ 向左以两票对一票胜出。角色走对啦！'),
    right:line('Look at the outside arrows. Left wins, two votes to one.', '看两边的箭头。向左以两票对一票胜出。'),
    compared:line('Both codes saved four moves. Hamming used five fewer bits this time.', '两种编码都保住了四步指令。这一轮，汉明码少发了五位。'),
    clean:line('Every lane delivered the original four moves.', '三条线路都传对了原来的四步指令。'),
    split:line('Some moves changed. More than one flip can overwhelm a code.', '有些动作变了。翻转不止一位，纠错码就可能救不回来。')
  };
  const signal = { guess:null, compared:false, sample:null };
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
  function updateSignal() {
    const sent = signal.guess !== null;
    const noise = Number($('#noise').value);
    const failed = signal.sample ? i => signal.sample[i] < noise / 100 : i => i === 1;
    showMoves($('#moves'), message);
    showMoves($('#vote-moves'), [0, 1, 0]);
    $('#vote-moves').dataset.revealed = String(sent);
    if (signal.compared) {
      $('#signal-lanes').replaceChildren(...schemes.map(scheme => receiveLane(scheme, failed)));
    }
    $('#noise-value').textContent = `${noise}%`;
    $('#noise').setAttribute('aria-valuetext', language(pair(`${noise} percent`, `百分之 ${noise}`)));
    let note = blank;
    if (sent) note = signal.compared ? channelCopy.compared : channelCopy[signal.guess];
    status('#signal-status', signal.sample ? blank : note, 'good');
    const randomResult = signal.sample ? schemes.every(scheme =>
      same(scheme.decode(scheme.bits.map((bit, i) => bit ^ Number(failed(i)))), message)) : false;
    status('#noise-status', signal.sample ? channelCopy[randomResult ? 'clean' : 'split'] : blank);
    visible('#signal-guess', !sent);
    visible('#signal-compare', sent && !signal.compared);
    visible('#signal-reset', sent);
    visible('#signal-why', signal.compared && !signal.sample);
    ['#signal-lanes', '#signal-key', '#noise-details', '#hamming-details'].forEach(id => visible(id, signal.compared));
  }
  function send(guess) {
    signal.guess = guess;
    updateSignal();
    $('#signal-compare').focus();
  }
  $('#send-left').onclick = () => send('left');
  $('#send-right').onclick = () => send('right');
  $('#signal-compare').onclick = () => {
    signal.compared = true;
    updateSignal();
    $('#signal-lanes').focus();
  };
  function rollSignal() { signal.sample = Array.from({ length:12 }, () => Math.random()); }
  $('#noise').oninput = () => {
    if (!signal.sample) rollSignal();
    updateSignal();
  };
  $('#send-again').onclick = () => { rollSignal(); updateSignal(); };
  $('#signal-reset').onclick = () => {
    signal.guess = null;
    signal.compared = false;
    signal.sample = null;
    $('#noise').value = 10;
    $('#noise-details').open = false;
    $('#hamming-details').open = false;
    updateSignal();
    resetHamming();
    $('#send-left').focus();
  };

  const hamRounds = [5, 2, 6, 4, 0, 3, 1];
  const ham = { round:0, flips:new Set([hamRounds[0]]), picked:null, experiment:false };
  const hamCopy = {
    mystery:line('One slot flipped. Find the slot listed in exactly the odd checks.', '有一位翻转了。找出恰好属于这些奇数检查组的那一位。'),
    experiment:line('Tap to flip slots. Watch where the checks point when two or more flip.', '点一位就能翻转。翻转两位或更多时，看看检查会指向哪里。'),
    allEven:line('Every check counts an even number of ones.', '每组数出来的 1 都是偶数个。'),
    beyond:line('Two or more flips can fool the checks. A repair might change a good bit.', '翻两位或更多时，检查可能指错位置。尝试修复时，甚至可能改坏原本正确的一位。'),
    missed:line('Every check passes, but several bits are still flipped.', '检查全都通过了，但其中几位已经翻转。')
  };
  const hamPositions = Array.from({ length:7 }, (_, i) => ({
    found:line(`★ You found it. Slot ${i + 1} flipped.`, `★ 找到了！翻转的是第 ${i + 1} 位。`),
    reveal:line(`Look for the slot with exactly those checks. It’s slot ${i + 1}.`, `找找恰好属于这些检查组的位置。答案是第 ${i + 1} 位。`),
    point:line(`The odd checks point to slot ${i + 1}.`, `变成奇数的检查组指向第 ${i + 1} 位。`),
    beyond:line(`The checks point to slot ${i + 1}. ${hamCopy.beyond.en}`, `检查指向第 ${i + 1} 位。${hamCopy.beyond.zh}`)
  }));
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
      if (ham.experiment) {
        if (ham.flips.has(i)) ham.flips.delete(i);
        else ham.flips.add(i);
      } else {
        ham.picked = i;
      }
      updateHamming();
      if (!ham.experiment) $('#ham-next').focus();
    };
    return node;
  });
  $('#ham-bits').append(...hamNodes);
  const hamCheckNodes = checkGroups.map(() => document.createElement('p'));
  $('#ham-checks').append(...hamCheckNodes);
  function updateHamming() {
    const bits = schemes[2].bits.map((bit, i) => bit ^ Number(ham.flips.has(i)));
    const flags = checks(bits);
    const slot = pointedSlot(flags);
    const revealed = ham.picked !== null || ham.experiment;
    write('#ham-prompt', ham.experiment ? hamCopy.experiment : hamCopy.mystery);
    hamNodes.forEach((node, i) => {
      const bit = bits[i];
      const extra = schemes[2].isExtra(i);
      const role = extra ? pair('check bit', '校验位') : pair('data bit', '数据位');
      node.firstElementChild.textContent = String(i + 1);
      node.lastElementChild.textContent = String(bit);
      node.setAttribute('aria-label', language(pair(`Slot ${i + 1}, ${role.en}, value ${bit}`, `第 ${i + 1} 位，${role.zh}，值为 ${bit}`)));
      node.classList.toggle('is-check', extra);
      node.classList.toggle('is-point', revealed && i + 1 === slot);
      node.disabled = !ham.experiment && revealed;
      if (ham.experiment) pressed(node, ham.flips.has(i));
      else node.removeAttribute('aria-pressed');
    });
    flags.forEach((flag, i) => {
      hamCheckNodes[i].textContent = language(hamChecks[i][flag]);
      hamCheckNodes[i].classList.toggle('is-warn', flag === 1);
    });
    let note = blank;
    if (ham.experiment) {
      if (ham.flips.size === 0) note = hamCopy.allEven;
      else if (!slot) note = hamCopy.missed;
      else note = hamPositions[slot - 1][ham.flips.size === 1 ? 'point' : 'beyond'];
    } else if (revealed) {
      note = hamPositions[slot - 1][ham.picked + 1 === slot ? 'found' : 'reveal'];
    }
    status('#ham-status', note, ham.flips.size > 1 ? 'warn' : '');
    visible('#ham-why', revealed && !ham.experiment);
    visible('#ham-next', revealed && !ham.experiment);
    visible('#ham-experiment', revealed && !ham.experiment);
    visible('#ham-reset', ham.experiment);
  }
  function resetHamming(round = 0) {
    Object.assign(ham, { round, picked:null, experiment:false, flips:new Set([hamRounds[round]]) });
    updateHamming();
  }
  $('#ham-next').onclick = () => {
    resetHamming((ham.round + 1) % hamRounds.length);
    hamNodes[0].focus();
  };
  $('#ham-experiment').onclick = () => {
    ham.experiment = true;
    ham.flips.clear();
    updateHamming();
    hamNodes[0].focus();
  };
  $('#ham-reset').onclick = () => { resetHamming(); hamNodes[0].focus(); };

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
    hit:line('★ It worked! “MEET AT THE MOON.”', '★ 猜中了！扫出来的是：“月球上见。”'),
    surprise:line('Surprise! The scanner found “MEET AT THE MOON.”', '居然扫出来了！上面写着：“月球上见。”'),
    miss:line('The scanner lost the message. Try a different smudge in the studio.', '扫描器没读出来。去工坊试试别样的污渍。')
  };
  const qrText = {
    scan:line('Scan the code', '扫描二维码'),
    guessYes:line('Yes. Test it!', '猜能，试扫'),
    guessRight:line('Your prediction matched the scan.', '猜中了！扫描结果跟你想的一样。'),
    guessSurprise:line('The scan went the other way. Try covering a different spot.', '扫描结果跟猜的不一样。换个地方遮一遮吧。'),
    success:line('✓ The message survived.', '✓ 消息保住了。'),
    starterHit:line('✓ The message survived. “MEET AT THE MOON”', '✓ 消息保住了：“月球上见”。'),
    mismatch:line('The scanner read a different message.', '扫描器读出了另一条消息。'),
    miss:line('The scanner could not read it. Try less damage or change the level.', '扫描器没读出来。少遮一点，或者换个等级试试。'),
    ready:line('Ready for another scan.', '可以再扫一次了。'),
    alreadyCovered:line('That spot is covered. Try painting somewhere else.', '那里已经遮住了。试着涂另一个地方。'),
    empty:line('Type a short message to make a code.', '写一句短话，就能生成二维码。'),
    tooLong:line('This message is too long for this level. Shorten it or choose a lower level.', '这句话在此等级放不下。写短一点，或选低一点的等级。')
  };
  const studio = {
    level:'H', text:'', custom:false, symbol:null, damaged:new Set(), tested:false, outcome:null, guess:null,
    keyX:14, keyY:14, pointer:null, last:null, repeated:false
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
  function scanSweep(frame) {
    frame.style.setProperty('--ec-travel', `${Math.round(frame.clientHeight * .76)}px`);
    frame.classList.remove('ec-scanning');
    requestAnimationFrame(() => requestAnimationFrame(() => frame.classList.add('ec-scanning')));
  }
  function stamp(damaged, x, y, w, h) {
    for (let row = Math.max(0, y); row < Math.min(y + h, symbolSize); row++) {
      for (let col = Math.max(0, x); col < Math.min(x + w, symbolSize); col++) {
        damaged.add(row * symbolSize + col);
      }
    }
  }
  const heroCanvas = $('#hero-code');
  const heroSmudge = new Set();
  stamp(heroSmudge, 10, 11, 8, 4);
  stamp(heroSmudge, 14, 14, 6, 4);
  let heroGuess = null;
  const heroCodeName = line('Smudged QR code', '有污渍的二维码');
  function updateHero() {
    const value = language(secrets);
    heroCanvas.setAttribute('aria-label', language(heroCodeName));
    paintCode(heroCanvas, makeSymbol(value, 'H'), heroSmudge);
    const tested = heroGuess !== null;
    const found = tested && readCode(heroCanvas) === value;
    const result = found ? heroText[heroGuess ? 'hit' : 'surprise'] : heroText.miss;
    status('#hero-status', tested ? result : blank, found ? 'good' : 'warn');
    visible('#hero-why', found);
    visible('#hero-scan', !tested);
    visible('#hero-no', !tested);
    visible('#hero-next', tested);
    visible('#hero-reset', tested);
  }
  function scanHero(guess) {
    heroGuess = guess;
    $('.ec-hero-art').dataset.scanned = '';
    scanSweep($('.ec-ticket'));
    updateHero();
    $('#hero-next').focus();
  }
  $('#hero-scan').onclick = () => scanHero(true);
  $('#hero-no').onclick = () => scanHero(false);
  $('#hero-reset').onclick = () => {
    heroGuess = null;
    delete $('.ec-hero-art').dataset.scanned;
    updateHero();
    $('#hero-scan').focus();
  };

  const studioCanvas = $('#studio-code');
  const studioCodeName = line('QR painting area', '二维码涂画区');
  const studioInput = $('#qr-message');
  const levelButtons = $$('#qr-levels button');
  function updateCounts() {
    $('#qr-covered').textContent = String(studio.damaged.size);
    $('#qr-percent').textContent = `${(100 * studio.damaged.size / (symbolSize ** 2)).toFixed(1)}%`;
    $('#qr-bytes').textContent = `${byteSize(studio.text)} / ${levels[studio.level].limit}`;
  }
  function updateScanResult() {
    const printed = $('#qr-decoded');
    const predicting = Boolean(studio.symbol && studio.damaged.size && studio.outcome === null);
    visible('#qr-clear', studio.damaged.size > 0);
    visible('#qr-guess-prompt', predicting);
    visible('#qr-guess-no', predicting);
    visible('#qr-why', Boolean(studio.damaged.size && studio.symbol && studio.outcome !== null));
    write('#qr-scan', predicting ? qrText.guessYes : qrText.scan);
    const match = studio.guess === (studio.outcome === studio.text);
    write('#qr-guess-note', studio.outcome !== null && studio.guess !== null ? qrText[match ? 'guessRight' : 'guessSurprise'] : blank);
    printed.textContent = '';
    visible('#qr-decoded', false);
    if (studio.outcome === null) {
      status('#qr-status', studio.repeated ? qrText.alreadyCovered : studio.tested && studio.symbol ? qrText.ready : blank);
    } else if (studio.outcome === studio.text && studio.outcome === language(secrets)) {
      status('#qr-status', qrText.starterHit, 'good');
    } else if (studio.outcome === false) {
      status('#qr-status', qrText.miss, 'warn');
    } else {
      const correct = studio.outcome === studio.text;
      status('#qr-status', correct ? qrText.success : qrText.mismatch, correct ? 'good' : 'warn');
      printed.textContent = studio.outcome;
      visible('#qr-decoded', true);
    }
  }
  function rebuildStudio() {
    const level = levels[studio.level];
    const valid = Boolean(studio.text.trim()) && byteSize(studio.text) <= level.limit;
    studio.symbol = valid ? makeSymbol(studio.text, studio.level) : null;
    studioCanvas.setAttribute('aria-label', language(studioCodeName));
    $('#qr-scan').disabled = !valid;
    $('#qr-smudge').disabled = !valid;
    $('#qr-corner').disabled = !valid;
    studioInput.setAttribute('aria-invalid', String(!valid));
    status('#qr-input-status', valid ? blank : studio.text.trim() ? qrText.tooLong : qrText.empty, valid ? '' : 'warn');
    if (!valid) $('#qr-options').open = $('#qr-editor').open = true;
    studio.outcome = null;
    studio.guess = null;
    studio.repeated = false;
    levelButtons.forEach(button => {
      pressed(button, button.dataset.level === studio.level);
      button.setAttribute('aria-label', language(levels[button.dataset.level].note));
    });
    write('#qr-level-note', level.note);
    repaintStudio();
  }
  function repaintStudio() {
    paintCode(studioCanvas, studio.symbol, studio.damaged);
    updateCounts();
    updateScanResult();
  }
  function editDamage(change, reportRepeat = false) {
    const before = studio.damaged.size;
    change();
    studio.repeated = reportRepeat && before === studio.damaged.size;
    if (studio.repeated) {
      status('#qr-guess-note', qrText.alreadyCovered);
      return;
    }
    if (before === studio.damaged.size) return;
    studio.outcome = null;
    studio.guess = null;
    repaintStudio();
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
  $('#qr-clear').onclick = () => {
    editDamage(() => studio.damaged.clear());
    $(studio.symbol ? '#qr-smudge' : '#qr-message').focus();
  };
  $('#qr-corner').onclick = () => editDamage(() => stamp(studio.damaged, 0, 0, 8, 8), true);
  $('#qr-reset').onclick = () => {
    Object.assign(studio, { level:'H', custom:false, tested:false, keyX:14, keyY:14 });
    studio.damaged.clear();
    startText();
    rebuildStudio();
    brushCursor();
    $('#qr-options').open = $('#qr-editor').open = false;
    visible('#qr-options', false);
    $('#qr-smudge').focus();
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
    };
  });
  function scanStudio(guess) {
    if (!studio.symbol) return;
    studio.tested = true;
    studio.repeated = false;
    studio.guess = guess;
    studio.outcome = readCode(studioCanvas) ?? false;
    scanSweep($('.ec-qr-frame'));
    updateScanResult();
    visible('#qr-options', true);
  }
  $('#qr-scan').onclick = () => scanStudio($('#qr-guess-no').hidden ? null : true);
  $('#qr-guess-no').onclick = () => {
    scanStudio(false);
    $('#qr-scan').focus({ preventScroll:true });
  };

  const world = {
    voyager:{
      question:line('A radio signal travels four hours. Can it still carry a sharp photo?', '无线电信号飞了四小时。它还能带来清晰的照片吗？'),
      answer:true,
      trouble:line('At Neptune, Voyager 2’s pictures took about four hours to reach Earth.', '旅行者 2 号在海王星拍下的照片，大约四小时才传到地球。'),
      fix:line('Two codes protected the faint signal. One was Reed–Solomon, also used in QR codes.', '两种纠错码一起保护微弱的信号。二维码也用了其中一种：里德—所罗门码。'),
      url:'https://www.nasa.gov/solar-system/30-years-ago-voyager-2s-historic-neptune-flyby/'
    },
    cd:{
      question:line('Can a scratched music CD still play clearly?', '音乐光盘刮花了，还能听得清吗？'),
      answer:true,
      trouble:line('A scratch can hide a string of tiny marks on a music CD.', '一条划痕可能遮住音乐光盘上一连串的小刻痕。'),
      fix:line('Reed–Solomon codes can recover some of the sounds hidden by a scratch.', '里德—所罗门码能找回一部分因划痕而漏读的声音数据。'),
      url:'https://mediatheoryjournal.org/2021/06/23/eamonn-bell-interleaving-and-the-audio-cd/'
    },
    phone:{
      question:line('Can check bits make a phone’s radio waves travel faster?', '校验位能让手机的无线电波跑得更快吗？'),
      answer:false,
      trouble:line('Radio waves travel at the same speed with or without check bits.', '加不加校验位，无线电波的速度都一样。'),
      fix:line('Check bits help a 5G phone recover data amid interference. LDPC is one code it uses.', '有干扰时，校验位帮助 5G 手机恢复数据。低密度奇偶校验码就是一种例子。'),
      url:'https://www.etsi.org/deliver/etsi_ts/138200_138299/138212/17.02.00_60/ts_138212v170200p.pdf'
    }
  };
  const worldFeedback = {
    yes:line('★ Yes, it can.', '★ 可以。'),
    no:line('★ No, it can’t.', '★ 不可以。'),
    surpriseYes:line('It can! Here’s how.', '居然可以！来看看为什么。'),
    surpriseNo:line('It can’t. Here’s what check bits do.', '不行。来看看校验位能做什么。')
  };
  let pickedWorld = 'voyager';
  let worldGuess = null;
  const worldGroup = line('Choose a scene', '选择场景');
  function updateWorld() {
    const story = world[pickedWorld];
    const tested = worldGuess !== null;
    const match = worldGuess === story.answer;
    const reply = story.answer ? (match ? 'yes' : 'surpriseYes') : (match ? 'no' : 'surpriseNo');
    write('#world-question', story.question);
    status('#world-answer', tested ? worldFeedback[reply] : blank, 'good');
    write('#world-trouble', story.trouble);
    write('#world-fix', story.fix);
    visible('#world-story', tested);
    visible('#world-choices', !tested);
    visible('#world-tools', tested);
    $('#world-source').href = story.url;
    $('#world-buttons').setAttribute('aria-label', language(worldGroup));
    $$('#world-buttons button').forEach(button => pressed(button, button.dataset.world === pickedWorld));
    $$('[data-world-photo]').forEach(figure => { figure.hidden = figure.dataset.worldPhoto !== pickedWorld; });
  }
  $$('#world-buttons button').forEach(button => {
    button.onclick = () => {
      if (pickedWorld === button.dataset.world) return;
      pickedWorld = button.dataset.world;
      worldGuess = null;
      updateWorld();
    };
  });
  function answerWorld(guess) {
    worldGuess = guess;
    updateWorld();
    $('#world-reset').focus();
  }
  $('#world-yes').onclick = () => answerWorld(true);
  $('#world-no').onclick = () => answerWorld(false);
  $('#world-reset').onclick = () => {
    worldGuess = null;
    updateWorld();
    $('#world-yes').focus();
  };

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
      q:line('One card flipped. Row 2 and column 4 are odd. Where is it?', '只翻了一张牌。第 2 行和第 4 列变成了奇数。是哪张？'),
      options:[line('Row 4, column 2', '第 4 行第 2 列'), line('Row 2, column 4', '第 2 行第 4 列'), line('Any card in row 2', '第 2 行的任意一张')],
      answer:1, explain:line('The flipped card sits where the two odd lines cross.', '翻过的卡就在这两条奇数线的交点。')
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

  const baseReading = $$('main [data-zh], header [data-zh], main [data-zh-html], header [data-zh-html]').map(node => {
    if (!node.dataset.zhHtml) return pair(node.dataset.en ?? node.textContent, node.dataset.zh);
    const translate = document.createElement('div');
    translate.innerHTML = node.dataset.zhHtml.replaceAll('<br>', ' ');
    const english = document.createElement('div');
    english.innerHTML = node.dataset.enHtml ?? node.innerHTML;
    english.querySelectorAll('em').forEach(el => el.before(' '));
    return pair(english.textContent, translate.textContent);
  });
  const readRows = texts => texts.flatMap(text => ['en', 'zh'].map(lang => {
    const copy = text[lang].replace(/[\p{Extended_Pictographic}️‍☆★✓✔✗✘●○◆◇■□▶◀►◄]/gu, ' ');
    return [Lab.speechNorm(copy), lang];
  }));
  const allSpeech = [...baseReading, ...reading, Lab.UI.right, Lab.UI.nextQ, Lab.UI.again];
  const fill = (text, fields) => Object.fromEntries(Object.entries(text).map(([lang, value]) =>
    [lang, value.replace(/\{(\w+)\}/g, (_, key) => fields[key])]));
  for (let i = 0; i <= quiz.length; i++) {
    if (i) allSpeech.push(fill(Lab.UI.q, { n:i, t:quiz.length }));
    allSpeech.push(fill(Lab.UI.done, { s:i, t:quiz.length }));
  }
  const questionPool = quiz.flatMap(q => {
    const answer = q.options[q.answer];
    const wrong = pair(Lab.UI.wrong.en + answer.en, Lab.UI.wrong.zh + answer.zh);
    return [q.q, ...q.options, q.explain, wrong];
  });
  Object.keys(levels).forEach(level => allSpeech.push(pair(level, level)));
  for (let chance = 0; chance <= 45; chance++) {
    allSpeech.push(pair(`Chance each bit flips ${chance}%`, `每位翻转的概率 ${chance}%`));
  }
  Lab.readAll(() => {
    const count = `${$('#qr-covered').textContent} / ${symbolSize ** 2} (${$('#qr-percent').textContent})`;
    const bytes = $('#qr-bytes').textContent;
    return readRows([...allSpeech, ...questionPool,
      pair(`Squares covered ${count}`, `遮住的方格 ${count}`),
      pair(`Bytes used ${bytes}`, `已用字节数 ${bytes}`)]);
  });
  if (Lab.collectAll) {
    Lab.registerPool(() => readRows([...questionPool, ...laneOutcomes, channelCopy.clean, channelCopy.split]));
  }
  const startText = () => {
    if (!studio.custom) studioInput.value = language(secrets);
    studio.text = studioInput.value;
  };
  resetGrid();
  brushCursor();
  Lab.onLang(() => {
    updateGrid();
    updateSignal();
    updateHamming();
    updateHero();
    const oldText = studio.text;
    const oldOutcome = studio.outcome;
    const oldGuess = studio.guess;
    startText();
    rebuildStudio();
    if (oldText === studio.text && oldOutcome !== null) {
      studio.outcome = oldOutcome;
      studio.guess = oldGuess;
      updateScanResult();
    } else if (studio.tested && oldOutcome !== null && studio.symbol) {
      studio.outcome = readCode(studioCanvas) ?? false;
      updateScanResult();
    }
    updateWorld();
    updateFilmLabels();
  });
})();
