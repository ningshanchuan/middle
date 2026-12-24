(() => {
  const { text, horses, you, partner, scenes, partners, throws, fishing, quiz, videos } = GameTheory;
  const { $, $$, L } = Lab;
  const rows = new Map();
  const remember = ({ en, zh }) => {
    const pair = text(en, zh);
    rows.set(`${en}\n${zh}`, pair);
    return pair;
  };
  const t = (en, zh) => remember(text(en, zh));
  const pairs = list => list.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  const range = n => Array.from({ length: n }, (_, i) => i);
  const put = (id, message) => {
    const element = document.getElementById(id);
    const value = L(message);
    if (element.textContent !== value) element.textContent = value;
  };
  const pressed = (button, value) => button.setAttribute('aria-pressed', String(value));
  const icon = name => `<svg aria-hidden="true" focusable="false"><use href="#gt-${name}"></use></svg>`;
  const pts = n => t(`${n} ${n === 1 ? 'point' : 'points'}`, `${n} 分`);
  const fish = n => t(`${n} fish`, `${n} 条鱼`);
  const round = i => t(`Race ${i + 1}`, `第 ${i + 1} 场`);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  // Collect control labels and closed explanations as well as the shared reader's visible blocks.
  function plain(html) {
    const box = document.createElement('template');
    box.innerHTML = html;
    return box.content.textContent.trim().replace(/\s+/g, ' ');
  }
  $$('.gt-hero [data-zh], .gt-section [data-zh], .gt-section [data-zh-html]').forEach(el => {
    const en = el.dataset.en ?? plain(el.dataset.enHtml ?? el.innerHTML);
    const zh = el.dataset.zh ?? plain(el.dataset.zhHtml);
    remember(text(en, zh));
  });
  $$('[data-listen]').forEach(button => {
    button.onclick = () => {
      const copy = document.getElementById(button.dataset.listen).cloneNode(true);
      copy.querySelectorAll('rt, rp').forEach(mark => mark.remove());
      Lab.speak(copy.textContent);
    };
  });

  // In this model, the king's horse is faster within each tier.
  const kingSpeeds = [6, 4, 2];
  const tianSpeeds = [5, 3, 1];
  const race = { order: [2, 0, 1], pick: null, matchTiers: false, tally: [], running: false, run: 0, animations: [] };
  const raceOrder = $('#race-order');
  const kingMode = $('#race-king-mode');
  const raceOwners = [t('King', '齐王'), t('Tian Ji', '田忌')];
  const raceOutcomes = [
    t('The king wins all three.', '齐王连赢三场。'),
    t('Tian Ji wins one race. Try putting the slow horse first.', '田忌赢了一场。试试让下等马先跑。'),
    t('★ Tian Ji wins the match. One planned loss made room for two wins.', '★ 田忌获胜。先让出一场，换来两场胜利。')
  ];
  const raceLabels = {
    running: t('Watch the horses reach the finish line.', '看两匹马冲向终点。'),
    tian: t('Tian Ji wins', '田忌胜'),
    king: t('King wins', '齐王胜'),
    ready: t('At the gate', '待出发'),
    racing: t('Racing', '赛跑中')
  };
  const horseAt = (i, horse) => t(`${round(i).en}: ${horses[horse].en.toLowerCase()}`, `${round(i).zh}：${horses[horse].zh}`);
  const raceLine = (racer, tier) => t(`${racer.en}: ${horses[tier].en.toLowerCase()}`, `${racer.zh}：${horses[tier].zh}`);
  const raceRating = (wins, losses) => t(`Tian Ji ${wins} · King ${losses}`, `田忌 ${wins} 场 · 齐王 ${losses} 场`);
  const raceLanes = range(3).map(i => {
    const lane = document.createElement('div');
    lane.className = 'gt-race-row';
    lane.dataset.slot = i;
    lane.innerHTML = `<p class="gt-race-round"></p><div class="gt-race-match"><p></p><p></p></div><div class="gt-track" aria-hidden="true"><div class="gt-horse-path">${range(2).map(() => `<div class="gt-runner">${icon('horse')}</div>`).join('')}</div></div><p class="gt-race-status"></p>`;
    $('#race-tracks').append(lane);
    return lane;
  });
  raceOrder.innerHTML = range(3).map(i => `<button class="gt-button gt-horse-card" type="button" data-slot="${i}" draggable="true">${icon('horse')}<b></b></button>`).join('');
  function renderRace() {
    $$('#race-order button').forEach((button, i) => {
      $('b', button).textContent = L(horseAt(i, race.order[i]));
      pressed(button, i === race.pick);
    });
    raceLanes.forEach((lane, i) => {
      const won = race.tally[i];
      const active = race.running && race.tally.length === i;
      lane.dataset.active = String(active);
      $('.gt-race-round', lane).textContent = L(round(i));
      $('.gt-race-match p:first-child', lane).textContent = L(raceLine(raceOwners[0], race.matchTiers ? race.order[i] : i));
      $('.gt-race-match p:last-child', lane).textContent = L(raceLine(raceOwners[1], race.order[i]));
      const status = $('.gt-race-status', lane);
      status.dataset.winner = won === undefined ? '' : won ? 'you' : 'king';
      status.textContent = L(won === undefined ? raceLabels[active ? 'racing' : 'ready'] : raceLabels[won ? 'tian' : 'king']);
    });
    pressed(kingMode, race.matchTiers);
    const wins = race.tally.filter(Boolean).length;
    put('race-score', raceRating(wins, race.tally.length - wins));
    put('race-message', race.running ? raceLabels.running : race.tally.length === 3 ? raceOutcomes[wins] : raceLabels.ready);
  }
  function stopRace() {
    race.run++;
    race.animations.forEach(animation => animation.cancel());
    race.animations = [];
    race.tally = [];
    race.pick = null;
    $$('.gt-runner', $('#race-tracks')).forEach(runner => { runner.style.transform = ''; });
  }
  async function runRace() {
    stopRace();
    const run = race.run;
    race.running = true;
    renderRace();
    for (const [i, tier] of race.order.entries()) {
      const king = kingSpeeds[race.matchTiers ? tier : i];
      const tian = tianSpeeds[tier];
      const runners = $$('.gt-runner', raceLanes[i]);
      const fastest = Math.max(king, tian);
      const finish = [king, tian].map(speed => `translateX(${speed / fastest * 100}%)`);
      if (!reduced.matches && runners[0].animate) {
        race.animations = runners.map((runner, j) => runner.animate(
          [{ transform: 'translateX(0)' }, { transform: finish[j] }],
          { duration: 840 + i * 55, easing: 'cubic-bezier(.31,.19,.52,1)', fill: 'forwards' }
        ));
        await Promise.allSettled(race.animations.map(animation => animation.finished));
        if (run !== race.run) return;
      }
      runners.forEach((runner, j) => { runner.style.transform = finish[j]; });
      race.animations.forEach(animation => animation.cancel());
      race.animations = [];
      race.tally.push(tian > king);
      renderRace();
    }
    race.running = false;
    renderRace();
  }
  function swap(a, b) {
    if (a === b) return;
    [race.order[a], race.order[b]] = [race.order[b], race.order[a]];
    runRace();
  }
  raceOrder.onclick = event => {
    const button = event.target.closest('[data-slot]');
    if (!button) return;
    const i = +button.dataset.slot;
    if (race.pick !== null && race.pick !== i) swap(race.pick, i);
    else { race.pick = race.pick === i ? null : i; renderRace(); }
  };
  // A horse card can go onto another card or straight into a race lane. Both have a data-slot number.
  const raceTracks = $('#race-tracks');
  const raceSlots = [raceOrder, raceTracks];
  const slotAt = node => node?.closest?.('#race-order [data-slot], #race-tracks [data-slot]');
  function markDropTarget(target) {
    raceSlots.forEach(area => $$('[data-slot]', area).forEach(slot => { slot.dataset.target = String(slot === target); }));
  }
  raceTracks.onclick = event => {
    const lane = slotAt(event.target);
    if (!lane || race.pick === null) return;
    const from = race.pick;
    if (from === +lane.dataset.slot) { race.pick = null; renderRace(); } else swap(from, +lane.dataset.slot);
  };
  let dragSlot = null;
  raceOrder.ondragstart = event => {
    const button = slotAt(event.target);
    if (!button) { event.preventDefault(); return; }
    dragSlot = +button.dataset.slot;
    event.dataTransfer.setData('text/plain', button.dataset.slot);
    event.dataTransfer.effectAllowed = 'move';
  };
  raceSlots.forEach(area => {
    area.ondragover = event => {
      const target = slotAt(event.target);
      if (dragSlot === null || !target) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
      markDropTarget(target);
    };
    area.ondrop = event => {
      const target = slotAt(event.target);
      if (dragSlot === null || !target) return;
      event.preventDefault();
      swap(dragSlot, +target.dataset.slot);
      dragSlot = null;
      markDropTarget(null);
    };
    area.ondragleave = event => {
      if (!area.contains(event.relatedTarget)) markDropTarget(null);
    };
  });
  raceOrder.ondragend = () => { dragSlot = null; markDropTarget(null); };
  let touchDrag = null;
  let lastDrag = null;
  raceOrder.addEventListener('click', event => {
    if (!lastDrag || event.detail === 0 || event.timeStamp - lastDrag.time > 350) return;
    if (event.target.closest('[data-slot]') !== lastDrag.origin) return;
    event.stopImmediatePropagation();
    lastDrag = null;
  }, true);
  raceOrder.addEventListener('pointerdown', event => {
    const button = slotAt(event.target);
    if (event.pointerType !== 'touch' || !event.isPrimary || !button) return;
    lastDrag = null;
    touchDrag = { origin: button, x: event.clientX, y: event.clientY, id: event.pointerId, dragging: false };
  });
  function endTouchDrag() {
    if (touchDrag) { touchDrag.origin.style.transform = ''; touchDrag.origin.classList.remove('gt-dragging'); }
    touchDrag = null;
    markDropTarget(null);
  }
  const targetAt = event => slotAt(document.elementFromPoint(event.clientX, event.clientY));
  raceOrder.addEventListener('pointermove', event => {
    if (touchDrag?.id !== event.pointerId) return;
    const dx = event.clientX - touchDrag.x, dy = event.clientY - touchDrag.y;
    if (Math.hypot(dx, dy) > 10) touchDrag.dragging = true;
    if (!touchDrag.dragging) return;
    touchDrag.origin.classList.add('gt-dragging');
    touchDrag.origin.style.transform = `translate(${dx}px, ${dy}px)`;
    markDropTarget(targetAt(event));
  });
  raceOrder.addEventListener('pointerup', event => {
    if (touchDrag?.id !== event.pointerId) return;
    const { origin, dragging } = touchDrag;
    const target = dragging && targetAt(event);
    endTouchDrag();
    if (target) swap(+origin.dataset.slot, +target.dataset.slot);
    if (dragging) lastDrag = { origin, time: event.timeStamp };
  });
  raceOrder.addEventListener('pointercancel', endTouchDrag);
  $('#race-run').onclick = runRace;
  $('#race-reset').onclick = () => {
    race.order = [0, 1, 2];
    race.matchTiers = false;
    runRace();
  };
  kingMode.onclick = () => {
    race.matchTiers = !race.matchTiers;
    runRace();
    $('#race').scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth' });
    $('#race-run').focus({ preventScroll: true });
  };
  reduced.addEventListener('change', () => { if (race.running) runRace(); });


  // Compare one player's scores while the other move stays fixed.
  const openingCells = { beach: 0, chores: 0, road: 3 };
  const matrix = { scene: 'beach', pick: openingCells.beach, reveal: false };
  const matrixNode = $('#matrix');
  const matrixPictures = {
    beach: '<path fill="currentColor" d="M9 27h45v23H9zm4-4 7-10h26l8 10z"/><path d="M19 26v22m26-22v22M29 15v8m9-8v8" stroke="#203944" stroke-width="3"/><circle cx="18" cy="51" r="6" fill="#203944"/><circle cx="47" cy="51" r="6" fill="#203944"/>',
    chores: '<path fill="currentColor" d="M13 25h38l-6 28H20z"/><path fill="none" stroke="currentColor" stroke-width="4" d="M21 26c0-22 22-22 22 0"/><path d="M25 32v13m7-13v13m7-13v13" stroke="#203944" stroke-width="3"/>',
    road: '<path fill="currentColor" d="M8 32l9-15h29l9 15v15H8z"/><path fill="#29434b" d="M18 31l5-10h18l5 10z"/><circle cx="18" cy="47" r="6" fill="#203944"/><circle cx="45" cy="47" r="6" fill="#203944"/>'
  };
  const matrixHeadings = {
    beach: t('Where should the ice cream carts park?', '冰淇淋车该停在哪里？'),
    chores: t('Two players share cleanup duty', '两个人一起收拾场地'),
    road: t('Two cars reach a one-lane road', '两辆车在窄路上相遇')
  };
  const matrixCaptions = {
    beach: t('The two carts meet at the pier. Move them by changing the selected box.', '两辆车在码头会合。换一个格子，就能改变停车地点。'),
    chores: t('Two baskets show who helps and who skips.', '看两个篮子分别落在哪边，就知道谁出力、谁不出力。'),
    road: t('Watch whether the drivers meet or one waits.', '看两辆车是否同时抢先，或有没有一方等待。')
  };
  const matrixMoved = t('The carts move to match the selected box.', '两辆车的位置随所选格子变化。');
  const matrixLabel = t('Payoff table in points', '以分为单位的收益表');
  const matrixSceneLabel = t('Game scenes', '游戏情境');
  const stableMessage = t('★ Neither player can gain by switching alone. This outcome is stable.', '★ 谁单独换选项都不能多得分。这组选择是稳定的。');
  function replies(scores, i) {
    return [scores[i][0] >= scores[i ^ 2][0], scores[i][1] >= scores[i ^ 1][1]];
  }
  function matrixResult(scene, i) {
    const [first, second] = replies(scene.scores, i);
    if (first && second) return stableMessage;
    const [a, b] = scene.scores[i];
    const row = t(`Switch rows to go from ${a} to ${scene.scores[i ^ 2][0]} points.`, `换一行，你的分数会从 ${a} 分升到 ${scene.scores[i ^ 2][0]} 分。`);
    const col = t(`Your partner can switch columns to go from ${b} to ${scene.scores[i ^ 1][1]} points.`, `搭档换一列，分数会从 ${b} 分升到 ${scene.scores[i ^ 1][1]} 分。`);
    return first ? col : second ? row : t(`${row.en} ${col.en}`, `${row.zh}${col.zh}`);
  }
  function matrixCellLabel(scene, i) {
    const [a, b] = scene.scores[i];
    return t(
      `You choose ${scene.choices[i >> 1].en.toLowerCase()}. Your partner chooses ${scene.choices[i % 2].en.toLowerCase()}. Scores: ${a}, ${b}.`,
      `你选${scene.choices[i >> 1].zh}。搭档选${scene.choices[i % 2].zh}。得分：${a}，${b}。`
    );
  }
  function matrixPair(a, b) {
    return t(`${a}·${b}`, `${a}·${b}`);
  }
  function renderMatrix(move = false) {
    const scene = scenes[matrix.scene];
    const picture = $('#matrix-picture');
    const places = [matrix.pick >> 1, matrix.pick % 2];
    const previousFocus = document.activeElement?.dataset.cell;
    picture.dataset.scene = matrix.scene;
    picture.innerHTML = scene.choices.map((choice, i) => `<div class="gt-place"><div>${places.map((place, j) => place === i ? `<svg class="gt-piece" data-moved="${move}" style="color:var(--gt-${j ? 'mint' : 'gold'})" viewBox="0 0 64 64">${matrixPictures[matrix.scene]}</svg>` : '').join('')}</div><b>${L(remember(choice))}</b></div>`).join('');
    const boardCaption = matrix.scene === 'beach' && matrix.pick !== 0
      ? matrixMoved
      : matrixCaptions[matrix.scene];
    put('matrix-heading', matrixHeadings[matrix.scene]);
    put('matrix-caption', boardCaption);
    put('matrix-story', remember(scene.story));
    put('matrix-insight', remember(scene.insight));
    $('#matrix-insight').hidden = !matrix.reveal;
    matrixNode.setAttribute('aria-label', L(matrixLabel));
    const cells = scene.scores.map(([a, b], i) => {
      const [first, second] = replies(scene.scores, i);
      const selected = matrix.pick === i;
      const stable = first && second;
      const marked = stable && (selected || matrix.reveal);
      const arrows = marked ? '★' : selected ? `${first ? '' : i & 2 ? '↑' : '↓'}${second ? '' : i & 1 ? '←' : '→'}` : '';
      const label = matrixCellLabel(scene, i);
      const fullLabel = marked ? t(`${label.en} ${stableMessage.en}`, `${label.zh}${stableMessage.zh}`) : label;
      return `<td><button class="gt-button gt-cell" type="button" data-cell="${i}" data-stable="${marked}" aria-pressed="${selected}" aria-label="${L(fullLabel)}"><b class="${selected && first ? 'gt-best-first' : ''}">${a}</b><span aria-hidden="true">·</span><b class="${selected && second ? 'gt-best-second' : ''}">${b}</b>${arrows ? `<span class="gt-marks" aria-hidden="true">${arrows}</span>` : ''}</button></td>`;
    });
    matrixNode.innerHTML = `<thead><tr><th scope="col">${L(remember(you))} ↓<br>${L(remember(partner))} →</th>${scene.choices.map(choice => `<th scope="col">${L(choice)}</th>`).join('')}</tr></thead><tbody>${scene.choices.map((choice, r) => `<tr><th scope="row">${L(choice)}</th>${cells.slice(r * 2, r * 2 + 2).join('')}</tr>`).join('')}</tbody>`;
    if (previousFocus !== undefined) $(`[data-cell="${previousFocus}"]`, matrixNode)?.focus({ preventScroll: true });
    put('matrix-result', matrixResult(scene, matrix.pick));
    pressed($('#matrix-reveal'), matrix.reveal);
    const sceneControls = $('#matrix-scenes');
    sceneControls.setAttribute('aria-label', L(matrixSceneLabel));
    $$('button', sceneControls).forEach(button => {
      button.textContent = L(remember(scenes[button.dataset.scene].name));
      pressed(button, button.dataset.scene === matrix.scene);
    });
  }
  matrixNode.onclick = event => {
    const button = event.target.closest('[data-cell]');
    if (!button) return;
    matrix.pick = +button.dataset.cell;
    renderMatrix(true);
  };
  $('#matrix-scenes').innerHTML = Object.keys(scenes).map(key => `<button class="gt-button" type="button" data-scene="${key}"></button>`).join('');
  $('#matrix-scenes').onclick = event => {
    const button = event.target.closest('[data-scene]');
    if (!button) return;
    matrix.scene = button.dataset.scene;
    matrix.pick = openingCells[matrix.scene];
    renderMatrix(true);
  };
  $('#matrix-reveal').onclick = () => { matrix.reveal = !matrix.reveal; renderMatrix(); };


  // The partner chooses from the history before seeing the student's current move.
  const trust = { bot: 'echo', history: [] };
  const trustStart = t('Both helping earns 3 each. Both skipping earns 1 each.', '一起出力各得 3 分。都不出力各得 1 分。');
  const trustMoves = [t('Helped', '出力了'), t('Skipped', '没出力')];
  const trustFinished = t('10 of 10 rounds played', '已玩完 10 轮');
  const trustDone = t('★ Ten rounds complete. Try the same partner with a different plan.', '★ 十轮结束。试着用另一套做法，和同一个搭档再玩一次。');
  const trustEmpty = t('Round ahead', '还没进行');
  const trustRound = n => t(`Round ${n} of 10`, `第 ${n} 轮，共 10 轮`);
  const trustHelp = n => t(`${n} ${n === 1 ? 'player helped' : 'players helped'}`, `${n} 人出力`);
  const trustReports = [
    t('You both helped. You each gain 3 points.', '你们都出力，各得 3 分。'),
    t('You helped and your partner skipped. You get 0 points, they get 5.', '你出力，搭档不出力。你得 0 分，搭档得 5 分。'),
    t('You skipped and your partner helped. You get 5 points, they get 0.', '你不出力，搭档出力。你得 5 分，搭档得 0 分。'),
    t('You both skipped. You each gain 1 point.', '你们都不出力，各得 1 分。')
  ];
  const trustReport = (i, done) => done ? t(`${trustReports[i].en} ${trustDone.en}`, `${trustReports[i].zh}${trustDone.zh}`) : trustReports[i];
  const trustBot = $('#trust-bot');
  trustBot.innerHTML = Object.keys(partners).map(key => `<option value="${key}"></option>`).join('');
  $('#trust-timeline').innerHTML = range(10).map(() => '<li></li>').join('');
  function renderTrust() {
    const n = trust.history.length;
    const totals = trust.history.reduce(([a, b], [y, p]) => {
      const [ya, pa] = GameTheory.chores[y * 2 + p];
      return [a + ya, b + pa];
    }, [0, 0]);
    const done = n === 10;
    const bot = partners[trust.bot];
    put('trust-name', remember(bot.name));
    put('trust-yours', pts(totals[0]));
    put('trust-theirs', pts(totals[1]));
    put('trust-round', done ? trustFinished : trustRound(n + 1));
    put('trust-rule', remember(bot.rule));
    $$('option', trustBot).forEach(option => { option.textContent = L(remember(partners[option.value].name)); });
    trustBot.value = trust.bot;
    $$('#trust-timeline li').forEach((tile, i) => {
      const played = trust.history[i];
      const helped = played ? 2 - played[0] - played[1] : null;
      tile.dataset.help = helped ?? '';
      tile.textContent = helped ?? '·';
      tile.setAttribute('aria-label', L(helped === null ? trustEmpty : trustHelp(helped)));
    });
    const last = trust.history.at(-1);
    put('trust-result', last ? trustReport(last[0] * 2 + last[1], done) : trustStart);
    put('trust-move-you', last ? trustMoves[last[0]] : null);
    put('trust-move-bot', last ? trustMoves[last[1]] : null);
    $$('#trust-actions button').forEach(button => { button.disabled = done; });
  }
  $('#trust-actions').onclick = event => {
    const button = event.target.closest('[data-trust]');
    if (!button || trust.history.length === 10) return;
    const hadFocus = document.activeElement === button;
    const move = partners[trust.bot].move(trust.history);
    trust.history.push([+button.dataset.trust, move]);
    renderTrust();
    if (trust.history.length === 10 && hadFocus) $('#trust-reset').focus({ preventScroll: true });
  };
  function resetTrust() { trust.history = []; renderTrust(); }
  $('#trust-reset').onclick = resetTrust;
  trustBot.onchange = () => { trust.bot = trustBot.value; resetTrust(); };

  // Pattern recognition uses transitions after the last throw, then overall frequency.
  const rps = { history: [], wins: [0, 0, 0], last: null, sample: null };
  const rpsIcons = ['rock', 'paper', 'scissors'];
  const rpsStart = t('Play a move. The robot learns from your earlier throws.', '先出一招。机器人会观察你出过的手势。');
  const rpsLimit = t('★ 30 throws complete. Restart to clear the robot’s memory.', '★ 已出拳 30 次。重开会清空机器人的记录。');
  const rpsPreview = t('Paper wraps rock. These sample throws are outside your score.', '布包住石头。图中是示例，不计入得分。');
  const rpsPlaying = t('Compare the last pair of throws.', '对照双方刚才的手势。');
  const rpsScores = [t('Wins', '胜'), t('Draws', '平'), t('Losses', '负')];
  const rpsVerdicts = [t('You win this round.', '这轮你赢了。'), t('It’s a draw.', '这轮打平。'), t('The robot wins this round.', '这轮机器人赢了。')];
  const rpsGuess = guess => t(`The robot expected ${throws[guess].en.toLowerCase()} based on earlier throws.`, `机器人根据之前的记录，猜你会出${throws[guess].zh}。`);
  const rpsFirst = t('The robot made a random first throw.', '机器人第一轮随机出拳。');
  const spinnerEven = t('Even mix. Every fixed counter breaks even on average.', '三等分时，哪种固定手势都无法获得长期优势。');
  const spinnerIdeal = (move, edge) => t(
    `${throws[move].en} is the best counter. It averages ${edge} more wins than losses per 12 throws.`,
    `最有利的手势是${throws[move].zh}。平均每 12 次，胜场比负场多 ${edge} 场。`
  );
  const rpsRange = $('#rps-range');
  const rpsSpinner = $('#rps-spinner');
  const counter = move => (move + 1) % 3;
  function resultIndex(player, bot) { return player === bot ? 1 : counter(bot) === player ? 0 : 2; }
  function reportDuel(record, done = false) {
    const [player, bot, guess] = record;
    const result = rpsVerdicts[resultIndex(player, bot)];
    const clue = guess === null ? rpsFirst : rpsGuess(guess);
    return done ? t(`${result.en} ${clue.en} ${rpsLimit.en}`, `${result.zh}${clue.zh}${rpsLimit.zh}`) : t(`${result.en} ${clue.en}`, `${result.zh}${clue.zh}`);
  }
  function predictedThrow(history) {
    if (!history.length) return null;
    const last = history.at(-1);
    const next = [0, 0, 0];
    const overall = [0, 0, 0];
    history.forEach((move, i) => {
      overall[move]++;
      if (i > 0 && history[i - 1] === last) next[move]++;
    });
    const counts = next.some(Boolean) ? next : overall;
    return counts.indexOf(Math.max(...counts));
  }
  function weightLabels(n, i) { return t(`${throws[i].en}: ${n} out of 12`, `${throws[i].zh}：占 ${n} 格，共 12 格`); }
  function sampleLabels(n, i) { return t(`${throws[i].en}: ${n} of 30`, `${throws[i].zh}：30 次中出了 ${n} 次`); }
  function rpsScore(n, i) { return t(`${rpsScores[i].en} ${n}`, `${rpsScores[i].zh} ${n} 场`); }
  function counterSummary(n, i) { return t(`${rpsScores[i].en} for the robot: ${n}`, `机器人${rpsScores[i].zh} ${n} 场`); }
  const sampleCounter = move => t(`The robot used only ${throws[move].en.toLowerCase()} for this sample.`, `这组试验里，机器人每次都出${throws[move].zh}。`);
  $('#rps-moves').innerHTML = rpsIcons.map((name, i) => `<button class="gt-button" type="button" data-throw="${i}">${icon(name)}<span></span></button>`).join('');
  function renderRps(animate = false) {
    const end = rps.history.length === 30;
    $$('#rps-moves button').forEach((button, i) => {
      $('span', button).textContent = L(remember(throws[i]));
      button.disabled = end;
    });
    ['rps-yours', 'rps-theirs'].forEach((id, i) => {
      const box = $(`#${id}`);
      const move = rps.last?.[i] ?? i;
      delete box.dataset.animate;
      box.innerHTML = `${icon(rpsIcons[move])}<span>${L(remember(throws[move]))}</span>`;
      if (animate) box.dataset.animate = 'true';
    });
    $('#rps-score').innerHTML = rps.wins.map((n, i) => `<p data-read-live aria-label="${L(rpsScore(n, i))}">${L(rpsScores[i])}<b>${n}</b></p>`).join('');
    put('rps-result', rps.last ? reportDuel(rps.last, end) : rpsStart);
    put('rps-caption', rps.last ? rpsPlaying : rpsPreview);
  }
  $('#rps-moves').onclick = event => {
    const button = event.target.closest('[data-throw]');
    if (!button || rps.history.length >= 30) return;
    const hadFocus = document.activeElement === button;
    const move = +button.dataset.throw;
    const guess = predictedThrow(rps.history);
    const bot = guess === null ? Math.floor(Math.random() * 3) : counter(guess);
    rps.last = [move, bot, guess];
    rps.wins[resultIndex(move, bot)]++;
    rps.history.push(move);
    renderRps(true);
    if (rps.history.length === 30 && hadFocus) $('#rps-reset').focus({ preventScroll: true });
  };
  $('#rps-reset').onclick = () => {
    Object.assign(rps, { history: [], wins: [0, 0, 0], last: null, sample: null });
    rpsRange.value = 8;
    renderRps();
    renderMix();
  };
  function mix(rock) {
    const paper = Math.ceil((12 - rock) / 2);
    const weights = [rock, paper, 12 - rock - paper];
    const edges = range(3).map(move => weights[(move + 2) % 3] - weights[counter(move)]);
    const edge = Math.max(...edges);
    return { weights, edge, best: edges.indexOf(edge) };
  }
  function renderMix() {
    const { weights, edge, best } = mix(+rpsRange.value);
    const [r, p] = weights;
    const a = r * 30, b = (r + p) * 30;
    rpsSpinner.style.background = `conic-gradient(#e9a46e 0deg ${a}deg, #e8d39d ${a}deg ${b}deg, #76ccb5 ${b}deg 360deg)`;
    rpsRange.setAttribute('aria-valuetext', L(weightLabels(r, 0)));
    $('#mix-weights').innerHTML = weights.map((n, i) => `<p>${icon(rpsIcons[i])}<b>${L(weightLabels(n, i))}</b></p>`).join('');
    put('rps-edge', edge ? spinnerIdeal(best, edge) : spinnerEven);
    const sample = rps.sample;
    $('#mix-result').hidden = !sample;
    if (sample) {
      const { draws, outcomes, robot } = sample;
      $('#mix-tally').innerHTML = draws.map((n, i) => `<p data-read-live>${L(sampleLabels(n, i))}</p>`).join('');
      $('#mix-outcome').innerHTML = `<p>${L(sampleCounter(robot))}</p>${outcomes.map((n, i) => `<p data-read-live>${L(counterSummary(n, i))}</p>`).join('')}`;
    }
  }
  rpsRange.oninput = () => { rps.sample = null; renderMix(); };
  $('#rps-balance').onclick = () => { rpsRange.value = 4; rpsRange.oninput(); };
  $('#rps-spin').onclick = () => {
    const { weights, best } = mix(+rpsRange.value);
    const draws = [0, 0, 0];
    const outcomes = [0, 0, 0];
    for (let trial = 0; trial < 30; trial++) {
      const slice = Math.floor(Math.random() * 12);
      const move = slice < weights[0] ? 0 : slice < weights[0] + weights[1] ? 1 : 2;
      draws[move]++;
      outcomes[resultIndex(best, move)]++;
    }
    rps.sample = { draws, outcomes, robot: best };
    renderMix();
    delete rpsSpinner.dataset.animate;
    requestAnimationFrame(() => requestAnimationFrame(() => { rpsSpinner.dataset.animate = 'true'; }));
  };

  // Harvest comes first, then one new fish per surviving pair, up to capacity.
  const pond = { rule: 'open', population: 12, season: 0, totals: [0, 0, 0], last: null, refilled: false };
  const pondReady = t('The pond starts full. Make your first catch.', '鱼塘一开始是满的。试试第一次捕鱼。');
  const pondReset = t('Pond refilled. See how long your new plan lasts.', '鱼塘补满了。看看你的新办法能撑多久。');
  const pondEmpty = t('The pond is empty. With no fish left, none can grow back.', '鱼塘空了。没有亲鱼，鱼群就无法恢复。');
  const pondWin = t('★ Six seasons complete. The pond survived and every household caught fish.', '★ 六季结束。鱼塘还有鱼，三户也都捕到了鱼。');
  const pondClose = t('The pond survived. Try a rule that also gives every household a catch.', '鱼塘保住了。试试让每户都能捕鱼的规则。');
  const pondLive = t('Compare the catch with how many fish grew back.', '比较一下捕走的鱼和新长出来的鱼。');
  const pondNames = [text('Your household', '你家'), text('Household B', '第二户'), text('Household C', '第三户')];
  const pondStats = [t('All caught', '三户共捕到'), t('After catch', '捕后剩余'), t('New fish', '新增')];
  const catchLabel = n => t(`Plan to catch ${fish(n).en}`, `计划捕 ${fish(n).zh}`);
  const ruleLabel = t('Fishing rules', '捕鱼规则');
  const season = n => t(`Seasons played: ${n} of 6`, `已过 ${n} 季，共 6 季`);
  const turnLabel = i => t(`${pondNames[i].en} fishes next.`, `下一季由${pondNames[i].zh}捕鱼。`);
  const statLabel = (stat, n) => t(`${stat.en}: ${fish(n).en}`, `${stat.zh}：${fish(n).zh}`);
  const pondRules = $('#pond-rules');
  pondRules.innerHTML = Object.keys(fishing).map(key => `<button class="gt-button" type="button" data-rule="${key}"></button>`).join('');
  $('#pond-water').innerHTML = [[13, 23], [40, 19], [21, 63], [66, 35], [86, 21], [76, 69], [53, 54], [37, 85], [90, 51], [10, 88], [62, 84], [42, 40]].map(([x, y], i) => `<svg viewBox="0 0 54 30" style="left:${x}%;top:${y}%;--direction:${i % 3 ? 1 : -1}" focusable="false"><use href="#gt-fish"></use></svg>`).join('');
  function renderPond() {
    const { rule, population, totals, last } = pond;
    const done = pond.season === 6;
    let message = pond.refilled ? pondReset : pondReady;
    if (last) message = pondLive;
    if (done) message = totals.every(Boolean) ? pondWin : pondClose;
    if (!population) message = pondEmpty;
    const baseRule = remember(fishing[rule].rule);
    const next = turnLabel(pond.season % 3);
    const shownRule = rule === 'turns' && !done ? t(`${baseRule.en} ${next.en}`, `${baseRule.zh}${next.zh}`) : baseRule;
    put('pond-count', fish(population));
    put('pond-season', season(pond.season));
    put('pond-result', message);
    put('pond-rule', shownRule);
    $$('#pond-water svg').forEach((el, i) => { el.dataset.present = String(i < population); });
    $('#pond-catches').hidden = rule !== 'open';
    $$('#pond-catches [data-catch]').forEach(button => {
      button.setAttribute('aria-label', L(catchLabel(+button.dataset.catch)));
      button.disabled = done || !population;
    });
    $('#pond-next').hidden = rule === 'open';
    $('#pond-next').disabled = done || !population;
    const stats = $('#pond-stats');
    stats.hidden = !last;
    if (last) {
      const values = [last.caught.reduce((a, b) => a + b, 0), last.left, last.grew];
      stats.innerHTML = pondStats.map((label, i) => `<div><dt>${L(label)}</dt><dd aria-label="${L(statLabel(label, values[i]))}">${values[i]}</dd></div>`).join('');
    }
    $('#pond-ledger').innerHTML = pondNames.map((name, i) => `<div><dt>${L(name)}</dt><dd aria-label="${L(statLabel(name, totals[i]))}">${totals[i]}</dd></div>`).join('');
    pondRules.setAttribute('aria-label', L(ruleLabel));
    $$('button', pondRules).forEach(button => {
      button.textContent = L(remember(fishing[button.dataset.rule].name));
      pressed(button, button.dataset.rule === rule);
    });
  }
  function resetPond(rule = pond.rule) {
    Object.assign(pond, { rule, population: 12, season: 0, totals: [0, 0, 0], last: null, refilled: true });
    renderPond();
  }
  function playSeason(amount) {
    if (pond.season >= 6 || !pond.population) return;
    const opportunity = pond.season % 3;
    const wish = pond.rule === 'open' ? [amount, 2, 2] : pond.rule === 'quota' ? [1, 1, 1] : range(3).map(i => i === opportunity ? 3 : 0);
    let left = pond.population;
    const caught = [0, 0, 0];
    for (let ticket = 0; ticket < 3 && left; ticket++) {
      for (let offset = 0; offset < 3 && left; offset++) {
        const house = (opportunity + offset) % 3;
        if (caught[house] < wish[house]) { caught[house]++; left--; }
      }
    }
    const grew = Math.min(12 - left, Math.floor(left / 2));
    const before = pond.population;
    pond.population = left + grew;
    pond.season++;
    pond.totals = pond.totals.map((total, i) => total + caught[i]);
    pond.last = { caught, left, grew };
    renderPond();
    if (reduced.matches || !Element.prototype.animate) return;
    $$('#pond-water svg').slice(left, Math.min(before, pond.population)).forEach(node => {
      node.getAnimations().forEach(animation => animation.cancel());
      node.animate([{ opacity: 1 }, { opacity: .14, offset: .32 }, { opacity: 1 }], { duration: 470, easing: 'ease-out' });
    });
  }
  $('#pond-actions').onclick = event => {
    const button = event.target.closest('button');
    if (!button) return;
    const hadFocus = document.activeElement === button;
    playSeason(+button.dataset.catch || 0);
    if (button.disabled && hadFocus) $('#pond-reset').focus({ preventScroll: true });
  };
  $('#pond-reset').onclick = () => resetPond();
  pondRules.onclick = event => {
    const button = event.target.closest('[data-rule]');
    if (button && button.dataset.rule !== pond.rule) resetPond(button.dataset.rule);
  };

  const enrichment = t('Game theory', '博弈论');
  const voiceLabel = t('Read-aloud voice', '朗读声音');
  Lab.onLang(() => {
    const footer = $('.lab-footer > p');
    if (footer) footer.textContent = L;
    const voice = $('.lab-voice');
    if (voice) {
      voice.title = L(voiceLabel);
      voice.setAttribute('aria-label', L(voiceLabel));
    }
    renderRace();
    renderMatrix();
    renderTrust();
    renderRps();
    renderMix();
    renderPond();
  });

  const gallery = $('#gt-videos');
  const galleryTitle = t('Videos on game theory', '博弈论视频');
  const gallerySubtitle = t('English videos. Look for the choice each player makes.', '英语视频。留意每位玩家怎样选择。');
  const playVideo = t('Play video', '播放视频');
  const dialog = $('#gt-video-dialog');
  const player = $('#gt-video-player');
  const watch = $('#gt-video-watch');
  let activeVideo = null;
  let videoOpener = null;
  function videoDetails() {
    put('gt-video-name', activeVideo);
    const frame = $('iframe', player);
    if (frame) frame.title = L(activeVideo);
  }
  function wireVideoCards() {
    $$('.lp-card', gallery).forEach((card, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'gt-video-play';
      button.setAttribute('aria-label', L(t(
        `${playVideo.en}: ${videos[i].en}`, `${playVideo.zh}：${videos[i].zh}`
      )));
      $('.lp-imgwrap', card).append(button);
      // The shared card's lightbox delegate uses this attribute.
      card.removeAttribute('data-lp-id');
      card.removeAttribute('title');
      button.onclick = () => {
        activeVideo = videos[i];
        videoOpener = i;
        watch.href = `https://www.youtube.com/watch?v=${activeVideo.yt}`;
        if (location.protocol !== 'file:') {
          const frame = document.createElement('iframe');
          frame.src = `https://www.youtube-nocookie.com/embed/${activeVideo.yt}?rel=0&autoplay=1&playsinline=1`;
          frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
          frame.referrerPolicy = 'strict-origin-when-cross-origin';
          player.replaceChildren(frame);
        }
        videoDetails();
        dialog.showModal();
      };
    });
  }
  dialog.addEventListener('close', () => {
    player.replaceChildren();
    activeVideo = null;
    $$('.gt-video-play', gallery)[videoOpener]?.focus({ preventScroll: true });
  });
  LabPhotos.render(gallery, videos, { title: galleryTitle, sub: gallerySubtitle });
  wireVideoCards();
  new MutationObserver(() => {
    // The shared gallery has just redrawn its cards in the new language.
    wireVideoCards();
    if (activeVideo) videoDetails();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  const quizNode = $('#gt-quiz');
  Lab.quiz(quizNode, quiz, { count: quiz.length });
  const quizQuestion = $('.qtext', quizNode);
  const quizNext = $('.qnext', quizNode);
  quizQuestion.tabIndex = -1;
  $('.feedback', quizNode).setAttribute('role', 'status');
  quizNode.addEventListener('click', event => {
    if (event.target.closest('.opt:disabled')) quizNext.focus({ preventScroll: true });
    if (event.target === quizNext) quizQuestion.focus({ preventScroll: true });
  });

  // Entrance previews are brief and only run on the first visit to each stage.
  if ('IntersectionObserver' in window) {
    const previews = new IntersectionObserver(entries => {
      entries.filter(entry => entry.isIntersecting).forEach(({ target }) => {
        target.classList.add('gt-arrived');
        previews.unobserve(target);
      });
    }, { threshold: .24 });
    $$('.gt-matrix-picture, .gt-portraits, .gt-rps-duel, .gt-water').forEach(stage => previews.observe(stage));
  }
  Lab.ready(() => {
    const start = () => { if (!race.run) runRace(); };
    if (reduced.matches || !('IntersectionObserver' in window)) start();
    else {
      const raceIntro = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          raceIntro.disconnect();
          start();
        }
      }, { threshold: .2 });
      raceIntro.observe($('#race-tracks'));
    }
  });

  // Register authored labels, including unopened exhibits.
  range(3).forEach(i => {
    round(i);
    horses.forEach((_, j) => {
      horseAt(i, j);
      raceOwners.forEach(racer => raceLine(racer, j));
    });
    trustHelp(i); rpsGuess(i); sampleCounter(i); turnLabel(i);
  });
  Object.values(scenes).forEach(scene => {
    [scene.name, scene.story, scene.insight, ...scene.choices].forEach(remember);
    scene.scores.forEach(([a,b], i) => {
      matrixPair(a,b);
      const label = matrixCellLabel(scene, i);
      matrixResult(scene, i);
      if (replies(scene.scores, i).every(Boolean)) t(`${label.en} ${stableMessage.en}`, `${label.zh}${stableMessage.zh}`);
    });
  });
  Object.values(partners).forEach(({ name, rule }) => { remember(name); remember(rule); });
  range(4).forEach(i => { trustReport(i, true); catchLabel(i); });
  range(3).forEach(move => range(3).forEach(bot => {
    [false, true].forEach(done => {
      reportDuel([move, bot, null], done);
      reportDuel([move, bot, (bot + 2) % 3], done);
    });
  }));
  Object.values(fishing).forEach(({ name, rule }) => { remember(name); remember(rule); });
  pondNames.forEach((name, i) => {
    remember(name);
    t(`${fishing.turns.rule.en} ${turnLabel(i).en}`, `${fishing.turns.rule.zh}${turnLabel(i).zh}`);
  });
  videos.forEach(video => {
    remember(video);
    t(`${playVideo.en}: ${video.en}`, `${playVideo.zh}：${video.zh}`);
    t(`Video: ${video.credit} · YouTube · source`, `视频：${video.credit} · YouTube · 来源`);
  });
  t('Watch on YouTube ↗', '在 YouTube 观看 ↗');
  const { right, wrong, nextQ, again, q: quizCounter, done: quizDone } = Lab.UI;
  [right, nextQ, again].forEach(remember);
  const quizTexts = quiz.flatMap(({ q, options, answer, explain }) => [
    q, ...options, explain,
    t(wrong.en + options[answer].en, wrong.zh + options[answer].zh)
  ]);
  const quizFill = (label, key, n) => text(label.en.replace(key, n), label.zh.replace(key, n));
  range(quiz.length).forEach(i => remember(quizFill(quizFill(quizCounter, '{t}', quiz.length), '{n}', i + 1)));
  range(quiz.length + 1).forEach(n => remember(quizFill(quizFill(quizDone, '{t}', quiz.length), '{s}', n)));
  // Later moves also call t() to build live scores. Keep them out of the list.
  const fixedRows = pairs([...rows.values()]);
  Lab.readAll(() => fixedRows);
  if (Lab.collectAll) Lab.registerPool(pairs(quizTexts));
})();
