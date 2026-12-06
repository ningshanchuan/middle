(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const bilingual = (en, zh) => ({ en, zh });
  const speechRows = pairs => pairs.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']])
    .flatMap(row => row[0].includes('★ ') ? [row, [row[0].replaceAll('★ ', ''), row[1]]] : [row]);
  const count = value => value.toLocaleString('en-US');
  const randomFrom = items => items[Math.floor(Math.random() * items.length)];
  const focus = element => element.focus();
  const doors = [0, 1, 2];

  const doorMessages = {
    start: bilingual('Find the car. Pick any door.', '找汽车。先任选一扇门。'),
    choose: bilingual('The host revealed a goat. Stick with your door or try the other one?', '主持人打开了山羊门。你要保留原选，还是换门？'),
    won: bilingual('★ You found the car! Can your strategy win more rounds?', '★ 找到汽车了！你的选法能赢更多局吗？'),
    lost: bilingual('A goat this time. Try another round, or test both strategies.', '这次是山羊。再玩一局，或者比较两种选法。'),
    first: bilingual('Stay', '保留原选'),
    host: bilingual('Host shows a goat', '主持人打开山羊门'),
    other: bilingual('Switch', '换门'),
    prize: bilingual('Car', '汽车'),
    goat: bilingual('Goat', '山羊'),
    yourCar: bilingual('Your pick · car', '你的选择 · 汽车'),
    yourGoat: bilingual('Your pick · goat', '你的选择 · 山羊'),
    rightGuess: bilingual('★ Your prediction leads in this batch.', '★ 这批结果和你猜的一样。'),
    otherLeads: bilingual('The other strategy leads in this batch.', '这一批里，另一种选法赢得更多。'),
    tie: bilingual('Both strategies tied in this batch.', '这一批里，两种选法打平了。')
  };
  const doorNames = doors.map(i => bilingual('Door ' + (i + 1), (i + 1) + ' 号门'));
  const batchSizes = [30, 10000];
  const roundHeading = size => bilingual(count(size) + ' simulated rounds.', '模拟了 ' + count(size) + ' 局。');
  function tally(wins, trials) {
    const percent = (100 * wins / trials).toFixed(1);
    return bilingual(count(wins) + ' wins (' + percent + '%)', count(wins) + ' 局获胜（' + percent + '%）');
  }

  function deal(first) {
    const car = randomFrom(doors);
    const open = randomFrom(doors.filter(door => door !== first && door !== car));
    const other = doors.find(door => door !== first && door !== open);
    return { first, car, open, other, final: null };
  }

  function mountMonty() {
    let round = null;
    let played = false;
    let prediction = null;
    let trials = 0;
    let stayWins = 0;
    const buttons = $$('.game-door');
    const again = $('#new-round');
    const guesses = $$('[data-strategy]');

    function renderRound() {
      const complete = round?.final != null;
      buttons.forEach((button, index) => {
        const isOpen = complete || round?.open === index;
        const isCar = isOpen && round.car === index;
        const isFirst = round?.first === index;
        const isFinal = round?.final === index;
        const name = L(doorNames[index]);
        let caption = name;
        if (complete) {
          caption = L(isFinal ? (isCar ? doorMessages.yourCar : doorMessages.yourGoat)
            : (isCar ? doorMessages.prize : doorMessages.goat));
        } else if (round) {
          caption = L(isFirst ? doorMessages.first : isOpen ? doorMessages.host : doorMessages.other);
        }
        button.classList.toggle('is-open', isOpen);
        button.classList.toggle('is-prize', isCar);
        button.classList.toggle('is-picked', isFirst && !complete);
        button.classList.toggle('is-final', isFinal);
        button.disabled = isOpen;
        button.setAttribute('aria-label', caption === name ? name : name + ' · ' + caption);
        $('.door-caption', button).textContent = caption;
        $('.door-number', button).textContent = isOpen ? (isCar ? '🚗' : '🐐') : index + 1;
      });
      $('#host-rule').hidden = !round || complete;
      again.hidden = !complete;
      $('#monty-batch').hidden = $('#monty-why').hidden = !played;
      const message = complete ? (round.final === round.car ? doorMessages.won : doorMessages.lost)
        : round ? doorMessages.choose : doorMessages.start;
      $('#monty-note').textContent = L(message);
    }

    function finish(door) {
      round.final = door;
      played = true;
      renderRound();
      focus(again);
    }

    function renderTrials() {
      guesses.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.strategy === prediction)));
      $('#trial-actions').hidden = !prediction;
      $('#trial-results').hidden = !trials;
      if (!trials) return;
      const switchWins = trials - stayWins;
      const winner = stayWins > switchWins ? 'stay' : 'switch';
      const result = stayWins === switchWins ? doorMessages.tie
        : prediction === winner ? doorMessages.rightGuess : doorMessages.otherLeads;
      $('#trial-summary').textContent = L(roundHeading(trials)) + ' ' + L(result);
      for (const [id, wins] of [['stay', stayWins], ['switch', switchWins]]) {
        $('#' + id + '-tally').textContent = L(tally(wins, trials));
        $('#' + id + '-bar').style.width = 100 * wins / trials + '%';
      }
    }

    buttons.forEach((button, index) => button.addEventListener('click', () => {
      if (round) {
        finish(index);
        return;
      }
      round = deal(index);
      renderRound();
    }));
    again.addEventListener('click', () => {
      round = null;
      renderRound();
      focus(buttons[0]);
    });
    guesses.forEach(button => button.addEventListener('click', () => {
      prediction = button.dataset.strategy;
      trials = 0;
      renderTrials();
    }));
    $$('[data-run]').forEach(button => button.addEventListener('click', () => {
      trials = Number(button.dataset.run);
      stayWins = 0;
      // Each draw compares both strategies with Door 1 as the first pick.
      for (let i = 0; i < trials; i++) {
        if (randomFrom(doors) === 0) stayWins++;
      }
      renderTrials();
    }));
    Lab.onLang(() => { renderRound(); renderTrials(); });
    Lab.readAll(() => {
      if (!trials) return [];
      return speechRows([
        [doorMessages.first, tally(stayWins, trials)],
        [doorMessages.other, tally(trials - stayWins, trials)]
      ].flatMap(([label, result]) => [
        result, bilingual(label.en + ' ' + result.en, label.zh + ' ' + result.zh)
      ]));
    });
  }

  const roomLimit = 60;
  const dateReader = new Intl.DateTimeFormat('en', { month: 'long', day: 'numeric', timeZone: 'UTC' });
  const calendar = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
    .flatMap((length, month) => Array.from({ length }, (_, day) => ({
      tile: (month + 1) + '/' + (day + 1),
      spoken: bilingual(dateReader.format(Date.UTC(2025, month, day + 1)), (month + 1) + ' 月 ' + (day + 1) + ' 日')
    })));
  const birthdayMessages = {
    empty: bilingual('Imagine a game night in Shanghai or Seattle. Invite the first guest.', '想象一场在上海或西雅图举办的游戏之夜。请进第一位客人。'),
    clear: bilingual('All the dates are different so far.', '目前大家的生日都不同。'),
    match: bilingual('★ A match! Look for the starred dates.', '★ 找到了！看看带星号的生日。'),
    mark: bilingual('Shared birthday', '同一天生日'),
    above: bilingual('★ You called it! At 23 guests, the chance just passes half.', '★ 猜对了！23 人时，概率刚超过一半。'),
    below: bilingual('Surprise! At 23 guests, the chance just passes half.', '出乎意料吧！23 人时，概率刚超过一半。'),
    threshold: bilingual('22 guests: 47.57%. 23 guests: 50.73%.', '22 人时是 47.57%。23 人时是 50.73%。'),
    full: bilingual('The room is full at 60 guests. Try a new party.', '60 位客人坐满了。可以再开一场派对。')
  };
  const birthdayProbabilities = [0];
  for (let n = 1, allDifferent = 1; n <= roomLimit; n++) {
    allDifferent *= (calendar.length - n + 1) / calendar.length;
    birthdayProbabilities.push(1 - allDifferent);
  }
  const birthdayChance = n => {
    const p = (100 * birthdayProbabilities[n]).toFixed(2);
    return bilingual(n + (n === 1 ? ' guest' : ' guests') + ' · ' + p + '% chance of a match', n + ' 位客人 · 同一天生日的概率 ' + p + '%');
  };
  const birthdayPairs = n => {
    const pairs = n * (n - 1) / 2;
    return bilingual(count(pairs) + (pairs === 1 ? ' possible pair' : ' possible pairs'), '可以组成 ' + count(pairs) + ' 对');
  };

  function mountBirthdays() {
    const people = [];
    let prediction = null;
    const room = $('#birthday-tiles');
    const add = $('#add-person');
    const reset = $('#clear-room');
    const x = n => 1 + n * 298 / roomLimit;
    const y = chance => 123 - chance * 122;
    const trace = birthdayProbabilities.map((p, n) => x(n) + ' ' + y(p)).join(' L');
    $('#birthday-curve').setAttribute('d', 'M' + trace);
    $('#birthday-area').setAttribute('d', 'M' + trace + ' L299 123 Z');

    function render(newFrom = people.length) {
      const n = people.length;
      const counts = new Map();
      for (const day of people) counts.set(day, (counts.get(day) || 0) + 1);
      const hasMatch = counts.size < n;
      room.replaceChildren(...people.map((day, index) => {
        const date = calendar[day];
        const tile = document.createElement('li');
        const match = counts.get(day) > 1;
        tile.classList.toggle('match', match);
        tile.classList.toggle('new-person', index >= newFrom);
        tile.textContent = (match ? '★ ' : '') + date.tile;
        tile.setAttribute('aria-label', L(date.spoken) + (match ? ' · ' + L(birthdayMessages.mark) : ''));
        return tile;
      }));
      room.hidden = reset.hidden = n === 0;
      const status = n === 0 ? birthdayMessages.empty : hasMatch ? birthdayMessages.match : birthdayMessages.clear;
      $('#birthday-note').textContent = L(status) + (n === roomLimit ? ' ' + L(birthdayMessages.full) : '');
      $('#birthday-guess').hidden = n === 0 || !!prediction;
      $('#birthday-result').hidden = $('#birthday-why').hidden = !prediction;
      if (prediction) {
        $('#birthday-reveal').textContent = L(birthdayMessages[prediction]) + ' ' + L(birthdayMessages.threshold);
      }
      $('#birthday-pairs').textContent = L(birthdayPairs(n));
      $('#birthday-chance').textContent = L(birthdayChance(n));
      $('#birthday-dot').setAttribute('cx', x(n));
      $('#birthday-dot').setAttribute('cy', y(birthdayProbabilities[n]));
      add.disabled = n >= (prediction ? roomLimit : 22);
    }

    function fill(target) {
      const previousSize = people.length;
      while (people.length < target) people.push(Math.floor(Math.random() * calendar.length));
      render(previousSize);
    }

    add.addEventListener('click', () => {
      fill(people.length + 1);
      if (add.disabled) focus(prediction ? reset : $('[data-birthday-guess]'));
    });
    $$('[data-birthday-guess]').forEach(button => button.addEventListener('click', () => {
      prediction = button.dataset.birthdayGuess;
      fill(23);
      focus($('#birthday-reveal'));
    }));
    $('#birthday-reveal').tabIndex = -1;
    reset.addEventListener('click', () => {
      people.length = 0;
      prediction = null;
      $('#birthday-why').open = false;
      render();
      focus(add);
    });
    Lab.onLang(() => render());
  }

  const raceChecks = 6;
  const raceMessages = {
    start: bilingual('The tortoise is eight meters ahead. Will the runner catch up?', '乌龟领先 8 米。跑得快的人能追上吗？'),
    first: bilingual('Four seconds later, the tortoise is still ahead.', '4 秒后，乌龟仍在前面。'),
    last: bilingual('The gap keeps halving. What happens at eight seconds?', '差距一直减半。到了第 8 秒会怎样？'),
    catch: bilingual('★ Caught! Both racers reach 16 meters at exactly 8 seconds.', '★ 追上了！正好 8 秒，两位选手都到达 16 米处。'),
    surprise: bilingual('Surprise! After 8 seconds, both racers reach the same spot, 16 meters from the start.', '出乎意料吧！正好 8 秒，两位选手都到达 16 米处。')
  };
  const legTime = step => 8 / 2 ** step;
  const raceLeg = step => {
    const duration = legTime(step);
    return bilingual('This leg took ' + duration + (duration === 1 ? ' second.' : ' seconds.'), '这一段用了 ' + duration + ' 秒。');
  };
  const raceClock = gap => bilingual('Time: ' + (8 - gap) + ' s · Gap: ' + gap + ' m', '用时 ' + (8 - gap) + ' 秒 · 相距 ' + gap + ' 米');

  function mountRace() {
    let step = 0;
    let prediction = null;
    let caught = false;
    const next = $('#race-step');
    const jump = $('#race-catch');
    const reset = $('#race-reset');

    function render() {
      const gap = caught ? 0 : legTime(step);
      const time = 8 - gap;
      $('#race-time').textContent = L(raceClock(gap));
      $('#achilles-lane').style.setProperty('--progress', time / 8);
      $('#tortoise-lane').style.setProperty('--progress', (8 + time) / 16);
      const slices = Array.from({ length: caught ? raceChecks + 1 : step }, (_, i) => {
        const slice = document.createElement('i');
        slice.style.setProperty('--slice', 100 / 2 ** Math.min(i + 1, raceChecks) + '%');
        return slice;
      });
      $('#race-slices').replaceChildren(...slices);
      const note = caught ? L(prediction === 'catch' ? raceMessages.catch : raceMessages.surprise)
        : step === 0 ? L(raceMessages.start)
        : step === 1 ? L(raceMessages.first)
        : L(raceLeg(step)) + (step === raceChecks ? ' ' + L(raceMessages.last) : '');
      $('#race-note').textContent = note;
      $('#race-guess').hidden = !!step;
      $('#race-actions').hidden = $('#race-clock').hidden = !step;
      next.hidden = caught || step === raceChecks;
      jump.hidden = caught || step < 3;
      $('#race-why').hidden = !caught;
    }

    $$('[data-race-guess]').forEach(button => button.addEventListener('click', () => {
      prediction = button.dataset.raceGuess;
      step = 1;
      render();
      focus(next);
    }));
    next.addEventListener('click', () => {
      step++;
      render();
      if (next.hidden) focus(jump);
    });
    jump.addEventListener('click', () => {
      caught = true;
      render();
      focus(reset);
    });
    reset.addEventListener('click', () => {
      step = 0;
      caught = false;
      $('#race-why').open = false;
      render();
      focus($('[data-race-guess]'));
    });
    Lab.onLang(render);
  }

  const distances = [
    { title: bilingual('Near', '近投'), amberRate: 90, blueRate: 80 },
    { title: bilingual('Far', '远投'), amberRate: 40, blueRate: 30 }
  ];
  const teamMessages = {
    amber: bilingual('Amber now leads both overall and at each distance.', '琥珀队现在总命中率领先，近投和远投也领先。'),
    blue: bilingual('Blue leads overall. Amber still leads at both distances.', '蓝队总命中率领先。琥珀队的近投和远投依然领先。'),
    tie: bilingual('★ You found the tie! Amber still leads at both distances.', '★ 找到平局了！琥珀队的近投和远投依然领先。'),
    guessedAmber: bilingual('Surprise: Blue wins overall, 70% to 50%.', '结果反转了！蓝队总命中率以 70% 领先琥珀队的 50%。'),
    guessedBlue: bilingual('★ You spotted the flip! Blue wins overall, 70% to 50%.', '★ 猜中了反转！蓝队总命中率以 70% 领先琥珀队的 50%。')
  };
  const teamMixes = Array.from({ length: 9 }, (_, i) => 10 * (i + 1));
  const teamRates = (near, distance) => {
    const amberShots = distance === distances[0] ? near : 100 - near;
    return [amberShots, 100 - amberShots].map((shots, team) => {
      const rate = team === 0 ? distance.amberRate : distance.blueRate;
      const made = shots * rate / 100;
      return { shots, rate, made };
    });
  };
  const shotCell = ({ made, shots, rate }) => bilingual(made + ' of ' + shots + ' (' + rate + '%)', '投 ' + shots + ' 次，命中 ' + made + ' 次（' + rate + '%）');
  const mixResult = ([amber, blue]) => bilingual('Overall: Amber ' + amber + '%, Blue ' + blue + '%.', '总命中率：琥珀队 ' + amber + '%，蓝队 ' + blue + '%。');

  function mountTeams() {
    const slider = $('#team-mix');
    const options = $('#team-options');
    let prediction = null;

    function render() {
      const near = Number(slider.value);
      const totals = [0, 0];
      const rows = distances.map(distance => {
        const row = document.createElement('tr');
        const heading = document.createElement('th');
        heading.scope = 'row';
        heading.textContent = L(distance.title);
        row.append(heading);
        teamRates(near, distance).forEach((result, team) => {
          totals[team] += result.made;
          const data = document.createElement('td');
          const percentage = document.createElement('span');
          percentage.textContent = result.rate + '%';
          data.append(result.made + '/' + result.shots, percentage);
          data.setAttribute('aria-label', L(shotCell(result)));
          row.append(data);
        });
        return row;
      });
      $('#shot-rows').replaceChildren(...rows);
      $('#mix-value').textContent = near + '%';
      slider.setAttribute('aria-valuetext', near + '%');
      ['amber', 'blue'].forEach((team, i) => {
        $('#' + team + '-total').textContent = totals[i] + '%';
        $('#' + team + '-bar').style.width = totals[i] + '%';
      });
      const message = totals[0] === totals[1] ? teamMessages.tie : totals[0] > totals[1] ? teamMessages.amber : teamMessages.blue;
      $('#simpson-note').textContent = near === 20
        ? L(prediction === 'blue' ? teamMessages.guessedBlue : teamMessages.guessedAmber) : L(message);
      $('#mix-feedback').textContent = L(mixResult(totals)) + ' ' + L(message);
      $('#team-guess').hidden = !!prediction;
      $('#team-result').hidden = options.hidden = !prediction;
    }

    slider.addEventListener('input', render);
    $$('[data-team-guess]').forEach(button => button.addEventListener('click', () => {
      prediction = button.dataset.teamGuess;
      render();
      focus($('#simpson-note'));
    }));
    $('#simpson-note').tabIndex = -1;
    $('#team-reset').addEventListener('click', () => {
      prediction = null;
      slider.value = 20;
      options.open = false;
      render();
      focus($('[data-team-guess]'));
    });
    Lab.onLang(render);
  }

  const logicPuzzles = {
    liar: {
      rule: bilingual('“This sentence is false.”', '“这句话是假的。”'),
      question: bilingual('What happens if you start here?', '从哪一个答案开始？'),
      yes: bilingual('True', '真'),
      no: bilingual('False', '假'),
      yesReason: bilingual('If it’s true, its claim is right. The claim says the sentence is false.', '如果它是真的，它说的就对。可它说这句话是假的。'),
      noReason: bilingual('If it’s false, the claim that it’s false turns out to be true.', '如果它是假的，“这句话是假的”就说对了。'),
      insight: bilingual('★ You traced the liar paradox. Each answer forces its opposite.', '★ 你走完了说谎者悖论的循环。每个答案都会推出相反的答案。')
    },
    barber: {
      rule: bilingual('The village barber shaves every villager who skips shaving themselves. He shaves only those villagers.', '村里的理发师给所有不自己刮胡子的村民刮胡子。他只给这些人刮。'),
      question: bilingual('The barber lives there too. Does he shave himself?', '理发师也住在村里。他给自己刮胡子吗？'),
      yes: bilingual('He does', '给自己刮'),
      no: bilingual('He doesn’t', '不给自己刮'),
      yesReason: bilingual('He shaves himself. The rule says to leave everyone in that group alone.', '他给自己刮。可按规则，自己刮胡子的人都不归他管。'),
      noReason: bilingual('He skips shaving himself. The rule says he must shave everyone in that group.', '他不给自己刮。可按规则，他得给所有不自己刮胡子的人刮。'),
      insight: bilingual('★ Both answers clash with the rule. A barber who follows it cannot exist.', '★ 两种答案都和规则冲突。遵守这条规则的理发师不可能存在。')
    }
  };
  const logicLabels = {
    barber: bilingual('Try the barber puzzle', '试试理发师谜题'),
    liar: bilingual('Back to the liar puzzle', '回到说谎者谜题')
  };

  function mountLogic() {
    let puzzle = 'liar';
    let assumption = null;
    let unlocked = false;
    const tried = new Set();
    const other = $('#logic-other');

    function render() {
      const text = logicPuzzles[puzzle];
      const selected = assumption != null;
      const looped = tried.size === 2;
      for (const key of ['rule', 'question', 'yes', 'no']) {
        $('#logic-' + key).textContent = L(text[key]);
      }
      $('#logic-yes').setAttribute('aria-pressed', String(assumption === true));
      $('#logic-no').setAttribute('aria-pressed', String(assumption === false));
      $('#logic-answer').hidden = !selected;
      $('#logic-tip').hidden = !looped;
      $('#logic-why').hidden = !unlocked;
      other.hidden = !unlocked;
      other.textContent = L(logicLabels[puzzle === 'liar' ? 'barber' : 'liar']);
      if (selected) {
        $('#logic-from').textContent = L(assumption ? text.yes : text.no);
        $('#logic-to').textContent = L(assumption ? text.no : text.yes);
        $('#logic-reason').textContent = L(assumption ? text.yesReason : text.noReason);
        $('#logic-tip').textContent = looped ? L(text.insight) : '';
        const chain = $('.logic-chain');
        chain.classList.remove('traced');
        requestAnimationFrame(() => chain.classList.add('traced'));
      }
    }

    function choose(answer) {
      assumption = answer;
      tried.add(answer);
      if (tried.size === 2) unlocked = true;
      render();
    }

    function reset() {
      assumption = null;
      tried.clear();
      render();
      focus($('#logic-yes'));
    }

    $('#logic-yes').addEventListener('click', () => choose(true));
    $('#logic-no').addEventListener('click', () => choose(false));
    $('#logic-follow').addEventListener('click', () => choose(!assumption));
    $('#logic-reset').addEventListener('click', reset);
    other.addEventListener('click', () => {
      puzzle = puzzle === 'liar' ? 'barber' : 'liar';
      reset();
    });
    Lab.onLang(render);
  }


  const media = [
    {
      src: 'paradoxes/doors.svg',
      page: 'https://commons.wikimedia.org/wiki/File:Monty_open_door_chances.svg',
      en: 'Monty Hall diagram: staying wins one third of rounds. Switching wins two thirds.',
      zh: '蒙提霍尔示意图：保留原选赢三分之一的局，换门赢三分之二。',
      credit: 'Cepheus',
      license: 'PD'
    },
    {
      src: 'paradoxes/birthday-candles.jpg',
      page: 'https://commons.wikimedia.org/wiki/File:Blue_candles_on_birthday_cake.jpg',
      en: 'Birthday candles. Could two people at the party share a date?',
      zh: '生日蜡烛。参加聚会的人中，会有两个人同一天生日吗？',
      credit: 'Joey Gannon',
      license: 'CC BY-SA 2.0'
    },
    {
      type: 'youtube',
      yt: '7u6kFlWZOWg',
      en: 'Numberphile explains why switching helps (English).',
      zh: 'Numberphile 解释换门为什么更容易获胜（英语）。',
      credit: 'Numberphile',
      license: 'YouTube'
    }
  ];

  const quiz = [
    {
      q: bilingual('Under the game’s stated rules, when does switching win?', '按游戏中的规则，什么时候换门会赢？'),
      options: [bilingual('When the first pick was a goat', '第一次选到山羊时'), bilingual('When the first pick was the car', '第一次选到汽车时'), bilingual('Whenever the host opens Door 3', '只要主持人打开 3 号门'), bilingual('In every round', '每一局都赢')],
      answer: 0,
      explain: bilingual('The host opens the other goat door. The only other closed door hides the car.', '主持人打开另一扇山羊门。换到剩下的门，就会找到车。')
    },
    {
      q: bilingual('Which result is closest to what you expect in 10,000 Monty Hall rounds?', '模拟 10,000 局蒙提霍尔游戏，哪组结果最接近预期？'),
      options: [bilingual('Stay wins 3,300, switch wins 6,700', '保留原选赢 3,300 局，换门赢 6,700 局'), bilingual('Stay wins 5,000, switch wins 5,000', '保留原选赢 5,000 局，换门赢 5,000 局'), bilingual('Stay wins 6,700, switch wins 3,300', '保留原选赢 6,700 局，换门赢 3,300 局'), bilingual('Both win all 10,000', '两种策略都赢 10,000 局')],
      answer: 0,
      explain: bilingual('Expect one third of rounds for stay and two thirds for switch. Each batch varies.', '保留原选约赢三分之一，换门约赢三分之二。每次模拟的结果会有些波动。')
    },
    {
      q: bilingual('In the 365-day model, what first happens at 23 guests?', '在 365 天的生日模型中，23 人时首次发生什么？'),
      options: [bilingual('The chance of any match exceeds 50%.', '至少有一对同一天生日的概率超过 50%。'), bilingual('A match becomes certain.', '一定有两个人同一天生日。'), bilingual('Everyone has a birthday match.', '每个人都能找到同一天生日的人。'), bilingual('There are exactly 23 possible pairs.', '恰好可以组成 23 对。')],
      answer: 0,
      explain: bilingual('At 22 guests, the chance is 47.57%. At 23, it’s 50.73%. Either room can still have no match.', '22 人时约为 47.57%。23 人时约为 50.73%。两种人数下都可能碰不上相同的生日。')
    },
    {
      q: bilingual('Two guests have different birthdays. How many dates could keep all three birthdays distinct?', '前两人生日不同。第三人有多少个生日可选，才能让三人都不同？'),
      options: [bilingual('363', '363 个'), bilingual('364', '364 个'), bilingual('365', '365 个'), bilingual('2', '2 个')],
      answer: 0,
      explain: bilingual('Two of the 365 dates are already taken. That leaves 363 fresh dates.', '365 个日期中已用掉 2 个。还剩 363 个没用过的日期。')
    },
    {
      q: bilingual('The first three legs take 4, 2, and 1 seconds. When does Achilles catch the tortoise?', '前三段各用 4 秒、2 秒和 1 秒。阿基里斯何时追上乌龟？'),
      options: [bilingual('At 8 seconds', '第 8 秒'), bilingual('At 7 seconds', '第 7 秒'), bilingual('At 16 seconds', '第 16 秒'), bilingual('Never', '永远追不上')],
      answer: 0,
      explain: bilingual('He gains 1 meter each second and starts 8 meters behind. The shrinking times add up to 8 seconds.', '他一开始落后 8 米，每秒追上 1 米。越变越短的各段用时加起来正好是 8 秒。')
    },
    {
      q: bilingual('Amber wins at both distances. How can Blue win overall?', '琥珀队近投、远投都领先。蓝队怎么还能赢得总成绩？'),
      options: [bilingual('Blue can take more easy shots near the hoop.', '蓝队的近投更多，而近投更容易命中。'), bilingual('The teams must take different total numbers of shots.', '两队的总投篮次数一定不同。'), bilingual('Far shots count twice.', '远投都按两次算。'), bilingual('Each overall rate is the two percentages added together.', '每队的总命中率就是两个百分数相加。')],
      answer: 0,
      explain: bilingual('The overall rate counts every shot. More shots at one distance pull the total toward that distance’s rate.', '每次投篮都计入总成绩。哪个距离投得多，哪个距离的命中率就更影响总成绩。')
    },
    {
      q: bilingual('Suppose “This sentence is false” is false. What follows?', '假设“这句话是假的”是假的。能推出什么？'),
      options: [bilingual('Its claim that it is false is true.', '它说“自己是假的”就说对了。'), bilingual('It describes a different sentence.', '它在说另一句话。'), bilingual('It stays false either way.', '怎么推都只能得到“假”。'), bilingual('It makes no claim.', '它没有作出任何判断。')],
      answer: 0,
      explain: bilingual('The sentence talks about its own truth. False leads to true. True leads back to false.', '这句话在判断自己的真假。从“假”推出“真”，从“真”又推出“假”。')
    },
    {
      q: bilingual('The village barber skips shaving himself. What does the rule require?', '村里的理发师不给自己刮胡子。规则要求他怎么做？'),
      options: [bilingual('He must shave himself.', '他必须给自己刮胡子。'), bilingual('He must leave the village.', '他必须离开村子。'), bilingual('He must shave no one.', '他不能给任何人刮胡子。'), bilingual('He can choose either answer.', '他任选一种做法都行。')],
      answer: 0,
      explain: bilingual('He lives there too. The rule requires him to shave villagers who skip shaving themselves. That includes him.', '他也住在村里。规则说，他得给所有不自己刮胡子的村民刮胡子，其中包括他自己。')
    }
  ];


  const mediaLabels = {
    enlarge: bilingual('Enlarge image', '放大图片'),
    close: bilingual('Close', '关闭'),
    play: bilingual('Open video', '打开视频'),
    watch: bilingual('Watch on YouTube ↗', '在 YouTube 观看 ↗'),
    source: bilingual('Source ↗', '来源 ↗'),
    fallback: bilingual('If the player stalls, open the video on YouTube.', '如果这里播不出来，可以到 YouTube 观看。'),
    diagramCredit: bilingual('Image: Cepheus · Public domain', '图片：Cepheus · 公有领域'),
    cakeCredit: bilingual('Photo: Joey Gannon · CC BY-SA 2.0', '照片：Joey Gannon · CC BY-SA 2.0'),
    videoCredit: bilingual('Video: Numberphile · YouTube', '视频：Numberphile · YouTube')
  };

  function mountMedia() {
    const gallery = $('#paradox-media');
    const dialog = $('#media-dialog');
    const dialogCaption = $('#media-caption');
    const image = $('#media-image');
    const player = $('#media-player');
    const source = $('#media-source');
    const credits = [mediaLabels.diagramCredit, mediaLabels.cakeCredit, mediaLabels.videoCredit];
    let openIndex = null;

    // Keep LabPhotos' thumbnails and gallery, and use a native modal for keyboard and touch.
    const galleryObserver = new MutationObserver(() => {
      $$('.lp-card[data-lp-id]', gallery).forEach((card, i) => {
        const item = media[i];
        const video = item.type === 'youtube';
        card.classList.toggle('video-card', video);
        card.removeAttribute('data-lp-id');
        card.removeAttribute('data-lp-set');
        card.removeAttribute('title');
        const wrap = $('.lp-imgwrap', card);
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'pz-media-open';
        button.setAttribute('aria-label', L(video ? mediaLabels.play : mediaLabels.enlarge) + ' · ' + L(item));
        button.setAttribute('aria-haspopup', 'dialog');
        button.addEventListener('click', () => {
          openIndex = i;
          updateDialog();
          dialog.showModal();
        });
        wrap.append(button);
        const caption = document.createElement('p');
        caption.textContent = L(item);
        $('.lp-cap > b', card).replaceWith(caption);
        const credit = $('.lp-credit', card);
        credit.replaceChildren(L(credits[i]));
        if (item.page) {
          const link = document.createElement('a');
          link.href = item.page;
          link.target = '_blank';
          link.rel = 'noopener';
          link.textContent = L(mediaLabels.source);
          credit.append(' · ', link);
        }
      });
    });
    galleryObserver.observe(gallery, { childList: true });
    LabPhotos.render(gallery, media);

    function updateDialog() {
      if (openIndex == null) return;
      const item = media[openIndex];
      const video = item.type === 'youtube';
      dialogCaption.textContent = L(item);
      $('#media-credit').textContent = L(credits[openIndex]);
      $('#media-close').textContent = L(mediaLabels.close);
      $('#media-fallback').textContent = video ? L(mediaLabels.fallback) : '';
      $('#media-fallback').hidden = !video;
      source.textContent = L(video ? mediaLabels.watch : mediaLabels.source);
      source.href = video ? 'https://www.youtube.com/watch?v=' + item.yt : item.page;
      image.hidden = video;
      player.hidden = !video;
      if (video) {
        const embedded = location.protocol !== 'file:';
        player.hidden = !embedded;
        if (embedded && !player.hasAttribute('src')) {
          const locale = Lab.lang === 'zh' ? 'zh-CN' : 'en';
          player.src = 'https://www.youtube-nocookie.com/embed/' + item.yt + '?rel=0&playsinline=1&hl=' + locale;
        }
        player.title = L(item);
      } else {
        image.src = item.src;
        image.alt = L(item);
      }
    }

    dialog.addEventListener('close', () => {
      if (dialog.open) return;
      player.removeAttribute('src');
      openIndex = null;
    });
    Lab.onLang(updateDialog);
  }

  const quizLabels = {
    correct: bilingual('★ You got it.', '★ 答对了。'),
    review: bilingual('Here’s the answer: ', '正确答案：'),
    next: bilingual('Next question ▶', '下一题 ▶'),
    again: bilingual('Play again ↺', '再来一轮 ↺')
  };
  const quizCounter = (question, total) => bilingual('Question ' + question + ' of ' + total, '第 ' + question + ' 题 / 共 ' + total + ' 题');
  const quizScore = (score, total) => bilingual('🎉 Finished! You got ' + score + ' of ' + total + ' right.', '🎉 完成！你答对了 ' + score + ' / ' + total + ' 题。');
  const quizReview = option => bilingual(quizLabels.review.en + option.en, quizLabels.review.zh + option.zh);

  function mountQuiz() {
    const host = $('#paradox-quiz');
    Lab.quiz(host, quiz, { count: quiz.length });
    const question = $('.qtext', host);
    const feedback = $('.feedback', host);
    const explanation = $('.explain', host);
    const next = $('.qnext', host);
    question.tabIndex = -1;
    feedback.setAttribute('role', 'status');
    feedback.id = 'paradox-quiz-feedback';
    explanation.id = 'paradox-quiz-explanation';
    next.setAttribute('aria-describedby', feedback.id + ' ' + explanation.id);

    function updateFeedback() {
      const right = $('.opt.right', host);
      if (!right) return;
      const review = !!$('.opt.wrong', host);
      feedback.textContent = review ? L(quizLabels.review) + right.textContent : L(quizLabels.correct);
      feedback.style.removeProperty('color');
      feedback.classList.toggle('review', review);
      feedback.classList.toggle('good', !review);
    }

    host.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (button?.matches('.opt')) {
        updateFeedback();
        focus(next);
      } else if (button === next) {
        focus(question);
      }
    });
    Lab.onLang(updateFeedback);
  }

  const footerText = bilingual('Math enrichment · Introductory probability, statistics, and logical reasoning.',
    '数学课外拓展 · 联系概率初步、数据分析与逻辑推理。');

  function registerSpeech() {
    const staticTexts = $$('[data-zh]', $('#paradox-lesson')).map(el => bilingual(el.dataset.en ?? el.textContent, el.dataset.zh));
    const heroTitle = bilingual('Paradoxes When common sense fails', '悖论当常识失灵时');
    const numbers = ['0', '4', '8', '12', '16', '23', '60', '0%', '50%', '100%'];
    const formulas = ['1 − (364/365 × 363/365 × … × 343/365) ≈ 50.73%', '4 + 2 + 1 + ½ + … = 8'];
    const states = [
      heroTitle, footerText, bilingual('Skip to the games', '跳到五个游戏'),
      ...numbers.concat(formulas).map(text => bilingual(text, text)),
      ...Object.values(doorMessages), ...doorNames, ...Object.values(birthdayMessages),
      ...Object.values(raceMessages), ...Object.values(teamMessages), ...distances.map(distance => distance.title),
      ...Object.values(logicPuzzles).flatMap(Object.values), ...Object.values(logicLabels),
      ...media, ...Object.values(mediaLabels), ...Object.values(quizLabels)
    ];
    for (const size of batchSizes) {
      states.push(roundHeading(size));
      for (const message of [doorMessages.tie, doorMessages.rightGuess, doorMessages.otherLeads]) {
        const heading = roundHeading(size);
        states.push(bilingual(heading.en + ' ' + message.en, heading.zh + ' ' + message.zh));
      }
    }
    for (let n = 0; n <= roomLimit; n++) states.push(birthdayPairs(n), birthdayChance(n));
    for (const branch of ['above', 'below']) {
      const note = birthdayMessages[branch];
      states.push(bilingual(note.en + ' ' + birthdayMessages.threshold.en, note.zh + ' ' + birthdayMessages.threshold.zh));
    }
    for (const status of [birthdayMessages.match, birthdayMessages.clear]) {
      states.push(bilingual(status.en + ' ' + birthdayMessages.full.en, status.zh + ' ' + birthdayMessages.full.zh));
    }
    for (let step = 0; step <= raceChecks; step++) {
      states.push(raceClock(legTime(step)));
      if (step > 1) states.push(raceLeg(step));
    }
    const finalLeg = raceLeg(raceChecks);
    states.push(raceClock(0), bilingual(finalLeg.en + ' ' + raceMessages.last.en, finalLeg.zh + ' ' + raceMessages.last.zh));
    for (const near of teamMixes) {
      const percent = near + '%';
      states.push(bilingual(percent, percent));
      const totals = [0, 0];
      for (const distance of distances) {
        teamRates(near, distance).forEach((result, team) => {
          const fractions = result.made + '/' + result.shots + ' ' + result.rate + '%';
          states.push(shotCell(result), bilingual(fractions, fractions));
          totals[team] += result.made;
        });
      }
      const label = mixResult(totals);
      const result = totals[0] === totals[1] ? teamMessages.tie : totals[0] > totals[1] ? teamMessages.amber : teamMessages.blue;
      states.push(label, bilingual(label.en + ' ' + result.en, label.zh + ' ' + result.zh));
      totals.forEach(total => states.push(bilingual(total + '%', total + '%')));
    }
    Lab.readAll(() => speechRows([...staticTexts, ...states]));
    if (Lab.collectAll) {
      Lab.registerPool(() => speechRows(calendar.flatMap(date => [
        date.spoken, bilingual(date.tile, date.tile), bilingual('★ ' + date.tile, '★ ' + date.tile),
        bilingual(date.spoken.en + ' · ' + birthdayMessages.mark.en, date.spoken.zh + ' · ' + birthdayMessages.mark.zh)
      ])));
      Lab.registerPool(() => speechRows([
        ...quiz.flatMap(item => [item.q, ...item.options, item.explain, quizReview(item.options[item.answer])]),
        ...quiz.map((_, i) => quizCounter(i + 1, quiz.length)),
        ...Array.from({ length: quiz.length + 1 }, (_, score) => quizScore(score, quiz.length))
      ]));
    }
  }

  Lab.ready(() => {
    registerSpeech();
    mountMonty();
    mountBirthdays();
    mountRace();
    mountTeams();
    mountLogic();
    mountQuiz();
    mountMedia();
    Lab.onLang(() => {
      const standard = $('.lab-footer > p');
      if (standard) standard.textContent = L(footerText);
    });
  });
})();

