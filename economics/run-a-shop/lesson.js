(() => {
  'use strict';
  const pair = (en, zh) => ({ en, zh });
  const q = (question, options, explain) => ({ q: pair(...question), options: options.map(answer => pair(...answer)), answer: 0, explain: pair(...explain) });
  const quiz = [
    q(['You sell 20 cups at ¥12 each. What is your sales revenue?', '每杯卖 12 元，卖出 20 杯。营业收入是多少？'], [['¥240', '240 元'], ['¥32', '32 元'], ['¥120', '120 元']], ['Revenue is the price multiplied by the number sold. Here, 12 × 20 = 240.', '每杯售价乘以销量，就是营业收入。12 × 20 = 240 元。']),
    q(['Which cost stays fixed if you prepare five more cups today?', '今天多备五杯，哪项成本不会改变？'], [['Today’s stall rent', '今天的摊位租金'], ['The cost of ingredients for the batch', '这批备料的食材成本'], ['The cost of cups for the batch', '这批备料的杯子成本']], ['For the chosen location, you owe the same rent whatever the batch size.', '地点选好后，不管备多少杯，当天租金都一样。']),
    q(['You take in ¥240. Total costs add up to ¥265. How did the day end?', '营业收入为 240 元，总成本为 265 元。今天的经营结果是什么？'], [['A loss of ¥25', '亏损 25 元'], ['A profit of ¥25', '盈利 25 元'], ['A profit of ¥240', '盈利 240 元']], ['Revenue minus total costs is 240 − 265 = −25. The minus sign means a loss.', '营业收入减去总成本，240 − 265 = −25 元。负数表示亏损。']),
    q(['Fixed costs are ¥120. A made-to-order cup sells for ¥12 and costs ¥4 in supplies. How many cups cover costs?', '固定成本为 120 元。按单制作，每杯卖 12 元，用料成本为 4 元。卖多少杯能回本？'], [['15 cups', '15 杯'], ['10 cups', '10 杯'], ['30 cups', '30 杯']], ['Each sale leaves ¥8 toward fixed costs. ¥120 ÷ ¥8 gives 15 cups.', '每卖一杯就有 8 元用来收回固定成本。120 ÷ 8 = 15 杯。']),
    q(['You raise prices and keep everything else the same. What may happen?', '其他条件不变，只提高售价，可能发生什么？'], [['Fewer people want to buy at the new price.', '愿意按新价格购买的人变少。'], ['Rent rises every time the price changes.', '每次改价，租金都会上涨。'], ['Everyone still buys a cup.', '每个人照样买一杯。']], ['Some customers have a budget. A higher price can put the drink out of reach.', '有些顾客的预算有限。售价提高后，他们可能买不起。']),
    q(['A rival opens across the street. Which first step gives you useful evidence?', '对面开了一家新店。先做什么能收集有用的信息？'], [['Compare menus and prices, then ask what people want.', '比较两家的菜单和价格，再问问顾客喜欢什么。'], ['Double your own price right away.', '马上把自己的售价翻倍。'], ['Order twice as many supplies for tomorrow.', '把明天的备料加倍。']], ['Market research reveals what people value and which other choices they have.', '市场调查能帮你了解顾客看重什么，还有哪些选择。']),
    q(['You prep 30 portions but sell only 20. How many portions did you pay for?', '你备了 30 份，只卖出 20 杯。你付了多少份备料的钱？'], [['30 portions', '30 份'], ['20 portions', '20 份'], ['10 portions', '10 份']], ['The whole batch was bought up front. The unused 10 portions still count in the cost.', '整批备料都是提前买的。剩下的 10 份也要计入成本。']),
    q(['Rain has slowed sales all week. How can you reduce waste while keeping food safe and paying staff for their work?', '连着下雨，销量一直偏低。怎样减少浪费，同时保证食品安全并照常付薪？'], [['Prepare a smaller batch. Keep the safe routines and paid shifts.', '少备一些料，照常做好食品安全工作并支付工资。'], ['Keep prepared milk tea at room temperature until tomorrow.', '把做好的奶茶放在室温下，明天接着卖。'], ['Stop paying staff for prep and cleanup.', '备料和清洁时间不付工资。']], ['Adjusting prep reduces waste. Safe storage and paid work still matter on slow days.', '按销量减少备料能降低浪费。生意清淡时，也要安全储存原料、照常付薪。']),
    q(['An ad brings 8 more people past your stall. Why might profit still fall?', '广告让经过摊位的人多了 8 个。为什么利润还是可能下降？'], [['Extra sales might bring in too little to cover the ad cost.', '多卖出的饮品带来的收入，可能抵不过广告费。'], ['The ad makes every cup cost less to prepare.', '广告让每杯的备料成本下降。'], ['Every passerby buys two cups.', '每个路人都会买两杯。']], ['More people seeing the stall can help sales. Compare the added revenue with the added costs.', '看到摊位的人变多，可能带动销量。要把增加的收入和增加的成本放在一起比较。'])
  ];

  const sites = {
    station: { name: pair('Station Square','车站广场'), rent: 88, people: 54, mix: [5,3,2] },
    market: { name: pair('Market Lane','市集小街'), rent: 62, people: 46, mix: [2,6,2] },
    park: { name: pair('Riverside Park','河畔公园'), rent: 44, people: 35, mix: [3,2,5] }
  };
  const weather = {
    sunny: { name: pair('Sunny','晴天'), change: 0, icon: '☀', news: pair('There’s a steady stream of walkers.','街上不断有人经过。') },
    rain: { name: pair('Rain','下雨'), change: -15, icon: '☂', news: pair('Rain keeps some walkers home.','下雨了，出门的人少了。') },
    fair: { name: pair('Street fair','街头集市'), change: 16, icon: '✦', news: pair('The street fair brings more people past the stall.','街头集市让摊位前更热闹了。') }
  };
  const calendar = [
    { to: 4, weather: 'sunny' }, { to: 8, weather: 'rain' }, { to: 12, weather: 'sunny' },
    { to: 16, weather: 'sunny', rival: true }, { to: 21, weather: 'rain', rival: true },
    { to: 26, weather: 'fair', rival: true }, { to: 30, weather: 'sunny', rival: true }
  ];
  const length = 30;
  const shiftWage = 32;
  const adPrice = 18;
  const baseUnitCost = { classic: 4, fruit: 5, both: 6 };
  const starter = { price: 12, batch: 30, location: 'station', menu: 'classic', quality: 'standard', staff: 1, ads: 'off' };

  function conditions(day) {
    return calendar.find(period => day <= period.to);
  }

  function estimate(day, plan) {
    const period = conditions(day);
    const site = sites[plan.location];
    const traffic = site.people + weather[period.weather].change + (plan.ads === 'on' ? 8 : 0);
    const types = [0, 1, 2].flatMap(type => Array(site.mix[type]).fill(type));
    const samples = [0,0,0];
    let demand = 0;
    for (let i = 0; i < traffic; i++) {
      // Stable customers make controlled comparisons possible. The model's budgets are fictional.
      const type = types[(i * 7) % types.length];
      samples[type]++;
      const premium = plan.quality === 'premium';
      const preferred = type === 0 || plan.menu === 'both' || (type === 1 ? plan.menu === 'classic' : plan.menu === 'fruit');
      const budget = [11,14,15][type] + ((i * 11 + 3) % 9) - 4 + (premium && type !== 0 ? 3 : 0) - (preferred ? 0 : 5);
      const choosesRival = period.rival && (i * 13) % 10 < (plan.price > 11 ? 4 : 2) && !(premium && preferred && type !== 0);
      if (plan.price <= budget && !choosesRival) demand++;
    }
    const capacity = 22 + (plan.staff - 1) * 18;
    const sold = Math.min(demand, capacity, plan.batch);
    const unit = baseUnitCost[plan.menu] + (plan.quality === 'premium' ? 2 : 0);
    const ingredients = plan.batch * unit;
    const wages = plan.staff * shiftWage;
    const ad = plan.ads === 'on' ? adPrice : 0;
    const fixed = site.rent + wages + ad;
    const revenue = sold * plan.price;
    return { day, plan: { ...plan }, period, samples, traffic, demand, capacity, sold, left: plan.batch - sold,
      unit, ingredients, wages, ad, rent: site.rent, fixed, revenue, profit: revenue - fixed - ingredients };
  }

  const copy = {
    day: pair('Day {day}','第 {day} 天'), nextDay: pair('Day {day} of 30','第 {day} 天／共 30 天'),
    complete: pair('Month complete · Free play','本月结束 · 自由试营业'),
    doneNews: pair('Try any plan here. The month’s receipts are saved below.','可以在这里试试新方案。这个月的小票还可以翻看。'),
    rival: pair('A rival stall across the street sells tea at ¥11.','街对面有家新摊，茶饮卖 11 元。'),
    pause: pair('Pause motion','暂停动画'), resume: pair('Resume motion','继续播放'), still: pair('Motion off','动画已关闭'),
    buyers: pair('{demand} want tea · {traffic} pass by','{demand} 人想买 · {traffic} 人经过'),
    portions: pair('{n} portions','{n} 份'), cups: pair('{n} cups','{n} 杯'), money: pair('{n} yuan','{n} 元'),
    repeat: pair('Repeat through day {day}','照此营业到第 {day} 天'),
    shift: pair('This crew can serve {cap} cups. Each portion costs {unit}.','这班最多做 {cap} 杯。每份备料花 {unit}。'),
    forecast: pair('Today’s estimate','今天的预估小票'), receipt: pair('Day {day} receipt','第 {day} 天的小票'),
    practice: pair('Free-play estimate','试营业预估小票'),
    planResult: pair('Estimate · {sold} sold · {label} {amount}','预估 · 售出 {sold} 杯 · {label} {amount}'),
    receiptContext: pair('{site} · {weather} · {price}/cup · {batch} prepped','{site} · {weather} · 每杯 {price} · 备料 {batch} 份'),
    rivalHere: pair('Rival open','对面有新摊'),
    receiptReading: [
      pair('{title}.','{title}。'),
      pair('{sold} cups sold.','卖出 {sold} 杯。'),
      pair('Revenue is {revenue}.','营业收入 {revenue}。'),
      pair('Total cost is {cost}.','总成本 {cost}。'),
      pair('{label} {amount}.','{label} {amount}。')
    ],
    showForecast: pair('See the estimate','查看预估小票'), showReceipt: pair('Browse receipts','翻看营业小票'),
    profit: pair('Profit','盈利'), loss: pair('Loss','亏损'), even: pair('Break-even','盈亏平衡'),
    noOrders: pair('With this plan, no one orders. Compare the price and menu with the street survey.','按这个方案，没有人下单。看看街区调查，再比一比价格和菜单。'),
    stock: pair('The batch runs out. More prep could fill some of the missed orders.','备料用完了。多备一些，也许能满足部分没买到的顾客。'),
    crew: pair('The crew reaches its limit. A larger crew can make more drinks and costs more.','店员忙到上限了。多排一人能多做几杯，也会增加工资。'),
    bothLimits: pair('Stock and crew both hit their limits. Changing just one leaves the other limit.','备料和人手都到上限了。只改一项，另一项还是会卡住销量。'),
    served: pair('Everyone who wants a cup can buy one.','想买的顾客都买到了。'),
    paidFor: pair('{left} unused portions still cost {expense}.','剩下的 {left} 份备料也花了 {expense}。'),
    traffic: pair('{n} passersby with this plan','按这个方案，有 {n} 人经过'),
    surveyOrders: pair('{demand} want to buy · {sold} can be served','{demand} 人想买 · 最多卖出 {sold} 杯'),
    revenue: pair('Revenue {n}','营业收入 {n}'), costs: pair('Cost {n}','总成本 {n}'),
    signed: pair('{label} {n}','{label} {n}'),
    graphHit: pair('The ring marks the crossing. At least {n} whole cups cover costs.','圆圈标出交点。至少卖 {n} 整杯才能回本。'),
    beyond: pair('It takes {n} whole cups to cover costs. The crossing lies beyond the graph.','至少卖 {n} 整杯才能回本。交点在图的范围之外。'),
    noCross: pair('At this price, each cup brings in at most what it costs to make. Fixed costs remain uncovered.','每杯收入最多只够付这杯的材料费。固定成本无法收回。'),
    actual: pair('With this batch paid for up front, the shop needs at least {n} sales.','按这个方案提前备料，至少卖 {n} 杯才能回本。'),
    unreachable: pair('This plan sells {sold}, so it falls short.','按这个方案只能卖 {sold} 杯，还不够回本。'),
    reaches: pair('This plan sells {sold}, enough to cover costs.','按这个方案能卖 {sold} 杯，足够回本。'),
    historyEmpty: pair('Run a day to see its result here.','营业一天，就能在这里看到当天的结果。'),
    history: pair('{days} of 30 days complete · {label} so far: {amount}','已营业 {days} 天／共 30 天 · 累计{label}：{amount}'),
    entry: pair('Day {day} · {label} {amount}','第 {day} 天 · {label} {amount}'),
    logged: pair('Day {day} is in the ledger. {label} {amount}.','第 {day} 天已入账。{label} {amount}。'),
    loggedMany: pair('Days {first}–{day} are in the ledger. Last day: {label} {amount}.','第 {first} 至 {day} 天已入账。最后一天{label} {amount}。'),
    tippedWaste: pair('On quieter days, try preparing a smaller batch. Compare its receipt with a busy day’s.','客流少时，可以少备一些。把那天的小票和热闹时的小票对比一下。'),
    tippedCapacity: pair('Some orders went unfilled. Use the receipts to see whether stock or staffing was the limit.','有些订单没做成。翻翻小票，看看是备料不够，还是人手不足。'),
    tippedLocation: pair('Make one change next month. Try a different location with the same price and menu.','下个月只改一项试试。保持价格和菜单不变，换一个摊位。'),
    wasteRate: pair('{n}% of prepared portions went unsold.','备好的原料中，有 {n}% 没有卖出。'),
    startAgain: pair('A new month is ready to plan.','新的一月开始了，可以重新安排。'),
    runningHint: pair('Watch who stops at the window. The labels count the whole day’s traffic and interest.','留意谁在窗口停下。标签显示全天经过和想买的人数。'),
    afterHint: pair('The walkers show the next day’s plan. Browse the receipt to see what already happened.','行人演示的是下一天的方案。已完成的营业记录可以在小票里查看。'),
    finalHint: pair('Free play uses the final day’s conditions. The ledger keeps its original receipts.','自由试营业沿用最后一天的街况。账本保留原来的小票。'),
    lateResult: pair('Afternoon · {sold} sold · {left} left · {missed} unfilled','下午 · 售出 {sold} 杯 · 剩下 {left} 份 · {missed} 份订单未完成')
  };

  Lab.ready(() => {
    const el = id => document.getElementById(id);
    const translated = new Map();
    const local = Lab.L;
    const value = (template, vars) => Object.fromEntries(['en','zh'].map(lang => [lang,
      template[lang].replace(/\{(\w+)\}/g, (_, key) => typeof vars[key] === 'object' ? vars[key][lang] : vars[key])
    ]));
    const rendered = (id, phrase) => {
      const node = el(id);
      const next = phrase ? local(phrase) : '';
      if (node.dataset.rendered !== next) {
        node.textContent = next;
        node.dataset.rendered = next;
      }
      if (phrase && !node.closest('[data-read-live]')) translated.set(id, phrase);
      else translated.delete(id);
    };
    const cash = amount => `¥${Math.abs(amount).toLocaleString('en-US')}`;
    const cashWords = amount => value(copy.money,{ n: cash(amount).slice(1) });
    const statusKey = amount => amount > 0 ? 'profit' : amount < 0 ? 'loss' : 'even';
    const saleStatus = amount => ({ label: copy[statusKey(amount)], amount: cash(amount) });
    const sum = (rows, field) => rows.reduce((total, row) => total + row[field],0);
    const dark = matchMedia('(prefers-color-scheme: dark)');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const isDark = () => document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : dark.matches;
    const street = window.makeTeaStreet(el('street'),el('street-stage'));
    const plot = el('lines');
    const bars = Array.from({length},() => el('history-bars').appendChild(document.createElement('i')));
    const pins = Array.from(document.querySelectorAll('[data-site]'));
    const controls = ['menu','quality','price','counter-price','batch','staff','ads'].map(el);
    const log = [];
    let plan = { ...starter }, preview, selected = null, paused = false, announcement = null;
    const joined = (first, second) => pair(`${first.en} ${second.en}`, `${first.zh}${second.zh}`);
    const count = n => pair(String(n), String(n));
    const forecastTitle = () => log.length === length ? copy.practice : copy.forecast;
    const graphTicks = new Set();

    function drawCups(row, groups) {
      const key = Object.values(groups).join(',');
      if (row.dataset.count === key) return;
      row.dataset.count = key;
      row.replaceChildren(...Object.entries(groups).flatMap(([style,n]) =>
        Array.from({ length:n }, () => {
          const icon = document.createElement('i');
          icon.className = style;
          return icon;
        })
      ));
    }

    function renderCups() {
      for (const [name, number] of [['sold',preview.sold], ['left',preview.left], ['missed',preview.demand-preview.sold]]) {
        rendered(`batch-${name}`,count(number));
        drawCups(el(`${name}-icons`),{[name]:number});
      }
    }

    function afternoon(n) {
      return { sold: Math.min(n,8), left: Math.max(n-8,0), missed: Math.max(8-n,0) };
    }

    function renderAfternoon() {
      const slider = el('late-batch');
      const n = Number(slider.value);
      const portions = value(copy.portions,{n});
      const result = afternoon(n);
      rendered('late-out',portions);
      slider.setAttribute('aria-valuetext',local(portions));
      rendered('late-result',value(copy.lateResult,result));
      drawCups(el('late-icons'),result);
    }

    function renderStreet() {
      const dayWeather = weather[preview.period.weather];
      const site = sites[preview.plan.location];
      rendered('street-location',site.name);
      rendered('street-weather',dayWeather.name);
      rendered('street-buyers',value(copy.buyers,preview));
      rendered('street-caption',log.length === length ? copy.finalHint : log.length ? copy.afterHint : copy.runningHint);
      rendered('motion',reduced.matches ? copy.still : paused ? copy.resume : copy.pause);
      el('motion').disabled = reduced.matches;
      street.update({ ...preview, ...preview.plan, ads: preview.ad > 0, weather: preview.period.weather,
        rival: preview.period.rival, dark: isDark() });
    }

    function renderPlan() {
      const full = log.length === length;
      const period = preview.period;
      el('shop-day').toggleAttribute('data-read-live', !full);
      rendered('shop-day',full ? copy.complete : value(copy.nextDay,preview));
      const dayWeather = weather[period.weather];
      const bulletin = period.rival ? pair(`${dayWeather.news.en} ${copy.rival.en}`,`${dayWeather.news.zh}${copy.rival.zh}`) : dayWeather.news;
      rendered('bulletin',full ? copy.doneNews : bulletin);
      el('bulletin-icon').textContent = full ? '★' : dayWeather.icon;
      controls.forEach(input => {
        input.value = plan[input.id === 'counter-price' ? 'price' : input.id];
      });
      for (const id of ['price','counter-price']) {
        rendered(`${id}-out`,pair(cash(plan.price),cash(plan.price)));
        el(id).setAttribute('aria-valuetext',local(cashWords(plan.price)));
      }
      const batch = value(copy.portions,{ n: plan.batch });
      rendered('batch-out',batch);
      el('batch').setAttribute('aria-valuetext',local(batch));
      rendered('shift-note',value(copy.shift,{ cap: preview.capacity, unit: cashWords(preview.unit) }));
      rendered('plan-result',value(copy.planResult,{sold: preview.sold,...saleStatus(preview.profit)}));
      el('run').disabled = full;
      el('repeat').hidden = full || period.to <= preview.day;
      rendered('repeat',value(copy.repeat,{ day: period.to }));
      el('show-month').hidden = !full;
      rendered('run-status',announcement);
    }

    function renderReceipt() {
      const actual = selected !== null;
      const data = actual ? log[selected] : preview;
      el('till-title').toggleAttribute('data-read-live', actual);
      rendered('till-title',actual ? value(copy.receipt,data) : forecastTitle());
      const context = value(copy.receiptContext,{ site: sites[data.plan.location].name, weather: weather[data.period.weather].name,
        price: cash(data.plan.price), batch: data.plan.batch });
      rendered('receipt-context',data.period.rival ? pair(`${context.en} · ${copy.rivalHere.en}`,`${context.zh} · ${copy.rivalHere.zh}`) : context);
      const switcher = el('receipt-switch');
      switcher.hidden = !log.length;
      rendered('receipt-switch',actual ? copy.showForecast : copy.showReceipt);
      el('receipt-select').hidden = !actual || !log.length;
      if (actual) {
        const choices = log.map((row,i) => {
          const label = value(copy.entry,{day: row.day, ...saleStatus(row.profit)});
          return new Option(local(label),i,false,i === selected);
        });
        reportChoices(choices);
      }
      for (const [id, n] of [['demand',data.demand],['sold',data.sold],['missed',data.demand-data.sold],['left',data.left]]) rendered(id,pair(String(n),String(n)));
      for (const [id, n] of [['revenue',data.revenue],['ingredients',data.ingredients],['rent',data.rent],['wages',data.wages],['ad-cost',data.ad],['total-cost',data.fixed+data.ingredients],['profit',data.profit]]) rendered(id,pair(cash(n),cash(n)));
      const sign = statusKey(data.profit);
      rendered('profit-label',copy[sign]);
      el('profit').parentElement.dataset.sign = sign;
      let note = copy.served;
      if (!data.demand) note = copy.noOrders;
      else if (data.demand > data.sold) {
        note = data.plan.batch === data.capacity ? copy.bothLimits : data.plan.batch < data.capacity ? copy.stock : copy.crew;
      }
      const leftover = value(copy.paidFor,{ left: data.left, expense: cashWords(data.left*data.unit) });
      rendered('receipt-note', data.left ? joined(note,leftover) : note);
    }

    function reportChoices(choices) {
      const select = el('receipt-day');
      if (select.options.length !== choices.length || select.options[0]?.text !== choices[0]?.text) {
        select.replaceChildren(...choices);
      }
      select.value = String(selected);
    }

    function receiptUnits(row, title) {
      const vars = { title, sold: row.sold, revenue: cashWords(row.revenue),
        cost: cashWords(row.fixed+row.ingredients), label: copy[statusKey(row.profit)], amount: cashWords(row.profit) };
      return copy.receiptReading.map(part => value(part,vars));
    }

    function renderSurvey() {
      const site = sites[preview.plan.location];
      rendered('survey-location',site.name);
      rendered('survey-summary',value(copy.traffic,{ n: preview.traffic }));
      rendered('survey-orders',value(copy.surveyOrders,preview));
      for (const [i, key] of ['budget','milk','fruit'].entries()) {
        const count = preview.samples[i];
        el(`survey-${key}`).style.flexGrow = count;
        rendered(`${key}-count`,pair(String(count),String(count)));
      }
      pins.forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.site === plan.location));
      });
    }

    function drawGraph() {
      if (!preview) return;
      const bounds = plot.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const width = bounds.width, height = bounds.height;
      const ratio = Math.min(2,window.devicePixelRatio || 1);
      const pixelWidth = Math.round(width*ratio), pixelHeight = Math.round(height*ratio);
      if (plot.width !== pixelWidth || plot.height !== pixelHeight) {
        plot.width = pixelWidth;
        plot.height = pixelHeight;
      }
      const ctx = plot.getContext('2d');
      ctx.setTransform(ratio,0,0,ratio,0,0);
      ctx.clearRect(0,0,width,height);
      const max = Number(el('graph-cups').max);
      const n = Number(el('graph-cups').value);
      const { fixed, unit } = preview;
      const price = preview.plan.price;
      const maxCost = Math.ceil(Math.max(price*max, fixed + max*unit)/200)*200;
      const x = cups => 50 + cups/max*(width-66);
      const y = amount => height - 25 - amount/maxCost*(height-40);
      const night = isDark();
      const teal = night ? '#9be1bd' : '#1e695b';
      const rust = night ? '#ffb99c' : '#a84430';
      const ink = night ? '#ead8e4' : '#56465d';
      function line(x1,y1,x2,y2,color,weight,dashes = []) {
        ctx.setLineDash(dashes);
        ctx.strokeStyle = color;
        ctx.lineWidth = weight;
        ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
      }
      function dot(a,b,color,radius) {
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(x(a),y(b),radius,0,2*Math.PI); ctx.fill();
      }
      ctx.font = '14px system-ui, sans-serif';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'right';
      ctx.fillStyle = ink;
      for (let i = 0; i <= 4; i++) {
        const tick = maxCost/4*i;
        graphTicks.add(tick);
        line(x(0),y(tick),x(max),y(tick),night ? '#564f63' : '#e1d2bf',1);
        ctx.fillText(String(tick),x(0)-7,y(tick));
      }
      ctx.textAlign = 'center';
      for (let i = 0; i <= 4; i++) {
        const tick = max/4*i;
        graphTicks.add(tick);
        ctx.fillText(String(tick),x(tick),height-10);
      }
      line(x(n),y(0),x(n),y(maxCost),ink,1,[2,4]);
      line(x(0),y(0),x(max),y(price*max),teal,3);
      line(x(0),y(fixed),x(max),y(fixed+unit*max),rust,3,[8,5]);
      const crossing = fixed/(price-unit);
      if (price > unit && crossing <= max) {
        dot(crossing,price*crossing,ink,6);
        dot(crossing,price*crossing,night ? '#292c38' : '#fff7df',2.7);
      }
      dot(n,n*price,teal,4);
      dot(n,fixed+n*unit,rust,4);
    }

    function renderGraph() {
      const cups = Number(el('graph-cups').value);
      const { fixed, unit, plan: current } = preview;
      const revenue = current.price * cups;
      const cost = fixed + unit * cups;
      const profit = revenue - cost;
      const margin = current.price - unit;
      const threshold = margin > 0 ? Math.ceil(fixed/margin) : Infinity;
      const thresholdCopy = margin <= 0 ? copy.noCross : threshold > Number(el('graph-cups').max) ? copy.beyond : copy.graphHit;
      const intercept = value(thresholdCopy,{ n: threshold });
      const batchTarget = Math.ceil((fixed+preview.ingredients)/current.price);
      const actual = value(copy.actual,{ n: batchTarget });
      const batchOutcome = value(preview.sold < batchTarget ? copy.unreachable : copy.reaches,preview);
      rendered('graph-cups-out',value(copy.cups,{ n: cups }));
      el('graph-cups').setAttribute('aria-valuetext',el('graph-cups-out').textContent);
      rendered('plot-revenue',value(copy.revenue,{ n: cash(revenue) }));
      rendered('plot-cost',value(copy.costs,{ n: cash(cost) }));
      rendered('plot-profit',value(copy.signed,{ label: copy[statusKey(profit)], n: cash(profit) }));
      rendered('line-caption',intercept);
      rendered('batch-target',joined(actual,batchOutcome));
      drawGraph();
    }

    function renderHistory() {
      const total = sum(log,'profit');
      rendered('history-text',log.length ? value(copy.history,{ days: log.length, ...saleStatus(total) }) : copy.historyEmpty);
      const max = Math.max(1,...log.map(row => Math.abs(row.profit)));
      bars.forEach((bar,i) => {
        const entry = log[i];
        bar.dataset.sign = entry ? statusKey(entry.profit) : '';
        bar.style.setProperty('--magnitude',entry ? `${Math.abs(entry.profit)/max*48}%` : '0%');
      });
      el('month-report').hidden = log.length !== length;
      if (log.length !== length) return;
      const left = sum(log,'left');
      const sold = sum(log,'sold');
      const rate = sold + left ? Math.round(left/(sold+left)*100) : 0;
      const waste = value(copy.wasteRate,{ n: rate });
      const tip = rate >= 20 ? copy.tippedWaste : sum(log,'demand') > sold ? copy.tippedCapacity : copy.tippedLocation;
      rendered('month-cups',value(copy.cups,{ n: sold }));
      rendered('month-left',value(copy.portions,{ n: left }));
      rendered('month-wages',pair(cash(sum(log,'wages')),cash(sum(log,'wages'))));
      rendered('month-good',pair(String(log.filter(row => row.profit > 0).length),String(log.filter(row => row.profit > 0).length)));
      rendered('month-tip',sold + left ? pair(`${waste.en} ${tip.en}`,`${waste.zh}${tip.zh}`) : tip);
    }

    function update() {
      preview = estimate(Math.min(log.length+1,length),plan);
      renderStreet();
      renderPlan();
      renderCups();
      renderReceipt();
      renderSurvey();
      renderGraph();
      renderHistory();
    }

    function runThrough(last) {
      const first = log.length+1;
      if (first > length || last < first || last > length) return;
      for (let day = first; day <= last; day++) log.push(estimate(day,plan));
      selected = log.length-1;
      const row = log[selected];
      announcement = value(first === last ? copy.logged : copy.loggedMany,{ first, day: last, ...saleStatus(row.profit) });
      update();
      street.served();
      if (last === length) el('show-month').focus({ preventScroll: true });
      else if (document.activeElement === el('repeat') && el('repeat').hidden) el('run').focus({ preventScroll: true });
    }

    controls.forEach(input => input.addEventListener(input.type === 'range' ? 'input' : 'change',() => {
      const key = input.id === 'counter-price' ? 'price' : input.id;
      plan[key] = ['price','batch','staff'].includes(key) ? Number(input.value) : input.value;
      selected = null;
      update();
    }));
    pins.forEach(button => button.addEventListener('click',() => {
      plan.location = button.dataset.site;
      selected = null;
      update();
    }));
    el('run').addEventListener('click',() => runThrough(preview.day));
    el('repeat').addEventListener('click',() => runThrough(preview.period.to));
    el('receipt-day').addEventListener('change',event => {
      selected = Number(event.target.value);
      renderReceipt();
    });
    el('receipt-switch').addEventListener('click',() => {
      selected = selected === null ? log.length-1 : null;
      renderReceipt();
    });
    el('listen-receipt').addEventListener('click', event => {
      const row = selected === null ? preview : log[selected];
      const title = selected === null ? forecastTitle() : value(copy.receipt,row);
      const lang = Lab.lang;
      const parts = receiptUnits(row,title);
      const next = index => {
        if (parts[index]) speakLiveValue(parts[index][lang],{lang,inner:true,onend:ok => { if (ok) next(index+1); }});
      };
      next(0);
    });
    el('reset').addEventListener('click',() => {
      log.length = 0;
      plan = { ...starter };
      selected = null;
      el('graph-cups').value = 25;
      announcement = copy.startAgain;
      update();
      el('run').focus();
    });
    el('motion').addEventListener('click',() => {
      paused = !paused;
      street.pause(paused);
      renderStreet();
    });
    el('graph-cups').addEventListener('input',renderGraph);
    el('late-batch').addEventListener('input',renderAfternoon);
    reduced.addEventListener('change',renderStreet);
    function refreshTheme() { renderStreet(); drawGraph(); }
    dark.addEventListener('change',refreshTheme);
    window.addEventListener('labtheme',refreshTheme);
    new ResizeObserver(drawGraph).observe(plot);

    const photos = Array.from(document.querySelectorAll('[data-alt-zh]'), img => ({ img, en: img.alt }));
    const quizHost = el('quiz');
    Lab.quiz(quizHost,quiz,{ count: quiz.length });
    const feedback = quizHost.querySelector('.feedback');
    feedback.tabIndex = -1;
    quizHost.querySelector('.explain').id = 'shop-quiz-explanation';
    feedback.setAttribute('aria-describedby','shop-quiz-explanation');
    const question = quizHost.querySelector('.qtext');
    question.tabIndex = -1;
    quizHost.addEventListener('click',event => {
      if (event.target.closest('.opt')) {
        feedback.focus();
      } else if (event.target.closest('.qnext')) {
        question.focus();
      }
    });
    function bilingual(phrases) {
      const readings = new Map();
      for (const phrase of phrases) {
        for (const lang of ['en','zh']) {
          const text = phrase[lang].trim();
          if (text) readings.set(`${lang}|${text}`,[text,lang]);
        }
      }
      return [...readings.values()];
    }
    const template = document.createElement('template');
    const plain = html => {
      template.innerHTML = html;
      return template.content.textContent;
    };
    const staticCopy = Array.from(document.querySelectorAll(':is(main,.shop-hero) :is([data-zh],[data-zh-html])'), node =>
      node.dataset.zhHtml ? pair(plain(node.dataset.enHtml ?? node.innerHTML),plain(node.dataset.zhHtml)) : pair(node.dataset.en ?? node.textContent,node.dataset.zh));
    const finiteCopy = Object.values(copy).filter(phrase => phrase.en && !phrase.en.includes('{'));
    const bulletins = calendar.map(period => {
      const news = weather[period.weather].news;
      return period.rival ? pair(`${news.en} ${copy.rival.en}`,`${news.zh}${copy.rival.zh}`) : news;
    });
    const known = [...staticCopy,...finiteCopy,...bulletins,...photos.map(({img,en}) => pair(en,img.dataset.altZh)),
      ...Object.values(sites).map(site => site.name),...Object.values(weather).map(day => day.name),
      ...['1','2','3','¥264','¥240','¥24'].map(text => pair(text,text))];
    Lab.readAll(() => bilingual([...known, ...translated.values(), ...Array.from(graphTicks, count)]));
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      const quizCopy = quiz.flatMap(item => [item.q,...item.options,item.explain,
        pair(Lab.UI.wrong.en+item.options[item.answer].en,Lab.UI.wrong.zh+item.options[item.answer].zh)]);
      const t = quiz.length;
      Lab.registerPool(bilingual([...quizCopy,Lab.UI.right,Lab.UI.nextQ,Lab.UI.again,
        ...Array.from({length:t},(_,i) => value(Lab.UI.q,{ n:i+1,t })),
        ...Array.from({length:t+1},(_,s) => value(Lab.UI.done,{ s,t }))]));
    }
    Lab.onLang(() => {
      photos.forEach(({img,en}) => { img.alt = Lab.lang === 'zh' ? img.dataset.altZh : en; });
      update();
      renderAfternoon();
    });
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
