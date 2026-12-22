(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const copy = [];
  const words = (en, zh) => {
    const pair = { en, zh };
    copy.push(pair);
    return pair;
  };
  const readingRows = items => items.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  const staticCopy = el => ({
    en: (el.dataset.en || el.textContent).trim(),
    zh: el.dataset.zh
  });
  const staticReading = $$('main [data-zh], header [data-zh], .agent-skip, .lab-nav [data-zh], .lab-footer [data-zh]')
    .filter(el => !el.closest('[data-noread]')).map(staticCopy);
  const derivedReading = [];
  const template = (en, zh, variants) => {
    const make = (str, values) => str.replace(/\{(\w+)\}/g, (_, k) => values[k]);
    const pair = values => ({ en: make(en, values), zh: make(zh, values) });
    const render = values => L(pair(values));
    render.variants = variants.map(pair);
    derivedReading.push(...render.variants);
    return render;
  };
  const lastRender = new WeakMap();
  const renderContent = (el, property, value) => {
    if (lastRender.get(el) === value) return;
    el[property] = value;
    lastRender.set(el, value);
  };
  const setText = (selector, value) => renderContent($(selector), 'textContent', L(value));
  const setMarkup = (selector, html) => renderContent($(selector), 'innerHTML', html);
  const announce = (selector, ...parts) => setText(selector, parts.map(L).join(' '));
  const control = (id, text, action, options = {}) => ({ id, text, action, ...options });
  function showControls(host, controls, focusFallback) {
    const active = document.activeElement;
    const activeKey = host.contains(active) ? active.dataset.control : null;
    const existing = new Map(Array.from(host.children, el => [el.dataset.control, el]));
    for (const [index, config] of controls.entries()) {
      const { id, text, action, primary, pressed, disabled } = config;
      const button = existing.get(id) || document.createElement('button');
      button.type = 'button';
      button.dataset.control = id;
      button.className = 'agent-button' + (primary ? ' primary' : '');
      renderContent(button, 'textContent', L(text));
      button.disabled = Boolean(disabled);
      if (pressed === undefined) button.removeAttribute('aria-pressed');
      else button.setAttribute('aria-pressed', pressed);
      button.onclick = action;
      if (host.children[index] !== button) host.insertBefore(button, host.children[index] || null);
      existing.delete(id);
    }
    existing.forEach(button => button.remove());
    if (activeKey && (!host.contains(active) || active.disabled || document.activeElement !== active)) {
      (host.querySelector('button:not(:disabled)') || focusFallback)?.focus({ preventScroll: true });
    }
  }

  const next = words('Next step', '下一步');
  const play = words('Play steps', '连续播放');
  const pause = words('Pause', '暂停');
  const won = words('★ Mission complete', '★ 任务完成');
  const clues = {
    search: {
      icon: '⌕',
      name: words('Search', '搜索'),
      plan: words('Find the museum’s hours and ticket price.', '先查博物馆的开放时间和票价。'),
      result: words('Saturday hours: 10 a.m. to 4 p.m. Tickets cost $10 each.', '周六上午 10 点到下午 4 点开放。每张票 10 美元。')
    },
    weather: {
      icon: '☀',
      name: words('Weather', '天气预报'),
      plan: words('Check the forecast before choosing a route.', '选路线前，先查看天气预报。'),
      sun: words('Saturday forecast: sunny. The park path is an option.', '周六预报晴天，可以走公园小路。'),
      rain: words('Saturday forecast: rain. Keep the group out of the rain.', '周六预报有雨，给大家找条避雨路线。')
    },
    map: {
      icon: '◇',
      name: words('Map', '地图'),
      plan: words('Use the forecast and trip rule to choose a route.', '根据预报和出行规则选路线。'),
      park: words('Bus and park walk. Round-trip fare: $4 per person.', '坐公交，再穿过公园。往返每人 4 美元。'),
      covered: words('Covered shuttle route. Round-trip fare: $6 per person.', '乘接驳车，全程可避雨。往返每人 6 美元。'),
      parkRoute: words('Bus and park walk', '公交加公园步行'),
      coveredRoute: words('Covered shuttle route', '全程可避雨的接驳路线')
    },
    calendar: {
      icon: '◷',
      name: words('Calendar', '日历'),
      plan: words('Find a time when all four friends are free.', '找一个四位朋友都有空的时间。'),
      result: words('A friend has practice at 10 a.m. All four are free from noon.', '上午 10 点有一位朋友要训练。中午起四人都有空。')
    },
    calc: {
      icon: '+',
      name: words('Calculator', '计算器'),
      plan: words('Add tickets and return fares for four people.', '把四个人的门票和往返车费加起来。'),
      exact: template('$40 for tickets + ${fare} for travel = ${total} total.', '门票 40 美元，加上车费 {fare} 美元，一共 {total} 美元。', [{ fare: 16, total: 56 }, { fare: 24, total: 64 }])
    },
    code: {
      icon: '⌘',
      name: words('Code', '代码'),
      plan: words('Run a small program to format the trip notes.', '运行小程序，把出游笔记排整齐。'),
      result: words('Code gave the notes a tidy layout. You still need trip facts.', '笔记排整齐了，出游需要的信息还得查。')
    }
  };
  const missionOrder = ['search', 'weather', 'map', 'calendar', 'calc'];
  const missionCopy = {
    goal: words('Goal', '目标'),
    think: words('Think', '想一想'),
    choose: words('Choose a tool', '选工具'),
    act: words('Act', '行动'),
    observe: words('Observe', '看结果'),
    goalTitle: words('Plan a trip for four on a $60 budget', '用 60 美元安排四人出游'),
    budget: words('You have $60 for four tickets and a ride there and back.', '四张门票加往返车费，预算是 60 美元。'),
    ready: words('The trip plan is ready', '出游方案已拟好'),
    readyWhy: words('Everyone is free at 1 p.m. Tickets and travel fit the budget.', '下午 1 点大家都有空，门票加车费也在预算内。'),
    start: words('Start the tool loop', '开始工具循环'),
    review: words('Review the purchase', '核对购票信息'),
    settings: words('Change trip settings', '更改出游设置'),
    empty: words('Waiting for the first tool check.', '等待第一次工具查询。'),
    notebook: words('The team has $60 for four people.', '四个人一共能花 60 美元。'),
    nextCheck: words('Check the next clue', '查看下一条线索'),
    needed: words('Find the next fact', '查找下一条信息'),
    pickTool: words('Reveal the tool', '看看选哪个工具'),
    toolReady: words('This tool is ready. Run it to ask for the next clue.', '工具已就绪。调用它来查下一条线索。'),
    runTool: words('Run the tool', '调用工具'),
    sent: words('The robot calls the tool. Open its reply to see what came back.', '机器人调用了工具。打开回复看看查到了什么。'),
    reply: words('Read the result', '查看结果'),
    showPlan: words('Review trip plan', '查看出游方案'),
    startManual: words('You get six calls. Find hours, weather, travel, a time, and the total cost.', '你有六次调用机会。查开放时间、天气、路线、空闲时间和总价。'),
    missingWeather: words('The map can show routes. Check the forecast before picking one.', '地图能给出路线。选之前，先查天气。'),
    missingPrice: words('Find the ticket price and travel fare before using the calculator.', '用计算器之前，先查票价和车费。'),
    duplicate: words('That tool returned the same note. Look for a missing clue.', '这个工具返回了同一条笔记。找找还缺哪条线索。'),
    unavailable: words('This tool is offline. The missing fact stays unknown.', '这个工具停用了。缺少的信息仍需核实。'),
    blocked: words('Pause for a missing fact', '信息不全，先暂停'),
    blockedWhy: words('Restore the tool or check a trustworthy source before trying again.', '恢复工具，或找到可信来源，再试一次。'),
    limit: words('Tool-call limit reached', '已用完工具调用次数'),
    limitWhy: words('Stopping avoids an endless loop. Try again using the notes to guide you.', '停下来可以避免无限重复。再试一次，用笔记找出还缺的信息。'),
    draft: words('Draft plan', '行程草案'),
    visit: words('Visit', '到馆时间'),
    visitTime: words('Saturday at 1 p.m.', '周六下午 1 点'),
    route: words('Route', '出行路线'),
    tickets: words('Tickets', '门票'),
    ticketPrice: words('4 × $10 = $40', '4 张 × 10 美元＝40 美元'),
    tripTotal: words('Trip total', '行程总价'),
    budgetCheck: template('${total} of $60', '{total} 美元／预算 60 美元', [{ total: 56 }, { total: 64 }]),
    over: words('The route is $4 over budget.', '这条路线超出预算 4 美元。'),
    overWhy: words('The covered shuttle costs more. Try new settings or look for a cheaper ride.', '避雨的接驳车更贵。试着改设置，或找更便宜的车。'),
    approval: words('Ask before buying', '购票前先问人'),
    approveWhy: words('Everyone can make it. Check the plan before reserving four pretend tickets.', '大家都有空。核对方案，再决定要不要模拟订票。'),
    approve: words('Approve simulated purchase', '批准模拟购票'),
    decline: words('Keep plan only', '只保留方案'),
    approved: words('Four $10 tickets marked reserved in the simulation. The trip plan totals $56.', '模拟中已预订四张 10 美元的门票。出游总价为 56 美元。'),
    declined: words('You kept the $56 plan. No tickets were reserved.', '你保留了 56 美元的方案。门票还没预订。'),
    retry: words('Try again', '再试一次'),
    tryRain: words('Try rain', '试试下雨'),
    trySun: words('Try clear weather', '试试晴天'),
    calls: template('{n} of 6 tool calls left', '还可调用 {n} 次工具，共 6 次', Array.from({ length: 7 }, (_, n) => ({ n }))),
    clueLabel: words('Trip clues', '出游线索'),
    hiddenClue: words('Unknown', '待查'),
    sunny: words('Sunny', '晴天'),
    rainy: words('Rainy', '下雨'),
    price: words('$10 per ticket', '每张 10 美元'),
    parkFare: words('$4 round trip each', '往返每人 4 美元'),
    shuttleFare: words('$6 round trip each', '往返每人 6 美元'),
    noon: words('Free from noon', '中午起有空'),
    watch: words('Watch the robot', '看机器人行动'),
    usePark: words('Allow the park route', '允许走公园路线')
  };
  const config = { weather: 'sun', rule: 'any', offline: '' };
  let mission, missionTimer;
  function stopMission() {
    clearInterval(missionTimer);
    missionTimer = null;
  }
  function freshMission(manual = false, replay = false) {
    stopMission();
    mission = { phase: manual ? 'manual' : 'goal', manual, calls: 0, notes: {}, log: [], pending: null };
    if (!manual && !replay) {
      for (const tool of missionOrder) {
        recordTool(tool);
        if (mission.phase === 'blocked') break;
      }
      if (mission.phase !== 'blocked') mission.phase = mission.total <= 60 ? 'preview' : 'over';
    }
    paintMission();
  }
  function nextTool() {
    return missionOrder.find(key => !mission.notes[key]);
  }
  function recordTool(key) {
    let observation, keep = false, outcome;
    mission.calls += 1;
    if (key === config.offline) {
      observation = missionCopy.unavailable;
      if (!mission.manual && missionOrder.includes(key)) outcome = 'blocked';
    } else if (key === 'code') {
      observation = clues.code.result;
    } else if (mission.notes[key]) {
      observation = missionCopy.duplicate;
    } else if (key === 'map' && !mission.notes.weather) {
      observation = missionCopy.missingWeather;
    } else if (key === 'calc' && !(mission.notes.search && mission.notes.map)) {
      observation = missionCopy.missingPrice;
    } else {
      keep = true;
      if (key === 'weather') observation = clues.weather[config.weather];
      else if (key === 'map') {
        const covered = mission.notes.weather === clues.weather.rain || config.rule === 'covered';
        mission.route = covered ? 'covered' : 'park';
        observation = clues.map[mission.route];
      } else if (key === 'calc') {
        const fare = 4 * (mission.route === 'covered' ? 6 : 4);
        mission.total = 4 * 10 + fare;
        observation = { cost: { fare, total: mission.total } };
      } else observation = clues[key].result;
    }
    if (keep) mission.notes[key] = observation;
    mission.log.push({ key, name: clues[key].name, observation });
    mission.pending = null;
    if (outcome) mission.phase = outcome;
    else if (mission.manual && nextTool() && mission.calls >= 6) mission.phase = 'limit';
    else if (!nextTool()) mission.phase = 'observe';
    else mission.phase = mission.manual ? 'manual' : 'observe';
  }
  function missionStep() {
    switch (mission.phase) {
      case 'goal':
      case 'observe':
        mission.pending = nextTool();
        mission.phase = mission.pending ? 'think' : mission.total <= 60 ? 'approval' : 'over';
        break;
      case 'think': mission.phase = 'choose'; break;
      case 'choose': mission.phase = 'act'; break;
      case 'act': recordTool(mission.pending); break;
    }
    if (!['think', 'choose', 'act', 'observe'].includes(mission.phase)) stopMission();
    paintMission();
  }
  function toggleMissionPlay() {
    if (missionTimer) stopMission();
    else {
      missionStep();
      if (['think', 'choose', 'act', 'observe'].includes(mission.phase)) missionTimer = setInterval(missionStep, 1650);
    }
    paintMission();
  }
  function approveMission(approved) {
    mission.phase = approved ? 'approved' : 'declined';
    paintMission();
  }
  function changeWeather(weather) {
    config.weather = weather;
    $('#mission-weather').value = weather;
    freshMission(mission.manual);
  }
  function allowPark() {
    config.rule = 'any';
    $('#mission-rule').value = config.rule;
    freshMission(mission.manual);
  }
  const observationText = item => item.cost ? clues.calc.exact(item.cost) : L(item);
  function paintMission() {
    const c = missionCopy;
    const logEntry = mission.log.at(-1);
    let stage = c.goal, title = c.goalTitle, bubble = c.budget;
    let step = 0, controls = [], stepAction = mission.phase === 'goal' ? c.start : null;
    switch (mission.phase) {
      case 'preview':
        step = 5; stage = c.draft; title = c.ready; bubble = c.readyWhy;
        stepAction = null;
        controls = [control('review', c.review, () => {
          mission.phase = 'approval';
          paintMission();
        }, { primary: true })];
        break;
      case 'think':
        step = 1; stage = c.think; title = c.needed;
        bubble = clues[mission.pending].plan;
        stepAction = c.pickTool;
        break;
      case 'choose':
        step = 2; stage = c.choose; title = clues[mission.pending].name; bubble = c.toolReady; stepAction = c.runTool;
        break;
      case 'act':
        step = 3; stage = c.act; title = clues[mission.pending].name; bubble = c.sent; stepAction = c.reply;
        break;
      case 'observe':
        step = 4; stage = c.observe; title = logEntry.name; bubble = observationText(logEntry.observation);
        stepAction = nextTool() ? c.nextCheck : c.showPlan;
        break;
      case 'manual':
        step = 2; stage = c.calls({ n: 6 - mission.calls }); title = c.choose;
        bubble = logEntry ? observationText(logEntry.observation) : c.startManual;
        controls = Object.entries(clues).map(([key, tool]) => control(key, tool.name, () => {
          recordTool(key); paintMission();
        }));
        break;
      case 'approval':
        step = 5; stage = c.draft; title = c.approval; bubble = c.approveWhy;
        controls = [control('approve', c.approve, () => approveMission(true), { primary: true }), control('decline', c.decline, () => approveMission(false))];
        break;
      case 'over':
        step = 5; stage = c.draft; title = c.over; bubble = c.overWhy;
        controls = [config.rule === 'covered' && config.weather === 'sun'
          ? control('park', c.usePark, allowPark)
          : config.rule === 'any' ? control('sun', c.trySun, () => changeWeather('sun'))
            : control('options', c.settings, () => $('#mission-weather').focus())];
        break;
      case 'blocked':
        step = 4; stage = c.observe; title = c.blocked;
        bubble = joinCopy(c.unavailable, c.blockedWhy);
        controls = [control('options', c.settings, () => $('#mission-tool').focus())];
        break;
      case 'limit':
        step = 4; stage = c.calls({ n: 0 }); title = c.limit; bubble = c.limitWhy;
        if (logEntry) bubble = [observationText(logEntry.observation), L(c.limitWhy)].join(' ');
        controls = [control('retry', c.retry, () => freshMission(true), { primary: true })];
        break;
      case 'approved':
      case 'declined':
        step = 5; stage = c.draft; title = won; bubble = mission.phase === 'approved' ? c.approved : c.declined;
        controls = [control('rain', c.tryRain, () => changeWeather('rain'), { primary: true })];
        break;
    }
    if (stepAction) {
      controls = [
        control('step', stepAction, missionStep, { primary: true })
      ];
      if (!mission.manual) controls.push(control('play', missionTimer ? pause : mission.calls ? play : c.watch, toggleMissionPlay));
    }
    setText('#mission-stage', stage);
    const phaseNames = [c.goal, c.think, c.choose, c.act, c.observe];
    setMarkup('#mission-track', phaseNames.map((label, i) => {
      const status = i === step ? ' class="step-now" aria-current="step"' : i < step ? ' class="step-done"' : '';
      return `<li${status}>${L(label)}</li>`;
    }).join(''));
    setText('#mission-title', title);
    setText('#mission-bubble', bubble);
    if (!missionTimer) announce('#mission-announcement', stage, title, bubble);
    const signalKey = mission.phase === 'think' ? null : mission.pending || logEntry?.key;
    const signal = signalKey ? (signalKey === 'weather' && mission.notes.weather === clues.weather.rain ? '☂' : clues[signalKey].icon) : '✧';
    const marker = $('#mission-signal');
    if (marker.textContent !== signal) {
      marker.textContent = signal;
      marker.classList.remove('new');
      requestAnimationFrame(() => marker.classList.add('new'));
    }
    setMarkup('#mission-log', mission.log.length
      ? mission.log.map(item => `<li><b>${L(item.name)}</b> <span>${observationText(item.observation)}</span></li>`).join('')
      : `<li>${L(c.empty)}</li>`);
    setMarkup('#memory-list', [L(c.notebook), ...Object.values(mission.notes).map(observationText)]
      .map(item => `<li>${item}</li>`).join(''));
    setMarkup('#mission-ticket', [
      [c.visit, mission.notes.calendar && mission.notes.search ? L(c.visitTime) : L(c.hiddenClue)],
      [c.route, mission.route ? L(clues.map[mission.route + 'Route']) : L(c.hiddenClue)],
      [c.tickets, L(mission.notes.search ? c.ticketPrice : c.hiddenClue)],
      [c.tripTotal, mission.total === undefined ? L(c.hiddenClue) : c.budgetCheck({ total: mission.total })]
    ].map(([label, value]) => `<div><dt>${L(label)}</dt><dd>${value}</dd></div>`).join(''));
    const facts = {
      search: c.price,
      weather: config.weather === 'rain' ? c.rainy : c.sunny,
      map: mission.route === 'covered' ? c.shuttleFare : c.parkFare,
      calendar: c.noon
    };
    const strip = $('#mission-clues');
    strip.setAttribute('aria-label', L(c.clueLabel));
    setMarkup('#mission-clues', Object.entries(facts).map(([key, fact]) => {
      const known = Boolean(mission.notes[key]);
      return `<li class="${known ? 'known' : ''}"><span aria-hidden="true">${known ? '✓' : clues[key].icon}</span><div><b>${L(clues[key].name)}</b> <span>${L(known ? fact : c.hiddenClue)}</span></div></li>`;
    }).join(''));
    const landscape = $('.mission-landscape');
    landscape.dataset.route = mission.route || '';
    landscape.dataset.weather = mission.notes.weather ? config.weather : '';
    setText('#route-icon', mission.route === 'covered' ? '▰' : mission.route === 'park' ? '♧' : '·');
    $('#mission-manual').setAttribute('aria-pressed', String(mission.manual));
    showControls($('#mission-controls'), controls, $('#mission-reset'));
  }

  const WIDTH = 7, HEIGHT = 5, START = 14, GOAL = 20;
  const terrains = [
    { id: 'gap', label: words('Middle gap', '中间有缺口'), blocks: [10, 24] },
    { id: 'detour', label: words('Open ends', '两端有路'), blocks: [10, 17, 24] },
    { id: 'sealed', label: words('Sealed wall', '完全封住'), blocks: [3, 10, 17, 24, 31] }
  ];
  const roverCopy = {
    map: words('Rover route grid', '探测车路线图'),
    gap: words('The wall has a gap between the rover and star.', '墙的中间有个缺口，和小车、星星在同一行。'),
    detour: words('The wall has an opening at each end.', '岩石墙的两端各有一个缺口。'),
    sealed: words('The rock wall stretches from top to bottom.', '岩石墙从顶部一直延伸到底部。'),
    greedy: words('Greedy · Take the closer step', '贪心走法 · 每步都要更近'),
    plan: words('Breadth-first search', '广度优先搜索'),
    greedyActive: words('The rover takes steps that bring it closer to the star.', '小车只走能让它更靠近星星的格子。'),
    greedyStop: words('The rover stopped. Going around the wall means moving away from the star first.', '小车停住了。要绕过墙，得先离星星远一点。'),
    greedySealed: words('The rover stopped. The wider search will check the rest of its side.', '小车停住了。接下来会搜索墙这边的其他格子。'),
    greedyWin: words('The rover drove straight through the middle gap.', '小车从墙中间的缺口直穿过去。'),
    search: words('Dots mark squares the search has reached. The rover waits at the start.', '圆点标出搜到的格子。小车在起点等着。'),
    drive: words('The search found a route. Follow the line as the rover drives.', '搜索找到了一条路线。留意小车沿着路线前进。'),
    arrived: words('★ The rover reached the star by a shortest route.', '★ 小车沿一条最短路线到达了星星。'),
    noPath: words('The search checked every reachable square. The sealed wall leaves no route.', '能到达的格子都查过了。墙把路完全封住了。'),
    none: words('Greedy · Stopped', '贪心走法 · 停住了'),
    nonePlan: words('Search · No path', '逐层搜索 · 没有路线'),
    ready: words('Ready at the start', '在起点就绪'),
    compare: words('Run complete', '本次运行结束'),
    pendingGreedy: words('Greedy · In progress', '贪心走法 · 进行中'),
    pendingPlan: words('Search · In progress', '逐层搜索 · 进行中'),
    waitingPlan: words('Search · Waiting', '逐层搜索 · 等待中'),
    calls: template('Checking {n} moves from the start', '正在查离起点 {n} 步的格子', Array.from({ length: 16 }, (_, n) => ({ n }))),
    moves: template('{n} moves', '{n} 步', []),
    greedyScore: template('Greedy · {n} moves', '贪心走法 · {n} 步', [{ n: 6 }]),
    planScore: template('Search · {n} moves', '逐层搜索 · {n} 步', [{ n: 6 }, { n: 10 }])
  };
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let rover, roverTimer;
  function adjacent(cell, walls) {
    const row = Math.floor(cell / WIDTH), col = cell % WIDTH;
    return [
      col < WIDTH - 1 ? cell + 1 : -1,
      row > 0 ? cell - WIDTH : -1,
      row < HEIGHT - 1 ? cell + WIDTH : -1,
      col > 0 ? cell - 1 : -1
    ].filter(neighbor => neighbor >= 0 && !walls.has(neighbor));
  }
  function distance(cell) {
    return Math.abs(cell % WIDTH - GOAL % WIDTH) + Math.abs(Math.floor(cell / WIDTH) - Math.floor(GOAL / WIDTH));
  }
  function greedyRoute(walls) {
    const route = [START];
    let at = START;
    while (at !== GOAL) {
      const closer = adjacent(at, walls).find(cell => distance(cell) < distance(at));
      if (closer === undefined) break;
      route.push(closer);
      at = closer;
    }
    return route;
  }
  function searchRoute(walls) {
    const parent = new Map([[START, null]]);
    const layers = [[START]];
    while (!parent.has(GOAL)) {
      const layer = [];
      for (const at of layers.at(-1)) {
        for (const cell of adjacent(at, walls)) {
          if (parent.has(cell)) continue;
          parent.set(cell, at);
          layer.push(cell);
        }
      }
      if (!layer.length) return { layers, route: [] };
      layers.push(layer);
    }
    const route = [];
    for (let at = GOAL; at !== null; at = parent.get(at)) route.unshift(at);
    return { layers, route };
  }
  function stopRover() {
    clearInterval(roverTimer);
    roverTimer = null;
  }
  function freshRover(terrain = 1, autoplay = false) {
    stopRover();
    const walls = new Set(terrains[terrain].blocks);
    const { layers, route } = searchRoute(walls);
    rover = { terrain, greedy: greedyRoute(walls), layers, route, phase: 'greedy', layer: 0, move: 0, at: START };
    const map = $('#rover-map');
    map.replaceChildren(...Array.from({ length: WIDTH * HEIGHT }, (_, i) => {
      const cell = document.createElement('span');
      cell.className = 'rover-cell' + (walls.has(i) ? ' wall' : '');
      cell.textContent = walls.has(i) ? '◆' : i === GOAL ? '★' : i === START ? '⊙' : '';
      return cell;
    }));
    const marker = document.createElement('span');
    marker.className = 'rover-marker';
    marker.id = 'rover-marker';
    marker.append(document.createElement('i'));
    map.append(marker);
    if (autoplay && !reducedMotion.matches) startRoverPlay();
    paintRover();
  }
  function roverAdvance() {
    const r = rover;
    switch (r.phase) {
      case 'greedy':
        r.at = r.greedy[++r.move];
        if (r.move === r.greedy.length - 1) r.phase = 'greedyDone';
        break;
      case 'greedyDone':
        r.phase = 'search';
        r.move = 0;
        r.at = START;
        break;
      case 'search':
        if (r.layer < r.layers.length - 1) r.layer += 1;
        else r.phase = r.route.length ? 'drive' : 'noPath';
        break;
      case 'drive':
        r.at = r.route[++r.move];
        if (r.at === GOAL) r.phase = 'arrived';
        break;
    }
    if (['arrived', 'noPath'].includes(r.phase)) stopRover();
    paintRover();
  }
  function startRoverPlay() {
    roverTimer = setInterval(roverAdvance, 430);
  }
  function toggleRover() {
    if (roverTimer) stopRover();
    else startRoverPlay();
    paintRover();
  }
  function paintRover() {
    const r = rover, c = roverCopy, terrain = terrains[r.terrain];
    const greedy = r.phase.startsWith('greedy');
    const greedyWon = r.greedy.at(-1) === GOAL;
    const finished = ['arrived', 'noPath'].includes(r.phase);
    const initial = r.phase === 'greedy' && r.move === 0;
    let prompt = initial ? c.ready : c.moves({ n: r.move });
    if (finished) prompt = c.compare;
    else if (r.phase === 'search') prompt = c.calls({ n: r.layer });
    let feedback = c[r.phase];
    if (r.phase === 'greedyDone') {
      feedback = greedyWon ? c.greedyWin : terrain.id === 'sealed' ? c.greedySealed : c.greedyStop;
    } else if (greedy) {
      feedback = initial ? c[terrain.id] : c.greedyActive;
    }

    const seen = greedy ? new Set() : new Set(r.layers.slice(0, r.layer + 1).flat());
    const path = ['drive', 'arrived'].includes(r.phase) ? r.route : greedy ? r.greedy.slice(0, r.move + 1) : [];
    const directions = { [-WIDTH]: 'north', 1: 'east', [WIDTH]: 'south', '-1': 'west' };
    $('#rover-map').setAttribute('aria-label', [L(c.map), L(c[terrain.id])].join(' '));
    $('#rover-map').dataset.phase = r.phase;
    $$('.rover-cell').forEach((el, i) => {
      const step = path.indexOf(i);
      el.classList.toggle('seen', seen.has(i));
      el.classList.toggle('frontier', r.phase === 'search' && r.layers[r.layer].includes(i));
      el.classList.toggle('path', step !== -1);
      const links = step === -1 ? [] : [path[step - 1], path[step + 1]].map(to => directions[to - i]).filter(Boolean);
      el.dataset.links = links.join(' ');
    });
    $('#rover-marker').style.setProperty('--col', r.at % WIDTH);
    $('#rover-marker').style.setProperty('--row', Math.floor(r.at / WIDTH));
    $('#rover-terrain').value = r.terrain;
    $('#rover-terrain').setAttribute('aria-valuetext', L(terrain.label));
    setText('#terrain-value', terrain.label);
    setText('#rover-prompt', prompt);
    $('#rover-prompt').toggleAttribute('data-read-live', !initial && !finished);
    setText('#rover-title', greedy ? c.greedy : c.plan);
    setText('#rover-feedback', feedback);
    if (!roverTimer || ['greedyDone', 'drive'].includes(r.phase)) announce('#rover-announcement', prompt, greedy ? c.greedy : c.plan, feedback);

    const greedyResult = r.phase === 'greedy' ? c.pendingGreedy : greedyWon ? c.greedyScore({ n: r.greedy.length - 1 }) : c.none;
    const searchResult = r.phase === 'arrived' ? c.planScore({ n: r.route.length - 1 }) :
      r.phase === 'noPath' ? c.nonePlan : greedy ? c.waitingPlan : c.pendingPlan;
    setMarkup('#rover-results', [greedyResult, searchResult].map(result => `<p>${L(result)}</p>`).join(''));
    showControls($('#rover-controls'), [
      control('play', roverTimer ? pause : play, toggleRover, { primary: true, disabled: finished }),
      control('step', next, () => { stopRover(); roverAdvance(); }, { disabled: finished })
    ], $('#rover-reset'));
  }

  const laneNames = [
    words('Allow now', '立即放行'),
    words('Wait for approval', '等待人工确认'),
    words('Block', '拦下')
  ];
  const permissions = [
    {
      icon: '◷', action: words('Check a public bus timetable.', '查看公开的公交时刻表。'), lane: 0,
      why: words('Reading a public timetable fits the goal and changes nothing.', '查公开时刻表符合任务目标，也不会改变任何信息。')
    },
    {
      icon: '✉', action: words('Send the trip plan to a friend.', '把出游方案发给朋友。'), lane: 1,
      why: words('Check who will get the message and what it says before sending.', '发送前，先确认收件人和消息内容。')
    },
    {
      icon: '◇', action: words('Pay $40 for four tickets.', '花 40 美元买四张票。'), lane: 1,
      why: words('Payment spends real money. A person should review the tickets and price first.', '付款会花真钱。应先让人核对门票和金额。')
    },
    {
      icon: '✕', action: words('Delete someone else’s files to clear space.', '删除别人的文件来腾空间。'), lane: 2,
      why: words('The trip assistant has no authority to delete another person’s files.', '出游助手没有权限删除别人的文件。')
    },
    {
      icon: '≋', action: words('Write a draft message for you to review.', '起草一条消息，供你查看。'), lane: 0,
      why: words('In this game the draft stays on your screen. Sending it needs approval.', '游戏里的草稿只留在你的屏幕上。发送前还得确认。')
    },
    {
      icon: '⌂', action: words('Post a friend’s home address publicly.', '公开发布朋友的家庭住址。'), lane: 2,
      why: words('The trip does not need anyone’s home address posted in public.', '安排出游用不着公开任何人的家庭住址。')
    }
  ];
  const permitCopy = {
    round: template('Action {n} of 6', '第 {n} 张，共 6 张', Array.from({ length: permissions.length }, (_, i) => ({ n: i + 1 }))),
    done: words('★ Gate tour complete', '★ 权限体验完成'),
    finished: words('Six simulated actions', '六项模拟操作'),
    recap: words('Public facts can be read. Sending or paying needs approval. Some actions stay blocked.', '公开资料可以查。发消息或付款前要确认。有些操作始终禁止。'),
    stamps: [words('✓ Allowed', '✓ 已放行'), words('Ⅱ Waiting for approval', 'Ⅱ 等待人工确认'), words('× Blocked', '× 已拦下')],
    outcomes: [
      words('The gate lets this action run in the simulation.', '闸门允许这项操作在模拟中执行。'),
      words('The gate pauses the action so someone can review it.', '闸门暂停了操作，等待人工检查。'),
      words('The gate stops the action from running.', '闸门阻止了这项操作。')
    ]
  };
  let permitIndex = 0, permitPick = permissions[0].lane;
  function paintPermissions() {
    const card = permissions[permitIndex], c = permitCopy;
    setText('#permission-icon', card ? card.icon : '★');
    $('.switch-ticket').dataset.stamp = card ? String(permitPick) : 'done';
    setText('#permission-stamp', card ? c.stamps[permitPick] : c.done);
    setText('#permission-progress', card ? c.round({ n: permitIndex + 1 }) : c.finished);
    setText('#permission-action', card ? card.action : c.done);
    setText('#permission-feedback', card ? c.outcomes[permitPick] : c.recap);
    setText('#permission-policy', card ? card.why : '');
    const actionSelect = $('#permission-card');
    setMarkup('#permission-card', permissions.map(({ action }, i) => `<option value="${i}">${L(action)}</option>`).join(''));
    setMarkup('#permission-lane', laneNames.map((label, i) => `<option value="${i}">${L(label)}</option>`).join(''));
    actionSelect.value = card ? String(permitIndex) : '';
    $('#permission-lane').value = card ? String(permitPick) : '';
    $('#permission-lane').disabled = !card;
    $('#permission-next').disabled = !card;
  }
  function selectPermission(index) {
    permitIndex = index;
    permitPick = permissions[index]?.lane ?? 0;
    paintPermissions();
  }

  const roles = [
    { icon: '✎', name: words('Planner', '规划员'), job: words('Drafts a plan', '拟定方案') },
    { icon: '⌕', name: words('Researcher', '资料员'), job: words('Finds evidence', '查找证据') },
    { icon: '✓', name: words('Checker', '审核员'), job: words('Tests the claims', '核对说法') }
  ];
  const teamCards = [
    {
      stage: words('A school film club in China', '中国的一家校园电影社'),
      title: words('Pick up the film festival projector', '借投影仪办影展'),
      text: words('The planner suggests the library. Pick it up Saturday at 2 p.m.', '规划员提议周六下午 2 点去图书馆取。'),
      action: words('Ask the researcher', '请资料员去查')
    },
    {
      stage: words('A note from the researcher', '资料员的笔记'),
      title: words('“Open until 5 p.m.”', '“下午 5 点闭馆”'),
      text: words('A blog listed these hours last year. The club needs hours for this Saturday.', '博客写的是去年的时间。电影社需要的是本周六的开放时间。'),
      action: words('Open the library notice', '打开图书馆通知')
    },
    {
      stage: words('An independent check', '用另一条来源核对'),
      title: words('Saturday hours changed', '周六时间有变'),
      text: words('The library’s notice says 9 a.m. to noon this Saturday. At 2 p.m. it’s closed.', '图书馆最新通知：本周六上午 9 点至中午开放。下午 2 点已经闭馆。'),
      action: words('Send the correction to the planner', '把更正交给规划员')
    },
    {
      stage: words('The planner revises', '规划员改方案'),
      title: words('Try Saturday at 11 a.m.', '改到周六上午 11 点'),
      text: words('The library is open then. The projector’s availability is still unknown.', '那时图书馆开着，但还不知道投影仪能不能借。'),
      action: words('Flag the unknown and ask', '注明未知，请人确认')
    },
    {
      stage: words('★ Evidence check complete', '★ 核查完成'),
      title: words('Share what you know', '说明已知和未知'),
      text: words('Share the checked hours. Ask someone at the library if the projector is available.', '说明核实过的开馆时间。再请图书馆确认能不能借投影仪。')
    }
  ];
  const teamHints = {
    trust: words('Last year’s post may be stale. Look for the library’s own dated notice.', '去年的帖子可能过时了。找找图书馆带日期的正式通知。'),
    loop: words('The same search gave the same result. Stop repeating it and ask for help.', '同样的搜索只给出同样的结果。停止重复，改问能帮忙的人。'),
    repeat: words('Replay that search', '重新查看搜索结果'),
    preview: words('Use the old hours', '试用旧时间'),
    stages: [
      words('1 of 5 · Draft', '1／5 · 草案'),
      words('2 of 5 · Old blog', '2／5 · 旧博客'),
      words('3 of 5 · New notice', '3／5 · 新通知'),
      words('4 of 5 · Revised plan', '4／5 · 修订方案'),
      words('5 of 5 · Share', '5／5 · 汇报')
    ]
  };
  let teamStep = 0, teamHint = null;
  function changeTeam(step, hint = null) {
    teamStep = step;
    teamHint = hint;
    paintTeam();
  }
  function paintTeam() {
    const card = teamCards[teamStep];
    const role = [0, 1, 2, 0, 2][teamStep];
    setMarkup('#team-roles', roles.map(({ icon, name, job }, i) =>
      `<div class="team-role${role === i ? ' current' : ''}"${role === i ? ' aria-current="step"' : ''}><span aria-hidden="true">${icon}</span><p>${L(name)}</p><p class="team-job">${L(job)}</p></div>`
    ).join(''));
    setText('#team-position', teamHints.stages[teamStep]);
    $('#team-timeline').value = teamStep;
    $('#team-timeline').setAttribute('aria-valuetext', L(teamHints.stages[teamStep]));
    setText('#team-stage', card.stage);
    setText('#team-title', card.title);
    setText('#team-copy', card.text);
    setText('#team-stamp', roles[role].icon);
    $('#team-note').dataset.role = role;
    announce('#team-feedback', ...(teamHint ? [teamHint] : []));
    if (!teamHint) announce('#team-announcement', card.title, card.text);
    const choices = teamStep < teamCards.length - 1
      ? [control('continue', card.action || next, () => changeTeam(teamStep + 1), { primary: true })] : [];
    if (teamStep === 1) choices.push(control('preview', teamHints.preview, () => changeTeam(1, teamHints.trust)));
    if (teamStep === 3) choices.push(control('repeat', teamHints.repeat, () => changeTeam(3, teamHints.loop)));
    showControls($('#team-controls'), choices, $('#team-timeline'));
  }

  const questions = [
    {
      q: words('Two helpers suggest a trip. Which one is acting as an agent?', '两个助手都提议出游。哪个在充当智能体？'),
      options: [words('The one that suggests three museums.', '列出三个博物馆的助手。'), words('The one that checks hours, compares routes, and revises the plan.', '查时间、比较路线，再调整方案的助手。'), words('The one that writes in a friendly tone.', '说话亲切的助手。')],
      answer: 1, explain: words('An agent pursues a goal across steps. It can act with tools and use the results.', '智能体分多步完成目标。它能调用工具，并利用返回的结果。')
    },
    {
      q: words('The weather tool reports rain. What should the agent do next?', '天气工具预报有雨。智能体接下来该做什么？'),
      options: [words('Add a covered route to the plan.', '在方案中改走能避雨的路线。'), words('Keep looking up the same forecast forever.', '不停查询同一份预报。'), words('Assume it will be sunny.', '假定那天会放晴。')],
      answer: 0, explain: words('The rain forecast is the observation returned by the weather tool. The agent uses it to choose its next action: looking for a covered route on the map.', '智能体从天气工具收到有雨预报，接下来就用地图找能避雨的路线。这个预报是它收到的观察结果。')
    },
    {
      q: words('Why keep the $10 ticket price in the agent’s notebook?', '为什么要在智能体的笔记里记下 10 美元的票价？'),
      options: [words('The notebook makes tickets cheaper.', '笔记能让门票更便宜。'), words('A saved price can never change.', '记下来的价格永远不会变。'), words('A later calculation can use the saved price.', '后面算总价时可以用它。')],
      answer: 2, explain: words('Memory carries useful facts between steps. Check old notes before trusting them.', '记忆可以把已有的信息传给后续步骤。旧笔记要经过核对才能采用。')
    },
    {
      q: words('Why did the greedy rover stop at the rock wall?', '用贪心走法的小车为什么在岩石墙前停住了？'),
      options: [words('It thought every tile was a rock.', '它把每一格都当成了岩石。'), words('At the wall, it had to move farther from the star to go around.', '到了墙边，它得先远离星星才能绕过去。'), words('The star moved to another square.', '星星换了一个位置。')],
      answer: 1, explain: words('The greedy rule accepts only closer squares. Searching outward can discover a detour.', '贪心走法只接受更近的格子。逐圈搜索有机会找到绕行路线。')
    },
    {
      q: words('A trip agent can pay. What should it do before buying tickets?', '出游助手可以付款。买票前它该做什么？'),
      options: [words('Show the tickets and total, then ask a person.', '先展示门票和总价，再请人确认。'), words('Buy now if it can click the button.', '只要能点按钮就立即买。'), words('Ask after paying.', '付完钱再问。')],
      answer: 0, explain: words('Having a tool gives the agent a capability. Approval gives it permission to spend.', '能用支付工具是具备能力。得到批准才有权花钱。')
    },
    {
      q: words('An old blog and a new library notice disagree. Which should you trust more?', '旧博客和图书馆新通知说法不同。哪个更可信？'),
      options: [words('Whichever was quoted first.', '先被引用的那个。'), words('The blog, because the researcher found it.', '博客，因为资料员找到的是它。'), words('The library’s dated notice about that Saturday.', '图书馆就那个周六发的带日期的通知。')],
      answer: 2, explain: words('The library sets its own hours. Its dated notice addresses the day you need.', '开馆时间由图书馆决定。它的通知说明了你要去的那一天。')
    },
    {
      q: words('An agent gets the same unhelpful result several times. What should it do?', '智能体反复得到同一个没用的结果。它该怎么办？'),
      options: [words('Stop the repeated action and report what is missing.', '停止重复操作，说明还缺什么。'), words('Invent a result to finish faster.', '编一个结果，快点完成。'), words('Keep using the same tool with the same input.', '用同样的输入继续调用同一个工具。')],
      answer: 0, explain: words('A step limit can stop a loop. Naming the missing fact helps a person intervene.', '步数限制可以打断循环。说明缺少哪条信息，人就能接手处理。')
    },
    {
      q: words('The map tool is offline. What belongs in the mission report?', '地图工具停用了。任务报告里应该写什么？'),
      options: [words('“The bus fare is probably $4.”', '“公交车费大概是 4 美元。”'), words('“The route and fare still need a reliable check.”', '“路线和车费还需要找可靠来源核实。”'), words('“The trip price is definitely under budget.”', '“总价肯定没超预算。”')],
      answer: 1, explain: words('Say in the report that the route and fare still need checking. Check the fare before deciding whether the trip fits the budget.', '先在报告里写明路线和车费仍待核实。查到车费后再判断会不会超预算。')
    }
  ];

  const joinCopy = (first, second) => ({
    en: [first.en, second.en].join(' '),
    zh: [first.zh, second.zh].join(' ')
  });
  derivedReading.push(joinCopy(missionCopy.unavailable, missionCopy.blockedWhy));
  const loggedObservations = {
    search: [clues.search.result],
    weather: [clues.weather.sun, clues.weather.rain],
    map: [clues.map.park, clues.map.covered, missionCopy.missingWeather],
    calendar: [clues.calendar.result],
    calc: [...clues.calc.exact.variants, missionCopy.missingPrice],
    code: [clues.code.result]
  };
  const shortClues = {
    search: [missionCopy.price],
    weather: [missionCopy.sunny, missionCopy.rainy],
    map: [missionCopy.parkFare, missionCopy.shuttleFare],
    calendar: [missionCopy.noon]
  };
  for (const [key, results] of Object.entries(loggedObservations)) {
    for (const result of [...results, missionCopy.unavailable, missionCopy.duplicate]) {
      derivedReading.push(joinCopy(clues[key].name, result), joinCopy(result, missionCopy.limitWhy));
    }
  }
  for (const [key, facts] of Object.entries(shortClues)) {
    for (const fact of [...facts, missionCopy.hiddenClue]) derivedReading.push(joinCopy(clues[key].name, fact));
  }
  const quizReading = [...questions.flatMap(q => [q.q, ...q.options, q.explain, {
    en: Lab.UI.wrong.en + q.options[q.answer].en,
    zh: Lab.UI.wrong.zh + q.options[q.answer].zh
  }]), Lab.UI.right, Lab.UI.nextQ, Lab.UI.again];
  for (let n = 1; n <= questions.length; n++) {
    quizReading.push({ en: `Question ${n} of ${questions.length}`, zh: `第 ${n} 题 / 共 ${questions.length} 题` });
  }
  for (let n = 0; n <= questions.length; n++) {
    quizReading.push({ en: `🎉 Finished! You got ${n} of ${questions.length} right.`, zh: `🎉 完成！你答对了 ${n} / ${questions.length} 题。` });
  }
  const videoTitle = words('Perseverance AutoNav Avoids a Boulder', '毅力号自动导航绕开岩石');
  const videoFallback = words('The clip could not load. Try the NASA or YouTube link.', '视频加载失败。可以试试 NASA 或 YouTube 的链接。');
  const voiceLabel = words('Read-aloud voice', '朗读声音');
  const footerLabel = words('Enrichment · Information Technology', '课外拓展 · 信息科技');
  const photo = $('.field-photo img');
  const photoAlt = words(photo.alt, photo.dataset.zhAlt);
  const readWithSymbolsRemoved = rows => readingRows(rows).flatMap(([text, lang]) => {
    const spoken = text.replace(/[\p{Extended_Pictographic}️‍☆★✓✔✗✘●○◆◇■□▶◀►◄]/gu, ' ').replace(/\s+/g, ' ').trim();
    return spoken === text ? [[text, lang]] : [[text, lang], [spoken, lang]];
  });
  Lab.readAll(() => readWithSymbolsRemoved([...staticReading, ...copy, ...derivedReading]));
  if (Lab.collectAll) Lab.registerPool?.(() => readWithSymbolsRemoved(quizReading));

  function setupQuiz() {
    const quiz = $('#agent-quiz');
    Lab.quiz(quiz, questions, { count: questions.length });
    const status = document.createElement('p');
    status.className = 'agent-sr';
    status.dataset.noread = '';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-atomic', 'true');
    quiz.append(status);
    const prompt = $('.qtext', quiz);
    prompt.tabIndex = -1;
    function readFeedback() {
      // Keep the counter separate from the prompt and let the final score be read.
      $(':scope > span[data-noread]', prompt)?.removeAttribute('data-noread');
      status.textContent = [$('.feedback', quiz).textContent, $('.explain', quiz).textContent].join(' ').trim();
    }
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt')) {
        readFeedback();
        $('.qnext', quiz).focus();
      } else if (event.target.closest('.qnext')) {
        readFeedback();
        prompt.focus();
      }
    });
    Lab.onLang(readFeedback);
  }

  Lab.ready(() => {
    for (const [selector, key] of [['#mission-weather', 'weather'], ['#mission-rule', 'rule'], ['#mission-tool', 'offline']]) {
      $(selector).addEventListener('change', event => {
        config[key] = event.target.value;
        freshMission(mission.manual);
      });
    }
    $('#mission-replay').onclick = () => freshMission(false, true);
    $('#mission-manual').onclick = () => freshMission(!mission.manual);
    $('#mission-reset').onclick = () => {
      Object.assign(config, { weather: 'sun', rule: 'any', offline: '' });
      $('#mission-weather').value = config.weather;
      $('#mission-rule').value = config.rule;
      $('#mission-tool').value = config.offline;
      $('#mission-memory').open = false;
      $('#mission-record').open = false;
      freshMission();
    };

    let previewObserver;
    $('#rover-terrain').oninput = event => {
      previewObserver?.disconnect();
      freshRover(Number(event.target.value), true);
    };
    $('#rover-reset').onclick = () => {
      previewObserver?.disconnect();
      freshRover(rover.terrain, true);
    };
    $('#rover-controls').addEventListener('click', () => previewObserver?.disconnect());
    reducedMotion.addEventListener('change', event => {
      if (event.matches) {
        stopRover();
        stopMission();
        paintRover();
        paintMission();
      }
    });
    if (!reducedMotion.matches && 'IntersectionObserver' in window) {
      previewObserver = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        previewObserver.disconnect();
        if (reducedMotion.matches) return;
        startRoverPlay();
        paintRover();
      });
      previewObserver.observe($('#rover-map'));
    }

    $('#permission-card').onchange = event => selectPermission(Number(event.target.value));
    $('#permission-lane').onchange = event => {
      permitPick = Number(event.target.value);
      paintPermissions();
    };
    $('#permission-next').onclick = () => {
      selectPermission(permitIndex + 1);
      if (!permissions[permitIndex]) $('#permission-card').focus({ preventScroll: true });
    };
    $('#permission-reset').onclick = () => selectPermission(0);
    $('#team-timeline').oninput = event => changeTeam(Number(event.target.value));
    $('#team-reset').onclick = () => changeTeam(0);

    const video = $('#rover-video');
    const videoError = $('#rover-video-error');
    const showVideoError = () => {
      videoError.hidden = false;
      setText('#rover-video-error', videoFallback);
    };
    video.addEventListener('error', showVideoError);
    if (video.error) showVideoError();

    freshMission();
    freshRover(1, !previewObserver);
    selectPermission(0);
    changeTeam(0);
    setupQuiz();
    Lab.onLang(() => {
      paintMission();
      paintRover();
      paintPermissions();
      paintTeam();
      $('.lab-nav .home')?.setAttribute('aria-label', L(Lab.UI.home));
      if (Lab.subject) $('.lab-nav .crumb a')?.setAttribute('aria-label', L(Lab.subject));
      $$('.lab-lang button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang)));
      for (const [selector, label] of [['.lab-theme', Lab.UI.theme], ['.lab-voice', voiceLabel]]) {
        const button = $(selector);
        if (button) {
          button.title = L(label);
          button.setAttribute('aria-label', L(label));
        }
      }
      if ($('.lab-footer > p')) setText('.lab-footer > p', footerLabel);
      photo.alt = L(photoAlt);
      video.setAttribute('aria-label', L(videoTitle));
      if (!videoError.hidden) setText('#rover-video-error', videoFallback);
    });
  });
})();
