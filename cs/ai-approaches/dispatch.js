(() => {
  'use strict';

  const pair = (en, zh) => ({ en, zh });
  const $ = selector => document.querySelector(selector);
  const L = value => Lab.L(value);
  const together = (first, second) => pair(`${first.en} ${second.en}`, `${first.zh} ${second.zh}`);
  const F = (message, fields) => Object.fromEntries(['en', 'zh'].map(lang => [
    lang, message[lang].replace(/\{(\w+)\}/g, (_, key) => fields[key]?.[lang] ?? fields[key])
  ]));
  const T = {
    usual: pair('Usual', '常规'),
    changed: pair('Revised', '调整后'),
    usualNote: pair('Road times are unchanged. The drop-off cutoff is 8:00 a.m.', '各路段按常规用时计算，校车到校的截止时间是早上 8:00。'),
    changedNote: pair('Roadwork adds 7 minutes from Park to School. The school moves its cutoff to 7:52 a.m.', '受施工影响，从公园到学校要多花 7 分钟。校车到校的截止时间提前到早上 7:52。'),
    mapCaption: pair('Compare whole routes from Depot to School. Each label shows the planned time for one road segment.', '比较从车库到学校的完整路线。图上标的是各路段的计划用时。'),
    activeMap: pair('Highlighted route · {route}', '高亮路线 · {route}'),
    roadTime: pair('{from} to {to} takes {time}.', '从{from}到{to}需要 {time}。'),
    minutes: pair('{n} min', '{n} 分钟'),
    via: pair('Via {stops}', '经{stops}'),
    search: pair('Search', '搜索'),
    searchTitle: pair('Which route is quickest?', '哪条路线最快？'),
    searchHint: pair('Pick a route, then send the shuttle. Add the road times to compare the three options.', '先选路线，再发车。把各段用时相加，比较这三条路线。'),
    searchRun: pair('Send shuttle', '发车'),
    fastest: pair('You found the quickest route!', '你找到了最快路线！'),
    slower: pair('There’s a quicker route.', '还有更快的路线。'),
    routeResult: pair('Your shuttle took {picked}. Search checked all {count} routes. The quickest is “{route}” at {best}.', '你选的路线用了 {picked}。搜索比较了全部 {count} 条路线，最快的一条{route}，只需 {best}。'),
    rules: pair('Rules', '规则推理'),
    rulesTitle: pair('Should we send an alert?', '要发提醒吗？'),
    rulesHint: pair('The dispatcher expects the next shuttle at 7:55 a.m. Make your choice, then apply the rule to check it.', '调度员预计下一班车早上 7:55 到校。先判断要不要提醒，再执行规则核对。'),
    ruleCopy: pair('If the shuttle’s expected arrival is after the cutoff, send an alert. Arrival exactly at the cutoff is on time.', '如果校车预计到达时间晚于截止时间，就发提醒。正好在截止时间到达，算准时。'),
    arrival: pair('Expected arrival', '预计到达'),
    cutoff: pair('Drop-off cutoff', '到校截止时间'),
    yes: pair('Send an alert', '发提醒'),
    no: pair('No alert', '不发提醒'),
    apply: pair('Apply the rule', '执行规则'),
    ruleRight: pair('Your choice matches the rule.', '你的判断符合规则。'),
    ruleRetry: pair('The rule gives a different result.', '按规则会得到另一个结果。'),
    ruleBefore: pair('{arrival} is no later than {cutoff}. The rule gives “No alert.”', '{arrival} 没有晚于 {cutoff}。按规则不发提醒。'),
    ruleAfter: pair('{arrival} is after {cutoff}. The rule gives “Send an alert.”', '{arrival} 晚于 {cutoff}。按规则要发提醒。'),
    forecast: pair('Predict', '预测'),
    forecastTitle: pair('How late will the shuttle be?', '校车会晚几分钟？'),
    forecastHint: pair('The Market route is scheduled to take 11 minutes. A delay is time beyond that. Pick today’s weather, then guess what delay the model will predict.', '集市路线的计划用时是 11 分钟，超出的时间就是晚点时间。选今天的天气，再猜猜模型会预测晚点几分钟。'),
    weather: pair('Today’s weather', '今天的天气'),
    weatherColumn: pair('Weather', '天气'),
    rain: pair('Rainy', '有雨'),
    dry: pair('Dry', '无雨'),
    training: pair('Training records', '训练记录'),
    prior: pair('Usual trips', '常规班次'),
    recent: pair('Revised trips', '调整后班次'),
    dataCaption: pair('Past delays in minutes', '历史晚点时间（分钟）'),
    trip: pair('Trip {n}', '班次 {n}'),
    forecastGuess: pair('Your guess in minutes', '你猜的晚点时间（分钟）'),
    forecastTip: pair('Look at the row for today’s weather. If you had to predict from those three delays, how would you combine them into one number?', '看看今天这种天气对应的一行。如果用这三个晚点时间做预测，你会怎样把它们合成一个数？'),
    train: pair('Train and predict', '训练并预测'),
    forecastReveal: pair('Reveal the test trip', '揭晓测试班次'),
    badGuess: pair('Enter a whole number from 0 to 20.', '请输入 0 到 20 之间的整数。'),
    forecastAnswer: pair('Model prediction · {n}', '模型预测 · {n}'),
    trainingProof: pair('For {weather} weather, the model averages the delays in the highlighted row. ({a} + {b} + {c}) ÷ {count} = {prediction}.', '在{weather}的情况下，模型计算高亮一行的平均晚点时间。算式是（{a} + {b} + {c}）÷ {count} = {prediction}。'),
    guessRecorded: pair('Your guess was {guess}.', '你猜的是 {guess}。'),
    hiddenTrip: pair('Now check a trip the model did not train on.', '接下来，用一个没参加训练的班次检验预测。'),
    actual: pair('Test trip delay · {n}', '测试班次晚点 · {n}'),
    low: pair('The model was {n} too low.', '模型少估了 {n}。'),
    high: pair('The model was {n} too high.', '模型多估了 {n}。'),
    exact: pair('The estimate matched this trip.', '预测与这次实测吻合。'),
    compareErrors: pair('On this trip, the error using {source} was {here}. Using {otherSource}, it was {there}.', '对这个班次，用{source}训练的模型误差是 {here}，用{otherSource}训练的模型误差是 {there}。'),
    comparePrompt: pair('Switch training records and test again to compare both models on this same trip.', '切换训练记录后再测一次，就能比较两个模型对同一班次的预测。'),
    oneTest: pair('One trip shows one error. Test both weather settings and look for more trips before deciding which model to trust.', '一次测试只得到一次误差。可以先试两种天气，再用更多班次检验，判断哪个模型更可靠。'),
    nothing: pair('Run this task', '等待运行'),
    logRoute: pair('Driven in the lab · {route} · {time}', '已试跑 · {route} · {time}'),
    logBest: pair('Quickest · {route} · {time}', '最快路线 · {route} · {time}'),
    logAlert: pair('{arrival} vs. {cutoff}', '{arrival} 对比 {cutoff}'),
    logForecast: pair('{weather} · {source}', '{weather} · {source}'),
    logError: pair('{predicted} predicted, {observed} in the test', '预测 {predicted}，测试结果 {observed}'),
    logWait: pair('Test trip still hidden', '测试班次尚未揭晓'),
    resetDone: pair('Lab choices and results cleared.', '已清空实验选择和结果。'),
    stationAlt: pair('An instrument tower and a wooden enclosure in a grassy clearing.', '草地上有一座装着观测仪器的塔，旁边有一圈木围栏。'),
    transfer1: pair('Search routes, learn demand from visitor records, and apply the closure rule.', '搜索路线，根据来访记录预测人数，再按关闭规定发通知。'),
    transfer2: pair('Use the route search to estimate visitor numbers and decide when to send a notice.', '用路线搜索来估算人数，并判断何时发通知。'),
    transfer3: pair('Learn all three answers from old visitor counts.', '只用过去的来访人数来预测三个答案。'),
    transferYes: pair('This combines three approaches. The road map gives possible routes, past visitors give evidence about demand, and the posted rule tells you when a notice is required. An official closure can also remove a stop from the route search.', '这是三种方法的组合。地图提供可搜索的线路，来访记录提供预测人数的依据，公布的规定明确了何时要发通知。停车点一旦正式关闭，也可以把它从路线搜索中排除。'),
    transferSearch: pair('A map can tell you which roads are fastest. What records could help estimate visitor numbers? What rule already tells you when to send a notice? Try another choice.', '地图可以帮你找出最快的路线。哪些记录能用来估计来访人数？哪条规定明确了何时要发通知？再选一次试试。'),
    transferData: pair('Past visitor counts can help estimate demand. For routes and closures, look for an up-to-date map and the library’s posted rule. Try another choice.', '过去的来访人数可以帮助估计客流。规划路线和处理停靠点关闭的情况，还得看最新的地图和图书馆的规定。再选一次试试。'),
    topics: pair('All computer science topics', '全部计算机科学主题'),
    voice: pair('Read-aloud voice', '朗读声音')
  };
  const SITES = {
    depot: { name: pair('Depot', '车库'), point: [55, 154], label: [54, 183] },
    park: { name: pair('Park', '公园'), point: [185, 69], label: [183, 39] },
    market: { name: pair('Market', '集市'), point: [247, 235], label: [246, 265] },
    school: { name: pair('School', '学校'), point: [420, 129], label: [424, 100] }
  };
  const ROADS = [
    { from: 'depot', to: 'park', usual: 4, changed: 4, label: [105, 89] },
    { from: 'park', to: 'school', usual: 5, changed: 12, label: [311, 81] },
    { from: 'depot', to: 'market', usual: 7, changed: 7, label: [125, 209] },
    { from: 'market', to: 'school', usual: 4, changed: 4, label: [354, 202] },
    { from: 'park', to: 'market', usual: 5, changed: 5, label: [237, 146] }
  ];
  const DATA = {
    usual: { cutoff: 480, trips: { rain: [2, 4, 3], dry: [0, 1, 2] }, test: { rain: 4, dry: 1 } },
    changed: { cutoff: 472, trips: { rain: [6, 8, 10], dry: [1, 2, 3] }, test: { rain: 9, dry: 0 } }
  };
  const ARRIVAL = 475;
  const DAYS = ['usual', 'changed'];
  const MODES = ['search', 'rules', 'forecast'];
  const WEATHER = ['rain', 'dry'];

  function findRoutes(stop = 'depot') {
    if (stop === 'school') return [[]];
    return ROADS.filter(road => road.from === stop).flatMap(road =>
      findRoutes(road.to).map(path => [road, ...path])
    );
  }

  const ROUTES = findRoutes().sort((a, b) => a.length - b.length);
  const stopsOf = route => [route[0].from, ...route.map(road => road.to)];
  const routeName = route => F(T.via, { stops: Object.fromEntries(
    ['en', 'zh'].map(lang => [lang, route.map(road => SITES[road.to].name[lang]).slice(0, -1).join(lang === 'en' ? ' → ' : '、')])
  ) });
  const minutes = n => F(T.minutes, { n });
  const clock = n => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
  const routeTime = (route, day) => route.reduce((sum, road) => sum + road[day], 0);
  const bestRoute = day => ROUTES.reduce((best, route) => routeTime(route, day) < routeTime(best, day) ? route : best);
  const trainingName = source => source === 'usual' ? T.prior : T.recent;
  const trainModel = data => Object.fromEntries(WEATHER.map(weather => {
    const examples = DATA[data].trips[weather];
    return [weather, examples.reduce((sum, delay) => sum + delay, 0) / examples.length];
  }));
  const forecastFor = (day, data, weather, guess) => {
    const prediction = trainModel(data)[weather];
    const observed = DATA[day].test[weather];
    return { data, weather, guess, prediction, observed, error: prediction - observed, tested: false };
  };
  const errorText = error => error === 0 ? T.exact : F(error < 0 ? T.low : T.high, { n: minutes(Math.abs(error)) });
  const compareErrors = (result, other) => F(T.compareErrors, {
    source: trainingName(result.data), here: minutes(Math.abs(result.error)),
    otherSource: trainingName(other.data), there: minutes(Math.abs(other.error))
  });
  const roadTime = (road, day) => F(T.roadTime, {
    from: SITES[road.from].name, to: SITES[road.to].name, time: minutes(road[day])
  });
  const routeSummary = (message, route, day) => F(message, { route: routeName(route), time: minutes(routeTime(route, day)) });
  function routeResult(day, route) {
    const best = bestRoute(day);
    return F(T.routeResult, {
      picked: minutes(routeTime(route, day)), count: ROUTES.length,
      route: routeName(best), best: minutes(routeTime(best, day))
    });
  }
  const ruleResult = day => F(ARRIVAL > DATA[day].cutoff ? T.ruleAfter : T.ruleBefore, { arrival: clock(ARRIVAL), cutoff: clock(DATA[day].cutoff) });
  const trainingProof = run => {
    const [a, b, c] = DATA[run.data].trips[run.weather];
    return F(T.trainingProof, {
      weather: run.weather === 'rain' ? pair('rainy', '有雨') : pair('dry', '无雨'),
      a, b, c, count: DATA[run.data].trips[run.weather].length,
      prediction: run.prediction
    });
  };

  let day = 'usual';
  let mode = 'search';
  let state = makeRuns();
  let transfer = null;
  let resetShown = false;

  function makeRuns() {
    return Object.fromEntries(DAYS.map(key => [
      key, { route: null, searchDone: false, alert: null, ruleDone: false, weather: 'rain', data: 'usual', drafts: {}, runs: {}, latest: null }
    ]));
  }

  const signature = (data, weather) => `${data}-${weather}`;
  const button = (action, value, label, selected) =>
    `<button type="button" class="ai-choice" data-action="${action}" data-value="${value}" aria-pressed="${selected}">${L(label)}</button>`;
  const runButton = (action, label, disabled = false) =>
    `<button type="button" class="btn ai-run" data-action="${action}" ${disabled ? 'disabled' : ''}>${L(label)}</button>`;
  const panelHeading = (title, intro) => `<h3 id="aiTaskTitle">${L(title)}</h3><p>${L(intro)}</p>`;
  const resultBox = (title, content, caution = false) =>
    `<div class="ai-output${caution ? ' is-caution' : ''}"><h4>${L(title)}</h4>${content}</div>`;

  function renderSearch(run) {
    const routes = ROUTES.map((route, i) => {
      const name = L(routeName(route));
      const parts = route.map(road => road[day]).join(' + ');
      const time = run.searchDone ? `${parts} = ${routeTime(route, day)}` : parts;
      return `<button type="button" class="ai-choice route" data-action="route" data-value="${i}" aria-pressed="${run.route === i}">
        <span>${name}</span><small>${L(F(T.minutes, { n: time }))}</small></button>`;
    }).join('');
    const route = ROUTES[run.route];
    const isBest = route === bestRoute(day);
    return panelHeading(T.searchTitle, T.searchHint) + `<div class="ai-choice-list" role="group" aria-labelledby="aiTaskTitle">${routes}</div>
      <div class="ai-actionbar">${runButton('dispatch', T.searchRun, !route)}</div>
      ${run.searchDone ? resultBox(isBest ? T.fastest : T.slower, `<p>${L(routeResult(day, route))}</p>`, !isBest) : ''}`;
  }

  function renderRules(run) {
    const sent = ARRIVAL > DATA[day].cutoff;
    const match = sent === run.alert;
    return panelHeading(T.rulesTitle, T.rulesHint) + `<p class="ai-rule">${L(T.ruleCopy)}</p>
      <dl class="ai-facts"><div><dt>${L(T.arrival)}</dt><dd>${clock(ARRIVAL)}</dd></div>
      <div><dt>${L(T.cutoff)}</dt><dd>${clock(DATA[day].cutoff)}</dd></div></dl>
      <div class="ai-choice-list inline" role="group" aria-labelledby="aiTaskTitle">${button('alert', 'yes', T.yes, run.alert === true)}
      ${button('alert', 'no', T.no, run.alert === false)}</div>
      <div class="ai-actionbar">${runButton('apply', T.apply, run.alert === null)}</div>
      ${run.ruleDone ? resultBox(match ? T.ruleRight : T.ruleRetry, `<p>${L(ruleResult(day))}</p>`, !match) : ''}`;
  }

  function dataTable(run) {
    const trips = DATA[run.data].trips;
    const headings = trips.rain.map((_, i) => `<th scope="col">${L(F(T.trip, { n: i + 1 }))}</th>`).join('');
    const rows = WEATHER.map(weather => `<tr class="${weather === run.weather ? 'is-active' : ''}">
      <th scope="row">${L(T[weather])}</th>${trips[weather].map(n => `<td>${n}</td>`).join('')}</tr>`).join('');
    return `<table class="ai-data"><caption>${L(T.dataCaption)}</caption>
      <thead><tr><th scope="col">${L(T.weatherColumn)}</th>${headings}</tr></thead><tbody>${rows}</tbody></table>`;
  }

  function renderForecast(run) {
    const key = signature(run.data, run.weather);
    const result = run.runs[key];
    const invalid = run.drafts[key]?.invalid === true;
    const other = run.runs[signature(run.data === 'usual' ? 'changed' : 'usual', run.weather)];
    const weatherButtons = WEATHER.map(w => button('weather', w, T[w], w === run.weather)).join('');
    const sourceButtons = DAYS.map(d => button('source', d, trainingName(d), d === run.data)).join('');
    let feedback = '';
    if (result) {
      const proof = `<p>${L(trainingProof(result))}</p><p>${L(F(T.guessRecorded, { guess: minutes(result.guess) }))}</p>`;
      const verify = result.tested
        ? `<h4 tabindex="-1">${L(F(T.actual, { n: minutes(result.observed) }))}</h4>
           <p>${L(errorText(result.error))}</p>
           ${day === 'changed' ? `<p>${L(other?.tested ? compareErrors(result, other) : T.comparePrompt)}</p>` : ''}
           <p>${L(T.oneTest)}</p>`
        : `<p>${L(T.hiddenTrip)}</p>${runButton('reveal', T.forecastReveal)}`;
      feedback = resultBox(F(T.forecastAnswer, { n: minutes(result.prediction) }), proof + verify);
    }
    return panelHeading(T.forecastTitle, T.forecastHint) + `
      <fieldset class="ai-fieldset"><legend class="ai-label">${L(T.weather)}</legend>
        <div class="ai-choice-list inline">${weatherButtons}</div></fieldset>
      <fieldset class="ai-fieldset"><legend class="ai-label">${L(T.training)}</legend>
        ${day === 'changed' ? `<div class="ai-choice-list inline">${sourceButtons}</div>` : `<p>${L(T.prior)}</p>`}</fieldset>
      ${dataTable(run)}
      <p>${L(T.forecastTip)}</p>
      <form id="aiGuessForm" novalidate>
        <div class="ai-guess"><label class="ai-label" for="aiGuess">${L(T.forecastGuess)}</label>
        <input id="aiGuess" type="number" inputmode="numeric" min="0" max="20" step="1" required
          aria-describedby="aiGuessError"></div>
        <p id="aiGuessError" class="ai-input-error" role="status">${invalid ? L(T.badGuess) : ''}</p>
        <div class="ai-actionbar"><button class="btn ai-run" type="submit" id="aiTrain">${L(T.train)}</button></div>
      </form>
      ${feedback}`;
  }

  function percent(point) {
    return { left: `${point[0] / 4.8}%`, top: `${point[1] / 3.16}%` };
  }

  function drawMap(canvas, route) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const styles = getComputedStyle(canvas);
    const palette = name => styles.getPropertyValue(`--ai-${name}`).trim();
    ctx.scale(2, 2);
    ctx.strokeStyle = palette('water');
    ctx.lineWidth = 28;
    ctx.beginPath();
    ctx.moveTo(305, -15);
    ctx.bezierCurveTo(396, 77, 278, 121, 322, 204);
    ctx.bezierCurveTo(357, 264, 366, 291, 319, 333);
    ctx.stroke();
    ctx.globalAlpha = .23;
    ctx.fillStyle = palette('track');
    for (const [x, y, w, h] of [[37, 47, 43, 52], [96, 27, 32, 20], [65, 257, 56, 32], [120, 242, 24, 42], [390, 227, 37, 47], [412, 43, 32, 26], [271, 20, 21, 33]]) {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 8);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    const tracks = [...ROADS.filter(road => !route.includes(road)), ...route];
    for (const road of tracks) {
      const [x, y] = SITES[road.from].point;
      const [targetX, targetY] = SITES[road.to].point;
      const dx = targetX - x, dy = targetY - y;
      const active = route.includes(road);
      ctx.strokeStyle = active ? palette('teal') : palette('track');
      ctx.lineWidth = active ? 5 : 2.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(targetX, targetY);
      ctx.stroke();
      ctx.save();
      ctx.translate(x + dx * .72, y + dy * .72);
      ctx.rotate(Math.atan2(dy, dx));
      ctx.beginPath();
      ctx.moveTo(-6, -5);
      ctx.lineTo(0, 0);
      ctx.lineTo(-6, 5);
      ctx.stroke();
      ctx.restore();
    }
  }

  function mapLabel(host, className, point, value) {
    const el = document.createElement('span');
    el.className = className;
    Object.assign(el.style, percent(point));
    el.textContent = value;
    host.append(el);
    return el;
  }

  function renderMap(animate) {
    const host = $('#aiMap');
    const run = state[day];
    const route = (mode === 'search' && ROUTES[run.route]) || [];
    const stops = route.length ? stopsOf(route) : [];
    host.innerHTML = '<canvas width="960" height="632"></canvas>';
    drawMap(host.firstElementChild, route);
    for (const [key, stop] of Object.entries(SITES)) {
      const terminal = key === 'depot' || key === 'school';
      mapLabel(host, `ai-stop${terminal ? ' is-terminal' : ''}${stops.includes(key) ? ' is-visited' : ''}`, stop.point, '');
      mapLabel(host, 'ai-place', stop.label, L(stop.name));
    }
    for (const road of ROADS) {
      const updated = day === 'changed' && road.changed !== road.usual;
      mapLabel(host, updated ? 'ai-road-label is-updated' : 'ai-road-label', road.label, L(minutes(road[day])));
    }
    const parked = route.length && run.searchDone ? SITES.school.point : SITES.depot.point;
    const shuttle = mapLabel(host, 'ai-shuttle', parked, '');
    if (animate && route.length && shuttle.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      let elapsed = 0;
      const total = routeTime(route, day);
      const frames = [{ ...percent(SITES.depot.point), offset: 0 }, ...route.map(road => {
        elapsed += road[day];
        return { ...percent(SITES[road.to].point), offset: elapsed / total };
      })];
      shuttle.animate(frames, { duration: 1200, easing: 'linear' });
    }
    $('#aiMapCaption').textContent = L(route.length ? F(T.activeMap, { route: routeName(route) }) : T.mapCaption);
    $('#aiRoadTimes').innerHTML = ROADS.map(road => `<li>${L(roadTime(road, day))}</li>`).join('');
  }

  function logForecast(result) {
    return `<span>${L(F(T.logForecast, { weather: T[result.weather], source: trainingName(result.data) }))}</span>
      <small>${L(result.tested ? F(T.logError, { predicted: minutes(result.prediction), observed: minutes(result.observed) }) : T.logWait)}</small>`;
  }

  function renderLog() {
    const logRows = [
      ['search', (key, run) => run.lastRoute && `<span>${L(routeSummary(T.logRoute, run.lastRoute, key))}</span>
        <small>${L(routeSummary(T.logBest, bestRoute(key), key))}</small>`],
      ['rules', (key, run) => run.loggedRule && `<span>${L(ARRIVAL > DATA[key].cutoff ? T.yes : T.no)}</span>
        <small>${L(F(T.logAlert, { arrival: clock(ARRIVAL), cutoff: clock(DATA[key].cutoff) }))}</small>`],
      ['forecast', (_, run) => run.latest && logForecast(run.runs[run.latest])]
    ];
    $('#aiLog').innerHTML = `<table aria-labelledby="aiLogTitle"><thead><tr>
      <td></td>${DAYS.map(key => `<th scope="col">${L(T[key])}</th>`).join('')}</tr></thead><tbody>
      ${logRows.map(([tool, output]) => `<tr><th scope="row">${L(T[tool])}</th>
        ${DAYS.map(key => {
          const content = output(key, state[key]);
          return `<td class="${content ? 'has-run' : ''}">${content || L(T.nothing)}</td>`;
        }).join('')}</tr>`).join('')}
      </tbody></table>`;
  }

  function paint(animate = false) {
    document.querySelectorAll('[data-action="day"], [data-action="mode"]').forEach(el => {
      el.setAttribute('aria-pressed', String(el.dataset.value === (el.dataset.action === 'day' ? day : mode)));
    });
    const notice = $('#aiNotice');
    const noticeText = L(day === 'changed' ? T.changedNote : T.usualNote);
    if (notice.textContent !== noticeText) notice.textContent = noticeText;
    notice.classList.toggle('is-revised', day === 'changed');
    $('#aiWorkspace').classList.toggle('is-search', mode === 'search');
    const previous = document.activeElement;
    const panel = $('#aiPanel'), run = state[day];
    panel.innerHTML = { search: renderSearch, rules: renderRules, forecast: renderForecast }[mode](run);
    const input = $('#aiGuess');
    if (input) {
      const draft = run.drafts[signature(run.data, run.weather)];
      input.value = draft?.value ?? '';
      input.setAttribute('aria-invalid', String(draft?.invalid === true));
    }
    if (previous && panel !== previous && !previous.isConnected) {
      const replacement = previous.id
        ? document.getElementById(previous.id)
        : panel.querySelector(`[data-action="${previous.dataset.action}"][data-value="${previous.dataset.value}"]`)
          || panel.querySelector(`[data-action="${previous.dataset.action}"]:not([data-value])`);
      if (previous.dataset.action === 'reveal') panel.querySelector('.ai-output h4[tabindex]')?.focus();
      else replacement?.focus({ preventScroll: true });
    }
    renderMap(animate);
    renderLog();
    $('#aiResetStatus').textContent = resetShown ? L(T.resetDone) : '';
  }

  function sayStatus(...texts) {
    $('#aiLive').textContent = texts.map(L).join(' ');
  }

  function handleAction(el) {
    const { action, value } = el.dataset;
    const run = state[day];
    resetShown = false;
    $('#aiLive').textContent = '';
    let animate = false;
    switch (action) {
      case 'day': day = value; break;
      case 'mode': mode = value; break;
      case 'route': run.route = Number(value); run.searchDone = false; break;
      case 'dispatch': {
        run.searchDone = true;
        run.lastRoute = ROUTES[run.route];
        sayStatus(routeResult(day, run.lastRoute));
        animate = true;
        break;
      }
      case 'alert': run.alert = value === 'yes'; run.ruleDone = false; break;
      case 'apply': run.ruleDone = true; run.loggedRule = true; sayStatus(ruleResult(day)); break;
      case 'weather': run.weather = value; break;
      case 'source': run.data = value; break;
      case 'reveal': {
        const key = signature(run.data, run.weather);
        const result = run.runs[key];
        result.tested = true;
        run.latest = key;
        sayStatus(F(T.actual, { n: minutes(result.observed) }), errorText(result.error));
        break;
      }
    }
    paint(animate);
  }

  const TRANSFER = [
    [T.transfer1, T.transferYes],
    [T.transfer2, T.transferSearch],
    [T.transfer3, T.transferData]
  ];
  function renderTransfer(focus = false) {
    const host = $('#aiTransferChoices');
    host.innerHTML = TRANSFER.map(([label], i) => button('transfer', i, label, i === transfer)).join('');
    const feedback = $('#aiTransferFeedback');
    feedback.classList.toggle('is-caution', transfer !== null && transfer !== 0);
    feedback.innerHTML = transfer === null ? '' : `<p>${L(TRANSFER[transfer][1])}</p>`;
    if (focus) host.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
  }

  const question = (q, options, answer, explain) => ({ q, options, answer, explain });
  const QUIZ = [
    question(pair('The map shows three possible routes and a time for each road. Which approach finds the quickest route?', '地图上有三条可行路线，还标出了各路段的用时。用什么方法能找出最快路线？'),
      [pair('Predict by averaging old delays', '对历史晚点时间取平均来预测'), pair('Search and compare total route times', '搜索路线并比较总用时'), pair('Apply the school’s alert rule', '执行学校的提醒规则'), pair('Pick the route with the fewest stops', '挑停车站点最少的路线')], 1,
      pair('Route search compares the sums of road times. A route with fewer stops can still take longer.', '路线搜索要比较各段用时的总和。停靠站点少，走完全程也可能更慢。')),
    question(pair('The alert rule says to send an alert only for arrivals after 7:52. A shuttle is expected at 7:52. What should happen?', '规则规定，预计晚于 7:52 到达才发提醒。一辆车预计正好 7:52 到达，该怎么做？'),
      [pair('Send an alert', '发提醒'), pair('Train the delay model first', '先训练晚点模型'), pair('Wait for rain data', '等降雨数据'), pair('Skip the alert', '不发提醒')], 3,
      pair('The condition says after the cutoff. An expected arrival exactly at 7:52 fails that condition.', '条件是“晚于截止时间”。预计正好 7:52 到达，条件不成立。')),
    question(pair('Which part of the shuttle system is an example of compute?', '校车系统中的哪一项体现了算力？'),
      [pair('The processor’s capacity to do additions and comparisons', '处理器执行加法和比较的能力'), pair('The road times written on the map', '地图上标注的路段用时'), pair('The instruction to compare total times', '比较总用时的指令'), pair('The recorded rain delays', '记录下来的雨天晚点时间')], 0,
      pair('Compute is the processing capacity that carries out the algorithm’s steps on the available data.', '算力是计算设备处理数据、执行算法步骤的能力。')),
    question(pair('The model trains on rainy trips delayed by 6, 8 and 10 minutes. If it uses their average, how late does it predict the next rainy trip will be?', '模型用晚点 6、8、10 分钟的三个雨天班次训练。如果取这三次的平均值，它会预测下一个雨天班次晚点多久？'),
      [pair('6 minutes', '6 分钟'), pair('10 minutes', '10 分钟'), pair('8 minutes', '8 分钟'), pair('24 minutes', '24 分钟')], 2,
      pair('Add the three rainy delays and divide by three. The model predicts 8 minutes.', '把三次雨天的晚点时间相加，再除以 3，模型预测晚点 8 分钟。')),
    question(pair('After a timetable change, the model keeps underestimating rainy delays. How could you test whether newer training records help?', '时刻表调整后，模型多次低估雨天晚点时间。怎样检验较新的训练记录是否有帮助？'),
      [pair('Check against the same trips it trained on', '用参与训练的原班次检验'), pair('Switch to a faster processor', '换一颗更快的处理器'), pair('Change the school cutoff back', '改回原来的下车截止时间'), pair('Train on recent trips and compare both models on other recent trips', '用近期班次训练，再用另外一些近期班次比较两个模型')], 3,
      pair('Recent records can capture the new conditions. Testing both models on the same separate trips gives a fairer comparison.', '近期记录能反映调整后的情况。用同一组未参加训练的班次检验两个模型，比较更公平。')),
    question(pair('One test trip was 9 minutes late. The model predicted 8 minutes. What can you conclude?', '一个测试班次实际晚点 9 分钟，模型预测晚点 8 分钟。能得出什么结论？'),
      [pair('The weather caused exactly one minute of delay', '天气恰好造成了 1 分钟晚点'), pair('The model was low by one minute on that trip', '这个班次的预测少了 1 分钟'), pair('The model will always be one minute low', '模型每次都会少估 1 分钟'), pair('The fastest route also takes 8 minutes', '最快的路线也要 8 分钟')], 1,
      pair('The difference is one minute for this observation. More test trips are needed to judge typical errors.', '这一次预测和实测相差 1 分钟。要判断平时的误差有多大，还需要更多测试班次。')),
    question(pair('The Park-to-School road now takes 12 minutes instead of 5. What should the route finder do first?', '公园到学校的用时从 5 分钟增加到 12 分钟。路线搜索程序首先应该做什么？'),
      [pair('Use the new road time and search the routes again', '换上新的路段用时，再搜索一次'), pair('Leave the map alone and move the school cutoff', '保留原地图，只改学校的截止时间'), pair('Use the old quickest route for every trip', '每班车都用原来最快的路线'), pair('Average three rainy delays', '把三个雨天班次的晚点时间取平均')], 0,
      pair('The route answer depends on the road times. Updating this input can change which total is smallest.', '路线的结果取决于每段路的用时。更新用时后，总时间最短的路线可能会变。')),
    question(pair('A sign must display “Closed” whenever the library marks a stop closed. Which solution fits?', '图书馆将某个停靠点标为关闭时，指示牌就要显示“已关闭”。哪种方案合适？'),
      [pair('Predict from old visitor counts', '用过去的来访人数来预测'), pair('Search for a short road', '搜索较短的路段'), pair('Use an if–then rule with the current closure status', '根据当前状态执行“如果……就……”规则'), pair('Wait to collect hundreds of trips', '等收集了几百个班次再处理')], 2,
      pair('The official closure status already gives a clear condition. A simple rule can apply it directly.', '官方标记已经给出了明确的条件，一条简单规则就能直接执行。'))
  ];

  function registerSpeech() {
    const markup = document.createElement('template');
    const strip = html => { markup.innerHTML = html; return markup.content.textContent; };
    const rows = entries => ['en', 'zh'].flatMap(lang =>
      [...new Set(entries.map(item => item[lang]).filter(Boolean))].map(value => [value, lang])
    );
    const staticCopy = [...document.querySelectorAll('[data-zh], [data-zh-html], [data-nav]')].map(el => {
      if (el.dataset.nav) return pair(el.dataset.nav, el.dataset.navZh);
      if (el.dataset.zhHtml) return pair(strip(el.dataset.enHtml || el.innerHTML), strip(el.dataset.zhHtml));
      return pair(el.dataset.en || el.textContent.trim(), el.dataset.zh);
    });
    const dynamicCopy = [...Object.values(T), ...Object.values(SITES).map(stop => stop.name)];
    const quizCopy = QUIZ.flatMap(item => {
      const answer = item.options[item.answer];
      const wrong = F(pair('{prefix}{answer}', '{prefix}{answer}'), { prefix: Lab.UI.wrong, answer });
      const spoken = pair(wrong.en.replace(/^[^\p{L}]+/u, ''), wrong.zh.replace(/^[^\p{L}]+/u, ''));
      return [item.q, ...item.options, item.explain, wrong, spoken];
    });
    dynamicCopy.push(Lab.UI.right, pair('Correct!', '答对了！'), Lab.UI.again, Lab.UI.nextQ);
    for (let i = 0; i <= QUIZ.length; i++) {
      if (i) dynamicCopy.push(F(Lab.UI.q, { n: i, t: QUIZ.length }));
      dynamicCopy.push(F(Lab.UI.done, { s: i, t: QUIZ.length }));
    }
    for (let i = 0; i <= 20; i++) dynamicCopy.push(minutes(i), pair(String(i), String(i)), F(T.guessRecorded, { guess: minutes(i) }));
    for (const key of DAYS) {
      const alertTime = F(T.logAlert, { arrival: clock(ARRIVAL), cutoff: clock(DATA[key].cutoff) });
      const alertDecision = ARRIVAL > DATA[key].cutoff ? T.yes : T.no;
      dynamicCopy.push(ruleResult(key), alertTime, together(alertDecision, alertTime));
      dynamicCopy.push(pair(clock(ARRIVAL), clock(ARRIVAL)), pair(clock(DATA[key].cutoff), clock(DATA[key].cutoff)));
      dynamicCopy.push(...ROADS.map(road => roadTime(road, key)));
      const best = routeSummary(T.logBest, bestRoute(key), key);
      dynamicCopy.push(best);
      for (const route of ROUTES) {
        const name = routeName(route);
        const parts = route.map(road => road[key]).join(' + ');
        const selected = routeSummary(T.logRoute, route, key);
        const time = minutes(parts);
        const sum = minutes(`${parts} = ${routeTime(route, key)}`);
        dynamicCopy.push(name, time, sum, together(name, time), together(name, sum),
          routeResult(key, route), F(T.activeMap, { route: name }), selected, together(selected, best));
      }
      for (const data of DAYS) for (const weather of WEATHER) {
        const result = forecastFor(key, data, weather, 0);
        const forecast = F(T.logForecast, { weather: T[weather], source: trainingName(data) });
        const observed = F(T.logError, { predicted: minutes(result.prediction), observed: minutes(result.observed) });
        dynamicCopy.push(trainingProof(result), F(T.forecastAnswer, { n: minutes(result.prediction) }), F(T.actual, { n: minutes(result.observed) }),
          errorText(result.error), forecast, observed, together(forecast, observed), together(forecast, T.logWait));
        if (key === 'changed') {
          dynamicCopy.push(compareErrors(result, forecastFor(key, data === 'usual' ? 'changed' : 'usual', weather, 0)));
        }
      }
    }
    for (let i = 1; i <= 3; i++) dynamicCopy.push(F(T.trip, { n: i }));
    const staticRows = rows(staticCopy);
    const dynamicRows = rows(dynamicCopy.filter(item => !/\{\w+\}/.test(item.en)));
    Lab.readAll(() => [...staticRows, ...dynamicRows, ...(Lab.blockTexts?.(document.body) || [])]);
    if (Lab.collectAll) {
      const entries = rows(quizCopy);
      if (Lab.registerPool) Lab.registerPool(entries);
      else Lab.readAll(() => entries);
    }
  }

  function setupQuiz() {
    const host = $('#aiQuiz');
    Lab.quiz(host, QUIZ, { count: QUIZ.length });
    const question = $('.qtext');
    const feedback = $('.feedback');
    const explanation = $('.explain');
    question.tabIndex = -1;
    feedback.tabIndex = -1;
    feedback.classList.add('job');
    explanation.id = 'aiQuizExplanation';
    feedback.setAttribute('aria-describedby', explanation.id);
    host.addEventListener('click', event => {
      if (event.target.closest('.opt')) feedback.focus();
      if (event.target.closest('.qnext')) question.focus();
    });
  }

  function setupNav() {
    const topic = Lab.topic || Lab.subject?.all?.find(item => item.id === document.body.dataset.topic);
    const crumb = $('.lab-nav .crumb');
    if (!Lab.topic && topic && crumb) {
      const current = document.createElement('span');
      current.className = 't';
      current.setAttribute('aria-current', 'page');
      current.innerHTML = '/ <span></span>';
      current.lastElementChild.dataset.zh = topic.zh;
      current.lastElementChild.textContent = topic.en;
      crumb.append(current);
      Lab.translate(crumb);
    }
    const footer = $('.lab-footer p');
    if (footer && !Lab.topic && Lab.subject) {
      const link = document.createElement('a');
      link.href = '../index.html#cs';
      link.dataset.labLink = '';
      link.dataset.zh = T.topics.zh;
      link.textContent = T.topics.en;
      footer.append(link);
      Lab.translate(footer);
    }
    const voiceButton = $('.lab-voice');
    if (voiceButton) {
      voiceButton.setAttribute('aria-expanded', 'false');
      new MutationObserver(() => {
        const panel = $('.lab-vpanel');
        voiceButton.setAttribute('aria-expanded', String(Boolean(panel)));
        if (panel) {
          panel.id = 'aiVoicePanel';
          voiceButton.setAttribute('aria-controls', panel.id);
        } else {
          voiceButton.removeAttribute('aria-controls');
        }
      }).observe(document.body, { childList: true });
      voiceButton.addEventListener('click', event => {
        if (event.detail === 0) $('.lab-vpanel :is(select, input, button)')?.focus();
      });
      document.addEventListener('keydown', event => {
        const panel = $('.lab-vpanel');
        if (event.key !== 'Escape' || !panel || (!panel.contains(event.target) && event.target !== voiceButton)) return;
        panel.remove();
        voiceButton.focus();
      });
    }
    Lab.onLang(() => {
      if (!Lab.topic && topic) document.title = `${L(topic)} · ${L(Lab.UI.home)}`;
      // The shared footer renders the catalog's raw standard after publication.
      if (footer && Lab.topic) footer.textContent = $('#aiCurriculum').textContent;
      for (const [selector, label] of [['.lab-voice', T.voice], ['.lab-theme', Lab.UI.theme]]) {
        const control = $(selector);
        if (!control) continue;
        control.title = L(label);
        control.setAttribute('aria-label', L(label));
      }
      document.querySelectorAll('.lab-lang [data-lang]').forEach(control => {
        control.setAttribute('aria-pressed', String(control.dataset.lang === Lab.lang));
      });
      const voicePanel = $('.lab-vpanel');
      if (voicePanel) {
        voicePanel.remove();
        Lab.voicePanel();
      }
    });
  }

  Lab.ready(() => {
    setupNav();
    const video = $('#aiVideo');
    video.addEventListener('error', () => { $('#aiVideoError').hidden = false; }, true);
    $('#dispatch').addEventListener('click', event => {
      const choice = event.target.closest('button[data-action]');
      if (choice) handleAction(choice);
    });
    $('#aiPanel').addEventListener('input', event => {
      const input = event.target;
      if (input.id !== 'aiGuess') return;
      const run = state[day];
      run.drafts[signature(run.data, run.weather)] = { value: input.value };
      input.setAttribute('aria-invalid', 'false');
      $('#aiGuessError').textContent = '';
    });
    $('#aiPanel').addEventListener('submit', event => {
      event.preventDefault();
      const run = state[day];
      const input = $('#aiGuess');
      const key = signature(run.data, run.weather);
      if (!input.validity.valid) {
        run.drafts[key] = { value: input.value, invalid: true };
        input.setAttribute('aria-invalid', 'true');
        $('#aiGuessError').textContent = L(T.badGuess);
        input.focus();
        return;
      }
      run.drafts[key] = { value: input.value };
      resetShown = false;
      const result = forecastFor(day, run.data, run.weather, input.valueAsNumber);
      run.runs[key] = result;
      run.latest = key;
      sayStatus(F(T.forecastAnswer, { n: minutes(result.prediction) }), T.hiddenTrip);
      paint();
    });
    $('#aiReset').addEventListener('click', () => {
      state = makeRuns();
      day = 'usual';
      mode = 'search';
      resetShown = true;
      $('#aiLive').textContent = '';
      paint();
    });
    $('#aiTransfer').addEventListener('click', event => {
      const choice = event.target.closest('button[data-action="transfer"]');
      if (!choice) return;
      transfer = Number(choice.dataset.value);
      renderTransfer(true);
    });
    setupQuiz();
    registerSpeech();
    Lab.onLang(() => {
      $('#aiStation').alt = L(T.stationAlt);
      $('#aiLive').textContent = '';
      paint();
      renderTransfer();
    });
    new MutationObserver(() => renderMap(false)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => renderMap(false));
    paint();
    renderTransfer();
  });
})();
