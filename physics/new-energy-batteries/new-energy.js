(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const choiceButtons = id => [...$(id).querySelectorAll('button')];
  const translations = new Map();
  const pair = (en, zh) => {
    const text = {en, zh};
    translations.set(en + '\n' + zh, text);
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
    clone.querySelectorAll('rt,rp,.py,[aria-hidden="true"]').forEach(item => item.remove());
    return clone.textContent.replace(/\s+/g, ' ').trim();
  };
  const current = (id, items) => {
    const host = $(id);
    const value = items.map(Lab.L).join(Lab.lang === 'zh' ? '' : ' ');
    if (host.textContent === value) return;
    host.textContent = '';
    items.forEach((item, index) => {
      if (index && Lab.lang !== 'zh') host.append(' ');
      const line = document.createElement('p');
      line.textContent = Lab.L(item);
      host.append(line);
    });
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

  // Circuit cutaway and thermal model.
  const cellLabels = {
    idle:[pair('Left side', '左边'), pair('Divider', '隔层'), pair('Right side', '右边'),
      pair('Look inside. The phone is dark and the dots are still.', '往里看。手机屏幕黑着，圆点也没有动。')],
    tested:[pair('Negative −', '负极 −'), pair('Separator', '隔膜'), pair('Positive +', '正极 +'),
      pair('Follow the circles and squares along their separate paths.', '看圆点和方块各走哪条路。')]
  };
  const cellNotes = {
    chosen: pair('Ready to test your guess?', '准备好验证你的猜想了吗？'),
    positive: pair('You called it! Ions head right. Electrons take the outside path through the phone.',
      '猜对了！锂离子移向正极，电子沿外电路经过手机。'),
    negative: pair('A surprise: the dots go right! The squares go through the phone and light it up.',
      '看圆点，它们移向正极。方块代表电子，它们经过手机，让屏幕亮起来。'),
    charge: pair('Both flows reverse. The charger sends electrons toward the negative side. The battery stores chemical energy.',
      '两条路上的移动方向都反过来了。充电器推动电子移向负极，电池以化学能的形式储存能量。'),
    again: pair('The phone lights up again. The ions switch back toward the positive side.',
      '手机又亮了。锂离子再次转向正极。'),
    run: pair('Power the phone', '点亮手机'),
    chargeButton: pair('Plug in and watch', '插上充电器看看'),
    pause: pair('Pause motion', '暂停动画'),
    resume: pair('Resume motion', '继续动画')
  };
  let guess = '';
  let flow = 'idle';
  let hasCharged = false;
  let motionPaused = false;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  function renderCell() {
    const tested = flow !== 'idle';
    $('cellVisual').dataset.flow = flow;
    $('cellVisual').dataset.guess = guess;
    $('cellVisual').dataset.paused = String(motionPaused);
    ['leftCellLabel', 'middleCellLabel', 'rightCellLabel', 'cellCaption'].forEach((id, i) => {
      paint(id, cellLabels[tested ? 'tested' : 'idle'][i]);
    });
    paint('cellMotion', motionPaused ? cellNotes.resume : cellNotes.pause);
    show('cellMotion', tested && !reducedMotion.matches);
    renderPress('cellGuesses', guess);
    show('cellGuesses', !tested);
    show('cellPrompt', !tested);
    show('cellKey', tested);
    show('cellActions', Boolean(guess));
    show('cellRun', Boolean(guess));
    paint('cellRun', flow === 'discharge' ? cellNotes.chargeButton : cellNotes.run);
    show('cellFeedback', Boolean(guess));
    show('cellDetail', tested);
    show('thermal', hasCharged);
    paint('cellFeedback', cellNotes[flow === 'idle' ? 'chosen' : flow === 'charge' ? 'charge' : hasCharged ? 'again' : guess]);
  }
  reducedMotion.addEventListener('change', renderCell);
  const heatNote = {
    hotter: pair('You called it! The unrestricted cell gets hotter.', '猜对了！没有限速的电池更热。'),
    same: pair('Check the two bars. The speed limit keeps one cell cooler.', '比较两条温度条。限速让其中一块电池更凉。'),
    cold: pair('The battery manager slows charging in the cold. Charging too fast can damage a cold cell.',
      '电池管理系统在低温下会限速。太冷时充得过快，可能损伤电芯。'),
    warm: pair('Faster charging makes more heat here. The battery manager cuts the flow of charge to limit heating.',
      '在这个模型里，充得越快，发热越多。电池管理系统限制电流，减轻发热。'),
    normal: pair('At this setting the model can use the requested speed. Turn it up to compare.',
      '这个设定下，模型允许按设定速度充电。调高速度比一比。')
  };
  let heatGuess = '';
  let heatTested = false;
  let heatChanged = false;
  function thermalModel(air, requested) {
    // A toy resistance model: temperature rise scales with the square of current.
    const allowed = air <= 5 ? 1 : Math.min(requested, Math.floor(Math.sqrt((44 - air) / 2)));
    const projected = air + 2 * requested ** 2;
    const actual = air + 2 * allowed ** 2;
    return {
      projected, actual,
      request: pair(`${projected} °C`, `${projected} °C`),
      managed: pair(`${actual} °C at ${allowed}×`, `${actual} °C，速度 ${allowed} 倍`),
      reading: heatNote[air <= 5 && allowed < requested ? 'cold' : allowed < requested ? 'warm' : 'normal']
    };
  }
  function renderThermal() {
    const air = Number($('ambient').value), rate = Number($('rate').value);
    const {actual, projected, request, managed, reading} = thermalModel(air, rate);
    renderPress('heatChoices', heatGuess);
    show('heatPrediction', !heatTested);
    show('heatRun', Boolean(heatGuess));
    show('heatExperiment', heatTested);
    show('heatGuessResult', heatTested && !heatChanged);
    if (heatGuess) paint('heatGuessResult', heatNote[heatGuess]);
    paint('ambientValue', pair(`${air} °C`, `${air} °C`));
    paint('rateValue', pair(`${rate}×`, `${rate} 倍`));
    $('ambient').setAttribute('aria-valuetext', readText($('ambientValue')));
    $('rate').setAttribute('aria-valuetext', readText($('rateValue')));
    paint('heatRequested', request);
    paint('heatManaged', managed);
    paint('thermalResult', reading);
    $('thermalRequestedFill').style.width = `${projected / 75 * 100}%`;
    $('thermalManagedFill').style.width = `${actual / 75 * 100}%`;
  }
  choose('cellGuesses', value => { guess = value; renderCell(); });
  on('cellRun', () => {
    flow = flow === 'discharge' ? 'charge' : 'discharge';
    hasCharged ||= flow === 'charge';
    renderCell();
  });
  on('cellMotion', () => { motionPaused = !motionPaused; renderCell(); });
  choose('heatChoices', value => { heatGuess = value; renderThermal(); });
  on('heatRun', () => {
    $('rate').value = 4;
    heatTested = true;
    renderThermal();
    $('rate').focus();
  });
  function resetHeat() {
    heatGuess = '';
    heatTested = false;
    heatChanged = false;
    $('airOptions').open = false;
    $('ambient').value = 20;
    $('rate').value = 1;
    renderThermal();
  }
  on('resetHeat', () => {
    resetHeat();
    choiceButtons('heatChoices')[0].focus();
  });
  on('resetCell', () => {
    guess = '';
    flow = 'idle';
    hasCharged = false;
    motionPaused = false;
    $('thermal').open = false;
    renderCell();
    resetHeat();
  });
  ['ambient', 'rate'].forEach(id => $(id).addEventListener('input', () => {
    heatChanged = true;
    renderThermal();
  }));

  // Representative devices and a constant-power, half-hour charging model.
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
      name: pair('Electra e-bike · Bosch PowerTube 500', 'Electra 电动自行车 · 博世 PowerTube 500'),
      size: pair('0.50 kWh', '0.50 千瓦时'), wh:500,
      range: pair('Up to 130 km (81 mi)', '最远约 130 千米'),
      charge: pair('~4.5 hours to full', '约 4.5 小时充满'),
      note: pair('Trek’s range estimate depends on riding conditions and the level of motor assistance.',
        '实际骑行距离会随路况和助力大小而变。这里用的是 Trek 的估算。'),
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
  let powerGuess = '';
  let garageRuns = 0;
  const garageText = {
    ready: pair('Ready to test your guess?', '准备好验证你的猜想了吗？'),
    run: pair('Charge for 30 minutes', '模拟充电 30 分钟'),
    compare: pair('Run the other charger', '试试另一种充电功率'),
    empty: pair('Ready', '待测试'),
    high: pair('You called it! Higher power moves more energy in the same time.', '猜对了！同样的时间里，功率越大，传递的能量越多。'),
    low: pair('Look at the longer bar. Higher power moves more energy in the same time.',
      '看看更长的进度条。同样的时间里，功率越大，传递的能量越多。'),
    again: pair('Run a new comparison', '再比一次'),
    phoneComparison: pair('A full phone battery stores about as much as a 10 W lamp uses in two hours.',
      '一块充满的手机电池，储能接近 10 瓦小灯亮两小时的用电量。'),
    bikeComparison: pair('This bike battery stores about as much energy as 28 of those phone batteries.',
      '这块电动自行车电池的储能，大约相当于 28 块这种手机电池。'),
    carComparison: pair('This car battery stores about as much energy as 155 of those bike batteries.',
      '这块汽车电池的储能，大约相当于 155 块这种电动自行车电池。')
  };
  function powerLabel(watts) {
    return watts >= 1000 ? pair(`${watts / 1000} kW`, `${watts / 1000} 千瓦`) : pair(`${watts} W`, `${watts} 瓦`);
  }
  function garageResult(model, setting) {
    const watts = model.powers[setting];
    const wh = watts * .5;
    const percent = Math.round(100 * wh / model.wh);
    const pretty = wh >= 1000 ? wh / 1000 : wh;
    const label = powerLabel(watts);
    return {
      percent,
      text: pair(`${label.en}: ${pretty} ${wh >= 1000 ? 'kWh' : 'Wh'} in 30 minutes.`,
        `${label.zh}：30 分钟充入 ${pretty} ${wh >= 1000 ? '千瓦时' : '瓦时'}。`)
    };
  }
  function renderGarage() {
    const model = devices[device];
    $('garageStage').dataset.device = device;
    $('garageStage').dataset.guess = powerGuess;
    renderPress('deviceChoices', device);
    renderPress('powerChoices', powerGuess);
    show('powerChoices', garageRuns === 0);
    show('garagePrompt', garageRuns === 0);
    show('garageWatts', garageRuns === 0);
    show('garageRun', Boolean(powerGuess));
    paint('garageRun', garageRuns === 0 ? garageText.run :
      garageRuns === 1 ? garageText.compare : garageText.again);
    paint('garageModel', model.name);
    paint('deviceEnergy', model.size);
    paint('deviceRange', model.range);
    paint('deviceCharge', model.charge);
    paint('deviceNote', model.note);
    paint('deviceComparison', garageText[`${device}Comparison`]);
    choiceButtons('powerChoices').forEach(button => { paintPower(button, model.powers[button.value]); });
    for (const setting of ['low', 'high']) {
      const result = garageResult(model, setting);
      const tested = garageRuns === 2 || (garageRuns === 1 && powerGuess === setting);
      paint(`${setting}Label`, powerLabel(model.powers[setting]));
      paint(`${setting}Percent`, tested ? percentLabel(result.percent) : garageText.empty);
      $(`${setting}Fill`).style.width = `${tested ? result.percent : 0}%`;
    }
    const lastCharger = garageRuns === 2 ? (powerGuess === 'high' ? 'low' : 'high') : powerGuess;
    const chargeShown = garageRuns ? garageResult(model, lastCharger).percent : 0;
    $('garageStage').style.setProperty('--phone-charge', chargeShown / 100);
    $('garageStage').style.setProperty('--charge-percent', chargeShown);
    show('garageFeedback', Boolean(powerGuess));
    if (garageRuns === 0) current('garageFeedback', [garageText.ready]);
    if (garageRuns === 1) current('garageFeedback', [garageResult(model, powerGuess).text]);
    if (garageRuns === 2) {
      const other = powerGuess === 'high' ? 'low' : 'high';
      current('garageFeedback', [garageResult(model, other).text, garageText[powerGuess]]);
    }
  }
  function percentLabel(percent) {
    return pair(`${percent}%`, `${percent}%`);
  }
  function paintPower(button, watts) {
    const value = Lab.L(powerLabel(watts));
    if (button.textContent !== value) button.textContent = value;
  }
  function resetGarage() {
    powerGuess = '';
    garageRuns = 0;
    renderGarage();
  }
  choose('deviceChoices', value => { device = value; resetGarage(); });
  choose('powerChoices', value => { powerGuess = value; renderGarage(); });
  on('garageRun', () => {
    if (garageRuns === 2) {
      resetGarage();
      choiceButtons('powerChoices')[0].focus();
      return;
    }
    garageRuns += 1;
    renderGarage();
  });
  on('garageReset', resetGarage);

  const materials = {
    lfp:{
      name:pair('Lithium iron phosphate (LFP)', '磷酸铁锂（LFP）'),
      status:pair('Common in electric cars and grid batteries. China leads LFP production.', '广泛用于电动汽车和电网储能。中国是磷酸铁锂电池的主要生产国。'),
      win:pair('The positive electrode uses lithium iron phosphate. That material needs no nickel or cobalt.', '正极材料是磷酸铁锂，不需要镍或钴。'),
      cost:pair('For the same weight, it typically stores less energy than NMC.', '重量相同时，磷酸铁锂电池通常比三元锂电池储能少。'),
      fit:pair('Good fit! LFP usually costs less than NMC and can cover the bus’s short route.', '这个选择很合适！磷酸铁锂通常比三元锂便宜，也能满足校车的短途需求。')
    },
    nmc:{
      name:pair('Lithium nickel manganese cobalt oxide (NMC)', '镍锰钴酸锂（NMC，三元锂的一种）'),
      status:pair('Established in electric vehicles.', '已广泛用于电动汽车。'),
      win:pair('It typically stores more energy than LFP at the same weight. That helps on longer trips.', '同样重的电芯通常比磷酸铁锂存得更多，有利于长途行驶。'),
      cost:pair('Its positive electrode uses nickel, manganese, and cobalt. NMC packs usually cost more than LFP.', '正极含镍、锰和钴。电池组通常比磷酸铁锂贵。'),
      fit:pair('Useful for long range. Try a lower-cost battery for this short bus route.', '长途行驶用得上这个优势。校车跑短途，可以再找一种成本更低的电池。')
    },
    na:{
      name:pair('Sodium-ion', '钠离子电池'),
      status:pair('China introduced a sodium-ion car in late 2023. Production was expanding in 2026.', '中国于 2023 年底推出了钠离子电动汽车。到 2026 年，生产规模正在扩大。'),
      win:pair('Uses sodium ions instead of lithium ions. Some designs work well in the cold.', '用钠离子搬运电荷。一些型号在低温下表现不错。'),
      cost:pair('Typically stores less energy per kilogram than LFP. Supply chains are still developing.', '每千克储能通常低于磷酸铁锂，供应链还在发展。'),
      fit:pair('Promising for short routes. For a widely available option, look for an established chemistry.', '有望用于短途车辆。要选供应充足的方案，可以看看已普及的电池。')
    },
    solid:{
      name:pair('All-solid-state', '全固态电池'),
      status:pair('Carmakers have tested prototypes. In 2026, large-scale production was still unproven.', '已有车企测试原型。截至 2026 年，大规模生产仍有待验证。'),
      win:pair('A solid material carries ions. Some designs could store more energy for their weight.', '用固态材料传导离子。一些方案有望在同样的重量下存下更多能量。'),
      cost:pair('Manufacturing at large scale is hard. The expected benefits still need real-world testing.', '大规模生产有难度，预期优势仍需实际验证。'),
      fit:pair('Worth testing for the future. The bus needs an option it can use today.', '值得继续研发。这辆校车现在就需要有成熟的电池可用。')
    }
  };
  const chemStart = pair('The battery fits under the bus floor.', '电池装在校车地板下方。');
  const chemArt = pair('The highlighted strip shows the chosen battery beneath the bus.', '校车下方亮起的长条代表选中的电池。');
  let chemistry = '';
  let extraChemistry = '';
  function renderChem() {
    const card = materials[chemistry];
    const extra = materials[extraChemistry];
    $('chemVisual').dataset.chem = chemistry;
    renderPress('chemChoices', chemistry);
    renderPress('chemExtras', extraChemistry);
    paint('chemLabel', card ? chemArt : chemStart);
    show('chemReveal', Boolean(card));
    show('chemMore', Boolean(card));
    show('extraReveal', Boolean(extra));
    if (card) {
      paint('chemName', card.name);
      paint('chemStatus', card.status);
      paint('chemStrength', card.win);
      paint('chemTrade', card.cost);
      paint('chemMatch', card.fit);
    }
    if (extra) {
      $('extraReveal').dataset.chem = extraChemistry;
      paint('extraName', extra.name);
      paint('extraMatch', extra.fit);
      paint('extraStatus', extra.status);
      paint('extraStrength', extra.win);
      paint('extraTrade', extra.cost);
    }
  }
  choose('chemChoices', value => { chemistry = value; renderChem(); });
  choose('chemExtras', value => { extraChemistry = value; renderChem(); });
  on('chemReset', () => {
    chemistry = '';
    extraChemistry = '';
    $('chemMore').open = false;
    $('chemFacts').open = false;
    renderChem();
  });


  // Four equal-duration shifts. Each result is an energy balance in MWh.
  const shifts = [
    {name:pair('Sunny morning', '晴朗的早晨'), time:'06–12', orb:[0,0], base:[5,1,3], hard:[7,1,3]},
    {name:pair('Windy afternoon', '多风的下午'), time:'12–18', orb:[270,-29], base:[1,5,3], hard:[1,7,3]},
    {name:pair('Breezy evening', '微风中的傍晚'), time:'18–24', orb:[413,8], base:[0,1,4], hard:[0,1,5]},
    {name:pair('Still night', '无风的深夜'), time:'00–06', orb:[294,-35], base:[0,0,3], hard:[0,0,4]}
  ];
  const gridText = {
    base:pair('Play the ideal day', '体验无损耗模式'),
    hard:pair('Play the day with losses', '体验有损耗模式'),
    final:pair('Sunrise again', '又见日出'),
    star:pair('You earned a star! No outages and no unused generation.', '获得一颗星！全天没有停电，也没有剩余电量被闲置。'),
    missed:pair('Try storing daytime surplus, then releasing it in the dark.', '试试白天存下多余的电，天黑后再用。'),
    excess:pair('All shifts stayed lit. Next, see if you can use the spare generation.', '全城一直有电。再试试用上所有富余的发电量。'),
    store:pair('There’s extra electricity. What will you do with it?', '发的电还有富余。你打算怎么用？'),
    even:pair('There’s just enough electricity for the city. Keep some battery energy for later?', '发的电刚好够用。要把电池里的电留到以后吗？'),
    use:pair('The city needs more energy. Can the battery help?', '小城需要更多电。电池能帮上忙吗？'),
    lit:pair('The city has enough energy for this shift.', '这个时段供电充足。'),
    dark:pair('Some lights will go out. Check your battery and sources.', '有些灯会熄灭。看看电池和发电来源。'),
    save:pair('The battery saves surplus for after dark.', '电池存下了余电，天黑后还能用。'),
    release:pair('Stored energy is keeping the lights on.', '之前存下的电让小城继续亮着。'),
    spill:pair('Some generation goes unused. Could you save it?', '还有电没用上。能把它存起来吗？'),
    preview:pair('Plan preview', '方案预览'),
    finished:pair('Day total', '全天合计'),
    resetPreview:pair('Restart the day to test a different plan.', '重来一天，试试另一套方案。'),
    on:pair('Connected', '已接入'),
    off:pair('Disconnected', '已断开')
  };
  let hardMode = false;
  let round = 0;
  let stored = 0;
  let gridAction = '';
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
  const gridSupply = (available, demand) => pair(`Supply: ${available} MWh. City needs ${demand} MWh.`,
    `已接入的电源可供 ${available} 兆瓦时。小城需要 ${demand} 兆瓦时。`);
  function gridCharge(charge, capacity, preview = false) {
    return preview ?
      pair(`After this shift: ${gridNumber(charge)} of ${capacity} MWh.`, `时段结束时，电池存有 ${gridNumber(charge)} 兆瓦时，上限 ${capacity} 兆瓦时。`) :
      pair(`Battery: ${gridNumber(charge)} of ${capacity} MWh.`, `电池已存 ${gridNumber(charge)} 兆瓦时，上限 ${capacity} 兆瓦时。`);
  }
  function gridMetrics(result, withHeat) {
    return [
      pair(`Shortfall: ${gridNumber(result.gap)} MWh.`, `缺电 ${gridNumber(result.gap)} 兆瓦时。`),
      pair(`Unused generation: ${gridNumber(result.unused)} MWh.`, `未利用的发电量：${gridNumber(result.unused)} 兆瓦时。`),
      ...(withHeat ? [pair(`Heat loss: ${gridNumber(result.heat)} MWh.`, `发热损耗 ${gridNumber(result.heat)} 兆瓦时。`)] : [])
    ];
  }
  function gridTurn() {
    const shift = shifts[round];
    return shift[hardMode ? 'hard' : 'base'];
  }
  function buildTour() {
    shifts.forEach(shift => {
      const box = document.createElement('li');
      box.textContent = Lab.L(pair(shift.time, shift.time));
      $('gridTour').append(box);
    });
  }
  function setCityView(shownRound, demand, gap, solarOn, windOn) {
    const scene = $('cityScene');
    scene.dataset.sky = shownRound;
    const [x,y] = shifts[shownRound].orb;
    scene.style.setProperty('--orb-x', `${x}px`);
    scene.style.setProperty('--orb-y', `${y}px`);
    scene.dataset.solar = String(solarOn);
    scene.dataset.wind = String(windOn);
    [...scene.querySelectorAll('.window')].forEach((window, index, list) => {
      window.classList.toggle('lit', index < Math.round(list.length * (1 - gap / demand)));
    });
    [...$('gridTour').children].forEach((box, index) => {
      if (index === round) box.setAttribute('aria-current', 'step');
      else box.removeAttribute('aria-current');
    });
  }
  function renderGrid() {
    const done = round === shifts.length;
    const capacity = hardMode ? 8 : 6;
    const efficiency = hardMode ? .8 : 1;
    show('gridWork', !done);
    show('gridRun', !done && Boolean(gridAction));
    show('gridReport', done || Boolean(gridAction));
    show('gridBadge', false);
    paint('gridMode', hardMode ? gridText.base : gridText.hard);
    if (done) {
      const total = history.reduce((sum, turn) => ({
        gap:sum.gap + turn.gap, unused:sum.unused + turn.unused, heat:sum.heat + turn.heat
      }), {gap:0, unused:0, heat:0});
      paint('gridTitle', gridText.final);
      paint('gridPrompt', gridText.resetPreview);
      paint('gridFeedbackLabel', gridText.finished);
      show('gridBadge', !total.gap && !total.unused);
      current('gridFeedback', [...gridMetrics(total, hardMode), total.gap ? gridText.missed : total.unused ? gridText.excess : gridText.star]);
      setCityView(0, 1, 0, true, true);
      return;
    }
    const [sun, wind, demand] = gridTurn();
    const result = project(sun, wind, demand, stored, capacity, efficiency, sources.solar, sources.wind, gridAction);
    const available = (sources.solar ? sun : 0) + (sources.wind ? wind : 0);
    const canStore = available > demand;
    paint('gridTitle', shifts[round].name);
    current('gridPrompt', [canStore ? gridText.store : available < demand ? gridText.use : gridText.even, gridSupply(available, demand)]);
    paint('gridSolarNumber', amount(sun));
    paint('gridWindNumber', amount(wind));
    $('gridSolar').setAttribute('aria-pressed', String(sources.solar));
    $('gridWind').setAttribute('aria-pressed', String(sources.wind));
    paint('solarStatus', sources.solar ? gridText.on : gridText.off);
    paint('windStatus', sources.wind ? gridText.on : gridText.off);
    paint('gridStorage', gridCharge(result.charge, capacity, Boolean(gridAction)));
    $('gridBattery').style.width = `${result.charge / capacity * 100}%`;
    const showBoth = $('gridSources').open;
    choiceButtons('gridActions').forEach(button => {
      button.hidden = !showBoth && button.value !== gridAction && button.value === (canStore ? 'use' : 'store');
    });
    renderPress('gridActions', gridAction);
    paint('gridFeedbackLabel', gridText.preview);
    const outcome = result.gap ? gridText.dark : result.charge > stored ? gridText.save :
      result.charge < stored ? gridText.release : result.unused ? gridText.spill : gridText.lit;
    current('gridFeedback', [outcome, ...gridMetrics(result, hardMode)]);
    setCityView(round, demand, result.gap, sun > 0 && sources.solar, wind > 0 && sources.wind);
  }
  function resetGrid() {
    round = 0;
    stored = 0;
    gridAction = '';
    sources = {solar:true, wind:true};
    history = [];
    $('gridSources').open = false;
    renderGrid();
  }
  on('gridRun', () => {
    const [sun, wind, demand] = gridTurn();
    const result = project(sun, wind, demand, stored, hardMode ? 8 : 6, hardMode ? .8 : 1, sources.solar, sources.wind, gridAction);
    stored = result.charge;
    history.push({...result, demand});
    round += 1;
    gridAction = '';
    sources = {solar:true, wind:true};
    renderGrid();
    if (round === shifts.length) $('gridReset').focus();
    else choiceButtons('gridActions').find(button => !button.hidden).focus();
  });
  function selectGridBlock(block, fromDrop) {
    if (Object.hasOwn(sources, block)) {
      sources[block] = fromDrop || !sources[block];
      gridAction ||= 'idle';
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
  $('gridSources').addEventListener('toggle', renderGrid);
  on('gridReset', resetGrid);
  on('gridMode', () => {
    hardMode = !hardMode;
    resetGrid();
    choiceButtons('gridActions')[0].focus();
  });
  buildTour();

  const loopNotes = [
    pair('That route stops here. Batteries can start fires in recycling trucks. Try the electronics drop-off.',
      '试试电子废物回收点。电池混进普通回收，可能在运输或分拣时引发火灾。'),
    pair('Good route! Take the whole phone to a drop-off that accepts it. A specialist handles the battery.',
      '这条路选对了！把旧手机整个交给接收它的正规回收点。由专业人员处理电池。'),
    pair('Recyclers can recover lithium and other materials. What they recover depends on the battery and process.',
      '回收厂可以提取锂等材料。能回收哪些材料，取决于电池种类和工艺。'),
    pair('You earned a star! Recovered materials can go into new cells and reduce the need for mining.',
      '获得一颗星！部分回收材料可以做成新电芯，减少对新开采原料的需求。')
  ];
  const loopNext = [
    pair('Recover materials', '回收材料'),
    pair('Build a new cell', '做成新电芯')
  ];
  let loopStep = 0;
  let route = '';
  function renderLoop() {
    renderPress('routeChoices', route);
    show('routeChoices', loopStep === 0);
    show('loopPrompt', loopStep === 0);
    show('loopReport', Boolean(route));
    show('loopBadge', loopStep === 3);
    show('safePhone', Boolean(route));
    show('loopNext', loopStep === 1 || loopStep === 2);
    if (route) paint('loopFeedback', loopNotes[loopStep]);
    if (loopStep === 1 || loopStep === 2) paint('loopNext', loopNext[loopStep - 1]);
    $('loopTrack').dataset.route = route;
    $('loopTrack').style.setProperty('--token-stop', `${12.5 + loopStep * 25}%`);
    [...$('loopTrack').children].forEach((stop, index) => {
      stop.classList.toggle('arrived', index <= loopStep);
      stop.classList.toggle('current', index === loopStep);
      if (index === loopStep) stop.setAttribute('aria-current', 'step');
      else stop.removeAttribute('aria-current');
    });
  }
  choose('routeChoices', value => {
    route = value;
    loopStep = value === 'point' ? 1 : 0;
    renderLoop();
    if (loopStep === 1) $('loopNext').focus();
  });
  on('loopNext', () => {
    loopStep += 1;
    renderLoop();
    if (loopStep === 3) $('loopReset').focus();
  });
  on('loopReset', () => {
    route = '';
    loopStep = 0;
    $('safePhone').open = false;
    renderLoop();
  });


  const question = (q, options, explain) => ({q, options, answer:0, explain});
  const quiz = [
    question(pair('When the phone lights up, where do lithium ions go?', '手机靠电池供电时，锂离子移向哪里？'),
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
    question(pair('At noon, the grid makes 6 MWh. The city needs 3 MWh. What helps tonight?', '中午发了 6 兆瓦时的电，小城需要 3 兆瓦时。怎样才能帮到夜里的小城？'),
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
  const panels = {
    cell:['#cell h2','#cellPrompt','#cellGuesses button','.cell-labels span','.route-key span span','#cell figcaption','#cellRun','#cellFeedback','#cellDetail p','#cellMotion','#resetCell','#thermal > summary'],
    thermal:['#thermal :is(summary,label,output,.heat-readout span,.heat-readout strong,p,button:not(.speak))'],
    garage:['#garage :is(h2,figcaption,p,summary,.garage-bar strong,.garage-bar span,.garage-stats span,.garage-stats strong)','#garagePlay :is(button:not(.speak))','#garageOptions :is(a,button)'],
    chem:['#chemistry :is(h2,h3,p,figcaption,summary,dt,dd,button:not(.speak))'],
    grid:['#city :is(h2,h3,p,figcaption,summary,#gridFeedbackLabel,.grid-numbers span,.grid-numbers strong,#gridTour li,button:not(.speak),.grid-source small)'],
    loop:['#recycle :is(h2,p,button:not(.speak),summary)','#loopTrack li span:nth-child(2)'],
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
      .filter(el => el.getClientRects().length)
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
    // Record the complete shuffled quiz bank and every fixed panel state.
    for (let air = 0; air <= 40; air += 5) {
      pair(`${air} °C`, `${air} °C`);
      for (let speed = 1; speed <= 4; speed += 1) {
        pair(`${speed}×`, `${speed} 倍`);
        thermalModel(air, speed);
      }
    }
    Object.values(devices).forEach(model => {
      Object.entries(model.powers).forEach(([setting, watts]) => {
        powerLabel(watts);
        const {percent} = garageResult(model, setting);
        percentLabel(percent);
      });
    });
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
            gridMetrics(result, isHard);
            gridMetrics(total, isHard);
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
      const zh = el.dataset.zh ?? el.dataset.zhHtml.replace(/<[^>]+>/g, ' ');
      const en = el.dataset.en ?? el.dataset.enHtml?.replace(/<[^>]+>/g, ' ') ?? readText(el);
      pair(en.replace(/\s+/g, ' ').trim(), zh.replace(/\s+/g, ' ').trim());
    });
    const blocks = document.querySelectorAll('.media-shelf :is(figcaption,small,a:not(.media-frame)), .energy-source-list li');
    const holder = document.createElement('div');
    holder.hidden = true;
    document.body.append(holder);
    blocks.forEach(block => {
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
        'Trace ions inside a phone battery and save sunshine to light a city.',
        '追踪手机电池里的锂离子，把白天的阳光留给夜里的小城。'));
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
      renderQuizA11y();
    });
    if (Lab.collectAll) {
      collectStatic();
      collectVariants();
      Lab.registerPool([...translations.values()].flatMap(({en, zh}) => [[en, 'en'], [zh, 'zh']]));
    }
  });
})();

