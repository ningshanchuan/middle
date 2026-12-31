(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const bilingual = (en, zh) => ({ en, zh });
  const both = value => bilingual(String(value), String(value));
  const join = (...parts) => bilingual(parts.map(p => p.en).join(' '), parts.map(p => p.zh).join(' '));
  const speechRows = pairs => pairs.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']])
    .flatMap(row => row[0].includes('★ ') ? [row, [row[0].replaceAll('★ ', ''), row[1]]] : [row]);
  const count = value => value.toLocaleString('en-US');
  const randomIndex = length => Math.floor(Math.random() * length);
  const randomFrom = items => items[randomIndex(items.length)];
  const focus = element => element.focus({ preventScroll: true });
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const doors = [0, 1, 2];
  const doorNames = doors.map(i => bilingual('Door ' + (i + 1), (i + 1) + ' 号门'));
  const doorMessages = {
    start: bilingual('Tap a door to make your first pick.', '点一扇门，作为你的初选。'),
    choose: bilingual('The host opened a goat door. Tap either closed door to finish.', '主持人打开了山羊门。再点一扇关着的门。'),
    won: bilingual('★ You found the car. Try another round.', '★ 找到汽车了。再玩一局吧。'),
    lost: bilingual('A goat this time. Try another round.', '这次选到了山羊。再玩一局吧。'),
    stay: bilingual('Stay', '保留原选'),
    host: bilingual('Host’s goat', '主持人打开的山羊门'),
    switch: bilingual('Switch', '换门'),
    prize: bilingual('Car', '汽车'),
    goat: bilingual('Goat', '山羊'),
    yourCar: bilingual('Your pick · car', '你选中了汽车'),
    yourGoat: bilingual('Your pick · goat', '你选中了山羊'),
    group: bilingual('Game show doors', '游戏中的三扇门'),
    oddsNow: bilingual('Chance that the car is behind each door', '车在每扇门后的机会'),
    oddsBefore: bilingual('The chances before your final choice', '你做最后决定之前的机会'),
    whyStart: bilingual('Every door has the same chance, 1 in 3. Your first pick is more likely to be a goat (2 in 3) than the car.', '三扇门的机会相同，都是三分之一。第一次选到山羊的机会是三分之二，比选到汽车的机会大。'),
    whyChoose: bilingual('Your first pick still has a 1 in 3 chance. The other two doors had 2 in 3 together. The host knows where the car is and opened the goat door, so the other closed door now has the whole 2 in 3.', '你第一次选的门仍然是三分之一。另外两扇门合起来是三分之二。主持人知道车在哪儿，打开了其中的山羊门，所以另一扇关着的门现在占了整个三分之二。'),
    whySwitchWon: bilingual('You switched, and your first pick hid a goat. The host had to open the other goat door, so the car had to be behind the last door. This happens in about 2 out of 3 rounds.', '你换了门，而第一次选到的是山羊。主持人只能打开另一扇山羊门，所以车一定在最后那扇门后。大约每 3 局有 2 局是这样。'),
    whySwitchLost: bilingual('You switched, but your first pick was the car. That happens in only about 1 out of 3 rounds. Switching lost this time, and it is still the better plan.', '你换了门，可是第一次选中的就是汽车。大约每 3 局只有 1 局是这样。这次换门输了，但换门仍然是更好的办法。'),
    whyStayWon: bilingual('You stayed, and your first pick was the car. That happens in only about 1 out of 3 rounds. In the other 2, switching finds the car.', '你没有换门，而第一次选中的就是汽车。大约每 3 局只有 1 局是这样。另外 2 局，换门才能找到车。'),
    whyStayLost: bilingual('You stayed, but your first pick hid a goat. That happens in about 2 out of 3 rounds. The host had already shown the other goat, so switching would have found the car.', '你没有换门，可是第一次选到的是山羊。大约每 3 局有 2 局是这样。主持人已经打开了另一扇山羊门，所以换门就能找到车。')
  };
  const doorCaptions = [doorMessages.stay, doorMessages.host, doorMessages.switch,
    doorMessages.prize, doorMessages.goat, doorMessages.yourCar, doorMessages.yourGoat];
  const batchSizes = [30, 100, 1000, 10000, 100000, 1000000];
  const roundHeading = size => bilingual(count(size) + ' simulated rounds', '模拟 ' + count(size) + ' 局');
  function tally(wins, trials) {
    const percent = (100 * wins / trials).toFixed(1);
    return bilingual(count(wins) + ' wins (' + percent + '%)', '赢 ' + count(wins) + ' 局（' + percent + '%）');
  }

  function deal(first) {
    const car = randomFrom(doors);
    const open = randomFrom(doors.filter(door => door !== first && door !== car));
    return { first, car, open, final: null };
  }

  function mountMonty() {
    let round = null;
    let trials = 0;
    let stayWins = 0;
    const buttons = $$('.game-door');
    const again = $('#new-round');
    const tray = $('#trial-dots');
    const summary = $('#trial-summary');

    function renderRound() {
      const complete = round?.final != null;
      buttons.forEach((button, index) => {
        const isOpen = complete || round?.open === index;
        const isCar = isOpen && round.car === index;
        const isFirst = round?.first === index;
        const isFinal = round?.final === index;
        const name = doorNames[index];
        let caption = name;
        if (complete) {
          caption = isFinal ? (isCar ? doorMessages.yourCar : doorMessages.yourGoat)
            : (isCar ? doorMessages.prize : doorMessages.goat);
        } else if (round) {
          caption = isFirst ? doorMessages.stay : isOpen ? doorMessages.host : doorMessages.switch;
        }
        button.classList.toggle('is-open', isOpen);
        button.classList.toggle('is-prize', isCar);
        button.classList.toggle('is-picked', isFirst && !complete);
        button.classList.toggle('is-final', isFinal);
        button.disabled = isOpen;
        button.setAttribute('aria-label', caption === name ? L(name) : L(name) + ' · ' + L(caption));
        $('.door-caption', button).textContent = L(caption);
        $('.door-reveal', button).textContent = isOpen ? (isCar ? '🚗' : '🐐') : '';
      });
      const message = complete ? (round.final === round.car ? doorMessages.won : doorMessages.lost)
        : round ? doorMessages.choose : doorMessages.start;
      $('#monty-note').textContent = L(message);
      // Explain this step: the chance under each door, and why the round went this way.
      const stayed = complete && round.final === round.first;
      const won = complete && round.final === round.car;
      const reason = complete ? (stayed ? (won ? doorMessages.whyStayWon : doorMessages.whyStayLost)
        : (won ? doorMessages.whySwitchWon : doorMessages.whySwitchLost))
        : round ? doorMessages.whyChoose : doorMessages.whyStart;
      $('#monty-reason').textContent = L(reason);
      $('#odds-label').textContent = L(complete ? doorMessages.oddsBefore : doorMessages.oddsNow);
      $$('.odds-row b').forEach((cell, index) => {
        const odds = !round || round.first === index ? '1/3' : round.open === index ? '0' : '2/3';
        cell.textContent = odds;
        cell.dataset.odds = odds;
      });
      $('#doors').setAttribute('aria-label', L(doorMessages.group));
    }

    function trialText() {
      const stay = tally(stayWins, trials);
      const change = tally(trials - stayWins, trials);
      return [
        stay, change,
        join(doorMessages.stay, stay),
        join(doorMessages.switch, change)
      ];
    }

    function renderTrials(announce = false) {
      const [stay, change, stayText, switchText] = trialText();
      $('#trial-count').textContent = L(roundHeading(trials));
      $('#stay-tally').textContent = L(stay);
      $('#switch-tally').textContent = L(change);
      $('#stay-bar').style.setProperty('--fill', stayWins / trials);
      $('#switch-bar').style.setProperty('--fill', 1 - stayWins / trials);
      summary.textContent = announce ? L(join(roundHeading(trials), stayText, switchText)) : '';
    }

    function run(size, announce) {
      trials = size;
      stayWins = 0;
      const results = [];
      // With a fixed first pick, the car is equally likely behind any door.
      for (let i = 0; i < size; i++) {
        const stay = randomFrom(doors) === 0;
        stayWins += Number(stay);
        if (size === batchSizes[0]) results.push(stay);
      }
      if (!results.length) {
        // Each tile is about a thirtieth of this larger batch.
        const stayTiles = Math.round(30 * stayWins / trials);
        for (let i = 0; i < 30; i++) results.push(i < stayTiles);
      }
      tray.replaceChildren(...results.map((stay, i) => {
        const tile = document.createElement('i');
        tile.className = stay ? 'stay-dot' : 'switch-dot';
        tile.style.setProperty('--delay', (i * 44) + 'ms');
        return tile;
      }));
      renderTrials(announce);
    }

    buttons.forEach((button, index) => button.addEventListener('click', () => {
      if (round) {
        round.final = index;
        renderRound();
        focus(again);
      } else {
        round = deal(index);
        renderRound();
      }
    }));
    again.addEventListener('click', () => {
      round = null;
      renderRound();
      focus(buttons[0]);
    });
    $$('[data-run]').forEach(button => button.addEventListener('click', () => run(Number(button.dataset.run), true)));
    run(batchSizes[0], false);
    Lab.onLang(() => { renderRound(); renderTrials(); });
    Lab.registerPool(() => speechRows(doors.flatMap((_, i) => doorCaptions
      .map(label => bilingual(doorNames[i].en + ' · ' + label.en, doorNames[i].zh + ' · ' + label.zh)))));
  }

  const roomLimit = 60;
  const dateReader = new Intl.DateTimeFormat('en', { month: 'long', day: 'numeric', timeZone: 'UTC' });
  const calendar = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
    .flatMap((length, month) => Array.from({ length }, (_, day) => ({
      tile: (month + 1) + '/' + (day + 1),
      spoken: bilingual(dateReader.format(Date.UTC(2025, month, day + 1)), (month + 1) + ' 月 ' + (day + 1) + ' 日')
    })));
  const birthdayMessages = {
    empty: bilingual('Move the slider to fill the room.', '拖动滑块，请客人进来。'),
    clear: bilingual('Every date is different in this room.', '这批客人的生日各不相同。'),
    match: bilingual('Stars mark guests who share a birthday.', '星号标出了同一天生日的客人。'),
    mark: bilingual('Shared birthday', '同一天生日')
  };
  const birthdayProbabilities = [0];
  for (let n = 1, allDifferent = 1; n <= roomLimit; n++) {
    allDifferent *= (calendar.length - n + 1) / calendar.length;
    birthdayProbabilities.push(1 - allDifferent);
  }
  const birthdayChance = n => {
    const p = (100 * birthdayProbabilities[n]).toFixed(2);
    return bilingual(p + '% chance of a match', '至少一对生日相同的概率为 ' + p + '%');
  };
  const pairCount = n => n * (n - 1) / 2;
  const birthdayPairs = n => {
    const pairs = pairCount(n);
    return bilingual('This room: ' + count(pairs) + (pairs === 1 ? ' possible pair.' : ' possible pairs.'), '这批客人可以组成 ' + count(pairs) + ' 对。');
  };
  const birthdayBanner = n => {
    const pairs = pairCount(n);
    return bilingual(n + (n === 1 ? ' guest' : ' guests') + ' · ' + count(pairs) + (pairs === 1 ? ' pair' : ' pairs'),
      n + ' 人 · ' + count(pairs) + ' 对');
  };

  function mountBirthdays() {
    const sample = [14, 72, 153, 302, 176, 232, 302, 214, 338, 44, 123, 25, 263, 62, 173, 246, 292, 118, 166, 89, 12, 213, 208];
    const dates = sample.concat(Array.from({ length: roomLimit - sample.length }, () => randomIndex(calendar.length)));
    const room = $('#birthday-tiles');
    const slider = $('#birthday-size');
    const add = $('#add-person');
    const x = n => 1 + n * 298 / roomLimit;
    const y = chance => 123 - chance * 122;
    const trace = birthdayProbabilities.map((p, n) => x(n) + ' ' + y(p)).join(' L');
    $('#birthday-curve').setAttribute('d', 'M' + trace);
    $('#birthday-area').setAttribute('d', 'M' + trace + ' L299 123 Z');

    function render() {
      const n = Number(slider.value);
      const people = dates.slice(0, n);
      const frequencies = new Map();
      for (const day of people) frequencies.set(day, (frequencies.get(day) || 0) + 1);
      room.replaceChildren(...people.map(day => {
        const date = calendar[day];
        const tile = document.createElement('li');
        tile.setAttribute('data-read-live', '');
        const match = frequencies.get(day) > 1;
        tile.classList.toggle('match', match);
        tile.textContent = date.tile;
        tile.setAttribute('aria-label', L(date.spoken) + (match ? ' · ' + L(birthdayMessages.mark) : ''));
        return tile;
      }));
      const status = n === 0 ? birthdayMessages.empty
        : frequencies.size < n ? birthdayMessages.match : birthdayMessages.clear;
      const note = $('#birthday-note');
      if (note.textContent !== L(status)) note.textContent = L(status);
      $('#birthday-pairs').textContent = L(birthdayPairs(n));
      $('#birthday-chance').textContent = L(birthdayChance(n));
      $('#birthday-count').textContent = n;
      $('#birthday-banner').textContent = L(birthdayBanner(n));
      $('#birthday-dot').setAttribute('cx', x(n));
      $('#birthday-dot').setAttribute('cy', y(birthdayProbabilities[n]));
      add.setAttribute('aria-disabled', String(n === roomLimit));
    }

    slider.addEventListener('input', render);
    add.addEventListener('click', () => {
      if (+slider.value === roomLimit) return;
      slider.stepUp();
      render();
      room.scrollTop = room.scrollHeight;
    });
    $('#clear-room').addEventListener('click', () => {
      for (let i = 0; i < dates.length; i++) dates[i] = randomIndex(calendar.length);
      room.scrollTop = 0;
      render();
    });
    Lab.onLang(render);
  }

  const raceChecks = [0, 4, 6, 7, 7.5, 7.75, 7.875, 8];
  const raceMessages = {
    start: bilingual('The tortoise starts eight meters ahead.', '乌龟出发时领先 8 米。'),
    running: bilingual('The gap shrinks by one meter each second.', '两位选手每秒缩短 1 米的差距。'),
    catch: bilingual('★ They meet at the 16-meter mark.', '★ 两位选手在 16 米处相遇。'),
    play: bilingual('Play race', '播放赛跑'),
    pause: bilingual('Pause race', '暂停赛跑')
  };
  const raceTime = time => bilingual(time + ' s', time + ' 秒');
  const raceGap = gap => bilingual('Gap: ' + gap + (gap === 1 ? ' meter.' : ' meters.'), '相距 ' + gap + ' 米。');
  const legTime = time => bilingual('This leg took ' + time + (time === 1 ? ' second.' : ' seconds.'), '这一段用了 ' + time + ' 秒。');

  function raceNote(time) {
    if (time === 0) return raceMessages.start;
    if (time === 8) return raceMessages.catch;
    const checkpoint = raceChecks.indexOf(time);
    const gap = raceGap(8 - time);
    return checkpoint < 0 ? gap : join(legTime(time - raceChecks[checkpoint - 1]), gap);
  }

  function mountRace() {
    const slider = $('#race-scrub');
    const play = $('#race-play');
    const note = $('#race-note');
    const output = $('#race-time');
    const runner = $('.runner', $('#achilles-lane'));
    const tortoise = $('.runner', $('#tortoise-lane'));
    const slices = $$('#race-slices i');
    const track = $('#race-slices');
    const rows = $$('#race-table tbody tr');
    let frame = 0;
    let observer;

    function renderTime(time) {
      runner.style.setProperty('--position', time / 8);
      tortoise.style.setProperty('--position', (8 + time) / 16);
      track.style.setProperty('--fill', time / 8);
      const markedTime = Math.round(time * 8) / 8;
      if (+slider.value !== markedTime) slider.value = markedTime;
      const reached = raceChecks.filter(check => check <= markedTime).length - 1;
      rows.forEach((row, i) => row.classList.toggle('on', i === reached));
      const label = L(raceTime(markedTime));
      if (output.textContent !== label) {
        output.textContent = label;
        slider.setAttribute('aria-valuetext', label);
      }
    }

    function renderState() {
      play.textContent = L(frame ? raceMessages.pause : raceMessages.play);
      note.textContent = L(frame ? raceMessages.running : raceNote(+slider.value));
    }

    function moveTo(time) {
      observer?.disconnect();
      cancelAnimationFrame(frame);
      frame = 0;
      renderTime(time);
      renderState();
    }

    function start() {
      const from = +slider.value === 8 ? 0 : +slider.value;
      if (reducedMotion.matches) {
        moveTo(8);
        return;
      }
      const startTime = performance.now();
      function animate(now) {
        const time = Math.min(8, from + Math.max(0, now - startTime) / 500);
        if (time >= 8) {
          moveTo(8);
          return;
        }
        renderTime(time);
        frame = requestAnimationFrame(animate);
      }
      frame = requestAnimationFrame(animate);
      renderState();
    }

    slices.forEach((slice, i) => {
      const length = raceChecks[i + 1] - raceChecks[i];
      slice.style.setProperty('--slice', length / 8 * 100 + '%');
    });
    play.addEventListener('click', () => {
      observer?.disconnect();
      if (frame) moveTo(+slider.value);
      else start();
    });
    slider.addEventListener('input', () => moveTo(+slider.value));
    $('#race-step').addEventListener('click', () => moveTo(raceChecks.find(time => time > +slider.value) ?? 0));
    $('#race-catch').addEventListener('click', () => moveTo(8));
    $('#race-reset').addEventListener('click', () => moveTo(0));
    reducedMotion.addEventListener('change', event => {
      if (event.matches && frame) moveTo(+slider.value);
    });
    Lab.onLang(() => { renderTime(+slider.value); renderState(); });

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        observer.disconnect();
        if (!reducedMotion.matches) start();
      }, { threshold: .35 });
      observer.observe($('.race-stage'));
    }
  }

  const distances = [
    { title: bilingual('Near', '近投'), amberRate: 90, blueRate: 80 },
    { title: bilingual('Far', '远投'), amberRate: 40, blueRate: 30 }
  ];
  const teamMessages = {
    amber: bilingual('Amber leads overall and at both distances.', '琥珀队总成绩领先，近投和远投也领先。'),
    blue: bilingual('Blue leads overall. Amber leads at both distances.', '蓝队总成绩领先。琥珀队近投和远投都领先。'),
    tie: bilingual('★ A tie overall. Amber still leads at both distances.', '★ 总成绩打平。琥珀队近投和远投依然领先。')
  };
  const teamRates = (near, distance) => {
    const amberShots = distance === distances[0] ? near : 100 - near;
    return [amberShots, 100 - amberShots].map((shots, team) => {
      const rate = team === 0 ? distance.amberRate : distance.blueRate;
      return { shots, rate, made: shots * rate / 100 };
    });
  };
  const shotCell = ({ made, shots, rate }) => bilingual(made + ' of ' + shots + ' (' + rate + '%)', '投 ' + shots + ' 次，命中 ' + made + ' 次（' + rate + '%）');
  const teamResult = ([amber, blue]) => amber === blue ? teamMessages.tie : amber > blue ? teamMessages.amber : teamMessages.blue;

  function mountTeams() {
    const slider = $('#team-mix');
    const rows = distances.map(() => {
      const row = document.createElement('tr');
      const heading = document.createElement('th');
      heading.scope = 'row';
      row.append(heading, document.createElement('td'), document.createElement('td'));
      return row;
    });
    $('#shot-rows').append(...rows);

    function render() {
      const near = Number(slider.value);
      const totals = [0, 0];
      distances.forEach((distance, i) => {
        const cells = rows[i].children;
        cells[0].textContent = L(distance.title);
        teamRates(near, distance).forEach((result, team) => {
          totals[team] += result.made;
          const cell = cells[team + 1];
          cell.toggleAttribute('data-read-live', true);
          cell.textContent = result.made + '/' + result.shots;
          cell.setAttribute('aria-label', L(shotCell(result)));
        });
      });
      $('#mix-value').textContent = near + '%';
      slider.setAttribute('aria-valuetext', near + '%');
      ['amber', 'blue'].forEach((team, i) => {
        $('#' + team + '-total').textContent = totals[i] + '%';
        $('#' + team + '-bar').style.setProperty('--fill', totals[i] / 100);
      });
      const note = $('#mix-feedback');
      const message = L(teamResult(totals));
      if (note.textContent !== message) note.textContent = message;
    }

    slider.addEventListener('input', render);
    $('#team-reset').addEventListener('click', () => {
      slider.value = 20;
      render();
    });
    Lab.onLang(render);
  }

  const logicPuzzles = {
    liar: {
      rule: bilingual('“This sentence is false.”', '“这句话是假的。”'),
      left: bilingual('True', '真'),
      right: bilingual('False', '假'),
      forward: bilingual('If it’s true, its claim holds. Its claim says the sentence is false.', '如果这句话是真的，它说的就对。可它说自己是假的。'),
      back: bilingual('If it’s false, then its claim that it’s false is true.', '如果这句话是假的，那么它说自己是假的就说对了。'),
      insight: bilingual('★ Both assumptions lead to their opposites.', '★ 两种假设都推出了相反的结论。')
    },
    barber: {
      rule: bilingual('The village barber shaves every villager who skips shaving themselves. He shaves only those villagers.', '村里的理发师给所有不自己刮胡子的村民刮胡子。他只给这些人刮。'),
      left: bilingual('Shaves himself', '给自己刮'),
      right: bilingual('Skips himself', '不给自己刮'),
      forward: bilingual('If he shaves himself, the rule puts him in the group he must leave alone.', '如果他给自己刮，按规则，他就不该给自己刮。'),
      back: bilingual('If he skips himself, the rule puts him in the group he must shave.', '如果他不给自己刮，按规则，他就得给自己刮。'),
      insight: bilingual('★ Both paths clash with the rule. No villager can be this barber.', '★ 两条路都和规则冲突。村里不可能有这样的理发师。')
    }
  };

  function mountLogic() {
    const example = $('#logic-example');
    const track = $('#logic-track');
    const [first, second] = $$('.logic-node', track);
    let steps = 0;

    function render() {
      const text = logicPuzzles[example.value];
      const forward = steps % 2 === 0;
      track.dataset.direction = forward ? 'forward' : 'back';
      first.setAttribute('aria-current', forward ? 'step' : 'false');
      second.setAttribute('aria-current', forward ? 'false' : 'step');
      for (const key of ['rule', 'left', 'right']) {
        const element = $('#logic-' + key);
        if (element.textContent !== L(text[key])) element.textContent = L(text[key]);
      }
      $('#logic-reason').textContent = L(forward ? text.forward : text.back);
      const insight = $('#logic-tip');
      const message = steps >= 2 ? L(text.insight) : '';
      if (insight.textContent !== message) insight.textContent = message;
    }

    function reset() {
      steps = 0;
      render();
    }

    $('#logic-follow').addEventListener('click', () => { steps++; render(); });
    $('#logic-reset').addEventListener('click', reset);
    example.addEventListener('change', reset);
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
      en: 'Blue candles on a birthday cake.',
      zh: '生日蛋糕上的蓝色蜡烛。',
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
        credit.setAttribute('data-noread', '');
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

  const footerText = bilingual('Math · Introductory probability, statistics, and logical reasoning.',
    '数学 · 联系概率初步、数据分析与逻辑推理。');

  function registerSpeech() {
    const staticTexts = $$('[data-zh]', $('#paradox-lesson'))
      .filter(el => !el.closest('[data-noread]'))
      .map(el => bilingual(el.dataset.en ?? el.textContent, el.dataset.zh));
    const states = [
      footerText, bilingual('Skip to the exhibits', '跳到悖论展厅'),
      ...Object.values(doorMessages), ...doorNames, ...batchSizes.map(roundHeading),
      ...Object.values(birthdayMessages), ...Object.values(raceMessages), ...Object.values(teamMessages),
      ...distances.map(distance => distance.title), ...Object.values(logicPuzzles).flatMap(Object.values),
      ...media, mediaLabels.close, mediaLabels.enlarge, mediaLabels.play, mediaLabels.source,
      mediaLabels.watch, mediaLabels.fallback, ...Object.values(quizLabels),
      ...[0, 4, 8, 12, 16, 18, 23, 32, 50, 60, 64, '0%', '50%', '100%', '50/100', '70/100'].map(both)
    ];
    Lab.readAll(() => speechRows([...staticTexts, ...states]));
    Lab.registerPool(() => speechRows([
      ...quiz.flatMap(item => [item.q, ...item.options, item.explain, quizReview(item.options[item.answer])]),
      ...quiz.map((_, i) => quizCounter(i + 1, quiz.length)),
      ...Array.from({ length: quiz.length + 1 }, (_, score) => quizScore(score, quiz.length))
    ]));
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

