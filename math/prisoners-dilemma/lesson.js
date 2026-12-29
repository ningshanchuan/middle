(() => {
  'use strict';

  const { step, match, tournament, seeded, POINTS } = window.DilemmaModels;
  const $ = id => document.getElementById(id);
  const readings = [];
  const pair = (en, zh) => { const words = { en, zh }; readings.push(words); return words; };
  const live = (en, zh) => ({ en, zh });   // numbers that change: browser voice only
  const L = words => Lab.L(words);
  const put = (el, words) => { (typeof el === 'string' ? $(el) : el).textContent = words ? L(words) : ''; };
  const make = (tag, className, words) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (words) el.textContent = L(words);
    return el;
  };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  function choices(host, items, onPick) {
    const buttons = items.map(({ value, words }) => {
      const button = make('button', 'pd-button');
      button.type = 'button';
      button.onclick = () => onPick(value);
      host.append(button);
      return { button, value, words };
    });
    return current => buttons.forEach(({ button, value, words }) => {
      button.textContent = L(words);
      button.setAttribute('aria-pressed', String(value === current));
    });
  }

  // ---------- Neighbors on a grid ----------
  const SIZE = 75;
  const COLORS = [[42, 157, 143], [240, 112, 90], [255, 207, 92], [184, 240, 220]];   // stays C, stays D, C to D, D to C
  const PLAY = pair('▶ Play', '▶ 播放'), PAUSE = pair('Ⅱ Pause', 'Ⅱ 暂停');
  const TEMPTATIONS = [
    { value: 1.5, words: live('1.5', '1.5'), note: pair('The defector does well alone. But a small group of defectors soon runs short of cooperators, so it shrinks back again.', '单独一个背叛者得分很高。可是背叛者一聚成小团，能占便宜的合作者就少了，于是又缩了回去。') },
    { value: 1.9, words: live('1.9', '1.9'), note: pair('Between 1.8 and 2, a single defector grows into changing patterns like those in a kaleidoscope. Cooperators keep coming back.', '在 1.8 到 2 之间，一个背叛者会长成不断变化的图案，像万花筒。合作者也会一次次回来。') },
    { value: 2.2, words: live('2.2', '2.2'), note: pair('Defection spreads outward in lines. Large blocks of cooperators still protect one another.', '背叛沿着直线向外扩散。成片的合作者仍然能互相保护。') },
    { value: 2.5, words: live('2.5', '2.5'), note: pair('The temptation is strong. Defection covers most of the grid, and only a few cooperators remain.', '诱惑很大。背叛占据了大部分格子，只剩少数合作者。') }
  ];
  const MIXED = pair('You changed the starting picture, so the pattern will differ. Groups of cooperators last longer than single ones.', '你改变了起点，图案也会不同。聚在一起的合作者，比单独的合作者更能坚持下去。');
  const canvas = $('grid-canvas');
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(SIZE, SIZE);
  const middle = (SIZE * SIZE - 1) / 2;
  const grid = { temptation: 1.9, running: !calm.matches, visible: true, mixed: false, last: 0, cursor: [37, 37] };
  const showTemptation = choices($('grid-temptation'), TEMPTATIONS, value => { grid.temptation = value; restart(); });

  function paint() {
    let cooperating = 0;
    grid.cells.forEach((now, k) => {
      const before = grid.before[k];
      const color = COLORS[now === before ? now : now ? 2 : 3];
      image.data.set([...color, 255], k * 4);
      cooperating += 1 - now;
    });
    ctx.putImageData(image, 0, 0);
    if (document.activeElement === canvas) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.strokeRect(grid.cursor[0] - .5, grid.cursor[1] - .5, 2, 2);
    }
    const share = (100 * cooperating / grid.cells.length).toFixed(1);
    put('grid-live', live(`Step ${grid.time} · ${share}% cooperate`, `第 ${grid.time} 步 · ${share}% 合作`));
  }
  function gridLabels() {
    showTemptation(grid.temptation);
    put('grid-play', grid.running ? PAUSE : PLAY);
    put('grid-note', grid.mixed ? MIXED : TEMPTATIONS.find(item => item.value === grid.temptation).note);
  }
  function advance() {
    grid.before = grid.cells;
    grid.cells = step(grid.cells, SIZE, grid.temptation);
    grid.time++;
    paint();
  }
  function restart(fill) {
    grid.cells = new Uint8Array(SIZE * SIZE);
    if (fill) fill(grid.cells); else grid.cells[middle] = 1;
    grid.before = grid.cells;
    grid.time = 0;
    grid.mixed = !!fill;
    paint();
    gridLabels();
  }
  function tick(now) {
    if (grid.running && grid.visible && now - grid.last > 170) { grid.last = now; advance(); }
    requestAnimationFrame(tick);
  }
  function addDefector(x, y) {
    grid.cells = grid.cells.slice();
    grid.cells[y * SIZE + x] = 1;
    grid.mixed = true;
    paint();
    gridLabels();
  }
  canvas.addEventListener('keydown', event => {
    const moves = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (moves[event.key]) {
      event.preventDefault();
      grid.cursor = grid.cursor.map((v, i) => Math.max(0, Math.min(SIZE - 1, v + moves[event.key][i])));
      paint();
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      addDefector(...grid.cursor);
    }
  });
  canvas.addEventListener('focus', paint);
  canvas.addEventListener('blur', paint);
  canvas.onclick = event => {
    const box = canvas.getBoundingClientRect();
    const x = Math.min(SIZE - 1, Math.floor((event.clientX - box.left) / box.width * SIZE));
    const y = Math.min(SIZE - 1, Math.floor((event.clientY - box.top) / box.height * SIZE));
    grid.cursor = [x, y];
    addDefector(x, y);
  };
  $('grid-play').onclick = () => { grid.running = !grid.running; gridLabels(); };
  $('grid-step').onclick = () => { grid.running = false; advance(); gridLabels(); };
  $('grid-reset').onclick = () => restart();
  $('grid-random').onclick = () => restart(cells => cells.forEach((_, k) => { cells[k] = Math.random() < .1 ? 1 : 0; }));
  new IntersectionObserver(([entry]) => { grid.visible = entry.isIntersecting; }).observe(canvas);

  // ---------- Two suspects ----------
  const YEARS = [[1, 3], [0, 2]];   // YEARS[own choice][other's choice]; 0 = silent, 1 = testifies
  const YEAR_TEXT = [pair('Goes free', '不用坐牢'), pair('1 year', '1 年'), pair('2 years', '2 年'), pair('3 years', '3 年')];
  const SILENT = pair('Stay silent', '沉默'), TESTIFY = pair('Testify', '指证对方');
  const STORY = {
    '00': pair('Both stay silent, and each serves 1 year. Now let one of them switch.', '两人都沉默，各判 1 年。现在让其中一人改变选择。'),
    '01': pair('B goes free. A stayed silent and serves 3 years. What would A rather do now?', '乙不用坐牢。甲保持沉默，判了 3 年。甲现在更想怎么选？'),
    '10': pair('A goes free. B stayed silent and serves 3 years. What would B rather do now?', '甲不用坐牢。乙保持沉默，判了 3 年。乙现在更想怎么选？'),
    '11': pair('Both testify, and each serves 2 years. If only one goes back to silence, that person serves 3.', '两人都指证对方，各判 2 年。如果只有一人改回沉默，这个人就要判 3 年。')
  };
  const story = { a: 0, b: 0 };
  const options = [{ value: 0, words: SILENT }, { value: 1, words: TESTIFY }];
  const showA = choices($('choice-a'), options, value => { story.a = value; renderStory(); });
  const showB = choices($('choice-b'), options, value => { story.b = value; renderStory(); });
  function renderStory() {
    showA(story.a);
    showB(story.b);
    for (const [who, own, other] of [['a', story.a, story.b], ['b', story.b, story.a]]) {
      const room = $(`room-${who}`), years = YEARS[own][other];
      room.classList.toggle('testify', own === 1);
      room.querySelector('.pd-bubble').textContent = own ? '!' : '…';
      room.querySelector('.pd-years').replaceChildren(...[1, 2, 3].map(n => make('i', n <= years ? 'on' : '')));
      put(`years-${who}`, YEAR_TEXT[years]);
    }
    const key = `${story.a}${story.b}`;
    document.querySelectorAll('[data-cell]').forEach(cell => cell.classList.toggle('on', cell.dataset.cell === key));
    put('story-note', STORY[key]);
  }

  // ---------- Penalty ----------
  const FINE = [
    [f => f < 1, pair('Defecting scores more in both columns. This is still a prisoner’s dilemma.', '两列都是背叛得分更高。这仍然是囚徒困境。')],
    [f => f === 1, pair('If your partner defects, both choices now score the same. If your partner cooperates, defecting still pays more.', '搭档背叛时，两种选择得分一样。搭档合作时，还是背叛得分更高。')],
    [f => f < 2, pair('Now it depends on your partner. Defecting pays only when your partner cooperates.', '现在要看搭档怎么做。只有搭档合作时，背叛才划算。')],
    [f => f === 2, pair('If your partner cooperates, both choices score 3. A slightly larger penalty tips the balance.', '搭档合作时，两种选择都得 3 分。再多扣一点，情况就变了。')],
    [() => true, pair('Cooperating scores more in both columns. The dilemma is gone.', '两列都是合作得分更高。困境消失了。')]
  ];
  function renderFine() {
    const fine = $('fine').valueAsNumber;
    for (const other of [0, 1]) {
      const scores = [POINTS[0][other], POINTS[1][other] - fine];
      scores.forEach((score, own) => {
        const cell = $(`m${own}${other}`);
        cell.textContent = String(score).replace('-', '−');
        cell.className = scores[0] === scores[1] ? 'tie' : score === Math.max(...scores) ? 'best' : '';
      });
    }
    put('fine-value', live(String(fine), `${fine} 分`));
    put('fine-note', FINE.find(([test]) => test(fine))[1]);
  }
  $('fine').oninput = renderFine;

  // ---------- Tournament ----------
  const PLAYERS = {
    tft: [pair('Tit for Tat', '一报还一报'), pair('Starts by cooperating, then copies your last move.', '先合作，以后照着对方上一轮的做法来。')],
    generous: [pair('Generous Tit for Tat', '宽容的一报还一报'), pair('Like Tit for Tat, but forgives one betrayal in three.', '和一报还一报一样，但平均每三次背叛会原谅一次。')],
    grudge: [pair('Grudger', '记仇者'), pair('Cooperates until you defect once, then never again.', '一直合作。对方背叛一次，就再也不合作。')],
    shift: [pair('Win–Stay, Lose–Shift', '赢了不变，输了就换'), pair('Repeats its move if the partner cooperated. Otherwise it switches.', '对方上一轮合作，就保持原来的做法；对方背叛，就换一种。')],
    kind: [pair('Always Cooperate', '好好先生'), pair('Cooperates every time.', '每一轮都合作。')],
    mean: [pair('Always Defect', '一直背叛'), pair('Defects every time.', '每一轮都背叛。')],
    coin: [pair('Coin Flip', '抛硬币'), pair('Chooses at random.', '每一轮随机选择。')]
  };
  const RULE_IDS = Object.keys(PLAYERS);
  const DEFAULT = { tft: 2, generous: 2, grudge: 2, shift: 1, kind: 1, mean: 2, coin: 1 };
  const MANY_KIND = { tft: 1, generous: 0, grudge: 0, shift: 0, kind: 4, mean: 2, coin: 0 };
  let lineup = { ...DEFAULT };
  const MORE = pair('Add one', '加一个'), FEWER = pair('Remove one', '减一个');
  const rows = {}, bars = {};
  for (const id of RULE_IDS) {
    const row = make('div'), text = make('div'), name = make('b'), about = make('small');
    const count = make('div', 'pd-count'), fewer = make('button', 'pd-button'), more = make('button', 'pd-button'), number = make('output');
    number.dataset.readLive = '';
    fewer.type = more.type = 'button';
    fewer.textContent = '−'; more.textContent = '+';
    fewer.onclick = () => change(id, -1);
    more.onclick = () => change(id, 1);
    text.append(name, about); count.append(fewer, number, more); row.append(text, count);
    $('tour-lineup').append(row);
    rows[id] = { name, about, fewer, more, number };
    const bar = make('div', `pd-bar ${id}`), head = make('span'), label = make('em'), value = make('b');
    label.style.fontStyle = 'normal';
    head.append(label, value); bar.append(head, make('i'));
    $('tour-bars').append(bar);
    bars[id] = { bar, label, value };
  }
  const total = () => Object.values(lineup).reduce((sum, n) => sum + n, 0);
  function change(id, by) {
    lineup = { ...lineup, [id]: lineup[id] + by };
    renderTournament();
  }
  function renderTournament() {
    const slip = $('slip').valueAsNumber;
    const results = tournament(lineup, slip / 100, 20);
    for (const id of RULE_IDS) {
      const [name, about] = PLAYERS[id], row = rows[id], bar = bars[id];
      put(row.name, name); put(row.about, about); put(bar.label, name);
      row.number.textContent = lineup[id];
      row.fewer.setAttribute('aria-label', `${L(name)} · ${L(FEWER)}`);
      row.more.setAttribute('aria-label', `${L(name)} · ${L(MORE)}`);
      row.fewer.disabled = lineup[id] === 0 || total() <= 2;
      row.more.disabled = lineup[id] >= 5;
      const place = results.findIndex(result => result.rule === id);
      bar.bar.style.opacity = place < 0 ? 0 : 1;
      bar.bar.setAttribute('aria-hidden', String(place < 0));
      if (place < 0) continue;
      bar.bar.style.transform = `translateY(${place * 56}px)`;
      bar.bar.style.setProperty('--v', results[place].average);
      bar.bar.classList.toggle('first', place === 0);
      bar.value.textContent = results[place].average.toFixed(2);
    }
    put('slip-value', live(`${slip}%`, `${slip}%`));
  }
  $('slip').oninput = renderTournament;
  $('tour-reset').onclick = () => { lineup = { ...DEFAULT }; $('slip').value = 0; renderTournament(); };
  $('tour-kind').onclick = () => { lineup = { ...MANY_KIND }; $('slip').value = 0; renderTournament(); };

  // One match, move by move. The slip happens in round 6, so learners can follow what comes after it.
  const TAPE = 30, SLIP_ROUND = 5;
  const SLIP_ON = pair('Remove the slip', '去掉失误'), SLIP_OFF = pair('Add one slip in round 6', '第 6 轮加一次失误');
  const TAPE_NOTE = pair('Squares are cooperation and circles are defection. A yellow ring marks a slip. Try two Tit for Tats with and without the slip, then two Generous ones.', '方块是合作，圆点是背叛，黄圈是失误。先看两个“一报还一报”有失误和没失误的样子，再换成两个“宽容的一报还一报”。');
  let slipOn = true;
  for (const id of ['tape-a', 'tape-b']) {
    $(id).append(...RULE_IDS.map(rule => { const option = make('option'); option.value = rule; return option; }));
    $(id).value = 'tft';
    $(id).onchange = renderTape;
  }
  $('tape-slip').onclick = () => { slipOn = !slipOn; renderTape(); };
  function renderTape() {
    for (const id of ['tape-a', 'tape-b']) [...$(id).options].forEach(option => put(option, PLAYERS[option.value][0]));
    const moves = playTape($('tape-a').value, $('tape-b').value);
    const perRow = matchMedia('(max-width: 860px)').matches ? 15 : TAPE;
    const cells = [];
    for (let start = 0; start < TAPE; start += perRow)
      for (const side of [0, 1])
        for (let i = start; i < start + perRow; i++) {
          const cell = make('i', `${moves[i][side] ? 'd' : ''}${slipOn && side === 0 && i === SLIP_ROUND ? ' slip' : ''}`);
          cell.style.setProperty('--n', i);
          if (side && start + perRow < TAPE) cell.style.marginBottom = '12px';
          cells.push(cell);
        }
    $('tape').replaceChildren(...cells);
    const both = moves.filter(([a, b]) => !a && !b).length;
    $('tape').setAttribute('aria-label', L(live(`Both cooperate in ${both} of ${TAPE} rounds.`, `${TAPE} 轮中有 ${both} 轮双方都合作。`)));
    put('tape-slip', slipOn ? SLIP_ON : SLIP_OFF);
    put('tape-note', TAPE_NOTE);
  }
  function playTape(a, b) {
    const { RULES } = window.DilemmaModels, random = seeded(3), memories = [{}, {}], moves = [];
    for (let i = 0; i < TAPE; i++) {
      const last = moves[i - 1] || [];
      const now = [RULES[a](last[1], last[0], memories[0], random), RULES[b](last[0], last[1], memories[1], random)];
      if (slipOn && i === SLIP_ROUND) now[0] = 1 - now[0];
      moves.push(now);
    }
    return moves;
  }
  matchMedia('(max-width: 860px)').addEventListener('change', renderTape);

  // ---------- Videos ----------
  const VIDEOS = [
    { id: 'emyi4z-O0ls', title: pair('How to Outsmart the Prisoner’s Dilemma', '怎样走出囚徒困境'), by: pair('TED-Ed · In English', 'TED-Ed · 英语') },
    { id: 'mScpHTIi-kM', title: pair('Axelrod’s Tournament and Its Results', '阿克塞尔罗德的比赛和结果'), by: pair('Veritasium · In English', 'Veritasium · 英语') }
  ];
  const cards = VIDEOS.map(video => {
    const card = make('button', 'card pd-video'), img = make('img'), title = make('span'), by = make('small');
    card.type = 'button';
    img.src = `prisoners-dilemma/${video.id}.jpg`; img.alt = ''; img.loading = 'lazy'; img.width = 480; img.height = 270;
    card.append(img, title, by);
    card.onclick = () => {
      put('video-title', video.title);
      $('video-watch').href = `https://www.youtube.com/watch?v=${video.id}`;
      if (location.protocol !== 'file:') {
        const frame = make('iframe');
        frame.src = `https://www.youtube-nocookie.com/embed/${video.id}?hl=${Lab.lang === 'zh' ? 'zh-CN' : 'en'}`;
        frame.title = L(video.title);
        frame.allow = 'encrypted-media; picture-in-picture; fullscreen';
        $('video-frame').replaceChildren(frame);
      }
      $('video-dialog').showModal();
    };
    $('videos').append(card);
    return () => { put(title, live(`▶ ${video.title.en}`, `▶ ${video.title.zh}`)); put(by, video.by); };
  });
  $('video-dialog').addEventListener('close', () => $('video-frame').replaceChildren());

  // ---------- Quiz ----------
  const ask = (q, right, a, b, c, explain) => ({ q, options: [right, a, b, c], answer: 0, explain });
  const QUIZ = [
    ask(pair('Suspect B stays silent. Which choice gives A less time in prison?', '乙保持沉默。甲怎么选，坐牢时间更短？'),
      pair('Testify', '指证对方'), pair('Stay silent', '沉默'), pair('Both are the same', '两种一样'), pair('It cannot be worked out', '算不出来'),
      pair('Testifying means going free. Staying silent means 1 year.', '指证对方不用坐牢，沉默要判 1 年。')),
    ask(pair('What is a dominant strategy?', '什么是占优策略？'),
      pair('A choice that is better whatever the other person does', '不管对方怎么做都更好的选择'), pair('A choice that is best for both people together', '对两个人合起来最好的选择'), pair('A choice that copies the other person', '照着对方做的选择'), pair('A choice made at random', '随机做出的选择'),
      pair('In the story, testifying saves one year in both cases.', '在这个故事里，两种情况下指证对方都少坐一年牢。')),
    ask(pair('Why is the result called a dilemma?', '为什么说这是“困境”？'),
      pair('Each person’s better choice leads to a worse result for both', '每个人都选对自己更好的，结果两人都更差'), pair('Nobody knows the rules', '没有人知道规则'), pair('One person always wins', '总有一个人会赢'), pair('Both people make a careless mistake', '两个人都粗心算错了'),
      pair('Both testify and serve 2 years each. Silence would have cost 1 year each.', '两人都指证对方，各判 2 年。都沉默的话，各判 1 年。')),
    ask(pair('Cooperating earns 3 points. Defecting earns 5 points minus a penalty x. When does cooperating earn more?', '合作得 3 分，背叛得 5 分再扣 x 分。什么时候合作得分更高？'),
      pair('x > 2', 'x > 2'), pair('x < 2', 'x < 2'), pair('x = 2', 'x = 2'), pair('x = 0', 'x = 0'),
      pair('Solve 3 > 5 − x. Adding x and subtracting 3 gives x > 2.', '解不等式 3 > 5 − x，得到 x > 2。')),
    ask(pair('What does Tit for Tat do in the first round?', '“一报还一报”第一轮怎么做？'),
      pair('It cooperates', '合作'), pair('It defects', '背叛'), pair('It flips a coin', '抛硬币决定'), pair('It skips the round', '跳过这一轮'),
      pair('It starts by cooperating. After that it copies the partner’s last move.', '它先合作，以后每轮照着对方上一轮的做法来。')),
    ask(pair('Two Tit for Tat players meet, and one slips once. What happens next?', '两个“一报还一报”对战，其中一个失误了一次。接下来会怎样？'),
      pair('They take turns defecting', '两人轮流背叛'), pair('They cooperate at once', '两人马上恢复合作'), pair('The match stops', '比赛停止'), pair('Both score 5 every round', '两人每轮都得 5 分'),
      pair('Each copies the other’s last move, so the betrayal passes back and forth. A little forgiveness can end it.', '每个人都照着对方上一轮的做法来，背叛就来回传递。肯原谅一次，就能停下来。')),
    ask(pair('In the contest on this page, when does Always Defect do best?', '在本页的比赛里，“一直背叛”什么时候得分最高？'),
      pair('When many players always cooperate', '场上有很多“好好先生”时'), pair('When every partner answers a betrayal', '每个对手都会回应背叛时'), pair('When there are no other players', '没有别的选手时'), pair('Its score never changes', '它的得分从不改变'),
      pair('It earns 5 points a round from Always Cooperate, but close to 1 from players who answer back.', '它从“好好先生”那里每轮得 5 分，从会回应的对手那里只得约 1 分。')),
    ask(pair('Which change makes cooperation more likely?', '哪种变化更能促进合作？'),
      pair('The two people will meet many more times', '两个人以后还会多次见面'), pair('Nobody can see what the other did', '谁也看不到对方做了什么'), pair('Defecting earns a bigger reward', '背叛的好处更大'), pair('The two people will never meet again', '两个人再也不会见面'),
      pair('When people meet again, today’s choice can change how the partner acts tomorrow.', '以后还会见面，今天的选择就会影响对方明天的做法。'))
  ];

  function registerReadings() {
    const plain = html => { const box = document.createElement('template'); box.innerHTML = html; return box.content.textContent; };
    const fixed = [...document.querySelectorAll('.pd-hero, main')].flatMap(root => [...root.querySelectorAll('[data-zh], [data-zh-html]')].map(el => ({
      en: el.dataset.enHtml ? plain(el.dataset.enHtml) : el.dataset.en || el.textContent,
      zh: el.dataset.zhHtml ? plain(el.dataset.zhHtml) : el.dataset.zh
    })));
    const list = texts => texts.flatMap(({ en, zh }) => [[en.trim(), 'en'], [zh.trim(), 'zh']]);
    Lab.readAll(() => list([...fixed, ...readings]));
    if (!Lab.collectAll) return;
    const ui = Lab.UI, count = QUIZ.length;
    const fill = (words, values) => ({ en: values(words.en), zh: values(words.zh) });
    Lab.registerPool(list([
      ...QUIZ.map(({ options }) => ({ en: ui.wrong.en + options[0].en, zh: ui.wrong.zh + options[0].zh })),
      ...QUIZ.map((_, i) => fill(ui.q, text => text.replace('{n}', i + 1).replace('{t}', count))),
      ...Array.from({ length: count + 1 }, (_, n) => fill(ui.done, text => text.replace('{s}', n).replace('{t}', count))),
      ui.right, ui.nextQ, ui.again
    ]));
  }

  Lab.ready(() => {
    registerReadings();
    Lab.quiz($('quiz'), QUIZ, { count: QUIZ.length });
    restart();
    if (calm.matches) for (let i = 0; i < 28; i++) advance();   // a still picture worth looking at
    Lab.onLang(() => {
      paint(); gridLabels(); renderStory(); renderFine(); renderTournament(); renderTape();
      cards.forEach(update => update());
    });
    requestAnimationFrame(tick);
  });
})();
