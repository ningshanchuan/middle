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
      note:pair('Equipment catches some CO₂ in the exhaust. Capture uses energy. Underground storage needs monitoring.', '设备截留废气中的一部分 CO₂。捕集要耗能，地下储存也需要监测。') },
    { id:'park', mark:'♣', cost:1, start:2030, full:2050, name:pair('Park trees','公园种树'),
      note:pair('Trees take up CO₂ as they grow. They need land and care. Fire can release stored carbon.', '树木生长时吸收二氧化碳。种树要用地，也要养护。火灾可能使储存的碳重新释放。') }
  ];
  const projectById = Object.fromEntries(projects.map(project => [project.id, project]));
  const budget = 10;
  const target = 55;
  let chosen = new Set(['solar','wind']), year = 2042, lastProject = null, rejected = false;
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
    pick:pair('Try electric buses. Clean power can cut the CO₂ from charging them.', '试试换成电动公交。用更清洁的电充电，排放会更少。'),
    locked:pair('This project costs more than the tokens you have left. Remove another project to make room.', '剩下的建设币不够。可以先移除另一项工程，腾出预算。'),
    waiting:pair('Move the timeline forward to see this project start.', '把时间往后拨，看看工程何时开始。'),
    won:pair('★ Target reached. Your plan fits the budget.', '★ 达标了！你的方案也没有超出预算。'),
    next:pair('Try pairing clean power with electric buses or warmer walls.', '试试用清洁电力给公交充电，或给建筑加一层保温。')
  };
  const lessonTitle = pair('Climate Tech: Inventions That Cut Carbon','应对气候变化的新科技');
  const footerCopy = pair('Earth science · Climate, energy and the carbon cycle', '地球科学 · 气候、能源和碳循环');
  const ledgerNames = {
    grid:pair('Electricity generation','发电'), heating:pair('On-site heating fuel','建筑用燃料供暖'), transit:pair('Bus tailpipes','公交尾气'),
    industry:pair('Factory after capture','工厂排放（扣除捕集量）'), uptake:pair('CO₂ taken up by trees','树木吸收的二氧化碳'), net:pair('Annual net emissions','年净排放量')
  };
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
    const forecast = tr(`In 2050, the plan reaches ${unit(future)}.`, `到 2050 年，方案的年净排放量为 ${number(future)} 千吨。`);
    put('city-status', `${forecast} ${L(future <= target ? cityCopy.won : cityCopy.next)}`);
    const saved = annual.slice(0,year-2029).reduce((sum,value) => sum+100-value,0);
    const amount = number(Math.abs(saved));
    put('timeline-description', saved < 0
      ? tr(`Through ${year}, your plan adds ${amount} thousand tonnes compared with no upgrades.`, `到 ${year} 年，你的方案比维持现状多排放 ${amount} 千吨二氧化碳。`)
      : tr(`Through ${year}, your plan saves ${amount} thousand tonnes compared with no upgrades.`, `到 ${year} 年，你的方案比维持现状少排放 ${amount} 千吨二氧化碳。`));
    Object.keys(ledgerNames).forEach(key => {
      put(`ledger-label-${key}`, L(ledgerNames[key]));
      put(`ledger-value-${key}`, `${key === 'uptake' && current.uptake ? '−' : ''}${number(current[key])}`);
    });
    const art = $('#planArt');
    const dark = getComputedStyle(document.body).getPropertyValue('--ct-fill').trim() === '#77d5b6';
    ClimateArt.timeline(art.getContext('2d'),annual,year-2030,dark ? '#77d5b6' : '#17675b',dark ? '#b4d0c7' : '#597c73');
    queueArt();
  }

  const cityActions = {
    add:pair('In your plan.','已加入方案。'), remove:pair('Removed from your plan.','已移出方案。'),
    cut:(time,amount) => pair(`In ${time}, it saves ${amount} thousand tonnes.`,`${time} 年，该工程减排 ${amount} 千吨。`),
    raise:(time,amount) => pair(`In ${time}, it adds ${amount} thousand tonnes.`,`${time} 年，该工程增加排放 ${amount} 千吨。`)
  };
  const projectButtons = items => items.map(({id}) => `<button type="button" class="ct-btn" data-project="${id}"><span class="project-symbol" aria-hidden="true"></span><span class="project-name"></span><small></small></button>`).join('');
  const starterProject = ({id}) => ['solar','wind','bus','park'].includes(id);
  $('#projects').innerHTML = projectButtons(projects.filter(starterProject));
  $('#more-projects').innerHTML = projectButtons(projects.filter(project => !starterProject(project)));
  $('#ledger').innerHTML = Object.keys(ledgerNames).map(key => `<div><dt id="ledger-label-${key}"></dt><dd id="ledger-value-${key}"></dd></div>`).join('');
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
    chosen.clear(); year=2030; lastProject=null; rejected=false;
    updateCity();
  };

  // The slider changes the number of schematic rays absorbed, not a CO₂ measurement.
  const heatLevels = [pair('Lower','较低'), pair('Middle','中等'), pair('Higher','较高')];
  const heatCount = [
    pair('3 of 4 arrows reach space in this model.','图中 4 支箭头里有 3 支到达太空。'),
    pair('2 of 4 arrows reach space in this model.','图中 4 支箭头里有 2 支到达太空。'),
    pair('1 of 4 arrows reaches space in this model.','图中 4 支箭头里有 1 支到达太空。')
  ];
  const heatInput = $('#heat-level');
  function updateHeat() {
    const level = Number(heatInput.value);
    put('heat-value', L(heatLevels[level]));
    put('heat-count', L(heatCount[level]));
    heatInput.setAttribute('aria-valuetext', `${L(heatLevels[level])}. ${L(heatCount[level])}`);
    queueArt();
  }
  heatInput.oninput = updateHeat;

  const powerCopy = {
    idle:pair('Waiting for enough wind.','风速太低，风机还未启动。'),
    running:pair('Generating electricity.','正在发电。'),
    rated:pair('Full power. The controller limits the output.','已达满功率。控制系统限制输出。'),
    stopped:pair('Safety stop. Lower the wind speed to restart.','风太强，风机已停机保护。调低风速就能重启。')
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
  let solarPower, windPower;
  const angleInput = $('#sun-angle'), cloudInput = $('#clouds'), speedInput = $('#wind-speed'), pitchInput = $('#pitch');
  function rangeValue(input, id, unitText, spoken) {
    put(id, `${input.value}${unitText}`);
    input.setAttribute('aria-valuetext', spoken);
  }
  function updatePower() {
    const angle=+angleInput.value, cover=+cloudInput.value, speed=+speedInput.value, pitch=+pitchInput.value;
    solarPower = solarOutput(angle,cover);
    windPower = windOutputAt(speed,pitch);
    const sunOutput = percent(solarPower), windOutput = percent(windPower);
    rangeValue(angleInput,'sun-angle-value','°',tr(`${angle} degrees. Power ${sunOutput}.`,`${angle} 度，输出功率 ${sunOutput}。`));
    rangeValue(cloudInput,'clouds-value','%',tr(`${cover}% cloud cover. Power ${sunOutput}.`,`云量 ${cover}%，输出功率 ${sunOutput}。`));
    rangeValue(speedInput,'wind-speed-value',tr(' m/s',' 米/秒'),tr(`${speed} meters per second. Power ${windOutput}.`,`每秒 ${speed} 米，输出功率 ${windOutput}。`));
    rangeValue(pitchInput,'pitch-value','°',tr(`${pitch} degrees. Power ${windOutput}.`,`${pitch} 度，输出功率 ${windOutput}。`));
    put('solar-power',sunOutput); put('wind-power',windOutput);
    bar('solar-bar',solarPower); bar('wind-bar',windPower);
    put('wind-state', L(speed>=25 ? powerCopy.stopped : speed<=3 ? powerCopy.idle : windPower>=1 ? powerCopy.rated : powerCopy.running));
    queueArt();
  }
  [angleInput,cloudInput,speedInput,pitchInput].forEach(input => { input.oninput=updatePower; });
  $('#solar-reset').onclick = () => {
    angleInput.value=angleInput.defaultValue; cloudInput.value=cloudInput.defaultValue;
    updatePower();
  };
  $('#wind-reset').onclick = () => {
    speedInput.value=speedInput.defaultValue; pitchInput.value=pitchInput.defaultValue;
    updatePower();
  };

  // Selected NOAA Mauna Loa annual means, rounded to whole ppm for the exhibit.
  const records = [[1960,317],[1980,339],[2000,370],[2020,414]];
  const recordInput = $('#record-year');
  const recordAmount = value => pair(`${value} ppm`, `${value} ppm`);
  $('#record-bars').innerHTML = records.map(([year,value]) => `<li class="record-column">
    <span class="record-year">${year}</span>
    <span class="record-ppm">${value} ppm</span>
    <span class="record-bar" style="--height:${value/450*100}%" aria-hidden="true"></span>
  </li>`).join('');
  function updateEvidence() {
    const index = Number(recordInput.value);
    const [year,value] = records[index];
    $$('#record-bars .record-column').forEach((column,i) => {
      if (index === i) column.setAttribute('aria-current','true');
      else column.removeAttribute('aria-current');
    });
    put('record-year-value',year);
    put('record-value',L(recordAmount(value)));
    recordInput.setAttribute('aria-valuetext',tr(`${year}, ${value} parts per million`,`${year} 年，百万分之 ${value}`));
  }
  recordInput.oninput = updateEvidence;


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
  const busInput = $('#bus-grid');
  const busAmount = value => pair(`${value} g/km`,`${value} 克/公里`);
  function updateBus() {
    const value = Number(busInput.value);
    rangeValue(busInput,'bus-grid-value',tr(' g/kWh',' 克/千瓦时'),tr(`${value} grams per kilowatt-hour. ${value} grams per kilometer.`,`每千瓦时 ${value} 克，每公里 ${value} 克。`));
    put('bus-meter-value',L(busAmount(value)));
    bar('bus-bar',value / Number(busInput.max));
  }
  busInput.oninput = updateBus;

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
      explain:pair('Local quotes show what the school would pay for labor and materials. The global figures summarize how the cost of solar power changed around the world.', '当地报价列出这所学校需要付的人工费和材料费。全球数据反映的是各地光伏发电成本的总体变化。') }
  ];

  const artCanvases = ['cityArt','heatArt','solarArt','windArt'].map(id => document.getElementById(id));
  const artContexts = Object.fromEntries(artCanvases.map(canvas => [canvas.id,canvas.getContext('2d')]));
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const visible = new Set();
  const motionCopy = { pause:pair('Pause motion','暂停动画'), play:pair('Play motion','播放动画') };
  let frame=0, previous=0, elapsed=0, rotation=.4, paused=false;
  let drawnAngle=+angleInput.value, drawnCloud=+cloudInput.value, drawnSolar, drawnWind, drawnPitch=+pitchInput.value;
  function queueArt() {
    if (!frame && !document.hidden && visible.size) frame=requestAnimationFrame(drawVisible);
  }
  function drawVisible(now) {
    frame=0;
    const still=reducedMotion.matches || paused;
    const dt=Math.min(.04,(now-(previous || now))/1000);
    previous=now;
    if (!still) elapsed+=dt;
    const ease = still ? 1 : 1 - Math.exp(-dt * 16);
    const approach = (from,to) => from === undefined || Math.abs(from - to) < .005 ? to : from + ease * (to - from);
    if (visible.has('cityArt')) ClimateArt.city(artContexts.cityArt,current.progress,elapsed,still,rejected ? null : lastProject);
    if (visible.has('heatArt')) ClimateArt.heat(artContexts.heatArt,+heatInput.value,elapsed,still);
    if (visible.has('solarArt')) {
      drawnAngle=approach(drawnAngle,+angleInput.value);
      drawnCloud=approach(drawnCloud,+cloudInput.value);
      drawnSolar=approach(drawnSolar,solarPower);
      ClimateArt.solar(artContexts.solarArt,drawnAngle,drawnCloud,drawnSolar,elapsed,still);
    }
    if (visible.has('windArt')) {
      const speed=+speedInput.value;
      if (!still && speed>3 && speed<25) rotation+=dt*(.25+windPower*3.8);
      drawnWind=speed >= 25 ? 0 : approach(drawnWind,windPower);
      drawnPitch=approach(drawnPitch,+pitchInput.value);
      ClimateArt.wind(artContexts.windArt,speed,drawnPitch,drawnWind,rotation,elapsed,still);
    }
    if (!still) queueArt();
  }
  const artObserver = new IntersectionObserver(entries => {
    entries.forEach(({target,isIntersecting}) => isIntersecting ? visible.add(target.id) : visible.delete(target.id));
    queueArt();
  });
  artCanvases.forEach(canvas => artObserver.observe(canvas));
  $('#motion-toggle').onclick = () => {
    paused=!paused;
    updateMotion();
    queueArt();
  };
  function updateMotion() {
    show('motion-toggle',!reducedMotion.matches);
    put('motion-toggle',L(paused ? motionCopy.play : motionCopy.pause));
  }
  reducedMotion.addEventListener('change',() => { updateMotion(); queueArt(); });
  document.addEventListener('visibilitychange',queueArt);
  window.addEventListener('labtheme',updateCity);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change',updateCity);

  const mediaCopy = {
    photo:pair('Photo','图片'), source:pair('Source','来源'), watch:pair('Watch on YouTube','在 YouTube 上观看'),
    original:pair('DOE video page','美国能源部视频页'), video:pair('U.S. Department of Energy','美国能源部'),
    openPhoto:pair('Open the photo on Wikimedia Commons','在维基共享资源中打开图片'),
    play:pair('Open player','打开播放器'), close:pair('Close player','关闭播放器'),
    english:pair('English audio','英语原声'), takeaway:pair('What to look for','观看要点')
  };
  $('#bus-photos').innerHTML = photos.map(photo => `<figure class="lp-fig"><a class="lp-imgwrap" href="${photo.page}" target="_blank" rel="noopener"><img src="${photo.src}" loading="lazy" decoding="async" alt=""></a><figcaption><b></b><span class="bus-caption"></span><span class="lp-credit" data-noread><span class="credit-label"></span>${photo.credit} · <a href="https://creativecommons.org/licenses/by-sa/4.0/">${photo.license}</a> · <a class="credit-source" href="${photo.page}"></a></span></figcaption></figure>`).join('');
  $('#energy-videos').innerHTML = videos.map((video,i) => `<article class="video-card">
    <div class="video-cover"><span aria-hidden="true">${i ? '✦' : '☀'}</span><h3></h3><small></small></div>
    <div class="video-body"><button type="button" class="ct-btn primary" data-video="${i}" aria-expanded="false" aria-controls="video-frame-${i}"${location.protocol === 'file:' ? ' hidden' : ''}></button>
      <div class="video-frame" id="video-frame-${i}" hidden></div>
      <p class="video-prompt"></p><details class="ct-details video-takeaway"><summary></summary><p></p></details><span class="video-credit" data-noread></span>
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
    updateCity(); updateHeat(); updatePower(); updateEvidence(); updateBus(); updateMedia(); updateMotion();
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
  const readTargets = 'h1,h2,h3,p,figcaption,dt,dd,li,summary,button,label,.qtext,.qtext > [data-noread],.feedback,.explain,.metrics > div,.power-metric,.graph-unit,.city-plaque > span,.video-cover small,.choice-row > a,.source-links > a,.ct-readout';
  function plainText(el, readLive) {
    const copy = el.cloneNode(true);
    $$('rt,rp,.py,[aria-hidden="true"],[data-noread]',copy).forEach(node => node.remove());
    if (!readLive) $$('[data-read-live]',copy).forEach(node => node.remove());
    return copy.textContent.trim().replace(/\s+/g,' ');
  }
  function readSection(section, readLive = false) {
    return $$(readTargets,section).filter(el => !el.matches('[data-section-listen]') &&
      (readLive || !el.closest('[data-read-live]')) &&
      !el.closest('[aria-hidden="true"], [hidden]') && !el.parentElement.closest('[data-noread]') && el.getClientRects().length &&
      $$('details:not([open])',section).every(details => !details.contains(el) || details.firstElementChild.contains(el))).flatMap(el => {
      const units = el.matches('[data-noread]') || (!readLive && el.querySelector('[data-read-live]'))
        ? null : Lab.readUnits(el);
      if (units) return units.parts.map(line => [line,units.lang, !!(el.closest('[data-read-live]') || el.querySelector('[data-read-live]'))]);
      const line = plainText(el, readLive);
      return line ? [[line,Lab.lang, !!(el.closest('[data-read-live]') || el.querySelector('[data-read-live]'))]] : [];
    });
  }
  let reading;
  async function listen(section,button,readLive) {
    const wasReading = reading?.button === button;
    Lab.stopSpeech();
    if (reading) reading.button.textContent=L(listenCopy.start);
    reading=undefined;
    if (wasReading) return;
    const session = {button};
    reading=session;
    Lab.unhalt();
    button.textContent=L(listenCopy.stop);
    for (const [line,lang,live] of readSection(section, readLive)) {
      if (reading !== session) return;
      if (live) {
        const ok = await new Promise(resolve => speakLiveValue(line,{ lang, inner:true, onend:resolve }));
        if (!ok) break;
      } else {
        Lab.speak(line,{ lang, inner:true });
        await Lab.whenSpoken();
      }
      if (Lab.speechHalted()) break;
    }
    if (reading === session) {
      button.textContent=L(listenCopy.start);
      reading=undefined;
    }
  }
  const inlineTexts = $$('.climate-main [data-zh], .climate-hero [data-zh]').map(el => pair(el.dataset.en ?? el.textContent,el.dataset.zh));
  const navTexts = $$('.climate-main [data-nav]').map(el => pair(el.dataset.nav,el.dataset.navZh));
  const projectCosts = projects.map(project => pair(project.cost === 1 ? '1 token' : `${project.cost} tokens`,`${project.cost} 枚建设币`));
  const narration = [
    ...inlineTexts, ...navTexts, lessonTitle, footerCopy, ...projectCosts,
    ...projects.flatMap(p=>[p.name,p.note]), ...Object.values(ledgerNames), ...Object.values(cityCopy),
    cityActions.add, cityActions.remove, ...heatLevels, ...heatCount, ...Object.values(powerCopy),
    ...photos.flatMap(p=>[p.place,p]), ...videos.flatMap(v=>[v,v.kind,v.takeaway]),
    mediaCopy.watch, mediaCopy.original, mediaCopy.play, mediaCopy.close, mediaCopy.english, mediaCopy.takeaway,
    ...Object.values(motionCopy), ...Object.values(listenCopy), ...Object.values(quizFeedback), Lab.UI.again, Lab.UI.nextQ,
    pair('Full screen','全屏'), pair('Exit full screen','退出全屏'),
    ...records.map(([year,value]) => pair(`${year}, ${value} ppm`,`${year} 年，${value} ppm`)),
    ...Array.from({length:7},(_,i) => busAmount(100+i*50))
  ];
  const spokenRows = texts => texts.flatMap(({en,zh})=>[[en,'en'],[zh,'zh']]);

  Lab.readAll(() => spokenRows(narration));
  Lab.readAll(() => $$('.climate-hero, .climate-main > section').flatMap(section => readSection(section)));
  Lab.readAll(() => Lab.blockTexts());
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
      button.onclick=() => listen(section,button,true);
      section.append(button);
    });
    Lab.onLang(() => { reading=undefined; });
    Lab.onLang(translateScene);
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
