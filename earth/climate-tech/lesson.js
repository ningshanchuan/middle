(() => {
  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const tr = (en, zh) => L(pair(en, zh));
  const put = (id, value) => {
    const element = document.getElementById(id);
    const text = String(value);
    if (element.textContent !== text) element.textContent = text;
  };
  const show = (id, visible) => { document.getElementById(id).hidden = !visible; };
  const presses = (attribute, selected) => $$(`[data-${attribute}]`).forEach(button => {
    button.setAttribute('aria-pressed', String(button.getAttribute(`data-${attribute}`) === selected));
  });
  const bind = (attribute, action) => $$(`[data-${attribute}]`).forEach(button => {
    button.addEventListener('click', () => action(button.getAttribute(`data-${attribute}`)));
  });
  const bar = (id, fraction) => { document.getElementById(id).style.transform = `scaleX(${Math.min(1, Math.max(0, fraction))})`; };
  const number = value => Number(value.toFixed(1)).toLocaleString(Lab.lang === 'zh' ? 'zh-CN' : 'en-US');
  const unit = value => tr(`${number(value)} thousand tonnes CO₂ per year`, `每年 ${number(value)} 千吨二氧化碳`);
  const focus = selector => {
    const element = $(selector);
    element.focus({preventScroll:true});
    const {top,bottom} = element.getBoundingClientRect();
    if (top < $('.lab-nav').offsetHeight || bottom > window.innerHeight) {
      element.scrollIntoView({block:'center'});
    }
  };

  function prediction(attribute, testId, preview, test) {
    const state = { pick:null, tested:false };
    const choices = $(`[data-${attribute}]`).closest('.choice-row');
    const prompt = document.getElementById(choices.getAttribute('aria-labelledby'));
    bind(attribute, id => {
      state.pick = id;
      state.tested = false;
      preview();
    });
    $('#'+testId).onclick = () => {
      state.tested = true;
      test(state.pick);
    };
    state.render = () => {
      presses(attribute,state.pick);
      show(testId,state.pick !== null && !state.tested);
      choices.hidden = prompt.hidden = state.tested;
    };
    state.reset = () => { state.pick = null; state.tested = false; };
    return state;
  }

  const projects = [
    { id:'solar', mark:'☀', cost:3, start:2030, full:2038, name:pair('Solar roofs','屋顶光伏'),
      note:pair('Rooftops save land. Panels need materials and put out less power on cloudy days.', '用屋顶发电，省下土地。制造电池板需要材料，阴天发电也会少些。') },
    { id:'wind', mark:'✦', cost:4, start:2032, full:2042, name:pair('Wind farm','风电场'),
      note:pair('A windy ridge can make lots of power. Choose sites carefully to protect wildlife.', '风大的山脊能发出不少电。风机选址要避开对野生动物影响较大的地方。') },
    { id:'bus', mark:'▰', cost:3, start:2031, full:2040, name:pair('Electric buses','电动公交'),
      note:pair('Electric buses have no tailpipe exhaust. Batteries need minerals, and depots need chargers.', '电动公交没有尾气。电池需要矿产，车场需要充电设施。') },
    { id:'pump', mark:'⇄', cost:3, start:2031, full:2044, name:pair('Heat pumps','热泵供暖'),
      note:pair('A heat pump uses electricity to move heat indoors. Installing heat pumps takes trained workers.', '热泵用电把热量搬进室内。安装热泵需要受过培训的工人。') },
    { id:'insulation', mark:'▤', cost:2, start:2030, full:2036, name:pair('Insulation','建筑保温'),
      note:pair('Insulation slows heat loss, like a winter jacket. Upgrading older buildings takes time and labor.', '保温层像冬衣一样，能减慢热量散失。老楼加装保温层费时费工。') },
    { id:'capture', mark:'↓', cost:5, start:2036, full:2046, name:pair('Factory capture','工厂碳捕集'),
      note:pair('Equipment catches some factory CO₂ before it reaches the air. Capture uses energy. Underground storage needs monitoring.', '设备在废气排入大气前截留部分二氧化碳。捕集要耗能，地下储存也需要监测。') },
    { id:'park', mark:'♣', cost:1, start:2030, full:2050, name:pair('Park trees','公园种树'),
      note:pair('Trees take up CO₂ as they grow. They need land and care. Fire can release stored carbon.', '树木生长时吸收二氧化碳。种树要用地，也要养护。火灾可能使储存的碳重新释放。') }
  ];
  const projectById = Object.fromEntries(projects.map(project => [project.id, project]));
  const budget = 10;
  const target = 55;
  let chosen = new Set(), year = 2030, expanded = false, lastProject = null, rejected = false;
  let current, annual = [];

  function simulate(plan, time) {
    const progress = Object.fromEntries(projects.map(p => {
      const fraction = (time - p.start + 1) / (p.full - p.start + 1);
      return [p.id, plan.has(p.id) ? Math.min(1, Math.max(0, fraction)) : 0];
    }));
    const clean = .31 * progress.solar + .50 * progress.wind;
    const heatingDemand = 1 - .42 * progress.insulation;
    const grid = (44 + 7.5 * progress.bus + 9 * heatingDemand * progress.pump + 2 * progress.capture) * (1 - clean);
    const heating = 24 * heatingDemand * (1 - .78 * progress.pump);
    const transit = 16 * (1 - .85 * progress.bus);
    const industry = 16 - 11 * progress.capture;
    const uptake = 3 * progress.park ** 1.25;
    return { progress, grid, heating, transit, industry, uptake, net:grid+heating+transit+industry-uptake };
  }

  const cityCopy = {
    solar:pair('You found the faster start. Solar roofs can replace power from burning coal or gas right away.', '你选中了起步更快的工程。屋顶光伏一并网，就能替代一部分燃煤或燃气发电。'),
    park:pair('Young trees start small and absorb more CO₂ as they grow. In Willow Bay, solar wins year one.', '小树起初吸收的二氧化碳少，长大后才能吸收更多。在柳湾市，第一年是屋顶光伏领先。'),
    pick:pair('Choose a project. Select it again to remove it.', '选一项工程。再选择一次，就能把它移除。'),
    locked:pair('This project costs more than the tokens you have left. Remove another project to make room.', '剩下的建设币不够。可以先移除另一项工程，腾出预算。'),
    waiting:pair('This project has no effect yet. Move the timeline forward to see when it starts.', '这项工程还没产生效果。把时间往后拨，看看它何时开始发挥作用。'),
    won:pair('★ Target reached. Your plan fits the budget.', '★ 达标了！你的方案也没有超出预算。'),
    almost:pair('Try adding a wind farm or giving homes warmer walls.', '试试加建风电场，或给房子加一层保温材料。')
  };
  const lessonTitle = pair('Climate Tech: Inventions That Cut Carbon','应对气候变化的新科技');
  const footerCopy = pair('Earth science enrichment · Climate, energy and the carbon cycle', '地球科学拓展 · 气候、能源和碳循环');
  const ledgerNames = {
    grid:pair('Electricity generation','发电'), heating:pair('On-site heating fuel','建筑用燃料供暖'), transit:pair('Bus tailpipes','公交尾气'),
    industry:pair('Factory after capture','工厂排放（扣除捕集量）'), uptake:pair('CO₂ taken up by trees','树木吸收的二氧化碳'), net:pair('Annual net emissions','年净排放量')
  };
  const firstYearCuts = ['solar','park'].map(id => [projectById[id].name,100 - simulate(new Set([id]),2030).net]);
  const firstYearUnit = pair('thousand tonnes of CO₂ saved in 2030','2030 年少排的二氧化碳（千吨）');
  const cityTry = prediction('city-guess','city-test',() => {
    chosen.clear();
    updateCity();
  }, id => {
    chosen = new Set([id]);
    updateCity();
    focus('#city-guess-note');
  });
  $('#city-comparison').innerHTML = firstYearCuts.map(([_,cut],i) => `<div><span></span><strong id="city-cut-${i}"></strong><div class="track" aria-hidden="true"><i style="transform:scaleX(${cut / firstYearCuts[0][1]})"></i></div></div>`).join('');

  function updateCity() {
    current = simulate(chosen, year);
    annual = Array.from({length:21}, (_, i) => simulate(chosen, 2030+i).net);
    const left = budget - projects.reduce((cost,p) => cost + (chosen.has(p.id) ? p.cost : 0), 0);
    put('city-emissions', number(current.net));
    put('city-budget', left);
    put('year-value', year);
    put('map-year', year);
    $('#city-year').value = year;
    $('#city-year').setAttribute('aria-valuetext', tr(`${year}. ${unit(current.net)}.`, `${year} 年，${unit(current.net)}。`));
    bar('emissions-bar', current.net / 100);
    bar('budget-bar', left / budget);
    show('city-metrics', expanded);
    show('city-reset-row', cityTry.pick !== null || expanded);
    show('city-start', !expanded);
    show('city-reveal', cityTry.tested);
    show('city-build', expanded);
    show('city-details', expanded);
    cityTry.render();
    put('city-guess-note', cityTry.tested ? L(cityCopy[cityTry.pick]) : '');
    firstYearCuts.forEach(([name,cut],i) => {
      put(`city-cut-${i}`,cut < .1 ? tr('<0.1','不到 0.1') : number(cut));
      $$('#city-comparison > div > span')[i].textContent = `${L(name)} · ${L(firstYearUnit)}`;
    });

    projects.forEach(project => {
      const button = $(`[data-project="${project.id}"]`);
      const built = chosen.has(project.id);
      button.setAttribute('aria-pressed', String(built));
      $('.project-symbol', button).textContent = built ? '✓' : project.mark;
      $('.project-name', button).textContent = L(project.name);
      $('small', button).textContent = tr(`${project.cost} ${project.cost === 1 ? 'token' : 'tokens'}`, `${project.cost} 枚建设币`);
    });

    let effect = '';
    if (lastProject && !rejected) {
      const withProject = new Set(chosen).add(lastProject);
      const withoutProject = new Set(chosen);
      withoutProject.delete(lastProject);
      const cut = simulate(withoutProject,year).net - simulate(withProject,year).net;
      const action = L(chosen.has(lastProject) ? cityActions.add : cityActions.remove);
      const amount = Math.abs(cut) < .1 ? tr('under 0.1','不到 0.1') : number(Math.abs(cut));
      const change = cut > 0 ? cityActions.cut : cityActions.raise;
      effect = `${action} ${cut === 0 ? L(cityCopy.waiting) : L(change(year, amount))}`;
    }
    put('project-note', L(rejected ? cityCopy.locked : lastProject ? projectById[lastProject].note : cityCopy.pick));
    put('project-effect', effect);
    const future = annual[20];
    const forecast = tr(`2050 plan: ${unit(future)}.`, `2050 年方案结果：${unit(future)}。`);
    put('city-status', `${forecast} ${L(future <= target ? cityCopy.won : cityCopy.almost)}`);
    const saved = annual.slice(0,year-2029).reduce((sum,value) => sum+100-value,0);
    put('timeline-description', tr(`From 2030 through ${year}, your plan saves ${number(saved)} thousand tonnes of CO₂ in total.`, `从 2030 年到 ${year} 年，你的方案累计减少 ${number(saved)} 千吨二氧化碳。`));
    Object.keys(ledgerNames).forEach(key => {
      put(`ledger-label-${key}`, L(ledgerNames[key]));
      put(`ledger-value-${key}`, `${key === 'uptake' && current.uptake ? '−' : ''}${number(current[key])}`);
    });
    const art = $('#planArt');
    const dark = getComputedStyle(document.body).getPropertyValue('--ct-fill').trim() === '#77d5b6';
    ClimateArt.timeline(art.getContext('2d'),annual,year-2030,dark ? '#77d5b6' : '#17675b',dark ? '#b4d0c7' : '#597c73');
    requestArt();
  }

  const cityActions = {
    add:pair('In your plan.','已加入方案。'), remove:pair('Removed from your plan.','已移出方案。'),
    cut:(time,amount) => pair(`In ${time}, this cuts annual net CO₂ by ${amount} thousand tonnes.`,`${time} 年，这项工程让二氧化碳年净排放减少 ${amount} 千吨。`),
    raise:(time,amount) => pair(`In ${time}, this adds ${amount} thousand tonnes to annual net CO₂.`,`${time} 年，这项工程让二氧化碳年净排放增加 ${amount} 千吨。`)
  };
  const projectButtons = items => items.map(({id}) => `<button type="button" class="ct-btn" data-project="${id}"><span class="project-symbol" aria-hidden="true"></span><span class="project-name"></span><small></small></button>`).join('');
  const starterProject = ({id}) => id === 'solar' || id === 'park';
  $('#projects').innerHTML = projectButtons(projects.filter(starterProject));
  $('#more-projects').innerHTML = projectButtons(projects.filter(project => !starterProject(project)));
  $('#ledger').innerHTML = Object.keys(ledgerNames).map(key => `<div><dt id="ledger-label-${key}"></dt><dd id="ledger-value-${key}"></dd></div>`).join('');
  $('#city-unlock').onclick = () => { expanded=true; lastProject=cityTry.pick; updateCity(); focus('#city-goal'); };
  bind('project', id => {
    const spent = projects.reduce((sum,p) => sum + (chosen.has(p.id) ? p.cost : 0), 0);
    lastProject=id;
    rejected=!chosen.has(id) && spent+projectById[id].cost>budget;
    if (chosen.has(id)) chosen.delete(id);
    else if (!rejected) chosen.add(id);
    updateCity();
  });
  $('#city-year').oninput = ({target:slider}) => { year=+slider.value; updateCity(); };
  $('#city-future').onclick = () => { year=2050; updateCity(); };
  $('#city-reset').onclick = () => {
    chosen.clear(); year=2030; cityTry.reset(); expanded=false; lastProject=null; rejected=false;
    $$('#city-details, #city-details details').forEach(details => { details.open=false; });
    $('#extra-projects').open=false;
    updateCity();
    $('[data-city-guess]').focus();
  };

  const heatCopy = {
    more:pair('Count the arrows reaching space. At first, extra CO₂ means less heat escapes.', '数数到达太空的箭头。二氧化碳变多时，一开始散到太空的热量会减少。'),
    less:pair('You spotted it. At first, extra CO₂ means less heat escapes to space.', '你猜对了。二氧化碳变多时，一开始散到太空的热量会减少。'),
    low:pair('With less CO₂, more infrared escapes to space in this picture.', '在这幅图中，二氧化碳较少时，更多红外线能到达太空。'),
    high:pair('With more CO₂, more infrared returns toward the ground in this picture.', '在这幅图中，二氧化碳较多时，更多红外线返回地面。')
  };
  const heatCount = {
    low:pair('3 of 4 arrows reach space in this model.','这幅示意图中，4 支箭头里有 3 支到达太空。'),
    high:pair('1 of 4 arrows reaches space in this model.','这幅示意图中，4 支箭头里只有 1 支到达太空。')
  };
  let gas = 'low', testedGas = false;
  const heatTry = prediction('heat','heat-test',() => {
    gas='low'; testedGas=false; updateHeat();
  }, () => {
    gas='high'; updateHeat(); focus('#heat-note');
  });
  function updateHeat() {
    heatTry.render(); presses('gas',gas);
    show('heat-result',heatTry.tested);
    put('heat-note',L(heatCopy[testedGas ? gas : heatTry.pick]));
    put('heat-count',L(heatCount[gas]));
    requestArt();
  }
  bind('gas', id => { gas=id; testedGas=true; updateHeat(); });
  $('#heat-reset').onclick = () => {
    heatTry.reset(); gas='low'; testedGas=false; $('#heat-result details').open=false;
    updateHeat(); $('[data-heat]').focus();
  };

  const powerCopy = {
    square:pair('You found the brightest angle. The panel catches the most direct light when it faces the Sun.', '你找到了最亮的角度。电池板正对太阳时，接收到的直射光最多。'),
    tilted:pair('Your tilted panel starts at half power. Compare it with the panel facing the Sun.', '你选的斜放角度起初只有一半功率。和正对太阳时比一比。'),
    breeze:pair('The breeze lights the lamp a little. Try the stronger wind to see it glow.', '微风就能让灯微微发亮。再试试强风，看看灯能有多亮。'),
    strong:pair('You found the brighter wind. Can you find a speed that switches the lamp off?', '你选中了能让灯更亮的风。试试找出哪种风速会让灯熄灭。'),
    idle:pair('Waiting for enough wind.','风还不够大，风机在等待。'),
    running:pair('Generating electricity.','正在发电。'),
    rated:pair('Full power. The controller keeps output from climbing higher.','已达满功率。控制系统会限制输出，不让功率再升高。'),
    stopped:pair('Safety stop in this model. Lower wind speed to restart.','模型风机因风太强而停机。调低风速就能重新启动。'),
    light:pair('Try an angle. Face the light to catch more of it.','换个角度试试。正对阳光能接到更多直射光。'),
    motion:pair('Try a wind speed. Watch what happens to the blades and lamp.','调一调风速，看看叶片和灯泡有什么变化。')
  };
  const solarOutput = (angle, cover) => {
    const direct = angle === 90 ? 0 : Math.cos(angle * Math.PI / 180);
    return direct * (1 - cover * .70 / 100) + .16 * cover / 100 * (1 - direct);
  };
  const windOutputAt = (speed, pitch) => {
    const efficiency = Math.cos((pitch - 10) * Math.PI / 180) ** 2;
    const usableWind = Math.max(0, (speed ** 3 - 3 ** 3) / (12 ** 3 - 3 ** 3));
    return speed >= 25 ? 0 : Math.min(1, usableWind * efficiency);
  };
  const percent = fraction => `${Math.round(fraction * 100)}%`;
  const presets = {
    solar:[{value:0, label:pair('Face the light','正对阳光'), power:solarOutput(0,0)},
      {value:60, label:pair('Tilt away','斜对阳光'), power:solarOutput(60,0)}],
    wind:[{value:6, label:pair('Breeze · 6 m/s','微风 · 每秒 6 米'), power:windOutputAt(6,10)},
      {value:12, label:pair('Strong wind · 12 m/s','强风 · 每秒 12 米'), power:windOutputAt(12,10)}]
  };
  let lab = 'solar', solarPower = 0, windPower = 0, solarAdjusted=false, windAdjusted=false;
  const angleInput = $('#sun-angle'), cloudInput = $('#clouds'), speedInput = $('#wind-speed'), pitchInput = $('#pitch');
  const solarTry = prediction('sun-guess','solar-test',() => {
    solarAdjusted=false; angleInput.value=60; cloudInput.value=0; updatePower();
  }, id => {
    angleInput.value=id==='square' ? 0 : 60;
    updatePower(); focus('#solar-note');
  });
  const windTry = prediction('wind-guess','wind-test',() => {
    windAdjusted=false; speedInput.value=6; pitchInput.value=10; updatePower();
  }, id => {
    speedInput.value=id==='strong' ? 12 : 6;
    updatePower(); focus('#wind-note');
  });
  function rangeValue(input, id, unitText, spoken) {
    put(id, `${input.value}${unitText}`);
    input.setAttribute('aria-valuetext', spoken);
  }
  function updatePower() {
    const angle=+angleInput.value, cover=+cloudInput.value, speed=+speedInput.value, pitch=+pitchInput.value;
    solarPower = solarTry.tested ? solarOutput(angle,cover) : 0;
    windPower = windTry.tested ? windOutputAt(speed,pitch) : 0;
    presses('lab',lab); solarTry.render(); windTry.render();
    show('solar-panel',lab==='solar'); show('wind-panel',lab==='wind');
    show('solar-controls',solarTry.tested); show('wind-controls',windTry.tested);
    put('solar-note',L(powerCopy[solarAdjusted ? 'light' : solarTry.pick]));
    put('wind-note',L(powerCopy[windAdjusted ? 'motion' : windTry.pick]));
    presses('solar-preset', cover === 0 ? String(angle) : null);
    presses('wind-preset', pitch === 10 ? String(speed) : null);
    Object.entries(presets).forEach(([panel, options]) => options.forEach(({value,label,power}) => {
      put(`${panel}-preset-${value}`,L(label));
      put(`${panel}-pct-${value}`,percent(power));
    }));
    const sunOutput = Math.round(solarPower*100), windOutput = Math.round(windPower*100);
    rangeValue(angleInput,'sun-angle-value','°',tr(`${angle} degrees. Power ${sunOutput}%.`,`${angle} 度，输出功率 ${sunOutput}%。`));
    rangeValue(cloudInput,'clouds-value','%',tr(`${cover}% cloud cover. Power ${sunOutput}%.`,`云量 ${cover}%，输出功率 ${sunOutput}%。`));
    rangeValue(speedInput,'wind-speed-value',L(pair(' m/s',' 米/秒')),tr(`${speed} meters per second. Power ${windOutput}%.`,`每秒 ${speed} 米，输出功率 ${windOutput}%。`));
    rangeValue(pitchInput,'pitch-value','°',tr(`${pitch} degrees. Power ${windOutput}%.`,`${pitch} 度，输出功率 ${windOutput}%。`));
    put('solar-power',percent(solarPower)); put('wind-power',percent(windPower));
    bar('solar-bar',solarPower); bar('wind-bar',windPower);
    put('wind-state', L(speed>=25 ? powerCopy.stopped : speed<=3 ? powerCopy.idle : windPower>=1 ? powerCopy.rated : powerCopy.running));
    requestArt();
  }
  for (const [panel, options] of Object.entries(presets)) {
    $(`#${panel}-comparison`).innerHTML = options.map(({value,power}) => `<button type="button" class="ct-btn" data-${panel}-preset="${value}"><span id="${panel}-preset-${value}"></span><strong id="${panel}-pct-${value}"></strong><span class="track" aria-hidden="true"><i style="transform:scaleX(${power})"></i></span></button>`).join('');
  }
  bind('solar-preset', value => { solarAdjusted=true; angleInput.value=value; cloudInput.value=0; updatePower(); });
  bind('wind-preset', value => { windAdjusted=true; speedInput.value=value; pitchInput.value=10; updatePower(); });
  bind('lab', id => { lab=id; updatePower(); });
  [angleInput,cloudInput].forEach(input => { input.oninput=() => { solarAdjusted=true; updatePower(); }; });
  [speedInput,pitchInput].forEach(input => { input.oninput=() => { windAdjusted=true; updatePower(); }; });
  $('#solar-reset').onclick = () => {
    solarTry.reset(); angleInput.value=60; cloudInput.value=0;
    $$('#solar-controls details').forEach(details => { details.open=false; });
    updatePower(); $('[data-sun-guess]').focus();
  };
  $('#wind-reset').onclick = () => {
    windTry.reset(); speedInput.value=6; pitchInput.value=10;
    $$('#wind-controls details').forEach(details => { details.open=false; });
    updatePower(); $('[data-wind-guess]').focus();
  };

  const claims = [
    { name:pair('Cheaper everywhere?','到处都更便宜？'), claim:pair('“Solar now costs 85% less in every town.”','“现在每个城镇的太阳能发电成本都降了 85%。”'),
      agree:pair('Check what that percentage measures. The report tracks a global cost trend.', '先看这个百分比指什么。报告讲的是全球成本变化。'),
      need:pair('Good catch. A global cost trend can hide big differences between towns.', '眼力不错。全球成本趋势会掩盖不同城镇之间的差异。'),
      stats:[['−85%',pair('solar panels','太阳能光伏'),.85],['−55%',pair('wind power','风力发电'),.55]],
      note:pair('These are global cost drops per unit of electricity from 2010 to 2019. Local costs vary with sunlight, materials and labor.', '这些数值是 2010 至 2019 年全球单位发电成本的降幅。当地成本会随光照、材料和人工而变。'),
      source:pair('IPCC · Costs, section B.4.1','IPCC · 成本，第 B.4.1 节'), url:'https://www.ipcc.ch/report/ar6/wg3/downloads/report/IPCC_AR6_WGIII_SPM.pdf#page=15' },
    { name:pair('One winter or a trend?','一个冬天，还是长期趋势？'), claim:pair('“One snowy winter proves the planet stopped warming.”','“一个多雪的冬天就能证明地球停止变暖了。”'),
      agree:pair('Try a longer view. One winter describes local weather.', '把时间拉长试试。一个冬天只能反映当地的天气。'),
      need:pair('Good call. Compare long-term records from many places to test a global claim.', '判断得好。判断全球变化，要比较许多地方的长期记录。'),
      stats:[['317 → 414',pair('CO₂ parts per million at Mauna Loa, 1960 to 2020','1960 至 2020 年，冒纳罗亚观测站每百万份空气中的二氧化碳份数')],['+1.1 °C',pair('global average, 2011–2020 vs. 1850–1900','2011 至 2020 年全球均温，相比 1850 至 1900 年')]],
      note:pair('Scientists compare records spanning decades. The IPCC puts the warming very likely between 0.95 and 1.20 °C.', '科学家会比较跨越几十年的记录。IPCC 认为，升温幅度极可能在 0.95 至 1.20 摄氏度之间。'),
      question:pair('What measurements could test whether the Sun has grown brighter?', '查哪些观测数据，可以检验太阳的辐射是否增强了？'),
      hint:pair('Compare satellite records of sunlight over many years. NASA finds no long-term rise that matches the recent warming.', '可以比较卫星多年记录的太阳辐射强度。NASA 的研究发现，太阳辐射没有出现与近几十年升温相符的长期增强趋势。'),
      source:pair('NOAA · Annual CO₂ record','美国国家海洋和大气管理局 · 二氧化碳年均记录'), url:'https://gml.noaa.gov/ccgg/trends/data.html',
      second:pair('IPCC · Observed warming','IPCC · 观测到的升温'), secondUrl:'https://www.ipcc.ch/site/assets/uploads/2023/03/Doc4_Approved_AR6_SYR_SPM.pdf#page=5' },
    { name:pair('Which power counts?','哪些电量算在内？'), claim:pair('“In 2025, 17% of U.S. electricity from large plants came from wind and solar.”','“2025 年，美国大型电站发出的电，有 17% 来自风电和光伏。”'),
      agree:pair('Yes. The EIA figures match the country, year and plant size in the claim.', '对了。美国能源信息署的数据与这句话中的国家、年份和电站规模相符。'),
      need:pair('Good instinct. The number matches when you count only large plants.', '查统计范围的思路很好。只算大型电站时，这个数字是对的。'),
      stats:[['17%',pair('large plants only','只算大型电站'),.17],['19%',pair('including small solar','也算上小型光伏'),.19]],
      note:pair('Here, a large plant has at least 1 megawatt of generating capacity. That’s about 1,000 one-kilowatt kettles running together. Adding small solar changes the share.', '这里的大型电站，装机容量至少为 1 兆瓦。这个功率相当于 1,000 个一千瓦的电水壶同时工作。算上小型光伏，占比就变了。'),
      source:pair('US EIA · Generation counts','美国能源信息署 · 发电量统计'), url:'https://www.eia.gov/todayinenergy/detail.php?id=67367' }
  ];
  const evidenceChoices = { supported:pair('Supported','证据支持'), needs:pair('Needs a closer look','还得查一查') };
  const evidenceMarks = ['↘','❄','◔'];
  let activeClaim = 0;
  const evidenceState = [null,null,null];
  $('#evidence-cards').innerHTML = `<div class="choice-row evidence-tabs">${claims.map((_,i) =>
    `<button type="button" class="ct-btn" data-claim="${i}" aria-controls="claim-card-${i}"></button>`).join('')}</div>` +
    claims.map((item, i) => `<article class="evidence-card" id="claim-card-${i}">
      <div class="evidence-cover"><h3 id="claim-${i}"></h3><span aria-hidden="true">${evidenceMarks[i]}</span></div>
      <div class="evidence-body">
        <div class="choice-row" role="group" aria-labelledby="claim-${i}"><button class="ct-btn" type="button" data-evidence="${i}:supported"></button><button class="ct-btn" type="button" data-evidence="${i}:needs"></button></div>
        <p class="ct-feedback" id="evidence-feedback-${i}" role="status" hidden></p>
        <div id="evidence-result-${i}" hidden>
          <div class="comparison" id="evidence-data-${i}">${item.stats.map(([value,,fraction],j) => `<div><strong>${value}</strong><span id="evidence-stat-${i}-${j}"></span>${fraction ? `<div class="track" aria-hidden="true"><i style="transform:scaleX(${fraction})"></i></div>` : ''}</div>`).join('')}</div>
          <p id="evidence-note-${i}"></p>${item.question ? `<details class="ct-details"><summary id="evidence-question-${i}"></summary><p id="evidence-hint-${i}"></p></details>` : ''}
          <div class="choice-row"><a class="ct-link" id="evidence-source-${i}" href="${item.url}"></a>${item.second ? `<a class="ct-link" id="evidence-second-${i}" href="${item.secondUrl}"></a>` : ''}</div>
          <button class="ct-btn subtle ct-test" type="button" data-evidence-reset="${i}"></button>
        </div>
      </div></article>`).join('');
  const evidenceReset = pair('Reset this card','重置这张卡');
  function updateEvidence() {
    presses('claim',String(activeClaim));
    claims.forEach((item,i) => {
      const picked=evidenceState[i];
      show(`claim-card-${i}`,i===activeClaim);
      $(`[data-claim="${i}"]`).textContent=L(item.name);
      put(`claim-${i}`,L(item.claim));
      show(`evidence-result-${i}`,picked!==null);
      show(`evidence-feedback-${i}`,picked!==null);
      put(`evidence-feedback-${i}`,L(picked==='supported' ? item.agree : item.need));
      item.stats.forEach(([,label],j) => put(`evidence-stat-${i}-${j}`,L(label)));
      put(`evidence-note-${i}`,L(item.note));
      if (item.question) {
        put(`evidence-question-${i}`,L(item.question));
        put(`evidence-hint-${i}`,L(item.hint));
      }
      put(`evidence-source-${i}`,L(item.source));
      if (item.second) put(`evidence-second-${i}`,L(item.second));
      $(`[data-evidence-reset="${i}"]`).textContent=L(evidenceReset);
    });
    $$('[data-evidence]').forEach(button => {
      const [i, key] = button.dataset.evidence.split(':');
      button.textContent=L(evidenceChoices[key]);
      button.setAttribute('aria-pressed',String(evidenceState[i]===key));
    });
  }
  bind('claim', id => { activeClaim=Number(id); updateEvidence(); });
  bind('evidence', value => { const [i, key] = value.split(':'); evidenceState[i]=key; updateEvidence(); });
  bind('evidence-reset', i => {
    evidenceState[i]=null;
    const details = $(`#claim-card-${i} details`);
    if (details) details.open=false;
    updateEvidence();
    $(`[data-evidence="${i}:supported"]`).focus();
  });

  const photos = [
    { src:'climate-tech/shenzhen.jpg', place:pair('Shenzhen, China','中国深圳'), en:'An electric Route 104 bus in 2019. Shenzhen had already electrified its city bus fleet.', zh:'2019 年，深圳 104 路电动公交车。当时，深圳的市内公交车队已全面电动化。',
      credit:'Shwangtianyuan', license:'CC BY-SA 4.0', page:'https://commons.wikimedia.org/wiki/File:Shenzhen_Bus_Route_104_BYD_K8-20190218.jpg' },
    { src:'climate-tech/buffalo.jpg', place:pair('Buffalo, United States','美国布法罗'), en:'An electric bus on a test route in 2023. Buffalo began electric bus service that year.', zh:'2023 年，布法罗一辆电动公交车在路测。当地同年开通了电动公交服务。',
      credit:'Andre Carrotflower', license:'CC BY-SA 4.0', page:'https://commons.wikimedia.org/wiki/File:New_Flyer_Xcelsior_CHARGE_NG_electric_bus_being_road-tested_on_NFTA_Metro_route_12,_Buffalo,_New_York_-_20230215.jpg' }
  ];
  const videos = [
    { yt:'0elhIcPVtKE', en:'See where the electricity goes after it leaves a panel.', zh:'看看光伏板发出的电去了哪里。',
      takeaway:pair('Solar cells supply electricity to homes. Extra power can flow into the shared electricity network.', '太阳能电池可以为家庭供电。多余的电可以送入公共电网。'),
      kind:pair('Solar video','光伏视频'), page:'https://www.energy.gov/cmei/education/articles/energy-101-solar-pv' },
    { yt:'EYYHfMCw-FI', en:'Look for the generator behind the blades.', zh:'找找叶片后面的发电机。',
      takeaway:pair('Wind spins the blades. That motion drives the generator inside the housing atop the tower.', '风吹动叶片旋转。叶片带动塔顶机舱里的发电机。'),
      kind:pair('Wind video','风电视频'), page:'https://www.energy.gov/indianenergy/articles/energy-101-wind-turbines-2014-update' }
  ];
  const busCopy = {
    grid:pair('Exactly. Try two power sources with the same bus to see the difference.', '对了。让同一辆公交用两种电，比比排放。'),
    paint:pair('Paint helps you spot the bus. For CO₂, check how much electricity it uses and how it’s made.', '车身颜色能帮你认车。比排放要看用电量和发电方式。')
  };
  const busGrids = {
    higher:{value:400, note:pair('For each kilometer, making the bus’s electricity releases 400 grams of CO₂.', '公交每行驶一公里，所用的电在发电时会产生 400 克二氧化碳。')},
    lower:{value:100, note:pair('Same bus, one quarter of the higher-emission result. Making its electricity releases 100 grams per kilometer.', '还是同一辆公交，排放只有用高排放电源时的四分之一。每公里所用的电在发电时会产生 100 克二氧化碳。')}
  };
  let busGuess=null, busGrid=null;
  bind('bus', id => { busGuess=id; updateBus(); });
  bind('grid', id => { busGrid=id; updateBus(); });
  $('#bus-reset').onclick=() => { busGuess=busGrid=null; updateBus(); $('[data-bus]').focus(); };
  const busAmount = value => pair(`${value} g/km`,`${value} 克/公里`);
  const busPick = pair('Pick a power source to see the emissions.', '选一种电，看看发电时排放多少二氧化碳。');
  const busWaiting = pair('Ready to charge', '等待充电');
  function updateBus() {
    presses('bus',busGuess); show('bus-note',busGuess!==null); show('bus-example',busGuess!==null);
    put('bus-note',L(busCopy[busGuess]));
    presses('grid',busGrid);
    const grid=busGrids[busGrid];
    put('bus-meter-value',L(grid ? busAmount(grid.value) : busWaiting));
    put('bus-grid-note',L(grid ? grid.note : busPick));
    bar('bus-bar', grid ? grid.value / busGrids.higher.value : 0);
  }

  const quiz = [
    { q:pair('What can happen to infrared energy from a warm playground?','温暖的操场发出红外线后，能量可能去哪儿？'),
      options:[pair('The air absorbs some and sends some back toward the ground.','大气会吸收一部分，并向地面发出一部分红外线。'),pair('It all goes straight to space.','能量全都直接传到太空。'),pair('It all comes back as visible sunlight.','能量全都变成看得见的阳光返回地面。')],answer:0,
      explain:pair('CO₂ absorbs some infrared. The atmosphere emits infrared in many directions, including toward the ground.', '二氧化碳会吸收一部分红外线。大气向各个方向发出红外线，其中一部分朝向地面。') },
    { q:pair('Which action puts new fossil carbon into the air as CO₂?','哪种活动会把化石燃料中的碳以二氧化碳的形式排入大气？'),
      options:[pair('Charging a calculator with sunlight','用太阳能给计算器供电'),pair('Burning natural gas to heat a building','烧天然气给楼房供暖'),pair('Growing a tree in a park','让公园里的树继续生长')],answer:1,
      explain:pair('Burning natural gas combines its carbon with oxygen. That produces CO₂.', '天然气燃烧时，其中的碳会和氧结合，生成二氧化碳。') },
    { q:pair('How does a solar cell make an electric current?','太阳能电池怎样产生电流？'),
      options:[pair('A tiny turbine spins in each cell.','每块电池里都有微型涡轮在转。'),pair('The glass stores sunlight as hot air.','玻璃把阳光存成热空气。'),pair('Light gives electrons energy to move.','光把能量传给电子，让电子可以移动。')],answer:2,
      explain:pair('Light frees electrons to move. The cell’s electric field helps drive a current.', '光能使电子可以移动。电池片内部的电场推动电荷，帮助形成电流。') },
    { q:pair('What turns the generator in a wind turbine?','在风力发电机组里，什么带动发电机转动？'),
      options:[pair('The moving blades','转动的叶片'),pair('A solar cell inside the tower','塔里的太阳能电池'),pair('Heat trapped in the tower','困在塔里的热量')],answer:0,
      explain:pair('Moving air turns the blades and rotor. The rotor drives the generator.', '空气流动使叶片和叶轮转动，叶轮再带动发电机。') },
    { q:pair('How does insulation help on a cold day?','天气冷时，给房子加保温层有什么用？'),
      options:[pair('It makes electricity in the walls.','它在墙里发电。'),pair('It slows heat loss, so heating uses less energy.','它减慢热量散失，让供暖少用些能源。'),pair('It absorbs CO₂ from passing cars.','它吸收路过车辆排出的二氧化碳。')],answer:1,
      explain:pair('A thick jacket keeps your body heat in longer. Insulation does something similar for buildings.', '厚外套能让身体的热量散得慢一些。建筑保温层也有类似的作用。') },
    { q:pair('Which project takes up CO₂ already in the air?','哪项工程能吸收已经在空气中的二氧化碳？'),
      options:[pair('Capturing fossil CO₂ from a factory exhaust pipe','在工厂排气管处捕集化石燃料产生的二氧化碳'),pair('Replacing a diesel bus with an electric bus','把柴油公交换成电动公交'),pair('Growing new trees and keeping them alive','种树并让树木持续生长')],answer:2,
      explain:pair('Growing trees absorb CO₂ from air. Factory capture catches some emissions before they reach the air.', '树木生长时吸收空气里的二氧化碳。工厂碳捕集是在废气进入大气前截留部分排放。') },
    { q:pair('Which change usually increases the carbon savings from electric buses?','哪种变化通常能让电动公交减碳更多？'),
      options:[pair('Charging them with cleaner electricity','用更清洁的电给公交充电'),pair('Painting them a lighter color','把车身涂成浅色'),pair('Using more coal power to charge them','多用燃煤发电给公交充电')],answer:0,
      explain:pair('Buses use electricity. A cleaner grid releases less CO₂ to supply the same amount.', '电动公交需要用电。供电量相同时，较清洁的电网排出的二氧化碳更少。') },
    { q:pair('Two plans meet the 2050 goal. Which evidence compares their earlier impact?','两套方案都在 2050 年达标。用什么证据比较它们此前的效果？'),
      options:[pair('The year each plan was named','给每套方案起名的年份'),pair('Annual emissions along both timelines','两套方案时间轴上的逐年排放量'),pair('The number of letters in each name','每套方案名称的字数')],answer:1,
      explain:pair('A plan can reach the same target sooner. Earlier cuts lower the total released over time.', '方案达标的时间可能不同。越早减少排放，多年累计排放就会越少。') },
    { q:pair('Global solar costs fell. What helps estimate the cost of panels on a school roof?','全球光伏成本下降了。要估算学校屋顶装光伏的费用，还要查什么？'),
      options:[pair('The color of the panels','电池板的颜色'),pair('A single global percentage','一个全球降幅百分比'),pair('Local quotes for the school roof','这所学校屋顶工程的当地报价')],answer:2,
      explain:pair('Local quotes include actual labor and materials. Global trends give context for the comparison.', '当地报价包含实际的人工费和材料费。全球趋势可以作为比较的背景。') }
  ];

  const artCanvases = ['cityArt','heatArt','solarArt','windArt'].map(id => document.getElementById(id));
  const artContexts = Object.fromEntries(artCanvases.map(canvas => [canvas.id,canvas.getContext('2d')]));
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const visible = new Set();
  let frame=0, previous=0, rotation=.4, animateUntil=0;
  let drawnAngle=60, drawnCloud=0, drawnSolar=0, drawnWind=0, drawnPitch=10;
  function requestArt() {
    animateUntil=performance.now()+3800;
    queueArt();
  }
  function queueArt() {
    if (!frame && !document.hidden) frame=requestAnimationFrame(drawVisible);
  }
  function drawVisible(now) {
    frame=0;
    const still=reducedMotion.matches;
    const dt=Math.min(.04,(now-(previous || now))/1000);
    previous=now;
    const seconds=still ? 0 : now/1000;
    const ease = still ? 1 : 1 - Math.exp(-dt * 16);
    const approach = (from,to) => Math.abs(from - to) < .005 ? to : from + ease * (to - from);
    const highlighted = expanded ? (rejected ? null : lastProject) : cityTry.tested ? cityTry.pick : null;
    if (visible.has('cityArt')) ClimateArt.city(artContexts.cityArt,current.progress,seconds,still,highlighted);
    if (visible.has('heatArt')) ClimateArt.heat(artContexts.heatArt,gas==='high',seconds,still);
    if (visible.has('solarArt') && lab==='solar') {
      drawnAngle=approach(drawnAngle,+angleInput.value);
      drawnCloud=approach(drawnCloud,+cloudInput.value);
      drawnSolar=approach(drawnSolar,solarPower);
      ClimateArt.solar(artContexts.solarArt,drawnAngle,drawnCloud,drawnSolar,seconds,still);
    }
    if (visible.has('windArt') && lab==='wind') {
      const speed=windTry.tested ? +speedInput.value : 0, pitch=+pitchInput.value;
      if (!still && speed>3 && speed<25) rotation+=dt*(.25+windPower*3.8);
      drawnWind=speed >= 25 ? 0 : approach(drawnWind,windPower);
      drawnPitch=approach(drawnPitch,pitch);
      ClimateArt.wind(artContexts.windArt,speed,drawnPitch,drawnWind,rotation,seconds,still);
    }
    if (!still && visible.size && now<animateUntil) queueArt();
  }
  const artObserver = new IntersectionObserver(entries => {
    entries.forEach(({target,isIntersecting}) => isIntersecting ? visible.add(target.id) : visible.delete(target.id));
    if (visible.size) requestArt();
  });
  artCanvases.forEach(canvas => artObserver.observe(canvas));
  reducedMotion.addEventListener('change',requestArt);
  document.addEventListener('visibilitychange',requestArt);
  window.addEventListener('labtheme',updateCity);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change',updateCity);

  const mediaCopy = {
    photo:pair('Photo','图片'), source:pair('Source','来源'), watch:pair('Watch on YouTube','在 YouTube 上观看'),
    original:pair('DOE video page','美国能源部视频页'), video:pair('U.S. Department of Energy','美国能源部'),
    openPhoto:pair('Open the photo on Wikimedia Commons','在维基共享资源中打开图片'),
    play:pair('Open player','打开播放器'), close:pair('Close player','关闭播放器'),
    english:pair('English audio','英语原声'), takeaway:pair('What to look for','观看要点')
  };
  $('#bus-photos').innerHTML = photos.map(photo => `<figure class="lp-fig"><a class="lp-imgwrap" href="${photo.page}" target="_blank" rel="noopener"><img src="${photo.src}" loading="lazy" decoding="async" alt=""></a><figcaption><b></b><span class="bus-caption"></span><span class="lp-credit"><span class="credit-label"></span>${photo.credit} · <a href="https://creativecommons.org/licenses/by-sa/4.0/">${photo.license}</a> · <a class="credit-source" href="${photo.page}"></a></span></figcaption></figure>`).join('');
  $('#energy-videos').innerHTML = videos.map((video,i) => `<article class="video-card">
    <div class="video-cover"><span aria-hidden="true">${i ? '✦' : '☀'}</span><h3></h3><small></small></div>
    <div class="video-body"><button type="button" class="ct-btn primary" data-video="${i}" aria-expanded="false" aria-controls="video-frame-${i}"${location.protocol === 'file:' ? ' hidden' : ''}></button>
      <div class="video-frame" id="video-frame-${i}" hidden></div>
      <p class="video-prompt"></p><details class="ct-details video-takeaway"><summary></summary><p></p></details><span class="video-credit"></span>
      <div class="choice-row"><a class="ct-link yt-watch" href="https://www.youtube.com/watch?v=${video.yt}" target="_blank" rel="noopener"></a><a class="ct-link video-source" href="${video.page}"></a></div>
    </div></article>`).join('');
  function updateVideoButton(button, video, open) {
    const label = L(open ? mediaCopy.close : mediaCopy.play);
    button.textContent = label;
    button.setAttribute('aria-label',`${label} · ${L(video.kind)}`);
    button.setAttribute('aria-expanded',String(open));
  }
  bind('video', i => {
    const video = videos[i], button = $(`[data-video="${i}"]`), host = $(`#video-frame-${i}`);
    const open = host.hidden;
    if (open) {
      const player = document.createElement('iframe');
      player.title = L(video.kind);
      player.allow = 'encrypted-media; picture-in-picture; fullscreen';
      player.allowFullscreen = true;
      player.referrerPolicy = 'strict-origin-when-cross-origin';
      player.src = `https://www.youtube-nocookie.com/embed/${video.yt}?playsinline=1&cc_load_policy=1&hl=${Lab.lang === 'zh' ? 'zh-CN' : 'en'}`;
      host.append(player);
    } else host.replaceChildren();
    show(host.id,open);
    updateVideoButton(button,video,open);
  });
  function updateMedia() {
    $$('#bus-photos figure').forEach((figure,i) => {
      const photo = photos[i];
      $('.lp-imgwrap',figure).setAttribute('aria-label',`${L(mediaCopy.openPhoto)} · ${L(photo.place)}`);
      $('img',figure).alt=L(photo);
      $('b',figure).textContent=L(photo.place);
      $('.bus-caption',figure).textContent=L(photo);
      $('.credit-label',figure).textContent=`${L(mediaCopy.photo)}${tr(': ', '：')}`;
      $('.credit-source',figure).textContent=L(mediaCopy.source);
    });
    $$('#energy-videos article').forEach((card,i) => {
      const video = videos[i], player = $('iframe',card);
      $('h3',card).textContent=L(video.kind);
      $('small',card).textContent=L(mediaCopy.english);
      $('.video-prompt',card).textContent=L(video);
      $('summary',card).textContent=L(mediaCopy.takeaway);
      $('.video-takeaway p',card).textContent=L(video.takeaway);
      $('.video-credit',card).textContent=L(mediaCopy.video);
      $('.yt-watch',card).textContent=L(mediaCopy.watch);
      $('.video-source',card).textContent=L(mediaCopy.original);
      updateVideoButton($('button',card),video,Boolean(player));
      if (player) player.title=L(video.kind);
    });
  }

  function translateScene() {
    $('#workshop-tabs').setAttribute('aria-label',tr('Power lab','发电实验室'));
    const crumbTitle = $('#climate-topic-crumb');
    if (crumbTitle) crumbTitle.textContent=L(lessonTitle);
    document.title=`${L(lessonTitle)} · ${L(Lab.UI.home)}`;
    $('.lab-footer p').textContent=L(footerCopy);
    const voice = $('.lab-voice');
    voice.title = tr('Read-aloud settings','朗读设置');
    voice.setAttribute('aria-label',voice.title);
    const theme = $('.lab-theme');
    theme.title = L(Lab.UI.theme);
    theme.setAttribute('aria-label',theme.title);
    $$('.lab-lang button').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.lang === Lab.lang)));
    updateQuizFeedback();
    $$('[data-section-listen]').forEach(button => { button.textContent=L(listenCopy.start); });
    updateCity(); updateHeat(); updatePower(); updateEvidence(); updateBus(); updateMedia();
  }

  const quizFeedback = {
    right:pair('You got it!','答对了！'),
    other:pair('Here’s the answer.','正确答案是下面这项。'),
    reset:pair('Restart quiz','重新开始测验')
  };
  function updateQuizFeedback() {
    const right = $('#quiz .opt.right');
    if (right) {
      const feedback = $('#quiz .feedback');
      feedback.textContent = $('#quiz .opt.wrong') ? `${L(quizFeedback.other)} ${plainText(right)}` : L(quizFeedback.right);
    }
    const reset = $('#quiz-reset');
    if (reset) {
      reset.textContent=L(quizFeedback.reset);
      reset.hidden = Boolean($('#quiz .qtext > span'));
    }
  }
  const listenCopy = {
    start:pair('Listen to this section','朗读本节'),
    stop:pair('Stop reading','停止朗读')
  };
  const readTargets = 'h1,h2,h3,p,figcaption,dt,dd,li,summary,button,label,.qtext,.qtext > [data-noread],.feedback,.explain,.metrics > div,.power-metric,.comparison > div,.graph-unit,.city-plaque > span,.video-credit,.video-cover small,.choice-row > a,.ct-readout';
  function plainText(el) {
    const copy = el.cloneNode(true);
    $$('rt,rp,[aria-hidden="true"]',copy).forEach(node => node.remove());
    return copy.textContent.trim().replace(/\s+/g,' ');
  }
  function readSection(section) {
    return $$(readTargets,section).filter(el => !el.matches('[data-section-listen]') &&
      !el.closest('[aria-hidden="true"], [hidden]') && el.getClientRects().length &&
      $$('details:not([open])',section).every(details => !details.contains(el) || details.firstElementChild.contains(el))).flatMap(el => {
      const units = Lab.readUnits(el);
      if (units) return units.parts.map(line => [line,units.lang]);
      const line = plainText(el);
      return line ? [[line,Lab.lang]] : [];
    });
  }
  let reading;
  async function listen(section,button) {
    const wasReading = reading?.button === button;
    Lab.stopSpeech();
    if (reading) reading.button.textContent=L(listenCopy.start);
    reading=undefined;
    if (wasReading) return;
    const session = {button};
    reading=session;
    Lab.unhalt();
    button.textContent=L(listenCopy.stop);
    for (const [line,lang] of readSection(section)) {
      if (reading !== session) return;
      Lab.speak(line,{ lang, inner:true });
      await Lab.whenSpoken();
      if (Lab.speechHalted()) break;
    }
    if (reading === session) {
      button.textContent=L(listenCopy.start);
      reading=undefined;
    }
  }
  const inlineTexts = $$('.climate-main [data-zh], .climate-hero [data-zh]').map(el => pair(el.textContent,el.dataset.zh));
  const heroTitle = pair('Climate Tech Inventions That Cut Carbon','应对气候变化的新科技');
  const navTexts = $$('.climate-main [data-nav]').map(el => pair(el.dataset.nav,el.dataset.navZh));
  const projectCosts = projects.map(project => pair(project.cost === 1 ? '1 token' : `${project.cost} tokens`,`${project.cost} 枚建设币`));
  const narration = [
    ...inlineTexts, ...navTexts, heroTitle, lessonTitle, footerCopy, firstYearUnit, ...projectCosts, ...projects.flatMap(p=>[p.name,p.note]), ...Object.values(ledgerNames),
    ...Object.values(cityCopy), cityActions.add, cityActions.remove, ...Object.values(heatCopy), ...Object.values(heatCount),
    ...Object.values(powerCopy), ...Object.values(busCopy), ...Object.values(evidenceChoices), evidenceReset,
    ...claims.flatMap(c=>[c.name,c.claim,c.agree,c.need,c.note,c.question,c.hint,c.source,c.second,...c.stats.map(([value,label])=>pair(`${value} ${label.en}`,`${value} ${label.zh}`))]).filter(Boolean),
    ...photos.flatMap(p=>[p.place,p,pair(`Photo: ${p.credit} · ${p.license}`,`图片：${p.credit} · ${p.license}`)]),
    ...videos.flatMap(v=>[v,v.kind,v.takeaway]), ...Object.values(mediaCopy),
    ...Object.values(listenCopy), ...Object.values(quizFeedback), Lab.UI.again, Lab.UI.nextQ,
    pair('Full screen','全屏'), pair('Exit full screen','退出全屏'),
    busPick, busWaiting, ...Object.values(busGrids).flatMap(({note,value}) => [note,busAmount(value)]),
    ...Object.values(presets).flatMap(options => options.map(({label,power}) => pair(`${label.en} ${percent(power)}`,`${label.zh} ${percent(power)}`))),
    ...firstYearCuts.map(([name,cut]) => {
      const value = cut < .1 ? pair('<0.1','不到 0.1') : pair(number(cut),number(cut));
      return pair(`${name.en} · ${firstYearUnit.en} ${value.en}`,`${name.zh} · ${firstYearUnit.zh} ${value.zh}`);
    }),
    ...Array.from({length:21},(_,i) => pair(String(2030+i),String(2030+i))), pair('100','100'), pair('50','50'), pair('0','0')
  ];
  const spokenRows = texts => texts.flatMap(({en,zh})=>[[en,'en'],[zh,'zh']]);

  Lab.readAll(() => spokenRows(narration));
  Lab.readAll(() => $$('.climate-main > section').flatMap(readSection));
  Lab.readAll(() => Lab.blockTexts());
  Lab.readAll(() => ['city-emissions','city-budget','map-year','year-value','city-cut-0','city-cut-1','city-status',
    'project-effect','timeline-description','sun-angle-value','clouds-value','solar-power','wind-speed-value','pitch-value','wind-power','bus-meter-value',
    ...Object.keys(ledgerNames).map(key=>`ledger-value-${key}`)].map(id=>[$(`#${id}`).textContent,Lab.lang]));
  if (Lab.collectAll) {
    Lab.registerPool(spokenRows(quiz.flatMap(q=>[
      q.q,...q.options,q.explain,
      pair(`${quizFeedback.other.en} ${q.options[q.answer].en}`,`${quizFeedback.other.zh} ${q.options[q.answer].zh}`)
    ])));
    const scoreRows = Array.from({length:quiz.length+1},(_,score) => pair(
      Lab.UI.done.en.replace('{s}',score).replace('{t}',quiz.length),
      Lab.UI.done.zh.replace('{s}',score).replace('{t}',quiz.length)));
    const progressRows = quiz.map((_,i) => pair(
      Lab.UI.q.en.replace('{n}',i+1).replace('{t}',quiz.length),
      Lab.UI.q.zh.replace('{n}',i+1).replace('{t}',quiz.length)));
    Lab.registerPool(spokenRows([...scoreRows,...progressRows]));
  }
  Lab.ready(() => {
    // The shared catalog hides upcoming entries until the site's publish pass.
    const crumb = $('.lab-nav .crumb');
    if (crumb && !crumb.querySelector('.t')) {
      crumb.insertAdjacentHTML('beforeend','<span class="t">/ <span id="climate-topic-crumb"></span></span>');
    } else if (crumb) {
      const title = $('.t span',crumb);
      if (title) title.id='climate-topic-crumb';
    }
    const game = Lab.quiz($('#quiz'),quiz,{count:quiz.length});
    $('#quiz .explain').setAttribute('role','status');
    $('#quiz .qtext').tabIndex=-1;
    $('#quiz .qnext').type='button';
    const reset = document.createElement('button');
    reset.type='button';
    reset.id='quiz-reset';
    reset.className='ct-btn subtle';
    reset.onclick=() => { game.restart(); $('#quiz .qtext').focus(); };
    $('#quiz').append(reset);
    $('#quiz').addEventListener('click',event => {
      if (event.target.closest('.opt')) {
        updateQuizFeedback();
        focus('#quiz .qnext');
      }
      if (event.target.matches('.qnext')) { updateQuizFeedback(); focus('#quiz .qtext'); }
    });
    $$('.climate-main > section').forEach(section => {
      const button = document.createElement('button');
      button.type='button';
      button.dataset.sectionListen='';
      button.className='ct-btn subtle section-listen';
      button.onclick=() => listen(section,button);
      section.append(button);
    });
    Lab.onLang(() => { reading=undefined; });
    Lab.onLang(translateScene);
  });
})();
