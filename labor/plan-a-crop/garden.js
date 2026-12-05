(() => {
  'use strict';

  const { $, $$, L, fmt } = Lab;
  const t = (en, zh) => ({ en, zh });
  const topic = {
    id: 'plan-a-crop',
    ...t('Plan a Garden Crop Through the Seasons', '农业生产劳动：从播种到收获'),
    std: '劳动第4学段 任务群4 农业生产劳动（生产劳动）'
  };
  const crumbTitle = t('From seed to harvest', '从播种到收获');
  const beds = [t('Bed A', 'A 畦'), t('Bed B', 'B 畦'), t('Bed C', 'C 畦')];
  const crops = {
    radish: {
      name: t('Small radishes', '小萝卜'), turns: 3, yield: 5,
      season: t('Cool season · January 15 to April 1', '喜凉 · 1 月 15 日至 4 月 1 日'),
      timing: t('About 25–30 days to maturity.', '约 25–30 天成熟。'),
      spacing: t('Space plants about 1 inch (2.5 cm) apart within a row.', '同一行内，株距约 2.5 厘米（1 英寸）。')
    },
    bean: {
      name: t('Bush beans', '矮生四季豆'), turns: 6, yield: 6,
      season: t('Warm season · April 1 to May 1', '喜温 · 4 月 1 日至 5 月 1 日'),
      timing: t('About 50–60 days to maturity.', '约 50–60 天成熟。'),
      spacing: t('Space plants about 2–4 inches (5–10 cm) apart within a row.', '同一行内，株距约 5–10 厘米（2–4 英寸）。')
    }
  };
  const weather = [
    { date: t('March 23', '3 月 23 日'), title: t('Cool start', '早春微凉'), icon: '🌤️', kind: 'cool', need: 0,
      note: t('The soil is still cool. Early spring suits radishes, while beans wait for warmer ground.', '土温还低。早春适合播小萝卜，四季豆要等土暖些再播。') },
    { date: t('April 1', '4 月 1 日'), title: t('Late frost', '春末霜冻'), icon: '❄️', kind: 'frost', need: 1,
      note: t('There was a frost overnight. The calendar’s bean window opens today. Radishes can handle a light frost, while beans need warmer soil.', '夜里结了薄霜。今天是日历上四季豆春播期的第一天。小萝卜能耐轻霜，四季豆要等土暖些再播。') },
    { date: t('April 10', '4 月 10 日'), title: t('Warmer after rain', '雨后回暖'), icon: '🌦️', kind: 'mild', need: 0,
      note: t('The ground has warmed, and there’s no frost in the forecast. Rain soaked into the beds.', '土温回升了，预报没有霜冻。雨水已经渗进菜畦。') },
    { date: t('April 19', '4 月 19 日'), title: t('Dry and breezy', '风吹土干'), icon: '☀️', kind: 'mild', need: 2,
      note: t('Several breezy days dried out the soil. Check how much watering time a growing bed needs.', '连吹了几天风，土变干了。看看每畦还在生长的菜需要浇多久。') },
    { date: t('April 28', '4 月 28 日'), title: t('Steady showers', '阵雨不断'), icon: '🌧️', kind: 'mild', need: 0,
      note: t('Showers kept the beds moist. This is a good time to log changes and check what’s ready to pick.', '阵雨让菜畦保持湿润。正好记录长势，看看哪些菜可以采了。') },
    { date: t('May 7', '5 月 7 日'), title: t('Another dry spell', '又逢少雨'), icon: '☀️', kind: 'mild', need: 2,
      note: t('Rain missed the garden. If time is tight, decide which crop can afford another delay.', '雨没下到菜园。时间紧的话，想想哪种菜还能再等一轮。') },
    { date: t('May 16', '5 月 16 日'), title: t('Brief rain', '短时阵雨'), icon: '🌦️', kind: 'mild', need: 1,
      note: t('A quick shower darkened the surface. The soil underneath still needs a little water.', '一阵雨把土表打湿了，下面的土还需要一点水。') },
    { date: t('May 25', '5 月 25 日'), title: t('Hot finish', '季末炎热'), icon: '☀️', kind: 'hot', need: 1,
      note: t('The hot afternoons are too much for growing radishes this turn. Check what can reach the kitchen before the season ends.', '午后太热，没成熟的小萝卜这轮会停止生长。看看本季结束前还能送哪些菜到厨房。') }
  ];
  const soil = [
    t('The root zone is moist. Growing beds need 0 minutes.', '根系周围的土是湿润的。还在生长的菜畦无需浇水。'),
    t('The root zone is a little dry. Allow 1 minute per growing bed.', '根系周围的土有点干。每畦需要浇 1 分钟。'),
    t('The root zone is dry and crumbly. Allow 2 minutes per growing bed.', '根系周围的土干得一捏就散。每畦需要浇 2 分钟。')
  ];
  const copy = {
    turn: t('Turn {n} of 8', '第 {n} 轮，共 8 轮'),
    closed: t('Season complete', '本季结束'),
    probe: t('Check the soil', '检查土壤'),
    waterTime: t('Watering time left', '剩余浇水时间'),
    packed: t('Portions delivered', '送达厨房（份）'),
    waste: t('Waste after picking', '采后浪费（份）'),
    empty: t('Empty', '空畦'),
    seed: t('Planned sowing', '准备播种'),
    ripe: t('Ready to pick', '可以采收'),
    progress: t('{n} of {total} growing turns', '生长 {n}/{total} 轮'),
    use: t('Choose a crop', '选种'),
    space: t('Plant spacing', '株距'),
    spaced: t('Recommended', '按推荐株距'),
    crowded: t('Crowd seedlings', '密播后不间苗'),
    water: t('Watering minutes', '浇水用时（分钟）'),
    allocation: t('{n} min planned', '浇水 {n} 分钟'),
    budget: t('To water this bed longer, free up time in another bed.', '想给这畦多浇一会儿，先减少另一畦的浇水时间。'),
    picking: t('Harvest plan', '采收安排'),
    pick: t('Pick when ripe', '成熟就采'),
    hold: t('Leave in the bed', '留在地里'),
    wait: t('A ripe bed needs no watering this turn.', '这畦已经成熟，本轮不用再浇水。'),
    seedbed: t('Choose a crop to sow this turn, or leave the bed for later.', '选一种菜在本轮播种，也可以暂时留空。'),
    run: t('Run this turn', '开始本轮'),
    finish: t('Run the final turn', '开始最后一轮'),
    replay: t('Replay the same weather', '在相同天气下再试一次'),
    undo: t('Redo the last turn', '重做上一轮'),
    idle: t('Left empty.', '留空。'),
    sowSpaced: t('Sowed at the recommended spacing.', '按推荐株距播种。'),
    sowCrowded: t('Sowed close together, with no thinning planned.', '播种较密，计划不间苗。'),
    watered: t('Watered for {n} min.', '浇水 {n} 分钟。'),
    tooMuch: t('The extra water used time without helping growth.', '多浇的水占用了时间，长势没有因此变好。'),
    tooDry: t('Dry soil stalled growth and cost one potential portion.', '土太干，本轮停长，潜在收成减少 1 份。'),
    tooCool: t('Cool ground stalled bean growth.', '土温偏低，四季豆停止生长。'),
    frost: t('Frost stalled the beans and cost two potential portions.', '霜冻让四季豆停长，潜在收成减少 2 份。'),
    hot: t('Heat stalled the radishes and cost one potential portion.', '高温让小萝卜停长，潜在收成减少 1 份。'),
    growth: t('The crop gained a growing turn.', '植株又长好了一轮。'),
    competition: t('Crowding reduced potential yield by three portions.', '植株太密，潜在收成减少 3 份。'),
    delay: t('Waiting too long cost up to two potential portions.', '留在地里太久，潜在收成最多减少 2 份。'),
    lost: t('The crop was lost. This bed is free next turn.', '这批菜绝收了，下一轮可以在这畦重新播种。'),
    held: t('Left the ripe crop in the bed.', '把成熟的菜留在了地里。'),
    harvested: t('Picked {n} portions.', '采了 {n} 份。'),
    last: t('Last turn', '上一轮'),
    final: t('Final turn', '最后一轮'),
    logLink: t('See the growing log', '查看种植日志'),
    delivered: t('Delivered {n} portions', '送达 {n} 份'),
    unused: t('Wasted {n} portions', '采后浪费 {n} 份'),
    totals: t('Harvest review', '本季收获盘点'),
    victory: t('Harvest goal met!', '达成本季收获目标！'),
    short: t('The kitchen needed more portions.', '送达厨房的蔬菜还不够。'),
    overflow: t('The harvest exceeded the waste limit.', '采后浪费超过了目标上限。'),
    unpicked: t('Ripe but unpicked portions', '已熟未采（份）'),
    immature: t('Beds still growing at closing', '季末还没成熟的菜畦'),
    spent: t('Total watering minutes used', '累计浇水时间（分钟）'),
    compare: t('Previous season, same weather', '上一季（天气相同）'),
    reflect: t('Find one turn in the log where your choice affected the harvest. Change that choice on the next run and compare portions delivered, waste and watering time.', '从日志里找出一次影响收成的决定。再试一季，改一改那次做法，然后比较送达量、浪费量和浇水用时。')
  };
  const WATER = 3;
  const CAPACITY = 7;
  const TARGET = 13;
  const WASTE_LIMIT = 2;
  const blankPlan = () => ({ crop: '', crowded: false, water: 0, pick: true });
  const newSeason = () => ({
    turn: 0, active: 0, checked: false, packed: 0, waste: 0, spent: 0,
    plants: beds.map(() => null), plan: beds.map(blankPlan), log: []
  });
  let season = newSeason();
  let undo = null;
  let previous = null;
  const finished = () => season.turn === weather.length;
  const minutes = () => season.plan.reduce((sum, plan) => sum + plan.water, 0);
  const ripe = plant => plant?.ready != null;

  function grow(plant, plan, report, record) {
    const dry = plan.water < report.need;
    const tooCool = plant.crop === 'bean' && (report.kind === 'frost' || report.kind === 'cool');
    const hot = plant.crop === 'radish' && report.kind === 'hot';
    if (dry) {
      plant.yield--;
      record.push({ text: copy.tooDry });
    }
    if (tooCool) {
      plant.yield -= report.kind === 'frost' ? 2 : 0;
      record.push({ text: report.kind === 'frost' ? copy.frost : copy.tooCool });
    }
    if (hot) {
      plant.yield--;
      record.push({ text: copy.hot });
    }
    if (dry || tooCool || hot) return;
    plant.growth++;
    record.push({ text: copy.growth });
    if (plant.crowded && plant.growth === 2) {
      plant.yield -= 3;
      record.push({ text: copy.competition });
    }
    if (plant.growth === crops[plant.crop].turns) plant.ready = season.turn;
  }

  function workBed(index, report) {
    const plan = season.plan[index];
    let plant = season.plants[index];
    if (!plant && !plan.crop) return { crop: '', picked: 0, notes: [{ text: copy.idle }] };
    const record = [];
    if (!plant) {
      plant = { crop: plan.crop, growth: 0, ready: null, crowded: plan.crowded,
        yield: crops[plan.crop].yield + (plan.crowded ? 2 : 0) };
      record.push({ text: plan.crowded ? copy.sowCrowded : copy.sowSpaced });
    }
    if (!ripe(plant)) {
      record.push({ text: copy.watered, args: { n: plan.water } });
      if (plan.water > report.need) record.push({ text: copy.tooMuch });
      grow(plant, plan, report, record);
    } else if (season.turn - plant.ready > 1) {
      plant.yield -= 2;
      record.push({ text: copy.delay });
    }
    let picked = 0;
    if (plant.yield <= 0) {
      season.plants[index] = null;
      record.push({ text: copy.lost });
    } else if (ripe(plant) && plan.pick) {
      picked = plant.yield;
      season.plants[index] = null;
      record.push({ text: copy.harvested, args: { n: picked } });
    } else {
      season.plants[index] = plant;
      if (ripe(plant)) record.push({ text: copy.held });
    }
    return { crop: plant.crop, picked, notes: record };
  }

  function runTurn() {
    undo = structuredClone(season);
    const report = weather[season.turn];
    const work = beds.map((_, index) => workBed(index, report));
    const picked = work.reduce((sum, bed) => sum + bed.picked, 0);
    const packed = Math.min(picked, CAPACITY);
    const waste = picked - packed;
    season.packed += packed;
    season.waste += waste;
    season.spent += minutes();
    season.log.push({ turn: season.turn, work, packed, waste, checked: season.checked });
    season.turn++;
    season.checked = false;
    season.plan = beds.map(blankPlan);
  }

  const reading = (text, cls = '') => `<p class="${cls}" data-crop-read>${L(text)}</p>`;
  const name = key => key ? crops[key].name : copy.empty;
  const localized = (pair, args) => ({ en: interpolate(pair.en, args), zh: interpolate(pair.zh, args) });
  function interpolate(text, args = {}) {
    return text.replace(/\{(\w+)\}/g, (_, key) => args[key]);
  }
  function say(nodes) {
    const strings = Array.from(nodes, node => {
      const plain = node.cloneNode(true);
      plain.querySelectorAll('rt, rp, .py, [aria-hidden="true"]').forEach(el => el.remove());
      if (node.matches('.qtext')) plain.querySelector('small')?.remove();
      return plain.textContent.trim();
    }).filter(Boolean);
    const lang = Lab.lang;
    const next = index => {
      if (index < strings.length) Lab.speak(strings[index], { lang, inner: true, onend: ok => { if (ok) next(index + 1); } });
    };
    next(0);
  }
  function metric(label, value, limit) {
    return `<div class="crop-metric${limit === WATER && !value ? ' is-used' : ''}">
      <strong data-crop-read>${value}${limit === undefined ? '' : `<span> / ${limit}</span>`}</strong>
      ${reading(label)}
    </div>`;
  }
  function renderCalendar() {
    $('#crop-calendar').innerHTML = Object.values(crops).map(crop => `<article class="card">
      <h3>${L(crop.name)}</h3>${reading(crop.season, 'crop-season')}${reading(crop.timing)}${reading(crop.spacing)}
    </article>`).join('');
  }
  function renderWeather() {
    const over = finished();
    $('#crop-progress').innerHTML = `<h3 id="crop-turn-label" tabindex="-1" data-crop-read>${over ? L(copy.closed) : fmt(copy.turn, { n: season.turn + 1 })}</h3>
      <ol aria-hidden="true">${weather.map((_, i) => `<li class="${i < season.turn ? 'is-done' : ''}" ${i === season.turn ? 'aria-current="step"' : ''}>${i + 1}</li>`).join('')}</ol>`;
    const host = $('#weather');
    host.hidden = over;
    if (over) return;
    const report = weather[season.turn];
    host.innerHTML = `<div class="crop-weather-heading"><span class="crop-weather-icon" aria-hidden="true">${report.icon}</span>
      <div>${reading(report.date, 'crop-date')}<h3 data-crop-read>${L(report.title)}</h3></div></div>
      ${reading(report.note, 'crop-weather-copy')}
      <button type="button" class="btn ghost" data-control="probe" aria-expanded="${season.checked}" aria-controls="soil-readout" data-crop-read>${L(copy.probe)}</button>
      <div id="soil-readout" ${season.checked ? '' : 'hidden'} aria-live="polite">${reading(soil[report.need], 'crop-soil-reading')}</div>`;
  }
  function bedTile(label, index) {
    const plant = season.plants[index];
    const plan = season.plan[index];
    const crop = plant?.crop || plan.crop;
    const ready = ripe(plant);
    const stage = ready ? copy.ripe : plant ? localized(copy.progress, { n: plant.growth, total: crops[crop].turns }) : copy.seed;
    const art = crop ? `<i class="crop-plant ${crop} ${plant?.growth ? 'has-leaf' : ''} ${ready ? 'is-ripe' : ''}"></i>` : '';
    return `<button type="button" class="crop-bed" data-control="bed" data-value="${index}" aria-pressed="${season.active === index}">
      <span class="crop-soil${season.checked && weather[season.turn].need === 0 ? ' is-wet' : ''}" aria-hidden="true">${art.repeat((plant?.crowded ?? plan.crowded) ? 5 : 3)}</span>
      <b data-crop-read>${L(label)}</b><span data-crop-read>${L(name(crop))}</span>
      ${crop ? `<span class="crop-stage${ready ? ' is-ripe' : ''}" data-crop-read>${L(stage)}</span>` : ''}
      ${crop && !ready ? `<span class="crop-allocation" data-crop-read>${fmt(copy.allocation, { n: plan.water })}</span>` : ''}
    </button>`;
  }
  function choices(label, control, options, selected, available = Infinity) {
    return `<fieldset><legend data-crop-read>${L(label)}</legend><div class="crop-options">${options.map(([value, text]) =>
      `<button type="button" data-control="${control}" data-value="${value}" aria-pressed="${selected === value}" ${control === 'water' && value > available ? 'disabled' : ''} data-crop-read>${L(text)}</button>`
    ).join('')}</div></fieldset>`;
  }
  function renderWork() {
    const host = $('#crop-work');
    host.hidden = finished();
    if (finished()) return;
    const plant = season.plants[season.active];
    const plan = season.plan[season.active];
    const crop = plant?.crop || plan.crop;
    const activeLabel = beds[season.active];
    const sow = !plant ? choices(copy.use, 'crop', [['', copy.empty], ['radish', crops.radish.name], ['bean', crops.bean.name]], plan.crop) : '';
    const spacing = !plant && crop ? choices(copy.space, 'crowded', [[false, copy.spaced], [true, copy.crowded]], plan.crowded) : '';
    const available = WATER - minutes() + plan.water;
    const water = crop && !ripe(plant) ? choices(copy.water, 'water', [0, 1, 2].map(n => [n, t(String(n), String(n))]), plan.water, available) : '';
    const pick = crop ? choices(copy.picking, 'pick', [[true, copy.pick], [false, copy.hold]], plan.pick) : '';
    host.innerHTML = `<div class="crop-beds">${beds.map(bedTile).join('')}</div>
      <div class="crop-panel" aria-labelledby="bed-control-title">
        <h3 data-crop-read id="bed-control-title">${L(activeLabel)}</h3>${sow}${spacing}${water}
        ${water && available < 2 ? reading(copy.budget, 'crop-budget') : ''}${pick}
        ${!crop ? reading(copy.seedbed) : ripe(plant) ? reading(copy.wait) : ''}
      </div>`;
  }
  function renderLog() {
    const latest = season.log.at(-1);
    $('#crop-log-panel').hidden = !latest;
    const transfers = ({ packed, waste }) => `<div class="crop-log-totals">
      ${reading(localized(copy.delivered, { n: packed }))}${reading(localized(copy.unused, { n: waste }))}
    </div>`;
    $('#crop-latest').innerHTML = latest ? `<b data-crop-read>${L(finished() ? copy.final : copy.last)}</b>
      ${transfers(latest)}<button type="button" class="crop-log-link" data-crop-read>${L(copy.logLink)}</button>` : '';
    $('#crop-log').innerHTML = season.log.slice().reverse().map(entry => {
      const report = weather[entry.turn];
      return `<article class="crop-log-entry">
        <div class="crop-log-header"><h4 data-crop-read>${L(report.date)}</h4>${reading(report.title)}${transfers(entry)}</div>
        ${entry.checked ? reading(soil[report.need], 'crop-log-line') : ''}
        <div class="crop-log-beds">${entry.work.map((bed, i) => `<div>
          <h5 data-crop-read>${L(beds[i])}</h5>${bed.crop ? reading(name(bed.crop), 'crop-log-crop') : ''}
          <div class="crop-log-notes">${bed.notes.map(({ text, args }) => reading(localized(text, args))).join(' ')}</div>
        </div>`).join('')}</div>
      </article>`;
    }).join('');
  }
  function renderSummary() {
    const host = $('#crop-summary');
    host.hidden = !finished();
    if (!finished()) return;
    const pass = season.packed >= TARGET && season.waste <= WASTE_LIMIT;
    const ready = season.plants.reduce((sum, plant) => sum + (ripe(plant) ? plant.yield : 0), 0);
    const immature = season.plants.filter(plant => plant && !ripe(plant)).length;
    host.innerHTML = `<div class="crop-result${pass ? ' is-success' : ''}">
      <h3 data-crop-read>${L(copy.totals)}</h3>
      ${pass ? reading(copy.victory) : `${season.packed < TARGET ? reading(copy.short) : ''}${season.waste > WASTE_LIMIT ? reading(copy.overflow) : ''}`}
      <div class="crop-score">${metric(copy.unpicked, ready)}${metric(copy.immature, immature)}${metric(copy.spent, season.spent)}</div>
      ${reading(copy.reflect)}
    </div>`;
  }
  function render(updateLog = true) {
    const button = document.activeElement?.closest('#crop-sim [data-control]');
    renderWeather();
    const score = $('#crop-score');
    score.classList.toggle('is-final', finished());
    score.innerHTML = metric(copy.packed, season.packed, TARGET) + metric(copy.waste, season.waste, WASTE_LIMIT) +
      (finished() ? '' : metric(copy.waterTime, WATER - minutes(), WATER));
    const comparison = $('#crop-comparison');
    comparison.hidden = !previous;
    if (previous) comparison.innerHTML = `<b data-crop-read>${L(copy.compare)}</b><div class="crop-score">
      ${metric(copy.packed, previous.packed)}${metric(copy.waste, previous.waste)}${metric(copy.spent, previous.spent)}
    </div>`;
    renderWork();
    renderSummary();
    if (updateLog) renderLog();
    $('#crop-run').textContent = L(finished() ? copy.replay : season.turn === weather.length - 1 ? copy.finish : copy.run);
    $('#crop-undo').textContent = L(copy.undo);
    $('#crop-undo').hidden = !undo;
    if (button) {
      const options = $$('[data-control]', $('#crop-sim')).filter(el => el.dataset.control === button.dataset.control);
      const replacement = options.find(el => el.dataset.value === button.dataset.value && !el.disabled);
      (replacement || options.find(el => !el.disabled))?.focus({ preventScroll: true });
    }
  }

  function handlePlan(event) {
    const button = event.target.closest('[data-control]');
    if (!button || button.disabled) return;
    const { control, value } = button.dataset;
    const plan = season.plan[season.active];
    if (control === 'probe') season.checked = !season.checked;
    if (control === 'bed') season.active = Number(value);
    if (control === 'crop') {
      if (!value) season.plan[season.active] = blankPlan();
      else plan.crop = value;
    }
    if (control === 'water') plan.water = Number(value);
    if (control === 'crowded' || control === 'pick') plan[control] = value === 'true';
    render(false);
  }

  function advanceGarden() {
    if (finished()) {
      previous = { packed: season.packed, waste: season.waste, spent: season.spent };
      season = newSeason();
      undo = null;
    } else runTurn();
    render();
    $('#crop-turn-label').focus();
  }

  const question = (q, options, explain) => ({ q, options, answer: 0, explain });
  const quiz = [
    question(t('The planting window for beans has opened, but a late frost is expected tonight. What should you do?',
      '四季豆的播种期到了，但预报今晚有霜冻。该怎么办？'),
      [t('Wait for the frost to pass and the soil to warm.', '等霜冻过去、土温回升。'), t('Plant the beans because the calendar date is right.', '按日历立刻播种四季豆。'), t('Sow extra beans close together to keep them warm.', '把豆种撒密一点，好让它们保暖。')],
      t('The calendar gives a typical window. The forecast and soil conditions tell you whether this is a good day to sow.', '日历给出的是通常适宜播种的时段。还要看当天的天气预报和土温。')),
    question(t('Why leave the recommended space between radish plants?', '为什么要给小萝卜留足推荐株距？'),
      [t('To give each plant access to light, water and room to grow.', '让每株都有足够的光照、水分和生长空间。'), t('To make the roots compete until they grow bigger.', '让萝卜根互相争抢，越长越大。'), t('To prevent rain from touching the leaves.', '防止雨水碰到叶子。')],
      t('More seedlings can look promising at first. Crowding makes it harder for each one to get the resources it needs.', '苗多，起初看起来长得旺。可植株太密，每一株就更难得到所需的资源。')),
    question(t('The kitchen can use seven portions at a time. How could succession planting help?', '厨房每次最多用 7 份蔬菜。分期播种有什么帮助？'),
      [t('Sow batches on different dates so they can ripen at different times.', '把同一种菜分在不同日期播，让它们错开成熟。'), t('Sow all the seeds on the first day to finish sooner.', '把种子第一天全播下去，好早点种完。'), t('Put more seeds in each row to double the harvest on picking day.', '每行多撒种子，让采收当天的产量翻倍。')],
      t('Staggering the sowing dates can spread out picking and reduce the amount that arrives at once.', '错开播种时间，就有机会错开采收，避免一次采得太多。')),
    question(t('A shower made the soil surface look dark. What should you check before watering?', '阵雨后，土表颜色变深了。浇水前应该检查什么？'),
      [t('Whether the soil near the roots is still dry.', '根系周围的土是否还干。'), t('Whether another town had more rain.', '另一个城镇下的雨是不是更多。'), t('Whether all the plants have the same number of leaves.', '所有植株的叶片数是否一样。')],
      t('The surface can look wet after a short shower even when the soil near the roots is still dry.', '短时阵雨可能只湿了表层，根系周围的土仍然偏干。')),
    question(t('Two beds each need two minutes of water, but you have three minutes. Which fact helps you decide where to water first?', '两畦菜各需要浇 2 分钟，可你只有 3 分钟。用哪条信息决定先浇哪畦？'),
      [t('One crop will miss the harvest deadline if growth stalls again.', '其中一批菜再停长一轮，就来不及成熟。'), t('One bed has a nicer name.', '其中一畦的名字更好听。'), t('One seed packet has a brighter picture.', '其中一种菜的种子包装更好看。')],
      t('The crops have the same water need today. Their remaining growing time helps you decide which delay would cost more.', '两畦今天需水相同。看看它们离成熟还有多久，就能判断哪一畦更耽误不起。')),
    question(t('Which growing-log entry will best help you plan next week’s work?', '哪条日志最能帮助你安排下周的工作？'),
      [t('April 20. Dry soil below the surface. Watered Bed B for two minutes. Two new leaves.', '4 月 20 日。表土下偏干。B 畦浇水 2 分钟。新长出两片叶。'), t('The garden looked nice.', '菜园看着挺漂亮。'), t('I’ll do something different eventually.', '以后我会换个做法。')],
      t('A date, observations and a specific action give you something to compare on the next visit.', '记清日期、观察结果和具体做法，下次来时才有依据进行比较。')),
    question(t('You picked ten portions. The kitchen took seven. How many portions count as waste after picking in this model?',
      '你采了 10 份菜，厨房收了 7 份。模拟中有多少份计入采后浪费？'),
      [t('Three.', '3 份。'), t('Seven.', '7 份。'), t('Ten.', '10 份。')],
      t('Ten picked minus seven delivered leaves three unused portions.', '采下的 10 份减去送达的 7 份，还剩 3 份没用上。')),
    question(t('What is a fair way to see whether changing the sowing dates helped?', '想判断改播种日期有没有用，怎样比较更公平？'),
      [t('Replay the same weather, change the dates, and compare deliveries and waste.', '用相同的天气重种，只改播期，再比较送达量和浪费量。'), t('Change the dates, weather and water limit together.', '同时改播期、天气和浇水时间上限。'), t('Compare the number of seedlings on the first day only.', '只比较第一天的苗数。')],
      t('Changing one part of the plan while keeping the weather and other choices steady helps you see what caused the difference.', '保持天气和其他做法一致，只改一项安排，更容易判断差异是怎么产生的。'))
  ];

  function readingPairs(items) {
    return items.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  }
  function registerReadAloud() {
    const statics = $$('[data-zh]').map(el => t(el.dataset.en ?? el.textContent, el.dataset.zh));
    const descriptions = $$('[data-alt-zh]').map(el => t(el.dataset.altEn, el.dataset.altZh));
    const reportText = weather.flatMap(({ date, title, note }, i) => [date, title, note, localized(copy.turn, { n: i + 1 })]);
    const progress = Object.values(crops).flatMap(({ turns }) =>
      Array.from({ length: turns }, (_, n) => localized(copy.progress, { n, total: turns })));
    const maxYield = Math.max(...Object.values(crops).map(crop => crop.yield));
    const maxSeasonYield = beds.length * Math.max(...Object.values(crops).map(crop => Math.floor(weather.length / crop.turns) * crop.yield));
    const transfers = [
      ...Array.from({ length: CAPACITY + 1 }, (_, n) => localized(copy.delivered, { n })),
      ...Array.from({ length: beds.length * maxYield - CAPACITY + 1 }, (_, n) => localized(copy.unused, { n }))
    ];
    const totals = [TARGET, WASTE_LIMIT, WATER].flatMap(limit =>
      Array.from({ length: (limit === WATER ? WATER : maxSeasonYield) + 1 }, (_, n) => t(`${n} / ${limit}`, `${n} / ${limit}`)));
    const quantities = Array.from({ length: Math.max(maxSeasonYield, WATER * weather.length) + 1 }, (_, n) => t(String(n), String(n)));
    const perBed = [
      ...[0, 1, 2].flatMap(n => [localized(copy.watered, { n }), localized(copy.allocation, { n })]),
      ...Array.from({ length: maxYield }, (_, i) => localized(copy.harvested, { n: i + 1 }))
    ];
    const quizText = quiz.flatMap(q => [q.q, ...q.options, q.explain]);
    const quizFeedback = [Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
      ...quiz.map(q => t(Lab.UI.wrong.en + q.options[q.answer].en, Lab.UI.wrong.zh + q.options[q.answer].zh)),
      ...quiz.map((_, i) => localized(Lab.UI.q, { n: i + 1, t: quiz.length })),
      ...Array.from({ length: quiz.length + 1 }, (_, s) => localized(Lab.UI.done, { s, t: quiz.length }))];
    Lab.readAll(() => [...readingPairs([
      topic, crumbTitle, ...statics, ...descriptions, ...beds, ...soil,
      ...Object.values(crops).flatMap(({ name, season, timing, spacing }) => [name, season, timing, spacing]),
      ...Object.values(copy).filter(pair => !pair.en.includes('{')),
      ...reportText, ...progress, ...transfers, ...totals, ...quantities, ...perBed, ...quizText, ...quizFeedback
    ]), ...(Lab.blockTexts?.() ?? [])]);
    if (window.Lab && Lab.collectAll && Lab.registerPool) Lab.registerPool(readingPairs([...quizText, ...quizFeedback]));
  }

  Lab.ready(() => {
    // The topic is still marked coming soon and can be filtered out of the shared catalog.
    const footer = $('.lab-footer');
    if (!Lab.topic) {
      Lab.topic = topic;
      $('.lab-nav .crumb')?.insertAdjacentHTML('beforeend', `<span class="t" aria-current="page">/ <span data-zh="${crumbTitle.zh}">${crumbTitle.en}</span></span>`);
      footer?.insertAdjacentHTML('afterbegin', `<div class="pn"><a class="card prev" href="../index.html#labor" data-lab-link><b data-zh="${Lab.UI.all.zh}">${Lab.UI.all.en}</b></a></div>`);
    }
    const standard = $(':scope > p', footer);
    if (standard) standard.innerHTML = '<span data-zh="义务教育劳动课程标准 · 第四学段 · 任务群 4 农业生产劳动">Compulsory Education Labor Curriculum · Stage 4 · Agricultural Production Labor (Task Group 4)</span>';
    $$('[data-alt-zh]').forEach(img => { img.dataset.altEn = img.alt; });
    const quizHost = $('#crop-quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const questionHeading = $('.qtext', quizHost);
    questionHeading.setAttribute('role', 'heading');
    questionHeading.setAttribute('aria-level', '3');
    questionHeading.tabIndex = -1;
    const feedback = $('.feedback', quizHost);
    feedback.id = 'crop-quiz-feedback';
    const explanation = $('.explain', quizHost);
    explanation.id = 'crop-quiz-explanation';
    const nextQuestion = $('.qnext', quizHost);
    nextQuestion.setAttribute('aria-describedby', `${feedback.id} ${explanation.id}`);
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) nextQuestion.focus();
      if (event.target.closest('.qnext')) questionHeading.focus();
    });
    $('#crop-sim').addEventListener('click', handlePlan);
    $('#crop-latest').addEventListener('click', event => {
      if (!event.target.closest('.crop-log-link')) return;
      const log = $('#crop-log-panel');
      log.open = true;
      $('summary', log).focus({ preventScroll: true });
      log.scrollIntoView({ block: 'start' });
    });
    $('#crop-run').addEventListener('click', advanceGarden);
    $('#crop-undo').addEventListener('click', () => {
      season = undo;
      undo = null;
      render();
      $('#crop-turn-label').focus();
    });
    $('#crop-speak').addEventListener('click', () => {
      say($$('[data-crop-read], .crop-details summary, #crop-rules li, #crop-run, #crop-undo', $('#crop-sim')).filter(el =>
        el.getClientRects().length && (!el.closest('details:not([open])') || el.matches('summary'))));
    });
    $('#crop-quiz-speak').addEventListener('click', () => {
      say([$('.qtext small', quizHost), ...$$('.qtext, .opt, .feedback, .explain', quizHost)].filter(Boolean));
    });
    Lab.applyLang();
    registerReadAloud();
    Lab.onLang(() => {
      $$('[data-alt-zh]').forEach(img => { img.alt = Lab.lang === 'zh' ? img.dataset.altZh : img.dataset.altEn; });
      $('.lab-nav .home')?.setAttribute('aria-label', L(Lab.UI.home));
      if (Lab.subject) $('.lab-nav .crumb a')?.setAttribute('aria-label', L(Lab.subject));
      const voice = $('.lab-nav .lab-voice');
      const theme = $('.lab-nav .lab-theme');
      const voiceLabel = L(t('Read-aloud voice', '朗读声音'));
      if (voice) { voice.title = voiceLabel; voice.setAttribute('aria-label', voiceLabel); }
      if (theme) { theme.title = L(Lab.UI.theme); theme.setAttribute('aria-label', theme.title); }
      renderCalendar();
      render();
    });
  });
})();
