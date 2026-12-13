(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const choiceButtons = id => [...$(id).querySelectorAll('button')];
  const translations = new Map();
  const pair = (en, zh) => {
    const text = {en, zh};
    if (Lab.collectAll) translations.set(en + '\n' + zh, text);
    return text;
  };
  const paint = (id, text) => {
    const node = $(id);
    const value = Lab.L(text);
    if (node.textContent !== value) node.textContent = value;
  };
  const show = (id, visible) => { $(id).hidden = !visible; };
  const renderPress = (id, value) => choiceButtons(id).forEach(button => {
    button.setAttribute('aria-pressed', String(button.value === value));
  });
  const on = (id, handler) => { $(id).addEventListener('click', handler); };
  const choose = (id, handler) => choiceButtons(id).forEach(button => {
    button.addEventListener('click', () => handler(button.value));
  });
  const readText = el => {
    const clone = el.cloneNode(true);
    clone.querySelectorAll('rt,rp,.py,[aria-hidden="true"],[data-noread]').forEach(item => item.remove());
    return clone.textContent.replace(/\s+/g, ' ').trim();
  };
  const sharedCopy = {
    footer: pair('Enrichment · Electricity, energy and chemical energy', '课外拓展 · 电能与能源、化学能与电能'),
    voice: pair('Read-aloud voice', '朗读声音'),
    theme: pair('Toggle dark mode', '切换深色模式'),
    home: pair('Genius Classroom home', '天才课堂首页'),
    subject: pair('Physics lessons', '物理课程')
  };
  function localizeSharedControls() {
    const footer = document.querySelector('.lab-footer > p');
    if (footer) footer.textContent = Lab.L(sharedCopy.footer);
    for (const [selector, label] of [
      ['.lab-voice', sharedCopy.voice], ['.lab-theme', sharedCopy.theme],
      ['.lab-nav .home', sharedCopy.home], ['.lab-nav .crumb a', sharedCopy.subject]
    ]) {
      const control = document.querySelector(selector);
      if (!control) continue;
      control.title = Lab.L(label);
      control.setAttribute('aria-label', Lab.L(label));
    }
    document.querySelectorAll('.lab-lang button').forEach(button => {
      button.lang = button.dataset.lang === 'zh' ? 'zh-CN' : 'en';
      button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang));
    });
    document.querySelector('.lab-vpanel')?.remove();
  }

  // The same two paths run in reverse when the charger takes over.
  const cellNotes = {
    discharge: pair('Ions head to the positive electrode. Electrons power the phone along the outer circuit.',
      '锂离子移向正极。电子沿外电路移动，给手机供电。'),
    charge: pair('Both streams reverse. The charger moves electrons back toward the negative electrode.',
      '两条路上的粒子都掉头了。充电器让电子移向负极。')
  };
  let flow = 'discharge';
  function renderCell() {
    $('cellVisual').dataset.flow = flow;
    renderPress('cellModes', flow);
    paint('cellFeedback', cellNotes[flow]);
  }
  choose('cellModes', value => { flow = value; renderCell(); });

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const motionCopy = {
    pause: pair('Pause motion', '暂停动画'),
    resume: pair('Resume motion', '继续动画'),
    off: pair('Motion is off', '动画已关闭')
  };
  function motionControl(buttonId, stageId) {
    const stage = $(stageId);
    let paused = false;
    const update = () => {
      stage.dataset.paused = String(paused || reducedMotion.matches);
      $(buttonId).disabled = reducedMotion.matches;
      paint(buttonId, motionCopy[reducedMotion.matches ? 'off' : paused ? 'resume' : 'pause']);
    };
    on(buttonId, () => { paused = !paused; update(); });
    reducedMotion.addEventListener('change', update);
    Lab.onLang(update);
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => stage.classList.toggle('offscreen', !entry.isIntersecting));
      observer.observe(stage);
    }
  }
  motionControl('cellMotion', 'cellVisual');
  motionControl('gridMotion', 'cityScene');

  const heatNote = {
    cold: pair('The battery manager slows charging in the cold. Charging too fast can damage a cold cell.',
      '电池管理系统在低温下会限速。电芯太冷时充得过快，可能受损。'),
    warm: pair('The battery manager reduces the charging current. The cell heats up less.',
      '电池管理系统减小充电电流，电芯就没那么热。'),
    normal: pair('The manager allows this charging speed. Raise the speed or warm the air to see it intervene.',
      '管理系统允许按这个速度充电。调快速度或升高气温，看看它什么时候限速。')
  };
  const airText = air => pair(`${air} °C`, `${air} °C`);
  const rateText = speed => pair(`${speed}×`, `${speed} 倍`);
  function thermalModel(air, requested) {
    // Simplified comparison at fixed resistance. Temperature rise scales with current squared.
    const allowed = air <= 5 ? 1 : Math.min(requested, Math.floor(Math.sqrt((44 - air) / 2)));
    const projected = air + 2 * requested ** 2;
    const actual = air + 2 * allowed ** 2;
    return {
      projected, actual,
      request: airText(projected),
      managed: pair(`${actual} °C at ${allowed}×`, `${actual} °C，速度 ${allowed} 倍`),
      reading: heatNote[allowed === requested ? 'normal' : air <= 5 ? 'cold' : 'warm']
    };
  }
  function renderThermal() {
    const air = Number($('ambient').value), rate = Number($('rate').value);
    const {actual, projected, request, managed, reading} = thermalModel(air, rate);
    paint('ambientValue', airText(air));
    paint('rateValue', rateText(rate));
    $('ambient').setAttribute('aria-valuetext', Lab.L(airText(air)));
    $('rate').setAttribute('aria-valuetext', Lab.L(rateText(rate)));
    paint('heatRequested', request);
    paint('heatManaged', managed);
    paint('thermalResult', reading);
    $('thermalRequestedFill').style.width = `${projected / 75 * 100}%`;
    $('thermalManagedFill').style.width = `${actual / 75 * 100}%`;
  }
  on('resetHeat', () => {
    for (const id of ['ambient', 'rate']) $(id).value = $(id).defaultValue;
    renderThermal();
  });
  ['ambient', 'rate'].forEach(id => $(id).addEventListener('input', renderThermal));

  // Representative devices and an ideal constant-power charge from empty.
  const devices = {
    phone: {
      name: pair('Google Pixel 9', '谷歌 Pixel 9'),
      size: pair('17.77 Wh (0.0178 kWh)', '17.77 瓦时（约 0.0178 千瓦时）'), wh:17.77,
      range: pair('24+ hours', '超过 24 小时'),
      charge: pair('Up to 55% in about 30 min', '约 30 分钟，最高充至 55%'),
      note: pair('Google used its 45 W charger in the test. The phone can draw less power.',
        '谷歌用自家的 45 瓦充电器测试。手机实际接收的功率可能更低。'),
      powers:{low:5, high:20}
    },
    bike: {
      name: pair('E-bike · Bosch PowerTube 500', '电动自行车 · 博世 PowerTube 500'),
      size: pair('0.50 kWh', '0.50 千瓦时'), wh:500,
      range: pair('Varies by route', '随路线而变'),
      charge: pair('~4.5 hours to full', '约 4.5 小时充满'),
      note: pair('Bosch lists 4.5 hours with its 4 A charger. Range depends on hills and motor assistance.',
        '博世的 4 安充电器约用 4.5 小时充满。续航会随坡度和助力大小变化。'),
      powers:{low:50, high:100}
    },
    car: {
      name: pair('2023 Hyundai IONIQ 5 · long-range RWD', '2023 款现代 IONIQ 5 · 长续航后驱版'),
      size: pair('77.4 kWh', '77.4 千瓦时'), wh:77400,
      range: pair('488 km (303 mi)', '488 千米（303 英里）'),
      charge: pair('~18 min, 10–80%', '约 18 分钟，10% 到 80%'),
      note: pair('The range comes from U.S. EPA testing. Hyundai used a compatible 350 kW charger.',
        '续航为美国环保署估算值。快充时间来自现代汽车，使用兼容的 350 千瓦充电桩。'),
      powers:{low:7000, high:50000}
    }
  };
  let device = 'phone';
  const garageComparisons = {
    phone: pair('A 10 W lamp uses about this much energy in two hours.', '10 瓦的小灯亮两小时，耗电量和它差不多。'),
    bike: pair('This bike battery stores about as much energy as 28 of those phone batteries.', '这块电动自行车电池约能存下 28 块这种手机电池的能量。'),
    car: pair('This car battery stores about as much energy as 155 of those bike batteries.', '这块汽车电池约能存下 155 块这种自行车电池的能量。')
  };
  function powerLabel(watts) {
    return watts >= 1000 ? pair(`${watts / 1000} kW`, `${watts / 1000} 千瓦`) : pair(`${watts} W`, `${watts} 瓦`);
  }
  function garageResult(model, setting, minutes) {
    const energy = Math.min(model.wh, model.powers[setting] * minutes / 60);
    const fraction = energy / model.wh;
    const percent = Math.round(100 * fraction);
    const isKWh = model.wh >= 1000;
    const amount = +(isKWh ? energy / 1000 : energy).toFixed(2);
    return {
      fraction,
      percent: pair(`${percent}%`, `${percent}%`),
      energy: isKWh ? pair(`${amount} kWh`, `${amount} 千瓦时`) : pair(`${amount} Wh`, `${amount} 瓦时`)
    };
  }
  const timeText = minutes => pair(`${minutes} min`, `${minutes} 分钟`);
  function renderGarage() {
    const model = devices[device];
    const minutes = Number($('garageTime').value);
    const stage = $('garageStage');
    stage.dataset.device = device;
    renderPress('deviceChoices', device);
    paint('garageTimeValue', timeText(minutes));
    $('garageTime').setAttribute('aria-valuetext', Lab.L(timeText(minutes)));
    paint('garageModel', model.name);
    paint('deviceEnergy', model.size);
    paint('deviceRange', model.range);
    paint('deviceCharge', model.charge);
    paint('deviceNote', model.note);
    paint('deviceComparison', garageComparisons[device]);
    const low = garageResult(model, 'low', minutes);
    const high = garageResult(model, 'high', minutes);
    for (const [setting, result] of [['low', low], ['high', high]]) {
      paint(`${setting}Label`, powerLabel(model.powers[setting]));
      paint(`${setting}Percent`, result.percent);
      paint(`${setting}Energy`, result.energy);
      $(`${setting}Fill`).style.width = `${result.fraction * 100}%`;
    }
    stage.style.setProperty('--phone-charge', high.fraction);
    stage.style.setProperty('--charge-percent', high.fraction * 100);
  }
  choose('deviceChoices', value => { device = value; renderGarage(); });
  $('garageTime').addEventListener('input', renderGarage);
  on('garageReset', () => {
    device = 'phone';
    $('garageTime').value = $('garageTime').defaultValue;
    renderGarage();
  });

  const materials = {
    lfp:{
      name:pair('Lithium iron phosphate (LFP)', '磷酸铁锂（LFP）'),
      status:pair('Common in electric cars and grid batteries. China leads LFP production.', '广泛用于电动汽车和电网储能。中国是磷酸铁锂电池的主要生产国。'),
      win:pair('The positive electrode uses lithium iron phosphate. That material needs no nickel or cobalt.', '正极材料是磷酸铁锂，不需要镍或钴。'),
      cost:pair('For the same weight, it typically stores less energy than NMC.', '重量相同时，磷酸铁锂电池通常比三元锂电池储能少。')
    },
    nmc:{
      name:pair('Lithium nickel manganese cobalt oxide (NMC)', '镍锰钴酸锂（NMC，三元锂的一种）'),
      status:pair('Established in electric vehicles.', '已广泛用于电动汽车。'),
      win:pair('It typically stores more energy than LFP at the same weight. That helps on longer trips.', '同样重的电芯通常比磷酸铁锂存得更多，有利于长途行驶。'),
      cost:pair('Its positive electrode uses nickel, manganese, and cobalt. NMC packs usually cost more than LFP.', '正极含镍、锰和钴。电池组通常比磷酸铁锂贵。')
    },
    na:{
      name:pair('Sodium-ion', '钠离子电池'),
      status:pair('Early electric cars in China have used sodium-ion cells.', '在中国，已有早期电动汽车采用钠离子电芯。'),
      win:pair('Uses sodium ions instead of lithium ions. Some designs work well in the cold.', '用钠离子搬运电荷。一些型号在低温下表现不错。'),
      cost:pair('Typically stores less energy per kilogram than LFP. Supply chains are still developing.', '每千克储能通常低于磷酸铁锂，供应链还在发展。')
    },
    solid:{
      name:pair('All-solid-state', '全固态电池'),
      status:pair('Carmakers have tested early versions. Mass production is still a challenge.', '已有车企测试早期样品。大规模生产仍有难度。'),
      win:pair('A solid material carries ions. Some designs could store more energy for their weight.', '用固态材料传导离子。一些方案有望在同样的重量下存下更多能量。'),
      cost:pair('Manufacturing at large scale is hard. The expected benefits still need real-world testing.', '大规模生产有难度，预期优势仍需实际验证。')
    }
  };
  let chemistry = 'lfp';
  function renderChem() {
    const card = materials[chemistry];
    $('chemVisual').dataset.chem = chemistry;
    renderPress('chemChoices', chemistry);
    paint('chemName', card.name);
    paint('chemStatus', card.status);
    paint('chemStrength', card.win);
    paint('chemTrade', card.cost);
  }
  choose('chemChoices', value => { chemistry = value; renderChem(); });

  // Four equal-duration shifts. Each result is an energy balance in MWh.
  const shifts = [
    {name:pair('Sunny morning', '晴朗的早晨'), orb:[0,0], base:[5,1,3], hard:[7,1,3]},
    {name:pair('Windy afternoon', '多风的下午'), orb:[270,-29], base:[1,5,3], hard:[1,7,3]},
    {name:pair('Breezy evening', '微风中的傍晚'), orb:[413,8], base:[0,1,4], hard:[0,1,5]},
    {name:pair('Still night', '无风的深夜'), orb:[294,-35], base:[0,0,3], hard:[0,0,4]}
  ];
  const gridText = {
    base:pair('Switch to the ideal day', '切换到无损耗模式'),
    hard:pair('Play a day with losses', '试试有损耗的一天'),
    final:pair('Day complete', '一天结束'),
    star:pair('The city stayed lit and used all its available energy.', '全城一直有电，可用电量也都用上了。'),
    missed:pair('Try storing daytime surplus, then releasing it in the dark.', '试试白天存下多余的电，天黑后再用。'),
    excess:pair('All shifts stayed lit. Try saving more of the spare generation.', '全城一直有电。下次试着多存一些余电。'),
    store:pair('Store spare energy for later. Tap or drag a battery action to try it.', '把余电留到晚上。点按电池操作，或拖到电池框里。'),
    even:pair('Generation meets the city’s needs. Leave the battery idle to save its energy.', '发电量刚好够用。让电池待机，可以把能量留到以后。'),
    use:pair('Try releasing stored energy to keep the lights on.', '试着给电池放电，让小城继续亮着。'),
    lit:pair('The city has enough energy for this shift.', '这个时段供电充足。'),
    dark:pair('Some lights will go out. Check your battery and sources.', '有些灯会熄灭。看看电池和发电来源。'),
    save:pair('Surplus energy is flowing into the battery.', '余电正在存入电池。'),
    release:pair('The battery is sending energy to the city.', '电池正在给小城供电。'),
    spill:pair('Some generation goes unused in this plan.', '按这个方案，有些发电量用不上。'),
    preview:pair('Shift preview', '时段预览'),
    finished:pair('Day total', '全天合计'),
    resetPreview:pair('Restart to try another plan for the city.', '从早晨重来，给小城试试另一套供电方案。'),
    on:pair('Connected', '已接入'),
    off:pair('Disconnected', '已断开')
  };
  let hardMode = false;
  let round = 0;
  let stored = 0;
  let gridAction = 'store';
  let sources = {solar:true, wind:true};
  let history = [];
  function project(sun, wind, demand, charge, capacity, efficiency, useSun, useWind, action) {
    const available = (useSun ? sun : 0) + (useWind ? wind : 0);
    const surplus = Math.max(0, available - demand);
    const deficit = Math.max(0, demand - available);
    const absorbed = action === 'store' ? Math.min(surplus, Math.max(0, capacity - charge) / efficiency) : 0;
    const supplied = action === 'use' ? Math.min(deficit, charge) : 0;
    return {
      charge:roundEnergy(charge + absorbed * efficiency - supplied),
      gap:roundEnergy(deficit - supplied),
      unused:roundEnergy(sun + wind - available + surplus - absorbed),
      heat:roundEnergy(absorbed * (1 - efficiency))
    };
  }
  const roundEnergy = value => Number(value.toFixed(2));
  const gridNumber = value => roundEnergy(value).toString();
  const amount = value => pair(`${gridNumber(value)} MWh`, `${gridNumber(value)} 兆瓦时`);
  const gridSupply = (available, demand) => pair(`Generation: ${available} MWh. City needs ${demand} MWh.`,
    `已接入的电源可供 ${available} 兆瓦时。小城需要 ${demand} 兆瓦时。`);
  function gridCharge(charge, capacity, preview = false) {
    return preview ?
      pair(`After this shift: ${gridNumber(charge)} of ${capacity} MWh.`, `时段结束时，电池存有 ${gridNumber(charge)} 兆瓦时，上限 ${capacity} 兆瓦时。`) :
      pair(`Battery: ${gridNumber(charge)} of ${capacity} MWh.`, `电池已存 ${gridNumber(charge)} 兆瓦时，上限 ${capacity} 兆瓦时。`);
  }
  function gridMetrics(result) {
    return [amount(result.gap), amount(result.unused), amount(result.heat)];
  }
  function gridTurn() {
    const shift = shifts[round];
    return shift[hardMode ? 'hard' : 'base'];
  }
  function setCityView(shownRound, demand, gap, solarOn, windOn, action) {
    const scene = $('cityScene');
    scene.dataset.sky = shownRound;
    const [x,y] = shifts[shownRound].orb;
    scene.style.setProperty('--orb-x', `${x}px`);
    scene.style.setProperty('--orb-y', `${y}px`);
    scene.dataset.solar = String(solarOn);
    scene.dataset.wind = String(windOn);
    scene.dataset.action = action;
    [...scene.querySelectorAll('.window')].forEach((window, index, list) => {
      window.classList.toggle('lit', index < Math.round(list.length * (1 - gap / demand)));
    });
    [...$('gridTour').children].forEach((box, index) => {
      if (index === shownRound) box.setAttribute('aria-current', 'step');
      else box.removeAttribute('aria-current');
    });
  }
  function renderGrid() {
    const done = round === shifts.length;
    const capacity = hardMode ? 8 : 6;
    const efficiency = hardMode ? .8 : 1;
    $('gridWork').disabled = done;
    $('gridSolar').disabled = done;
    $('gridWind').disabled = done;
    $('gridRun').disabled = done;
    paint('gridMode', hardMode ? gridText.base : gridText.hard);
    paint('gridFeedbackLabel', done ? gridText.finished : gridText.preview);

    const [sun, wind, demand] = done ? shifts.at(-1)[hardMode ? 'hard' : 'base'] : gridTurn();
    const available = (sources.solar ? sun : 0) + (sources.wind ? wind : 0);
    const canStore = available > demand;
    const result = done ? history.at(-1) :
      project(sun, wind, demand, stored, capacity, efficiency, sources.solar, sources.wind, gridAction);

    paint('gridTitle', done ? gridText.final : shifts[round].name);
    paint('gridPrompt', done ? gridText.resetPreview : available < demand ? gridText.use : canStore ? gridText.store : gridText.even);
    paint('gridSupply', gridSupply(available, demand));
    paint('gridSolarNumber', amount(sun));
    paint('gridWindNumber', amount(wind));
    $('gridSolar').setAttribute('aria-pressed', String(sources.solar));
    $('gridWind').setAttribute('aria-pressed', String(sources.wind));
    paint('solarStatus', sources.solar ? gridText.on : gridText.off);
    paint('windStatus', sources.wind ? gridText.on : gridText.off);
    paint('gridStorage', gridCharge(result.charge, capacity, !done));
    $('gridBattery').style.width = `${result.charge / capacity * 100}%`;
    renderPress('gridActions', gridAction);

    const total = done ? history.reduce((sum, turn) => ({
      gap:sum.gap + turn.gap, unused:sum.unused + turn.unused, heat:sum.heat + turn.heat
    }), {gap:0, unused:0, heat:0}) : result;
    const previousCharge = done ? history.at(-2).charge : stored;
    const action = result.charge > previousCharge ? 'store' : result.charge < previousCharge ? 'use' : 'idle';
    const outcome = done ? (total.gap ? gridText.missed : total.unused ? gridText.excess : gridText.star) :
      result.gap ? gridText.dark : action === 'store' ? gridText.save :
      action === 'use' ? gridText.release : result.unused ? gridText.spill : gridText.lit;
    show('gridBadge', done && !total.gap && !total.unused);
    paint('gridOutcome', outcome);
    gridMetrics(total).forEach((metric, index) => paint(['gridGap', 'gridUnused', 'gridHeat'][index], metric));
    setCityView(done ? shifts.length - 1 : round, demand, result.gap, sun > 0 && sources.solar, wind > 0 && sources.wind, action);
  }
  function resetGrid() {
    round = 0;
    stored = 0;
    gridAction = 'store';
    sources = {solar:true, wind:true};
    history = [];
    $('gridSources').open = false;
    renderGrid();
  }
  on('gridRun', () => {
    const [sun, wind, demand] = gridTurn();
    const result = project(sun, wind, demand, stored, hardMode ? 8 : 6, hardMode ? .8 : 1, sources.solar, sources.wind, gridAction);
    stored = result.charge;
    history.push(result);
    round += 1;
    if (round < shifts.length) {
      gridAction = 'idle';
      sources = {solar:true, wind:true};
    }
    renderGrid();
    (round === shifts.length ? $('gridReset') : $('gridActions').querySelector('[value="idle"]')).focus({preventScroll:true});
  });
  function selectGridBlock(block, fromDrop) {
    if ($('gridWork').disabled) return;
    if (Object.hasOwn(sources, block)) {
      sources[block] = fromDrop || !sources[block];
    }
    else gridAction = block;
    renderGrid();
  }
  on('gridSolar', () => selectGridBlock('solar', false));
  on('gridWind', () => selectGridBlock('wind', false));
  choose('gridActions', value => selectGridBlock(value, false));
  const dragBlocks = [
    [$('gridSolar'), 'solar'], [$('gridWind'), 'wind'],
    ...choiceButtons('gridActions').filter(button => button.draggable).map(button => [button, button.value])
  ];
  dragBlocks.forEach(([button, value]) => button.addEventListener('dragstart', event => {
    event.dataTransfer.effectAllowed = 'copy';
    event.dataTransfer.setData('application/x-lab-battery', value);
  }));
  $('gridDrop').addEventListener('dragover', event => {
    if (event.dataTransfer.types.includes('application/x-lab-battery')) event.preventDefault();
  });
  $('gridDrop').addEventListener('drop', event => {
    event.preventDefault();
    const value = event.dataTransfer.getData('application/x-lab-battery');
    if (dragBlocks.some(([button, block]) => block === value && button.getClientRects().length)) selectGridBlock(value, true);
  });
  on('gridReset', resetGrid);
  on('gridMode', () => {
    hardMode = !hardMode;
    resetGrid();
    choiceButtons('gridActions')[0].focus();
  });

  const loopStops = [
    {name:pair('Old phone', '旧手机'), note:pair('The phone is finished with its first job. Its battery still contains useful materials.',
      '旧手机完成了第一份工作。电池里还有可利用的材料。')},
    {name:pair('Drop-off', '专门回收点'), note:pair('Take the whole phone to a collection point that accepts electronics.',
      '把整部手机交给接收电子废物的回收点。')},
    {name:pair('Recover materials', '回收材料'), note:pair('A recycler separates valuable materials from the old battery.',
      '回收厂从废旧电池里分离出有用材料。')},
    {name:pair('New cell', '新电芯'), note:pair('Recovered materials can go into another cell. You’ve completed the loop!',
      '回收材料可以用来做新电芯。你已经走完一圈了！')}
  ];
  function renderLoop() {
    const slider = $('loopStep');
    const step = Number(slider.value);
    const stop = loopStops[step];
    paint('loopValue', stop.name);
    paint('loopFeedback', stop.note);
    slider.setAttribute('aria-valuetext', Lab.L(stop.name));
    $('loopNext').disabled = step === loopStops.length - 1;
    show('loopBadge', step === loopStops.length - 1);
    $('loopTrack').style.setProperty('--token-stop', `${12.5 + step * 25}%`);
    [...$('loopTrack').children].forEach((item, index) => {
      item.classList.toggle('arrived', index <= step);
      item.classList.toggle('current', index === step);
      if (index === step) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });
  }
  $('loopStep').addEventListener('input', renderLoop);
  on('loopNext', () => {
    $('loopStep').stepUp();
    renderLoop();
    if ($('loopNext').disabled) $('loopReset').focus({preventScroll:true});
  });
  on('loopReset', () => {
    $('loopStep').value = 0;
    renderLoop();
  });

  const photoNotes = {
    pack: pair('The orange case holds the battery pack under the floor.', '橙色外壳里是电池组，装在地板下方。'),
    seats: pair('The passenger seats sit above the pack.', '乘客座椅位于电池组上方。')
  };
  let photoSpot = 'pack';
  function renderPhoto() {
    $('leafPhoto').dataset.spot = photoSpot;
    renderPress('photoChoices', photoSpot);
    paint('photoNote', photoNotes[photoSpot]);
  }
  choose('photoChoices', value => { photoSpot = value; renderPhoto(); });

  const question = (q, options, explain) => ({q, options, answer:0, explain});
  const quiz = [
    question(pair('When the battery powers the phone, where do lithium ions go?', '手机靠电池供电时，锂离子移向哪里？'),
      [pair('Through the electrolyte toward the positive electrode', '穿过电解液，移向正极'),
       pair('Through the phone’s wire toward the positive electrode', '沿手机里的导线移向正极'),
       pair('Through the electrolyte toward the negative electrode', '穿过电解液，移向负极')],
      pair('Ions move inside the cell. Electrons move in the outside circuit and power the phone.',
        '锂离子在电芯内部移动。电子沿外电路移动，为手机供电。')),
    question(pair('What changes when you switch from using the phone to charging it?', '手机从电池供电切换到充电时，会发生什么变化？'),
      [pair('The directions of both flows reverse.', '锂离子和电子的移动方向都反过来。'),
       pair('Only the electron flow reverses.', '只有电子的移动方向反过来。'),
       pair('Electrons start crossing the separator.', '电子开始穿过隔膜。')],
      pair('The charger drives the reactions in reverse. Ions move back toward the negative electrode.',
        '充电器推动反应反向进行。锂离子移回负极。')),
    question(pair('Two chargers supply 5 W and 20 W. Both run for half an hour. Which transfers more energy?', '两个充电器的功率分别为 5 瓦和 20 瓦。都充半小时，哪个传递的能量更多？'),
      [pair('The 20 W charger', '20 瓦的充电器'), pair('The 5 W charger', '5 瓦的充电器'), pair('They transfer the same amount.', '两者传递的能量相同。')],
      pair('Watts measure power, the rate of energy transfer. The same time at higher power transfers more energy.',
        '瓦是功率单位，表示能量传递的快慢。时间相同，功率越大，传递的能量越多。')),
    question(pair('Why might a battery manager slow down fast charging?', '电池管理系统为什么可能会降低快充速度？'),
      [pair('To limit heating when the battery is already warm', '电池已经偏热，需要控制发热'),
       pair('To make the separator carry electrons', '让隔膜传导电子'),
       pair('To make the battery store extra energy beyond its capacity', '让电池存下超过容量的能量')],
      pair('More charging current can cause more heating. A device can cut current when its sensors detect heat.',
        '充电电流越大，可能发热越多。传感器发现温度高时，设备可以降低电流。')),
    question(pair('Why pick LFP for a short-route bus on a tight budget?', '预算有限的短途校车，为什么可以选磷酸铁锂？'),
      [pair('LFP is widely available and often costs less than NMC.', '磷酸铁锂已经普及，通常比三元锂便宜。'),
       pair('It delivers the most energy per kilogram of every cell type.', '它在所有电芯中每千克储能最高。'),
       pair('It is the only kind of battery that can be recharged.', '只有这种电池可以反复充电。')],
      pair('Short trips can suit LFP. For the same weight, NMC typically stores more energy.',
        '短途行驶适合用磷酸铁锂。同样重量下，三元锂通常能存下更多能量。')),
    question(pair('At noon, the grid makes 6 MWh. The city needs 3 MWh. How can the city prepare to supply electricity at night?', '中午发了 6 兆瓦时的电，小城需要 3 兆瓦时。怎样为夜间供电做准备？'),
      [pair('Supply the city and store the extra 3 MWh if there’s room.', '先给小城供电，电池有空间就存下多出的 3 兆瓦时。'),
       pair('Supply the city and drain its battery now.', '给小城供电，同时把电池里的能量放光。'),
       pair('Count on solar panels at midnight.', '等到午夜再靠太阳能板发电。')],
      pair('Storage moves energy to a later time. Charging in daylight can cover part of the night’s demand.',
        '储能可以把能量留到以后再用。白天给电池充电，能满足夜里的一部分用电需求。')),
    question(pair('In the challenge, 5 MWh goes in and 4 MWh is stored. Where did the rest go?', '在挑战里，充入 5 兆瓦时，只存下 4 兆瓦时。剩下的能量去了哪里？'),
      [pair('It left as heat.', '以热的形式散出去了。'), pair('It vanished.', '凭空消失了。'), pair('It stayed in the solar panel.', '留在太阳能板里了。')],
      pair('Energy changes form. This model counts 1 MWh as heat for each 5 MWh sent into storage.',
        '能量可以转化形式。在这个模型里，每送入 5 兆瓦时，就有 1 兆瓦时转化成热。')),
    question(pair('Where should an undamaged old phone with its battery go?', '带着电池、没有损坏的旧手机该送到哪里？'),
      [pair('A program that accepts old electronics', '接收废旧电子产品的正规回收点'),
       pair('A bin for paper and cans', '收废纸和易拉罐的普通回收桶'),
       pair('The regular trash', '普通垃圾桶')],
      pair('Specialist recycling keeps batteries out of ordinary bins and can recover materials for new products.',
        '交给专业机构，既能避免电池混进普通垃圾，也能把部分材料用到新产品上。'))
  ];

  const quizText = {
    right: pair('You got it!', '答对了！'),
    next: pair('Next question ▶', '下一题 ▶'),
    again: pair('Play again ↺', '再来一轮 ↺')
  };
  const quizHint = ({en, zh}) => pair(`Here’s the answer: ${en}`, `可以这样想：${zh}`);
  const quizHints = new Map(quiz.flatMap(item => {
    const option = item.options[item.answer];
    const hint = quizHint(option);
    return [[option.en, hint], [option.zh, hint]];
  }));
  function renderQuizA11y() {
    const host = $('quiz');
    const question = host.querySelector('.qtext');
    const feedback = host.querySelector('.feedback');
    const explanation = host.querySelector('.explain');
    const right = host.querySelector('.opt.right');
    question.tabIndex = -1;
    if (question.lastChild?.nodeType === Node.TEXT_NODE) {
      const text = question.lastChild;
      const wording = document.createElement('span');
      text.replaceWith(wording);
      wording.append(text);
    }
    feedback.setAttribute('role', 'status');
    explanation.id = 'quizWhy';
    const next = host.querySelector('.qnext');
    if (right) {
      const pickedCorrect = !host.querySelector('.opt.wrong');
      const answer = quizHints.get(readText(right));
      if (pickedCorrect || answer) feedback.textContent = Lab.L(pickedCorrect ? quizText.right : answer);
      feedback.style.color = '';
      next.setAttribute('aria-describedby', explanation.id);
    } else next.removeAttribute('aria-describedby');
  }

  // Panels read separate lines so their clips can be collected across every state.
  const lessonText = 'h2,h3,p,figcaption,summary,label,output,button:not(.speak),dt,dd,.science-notes a';
  const panels = {
    cell:[`#cell :is(${lessonText},.cell-labels span,.route-key span span)`],
    thermal:[`#thermal :is(${lessonText},.heat-readout span,.heat-readout strong)`],
    garage:[`#garage :is(${lessonText},.garage-bar strong,.garage-bar span,.garage-stats span,.garage-stats strong)`],
    chem:[`#chemistry :is(${lessonText},.energy-peek a)`],
    grid:[`#city :is(${lessonText},#gridFeedbackLabel,.grid-numbers span,.grid-numbers strong,.city-tour li,.diagram-key li,.grid-source small)`],
    loop:[`#recycle :is(${lessonText},#loopTrack li span:nth-child(2))`],
    media:[`#field-view :is(${lessonText},.media-copy > a,.media-copy > small)`],
    quiz:['#quiz :is(.qtext > *, .opt,.feedback,.explain,.qnext)']
  };
  const speechCopy = {
    stop:pair('🔇 Stop reading', '🔇 停止朗读'),
    unavailable:pair('Read-aloud is unavailable for this language on this device.', '此设备暂时无法用当前语言朗读。')
  };
  let readingButton = null;
  let speechRun = 0;
  function finishReading(unavailable = false) {
    if (readingButton) {
      readingButton.textContent = Lab.lang === 'zh' ? readingButton.dataset.zh : readingButton.dataset.en;
      readingButton = null;
    }
    paint('batterySpeechAlert', speechCopy.unavailable);
    show('batterySpeechAlert', unavailable);
  }
  document.querySelectorAll('[data-say-panel]').forEach(button => button.addEventListener('click', () => {
    const token = ++speechRun;
    const again = readingButton === button;
    Lab.stopSpeech();
    finishReading();
    if (again) return;
    readingButton = button;
    button.textContent = Lab.L(speechCopy.stop);
    const lines = [...document.querySelectorAll(panels[button.dataset.sayPanel].join(','))]
      .filter(el => el.getClientRects().length && !el.closest('[data-noread]'))
      .map(readText)
      .filter(Boolean);
    const lang = Lab.lang;
    let index = 0;
    const next = () => {
      if (token !== speechRun) return;
      if (index === lines.length) { finishReading(); return; }
      const started = Lab.speak(lines[index++], {lang, inner:true, onend:ok => {
        if (ok) next();
        else if (token === speechRun) finishReading();
      }});
      if (!started) finishReading(true);
    };
    next();
  }));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && readingButton) {
      speechRun += 1;
      finishReading();
    }
  });

  function collectVariants() {
    // Collect values from every position of each model’s controls.
    document.querySelectorAll('#gridTour li').forEach(item => pair(item.textContent, item.textContent));
    for (let air = 0; air <= 40; air += 5) {
      airText(air);
      for (let speed = 1; speed <= 4; speed += 1) {
        rateText(speed);
        thermalModel(air, speed);
      }
    }
    for (let minutes = 0; minutes <= 60; minutes += 5) {
      timeText(minutes);
      for (const model of Object.values(devices)) {
        for (const setting of ['low', 'high']) {
          powerLabel(model.powers[setting]);
          garageResult(model, setting, minutes);
        }
      }
    }
    // Enumerate the grid’s reachable states, including the totals after the last shift.
    for (const isHard of [false, true]) {
      const capacity = isHard ? 8 : 6;
      const efficiency = isHard ? .8 : 1;
      let previous = new Map([['0,0,0,0', {charge:0, gap:0, unused:0, heat:0}]]);
      for (const shift of shifts) {
        const [sun, wind, demand] = shift[isHard ? 'hard' : 'base'];
        amount(sun);
        amount(wind);
        for (const solar of [0, sun]) for (const breeze of [0, wind]) gridSupply(solar + breeze, demand);
        const next = new Map();
        for (const state of previous.values()) {
          gridCharge(state.charge, capacity);
          for (const solar of [true, false]) for (const breeze of [true, false]) for (const action of ['idle', 'store', 'use']) {
            const result = project(sun, wind, demand, state.charge, capacity, efficiency, solar, breeze, action);
            gridCharge(result.charge, capacity, true);
            const total = {charge:result.charge, gap:state.gap + result.gap, unused:state.unused + result.unused, heat:state.heat + result.heat};
            gridMetrics(result);
            gridMetrics(total);
            next.set(Object.values(total).map(gridNumber).join(','), total);
          }
        }
        previous = next;
      }
    }
    for (let index = 1; index <= quiz.length; index += 1) {
      pair(`Question ${index} of ${quiz.length}`, `第 ${index} 题 / 共 ${quiz.length} 题`);
    }
    for (let score = 0; score <= quiz.length; score += 1) {
      pair(`🎉 Finished! You got ${score} of ${quiz.length} right.`, `🎉 完成！你答对了 ${score} / ${quiz.length} 题。`);
    }
  }

  function collectStatic() {
    document.querySelectorAll([
      '.energy-page [data-zh]', '.battery-hero [data-zh]', '.battery-hero [data-zh-html]',
      '.battery-skip', '.lab-nav [data-zh]', '.lab-footer [data-zh]'
    ].join(',')).forEach(el => {
      if (el.closest('[data-noread]')) return;
      const zh = el.dataset.zh ?? el.dataset.zhHtml.replace(/<[^>]+>/g, ' ');
      const en = el.dataset.en ?? el.dataset.enHtml?.replace(/<[^>]+>/g, ' ') ?? readText(el);
      pair(en.replace(/\s+/g, ' ').trim(), zh.replace(/\s+/g, ' ').trim());
    });
    const blocks = document.querySelectorAll('.media-shelf :is(figcaption,small,a:not(.media-frame)), .energy-source-list li');
    const holder = document.createElement('div');
    holder.hidden = true;
    document.body.append(holder);
    blocks.forEach(block => {
      if (block.closest('[data-noread]')) return;
      const copy = block.cloneNode(true);
      holder.append(copy);
      const localize = lang => {
        [copy, ...copy.querySelectorAll('[data-zh]')].forEach(el => {
          if (el.dataset.zh) el.textContent = lang === 'zh' ? el.dataset.zh : el.dataset.en;
        });
        return readText(copy);
      };
      pair(localize('en'), localize('zh'));
      copy.remove();
    });
    holder.remove();
  }

  Lab.ready(() => {
    Lab.quiz($('quiz'), quiz, {count:quiz.length, pool:quiz});
    $('quiz').addEventListener('click', event => {
      if (event.target.closest('.opt')) {
        renderQuizA11y();
        $('quiz').querySelector('.qnext').focus();
      }
      if (event.target.closest('.qnext')) {
        renderQuizA11y();
        $('quiz').querySelector('.qtext').focus();
      }
    });
    Lab.onLang(() => {
      speechRun += 1;
      finishReading();
      localizeSharedControls();
      document.querySelector('meta[name="description"]').content = Lab.L(pair(
        'Follow lithium ions in a phone battery and see how a city stores solar energy.',
        '观察手机电池里的锂离子怎样移动，以及小城怎样储存太阳能。'));
      document.querySelectorAll('[data-label-zh]').forEach(el => {
        el.dataset.labelEn ||= el.getAttribute('aria-label');
        el.setAttribute('aria-label', Lab.lang === 'zh' ? el.dataset.labelZh : el.dataset.labelEn);
      });
      renderCell();
      renderThermal();
      renderGarage();
      renderChem();
      renderGrid();
      renderLoop();
      renderPhoto();
      renderQuizA11y();
    });
    if (Lab.collectAll) {
      collectStatic();
      collectVariants();
      Lab.registerPool([...translations.values()].flatMap(({en, zh}) => [[en, 'en'], [zh, 'zh']]));
    }
  });
})();
