(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const words = [];
  const phrase = (en, zh) => {
    const text = pair(en, zh);
    words.push(text);
    return text;
  };
  const put = (selector, text) => { $(selector).textContent = L(text); };
  const range = n => Array.from({ length: n }, (_, i) => i);
  const pressed = (button, value) => button.setAttribute('aria-pressed', String(value));
  const focusFirst = (selector, preventScroll = true) => $(selector)?.focus({ preventScroll });
  const empty = pair('', '');

  /* Race to 21 */
  const race = { total: 21, computerFirst: false, marks: [], recent: [], demo: true, paused: false, frame: 3 };
  const raceButtons = $$('#race-moves [data-take]');
  const raceBoard = $('#race-board');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const raceNext = phrase('Your turn.', '轮到你了。');
  const raceWin = phrase('★ You took the last counter. You win!', '★ 你拿到了最后一枚，赢啦！');
  const raceLoss = phrase('The computer took the last counter. Try another opening.', '电脑拿到了最后一枚。试试换个开局。');
  const race21 = phrase('Race to 21', '抢21');
  const race30 = phrase('Race to 30', '抢30');
  const raceDemo = phrase('Demo', '演示');
  const pauseDemo = phrase('Pause demo', '暂停演示');
  const resumeDemo = phrase('Resume demo', '继续演示');
  const stepDemo = phrase('Step demo', '演示下一步');
  const watchDemo = phrase('Watch demo', '观看演示');
  const counters = n => pair(`${n} left`, `剩${n}枚`);
  const took = (who, n) => who === 'you'
    ? pair(`You took ${n}.`, `你拿了${n}枚。`)
    : pair(`The computer took ${n}.`, `电脑拿了${n}枚。`);

  // Each pair after the opening takes exactly four, even as the individual moves change.
  const demoTurns = [1, 1, 3, 3, 1, 2, 2, 1, 3, 3, 1];
  const demoFrames = [[]];
  demoTurns.forEach((n, i) => {
    demoFrames.push([...demoFrames.at(-1), ...Array(n).fill(i % 2 ? 'computer' : 'you')]);
  });

  function drawRace(total, marks) {
    if (Number(raceBoard.dataset.total) !== total) {
      raceBoard.dataset.total = total;
      const opening = total % 4;
      const groups = [opening, ...Array(Math.floor(total / 4)).fill(4)].filter(Boolean);
      let left = total;
      raceBoard.innerHTML = groups.map(n => {
        const cells = range(n).map(() => {
          const number = left--;
          return `<div class="race-cell${number === 1 ? ' last' : ''}"><span>${number === 1 ? '★' : number}</span></div>`;
        });
        return `<div class="race-group" style="--size:${n}">${cells.join('')}</div>`;
      }).join('');
    }
    $$('.race-cell', raceBoard).forEach((cell, i) => {
      if (cell.dataset.owner !== marks[i]) {
        if (marks[i]) cell.dataset.owner = marks[i];
        else delete cell.dataset.owner;
      }
      cell.classList.toggle('here', i === marks.length - 1);
    });
    raceBoard.classList.toggle('finished', marks.length === total);
  }

  function takeCounters(who, amount) {
    race.marks.push(...Array(amount).fill(who));
    race.recent.push({ who, amount });
  }

  function raceBot() {
    const left = race.total - race.marks.length;
    if (left) takeCounters('computer', left % 4 || (left / 4) % 3 + 1);
  }

  function renderRace() {
    const left = race.total - race.marks.length;
    drawRace(race.demo ? 21 : race.total, race.demo ? demoFrames[race.frame] : race.marks);
    put('#race-count', race.demo ? raceDemo : counters(left));
    const you = race.recent.find(move => move.who === 'you');
    const bot = race.recent.find(move => move.who === 'computer');
    put('#race-you', race.demo || !you ? empty : took(you.who, you.amount));
    put('#race-bot', race.demo || !bot ? empty : took(bot.who, bot.amount));
    put('#race-result', race.demo ? empty : left ? raceNext : race.marks.at(-1) === 'you' ? raceWin : raceLoss);
    raceButtons.forEach(button => { button.disabled = !race.demo && Number(button.dataset.take) > left; });
    $$('#race-options [data-total]').forEach(button => pressed(button, Number(button.dataset.total) === race.total));
    pressed($('#race-first'), race.computerFirst);
    put('#race-title', race.demo || race.total === 21 ? race21 : race30);
    put('#race-demo', !race.demo ? watchDemo : motion.matches ? stepDemo : race.paused ? resumeDemo : pauseDemo);
  }

  let demoTimer;
  let raceVisible = false;
  function scheduleDemo() {
    clearTimeout(demoTimer);
    if (!race.demo || race.paused || !raceVisible || motion.matches || document.hidden) return;
    demoTimer = setTimeout(() => {
      race.frame = (race.frame + 1) % demoFrames.length;
      drawRace(21, demoFrames[race.frame]);
      scheduleDemo();
    }, race.frame === demoFrames.length - 1 ? 2400 : 680);
  }

  new IntersectionObserver(([entry]) => {
    raceVisible = entry.isIntersecting;
    scheduleDemo();
  }).observe(raceBoard);
  document.addEventListener('visibilitychange', scheduleDemo);
  motion.addEventListener('change', () => {
    renderRace();
    scheduleDemo();
  });

  function startRace() {
    race.demo = false;
    race.marks = [];
    race.recent = [];
    if (race.computerFirst) raceBot();
    scheduleDemo();
  }

  function resetRace() {
    startRace();
    renderRace();
  }

  raceButtons.forEach(button => {
    button.onclick = () => {
      if (race.demo) startRace();
      race.recent = [];
      takeCounters('you', Number(button.dataset.take));
      raceBot();
      renderRace();
      if (button.disabled) focusFirst('#race-moves [data-take]:enabled, #race-reset');
    };
  });
  $('#race-reset').onclick = resetRace;
  $('#race-demo').onclick = () => {
    if (!race.demo) {
      race.total = 21;
      race.computerFirst = false;
    }
    if (motion.matches) {
      race.demo = true;
      race.frame = (race.frame + 1) % demoFrames.length;
    } else if (race.demo) {
      race.paused = !race.paused;
    } else {
      race.demo = true;
      race.paused = false;
      race.frame = 0;
    }
    renderRace();
    scheduleDemo();
  };
  $$('#race-options [data-total]').forEach(button => {
    button.onclick = () => {
      race.total = Number(button.dataset.total);
      resetRace();
    };
  });
  $('#race-first').onclick = () => {
    race.computerFirst = !race.computerFirst;
    resetRace();
  };

  const counterAmount = n => pair(`${n} ${n === 1 ? 'counter' : 'counters'}`, `${n}枚`);
  const firstProof = (n, take) => pair(`Take ${take} → ${n - take} left`, `拿${take}枚，剩${n - take}枚`);
  const replyProof = (n, take) => pair(`Reply with ${4 - take} → ${n - 4} left`, `再拿${4 - take}枚，剩${n - 4}枚`);
  const proofStart = $('#proof-start');
  const proofMove = $('#proof-move');
  function renderProof() {
    const n = Number(proofStart.value);
    const take = Number(proofMove.value);
    put('#proof-start-value', counterAmount(n));
    put('#proof-move-value', counterAmount(take));
    put('#proof-before', counters(n));
    put('#proof-between', firstProof(n, take));
    put('#proof-after', replyProof(n, take));
    proofStart.setAttribute('aria-valuetext', L(counterAmount(n)));
    proofMove.setAttribute('aria-valuetext', L(counterAmount(take)));
  }
  proofStart.oninput = proofMove.oninput = renderProof;

  /* Nim */
  const pileSets = [[3, 4, 5], [1, 2, 3], [2, 5, 6]];
  const pileNames = ['A', 'B', 'C'];
  const nim = { setup: 0, piles: pileSets[0].slice(), pile: 0, amount: 1, last: [], winner: '' };
  const nimButtons = $$('#nim-piles button');
  const nimSlider = $('#nim-slider');
  const nimWin = phrase('★ You cleared the last pile!', '★ 你拿空了最后一堆，赢啦！');
  const nimLoss = phrase('The computer cleared the last pile. Try another opening.', '电脑拿空了最后一堆。试试另一种开局。');
  const nimZero = phrase('XOR is zero. Any move breaks that balance.', '异或结果是0。动哪一堆都会打破平衡。');
  const nimOver = phrase('All three piles are empty.', '三堆金币都拿完了。');
  const noCoins = phrase('Empty', '空了');
  const pileLabel = i => pair(`Pile ${pileNames[i]}`, `${pileNames[i]}堆`);
  const coinCount = n => pair(`${n} ${n === 1 ? 'coin' : 'coins'}`, `${n}枚金币`);
  const nimPick = i => pair(`Coins to take from ${pileNames[i]}`, `从${pileNames[i]}堆拿走的枚数`);
  const nimClue = (i, n) => pair(
    `Take ${n} from pile ${pileNames[i]} to leave XOR zero.`,
    `从${pileNames[i]}堆拿${n}枚，就能让异或结果变成0。`
  );
  const nimTook = (who, i, n) => who === 'you'
    ? pair(`You took ${n} from pile ${pileNames[i]}.`, `你从${pileNames[i]}堆拿了${n}枚。`)
    : pair(`The computer took ${n} from pile ${pileNames[i]}.`, `电脑从${pileNames[i]}堆拿了${n}枚。`);
  const xor = piles => piles.reduce((value, n) => value ^ n, 0);

  function nimMove(piles) {
    const balance = xor(piles);
    const pile = piles.findIndex(n => (n ^ balance) < n);
    return pile === -1 ? null : [pile, piles[pile] - (piles[pile] ^ balance)];
  }

  const bitsCaption = phrase('Place values and XOR', '位值与异或');
  const bitsPile = phrase('Pile', '金币堆');
  const bitsTotal = phrase('XOR now', '当前异或');
  const nimTake = n => pair(`Take ${n}`, `拿${n}枚`);
  const nimAfter = phrase('After your move', '你拿完后');
  const nimPreview = n => pair(`Your move would leave XOR ${n}.`, `这样拿，异或结果会变成${n}。`);

  function bitCells(n) {
    return [4, 2, 1].map(bit => {
      const on = Boolean(n & bit);
      return `<td data-one="${on}">${Number(on)}</td>`;
    }).join('');
  }

  function previewCoins() {
    if (nim.winner) {
      put('#nim-preview-summary', empty);
      return;
    }
    const { pile, piles, amount } = nim;
    const n = piles[pile];
    const next = xor(piles) ^ n ^ (n - amount);
    $$('.coin-stack i', nimButtons[pile]).forEach((coin, i) => coin.classList.toggle('preview', i < amount));
    $('#nim-preview').innerHTML = `<th scope="row">${L(nimAfter)}</th>${bitCells(next)}`;
    put('#nim-preview-summary', nimPreview(next));
    put('#nim-amount', coinCount(amount));
    put('#nim-take', nimTake(amount));
    nimSlider.setAttribute('aria-valuetext', L(coinCount(amount)));
  }

  function renderNim() {
    nimButtons.forEach((button, i) => {
      const n = nim.piles[i];
      const discs = '<i></i>'.repeat(n);
      button.innerHTML = `<span class="coin-stack" aria-hidden="true">${discs}</span><b class="pline">${L(pileLabel(i))}</b><small class="pline">${L(n ? coinCount(n) : noCoins)}</small>`;
      pressed(button, !nim.winner && nim.pile === i);
      button.disabled = n === 0 || !!nim.winner;
    });
    $('#nim-pick').hidden = !!nim.winner;
    if (!nim.winner) {
      put('#nim-prompt', nimPick(nim.pile));
      nimSlider.max = nim.piles[nim.pile];
      nimSlider.value = nim.amount;
      nimSlider.disabled = nim.piles[nim.pile] === 1;
    }
    const [you, bot] = nim.last;
    put('#nim-you', you ? nimTook(...you) : empty);
    put('#nim-bot', bot ? nimTook(...bot) : empty);
    put('#nim-result', nim.winner === 'you' ? nimWin : nim.winner ? nimLoss : empty);
    const rows = nim.piles.map((n, i) => `<tr><th scope="row">${L(pileLabel(i))}</th>${bitCells(n)}</tr>`);
    $('#nim-bits').innerHTML = `<caption>${L(bitsCaption)}</caption>
      <thead><tr><th scope="col">${L(bitsPile)}</th><th scope="col">4</th><th scope="col">2</th><th scope="col">1</th></tr></thead>
      <tbody>${rows.join('')}</tbody>
      <tfoot><tr><th scope="row">${L(bitsTotal)}</th>${bitCells(xor(nim.piles))}</tr>
      <tr id="nim-preview"${nim.winner ? ' hidden' : ''}></tr></tfoot>`;
    const optimal = nimMove(nim.piles);
    put('#nim-hint', nim.winner ? nimOver : optimal ? nimClue(...optimal) : nimZero);
    $$('#nim-sets [data-set]').forEach(button => pressed(button, Number(button.dataset.set) === nim.setup));
    previewCoins();
  }

  nimButtons.forEach((button, i) => {
    button.onclick = () => {
      nim.pile = i;
      nim.amount = 1;
      renderNim();
    };
  });
  nimSlider.oninput = () => {
    nim.amount = Number(nimSlider.value);
    previewCoins();
  };
  $('#nim-take').onclick = () => {
    const { pile: chosen, amount } = nim;
    nim.piles[chosen] -= amount;
    nim.last = [['you', chosen, amount]];
    if (nim.piles.every(n => n === 0)) {
      nim.winner = 'you';
    } else {
      const [pile, n] = nimMove(nim.piles) || [nim.piles.findIndex(size => size > 0), 1];
      nim.piles[pile] -= n;
      nim.last.push(['computer', pile, n]);
      if (nim.piles.every(size => size === 0)) nim.winner = 'computer';
    }
    nim.pile = nim.piles[chosen] ? chosen : nim.piles.findIndex(size => size > 0);
    nim.amount = 1;
    renderNim();
    if (nim.winner) focusFirst('#nim-reset');
  };

  function resetNim() {
    nim.piles = pileSets[nim.setup].slice();
    nim.pile = 0;
    nim.amount = 1;
    nim.last = [];
    nim.winner = '';
    renderNim();
  }

  $('#nim-reset').onclick = resetNim;
  $$('#nim-sets [data-set]').forEach(button => {
    button.onclick = () => {
      nim.setup = Number(button.dataset.set);
      resetNim();
    };
  });

  /* Tic-tac-toe. Keep scores in X's frame of reference: +1 for X, −1 for O. */
  const lines = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const puzzle = 'X...O...X';
  const blank = '.........';
  const tree = { base: puzzle, path: [], zoom: false };
  const scores = new Map();
  const mover = board => [...board].filter(cell => cell !== '.').length % 2 === 0 ? 'X' : 'O';
  const threeInARow = board => lines.find(line => board[line[0]] !== '.' && line.every(i => board[i] === board[line[0]]));
  const moves = board => [...board].flatMap((cell, i) => cell === '.' ? [i] : []);
  const place = (board, i) => board.slice(0, i) + mover(board) + board.slice(i + 1);

  function solve(board) {
    if (scores.has(board)) return scores.get(board);
    const winner = threeInARow(board);
    const legal = moves(board);
    let value = 0;
    if (winner) value = board[winner[0]] === 'X' ? 1 : -1;
    else if (legal.length) {
      const results = legal.map(i => solve(place(board, i)));
      value = mover(board) === 'X' ? Math.max(...results) : Math.min(...results);
    }
    scores.set(board, value);
    return value;
  }

  const outcome = {
    '1': phrase('X wins', 'X赢'),
    '0': phrase('Draw', '平局'),
    '-1': phrase('O wins', 'O赢')
  };
  const treeChoose = mark => pair(`${mark} to move. Pick a branch below.`, `轮到${mark}。点开下面任意一条分支。`);
  const treeEnd = phrase('This is the end of the branch.', '这条分支走到头了。');
  const treeLeaf = phrase('Go back a move to try another branch.', '退一步，就能试试别的分支。');
  const treeDraw = phrase('From an empty board, each player can force at least a draw.', '从空棋盘开始，双方都至少能守住平局。');
  const treeFork = phrase('O can draw by playing on an edge. Play a corner to see X’s fork.', 'O走边格能守住平局。试试走角格，看看X的双重威胁。');
  const bestOutcome = n => pair(`With best play: ${outcome[n].en}`, `双方都走得最好时：${outcome[n].zh}`);
  const treeBlank = phrase('Try an empty board', '从空棋盘开始');
  const treePuzzle = phrase('Back to the fork position', '回到双重威胁的局面');
  const squareNames = [
    phrase('Top left', '左上'), phrase('Top middle', '上中'), phrase('Top right', '右上'),
    phrase('Middle left', '左中'), phrase('Center', '正中'), phrase('Middle right', '右中'),
    phrase('Bottom left', '左下'), phrase('Bottom middle', '下中'), phrase('Bottom right', '右下')
  ];
  const rowNames = [phrase('Top row', '第一行'), phrase('Middle row', '第二行'), phrase('Bottom row', '第三行')];
  const blankSquare = phrase('empty', '空格');
  const rowLabel = (row, cells) => `${L(rowNames[row])}: ${cells.map(mark => mark === '.' ? L(blankSquare) : mark).join(', ')}`;
  const boardLabel = board => rowNames.map((_, row) => rowLabel(row, [...board.slice(row * 3, row * 3 + 3)])).join('. ');

  function boardArt(board, latest) {
    const win = threeInARow(board);
    const cells = [...board].map((mark, i) => {
      const classes = [mark.toLowerCase(), i === latest ? 'fresh' : '', win?.includes(i) ? 'line' : ''];
      return `<i class="${classes.join(' ')}">${mark === '.' ? '' : mark}</i>`;
    });
    return `<span class="tic-board" aria-hidden="true">${cells.join('')}</span>`;
  }

  function renderTree() {
    const board = tree.path.reduce(place, tree.base);
    const legal = threeInARow(board) ? [] : moves(board);
    const turn = mover(board);
    const current = $('#tree-current');
    current.innerHTML = boardArt(board, tree.path.at(-1));
    current.setAttribute('role', 'img');
    current.setAttribute('aria-label', boardLabel(board));
    $('#tree-card').classList.toggle('tree-large', tree.zoom);
    pressed($('#tree-zoom'), tree.zoom);
    $('#tree-back').disabled = !tree.path.length;
    put('#tree-new', tree.base === blank ? treePuzzle : treeBlank);
    put('#tree-prompt', legal.length ? treeChoose(turn) : treeEnd);
    put('#tree-report', legal.length ? bestOutcome(solve(board)) : outcome[solve(board)]);
    put('#tree-why', tree.path.length ? (legal.length ? empty : treeLeaf) : tree.base === blank ? treeDraw : treeFork);
    $('#tree-caption').hidden = !legal.length;
    $('#tree-grid').innerHTML = legal.map(i => {
      const next = place(board, i);
      const score = solve(next);
      return `<button class="tree-branch" type="button" data-square="${i}" data-score="${score}">
        ${boardArt(next, i)}<span class="pline">${L(squareNames[i])}</span><small class="pline">${L(outcome[score])}</small></button>`;
    }).join('');
  }

  $('#tree-grid').onclick = e => {
    const button = e.target.closest('[data-square]');
    if (!button) return;
    tree.path.push(Number(button.dataset.square));
    renderTree();
    focusFirst($('#tree-grid button') ? '#tree-grid button' : '#tree-back', false);
  };
  $('#tree-back').onclick = () => {
    const i = tree.path.pop();
    renderTree();
    focusFirst(`#tree-grid [data-square="${i}"]`, false);
  };
  $('#tree-zoom').onclick = () => {
    tree.zoom = !tree.zoom;
    renderTree();
  };
  $('#tree-new').onclick = () => {
    tree.base = tree.base === blank ? puzzle : blank;
    tree.path = [];
    renderTree();
  };

  /* Cake. Each topping spans seven equal-width units. Each unit is worth 7 or 3. */
  const cake = { cut: 7, served: false, favorite: 0 };
  const cakeSlider = $('#cake-cut');
  const cakeArt = $('#cake-art');
  const cakeEven = phrase('★ Both pieces are worth half to you. Either choice leaves you a fair share.', '★ 两块在你眼里各值一半。小安选哪块，你都能分到公平的一份。');
  const cakeRisk = phrase('One piece is worth less than half to you. Try matching the two point values.', '在你眼里，有一块不到一半。试试让两块的分值一样。');
  const cakeLucky = phrase('You got the bigger value this time. Equal points would protect you against either choice.', '这次你拿到了更值的一块。要想不管对方怎么选都安心，可以把两块切成一样值。');
  const points = n => pair(`${n} points`, `${n}分`);
  const cutWidth = (left, right) => pair(`${left}% left · ${right}% right`, `左${left}% · 右${right}%`);
  const cakePicked = (left, score) => left
    ? pair(`Alex chose the left. You got the right, worth ${score} points to you.`, `小安选了左块。你拿到右块，值${score}分。`)
    : pair(`Alex chose the right. You got the left, worth ${score} points to you.`, `小安选了右块。你拿到左块，值${score}分。`);
  const cakeScore = (cut, cherryPoints, chocolatePoints) => Math.min(cut, 7) * cherryPoints + Math.max(0, cut - 7) * chocolatePoints;

  function renderCake() {
    const left = cakeScore(cake.cut, 7, 3);
    const right = 70 - left;
    const percent = Math.round(cake.cut / 14 * 100);
    cakeSlider.value = cake.cut;
    put('#cake-size', cutWidth(percent, 100 - percent));
    cakeSlider.setAttribute('aria-valuetext', L(cutWidth(percent, 100 - percent)));
    cakeArt.style.setProperty('--cut', cake.cut / 14 * 100 + '%');
    const alexLeftScore = cakeScore(cake.cut, 3, 7);
    put('#cake-left', points(left));
    put('#cake-right', points(right));
    put('#alex-left', points(alexLeftScore));
    put('#alex-right', points(70 - alexLeftScore));
    cakeArt.classList.toggle('served', cake.served);
    cakeSlider.disabled = cake.served;
    $('#cake-serve').disabled = cake.served;
    const alexLeft = alexLeftScore > 35;
    cakeArt.dataset.choice = cake.served ? (alexLeft ? 'left' : 'right') : '';
    const score = alexLeft ? right : left;
    put('#cake-result', cake.served ? cakePicked(alexLeft, score) : empty);
    put('#cake-why', cake.served ? (score === 35 ? cakeEven : score < 35 ? cakeRisk : cakeLucky) : empty);
  }

  function moveKnife(value) {
    const cut = Math.min(13, Math.max(1, value));
    if (!cake.served && cake.cut !== cut) {
      cake.cut = cut;
      renderCake();
    }
  }

  function pointKnife(e) {
    const box = cakeArt.getBoundingClientRect();
    moveKnife(Math.round((e.clientX - box.left) / box.width * 14));
  }

  cakeSlider.oninput = () => moveKnife(Number(cakeSlider.value));
  cakeArt.addEventListener('pointerdown', e => {
    if (cake.served || e.button !== 0) return;
    cakeArt.setPointerCapture(e.pointerId);
    pointKnife(e);
  });
  cakeArt.addEventListener('pointermove', e => {
    if (cakeArt.hasPointerCapture(e.pointerId)) pointKnife(e);
  });
  $('#cake-serve').onclick = () => {
    cake.served = true;
    renderCake();
    focusFirst('#cake-reset');
  };
  $('#cake-reset').onclick = () => {
    cake.cut = 7;
    cake.served = false;
    renderCake();
  };

  const cakeSteps = [
    {
      pieces: [phrase('Piece A', 'A块'), phrase('Piece B', 'B块'), phrase('Piece C', 'C块')],
      text: phrase('Mei cuts three pieces. To her, each is worth 18 points.', '小梅切出三块。在她看来，每块都值18分。')
    },
    {
      pieces: [phrase('Trimmed A', '修过的A块'), phrase('Piece B', 'B块'), phrase('Piece C', 'C块')],
      text: phrase('Alex values A at 27, B at 18 and C at 9. She trims A to match B. Set the trimmings aside.', '小安给A、B、C分别打27、18、9分。她从A切下边角，让A和B一样值。边角先放一旁。')
    }
  ];
  const samChoices = [
    {
      pieces: [phrase('A · Sam', 'A块 · 小山'), phrase('B · Alex', 'B块 · 小安'), phrase('C · Mei', 'C块 · 小梅')],
      text: phrase('Sam values trimmed A at 18, B at 9 and C at 15. He takes A.', '小山给修过的A打18分，给B打9分，给C打15分。他选A。'),
      result: phrase('Alex takes B, which she values just as much as A. Mei takes C.', '小安选B，她觉得B和修过的A一样值。小梅拿C。'),
      scraps: {
        pieces: [phrase('First · Sam', '先选 · 小山'), phrase('Second · Mei', '再选 · 小梅'), phrase('Last · Alex', '最后 · 小安')],
        text: phrase('Alex divides the trimmings into three shares she values equally. Sam picks first, Mei second and Alex last.', '小安把边角分成她觉得一样值的三份。小山先选，小梅再选，小安拿最后一份。')
      }
    }, {
      pieces: [phrase('A · Alex', 'A块 · 小安'), phrase('B · Sam', 'B块 · 小山'), phrase('C · Mei', 'C块 · 小梅')],
      text: phrase('Sam values trimmed A at 6, B at 24 and C at 15. He takes B.', '小山给修过的A打6分，给B打24分，给C打15分。他选B。'),
      result: phrase('The rules give trimmed A to Alex if Sam leaves it. Mei takes C.', '如果小山没选修过的A，按规则小安就要拿A。小梅拿C。'),
      scraps: {
        pieces: [phrase('First · Alex', '先选 · 小安'), phrase('Second · Mei', '再选 · 小梅'), phrase('Last · Sam', '最后 · 小山')],
        text: phrase('Sam divides the trimmings into three shares he values equally. Alex picks first, Mei second and Sam last.', '小山把边角分成他觉得一样值的三份。小安先选，小梅再选，小山拿最后一份。')
      }
    }
  ];
  const threeFair = phrase('The person who took trimmed A picks scraps first. The person who cuts the scraps gets an equal share by their own score.', '拿到修过的A的人先选边角。切边角的人无论拿到哪份，在自己眼里都一样值。');
  const stepNumber = n => pair(`Step ${n} of 4`, `第${n}步，共4步`);
  const cakeThreeSlider = $('#cake-three-slider');

  function renderThree() {
    const index = Number(cakeThreeSlider.value);
    const example = samChoices[cake.favorite];
    const step = cakeSteps[index - 1] || (index === 3 ? example : example.scraps);
    $('#cake-three-pieces').innerHTML = step.pieces.map((label, i) => (
      `<span class="pline${index >= 2 && index <= 3 && i === 0 ? ' trimmed' : ''}">${L(label)}</span>`
    )).join('');
    put('#cake-three-index', stepNumber(index));
    cakeThreeSlider.setAttribute('aria-valuetext', L(stepNumber(index)));
    put('#cake-three-step', step.text);
    put('#cake-three-result', index === 3 ? example.result : index === 4 ? threeFair : empty);
    $$('#cake-three-preferences button').forEach(button => pressed(button, Number(button.dataset.favorite) === cake.favorite));
  }

  cakeThreeSlider.oninput = renderThree;
  $$('#cake-three-preferences button').forEach(button => {
    button.onclick = () => {
      cake.favorite = Number(button.dataset.favorite);
      cakeThreeSlider.value = '3';
      renderThree();
    };
  });

  /* Chance demo and review */
  const faces = { heads: '✹', tails: '✦' };
  let flips = [];
  const flipPrompt = phrase('Flip a coin to start a batch.', '点一下，开始抛硬币。');
  const flipMessage = heads => {
    const tails = flips.length - heads;
    if (flips.length === 1) return flipSingle(heads);
    return flipBatch(heads, tails);
  };
  const flipSingle = heads => heads ? pair('Heads this time.', '这次是正面。') : pair('Tails this time.', '这次是反面。');
  const flipBatch = (heads, tails) => pair(
    `Ten flips: ${heads} heads, ${tails} tails.`,
    `抛10次：正面${heads}次，反面${tails}次。`
  );

  function renderFlip() {
    $('#flip-coin').textContent = faces[flips.at(-1)] || faces.heads;
    $('#flip-tally').innerHTML = flips.map(face => `<span class="${face}">${faces[face]}</span>`).join('');
    put('#flip-result', flips.length ? flipMessage(flips.filter(face => face === 'heads').length) : flipPrompt);
  }

  let coinMotion;
  function flipCoins(n) {
    flips = range(n).map(() => Math.random() < .5 ? 'heads' : 'tails');
    renderFlip();
    if (!motion.matches) {
      coinMotion?.cancel();
      coinMotion = $('#flip-coin').animate([
        { transform: 'scaleX(1) translateY(0)' },
        { transform: 'scaleX(.12) translateY(-8px)' },
        { transform: 'scaleX(1) translateY(0)' }
      ], { duration: 360, easing: 'ease-out' });
    }
  }

  function flipOnRequest(n) {
    $('#flip-result').setAttribute('aria-live', 'polite');
    flipCoins(n);
  }
  $('#flip-one').onclick = () => flipOnRequest(1);
  $('#flip-many').onclick = () => flipOnRequest(10);
  const chanceObserver = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    chanceObserver.disconnect();
    if (!flips.length && !motion.matches) flipCoins(10);
  });
  chanceObserver.observe($('#flip-coin'));
  motion.addEventListener('change', () => { if (motion.matches) coinMotion?.cancel(); });


  const quiz = [
    {
      q: pair('In Race to 21, you move with four left. What can your opponent do next?', '抢21时，还剩4枚。你拿完后，对手能怎么走？'),
      options: [pair('Take all the remaining counters.', '拿完剩下的筹码。'), pair('Skip a turn to save the last one.', '跳过一轮，把最后一枚留到下次。'), pair('Take four on the next turn.', '下一轮拿4枚。')],
      answer: 0,
      explain: pair('Any legal move leaves 1, 2, or 3 counters. Your opponent can take them all.', '不管怎么拿，都还剩1到3枚。对手可以一次拿完。')
    }, {
      q: pair('You go first with 30 counters. How many should you take to force a win?', '抢30时，你先拿。第一步拿几枚才能保证赢？'),
      options: [pair('1 counter', '1枚'), pair('2 counters', '2枚'), pair('3 counters', '3枚')],
      answer: 1,
      explain: pair('Taking 2 leaves 28, a multiple of 4. Make each pair of turns total 4.', '拿2枚后剩28枚，是4的倍数。此后对手拿几枚，你就补到4枚。')
    }, {
      q: pair('What do you look at first when you reason backward through a game?', '用倒推法分析游戏时，应该先看什么？'),
      options: [pair('The opening move', '开局第一步'), pair('The longest possible game', '耗时最长的一局'), pair('The ending positions', '游戏结束时的局面')],
      answer: 2,
      explain: pair('Start with known endings. Then work out which earlier moves can lead to them.', '先看结果已经确定的终局，再倒推哪些走法能到达这些终局。')
    }, {
      q: pair('Which move is legal in Nim?', '尼姆游戏中，哪一步合规？'),
      options: [pair('Take all the coins from one pile.', '拿光一堆金币。'), pair('Take one coin from each pile.', '每堆各拿一枚。'), pair('Skip your turn.', '这轮一枚也不拿。')],
      answer: 0,
      explain: pair('Take at least one coin. Every coin you take that turn must come from one pile.', '一轮至少拿一枚，而且只能从同一堆拿。')
    }, {
      q: pair('A binary column has 1, 0, and 1 in it. What is its XOR?', '二进制的一列是1、0、1。这一列的异或结果是多少？'),
      options: [pair('1', '1'), pair('0', '0'), pair('2', '2')],
      answer: 1,
      explain: pair('Two ones make an even count. That gives a zero bit.', '这一列有两个1，是偶数个，所以结果为0。')
    }, {
      q: pair('Nim has piles of 1, 2, and 3 coins. What does XOR zero tell you?', '尼姆游戏还剩1、2、3枚三堆。异或结果为0，说明什么？'),
      options: [pair('You can empty all three piles this turn.', '你这一步能清空三堆。'), pair('Moving first guarantees a win.', '你先拿就一定赢。'), pair('A perfect opponent can force you to lose.', '如果对手每步都走得最好，你就会输。')],
      answer: 2,
      explain: pair('Any move makes the XOR nonzero. Your opponent can return it to zero.', '你怎么拿，异或结果都会变成非零。对手总能把它变回0。')
    }, {
      q: pair('Both players make their best moves on an empty tic-tac-toe board. What happens?', '井字棋从空棋盘开始，双方每一步都走得最好。结果如何？'),
      options: [pair('A draw', '平局'), pair('X wins', 'X赢'), pair('O wins', 'O赢')],
      answer: 0,
      explain: pair('Work backward through the game tree to find a way for each player to avoid losing.', '沿着博弈树倒推，能找到让双方各自避免输棋的策略。')
    }, {
      q: pair('You cut the cake and your friend chooses. How can you guarantee yourself half the value?', '你切蛋糕，朋友先选。你怎样保证自己拿到至少一半的价值？'),
      options: [pair('Make both pieces the same width.', '把两块切得一样宽。'), pair('Make both pieces worth the same to you.', '把两块切得在你眼里一样值。'), pair('Put all your favorite topping on one piece.', '把你最喜欢的配料都留在一块上。')],
      answer: 1,
      explain: pair('Either piece will be worth half to you, whichever one your friend takes.', '朋友选哪块都行，你留下的一块在你眼里总值一半。')
    }, {
      q: pair('The simulated coin landed heads. What can you guarantee on its next flip?', '模拟抛硬币刚得到正面。下一次抛掷，什么结果一定会出现？'),
      options: [pair('Heads again', '还是正面'), pair('Tails this time', '这次一定是反面'), pair('Neither side is guaranteed.', '哪一面都不能保证。')],
      answer: 2,
      explain: pair('Each simulated flip has two equally likely outcomes. Earlier flips leave those chances unchanged.', '每次模拟抛掷，正反面机会相同。之前的结果不会改变这次的机会。')
    }
  ];

  const pileReadout = (pile, count) => {
    const label = pileLabel(pile);
    const coins = count ? coinCount(count) : noCoins;
    return pair(`${label.en} ${coins.en}`, `${label.zh}${coins.zh}`);
  };
  const quizFeedback = [
    pair('Correct!', '答对了！'), pair('Next question', '下一题'), pair('Play again', '再来一轮'),
    ...quiz.map(item => {
      const answer = item.options[item.answer];
      return pair(`Not quite. Answer: ${answer.en}`, `不对，正确答案：${answer.zh}`);
    }),
    ...range(quiz.length + 1).map(n => pair(
      `Finished! You got ${n} of ${quiz.length} right.`, `完成！你答对了 ${n} / ${quiz.length} 题。`
    )),
    ...range(quiz.length).map(i => pair(
      `Question ${i + 1} of ${quiz.length}`, `第 ${i + 1} 题 / 共 ${quiz.length} 题`
    ))
  ];
  const spokenRows = items => items.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  function registerReading() {
    const staticCopy = $$('.ws [data-zh], .ws-hero [data-zh], .ws-skip').map(el => pair(el.dataset.en ?? el.textContent, el.dataset.zh));
    // Credits read as one line, including the link text.
    const credits = $$('.ws-credit').map(credit => {
      const parts = Array.from(credit.children).map(el => pair(el.dataset.en ?? el.textContent, el.dataset.zh));
      return pair(parts.map(item => item.en).join(' · '), parts.map(item => item.zh).join(' · '));
    });
    const proofSizes = range(7).map(i => (i + 1) * 4);
    const amounts = range(6).map(i => i + 1);
    const numbers = range(31).map(n => pair(String(n), String(n)));
    const changing = [
      ...numbers, ...range(31).map(counters),
      ...[1, 2, 3, ...proofSizes].map(counterAmount),
      ...proofSizes.flatMap(n => [1, 2, 3].flatMap(take => [firstProof(n, take), replyProof(n, take)])),
      ...['you', 'computer'].flatMap(who => [1, 2, 3].map(i => took(who, i))),
      ...amounts.flatMap(n => [coinCount(n), nimTake(n)]), ...range(8).map(nimPreview),
      ...range(3).flatMap(i => [
        pileLabel(i), nimPick(i), ...[0, ...amounts].map(n => pileReadout(i, n)),
        ...amounts.flatMap(n => [nimClue(i, n), nimTook('you', i, n), nimTook('computer', i, n)])
      ]),
      ...['X', 'O'].map(treeChoose), ...[-1, 0, 1].map(bestOutcome),
      ...range(4).map(i => stepNumber(i + 1)),
      ...range(13).flatMap(i => {
        const cut = i + 1;
        const p = Math.round(cut / 14 * 100);
        const mei = cakeScore(cut, 7, 3);
        const alex = cakeScore(cut, 3, 7);
        return [cutWidth(p, 100 - p), ...[mei, 70 - mei, alex, 70 - alex].map(points), cakePicked(alex > 35, alex > 35 ? 70 - mei : mei)];
      })
    ];
    const randomCopy = [flipSingle(0), flipSingle(1), ...range(11).map(n => flipBatch(n, 10 - n))];
    Lab.readAll(() => spokenRows([...staticCopy, ...credits, ...words, ...changing, ...randomCopy, ...quizFeedback]));
    if (Lab.collectAll) {
      Lab.registerPool(spokenRows([
        ...quiz.flatMap(({ q, options, explain }) => [q, ...options, explain]),
        ...randomCopy
      ]));
    }
  }

  Lab.onLang(() => {
    renderRace();
    renderProof();
    renderNim();
    renderTree();
    renderCake();
    renderThree();
    renderFlip();
  });
  Lab.ready(() => {
    registerReading();
    const host = $('#strategy-quiz');
    Lab.quiz(host, quiz, { count: quiz.length });
    $('.feedback', host).setAttribute('role', 'status');
    $('.feedback', host).classList.add('pline');
    $('.qnext', host).classList.add('pline');
    $('.qtext', host).tabIndex = -1;
    const allowScoreReading = () => $('.qtext > span[data-noread]', host)?.removeAttribute('data-noread');
    host.addEventListener('click', event => {
      if (event.target.matches('.opt')) $('.qnext', host).focus();
      if (event.target.matches('.qnext')) {
        allowScoreReading();
        $('.qtext', host).focus();
      }
    });
    const lessonName = pair('Winning Strategies', '必胜策略');
    const themeLabel = pair('Toggle light or dark theme', '切换浅色或深色主题');
    const voiceLabel = pair('Read-aloud voice', '朗读声音');
    const footerText = pair('Math enrichment · Multiples, remainders, patterns and binary', '数学课外拓展 · 倍数、余数、找规律和二进制');
    Lab.readAll(() => spokenRows([lessonName, themeLabel, voiceLabel, footerText]));
    Lab.onLang(() => {
      allowScoreReading();
      document.title = L(pair('Winning Strategies | Genius Classroom', '必胜策略 | 天才课堂'));
      if ($('.lab-nav .crumb .t span')) put('.lab-nav .crumb .t span', lessonName);
      for (const [selector, label] of [['.lab-theme', themeLabel], ['.lab-voice', voiceLabel]]) {
        const button = $(selector);
        button.title = L(label);
        button.setAttribute('aria-label', L(label));
      }
      put('.lab-footer > p', footerText);
    });
  });
})();
