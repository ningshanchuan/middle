(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const C_WATER = 4.18;
  const openingMix = { warmMass: 100, warmTemp: 60, coolMass: 100, coolTemp: 20 };
  const calibrationWater = { warmMass: 100, warmTemp: 65, coolMass: 100, coolTemp: 20 };
  const secondMix = { warmMass: 50, warmTemp: 70, coolMass: 100, coolTemp: 20 };
  const measurements = { A: 40, B: 38 };
  const inputs = ['warmMass', 'warmTemp', 'coolMass', 'coolTemp'].map(id => $(`#${id}`));
  const lessMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const cupNames = { A: pair('Cup A · Thin wall', 'A 杯 · 薄壁'), B: pair('Cup B · Thick wall', 'B 杯 · 厚壁') };
  const copy = {
    pouring: pair('Pouring warm water', '正在倒入热水'),
    mixing: pair('Heat spreading through the mix', '热量正在传递'),
    steady: pair('Thermal equilibrium', '达到热平衡'),
    ready: pair('Ready to pour', '准备倒水'),
    ideal: pair('Ideal cup', '理想杯（不吸热）'),
    playCooling: pair('Watch cooling', '观看降温过程'),
    pauseCooling: pair('Pause cooling', '暂停降温动画'),
    replayCooling: pair('Replay cooling', '重播降温过程'),
    endCooling: pair('Jump to 60 minutes', '跳到第 60 分钟'),
    startCooling: pair('Back to zero minutes', '回到第 0 分钟'),
    curriculum: pair('Textbook connection · PEP Grade 9, Internal Energy and Specific Heat', '教材衔接 · 人教版九年级全一册《内能》与比热容'),
    language: pair('Lesson language', '课程语言'),
    voice: pair('Read-aloud voice', '朗读声音')
  };

  function mix({ warmMass, warmTemp, coolMass, coolTemp }, cupCapacity) {
    const warmCapacity = C_WATER * warmMass;
    const coolCapacity = C_WATER * coolMass;
    const ideal = (warmCapacity * warmTemp + coolCapacity * coolTemp) / (warmCapacity + coolCapacity);
    const final = (warmCapacity * warmTemp + (coolCapacity + cupCapacity) * coolTemp) /
      (warmCapacity + coolCapacity + cupCapacity);
    return {
      ideal,
      final,
      warm: warmCapacity * (warmTemp - final),
      cool: coolCapacity * (final - coolTemp),
      cup: cupCapacity * (final - coolTemp)
    };
  }

  function calibrate(final) {
    const { warmMass, warmTemp, coolMass, coolTemp } = calibrationWater;
    const warm = warmMass * C_WATER * (warmTemp - final);
    const cool = coolMass * C_WATER * (final - coolTemp);
    const cup = warm - cool;
    const rise = final - coolTemp;
    return { warm, cool, cup, rise, capacity: cup / rise };
  }

  const capacityFor = cup => calibrate(measurements[cup]).capacity;
  const readInputs = () => Object.fromEntries(inputs.map(input => [input.id, input.valueAsNumber]));
  const decimal = new Intl.NumberFormat('en', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const integer = new Intl.NumberFormat('en', { maximumFractionDigits: 0 });
  const degrees = n => `${decimal.format(n)} °C`;
  const joules = n => `${integer.format(n)} J`;
  const capacityUnit = n => `${decimal.format(n)} J/°C`;
  const setText = (node, value) => { if (node.textContent !== value) node.textContent = value; };
  const setRangeValue = (input, value, spoken) => {
    if (input.getAttribute('aria-valuetext') !== spoken) input.setAttribute('aria-valuetext', spoken);
    setText($(`#${input.id}Out`), value);
  };
  const clamp = x => Math.max(0, Math.min(1, x));
  const smooth = x => { const t = clamp(x); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const ramp = (t, from, to) => smooth((t - from) / (to - from));
  const byId = ids => Object.fromEntries(ids.split(' ').map(id => [id, document.getElementById(id)]));
  const art = byId('pitcher pitchLiquid pitchFill pitchSurface stream streamOuter streamInner streamShine coolFill mixedFill liquidSurface warmSurface liquidRipple wallLight wallAura flecks');
  const display = byId('stageStatus warmQ coolQ cupQ warmBar coolBar cupBar finalTemp correctedTemp idealTemp tempGap actualMark idealMark cupSpec benchCupLabel');
  const stage = $('.glass-stage');
  let benchCup = 'A';
  let model = 'cup';
  let settings = readInputs();
  let corrected = mix(settings, capacityFor(benchCup));
  let result = corrected;
  let stageMessage = copy.ready;
  let playback = 0;
  let latestHeat = { warm: 0, cool: 0, cup: 0 };

  function setStageMessage(message) {
    stageMessage = message;
    setText(display.stageStatus, L(message));
  }

  function drawConsole() {
    settings = readInputs();
    const cupCapacity = capacityFor(benchCup);
    corrected = mix(settings, cupCapacity);
    result = model === 'ideal' ? mix(settings, 0) : corrected;
    setText(display.finalTemp, degrees(result.final));
    setText(display.benchCupLabel, L(model === 'ideal' ? copy.ideal : cupNames[benchCup]));
    setText(display.correctedTemp, degrees(corrected.final));
    setText(display.idealTemp, degrees(corrected.ideal));
    setText(display.tempGap, degrees(corrected.ideal - corrected.final));
    setText(display.cupSpec, capacityUnit(model === 'ideal' ? 0 : cupCapacity));
    display.actualMark.style.left = `${(corrected.final - 10) / 70 * 100}%`;
    display.idealMark.style.left = `${(corrected.ideal - 10) / 70 * 100}%`;
    $$('[data-model]').forEach(button => button.setAttribute('aria-pressed', button.dataset.model === model));
    for (const input of inputs) {
      const isMass = input.id.endsWith('Mass');
      const unit = isMass ? 'g' : '°C';
      const spokenUnit = isMass ? L(pair('grams', '克')) : L(pair('degrees Celsius', '摄氏度'));
      setRangeValue(input, `${input.value} ${unit}`, `${input.value} ${spokenUnit}`);
    }
  }

  function drawEnergy(fraction) {
    const total = Math.max(result.warm, result.cool + result.cup);
    for (const name of ['warm', 'cool', 'cup']) {
      const value = result[name] * fraction;
      latestHeat[name] = value;
      setText(display[`${name}Q`], joules(value));
      display[`${name}Bar`].style.transform = `scaleX(${total ? value / total : 0})`;
    }
  }

  function drawPour(time) {
    const tipped = ramp(time, 0, .22) * (1 - ramp(time, .57, .79));
    const poured = ramp(time, .19, .56);
    const mixed = ramp(time, .23, 1);
    const x = lerp(142, 174, tipped);
    const y = lerp(138, 104, tipped);
    const tilt = lerp(-5, 66, tipped);
    art.pitcher.setAttribute('transform', `translate(${x} ${y}) rotate(${tilt})`);

    const pitchTop = lerp(54, -37, (1 - poured) * settings.warmMass / 200) + 18 * tipped;
    art.pitchLiquid.setAttribute('transform', `rotate(${-tilt})`);
    art.pitchFill.setAttribute('y', pitchTop);
    art.pitchSurface.setAttribute('cy', pitchTop);
    art.pitchLiquid.setAttribute('opacity', 1 - ramp(poured, .8, 1));

    const surface = lerp(298, 213, (settings.coolMass + settings.warmMass * poured) / 400);
    const radius = lerp(92, 108, (298 - surface) / 85);
    const fill = `M${366 - radius} ${surface}H${366 + radius}L456 307Q450 322 367 323Q283 322 276 307Z`;
    art.coolFill.setAttribute('d', fill);
    art.mixedFill.setAttribute('d', fill);
    for (const ellipse of [art.liquidSurface, art.warmSurface]) {
      ellipse.setAttribute('cy', surface);
      ellipse.setAttribute('rx', radius);
    }
    const blend = clamp((result.final - settings.coolTemp) / 30) * mixed;
    art.mixedFill.setAttribute('opacity', blend);
    art.warmSurface.setAttribute('opacity', blend);

    const radians = tilt * Math.PI / 180;
    const spoutX = x + 82 * Math.cos(radians) + 72 * Math.sin(radians);
    const spoutY = y + 82 * Math.sin(radians) - 72 * Math.cos(radians);
    const arrival = surface - 5;
    const streamPath = `M${spoutX} ${spoutY}Q${spoutX + 36} ${spoutY + 2} 323 ${arrival}`;
    for (const stream of [art.streamOuter, art.streamInner, art.streamShine]) stream.setAttribute('d', streamPath);
    art.streamShine.setAttribute('stroke-dashoffset', -time * 210);
    const flowing = ramp(time, .15, .24) * (1 - ramp(time, .52, .61));
    art.stream.setAttribute('opacity', flowing);
    const ripple = (time * 6) % 1;
    art.liquidRipple.setAttribute('cy', arrival);
    art.liquidRipple.setAttribute('rx', lerp(11, 48, ripple));
    art.liquidRipple.setAttribute('ry', lerp(2, 10, ripple));
    art.liquidRipple.setAttribute('opacity', flowing * (1 - ripple));

    const gain = result.cup > 0 ? clamp(result.cup / 1900) : 0;
    const glow = Math.sqrt(gain) * mixed;
    art.wallLight.setAttribute('opacity', glow);
    art.wallAura.setAttribute('opacity', glow);
    art.flecks.setAttribute('opacity', .5 * flowing);
    art.flecks.setAttribute('transform', `translate(0 ${surface - 266})`);
    drawEnergy(mixed);
  }

  function finishPour() {
    cancelAnimationFrame(playback);
    playback = 0;
    drawPour(1);
    setStageMessage(copy.steady);
  }

  function startPour() {
    cancelAnimationFrame(playback);
    if (lessMotion.matches) { finishPour(); return; }
    setStageMessage(copy.pouring);
    let start;
    const frame = now => {
      start ??= now;
      const t = clamp((now - start) / 3450);
      if (t === 1) { finishPour(); return; }
      if (t > .59 && stageMessage !== copy.mixing) setStageMessage(copy.mixing);
      drawPour(t);
      playback = requestAnimationFrame(frame);
    };
    playback = requestAnimationFrame(frame);
  }

  function updateBench() {
    drawConsole();
    finishPour();
  }

  let calibrationCup = 'A';
  const cal = byId('calCupLabel calWarm calWarmMath calCool calCoolMath calCupQ calCupMath calRise calCapacity transferCupLabel transferTemp loadMix');

  function showCalibration() {
    const final = measurements[calibrationCup];
    const { warm, cool, cup, rise, capacity } = calibrate(final);
    const { warmMass, warmTemp, coolMass, coolTemp } = calibrationWater;
    setText(cal.calCupLabel, L(cupNames[calibrationCup]));
    setText(cal.calWarm, joules(warm));
    setText(cal.calWarmMath, `${warmMass} × ${C_WATER} × (${warmTemp} − ${final})`);
    setText(cal.calCool, joules(cool));
    setText(cal.calCoolMath, `${coolMass} × ${C_WATER} × (${final} − ${coolTemp})`);
    setText(cal.calCupQ, joules(cup));
    setText(cal.calCupMath, `${integer.format(warm)} − ${integer.format(cool)}`);
    setText(cal.calRise, degrees(rise));
    setText(cal.calCapacity, capacityUnit(capacity));
    setText(cal.transferTemp, degrees(mix(secondMix, capacity).final));
    setText(cal.transferCupLabel, L(cupNames[calibrationCup]));
    $$('[data-cup]').forEach(button => button.setAttribute('aria-pressed', button.dataset.cup === calibrationCup));
  }

  const room = byId('roomTime roomTemp roomIdeal roomLocked roomCurve roomCursor roomDot roomPlay');
  const roomStart = mix(openingMix, capacityFor('A')).final;
  const roomTempAt = minutes => 20 + (roomStart - 20) * Math.exp(-minutes / 60);
  const chartY = temp => 132 - (temp - 20) * 6;
  const maxMinutes = Number(room.roomTime.max);
  let roomFrame = 0;
  room.roomLocked.setAttribute('d', `M0 ${chartY(roomStart)}H360`);
  room.roomCurve.setAttribute('d', Array.from({ length: 61 }, (_, index) =>
    `${index ? 'L' : 'M'}${index * 6} ${chartY(roomTempAt(index)).toFixed(2)}`).join(''));

  function showRoom(minutes = room.roomTime.valueAsNumber) {
    const temperature = roomTempAt(minutes);
    const x = minutes * 6;
    const y = chartY(temperature);
    room.roomCursor.setAttribute('d', `M${x} 12V132`);
    const chartStyle = room.roomDot.parentElement.style;
    chartStyle.setProperty('--dot-x', `${x / 360 * 100}%`);
    chartStyle.setProperty('--dot-y', `${y / 144 * 100}%`);
    setText(room.roomTemp, degrees(roomTempAt(room.roomTime.valueAsNumber)));
    setText(room.roomIdeal, degrees(roomStart));
    const time = integer.format(room.roomTime.valueAsNumber);
    setRangeValue(room.roomTime, `${time} ${L(pair('min', '分钟'))}`, `${time} ${L(pair('minutes', '分钟'))}`);
  }

  function showRoomControl() {
    const atEnd = room.roomTime.valueAsNumber === maxMinutes;
    const label = lessMotion.matches ? (atEnd ? copy.startCooling : copy.endCooling)
      : roomFrame ? copy.pauseCooling : atEnd ? copy.replayCooling : copy.playCooling;
    setText(room.roomPlay, L(label));
  }

  function stopCooling() {
    cancelAnimationFrame(roomFrame);
    roomFrame = 0;
    showRoom();
    showRoomControl();
  }

  function startCooling() {
    const from = room.roomTime.valueAsNumber === maxMinutes ? 0 : room.roomTime.valueAsNumber;
    if (lessMotion.matches) {
      room.roomTime.value = room.roomTime.valueAsNumber === maxMinutes ? 0 : maxMinutes;
      stopCooling();
      return;
    }
    let start;
    const frame = now => {
      start ??= now;
      const minutes = Math.min(maxMinutes, from + (now - start) / 85);
      room.roomTime.value = Math.floor(minutes);
      if (minutes === maxMinutes) { stopCooling(); return; }
      showRoom(minutes);
      roomFrame = requestAnimationFrame(frame);
    };
    roomFrame = requestAnimationFrame(frame);
    showRoomControl();
  }

  function sayBench() {
    const degreeUnit = L(pair('degrees Celsius', '摄氏度'));
    const energyUnit = L(pair('joules', '焦'));
    const line = (label, number, unit) => `${label} ${number} ${unit}`;
    speakLiveValue([
      line(L(pair('Predicted mixing temperature', '预测混合温度')), decimal.format(result.final), degreeUnit),
      line(L(pair('Difference from ignoring the cup', '忽略杯壁造成的温差')), decimal.format(corrected.ideal - corrected.final), degreeUnit),
      line(L(pair('Warm water loses', '热水放出')), integer.format(latestHeat.warm), energyUnit),
      line(L(pair('Cool water gains', '凉水吸收')), integer.format(latestHeat.cool), energyUnit),
      line(L(pair('Cup wall gains', '杯壁吸收')), integer.format(latestHeat.cup), energyUnit)
    ].join(L(pair('. ', '。'))));
  }

  function sayRoom() {
    const time = integer.format(room.roomTime.valueAsNumber);
    const cooling = decimal.format(roomTempAt(room.roomTime.valueAsNumber));
    const insulated = decimal.format(roomStart);
    speakLiveValue(L(pair(`After ${time} minutes. Heat escapes to the room, ${cooling} degrees Celsius. Perfect insulation, ${insulated} degrees Celsius.`,
      `混合后 ${time} 分钟。热量散到室内，${cooling} 摄氏度。完全隔热，${insulated} 摄氏度。`)));
  }

  function sayCalibration() {
    const { warm, cool, cup, rise, capacity } = calibrate(measurements[calibrationCup]);
    const spoken = L(pair(
      `Cup ${calibrationCup}. Warm water releases ${integer.format(warm)} joules. Cool water gains ${integer.format(cool)} joules. The wall gains ${integer.format(cup)} joules and warms by ${rise} degrees Celsius. Its heat capacity is ${decimal.format(capacity)} joules per degree Celsius.`,
      `${calibrationCup} 杯。热水放出 ${integer.format(warm)} 焦。凉水吸收 ${integer.format(cool)} 焦。杯壁吸收 ${integer.format(cup)} 焦，升温 ${rise} 摄氏度。杯壁热容为 ${decimal.format(capacity)} 焦每摄氏度。`));
    const prediction = decimal.format(mix(secondMix, capacity).final);
    speakLiveValue(spoken + L(pair(` The fresh mix reaches ${prediction} degrees Celsius.`, `下一次的预测混合温度为 ${prediction} 摄氏度。`)));
  }

  const quiz = [
    {
      q: pair('The cool water sat in the cup before the pour. Which starting temperature goes into the cup calculation?', '倒热水前，凉水已在杯中静置。计算杯壁吸热时，用哪个初温？'),
      options: [pair('The starting temperature of the cool water', '凉水的初温'), pair('The starting temperature of the warm water', '热水的初温'), pair('The final temperature after mixing', '混合后的末温')], answer: 0,
      explain: pair('Before the pour, the cool water and wall reached the same temperature.', '倒热水前，凉水和杯壁已经达到相同温度。')
    },
    {
      q: pair('The insulated cup starts cool. Where does the energy released by the warm water go?', '隔热杯的杯壁起初较凉。热水放出的热量去了哪里？'),
      options: [pair('All to the room', '全部传到室内'), pair('To the cool water and the cup wall', '传给凉水和杯壁'), pair('All to the cup wall', '全部传给杯壁')], answer: 1,
      explain: pair('Both the cool water and the wall warm up. Together they gain the energy the warm water releases.', '凉水和杯壁都升温。两者吸收的热量之和等于热水放出的热量。')
    },
    {
      q: pair('Which observation shows thermal equilibrium between the water and the wall?', '哪种现象说明水和杯壁达到了热平衡？'),
      options: [pair('The two have equal masses', '两者质量相等'), pair('The water is still warmer than the wall', '水仍比杯壁暖'), pair('The two have the same temperature', '两者温度相同')], answer: 2,
      explain: pair('At the same temperature, there is no net heat transfer between them.', '两者同温时，彼此之间不再有净热传递。')
    },
    {
      q: pair('What happens to the predicted final temperature if you ignore the cooler cup wall?', '如果忽略较冷的杯壁，预测的混合末温会怎样？'),
      options: [pair('It is too high', '偏高'), pair('It is too low', '偏低'), pair('It stays the same', '相同')], answer: 0,
      explain: pair('The water-only model gives the cool water energy that actually warms the wall.', '只考虑水时，会把杯壁实际吸收的热量也算给凉水。')
    },
    {
      q: pair('A cup wall absorbs 600 J and warms by 6 °C. What is its heat capacity?', '杯壁吸收 600 焦，升温 6 ℃。它的热容是多少？'),
      options: [pair('6 J/°C', '6 焦/℃'), pair('100 J/°C', '100 焦/℃'), pair('3,600 J/°C', '3,600 焦/℃')], answer: 1,
      explain: pair('Divide the wall’s heat gain by its temperature rise. Here, 600 divided by 6 gives 100 joules per degree Celsius.', '用杯壁吸收的热量除以温升。600 ÷ 6 = 100 焦/℃。')
    },
    {
      q: pair('Reuse the calibrated cup in a fresh mix. Its temperature now rises by half as much. How much heat does it take?', '同一个杯子换一组水，杯壁温升只有上次的一半。它吸收多少热量？'),
      options: [pair('The same amount', '与上次相同'), pair('Twice as much', '上次的两倍'), pair('Half as much', '上次的一半')], answer: 2,
      explain: pair('The wall has the same heat capacity. With half the temperature rise, it absorbs half the heat.', '杯壁热容不变，温升减半，吸收的热量也减半。')
    },
    {
      q: pair('The water and wall cool together after mixing. Where is energy going?', '混合后，水和杯壁一起降温。能量转移到了哪里？'),
      options: [pair('From the water and wall to the surroundings', '从水和杯壁传到周围环境'), pair('Only from water to the wall', '只从水传到杯壁'), pair('From the room into the water and wall', '从室内传到水和杯壁')], answer: 0,
      explain: pair('The system contains both the water and wall. Energy crosses its boundary into the cooler room.', '系统包含水和杯壁。能量越过系统边界，传到较冷的周围环境。')
    },
    {
      q: pair('Use final minus initial temperature. Which heat value is negative in the insulated mix?', '温度变化用末温减初温。在隔热混合实验中，哪一部分的 Q 为负？'),
      options: [pair('Heat gained by the cup wall', '杯壁吸收的热量'), pair('Heat change of the warm water', '热水的热量变化'), pair('Heat gained by the cool water', '凉水吸收的热量')], answer: 1,
      explain: pair('The warm water cools. Its final temperature is lower, giving a negative ΔT and a negative Q.', '热水降温，末温低于初温，因此 ΔT 为负，Q 也为负。')
    }
  ];

  function registerText(quizHost) {
    const selector = '[data-zh], [data-zh-html], [data-alt-zh], [data-label-zh], [data-nav-zh], .cal-cups b, .transfer-readings b, .ruler-scale span, .y-labels span, .x-labels span, .media-card small a';
    const markupText = [$('.cup-hero'), $('main')].flatMap(area => $$(selector, area))
      .filter(element => !quizHost.contains(element) && !element.closest('[data-noread]'))
      .flatMap(element => {
        const { en, zh, enHtml, zhHtml, altZh, labelZh, nav, navZh } = element.dataset;
        const texts = [];
        if (zh != null) texts.push(pair(en, zh));
        if (zhHtml != null) texts.push(pair(enHtml, zhHtml));
        if (altZh) texts.push(pair(element.getAttribute('alt'), altZh));
        if (labelZh) texts.push(pair(element.getAttribute('aria-label'), labelZh));
        if (navZh) texts.push(pair(nav, navZh));
        const same = element.textContent.trim();
        return texts.length ? texts : [pair(same, same)];
      });
    const rows = (items, langs) => items.flatMap(item => langs.map(lang => [Lab.speechNorm(item[lang]), lang]));
    const labels = [...markupText, ...Object.values(copy), ...Object.values(cupNames)];
    Lab.readAll(() => rows(labels, [Lab.lang]));

    if (!Lab.collectAll) return;
    const { q: counter, done, right, wrong, nextQ, again } = Lab.UI;
    const pool = quiz.flatMap(({ q, options, answer, explain }, index) => [
      q, ...options, explain,
      pair(wrong.en + options[answer].en, wrong.zh + options[answer].zh),
      pair(counter.en.replace('{n}', index + 1).replace('{t}', quiz.length),
        counter.zh.replace('{n}', index + 1).replace('{t}', quiz.length))
    ]);
    for (let score = 0; score <= quiz.length; score++) {
      pool.push(pair(done.en.replace('{s}', score).replace('{t}', quiz.length),
        done.zh.replace('{s}', score).replace('{t}', quiz.length)));
    }
    Lab.registerPool(rows([...labels, right, nextQ, again, ...pool], ['en', 'zh']));
  }

  function onceInView(element, action) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      action();
    }, { threshold: .2 });
    observer.observe(element);
    return () => observer.disconnect();
  }

  Lab.ready(() => {
    const quizHost = $('#cupQuiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const question = $('.qtext', quizHost);
    const next = $('.qnext', quizHost);
    const feedback = $('.feedback', quizHost);
    const explanation = $('.explain', quizHost);
    question.tabIndex = -1;
    explanation.id = 'cupExplanation';
    next.setAttribute('aria-describedby', explanation.id);
    const response = document.createElement('div');
    response.setAttribute('role', 'status');
    feedback.before(response);
    response.append(feedback, explanation);
    $('.opts', quizHost).addEventListener('click', event => {
      if (event.target.closest('.opt')) next.focus({ preventScroll: true });
    });
    next.addEventListener('click', () => question.focus());
    registerText(quizHost);
    const altLabels = $$('[data-alt-zh], [data-label-zh]').map(element => {
      const attribute = element.dataset.altZh ? 'alt' : 'aria-label';
      return { element, attribute, text: pair(element.getAttribute(attribute), element.dataset.altZh || element.dataset.labelZh) };
    });
    const voiceButton = $('.lab-voice');
    voiceButton.setAttribute('aria-expanded', 'false');
    voiceButton.addEventListener('click', () => {
      const panel = $('.lab-vpanel');
      if (!panel) return;
      panel.id = 'cupVoicePanel';
      panel.setAttribute('role', 'region');
      panel.setAttribute('aria-label', L(copy.voice));
      voiceButton.setAttribute('aria-expanded', 'true');
      voiceButton.setAttribute('aria-controls', panel.id);
      const select = $('select', panel);
      if (select) select.setAttribute('aria-label', L(copy.voice));
      $('select, input', panel)?.focus();
    });
    new MutationObserver(() => {
      if ($('.lab-vpanel')) return;
      voiceButton.setAttribute('aria-expanded', 'false');
      voiceButton.removeAttribute('aria-controls');
    }).observe(document.body, { childList: true });
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !$('#cupVoicePanel')) return;
      Lab.voicePanel();
      voiceButton.focus();
    });
    Lab.onLang(() => {
      if ($('.lab-vpanel')) Lab.voicePanel();
      for (const { element, attribute, text } of altLabels) element.setAttribute(attribute, L(text));
      $('.lab-nav .home').setAttribute('aria-label', L(Lab.UI.home));
      $('.lab-nav .crumb a').setAttribute('aria-label', L(Lab.subject));
      $('.lab-nav .lab-lang').setAttribute('role', 'group');
      $('.lab-nav .lab-lang').setAttribute('aria-label', L(copy.language));
      $$('.lab-nav .lab-lang button').forEach(button => {
        button.setAttribute('aria-pressed', button.dataset.lang === Lab.lang);
      });
      for (const [button, label] of [[voiceButton, copy.voice], [$('.lab-theme'), Lab.UI.theme]]) {
        button.title = L(label);
        button.setAttribute('aria-label', L(label));
      }
      setText($('.lab-footer > p'), L(copy.curriculum));
      drawConsole();
      setStageMessage(stageMessage);
      showCalibration();
      showRoom();
      showRoomControl();
    });

    const cancelAutoPour = onceInView(stage, () => { if (!lessMotion.matches) startPour(); });
    const changeBench = () => {
      cancelAutoPour();
      updateBench();
    };
    const replaceMix = (settings, cup) => {
      cancelAutoPour();
      benchCup = cup;
      model = 'cup';
      for (const input of inputs) input.value = settings[input.id];
      drawConsole();
    };
    for (const input of inputs) input.addEventListener('input', changeBench);
    $$('[data-model]').forEach(button => button.addEventListener('click', () => {
      model = button.dataset.model;
      changeBench();
    }));
    $('#resetMix').addEventListener('click', () => {
      replaceMix(openingMix, 'A');
      finishPour();
    });
    onceInView($('.cal-cups'), () => $('.cal-cups').classList.add('arrived'));
    $$('[data-cup]').forEach(button => button.addEventListener('click', () => {
      calibrationCup = button.dataset.cup;
      showCalibration();
    }));
    cal.loadMix.addEventListener('click', () => {
      replaceMix(secondMix, calibrationCup);
      $('#pourAgain').focus({ preventScroll: true });
      $('#pour').scrollIntoView({ behavior: 'instant' });
      startPour();
    });
    $('#pourAgain').addEventListener('click', () => {
      cancelAutoPour();
      startPour();
    });
    // The read-aloud collector clicks buttons programmatically. Live values use browser speech on demand.
    for (const [id, read] of [['readBench', sayBench], ['readRoom', sayRoom], ['readCal', sayCalibration]]) {
      $(`#${id}`).addEventListener('click', () => read());
    }
    const roomFigure = $('.room-figure');
    const cancelAutoCooling = onceInView(roomFigure, () => { if (!lessMotion.matches) startCooling(); });
    const stopWhenAway = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting && roomFrame) stopCooling();
    });
    stopWhenAway.observe(roomFigure);
    room.roomTime.addEventListener('input', () => {
      cancelAutoCooling();
      stopCooling();
    });
    room.roomPlay.addEventListener('click', () => {
      cancelAutoCooling();
      if (roomFrame) stopCooling();
      else startCooling();
    });
    lessMotion.addEventListener('change', () => {
      if (lessMotion.matches) {
        cancelAutoPour();
        cancelAutoCooling();
        finishPour();
        stopCooling();
      } else showRoomControl();
    });

    if (lessMotion.matches) {
      cancelAutoPour();
      cancelAutoCooling();
      finishPour();
    } else drawPour(0);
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
