(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const pair = (en, zh) => ({en, zh});
  const liveCopy = new Map();
  function say(id, en, zh) {
    const message = pair(en, zh);
    liveCopy.set(id, message);
    byId(id).textContent = Lab.L(message);
  }
  const format = new Intl.NumberFormat('en-US');
  const number = n => format.format(n);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const state = {first: 3, plus: 2, index: 1, moves: 3, kind: 'add', mode: 'build', compareLength: 5, depth: 4, playing: !reduced.matches};

  const copy = {
    pause: pair('Ⅱ Pause', 'Ⅱ 暂停'),
    play: pair('▶ Play', '▶ 播放'),
    addKey: pair('Added each step', '每步新增'),
    doubleKey: pair('New copy', '新复制的一半'),
    addCaption: pair('The gold block of tiles is the start. A gap separates each group you add.', '金色的一组是起始方块。之后每加一组，就留一个小空隙。'),
    doubleCaption: pair('From the second row on, the striped group copies the whole group to its left.', '从第二行起，带斜纹的一组是左侧整组的复制。'),
    omitted: pair('The dots stand for tiles left out of the drawing. The total above is exact.', '省略号表示有些方块没画出来。上方是准确的总数。'),
    scale: pair('For example, 1e30 on the scale means 1 × 10³⁰.', '例如，刻度上的 1e30 表示 1×10³⁰。'),
    photoAlt: pair('Repeated stone stairways in the Chand Baori stepwell', '钱德·鲍里阶梯井井壁上交错排列的石阶'),
    triangleAlt: pair('Historical number triangle written with Chinese rod numerals', '用中国算筹数字写成的古代杨辉三角图'),
    footer: pair('Textbook unit · PEP Grade 7, Book 1, Chapter 3 on algebraic expressions', '教材对应 · 人教版七年级上册第三章《代数式》'),
    voice: pair('Read-aloud voice', '朗读声音'),
    end: pair('You’ve reached the last row. Use the jump slider or play the staircase again.', '已到最后一行。可以用滑块换一行，或重新播放光阶。')
  };

  const doubling = () => state.kind === 'double';
  const index = () => state.index + state.moves;
  const maxMoves = 100;
  const count = (moves, kind = state.kind) => kind === 'double'
    ? BigInt(state.first) * (2n ** BigInt(moves))
    : BigInt(state.first + state.plus * moves);
  const subscript = n => String(n).replace(/[0-9]/g, digit => '₀₁₂₃₄₅₆₇₈₉'[digit]);
  const term = n => `a${subscript(n)}`;

  function shortCount(n) {
    if (n < 10000) return number(n);
    return '≈' + Number(n).toExponential(1).replace('e+', 'e');
  }

  function tiles(size, face, skip = 0) {
    return Array.from({length: size}, (_, i) =>
      `<i class="glass-tile ${face}" style="--tile-order:${i + skip}"></i>`).join('');
  }

  const group = content => `<span class="tile-group">${content}</span>`;
  const ellipsis = '<span class="tile-ellipsis">…</span>';

  function rowTiles(moves) {
    const start = group(tiles(state.first, 'seed'));
    if (!moves) return start;

    if (doubling()) {
      const half = count(moves - 1);
      if (half > 7n) {
        return group(tiles(Math.min(3, state.first), 'seed') + ellipsis + tiles(2, 'mirror'))
          + group(tiles(2, 'copy') + ellipsis + tiles(2, 'copy', 2));
      }
      return group(tiles(state.first, 'seed') + tiles(Number(half) - state.first, 'mirror'))
        + group(tiles(Number(half), 'copy'));
    }

    const added = group(tiles(state.plus, ''));
    const visible = Math.floor((14 - state.first) / state.plus);
    if (moves <= visible) return start + added.repeat(moves);
    return start + (visible > 1 ? added : '') + ellipsis + added;
  }

  function renderBoard() {
    const active = count(state.moves);
    const first = Math.max(0, state.moves - 5);
    byId('tile-rows').innerHTML = Array.from({length: 6}, (_, i) => {
      const moves = first + i;
      const current = moves === state.moves;
      const built = moves <= state.moves;
      const value = count(moves);
      return `<div class="tile-row${current ? ' current' : ''}${value > 9999n ? ' long' : ''}">
        <span class="row-number" data-read-live>${state.index + moves}</span><span class="tile-track">${built ? rowTiles(moves) : ''}</span>
        <span class="row-total" data-read-live>${built ? shortCount(value) : ''}</span>
      </div>`;
    }).join('');
    byId('light-board').dataset.pattern = state.kind;
    byId('active-step').textContent = index();
    byId('active-total').innerHTML = number(active).replaceAll(',', ',<wbr>');
    byId('active-total').classList.toggle('long-value', active >= 100000000n);
    write(byId('growth-key'), doubling() ? copy.doubleKey : copy.addKey);
    const caption = doubling() ? copy.doubleCaption : copy.addCaption;
    say('tile-caption', active > 14n ? `${caption.en} ${copy.omitted.en}` : caption.en,
      active > 14n ? `${caption.zh}${copy.omitted.zh}` : caption.zh);
    byId('preview-tiles').innerHTML = rowTiles(state.moves);
    say('preview-caption', `Step ${index()} · ${number(active)} tiles`, `编号 ${index()} · ${number(active)} 块`);
  }

  function renderPlot() {
    const last = Math.max(7, state.moves);
    const first = last - 7;
    const maxValue = Number(count(last));
    const unit = 10 ** Math.floor(Math.log10(maxValue)) / 2;
    const top = Math.ceil(maxValue / (2 * unit)) * 2 * unit;
    const ticks = [0, 50, 100];
    byId('plot-y').innerHTML = ticks.map(y =>
      `<span class="plot-tick" style="bottom:${y}%">${shortCount(top * y / 100)}</span>`).join('');
    const guides = ticks.slice(1).map(y => `<i class="plot-gridline" style="bottom:${y}%"></i>`).join('');
    const dots = [];
    const labels = [];
    for (let moves = first; moves <= last; moves++) {
      const x = (moves - first + 0.5) * 12.5;
      const y = Number(count(moves)) / top * 100;
      dots.push(`<i class="plot-dot${moves === state.moves ? ' selected' : ''}" style="left:${x}%;bottom:${y}%"></i>`);
      labels.push(`<span class="plot-label" data-read-live style="left:${x}%">${state.index + moves}</span>`);
    }
    byId('plot-field').innerHTML = guides + dots.join('');
    byId('plot-x').innerHTML = labels.join('');
    const start = first + state.index;
    const end = last + state.index;
    const total = number(count(state.moves));
    const scale = maxValue >= 10000 ? copy.scale : pair('', '');
    say('plot-caption',
      `The graph shows steps ${start}–${end}. The ring marks step ${index()} with ${total} tiles. ${scale.en}`.trimEnd(),
      `图上显示编号 ${start} 到 ${end}。带圆环的点对应编号 ${index()}，有 ${total} 块。${scale.zh}`);
    const coordinates = Array.from({length: 8}, (_, i) => `(${start + i}, ${count(first + i)})`).join(' · ');
    say('plot-description', `Step index and tile count: ${coordinates}`, `编号和方块总数：${coordinates}`);
  }

  function renderRules() {
    const exponent = state.index ? 'n − 1' : 'n';
    const change = doubling() ? '× 2' : `+ ${state.plus}`;
    const start = term(state.index);
    const past = 'a<sub>n−1</sub>';
    byId('recursive-rule').innerHTML = `${start} = ${state.first}, &nbsp; aₙ = ${past} ${change} <small>(n &gt; ${state.index})</small>`;
    byId('explicit-rule').innerHTML = doubling()
      ? `aₙ = ${state.first} × 2<sup>${exponent}</sup>`
      : `aₙ = ${state.first} + ${state.plus} × ${state.index ? '(n − 1)' : 'n'}`;
    const total = number(count(state.moves));
    let calculation;
    if (state.mode === 'build') {
      calculation = state.moves ? `${number(count(state.moves - 1))} ${change} = ${total}` : total;
    } else {
      calculation = doubling()
        ? `${state.first} × 2<sup>${state.moves}</sup> = ${total}`
        : `${state.first} + ${state.plus} × ${state.moves} = ${total}`;
    }
    byId('live-equation').innerHTML = `${term(index())} = ${calculation}`;
    byId('recursive-panel').classList.toggle('active', state.mode === 'build');
    byId('explicit-panel').classList.toggle('active', state.mode === 'jump');
  }

  function renderIndex() {
    const rows = [3, 5, 7, 9];
    byId('index-strip').innerHTML = rows.map((value, i) => {
      const arrow = i < rows.length - 1 ? '<div class="index-arrow">+2<span>→</span></div>' : '';
      return `<div class="index-unit"><div class="index-cell"><span>n = ${state.index + i}</span><b>${value}</b></div>${arrow}</div>`;
    }).join('');
    const last = state.index + 3;
    say('index-caption',
      `The four boxes show 3, 5, 7, and 9 tiles. The labels run from ${state.index} to ${last}.`,
      `四格分别有 3、5、7、9 块。编号从 ${state.index} 排到 ${last}。`);
    say('index-example',
      `The last box takes ${last} − ${state.index} = 3 moves. Its total is 3 + 3 × 2 = 9 tiles.`,
      `到最后一格要走 ${last}−${state.index}＝3 步。方块一共有 3＋3×2＝9 块。`);
  }

  const compareTrack = kind => `<div class="race-track ${kind}">
    <h3 id="compare-${kind}"></h3>
    <div class="race-line">${Array.from({length: 5}, () => '<div class="race-cell"><span></span><div class="race-bar"></div><b></b></div>').join('')}</div>
  </div>`;

  function renderCompare() {
    const values = kind => Array.from({length: 5}, (_, moves) => count(moves, kind));
    const series = [['add', values('add'), `+${state.plus}`], ['double', values('double'), '×2']];
    const maximum = Math.max(...series.flatMap(([, items]) => items.map(Number)));
    say('compare-add', `Add ${state.plus} each time`, `每次加 ${state.plus}`);
    say('compare-double', 'Double each time', '每次翻倍');
    for (const [kind, items, operation] of series) {
      document.querySelectorAll(`.race-track.${kind} .race-cell`).forEach((cell, i) => {
        const on = i < state.compareLength;
        cell.classList.toggle('off', !on);
        cell.querySelector('span').textContent = on && i ? operation : '';
        cell.querySelector('b').textContent = on ? items[i] : '·';
        cell.style.setProperty('--height', on ? Number(items[i]) / maximum : 0);
      });
    }
    byId('compare-value').textContent = state.compareLength;
    const [addition, copies] = series.map(([, items]) => items.slice(0, state.compareLength).join(', '));
    say('compare-caption',
      `The bars share one scale. Adding gives ${addition}. Doubling gives ${copies}.`,
      `两组柱子用同一个刻度。固定加法得到 ${addition}。翻倍得到 ${copies}。`);
  }

  function renderDepth() {
    const steps = byId('depth-steps');
    steps.style.setProperty('--step', state.depth);
    for (const [i, tread] of [...steps.querySelectorAll('.depth-tread')].entries()) {
      tread.classList.toggle('visited', i <= state.depth);
    }
    byId('depth-value').textContent = state.depth;
    say('depth-caption', `Step ${state.depth} · ${state.depth} × 15 = ${state.depth * 15} centimeters down.`,
      `第 ${state.depth} 级 · 向下 ${state.depth}×15＝${state.depth * 15} 厘米。`);
  }

  function write(el, message) {
    const value = Lab.L(message);
    if (el.textContent !== value) el.textContent = value;
  }

  function renderControls() {
    const jumpMode = state.mode === 'jump';
    write(byId('pattern-play'), state.playing ? copy.pause : copy.play);
    for (const button of document.querySelectorAll('[data-method]')) {
      button.setAttribute('aria-pressed', button.dataset.method === state.mode);
    }
    for (const button of document.querySelectorAll('[data-pattern].tile-button')) {
      button.setAttribute('aria-pressed', button.dataset.pattern === state.kind);
    }
    // Keep focused travel controls in the tab order at the ends of the sequence.
    for (const id of ['first-step', 'prev-step']) byId(id).setAttribute('aria-disabled', state.moves === 0);
    byId('next-step').setAttribute('aria-disabled', state.moves === maxMoves);
    byId('build-controls').hidden = jumpMode;
    byId('jump-controls').hidden = !jumpMode;
    byId('jump-index').min = state.index;
    byId('jump-index').max = state.index + maxMoves;
    byId('jump-index').value = index();
    byId('jump-value').textContent = index();
    byId('first-value').textContent = state.first;
    byId('growth-value').textContent = state.plus;
    byId('growth-range').hidden = doubling();
    byId('factor-note').hidden = !doubling();
  }

  function refresh() {
    renderControls();
    renderBoard();
    renderPlot();
    renderRules();
  }

  function readState(lang = Lab.lang) {
    const total = number(count(state.moves));
    const movement = doubling() ? pair('Double the previous row at each step.', '每一步都把前一行翻倍。')
      : pair(`Add ${state.plus} tiles to each previous row.`, `每一步都在前一行加 ${state.plus} 块。`);
    return lang === 'zh'
      ? `编号 ${index()} 有 ${total} 块。从编号 ${state.index} 的 ${state.first} 块开始。${movement.zh}走到这里一共变化了 ${state.moves} 次。`
      : `Step ${index()} has ${total} tiles. Start with ${state.first} tiles at step ${state.index}. ${movement.en} It takes ${state.moves} moves to get here.`;
  }

  function readBlueprint(lang = Lab.lang) {
    const local = (en, zh) => lang === 'zh' ? zh : en;
    const moves = state.index ? local('n minus one', 'n 减一') : 'n';
    const start = local(`The first term is ${state.first} at index ${state.index}.`, `编号 ${state.index} 的首项是 ${state.first}。`);
    const next = doubling() ? local('To build the next term, multiply the previous term by two.', '用递推公式，拿前一项乘二。')
      : local(`To build the next term, add ${state.plus} to the previous term.`, `用递推公式，拿前一项加 ${state.plus}。`);
    const jump = doubling()
      ? local(`For the direct rule, multiply ${state.first} by two to the power of ${moves}.`, `用通项公式，拿 ${state.first} 乘二的 ${moves} 次幂。`)
      : local(`For the direct rule, the move count is ${moves}. Multiply it by ${state.plus}, then add ${state.first}.`, `用通项公式，先用步数 ${moves} 乘以 ${state.plus}，再加上 ${state.first}。`);
    const now = local(`Step ${index()} takes ${state.moves} moves and has ${number(count(state.moves))} tiles.`,
      `走 ${state.moves} 步就到编号 ${index()}，一共有 ${number(count(state.moves))} 块。`);
    return `${start} ${next} ${jump} ${now}`;
  }

  let timer;
  let inView = true;
  function schedule() {
    clearInterval(timer);
    if (!state.playing || !inView || document.hidden) return;
    timer = setInterval(() => {
      state.moves = state.moves >= 7 ? 0 : state.moves + 1;
      refresh();
    }, 1350);
  }

  function change(update, announce = false) {
    state.playing = false;
    update();
    schedule();
    refresh();
    if (announce) announceRow();
  }

  function announceRow() {
    const atEnd = state.moves === maxMoves ? copy.end : pair('', '');
    say('tile-status', `${readState('en')} ${atEnd.en}`.trim(), `${readState('zh')}${atEnd.zh}`);
  }

  function engage() {
    document.querySelectorAll('[data-method]').forEach(button => {
      button.addEventListener('click', () => change(() => { state.mode = button.dataset.method; }));
    });
    document.querySelectorAll('button[data-pattern]').forEach(button => {
      button.addEventListener('click', () => {
        change(() => { state.kind = button.dataset.pattern; }, true);
      });
    });
    byId('pattern-play').addEventListener('click', () => {
      state.playing = !state.playing;
      if (state.playing) {
        state.mode = 'build';
        if (state.moves >= 7) state.moves = 0;
      }
      refresh();
      schedule();
    });
    byId('first-step').addEventListener('click', () => {
      if (state.moves) change(() => { state.moves = 0; }, true);
    });
    byId('prev-step').addEventListener('click', () => {
      if (state.moves) change(() => { state.moves--; }, true);
    });
    byId('next-step').addEventListener('click', () => {
      if (state.moves < maxMoves) change(() => { state.mode = 'build'; state.moves++; }, true);
    });
    byId('jump-hundred').addEventListener('click', () => change(() => {
      state.mode = 'jump';
      state.moves = 100 - state.index;
    }, true));
    byId('jump-index').addEventListener('input', e => change(() => { state.moves = +e.target.value - state.index; }));
    byId('jump-index').addEventListener('change', announceRow);
    for (const [id, key] of [['first-count', 'first'], ['growth-count', 'plus']]) {
      byId(id).addEventListener('input', e => {
        change(() => { state[key] = +e.target.value; });
        renderCompare();
      });
    }
    byId('zero-index').addEventListener('change', e => {
      change(() => {
        state.index = e.target.checked ? 0 : 1;
      }, true);
      renderIndex();
    });
    byId('compare-length').addEventListener('input', e => {
      state.compareLength = +e.target.value;
      renderCompare();
    });
    byId('depth-index').addEventListener('input', e => {
      state.depth = +e.target.value;
      renderDepth();
    });
    for (const [id, read] of [['listen-studio', readState], ['listen-blueprint', readBlueprint]]) {
      byId(id).addEventListener('click', event => {
        state.playing = false;
        schedule();
        renderControls();
        speakLiveValue(read());
      });
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        schedule();
      }, {threshold: .12}).observe(byId('light-board'));
      const race = byId('compare-race');
      new IntersectionObserver(([entry], observer) => {
        if (!entry.isIntersecting) return;
        race.classList.add('race-enter');
        observer.disconnect();
      }, {threshold: .4}).observe(race);
    }
    document.addEventListener('visibilitychange', schedule);
    reduced.addEventListener('change', e => {
      if (!e.matches) return;
      state.playing = false;
      schedule();
      renderControls();
    });
  }

  const question = (q, options, answer, explain) => ({q, options, answer, explain});
  const quiz = [
    question(pair('At step 1 there are 3 tiles. You add 2 each move. How many tiles are at step 4?', '编号 1 有 3 块，每次加 2 块。编号 4 有几块？'),
      [pair('7 tiles', '7 块'), pair('9 tiles', '9 块'), pair('11 tiles', '11 块')], 1,
      pair('Moving from step 1 to step 4 takes three additions. 3 + 3 × 2 = 9.', '从编号 1 到 4 一共加 3 次。3＋3×2＝9。')),
    question(pair('Which next-term rule describes 5, 8, 11, 14, …?', '哪条递推规则能得到数列 5、8、11、14、……？'),
      [pair('Start at 5. Add 3 each time.', '从 5 开始，每次加 3。'), pair('Start at 5. Add 8 each time.', '从 5 开始，每次加 8。'), pair('Start at 3. Add 5 each time.', '从 3 开始，每次加 5。')], 0,
      pair('The first term is 5. Subtract any term from the one after it and you get 3.', '首项是 5。后一项减去前一项，差总是 3。')),
    question(pair('The first term is 4 and the difference is 6. Numbering starts at 1. Which explicit rule is correct?', '从 1 编号，首项是 4，公差是 6。哪个通项公式正确？'),
      [pair('4 + 6 × n', '4＋6×n'), pair('6 + 4 × (n − 1)', '6＋4×(n−1)'), pair('4 + 6 × (n − 1)', '4＋6×(n−1)')], 2,
      pair('At index n you have taken n − 1 moves. Plug in 1 and the rule gives the starting 4.', '到编号 n 要加 n−1 次。代入 n＝1，得到首项 4。')),
    question(pair('The first term is 2 and each new row doubles. What is term 5?', '首项是 2，此后每一项都是前一项的 2 倍。第 5 项是多少？'),
      [pair('16', '16'), pair('32', '32'), pair('64', '64')], 1,
      pair('Four doublings take you from term 1 to term 5. That gives 2 × 2⁴ = 32.', '从第 1 项到第 5 项，要翻倍 4 次。2×2⁴＝32。')),
    question(pair('The rows contain 3, 5, 7, 9, … . Label the first row 0. Which rule now works?', '各行有 3、5、7、9、……块。把第一行标为 0，哪个通项公式正确？'),
      [pair('3 + 2 × n', '3＋2×n'), pair('3 + 2 × (n − 1)', '3＋2×(n−1)'), pair('2 + 3 × n', '2＋3×n')], 0,
      pair('Index 0 takes zero moves. At index n, you have added 2 exactly n times.', '编号 0 还没有加过。到编号 n 时，正好加了 n 次 2。')),
    question(pair('Which pair of rules gives the same sequence when labels start at 1?', '从 1 编号时，哪一对规则表示同一个数列？'),
      [pair('Start at 5 and double. Direct rule: 5 times (2 to the power n).', '从 5 开始，每项翻倍。通项等于 5 乘以 2 的 n 次幂。'),
        pair('Start at 5 and add 2. Direct rule: 5 + 2 × (n − 1).', '从 5 开始，每次加 2。通项公式为 5＋2×(n−1)。'),
        pair('Start at 5 and add 2. Direct rule: 2 + 5 × (n − 1).', '从 5 开始，每次加 2。通项公式为 2＋5×(n−1)。')], 1,
      pair('The direct rule must give 5 at n = 1 and increase by 2 each time n goes up by 1.', '通项公式在 n＝1 时应得到 5。此后 n 每增加 1，结果都应增加 2。')),
    question(pair('A dot at (6, 13) appears on the tile graph. What does it mean?', '方块图上有一个点 (6, 13)，它表示什么？'),
      [pair('Step 13 has 6 tiles.', '编号 13 有 6 块。'), pair('The first row has 6 tiles and every row adds 13.', '第一行有 6 块，每行加 13 块。'), pair('Step 6 has 13 tiles.', '编号 6 有 13 块。')], 2,
      pair('The horizontal coordinate is the step index. The vertical coordinate is the tile count.', '横坐标是编号，纵坐标是方块总数。')),
    question(pair('The explicit rule is 3 × 2 to the power (n − 1), starting at n = 1. Which recursive rule gives the same sequence?', '从 n＝1 开始，通项等于 3 乘以 2 的 (n−1) 次幂。对应的递推规则是什么？'),
      [pair('Start with 3 at step 1, then multiply by 2.', '编号 1 从 3 开始，此后每次乘 2。'),
        pair('Start with 6 at step 1, then multiply by 2.', '编号 1 从 6 开始，此后每次乘 2。'),
        pair('Start with 3 at step 1, then add 2.', '编号 1 从 3 开始，此后每次加 2。')], 0,
      pair('At n = 1 the exponent is zero, so the value is 3. Each step adds one factor of 2.', 'n＝1 时指数是 0，所以首项为 3。每往后一步，就多乘一个 2。'))
  ];

  function wireQuiz() {
    const host = byId('pattern-quiz');
    Lab.quiz(host, quiz, {count: quiz.length, pool: quiz});
    const question = host.querySelector('.qtext');
    const feedback = host.querySelector('.feedback');
    question.tabIndex = -1;
    host.querySelector('.explain').id = 'pattern-quiz-explanation';
    feedback.setAttribute('role', 'status');
    host.querySelector('.qnext').setAttribute('aria-describedby', 'pattern-quiz-explanation');
    host.addEventListener('click', e => {
      if (e.target.closest('.opt')) host.querySelector('.qnext').focus();
      if (e.target.closest('.qnext')) question.focus();
    });
  }

  const rows = messages => messages.flatMap(({en, zh}) => [[en, 'en'], [zh, 'zh']]);

  function registerReading() {
    // The shared reader covers rendered paragraphs. Include control labels and
    // text inside closed details, plus both languages of the live exhibit.
    const plain = html => {
      const template = document.createElement('template');
      template.innerHTML = html;
      return template.content.textContent;
    };
    const staticCopy = [...document.querySelectorAll('.pattern-hero [data-zh], .pattern-hero [data-zh-html], main [data-zh], main [data-zh-html]')]
      .map(el => el.hasAttribute('data-zh')
        ? pair(el.dataset.en || el.textContent, el.dataset.zh)
        : pair(plain(el.dataset.enHtml || el.innerHTML), plain(el.dataset.zhHtml)));
    const ui = Lab.UI;
    const quizLabels = [ui.right, ui.nextQ, ui.again];
    const quizCount = quiz.length;
    for (let n = 0; n <= quizCount; n++) {
      if (n) quizLabels.push(pair(ui.q.en.replace('{n}', n).replace('{t}', quizCount),
        ui.q.zh.replace('{n}', n).replace('{t}', quizCount)));
      quizLabels.push(pair(ui.done.en.replace('{s}', n).replace('{t}', quizCount),
        ui.done.zh.replace('{s}', n).replace('{t}', quizCount)));
    }
    const wrong = quiz.map(({options, answer}) => pair(ui.wrong.en + options[answer].en, ui.wrong.zh + options[answer].zh));
    Lab.readAll(() => [
      ...rows([...Object.values(copy), ...staticCopy, ...quizLabels, ...[...liveCopy].filter(([id]) => !byId(id).closest('[data-read-live]')).map(([, message]) => message)]),
      ...Array.from(document.querySelectorAll(
        '.plot-tick, .index-cell span, .index-cell b, .index-arrow, .race-cell span, .race-cell b, .triangle-diagram span'
      ), el => [el.textContent, Lab.lang])
    ]);
    Lab.registerPool(rows(quiz.flatMap(item => [item.q, ...item.options, item.explain]).concat(wrong)));
  }

  function localizeShared() {
    document.querySelector('.lab-footer > p').textContent = Lab.L(copy.footer);
    const nav = document.querySelector('.lab-nav');
    for (const [selector, message] of [
      ['.lab-voice', copy.voice], ['.lab-theme', Lab.UI.theme],
      ['.home', Lab.UI.home], ['.crumb a', Lab.subject]
    ]) {
      const element = nav.querySelector(selector);
      if (!element || !message) continue;
      const label = Lab.L(message);
      element.setAttribute('aria-label', label);
      element.title = label;
    }
  }

  Lab.ready(() => {
    byId('compare-race').innerHTML = compareTrack('add') + compareTrack('double');
    byId('depth-steps').innerHTML = Array.from({length: 13}, (_, i) =>
      `<span class="depth-tread" style="--i:${i}"></span>`).join('') + '<i class="depth-marker"></i>';
    engage();
    wireQuiz();
    registerReading();
    Lab.onLang(() => {
      refresh();
      renderIndex();
      renderCompare();
      renderDepth();
      localizeShared();
      byId('stepwell-photo').alt = Lab.L(copy.photoAlt);
      byId('triangle-photo').alt = Lab.L(copy.triangleAlt);
      byId('tile-status').textContent = '';
      liveCopy.delete('tile-status');
    });
    schedule();
  });
})();

// Live values use the browser voice and never enter the recording inventory.
function speakLiveValue(text, options = {}) {
  if (Lab.collectAll || window.__cap) { options.onend?.(true); return null; }
  const synth = window.speechSynthesis;
  if (!synth || !window.SpeechSynthesisUtterance) { options.onend?.(false); return null; }
  Lab.stopSpeech();
  const utterance = new SpeechSynthesisUtterance(text);
  const lang = options.lang || Lab.lang;
  const voice = Lab.voiceFor?.(lang);
  utterance.lang = voice?.lang || (lang === 'zh' ? 'zh-CN' : 'en-US');
  if (voice) utterance.voice = voice;
  utterance.rate = (options.rate || .95) * (Lab.speakRate?.() || 1);
  utterance.onend = () => options.onend?.(true);
  utterance.onerror = () => options.onend?.(false);
  const speak = window.SpeechSynthesis?.prototype.speak || synth.speak;
  speak.call(synth, utterance);
  return utterance;
}
