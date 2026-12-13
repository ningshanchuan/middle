(() => {
  'use strict';
  const {$, $$, L} = Lab;
  const art = window.AnimalGameArt;
  const pair = (en, zh) => ({en, zh});
  const format = (words, values) => Object.fromEntries(['en', 'zh'].map(lang => [
    lang, words[lang].replace(/\{(\w+)\}/g, (_, key) => values[key])
  ]));
  const text = (id, words) => {
    const element = $(`#${id}`);
    const translated = L(words);
    if (element.dataset.rendered === translated) return;
    element.dataset.rendered = translated;
    element.textContent = translated;
  };
  const pressed = (selector, key, choice) => $$(selector).forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset[key] === String(choice)));
  });

  const labels = {
    play: pair('Play', '播放'),
    pause: pair('Pause', '暂停'),
    resume: pair('Resume', '继续播放'),
    replay: pair('Replay', '重播'),
    skip: pair('Show full run', '显示完整过程'),
    balance: pair('Model balance · {p}%', '模型平衡 · {p}%'),
    points: pair('{n} points', '{n} 分'),
    left: pair('Left bird · {n} points', '左边的鸟 · {n} 分'),
    right: pair('Right bird · {n} points', '右边的鸟 · {n} 分'),
    bothFight: pair('One hawk gets the pile. The other pays the injury cost. The scores average both possible outcomes.', '一只鹰派得到种子，另一只付出受伤的代价。得分是两种可能结果的平均值。'),
    leftWins: pair('The bird on the right yields. The bird on the left takes the whole pile.', '右边的鸟退让，左边的鸟得到整堆种子。'),
    rightWins: pair('The bird on the left yields. The bird on the right takes the whole pile.', '左边的鸟退让，右边的鸟得到整堆种子。'),
    split: pair('The two doves split the pile evenly.', '两只鸽派平分种子。'),
    night1: pair('Night one', '第一晚'),
    night2: pair('Night two', '第二晚'),
    tokens: pair('{n} tokens', '{n} 份食物'),
    token: pair('1 token', '1 份食物'),
    firstShare: pair('Pip finds food and passes one token to Moss.', '花点找到食物，分给苔苔一份。'),
    firstKeep: pair('Pip finds food and keeps both tokens. Moss goes hungry.', '花点找到食物，把两份都留下。苔苔饿着肚子。'),
    returnHelp: pair('Now Moss has food. It returns the help and shares with Pip.', '这回苔苔找到食物。它回报花点，分出一份。'),
    noHelp: pair('Now Moss has food. In this model it only returns past help, so Pip goes hungry.', '这回苔苔找到食物。按模型规则，它只回报上次的帮助，所以花点饿着肚子。'),
    keepAll: pair('Moss keeps both tokens. With this rule, sharing on night one brings no return.', '苔苔把两份食物都留下。按这条规则，第一晚分出食物也没有回报。'),
    reefClean: pair('The cleaner removes a parasite from the larger fish.', '清洁鱼吃掉了大鱼身上的一个寄生虫。'),
    reefBite: pair('The cleaner takes a bite of the larger fish’s mucus.', '清洁鱼咬走了大鱼身上的一点黏液。'),
    reefBenefits: pair('The client loses a parasite. The cleaner gets a meal. Both benefit.', '客人鱼身上少了一个寄生虫，清洁鱼吃到了食物。双方都受益。'),
    reefCosts: pair('The cleaner eats. The client loses some of the mucus that protects its skin.', '清洁鱼吃到了食物。客人鱼失去了一些保护皮肤的黏液。'),
    eggDifferent: pair('The center egg has fewer speckles. Compare its shade and markings with the eggs on either side.', '中间的蛋斑点较少。比一比它和两边的蛋的底色和花纹。'),
    eggClose: pair('The center egg now looks more like the eggs on either side. Compare their shades and speckles.', '中间的蛋现在更像两边的蛋了。比一比它们的底色和斑点。'),
    level: pair('Level {n} of 5', '第 {n} 级，共 5 级'),
    sample: pair('{n} of 12', '12 个中有 {n} 个'),
    voice: pair('Read-aloud voice', '朗读声音')
  };

  const contests = [
    {
      name: pair('Red deer · Antlers lock', '马鹿 · 鹿角相抵'),
      clue: pair('Look for the locked antlers between the stags.', '留意两头雄鹿相抵的鹿角。'),
      result: pair('Stags may roar and walk side by side first. Close rivals sometimes lock antlers and push.', '雄鹿可能先吼叫、并排走。实力接近时，有时会用鹿角相抵、推挤。'),
      alt: pair('Two red deer stags lock antlers in a field.', '两头雄性马鹿在草地上用鹿角相抵。'),
      photo: 'deer.jpg', author: 'Peter Trimming', license: '2.0', file: 'Rutting_Stags_%283%29_-_geograph.org.uk_-_2123169.jpg'
    },
    {
      name: pair('Stag beetles · Jaws grip', '锹甲 · 大颚夹住对手'),
      clue: pair('Look for the long jaws at the front of each beetle.', '留意两只锹甲头前方长长的大颚。'),
      result: pair('A male may use its jaws to grip and lift a rival. Losing its grip can end the contest.', '雄虫会用大颚夹住并举起对手。对手一旦抓不住脚下的东西，就可能败下阵来。'),
      alt: pair('Two male stag beetles face each other with open jaws.', '两只雄性锹甲面对面，张开大颚。'),
      photo: 'beetles.jpg', author: 'Bugman95', license: '3.0', file: 'Lucanus_cervus_cervus_Kampf.JPG'
    },
    {
      name: pair('Northern Pacific rattlesnakes · Bodies rise', '北太平洋响尾蛇 · 抬起上身'),
      clue: pair('Look for the two raised bodies twisting together.', '留意交缠在一起的两条蛇身。'),
      result: pair('These males rise, twist and push. One often gives way and retreats.', '两条雄蛇抬身、扭动、推挤，通常有一方会退开。'),
      alt: pair('Two male rattlesnakes raise and twist the front parts of their bodies.', '两条雄性响尾蛇抬起前半身，相互缠绕。'),
      photo: 'rattlesnakes.jpg', author: 'Dawn Endico', license: '2.0', file: 'Rattlesnake_Dance_03.jpg'
    }
  ];


  const quiz = [
    {
      q: pair('What do “hawk” and “dove” mean in the meadow model?', '草地模型里的“鹰派”和“鸽派”指什么？'),
      options: [pair('Two behaviors in the same kind of bird', '同一种鸟的两种行为'), pair('Two different bird species', '两种不同的鸟'), pair('Young and adult birds', '幼鸟和成年鸟')],
      answer: 0, explain: pair('Hawks fight for the pile. Doves yield to hawks and split seeds with other doves.', '鹰派争抢种子。鸽派遇到鹰派会退让，遇到鸽派会平分。')
    },
    {
      q: pair('Why can the hawk share fall when most birds are hawks?', '为什么大部分鸟都是鹰派时，鹰派比例反而可能下降？'),
      options: [pair('The meadow stops growing seeds', '草地上不再长种子了'), pair('Hawks often meet hawks and pay injury costs', '鹰派常遇到鹰派，还要付出受伤的代价'), pair('Adult hawks turn into doves', '成年鹰派会变成鸽派')],
      answer: 1, explain: pair('A strategy’s payoff changes with the opponents it usually meets.', '一种策略的收益取决于它通常会遇到什么样的对手。')
    },
    {
      q: pair('Food is worth 4 points. Injury costs 10. What is the stable hawk share?', '食物值 4 分，受伤的代价是 10 分。稳定的鹰派比例是多少？'),
      options: [pair('10%', '10%'), pair('80%', '80%'), pair('40%', '40%')],
      answer: 2, explain: pair('Divide food value by injury cost. At 40%, the types earn the same average score.', '用食物价值除以受伤代价。鹰派占 40% 时，两种行为的平均得分相同。')
    },
    {
      q: pair('What makes the mixed population stable in this model?', '这个模型中的混合比例为什么能保持稳定？'),
      options: [pair('Either type gains an advantage when it becomes too rare', '哪一种太少，哪一种就会占优势'), pair('Hawks win every encounter', '鹰派每次都赢'), pair('The birds agree to keep the mix', '鸟儿商量好要维持这个比例')],
      answer: 0, explain: pair('When the hawk share is below the stable level, hawks have the advantage and become more common. When it is above that level, doves have the advantage and the hawk share falls.', '鹰派比例低于平衡点时，鹰派占优，比例会上升。高于平衡点时，鸽派占优，鹰派比例就会下降。')
    },
    {
      q: pair('Why can a stag’s roar help prevent injury?', '为什么雄鹿的吼叫有助于减少受伤？'),
      options: [pair('It makes the antlers harder', '吼叫能让鹿角变硬'), pair('A rival can size it up and withdraw', '对手可以判断它的实力，及时退出'), pair('It guarantees that the two stags are equal', '吼叫保证两头鹿实力相当')],
      answer: 1, explain: pair('A signal can settle a contest before the stags lock antlers.', '一个信号就可能分出高下，双方也就不用真的用鹿角较量。')
    },
    {
      q: pair('Which event shows reciprocity in the roost?', '蝙蝠洞里的哪件事体现了互惠？'),
      options: [pair('Moss returns the help Pip gave yesterday', '苔苔回报了花点昨晚的帮助'), pair('Both bats find food in different places', '两只蝙蝠分别在不同地方找到食物'), pair('Moss accepts food and always keeps its own', '苔苔接受食物，却总把自己的食物留下')],
      answer: 0, explain: pair('Returning a favor is reciprocity. Bats may also share with relatives.', '互惠就是彼此回报。吸血蝠也可能和亲属分享食物。')
    },
    {
      q: pair('How can a client fish learn about a cleaner’s reputation?', '客人鱼怎样了解一条清洁鱼的声誉？'),
      options: [pair('By comparing the cleaners’ sizes', '比较清洁鱼的大小'), pair('By avoiding every cleaner', '避开所有清洁鱼'), pair('By watching how cleaners treat other fish', '观察清洁鱼怎样对待别的鱼')],
      answer: 2, explain: pair('Watching other visits gives a client clues about where to get a good cleaning.', '观察别的鱼被怎样清理，能帮客人选到更合适的清洁鱼。')
    },
    {
      q: pair('What could favor better cuckoo egg copies over many generations?', '什么情况可能让更逼真的杜鹃蛋在很多代以后变得更常见？'),
      options: [pair('Hosts reject eggs that look different more often', '宿主更常丢掉外观不同的蛋'), pair('Adult cuckoos repaint their eggs each night', '成年杜鹃每晚给蛋重新上色'), pair('Hosts always reject every egg', '宿主总把所有的蛋都丢掉')],
      answer: 0, explain: pair('Copies that escape rejection leave more young. Host defenses and egg mimicry can coevolve.', '没被丢掉的杜鹃蛋更有机会留下后代。宿主的防御与杜鹃蛋的拟态可以共同进化。')
    },
    {
      q: pair('One fish eats parasites off another fish. Which label fits this visit?', '一条鱼吃掉另一条鱼身上的寄生虫。这次相遇属于哪种关系？'),
      options: [pair('Competition for food, like the meadow birds', '像草地上的鸟一样争夺食物'), pair('Cooperation that benefits both fish', '让两条鱼都得益的合作'), pair('Brood parasitism, like the cuckoo and host', '像杜鹃与宿主之间的巢寄生')],
      answer: 1, explain: pair('The cleaner gets food and the client loses parasites. Both fish gain from this visit.', '清洁鱼有了食物，客人身上的寄生虫少了。两条鱼都得到了好处。')
    }
  ];


  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const number = id => Number($(`#${id}`).value);
  const pct = value => Math.round(value * 100);
  const signed = value => String(value).replace('-', '−');
  const points = value => format(labels.points, {n: signed(value)});
  const knobIds = ['food', 'cost', 'start'];
  const runLength = 36;
  const meadow = {trace: [], timer: 0, visible: false, wantsPlay: !motion.matches, challenge: new Set()};
  const flock = Array.from({length: 40}, () => document.createElement('i'));
  const sides = {left: 'hawk', right: 'dove'};
  $('#flock').append(...flock);

  function setRange(id, value) {
    text(`${id}-value`, value);
    $(`#${id}`).setAttribute('aria-valuetext', L(value));
  }

  function drawChart() {
    const surface = art.fit($('#population-chart'));
    if (!surface) return;
    const {ctx, width, height} = surface;
    const styles = getComputedStyle($('#hawk-percent'));
    const hawk = styles.color;
    const target = getComputedStyle($('#dove-percent')).color;
    const grid = getComputedStyle($('.population-top div')).backgroundColor;
    const x = generation => 5 + (width - 10) * generation / runLength;
    const y = share => 5 + (height - 10) * (1 - share);
    function line(levels, color, weight) {
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = weight;
      ctx.lineJoin = 'round';
      levels.forEach(([generation, share], index) => {
        if (index) ctx.lineTo(x(generation), y(share));
        else ctx.moveTo(x(generation), y(share));
      });
      ctx.stroke();
    }
    for (const mark of [0, .5, 1]) line([[0, mark], [runLength, mark]], grid, 2);
    const balance = Math.min(1, number('food') / number('cost'));
    ctx.setLineDash([5, 5]);
    line([[0, balance], [runLength, balance]], target, 2);
    ctx.setLineDash([]);
    line(meadow.trace.map((share, step) => [step, share]), hawk, 3);
    if (!meadow.trace.length) return;
    ctx.fillStyle = hawk;
    ctx.beginPath();
    ctx.arc(x(meadow.trace.length - 1), y(meadow.trace.at(-1)), 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  function renderPlayback() {
    const completed = meadow.trace.length > runLength;
    const moved = meadow.trace.length > 1;
    text('run-pop', meadow.wantsPlay ? labels.pause : completed ? labels.replay :
      motion.matches ? labels.skip : moved ? labels.resume : labels.play);
    $('#step-pop').setAttribute('aria-disabled', String(completed));
    $('#meadow-scene').classList.toggle('in-motion', !!meadow.timer);
  }

  function renderPopulation() {
    const share = meadow.trace.at(-1);
    const hawks = pct(share);
    const generation = meadow.trace.length - 1;
    text('generation', String(generation));
    text('hawk-percent', `${hawks}%`);
    text('dove-percent', `${100 - hawks}%`);
    text('target-key', format(labels.balance, {p: pct(Math.min(1, number('food') / number('cost')))}));
    flock.forEach((icon, index) => icon.classList.toggle('hawk', index < Math.round(share * flock.length)));
    drawChart();
  }

  function announceGeneration() {
    const generation = meadow.trace.length - 1;
    const hawks = pct(meadow.trace.at(-1));
    text('population-announcement', pair(
      `Generation ${generation}. Hawks ${hawks}%. Doves ${100 - hawks}%.`,
      `第 ${generation} 代。鹰派占 ${hawks}%，鸽派占 ${100 - hawks}%。`
    ));
  }

  function clearRun() {
    clearInterval(meadow.timer);
    meadow.timer = 0;
  }

  function syncPlayback() {
    if (!meadow.visible || !meadow.wantsPlay || motion.matches || document.hidden) clearRun();
    else if (!meadow.timer) meadow.timer = setInterval(() => {
      advance();
      renderPopulation();
      if (meadow.trace.length > runLength) {
        meadow.wantsPlay = false;
        syncPlayback();
        if ($('#population').contains(document.activeElement)) announceGeneration();
      }
    }, 170);
    renderPlayback();
  }

  function advance() {
    const p = meadow.trace.at(-1);
    const food = number('food');
    const cost = number('cost');
    // The average payoff advantage of hawk is (food − p × cost) / 2.
    // Use a bounded step toward the favored strategy in the next generation.
    const next = p + p * (1 - p) * 1.6 * (food - p * cost) / Math.max(food, cost);
    meadow.trace.push(next);
    const start = number('start');
    if (food === 4 && cost === 10 && Math.abs(next - .4) < .02 && (start === 20 || start === 80)) {
      meadow.challenge.add(start);
      $('#meadow-badge').hidden = meadow.challenge.size < 2;
    }
  }

  function resetPopulation() {
    meadow.trace = [number('start') / 100];
    text('population-announcement', '');
    renderPopulation();
  }

  function renderDuel() {
    const food = number('food');
    const cost = number('cost');
    const payoff = {hh: (food - cost) / 2, hd: food, dh: 0, dd: food / 2};
    Object.entries(payoff).forEach(([key, value]) => text(`pay-${key}`, points(value)));
    const {left, right} = sides;
    const leftKey = left[0] + right[0];
    const rightKey = right[0] + left[0];
    pressed('[data-side="left"]', 'strategy', left);
    pressed('[data-side="right"]', 'strategy', right);
    text('left-score', format(labels.left, {n: signed(payoff[leftKey])}));
    text('right-score', format(labels.right, {n: signed(payoff[rightKey])}));
    const result = {hh: labels.bothFight, hd: labels.leftWins, dh: labels.rightWins, dd: labels.split};
    text('duel-result', result[leftKey]);
    $('.duel-card').dataset.match = leftKey;
    $$('.duel-birds canvas').forEach((canvas, index) => {
      const side = index === 0 ? 'left' : 'right';
      if (canvas.dataset.strategy === sides[side]) return;
      canvas.dataset.strategy = sides[side];
      art.bird(canvas, sides[side]);
    });
  }

  function renderSettings() {
    setRange('food', points(number('food')));
    setRange('cost', points(number('cost')));
    setRange('start', `${number('start')}%`);
    renderDuel();
  }

  let animal = 0;
  function renderPhotoZoom() {
    const zoom = number('detail');
    setRange('detail', `${zoom}%`);
    $('#contest-photo').style.setProperty('--zoom', zoom / 100);
  }

  function renderContest() {
    const specimen = contests[animal];
    const image = $('#contest-photo');
    const source = `animal-game-theory/${specimen.photo}`;
    if (image.getAttribute('src') !== source) image.src = source;
    image.alt = L(specimen.alt);
    text('contest-species', specimen.name);
    text('contest-clue', specimen.clue);
    text('contest-author', specimen.author);
    text('contest-license', `CC BY-SA ${specimen.license}`);
    $('#contest-license').href = `https://creativecommons.org/licenses/by-sa/${specimen.license}/`;
    $('#contest-source').href = `https://commons.wikimedia.org/wiki/File:${specimen.file}`;
    text('contest-result', specimen.result);
    $('#snake-safety').hidden = animal !== 2;
    pressed('[data-animal]', 'animal', animal);
    renderPhotoZoom();
  }

  let night = 1;
  const mealLabel = n => n === 1 ? labels.token : format(labels.tokens, {n});
  function renderBats() {
    const shared = $('#share-first').checked;
    const keeps = $('#keeper').checked;
    const second = night === 2;
    const returns = shared && !keeps;
    const transfer = second ? (returns ? 'left' : 'none') : (shared ? 'right' : 'none');
    const pairScene = $('#roost-pair');
    pairScene.dataset.transfer = transfer;
    text('transfer-arrow', {left: '←', right: '→', none: '·'}[transfer]);
    text('night-label', second ? labels.night2 : labels.night1);
    text('pip-meals', mealLabel(second ? Number(returns) : shared ? 1 : 2));
    text('moss-meals', mealLabel(second ? returns ? 1 : 2 : Number(shared)));
    text('bat-result', second ? keeps ? labels.keepAll : returns ? labels.returnHelp : labels.noHelp :
      shared ? labels.firstShare : labels.firstKeep);
    pressed('[data-night]', 'night', night);
  }

  let cleaner = 'parasites';
  function renderReef() {
    const clean = cleaner === 'parasites';
    $('.reef-scene').dataset.behavior = cleaner;
    pressed('[data-cleaner]', 'cleaner', cleaner);
    text('reef-caption', clean ? labels.reefClean : labels.reefBite);
    text('reef-result', clean ? labels.reefBenefits : labels.reefCosts);
  }

  const nestSamples = [0, .04, .12, .18, .24, .31, .42, .49, .55, .64, .81, 1];
  function setMeter(id, value) {
    const meter = $(`#${id}-meter`);
    const summary = format(labels.sample, {n: value});
    meter.style.setProperty('--fraction', value / nestSamples.length);
    meter.setAttribute('aria-valuenow', value);
    meter.setAttribute('aria-valuetext', L(summary));
    text(`${id}-value`, summary);
  }

  function renderNest() {
    const mimic = number('mimic');
    const detect = number('detect');
    setRange('mimic', format(labels.level, {n: mimic}));
    setRange('detect', format(labels.level, {n: detect}));
    art.egg($('.egg-row div:nth-child(2) canvas'), 1, true, mimic);
    text('egg-clue', mimic >= 3 ? labels.eggClose : labels.eggDifferent);
    // Reuse the same 12 samples on each slider update, so the two effects stay distinct.
    const threshold = 1.15 - .17 * detect;
    setMeter('caught', nestSamples.filter(sample => sample * .65 + .98 - .19 * mimic > threshold).length);
    setMeter('mistake', nestSamples.filter(sample => sample * .53 > threshold).length);
  }

  $('#run-pop').onclick = () => {
    if (meadow.trace.length > runLength) resetPopulation();
    if (motion.matches) {
      while (meadow.trace.length <= runLength) advance();
      renderPopulation();
      announceGeneration();
    } else {
      meadow.wantsPlay = !meadow.wantsPlay;
      if (!meadow.wantsPlay) announceGeneration();
    }
    syncPlayback();
  };
  $('#step-pop').onclick = () => {
    if (meadow.trace.length > runLength) return;
    meadow.wantsPlay = false;
    advance();
    renderPopulation();
    announceGeneration();
    syncPlayback();
  };
  $('#reset-pop').onclick = () => {
    meadow.wantsPlay = false;
    resetPopulation();
    syncPlayback();
    announceGeneration();
  };
  knobIds.forEach(id => {
    $(`#${id}`).oninput = () => {
      resetPopulation();
      renderSettings();
      syncPlayback();
    };
  });
  $$('[data-side]').forEach(button => {
    button.onclick = () => {
      sides[button.dataset.side] = button.dataset.strategy;
      renderDuel();
    };
  });
  $$('[data-animal]').forEach(button => {
    button.onclick = () => { animal = Number(button.dataset.animal); renderContest(); };
  });
  $('#detail').oninput = renderPhotoZoom;
  $$('[data-night]').forEach(button => {
    button.onclick = () => { night = Number(button.dataset.night); renderBats(); };
  });
  $('#share-first').onchange = renderBats;
  $('#keeper').onchange = () => { night = 2; renderBats(); };
  $$('[data-cleaner]').forEach(button => {
    button.onclick = () => { cleaner = button.dataset.cleaner; renderReef(); };
  });
  $('#mimic').oninput = $('#detect').oninput = renderNest;

  function registerReadAloud() {
    const entries = list => list.flatMap(item => [[item.en, 'en'], [item.zh, 'zh']]);
    const staticText = $$('header [data-zh], header [data-zh-html], main [data-zh], main [data-nav]')
      .map(el => el.dataset.nav ? pair(el.dataset.nav, el.dataset.navZh) :
        pair(el.textContent, el.dataset.zh ?? el.dataset.zhHtml));
    const numbers = [
      ...Array.from({length: 37}, (_, n) => pair(String(n), String(n))),
      ...Array.from({length: 101}, (_, n) => pair(`${n}%`, `${n}%`)),
      ...Array.from({length: 12}, (_, i) => pair(`${105 + i * 5}%`, `${105 + i * 5}%`)),
      ...Array.from({length: 35}, (_, i) => i / 2 - 7).flatMap(n => [
        points(n), format(labels.left, {n: signed(n)}), format(labels.right, {n: signed(n)})
      ]),
      ...Array.from({length: 101}, (_, p) => format(labels.balance, {p})),
      ...Array.from({length: 5}, (_, i) => format(labels.level, {n: i + 1})),
      ...Array.from({length: 13}, (_, n) => format(labels.sample, {n})),
      mealLabel(0), mealLabel(1), mealLabel(2)
    ];
    const captions = [
      pair('How do the proportions of hawks and doves change? Watch the square and round marks. The flock can change with each generation.',
        '鹰派和鸽派的比例怎样变化？留意方形和圆形标记。每过一代，鸟群的组成就可能改变。'),
      ...contests.flatMap(({name, clue, result, alt, author, license}) => [
        name, clue, result, alt, pair(author, author), pair(`CC BY-SA ${license}`, `CC BY-SA ${license}`),
        pair(`${name.en} ${clue.en}`, `${name.zh}${clue.zh}`)
      ]),
      ...[labels.night1, labels.night2].map(label => {
        const caption = $('.roost-scene figcaption span');
        return pair(`${label.en} ${caption.textContent}`, `${label.zh}${caption.dataset.zh}`);
      }),
      pair('Roger Culos', 'Roger Culos')
    ];
    Lab.readAll(() => [
      ...entries([...staticText, ...Object.values(labels).filter(label => !label.en.includes('{')), ...numbers, ...captions]),
      ...Lab.blockTexts($('header')), ...Lab.blockTexts($('main'))
    ]);

    const {right, wrong, nextQ, again, done, q} = Lab.UI;
    const pool = quiz.flatMap(({q: question, options, answer, explain}) => [
      question, ...options, explain,
      pair(wrong.en + options[answer].en, wrong.zh + options[answer].zh)
    ]);
    if (Lab.collectAll) Lab.registerPool(entries([
      ...pool, right, nextQ, again,
      ...quiz.map((_, i) => format(q, {n: i + 1, t: quiz.length})),
      ...Array.from({length: quiz.length + 1}, (_, s) => format(done, {s, t: quiz.length}))
    ]));
  }

  function enableVoicePanelKeyboard() {
    const button = $('.lab-voice');
    const sync = () => button.setAttribute('aria-expanded', String(!!$('.lab-vpanel')));
    button.addEventListener('click', () => $('.lab-vpanel :is(select,input,button)')?.focus());
    document.body.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !$('.lab-vpanel')) return;
      event.preventDefault();
      Lab.voicePanel();
      button.focus();
    });
    new MutationObserver(sync).observe(document.body, {childList: true});
    sync();
  }

  registerReadAloud();
  const resize = new ResizeObserver(() => {
    art.landscape($('#landscape'));
    art.nest($('#nest-art'));
    drawChart();
  });
  ['#landscape', '#nest-art', '#population-chart'].forEach(selector => resize.observe($(selector)));
  art.bird($('.perch-left canvas'), 'hawk');
  art.bird($('.perch-right canvas'), 'dove');
  $$('.roost-bat canvas').forEach((canvas, index) => art.bat(canvas, index === 0));
  $$('.egg-row canvas').forEach((canvas, index) => art.egg(canvas, index, false, 1));
  window.addEventListener('labtheme', drawChart);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', drawChart);
  document.addEventListener('visibilitychange', syncPlayback);
  motion.addEventListener('change', () => {
    if (motion.matches) meadow.wantsPlay = false;
    syncPlayback();
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.target.id === 'population') {
        meadow.visible = entry.isIntersecting;
        syncPlayback();
      } else if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, {threshold: .08});

  Lab.ready(() => {
    // The catalog keeps this lesson in its upcoming list until publication.
    const listing = Lab.subject?.soon?.find(topic => topic.id === document.body.dataset.topic);
    const crumb = $('.lab-nav .crumb');
    if (!Lab.topic && listing && crumb) {
      const node = document.createElement('span');
      const title = document.createElement('span');
      node.className = 't';
      title.dataset.zh = listing.zh;
      title.textContent = listing.en;
      node.append('/ ', title);
      crumb.append(node);
    }
    const host = $('#quiz');
    enableVoicePanelKeyboard();
    Lab.quiz(host, quiz, {count: quiz.length});
    const question = $('.qtext', host);
    const next = $('.qnext', host);
    const feedback = $('.feedback', host);
    $('.explain', host).id = 'quiz-explanation';
    next.setAttribute('aria-describedby', 'quiz-explanation');
    question.tabIndex = -1;
    feedback.setAttribute('role', 'status');
    feedback.setAttribute('aria-atomic', 'true');
    host.addEventListener('click', event => {
      if (event.target.closest('.opt') && next.style.display !== 'none') next.focus({preventScroll: true});
      if (event.target.closest('.qnext')) question.focus();
    });
    resetPopulation();
    observer.observe($('#population'));
    observer.observe($('.roost-scene'));
  });

  Lab.onLang(() => {
    document.title = `${$('#wild-title').textContent} · ${L(Lab.UI.home)}`;
    const voice = $('.lab-voice');
    if (voice) {
      $('.lab-vpanel')?.remove();
      voice.title = L(labels.voice);
      voice.setAttribute('aria-label', voice.title);
    }
    const theme = $('.lab-theme');
    if (theme) {
      theme.title = L(Lab.UI.theme);
      theme.setAttribute('aria-label', theme.title);
    }
    $$('.lab-lang button').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang));
    });
    renderSettings();
    renderPopulation();
    renderPlayback();
    renderContest();
    renderBats();
    renderReef();
    renderNest();
    if ($('#population-announcement').textContent) announceGeneration();
  });
})();
