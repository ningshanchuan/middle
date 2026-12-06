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
  const focus = selector => $(selector).focus({ preventScroll:true });

  function prediction(attribute, testId, preview, test) {
    const state = { pick:null, tested:false };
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
    solar:pair('You picked the faster start. Solar roofs can replace fossil electricity as soon as they connect.', '你选中了起步更快的工程。屋顶光伏一并网，就能替代一部分化石燃料发电。'),
    park:pair('The young trees start small. Solar roofs cut more in the first year in Willow Bay.', '新种的树还很小。在柳湾市，第一年屋顶光伏减碳更多。'),
    pick:pair('Choose a project. Select it again to remove it.', '选一项工程。再选择一次，就能把它移除。'),
    locked:pair('This project costs more than the tokens you have left. Remove another project to make room.', '剩下的建设币不够。可以先移除另一项工程，腾出预算。'),
    waiting:pair('This project has no effect yet. Move the timeline forward to see when it starts.', '这项工程还没产生效果。把时间往后拨，看看它何时开始发挥作用。'),
    won:pair('★ Target reached. Your plan fits the budget.', '★ 达标了！你的方案也没有超出预算。'),
    almost:pair('Keep testing different combinations to reach the target.', '再试试不同的工程组合，向目标靠近。')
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
  $('#city-comparison').innerHTML = firstYearCuts.map((_,i) => `<div><strong id="city-cut-${i}"></strong><span></span></div>`).join('');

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
    show('city-start', !expanded);
    show('city-reveal', cityTry.tested);
    show('city-build', expanded);
    show('city-details', expanded);
    cityTry.render();
    put('city-guess-note', cityTry.tested ? L(cityCopy[cityTry.pick]) : '');
    firstYearCuts.forEach(([name,cut],i) => {
      put(`city-cut-${i}`,cut < .1 ? tr('<0.1','不到 0.1') : number(cut));
      $$('.comparison > div > span',$('#city-comparison'))[i].textContent = `${L(name)} · ${L(firstYearUnit)}`;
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
      const amount = cut < .1 ? tr('under 0.1','不到 0.1') : number(cut);
      effect = `${action} ${cut === 0 ? L(cityCopy.waiting) : tr(`In ${year}, this cuts ${amount} thousand tonnes CO₂ per year.`, `${year} 年，这项工程可使年净排放减少 ${amount} 千吨二氧化碳。`)}`;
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

  const cityActions = { add:pair('In your plan.','已加入方案。'), remove:pair('Removed from your plan.','已移出方案。') };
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
    square:pair('You found the brightest angle. Facing the light catches the most direct sunlight.', '你找到了最亮的角度。让电池板正对阳光，能接收到最多的直射光。'),
    tilted:pair('The tilted panel catches less direct light. Slide it to zero degrees and watch the lamp.', '斜放的电池板接到的直射光较少。把角度调到零度，看看灯有多亮。'),
    breeze:pair('The breeze turns the blades. Try 12 meters per second to see a brighter lamp.', '微风也能吹动叶片。试试每秒 12 米，看看灯会不会更亮。'),
    strong:pair('The stronger wind lights the lamp more brightly. Try an even higher speed.', '较强的风让灯更亮。再把风速往上调试试。'),
    idle:pair('Waiting for enough wind.','风还不够大，风机在等待。'),
    running:pair('Generating electricity.','正在发电。'),
    rated:pair('At rated power. The controller limits output.','已达额定功率。控制系统限制输出。'),
    stopped:pair('Safety stop. Lower wind speed to restart.','风太强，保护停机。调低风速就能重新启动。')
  };
  let lab = 'solar', solarPower = 0, windPower = 0;
  const angleInput = $('#sun-angle'), cloudInput = $('#clouds'), speedInput = $('#wind-speed'), pitchInput = $('#pitch');
  const solarTry = prediction('sun-guess','solar-test',() => {
    angleInput.value=60; cloudInput.value=0; updatePower();
  }, id => {
    angleInput.value=id==='square' ? 0 : 60;
    updatePower(); focus('#solar-note');
  });
  const windTry = prediction('wind-guess','wind-test',() => {
    speedInput.value=6; pitchInput.value=10; updatePower();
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
    const direct = Math.cos(angle*Math.PI/180);
    solarPower = solarTry.tested ? direct * (1-cover*.70/100) + .16 * cover/100 * (1-direct) : 0;
    const efficiency = Math.cos((pitch-10)*Math.PI/180) ** 2;
    const usableWind = Math.max(0,(speed**3-3**3)/(12**3-3**3));
    windPower = !windTry.tested || speed>=25 ? 0 : Math.min(1,usableWind*efficiency);
    presses('lab',lab); solarTry.render(); windTry.render();
    show('solar-panel',lab==='solar'); show('wind-panel',lab==='wind');
    show('solar-controls',solarTry.tested); show('wind-controls',windTry.tested);
    put('solar-note',L(powerCopy[solarTry.pick])); put('wind-note',L(powerCopy[windTry.pick]));
    const sunOutput = Math.round(solarPower*100), windOutput = Math.round(windPower*100);
    rangeValue(angleInput,'sun-angle-value','°',tr(`${angle} degrees. Power ${sunOutput}%.`,`${angle} 度，输出功率 ${sunOutput}%。`));
    rangeValue(cloudInput,'clouds-value','%',tr(`${cover}% cloud cover. Power ${sunOutput}%.`,`云量 ${cover}%，输出功率 ${sunOutput}%。`));
    rangeValue(speedInput,'wind-speed-value',' m/s',tr(`${speed} meters per second. Power ${windOutput}%.`,`每秒 ${speed} 米，输出功率 ${windOutput}%。`));
    rangeValue(pitchInput,'pitch-value','°',tr(`${pitch} degrees. Power ${windOutput}%.`,`${pitch} 度，输出功率 ${windOutput}%。`));
    put('solar-power',`${sunOutput}%`); put('wind-power',`${windOutput}%`);
    bar('solar-bar',solarPower); bar('wind-bar',windPower);
    put('wind-state', L(speed>=25 ? powerCopy.stopped : speed<=3 ? powerCopy.idle : windPower>=1 ? powerCopy.rated : powerCopy.running));
    requestArt();
  }
  bind('lab', id => { lab=id; updatePower(); });
  [angleInput,cloudInput,speedInput,pitchInput].forEach(input => { input.oninput=updatePower; });
  $('#solar-reset').onclick = () => {
    solarTry.reset(); angleInput.value=60; cloudInput.value=0;
    $$('#solar-controls details').forEach(details => { details.open=false; });
    updatePower(); $('[data-sun-guess]').focus();
  };
  $('#wind-reset').onclick = () => {
    windTry.reset(); speedInput.value=6; pitchInput.value=10;
    $('#wind-controls details').open=false; updatePower(); $('[data-wind-guess]').focus();
  };

  const claims = [
    { name:pair('Cheaper everywhere?','到处都更便宜？'), claim:pair('“Solar now costs 85% less in every town.”','“现在每个城镇的太阳能发电成本都降了 85%。”'),
      agree:pair('Check what that percentage measures. The report tracks a global cost trend.', '先看这个百分比指什么。报告讲的是全球成本变化。'),
      need:pair('Good catch. A global cost trend can hide big differences between towns.', '眼力不错。全球成本趋势会掩盖不同城镇之间的差异。'),
      stats:[['−85%',pair('solar PV','光伏发电')],['−55%',pair('wind power','风力发电')]],
      note:pair('These are global changes in cost per unit of electricity from 2010 to 2019. Local costs vary with sunlight, materials and labor.', '这是 2010 至 2019 年全球每单位发电成本的变化。当地的成本因光照、材料和人工而异。'),
      source:pair('IPCC · Figure SPM.3','IPCC · 图 SPM.3'), url:'https://www.ipcc.ch/report/ar6/wg3/downloads/report/IPCC_AR6_WGIII_SPM.pdf#page=15' },
    { name:pair('One winter or a trend?','一个冬天，还是长期趋势？'), claim:pair('“One snowy winter proves the planet stopped warming.”','“一个多雪的冬天就能证明地球停止变暖了。”'),
      agree:pair('Try a longer view. One winter describes local weather.', '把时间拉长试试。一个冬天只能反映当地的天气。'),
      need:pair('Good call. Compare long-term records from many places to test a global claim.', '判断得好。判断全球变化，要比较许多地方的长期记录。'),
      stats:[['317 → 414',pair('parts per million CO₂ at Mauna Loa, 1960 to 2020','1960 至 2020 年，冒纳罗亚观测站的二氧化碳浓度（百万分之一）')],['+1.1 °C',pair('global average, 2011–2020 vs. 1850–1900','2011 至 2020 年全球均温，相比 1850 至 1900 年')]],
      note:pair('Scientists compare records spanning decades. The IPCC estimates a rise of 0.95 to 1.20 °C.', '科学家会比较跨越几十年的记录。IPCC 估算的升温范围是 0.95 至 1.20 摄氏度。'),
      question:pair('What measurements could test whether the Sun has grown brighter?', '查哪些观测数据，可以检验太阳的辐射是否增强了？'),
      hint:pair('Compare satellite records of sunlight over many years. See if their trend matches the warming.', '比较卫星多年记录的太阳辐射强度。看看它的变化趋势是否与升温一致。'),
      source:pair('NOAA · Annual CO₂ record','美国国家海洋和大气管理局 · 二氧化碳年均记录'), url:'https://gml.noaa.gov/ccgg/trends/data.html',
      second:pair('IPCC · Observed warming','IPCC · 观测到的升温'), secondUrl:'https://www.ipcc.ch/site/assets/uploads/2023/03/Doc4_Approved_AR6_SYR_SPM.pdf#page=5' },
    { name:pair('Which power counts?','哪些电量算在内？'), claim:pair('“In 2025, 17% of U.S. electricity from large plants came from wind and solar.”','“2025 年，美国大型电站发出的电，有 17% 来自风电和光伏。”'),
      agree:pair('Yes. The claim names the country, year and type of generation.', '对了。这句话交代了国家、年份和统计范围。'),
      need:pair('Good instinct. The number matches when you count only large plants.', '查统计范围的思路很好。只算大型电站时，这个数字是对的。'),
      stats:[['17%',pair('large plants only','只算大型电站')],['19%',pair('including small solar','也算上小型光伏')]],
      note:pair('The agency counts plants rated at 1 megawatt or more as large. That’s about 1,000 one-kilowatt kettles running together. Adding small solar changes the share.', '该机构把装机容量至少 1 兆瓦的电站算作大型电站。这相当于 1,000 个功率为 1 千瓦的电水壶同时工作。算上小型光伏，占比会变。'),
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
          <div class="comparison" id="evidence-data-${i}">${item.stats.map(([value],j) => `<div><strong>${value}</strong><span id="evidence-stat-${i}-${j}"></span></div>`).join('')}</div>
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
      kind:pair('Solar video','光伏视频'), page:'https://www.energy.gov/cmei/education/articles/energy-101-solar-pv' },
    { yt:'EYYHfMCw-FI', en:'Look for the generator behind the blades.', zh:'找找叶片后面的发电机。',
      kind:pair('Wind video','风电视频'), page:'https://www.energy.gov/indianenergy/articles/energy-101-wind-turbines-2014-update' }
  ];
  const busCopy = {
    grid:pair('Exactly. More CO₂ per unit of electricity means more CO₂ per kilometer.', '对了。每度电对应的二氧化碳越多，公交每公里的排放量就越大。'),
    paint:pair('Paint helps you spot the bus. For CO₂, check how much electricity it uses and how it’s made.', '车身颜色能帮你认车。比排放要看用电量和发电方式。')
  };
  let busGuess=null;
  bind('bus', id => { busGuess=id; updateBus(); });
  function updateBus() {
    presses('bus',busGuess); show('bus-note',busGuess!==null); show('bus-example',busGuess!==null);
    put('bus-note',L(busCopy[busGuess]));
  }

  const quiz = [
    { q:pair('What happens when CO₂ absorbs infrared from the ground?','二氧化碳吸收地面发出的红外线后，会发生什么？'),
      options:[pair('It re-emits some infrared toward the ground.','它会朝地面方向重新发出一部分红外线。'),pair('It stops the Sun from shining.','它使太阳停止发光。'),pair('It turns infrared into new sunlight.','它把红外线变成新的阳光。')],answer:0,
      explain:pair('CO₂ re-emits infrared in many directions. Some goes back toward the ground.', '二氧化碳会朝各个方向重新发出红外线，其中一部分朝向地面。') },
    { q:pair('Which action puts new fossil carbon into the air as CO₂?','哪种活动会把化石燃料中的碳以二氧化碳的形式排入大气？'),
      options:[pair('Charging a calculator with sunlight','用太阳能给计算器供电'),pair('Burning natural gas to heat a building','烧天然气给楼房供暖'),pair('Growing a tree in a park','让公园里的树继续生长')],answer:1,
      explain:pair('Burning natural gas combines its carbon with oxygen. That produces CO₂.', '天然气燃烧时，其中的碳会和氧结合，生成二氧化碳。') },
    { q:pair('How does a solar cell make an electric current?','太阳能电池怎样产生电流？'),
      options:[pair('A tiny turbine spins in each cell.','每块电池里都有微型涡轮在转。'),pair('The glass stores sunlight as hot air.','玻璃把阳光存成热空气。'),pair('Light gives electrons energy to move.','光把能量传给电子，让电子可以移动。')],answer:2,
      explain:pair('A solar cell absorbs light. The energy lets electrons move through a circuit.', '太阳能电池吸收光能，使电子能够在电路中移动。') },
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
    { q:pair('A report says global solar costs fell. What helps estimate a local school’s project cost?','报告说全球光伏成本下降了。要估算当地学校安装光伏的费用，还要查什么？'),
      options:[pair('The color of the panels','电池板的颜色'),pair('A single global percentage','一个全球降幅百分比'),pair('Local quotes for the school roof','这所学校屋顶工程的当地报价')],answer:2,
      explain:pair('Local quotes include actual labor and materials. Global trends give context for the comparison.', '当地报价包含实际的人工费和材料费。全球趋势可以作为比较的背景。') }
  ];

  const artCanvases = ['cityArt','heatArt','solarArt','windArt'].map(id => document.getElementById(id));
  const artContexts = Object.fromEntries(artCanvases.map(canvas => [canvas.id,canvas.getContext('2d')]));
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const visible = new Set();
  let frame=0, previous=0, rotation=.4, animateUntil=0;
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
    if (visible.has('cityArt')) ClimateArt.city(artContexts.cityArt,current.progress,seconds,still);
    if (visible.has('heatArt')) ClimateArt.heat(artContexts.heatArt,gas==='high',seconds,still);
    if (visible.has('solarArt') && lab==='solar') ClimateArt.solar(artContexts.solarArt,+angleInput.value,+cloudInput.value,solarPower,seconds,still);
    if (visible.has('windArt') && lab==='wind') {
      const speed=windTry.tested ? +speedInput.value : 0, pitch=+pitchInput.value;
      if (!still && speed>3 && speed<25) rotation+=dt*(.25+windPower*3.8);
      ClimateArt.wind(artContexts.windArt,speed,pitch,windPower,rotation,seconds,still);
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
    english:pair('English video','英语视频')
  };
  $('#bus-photos').innerHTML = photos.map(photo => `<figure class="lp-fig"><a class="lp-imgwrap" href="${photo.page}" target="_blank" rel="noopener"><img src="${photo.src}" loading="lazy" decoding="async" alt=""></a><figcaption><b></b><span class="bus-caption"></span><span class="lp-credit"><span class="credit-label"></span>${photo.credit} · <a href="https://creativecommons.org/licenses/by-sa/4.0/">${photo.license}</a> · <a class="credit-source" href="${photo.page}"></a></span></figcaption></figure>`).join('');
  $('#energy-videos').innerHTML = videos.map((video,i) => `<article class="video-card">
    <div class="video-cover"><span aria-hidden="true">${i ? '✦' : '☀'}</span><h3></h3><small></small></div>
    <div class="video-body"><button type="button" class="ct-btn primary" data-video="${i}" aria-expanded="false" aria-controls="video-frame-${i}"></button>
      <div class="video-frame" id="video-frame-${i}" hidden></div>
      <p></p><span class="video-credit"></span>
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
      player.src = `https://www.youtube-nocookie.com/embed/${video.yt}?cc_load_policy=1&hl=${Lab.lang === 'zh' ? 'zh-CN' : 'en'}`;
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
      $('p',card).textContent=L(video);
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
    if (reset) reset.textContent=L(quizFeedback.reset);
  }
  const listenCopy = {
    start:pair('Listen to this section','朗读本节'),
    stop:pair('Stop reading','停止朗读')
  };
  const readTargets = 'h1,h2,h3,p,figcaption,dt,dd,li,summary,button,label,.qtext,.feedback,.explain,.metrics > div,.power-metric,.comparison > div,.range-ends,.city-plaque > span,.video-credit,.video-cover small,.choice-row > a,.ct-readout';
  function plainText(el) {
    const copy = el.cloneNode(true);
    $$('rt,rp,[aria-hidden="true"]',copy).forEach(node => node.remove());
    return copy.textContent.trim().replace(/\s+/g,' ');
  }
  function readSection(section) {
    return $$(readTargets,section).filter(el => !el.matches('[data-section-listen]') &&
      !el.closest('[aria-hidden="true"]') && el.getClientRects().length).flatMap(el => {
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
    ...Object.values(cityCopy), ...Object.values(cityActions), ...Object.values(heatCopy), ...Object.values(heatCount),
    ...Object.values(powerCopy), ...Object.values(busCopy), ...Object.values(evidenceChoices), evidenceReset,
    ...claims.flatMap(c=>[c.name,c.claim,c.agree,c.need,c.note,c.question,c.hint,c.source,c.second,...c.stats.map(([value,label])=>pair(`${value} ${label.en}`,`${value} ${label.zh}`))]).filter(Boolean),
    ...photos.flatMap(p=>[p.place,p,pair(`Photo: ${p.credit} · ${p.license}`,`图片：${p.credit} · ${p.license}`)]),
    ...videos.flatMap(v=>[v,v.kind]), ...Object.values(mediaCopy),
    ...Object.values(listenCopy), ...Object.values(quizFeedback), Lab.UI.again, Lab.UI.nextQ,
    ...['1 kWh','400 g','400 g/km'].map(value => pair(value,value))
  ];
  const spokenRows = texts => texts.flatMap(({en,zh})=>[[en,'en'],[zh,'zh']]);

  Lab.readAll(() => spokenRows(narration));
  Lab.readAll(() => $$('.climate-main > section').flatMap(readSection));
  Lab.readAll(() => ['city-emissions','city-budget','map-year','year-value','city-cut-0','city-cut-1','city-status',
    'project-effect','timeline-description','sun-angle-value','clouds-value','solar-power','wind-speed-value','pitch-value','wind-power',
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
      if (event.target.matches('.qnext')) $('#quiz .qtext').focus();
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
