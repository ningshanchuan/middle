(() => {
  const o = (en, zh) => ({ en, zh });
  const $ = id => document.getElementById(id);
  const L = pair => Lab.L(pair);
  const rows = pair => [[pair.en, 'en'], [pair.zh, 'zh']];
  const lessonTitle = o('Carbon and Energy in a Meadow', '草地里的碳和能量');
  const stockLabels = {
    air: o('Carbon dioxide in air', '空气中的二氧化碳'),
    grass: o('Grass', '草'),
    hopper: o('Grasshopper', '蚱蜢'),
    bird: o('Bird', '鸟'),
    litter: o('Litter and waste', '凋落物和粪便'),
    fungi: o('Decomposers', '分解者'),
    heat: o('Heat already released', '已经散出的热')
  };
  const stages = [
    {
      label: o('Overview', '全景'),
      title: o('Carbon and energy in the model', '模型中的碳和能量'),
      story: o('Watch one carbon atom make a full loop. Move the slider to see the ledgers for each event.', '先看一个碳原子绕回起点。再拖动滑块，查看每一步的两本账。'),
      carbon: o('At the start, all the carbon we will track is in the air.', '起初，要追踪的碳都在空气中。'),
      energy: o('At the start, the model grass has yet to capture sunlight.', '起初，模型中的草还没捕获光能。')
    },
    {
      label: o('Grow', '生长'),
      title: o('A leaf catches the light', '一片草叶捕获光能'),
      story: o('During photosynthesis, grass uses energy from sunlight to make sugars. The carbon in those sugars comes from carbon dioxide in the air.', '光合作用时，草利用阳光提供的能量制造糖。糖中的碳来自空气中的二氧化碳。'),
      carbon: o('Carbon moves from carbon dioxide into sugars in the grass.', '二氧化碳里的碳进入草叶制造的糖中。'),
      energy: o('The grass stores captured light energy as chemical energy.', '草把捕获的光能转化为储存在有机物中的化学能。')
    },
    {
      label: o('Eat', '取食'),
      title: o('A grasshopper takes a bite', '蚱蜢咬下一口草叶'),
      story: o('The grasshopper takes in matter and chemical energy together when it eats the leaf.', '蚱蜢吃下草叶时，同时获得了叶片中的物质和化学能。'),
      carbon: o('Carbon in the swallowed leaf moves into the grasshopper.', '被吃下的草叶把碳带进蚱蜢体内。'),
      energy: o('Only the energy in the portion eaten moves into the grasshopper.', '只有被吃下的那部分草叶所含的能量转移给了蚱蜢。')
    },
    {
      label: o('Hunt', '捕食'),
      title: o('The bird catches a grasshopper', '鸟捕到一只蚱蜢'),
      story: o('The food chain reaches the bird. Watch the ribbon narrow as less energy moves on.', '食物链延伸到鸟。光带变细了，因为继续传递的能量变少了。'),
      carbon: o('Some carbon from the grasshopper moves into the bird.', '蚱蜢体内的一部分碳转移到了鸟体内。'),
      energy: o('Only part of the energy that reached the grasshopper reaches the bird.', '传给蚱蜢的能量，只有一部分传给了鸟。')
    },
    {
      label: o('Fall', '凋落'),
      title: o('Leaves and waste land together', '枯叶和粪便落到地面'),
      story: o('A leaf falls and the grasshopper leaves waste. Both deliver material to the meadow floor.', '草叶枯萎落地，蚱蜢也排出粪便。这些物质都到了地表。'),
      carbon: o('Fallen leaves and waste carry carbon to the ground.', '枯叶和粪便把碳带到地表。'),
      energy: o('Litter and waste still contain stored chemical energy.', '凋落物和粪便中仍然储存着化学能。')
    },
    {
      label: o('Respire', '呼吸'),
      title: o('Carbon and energy during respiration', '呼吸作用中的碳和能量'),
      story: o('Cells in the grass, grasshopper, and bird break down sugars. Follow the paths out of their bodies.', '草、蚱蜢和鸟的细胞都会分解糖等有机物。跟着光路看它们的去向。'),
      carbon: o('Cellular respiration sends some carbon back to the air as carbon dioxide.', '呼吸作用让一部分碳以二氧化碳的形式回到空气中。'),
      energy: o('Respiration makes energy available to cells. Eventually that energy spreads as heat.', '呼吸作用为细胞的生命活动提供能量。这些能量最终以热的形式散到周围。')
    },
    {
      label: o('Decay', '分解'),
      title: o('Decomposers break down litter and waste', '分解者分解凋落物和粪便'),
      story: o('Fungi and bacteria break down litter and waste. Some of the carbon returns to the air and can enter a new leaf.', '真菌和细菌分解凋落物和粪便。一部分碳回到空气中，又可以进入新的草叶。'),
      carbon: o('Some carbon stays in decomposers in this model. Some returns to the air.', '在这个模型中，一部分碳留在分解者体内，一部分回到空气中。'),
      energy: o('Decomposers store some chemical energy and release some energy as heat.', '分解者储存一部分化学能，也有一部分能量以热的形式散出。')
    }
  ];

  const units = { carbon: o('carbon units', '个碳单位'), energy: o('energy units', '个能量单位') };
  const play = o('Play motion', '播放动画');
  const pause = o('Pause motion', '暂停动画');
  const speechUnavailable = o('Speech is unavailable in this browser. The values are shown above.', '当前浏览器无法朗读。数据见上方。');

  // Each transfer has a source and destination. Sunlight is the only external input.
  function events(extra) {
    const extraEnergy = extra * 2.5;
    const event = (carbon, energy) => ({ carbon, energy });
    return [
      event([], []),
      event([['air', 'grass', 40]], [['sun', 'grass', 100]]),
      event([['grass', 'hopper', 16]], [['grass', 'hopper', 40]]),
      event([['hopper', 'bird', 6]], [['hopper', 'bird', 15]]),
      event(
        [['grass', 'litter', 8 + extra], ['hopper', 'litter', 4]],
        [['grass', 'litter', 20 + extraEnergy], ['hopper', 'litter', 10]]
      ),
      event(
        [['grass', 'air', 8], ['hopper', 'air', 4], ['bird', 'air', 4]],
        [['grass', 'heat', 20], ['hopper', 'heat', 10], ['bird', 'heat', 10]]
      ),
      event(
        [['litter', 'fungi', 12 + extra], ['fungi', 'air', 6 + extra / 2]],
        [['litter', 'fungi', 30 + extraEnergy], ['fungi', 'heat', 18 + extraEnergy * .6]]
      )
    ];
  }

  function account(sequence, index) {
    const carbon = { air: 100, grass: 0, hopper: 0, bird: 0, litter: 0, fungi: 0 };
    const energy = { grass: 0, hopper: 0, bird: 0, litter: 0, fungi: 0, heat: 0 };
    let incoming = 0;
    for (const event of sequence.slice(0, index + 1)) {
      for (const [from, to, amount] of event.carbon) {
        carbon[from] -= amount;
        carbon[to] += amount;
      }
      for (const [from, to, amount] of event.energy) {
        if (from === 'sun') incoming += amount;
        else energy[from] -= amount;
        energy[to] += amount;
      }
    }
    const carbonTotal = Object.values(carbon).reduce((sum, amount) => sum + amount, 0);
    const stored = Object.values(energy).reduce((sum, amount) => sum + amount, 0) - energy.heat;
    return { carbon, energy, carbonTotal, incoming, stored };
  }

  function trailsFor(event, order = 0) {
    return [
      ...event.energy.map(([from, to, amount]) => ({ from, to, amount, kind: to === 'heat' ? 'heat' : 'energy', order })),
      ...event.carbon.map(([from, to, amount]) => ({ from, to, amount, kind: 'carbon', order }))
    ];
  }

  const baseline = events(0);
  const overview = [
    ...[1, 2, 3].flatMap(index => trailsFor(baseline[index], index - 1)),
    ...trailsFor({ carbon: [baseline[5].carbon[2]], energy: [baseline[5].energy[2]] }, 3)
  ].map(trail => ({ ...trail, preview: true }));

  function listen(id, getText) {
    const button = $(id);
    const status = document.createElement('span');
    status.className = 'speech-status pline';
    status.setAttribute('role', 'status');
    button.after(status);
    const unavailable = () => { status.textContent = L(speechUnavailable); };
    button.addEventListener('click', () => {
      status.textContent = '';
      if (!window.speechSynthesis) {
        unavailable();
        return;
      }
      Lab.speak(getText(), { inner: true, onend: ok => { if (ok === false) unavailable(); } });
    });
    Lab.onLang(() => { if (status.textContent) unavailable(); });
  }

  function withUnits(amount, kind) {
    return Lab.lang === 'zh' ? amount + L(units[kind]) : amount + ' ' + L(units[kind]);
  }

  function ledgerRows(host, keys) {
    return keys.map(key => {
      const item = document.createElement('div');
      const term = document.createElement('dt');
      const value = document.createElement('dd');
      value.setAttribute('data-noread', '');
      item.append(term, value);
      host.append(item);
      return { key, term, value };
    });
  }

  function ledgerBar(host, keys) {
    return keys.map((key, index) => {
      const segment = document.createElement('span');
      segment.dataset.stock = key;
      segment.className = 'storage-' + 'abcdef'[index];
      host.append(segment);
      return { key, segment };
    });
  }

  function meadow() {
    const canvas = $('meadowCanvas');
    const scene = window.createMeadowScene(canvas);
    const playButton = $('meadowPlay');
    const eventRange = $('eventRange');
    const litterRange = $('litterRange');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const carbonKeys = ['air', 'grass', 'hopper', 'bird', 'litter', 'fungi'];
    const energyKeys = ['grass', 'hopper', 'bird', 'litter', 'fungi', 'heat'];
    const carbonRows = ledgerRows($('carbonRows'), carbonKeys);
    const energyRows = ledgerRows($('energyRows'), energyKeys);
    const carbonBar = ledgerBar($('carbonBar'), carbonKeys);
    const energyBar = ledgerBar($('energyBar'), ['stored', 'heat']);
    const buttons = stages.map((stage, index) => {
      const button = document.createElement('button');
      button.className = 'event-button pline';
      button.type = 'button';
      button.addEventListener('click', () => select(index));
      $('eventButtons').append(button);
      return button;
    });
    let index = 0;
    let extra = 0;
    let sequence = baseline;
    let playing = true;
    let replaying = false;
    let inView = false;
    let timer = 0;
    let trail = overview;
    let books = account(sequence, index);
    const fall = 4;
    const last = stages.length - 1;
    const interval = 2800;

    function syncPlayback() {
      clearTimeout(timer);
      const running = playing && inView && !document.hidden && !reduced.matches;
      scene.show(trail, index === fall ? 2 + extra / 2 : 0, running);
      playButton.hidden = reduced.matches;
      $('playText').textContent = L(playing ? pause : play);
      $('playIcon').textContent = playing ? 'Ⅱ' : '▶';
      if (running && replaying) timer = setTimeout(() => {
        if (index + 1 === last) replaying = false;
        move(index + 1);
      }, interval);
    }

    function updateLedgers() {
      const stage = stages[index];
      $('eventTitle').textContent = L(stage.title);
      $('eventStory').textContent = L(stage.story);
      $('carbonNote').textContent = L(stage.carbon);
      $('energyNote').textContent = L(stage.energy);
      eventRange.value = index;
      eventRange.setAttribute('aria-valuetext', L(stage.label));
      $('eventValue').textContent = L(stage.label);
      buttons.forEach((button, i) => {
        button.textContent = L(stages[i].label);
        if (i === index) button.setAttribute('aria-current', 'step');
        else button.removeAttribute('aria-current');
      });
      for (const [entries, values] of [[carbonRows, books.carbon], [energyRows, books.energy]]) {
        for (const { key, term, value } of entries) {
          term.textContent = L(stockLabels[key]);
          value.textContent = values[key];
        }
      }
      $('carbonTotal').textContent = withUnits(books.carbonTotal, 'carbon');
      $('energyTotal').textContent = withUnits(books.stored + ' + ' + books.energy.heat + ' = ' + books.incoming, 'energy');
      for (const { key, segment } of carbonBar) segment.style.width = books.carbon[key] + '%';
      energyBar[0].segment.style.width = books.stored + '%';
      energyBar[1].segment.style.width = books.energy.heat + '%';
      syncPlayback();
    }

    function move(next) {
      index = next;
      books = account(sequence, index);
      trail = index ? trailsFor(sequence[index]) : overview;
      updateLedgers();
    }

    function select(next) {
      replaying = false;
      move(next);
    }

    function pulseValues(run) {
      const previous = account(run, last - 1);
      const end = account(run, last);
      return { carbon: end.carbon.air - previous.carbon.air, heat: end.energy.heat - previous.energy.heat };
    }
    const reference = pulseValues(baseline);
    const ceiling = pulseValues(events(Number(litterRange.max)));

    function comparePulse() {
      const result = pulseValues(sequence);
      $('litterValue').textContent = withUnits(extra, 'carbon');
      litterRange.setAttribute('aria-valuetext', $('litterValue').textContent);
      $('pulseCarbon').textContent = withUnits(reference.carbon + ' → ' + result.carbon, 'carbon');
      $('pulseHeat').textContent = withUnits(reference.heat + ' → ' + result.heat, 'energy');
      $('pulseCarbonBar').style.width = result.carbon / ceiling.carbon * 100 + '%';
      $('pulseHeatBar').style.width = result.heat / ceiling.heat * 100 + '%';
      for (const [id, key] of [['pulseCarbonBar', 'carbon'], ['pulseHeatBar', 'heat']]) {
        $(id).parentElement.style.setProperty('--baseline', reference[key] / ceiling[key] * 100 + '%');
      }
    }

    eventRange.addEventListener('input', () => select(Number(eventRange.value)));
    litterRange.addEventListener('input', () => {
      extra = Number(litterRange.value);
      sequence = events(extra);
      comparePulse();
      select(fall);
    });
    playButton.addEventListener('click', () => {
      playing = !playing;
      syncPlayback();
    });
    $('litterReplay').addEventListener('click', () => {
      replaying = !reduced.matches;
      playing = replaying;
      move(replaying ? fall : last);
      (replaying ? playButton : eventRange).focus({ preventScroll: true });
      $('meadowStage').scrollIntoView({ block: 'start', behavior: replaying ? 'smooth' : 'instant' });
    });
    listen('hearCarbon', () => {
      const { air } = books.carbon;
      return L(o(
        'The air holds ' + air + ' carbon units. All stores together hold ' + books.carbonTotal + ' carbon units.',
        '空气中有 ' + air + ' 个碳单位。各处合起来共有 ' + books.carbonTotal + ' 个碳单位。'
      ));
    });
    listen('hearEnergy', () =>
      L(o(
        books.stored + ' energy units stored plus ' + books.energy.heat + ' released as heat equals ' + books.incoming + ' captured from sunlight.',
        '储存的 ' + books.stored + ' 个能量单位，加上以热散出的 ' + books.energy.heat + ' 个单位，等于从阳光捕获的 ' + books.incoming + ' 个单位。'
      ))
    );
    listen('hearPulse', () => {
      const result = pulseValues(sequence);
      return L(o(
        'During decay, carbon returned to air goes from ' + reference.carbon + ' to ' + result.carbon + ' carbon units. Heat released goes from ' + reference.heat + ' to ' + result.heat + ' energy units.',
        '分解时，返回空气的碳从 ' + reference.carbon + ' 个单位变为 ' + result.carbon + ' 个单位。散出的热从 ' + reference.heat + ' 个单位变为 ' + result.heat + ' 个单位。'
      ));
    });
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncPlayback();
    }).observe(canvas);
    document.addEventListener('visibilitychange', syncPlayback);
    reduced.addEventListener('change', () => {
      if (reduced.matches && replaying) {
        replaying = false;
        move(last);
      } else syncPlayback();
    });
    Lab.onLang(() => {
      updateLedgers();
      comparePulse();
    });
  }

  const boundaryNotes = [
    o('With the air outside, the ledger counts 18 units in organisms and litter. The other 82 units are outside in the air.', '空气在边界外，账本只记录生物和凋落物中的 18 个碳单位。另有 82 个在边界外的空气中。'),
    o('With the air inside, the ledger counts all 100 carbon units.', '把空气也算进去，账本共记录 100 个碳单位。')
  ];

  function boundary() {
    const control = $('includeAir');
    const update = () => { $('boundaryStory').textContent = L(boundaryNotes[Number(control.checked)]); };
    control.addEventListener('change', update);
    Lab.onLang(update);
  }

  const earthRoutes = [
    {
      label: o('Air ↔ Plants → Soil', '空气 ↔ 植物 → 土壤'),
      note: o('Plants take in carbon dioxide. Respiration sends carbon back to the air. Dead plant material can add carbon to soil.', '植物吸收二氧化碳。呼吸作用让碳回到空气中。枯死的植物还能给土壤带来碳。')
    },
    {
      label: o('Air ↔ Surface ocean', '空气 ↔ 表层海洋'),
      note: o('Carbon dioxide can dissolve in seawater. It can also move back into the air from the ocean surface.', '二氧化碳可以溶入海水，也可以从海面回到空气中。')
    },
    {
      label: o('Ocean life → Sediments', '海洋生物 → 沉积物'),
      note: o('Some remains of ocean organisms sink to the seabed. Carbon can stay buried in ocean sediments for a long time.', '一些海洋生物的遗骸会沉到海底。碳可以长时间留在海底沉积物中。')
    }
  ];

  function earth() {
    let selected = 0;
    const buttons = earthRoutes.map((route, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'route-button pline';
      button.addEventListener('click', () => {
        selected = index;
        update();
      });
      $('earthRoutes').append(button);
      return button;
    });
    function update() {
      buttons.forEach((button, index) => {
        button.textContent = L(earthRoutes[index].label);
        button.setAttribute('aria-pressed', String(index === selected));
      });
      $('earthStory').textContent = L(earthRoutes[selected].note);
    }
    Lab.onLang(update);
  }

  const springData = [
    {
      label: o('Captured by producers', '生产者捕获的能量'), value: 20810,
      note: o('Plants and other producers captured this energy. Their cells used some of it for life processes.', '这是植物等生产者捕获的能量。它们的细胞用掉其中一部分，维持生命活动。')
    },
    {
      label: o('To primary consumers', '传给初级消费者'), value: 3373,
      note: o('Primary consumers eat producers. Some of the energy in producers also reaches decomposers or spreads as heat.', '初级消费者取食生产者。生产者捕获的能量，也有一部分传给分解者或以热的形式散出。')
    },
    {
      label: o('To secondary consumers', '传给次级消费者'), value: 383,
      note: o('Secondary consumers get energy by eating primary consumers.', '次级消费者通过取食初级消费者获得能量。')
    },
    {
      label: o('To third-level consumers', '传给三级消费者'), value: 21,
      note: o('Third-level consumers eat secondary consumers. About one thousandth of the energy captured by producers reached this level.', '三级消费者取食次级消费者。传到这一级的能量，约占生产者捕获能量的千分之一。')
    }
  ];
  const number = new Intl.NumberFormat('en-US');
  const formatNumber = value => number.format(value);
  const share = value => +(value * 100 / springData[0].value).toPrecision(3);

  function springs() {
    let selected = 0;
    const buttons = springData.map((level, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'spring-button pline';
      button.innerHTML = '<span></span><span data-noread></span><span class="spring-track" aria-hidden="true"><i></i></span>';
      button.children[1].textContent = formatNumber(level.value);
      button.querySelector('i').style.width = share(level.value) + '%';
      button.addEventListener('click', () => {
        selected = index;
        update();
      });
      $('springRows').append(button);
      return button;
    });
    function update() {
      const level = springData[selected];
      buttons.forEach((button, i) => {
        button.firstElementChild.textContent = L(springData[i].label);
        button.setAttribute('aria-pressed', String(i === selected));
      });
      $('springNumbers').textContent = formatNumber(level.value) + ' · ' + share(level.value) + '%';
      $('springStory').textContent = L(level.note);
    }
    listen('hearSpring', () => {
      const level = springData[selected];
      return L(o(
        formatNumber(level.value) + ' kilocalories per square meter per year. ' + share(level.value) + ' percent of captured energy.',
        '每平方米每年 ' + formatNumber(level.value) + ' 千卡，占捕获能量的百分之 ' + share(level.value) + '。'
      ));
    });
    Lab.onLang(update);
  }

  const quiz = [
    {
      q: o('Where does a growing grass leaf get the carbon it uses to make sugars?', '正在生长的草叶从哪里获得制造糖所需的碳？'),
      options: [o('Carbon dioxide in the air', '空气中的二氧化碳'), o('The light that hits the leaf', '照到草叶上的光'), o('Oxygen in the air', '空气中的氧气')],
      answer: 0, explain: o('Carbon dioxide supplies carbon atoms. Sunlight provides the energy for photosynthesis.', '二氧化碳提供碳原子。阳光为光合作用提供能量。')
    },
    {
      q: o('What moves into a grasshopper when it bites a grass leaf?', '蚱蜢吃下一口草叶时，什么进入了蚱蜢体内？'),
      options: [o('Energy alone', '只有能量'), o('Carbon alone', '只有碳'), o('Carbon in the leaf and stored chemical energy', '草叶中的碳和储存的化学能')],
      answer: 2, explain: o('Food carries carbon in its molecules. Those molecules also store chemical energy.', '食物的分子里含有碳，也储存着化学能。')
    },
    {
      q: o('What routes can carbon from a fallen leaf take during decay?', '枯叶中的碳在分解过程中可以去哪里？'),
      options: [o('Only the air', '只能到空气中'), o('Into decomposers, soil, or the air', '可以进入分解者、土壤或空气'), o('Only into other living plants', '只能进入其他活的植物')],
      answer: 1, explain: o('Decomposers take in carbon from the leaf. Some carbon stays in them or in soil. Some returns to the air as CO₂.', '分解者从枯叶中获得碳。一部分碳留在分解者体内或土壤中，一部分以二氧化碳的形式回到空气中。')
    },
    {
      q: o('What happens to carbon and energy as a bird’s cells carry out respiration?', '鸟的细胞进行呼吸作用时，碳和能量怎样转移？'),
      options: [o('Some carbon returns as CO₂, and energy eventually spreads as heat.', '部分碳以二氧化碳的形式返回空气，能量最终以热的形式散开。'), o('Carbon becomes heat, and energy becomes CO₂.', '碳变成热，能量变成二氧化碳。'), o('Both go straight back to the grass as food.', '两者都直接变成草的养料。')],
      answer: 0, explain: o('CO₂ is matter with carbon atoms. Heat is energy moving into the surroundings.', '二氧化碳是由原子组成的物质，其中含有碳。热是传到周围环境中的能量。')
    },
    {
      q: o('The model captured 100 energy units. If 58 left as heat, how many are still stored?', '模型中捕获了 100 个能量单位，其中 58 个以热的形式散出。还储存着多少？'),
      options: [o('58 energy units', '58 个能量单位'), o('158 energy units', '158 个能量单位'), o('42 energy units', '42 个能量单位')],
      answer: 2, explain: o('Stored energy and heat out add up to 100. Subtract 58 from 100 to get 42.', '储存的能量和散出的热合计为 100 个单位。100 减 58，剩下 42 个单位。')
    },
    {
      q: o('Suppose the air is outside the system boundary. Which event brings carbon into the meadow’s living parts?', '如果把空气划到系统边界外，哪个过程能把碳带进草地的生物体内？'),
      options: [o('Cellular respiration', '呼吸作用'), o('Photosynthesis', '光合作用'), o('Heat spreading out', '热向周围散开')],
      answer: 1, explain: o('During photosynthesis, grass takes carbon from CO₂ outside the boundary and builds it into leaf matter inside.', '光合作用使草利用边界外的二氧化碳，把其中的碳变成边界内草叶的一部分。')
    },
    {
      q: o('In the model, extra leaves fall and then decay. How do the two ledgers change during decay?', '模型中，更多草叶落地后分解。这次分解让两本账发生了什么变化？'),
      options: [o('The total tracked carbon increases, and less heat is released.', '追踪的碳总量增加，散出的热减少。'), o('More energy returns to the sun, and less carbon returns to the air.', '更多能量回到太阳，更少的碳回到空气。'), o('More carbon returns to air and more heat is released.', '更多碳回到空气中，也有更多能量以热的形式散出。')],
      answer: 2, explain: o('More material reaches the decomposers. Their respiration returns more carbon to air and releases more heat in this model.', '在这个模型里，分解者获得更多有机物。它们的呼吸作用把更多碳送回空气，也散出更多热。')
    },
    {
      q: o('Why does the meadow need more sunlight even after carbon returns to its leaves?', '即使碳能回到叶片，草地为什么还需要不断获得阳光？'),
      options: [o('Dispersed heat is unavailable to the grass for making sugars.', '草无法利用已经散开的热来制造糖。'), o('Carbon atoms disappear every time a leaf falls.', '草叶每次落地时，碳原子都会消失。'), o('Decomposers turn heat back into sunlight at night.', '分解者在夜里会把热变回阳光。')],
      answer: 0, explain: o('Carbon atoms can be reused. In this meadow, photosynthesis requires a fresh input of light energy.', '碳原子可以循环利用。草地要持续进行光合作用，就需要新的光能输入。')
    }
  ];

  function registerReading() {
    const staticText = [...document.querySelectorAll('.meadow-page [data-zh], .meadow-page [data-zh-html]')];
    const probe = document.createElement('span');
    const labels = staticText.map(node => {
      if (node.dataset.zh) return o(node.dataset.en ?? node.textContent.trim(), node.dataset.zh);
      const plain = html => {
        probe.innerHTML = html;
        return probe.textContent.trim();
      };
      return o(plain(node.dataset.enHtml ?? node.innerHTML), plain(node.dataset.zhHtml));
    });
    const stageText = stages.flatMap(stage => Object.values(stage));
    const springText = springData.flatMap(level => [level.label, level.note]);
    const routeText = earthRoutes.flatMap(route => [route.label, route.note]);
    const sections = [...document.querySelectorAll('.meadow-page [data-nav]')].map(node => o(node.dataset.nav, node.dataset.navZh));
    const all = [...labels, ...Object.values(stockLabels), ...Object.values(units),
      ...stageText, ...springText, ...routeText, ...boundaryNotes, ...sections,
      lessonTitle, play, pause, speechUnavailable];
    Lab.readAll(() => all.flatMap(rows));
    if (Lab.collectAll) {
      const { q, right, wrong, nextQ, again, done } = Lab.UI;
      const feedback = quiz.map(item => o(wrong.en + item.options[item.answer].en, wrong.zh + item.options[item.answer].zh));
      const count = quiz.length;
      const renderCounter = (template, field, value) => o(
        template.en.replace(field, value).replace('{t}', count),
        template.zh.replace(field, value).replace('{t}', count)
      );
      const counters = quiz.map((item, index) => renderCounter(q, '{n}', index + 1));
      const scoreLabel = o(done.en.replace(/^🎉\s*/u, ''), done.zh.replace(/^🎉\s*/u, ''));
      const scores = Array.from({ length: count + 1 }, (_, score) => renderCounter(scoreLabel, '{s}', score));
      Lab.registerPool([...quiz.flatMap(item => [item.q, ...item.options, item.explain]),
        ...feedback, ...counters, ...scores, right, nextQ, again].flatMap(rows));
    }
  }

  Lab.ready(() => {
    registerReading();
    // The shared reader includes .pline in its readable blocks.
    document.querySelectorAll('.meadow-page [data-read-block], .meadow-page [data-zh]:is(a, button), #playText')
      .forEach(node => node.classList.add('pline'));
    const images = [...document.querySelectorAll('.meadow-page [data-alt-zh]')].map(img => [img, o(img.alt, img.dataset.altZh)]);
    let previewCrumb;
    if (!Lab.topic) {
      // Direct previews can open while the catalog still marks this lesson as upcoming.
      previewCrumb = document.createElement('span');
      previewCrumb.className = 't';
      document.querySelector('.lab-nav .crumb')?.append(previewCrumb);
    }
    const navLabels = [
      ['.lab-nav .home', Lab.UI.home],
      ['.lab-nav .crumb a', o('Biology topics', '生物主题')],
      ['.lab-nav .lab-voice', o('Read-aloud voice', '朗读声音')],
      ['.lab-nav .lab-theme', Lab.UI.theme]
    ];
    Lab.onLang(() => {
      document.title = L(lessonTitle) + ' · ' + L(o('Genius Classroom', '天才课堂'));
      if (previewCrumb) previewCrumb.textContent = '/ ' + L(lessonTitle);
      for (const [img, alt] of images) img.alt = L(alt);
      for (const [selector, label] of navLabels) {
        const element = document.querySelector(selector);
        if (element) {
          element.title = L(label);
          element.setAttribute('aria-label', L(label));
        }
      }
      for (const button of document.querySelectorAll('.lab-lang button')) {
        button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang));
      }
    });
    meadow();
    boundary();
    earth();
    springs();
    const quizHost = $('meadowQuiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length, pool: quiz });
    const question = quizHost.querySelector('.qtext');
    const feedback = quizHost.querySelector('.feedback');
    const next = quizHost.querySelector('.qnext');
    question.tabIndex = -1;
    new MutationObserver(() => question.querySelector('span[data-noread]')?.removeAttribute('data-noread'))
      .observe(question, { childList: true });
    feedback.classList.add('pline');
    feedback.setAttribute('role', 'status');
    quizHost.querySelector('.explain').setAttribute('aria-live', 'polite');
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) next.focus();
      if (event.target === next) question.focus();
    });
  });
})();
