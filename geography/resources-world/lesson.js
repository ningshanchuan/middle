(() => {
  'use strict';
  const {pair, sources, places, layers, products, media} = rwData;
  const $ = id => document.getElementById(id);
  const L = value => Lab.L(value);
  const rows = values => values.flatMap(value => [[value.en,'en'], [value.zh,'zh']]);
  const read = (...pieces) => Lab.speak(pieces.filter(Boolean).join(Lab.lang === 'zh' ? '。' : '. '));
  const numbered = x => x.toLocaleString('en-US', {maximumFractionDigits:2});
  const unit = x => pair(`${numbered(x)} ${x === 1 ? 'unit' : 'units'}`, `${numbered(x)} 份`);
  const units = x => L(unit(x));
  const pct = x => numbered(x) + '%';
  const set = (id, value) => { $(id).textContent = typeof value === 'object' ? L(value) : value; };
  const button = (className, key, action) => {
    const node = document.createElement('button');
    node.type = 'button';
    node.className = className;
    node.dataset.choice = key;
    node.addEventListener('click', action);
    return node;
  };
  const pressed = (node, active) => node.setAttribute('aria-pressed', String(active));
  function makeButtons(host, choices, action, kind = 'choice') {
    for (const key of Object.keys(choices)) {
      $(host).append(button(kind, key, () => action(key)));
    }
  }
  function updateButtons(host, choices, selected) {
    for (const node of $(host).children) {
      const key = node.dataset.choice;
      node.textContent = L(choices[key].name);
      pressed(node, key === selected);
    }
  }
  const svg = (tag, attrs) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg',tag);
    Object.entries(attrs).forEach(([key,value]) => node.setAttribute(key,value));
    return node;
  };
  const labels = {
    overview: pair('Materials converge in East Asia', '材料在东亚汇合'),
    overviewDetail: pair('A phone gathers materials from several regions. Pick a map layer or add a part below.',
      '一部手机用到来自多个地区的材料。试着切换图层，或在下方添加零件。'),
    carOverview: pair('Materials and energy for one car', '一辆车用到的材料和能源'),
    carOverviewDetail: pair('Mines, battery plants and power grids support an electric car. Light up the steps below to trace those links.',
      '电动汽车离不开矿山、电池厂和电网。点亮下方环节，看看它们怎样连在一起。'),
    breadOverview: pair('A loaf travels from field to table', '从麦田到餐桌'),
    breadOverviewDetail: pair('Wheat, water and energy help make a loaf. Try connecting each step in the bakery’s supply chain.',
      '小麦、水和能源经过不同环节，变成餐桌上的面包。试着连起面包供应链上的各个环节。'),
    pause: pair('Pause animations','暂停动画'),
    play: pair('Play animations','播放动画'),
    stepHint: pair('The map updates with each step.', '每点亮一个环节，地图就会跟着更新。'),
    assembled: pair('★ All three steps are connected', '★ 三个环节已连通'),
    energyNote: pair('Displayed shares are rounded. Bar widths are scaled to fit.',
      '显示的占比经过四舍五入。各色段按比例排满整条。'),
    energySource: pair('Source','能源'),
    farmFine: pair('Farms reach their target. The wetland still receives flow.',
      '农田达到用水目标，湿地也有水流入。'),
    farmLow: pair('Farms receive less than their target. Water stays in the river for the wetland.',
      '农田用水没有达到目标，河里仍有水流向湿地。'),
    wetLow: pair('Too little water reaches the wetland. Farm withdrawals stop in this model.',
      '湿地来水不足。模型中的农田停止取水。'),
    damCut: pair('The agreement reduced storage to send more water downstream.',
      '协议减少了上游蓄水，让更多水流向下游。'),
    dryLimit: pair('Even releasing all inflow falls short of the agreement’s target.',
      '即使把来水全部放出，也达不到协议的放水目标。'),
    stored: pair('Stored upstream', '上游蓄水'),
    farm: pair('Withdrawn by farms', '农田取水'),
    wet: pair('Flows to wetland', '流向湿地'),
    collected: pair('Collected', '收集到的材料'),
    recovered: pair('Recovered', '回收的材料'),
    gap: pair('Still needed', '还差多少'),
    gapDetail: pair('The remaining material could come from other recycled stock or new mining.',
      '剩余需求可由其他回收材料或新开采的原料补足。'),
    enlarge: pair('Enlarge photo', '放大照片'),
    playClip: pair('Play video', '播放视频'),
    pictureSource: pair('Photo source', '照片来源'),
    watch: pair('Watch on YouTube', '在 YouTube 观看'),
    fileVideo: pair('Open the video on YouTube to watch.', '请在 YouTube 上打开视频观看。'),
    imageError: pair('The photo could not be loaded. The source link is below.', '照片加载失败。可打开下方的来源链接。')
  };
  const layerMap = document.querySelector('.map-art');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let motion = !reduced.matches;
  let mapVisible = true;
  let product = 'phone';
  let layer = 'network';
  let activeStep = -1;
  let selectedPlace = null;
  let drawnPoints = [];
  let mapReadParts = [];
  const completed = Object.fromEntries(Object.keys(products).map(key => [key,new Set()]));
  let focusFuel = 2;
  let energyReadParts = [];
  let riverReadParts = [];
  let recycleReadParts = [];
  let recycleMode = 'battery';

  const project = ([lon,lat]) => [(lon+180)*2.5,(83-lat)*2.38+15];
  function routePath(from, to) {
    const [x,y] = project(places[from].coords);
    const [tx,ty] = project(places[to].coords);
    const rise = Math.min(112,Math.hypot(tx-x,ty-y)*.22);
    return `M ${x} ${y} Q ${(x+tx)/2} ${Math.max(4,Math.min(y,ty)-rise)} ${tx} ${ty}`;
  }
  function mapData() {
    if (layer !== 'network') {
      const entry = layers[layer];
      return {points:entry.points, arcs:entry.arcs.map(([from,to]) => ({from,to,color:entry.color}))};
    }
    const steps = products[product].steps;
    const showing = activeStep < 0 ? steps : [steps[activeStep]];
    const routes = showing.flatMap(step => step.arcs.map(([from,to]) => ({from,to,color:layers[step.layer].color})));
    return {
      points:[...new Set(showing.flatMap(step => step.points))],
      arcs:routes.filter(({from,to}, index) => routes.findIndex(route => route.from === from && route.to === to) === index)
    };
  }
  function drawRoutes(arcs) {
    const routeLayer = $('mapRoutes');
    routeLayer.replaceChildren();
    if (layer === 'network' && product === 'phone' && activeStep < 0) {
      const [x,y] = project(places.maker.coords);
      routeLayer.append(svg('circle',{cx:x,cy:y,r:53,fill:'url(#hubGlow)'}));
      routeLayer.append(svg('path',{d:`M${x} ${y}q24 6 53 46`,class:'map-mini-line'}));
      const device = svg('g',{transform:`translate(${x+36} ${y+44}) rotate(12)`,class:'atlas-phone'});
      device.append(svg('rect',{x:0,y:0,width:46,height:78,rx:9,class:'map-mini'}));
      device.append(svg('rect',{x:5,y:6,width:36,height:61,rx:5,fill:'url(#phoneScreen)'}));
      device.append(svg('path',{d:'M13 72h19M18 10h10',stroke:'#abf3ce','stroke-width':2,'stroke-linecap':'round'}));
      device.append(svg('path',{d:'M25 22l-12 18h11l-4 15 14-20H23z',fill:'#fff4bf'}));
      routeLayer.append(device);
    }
    arcs.forEach(({from,to,color},i) => {
      const path = routePath(from,to);
      const group = svg('g',{style:'--route:'+color});
      group.append(svg('path',{d:path,class:'map-arc'}));
      for (let dot = 0; dot < 2; dot++) {
        const spark = svg('circle',{r:dot ? 3 : 5,class:'map-spark', opacity:dot ? '.73' : '1'});
        const duration = 4 + i*.31;
        spark.append(svg('animateMotion',{path,dur:duration+'s',begin:(-duration*(dot*.51+.26+i*.09))+'s',repeatCount:'indefinite'}));
        group.append(spark);
      }
      routeLayer.append(group);
    });
    syncMotion();
  }
  function drawPoints(keys) {
    if (keys.join() !== drawnPoints.join()) {
      drawnPoints = keys;
      $('sites').replaceChildren();
      $('mapMarkers').replaceChildren();
      for (const [index,key] of keys.entries()) {
        const {role} = places[key];
        const hit = button('map-hit',key,()=>selectPlace(key));
        const markerNumber = document.createElement('span');
        markerNumber.textContent = index+1;
        markerNumber.setAttribute('aria-hidden','true');
        hit.classList.toggle('is-use',role === 'use');
        hit.append(markerNumber);
        $('mapMarkers').append(hit);
        const site = button('site-button'+(role === 'use' ? ' is-use' : ''),key,()=>selectPlace(key));
        const icon = document.createElement('i');
        icon.setAttribute('aria-hidden','true');
        icon.textContent = index+1;
        site.append(icon,document.createElement('span'));
        $('sites').append(site);
      }
    }
    $('mapDots').replaceChildren();
    for (const key of keys) {
      const place = places[key];
      const [x,y] = project(place.coords);
      const role = place.role;
      const attrs = {style:'--route:'+(role === 'use' ? '#a5efd1' : '#fbd28d'),class:'map-end'+(selectedPlace === key ? ' selected' : '')};
      const mark = role === 'use'
        ? svg('path',{...attrs,d:`M${x} ${y-8}l8 8 -8 8 -8 -8z`})
        : svg('circle',{...attrs,cx:x,cy:y,r:7});
      $('mapDots').append(mark);
    }
    for (const site of $('sites').children) {
      const key = site.dataset.choice;
      site.lastElementChild.textContent = L(places[key].name);
      pressed(site,key === selectedPlace);
    }
    for (const hit of $('mapMarkers').children) {
      const key = hit.dataset.choice;
      hit.setAttribute('aria-label',hit.textContent + '. ' + L(places[key].name));
      hit.title = L(places[key].name);
      pressed(hit,key === selectedPlace);
    }
    placeHits();
  }
  function placeHits() {
    const stage = layerMap.parentElement;
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (!width || !height) return;
    const used = [];
    const inset = 23;
    $('mapLeaders').replaceChildren();
    for (const hit of $('mapMarkers').children) {
      const [mapX,mapY] = project(places[hit.dataset.choice].coords);
      const x = mapX * width/900;
      const y = mapY * height/365;
      const bound = (value, extent) => Math.max(inset, Math.min(extent-inset, value));
      // Keep full button boxes apart, then attach each displaced pin to its true location.
      const candidates = [[bound(x,width),bound(y,height)]];
      for (let dy=inset; dy<height-inset+1; dy+=45) {
        for (let dx=inset; dx<width-inset+1; dx+=45) candidates.push([dx,dy]);
      }
      const available = candidates.filter(([dx,dy])=>used.every(([px,py])=>Math.abs(dx-px)>=44 || Math.abs(dy-py)>=44));
      let best = available[0] || candidates[0];
      for (const candidate of available) {
        if (Math.hypot(candidate[0]-x,candidate[1]-y) < Math.hypot(best[0]-x,best[1]-y)) best = candidate;
      }
      used.push(best);
      hit.style.left = best[0]/width*100+'%';
      hit.style.top = best[1]/height*100+'%';
      if (Math.hypot(best[0]-x,best[1]-y) > 8) {
        $('mapLeaders').append(svg('line',{x1:mapX,y1:mapY,x2:best[0]*900/width,y2:best[1]*365/height,class:'map-leader'}));
      }
    }
  }
  new ResizeObserver(placeHits).observe(layerMap.parentElement);
  function renderMap(rebuildRoutes = true) {
    const {points,arcs} = mapData();
    if (!points.includes(selectedPlace)) selectedPlace = null;
    if (rebuildRoutes) drawRoutes(arcs);
    drawPoints(points);
    const place = places[selectedPlace];
    const step = layer === 'network' && products[product].steps[activeStep];
    const introduction = {
      phone:[labels.overview,labels.overviewDetail],
      car:[labels.carOverview,labels.carOverviewDetail],
      bread:[labels.breadOverview,labels.breadOverviewDetail]
    }[product];
    const name = place?.name || step?.name || (layer === 'network' ? introduction[0] : layers[layer].name);
    const detail = place?.detail || step?.detail || introduction[1];
    const source = sources[place?.source || (step ? places[step.points[0]].source : 'naturalEarth')];
    const moreSource = sources[place?.moreSource];
    set('mapTitle',name);
    set('mapDetail',detail);
    set('mapSource',source);
    $('mapSource').href = source.url;
    $('mapMoreSource').hidden = !moreSource;
    if (moreSource) {
      set('mapMoreSource',moreSource);
      $('mapMoreSource').href = moreSource.url;
    }
    mapReadParts = [L(name),L(detail),L(source),moreSource && L(moreSource)].filter(Boolean);
    updateButtons('layers',layers,layer);
  }
  function selectPlace(key) {
    selectedPlace = key;
    renderMap(false);
  }
  function chooseLayer(key) {
    layer = key;
    if (key === 'network') activeStep = -1;
    selectedPlace = key === 'network' ? null : layers[key].points[0];
    renderMap();
    renderBuild();
  }
  function syncMotion() {
    const active = motion && !document.hidden;
    document.body.classList.toggle('rw-paused',!active);
    if (active && mapVisible) layerMap.unpauseAnimations();
    else layerMap.pauseAnimations();
    set('motion',motion?labels.pause:labels.play);
  }
  $('motion').addEventListener('click',()=>{
    motion = !motion;
    syncMotion();
  });
  reduced.addEventListener('change',event=>{
    motion = !event.matches;
    syncMotion();
  });
  document.addEventListener('visibilitychange',syncMotion);
  if ('IntersectionObserver' in window) {
    const view = new IntersectionObserver(entries=>{
      for (const entry of entries) {
        if (entry.target === layerMap) {
          mapVisible = entry.isIntersecting;
          syncMotion();
        } else {
          entry.target.classList.toggle('in-view',entry.isIntersecting);
        }
      }
    });
    for (const el of [layerMap, ...document.querySelectorAll('.exhibit')]) view.observe(el);
  } else {
    for (const exhibit of document.querySelectorAll('.exhibit')) exhibit.classList.add('in-view');
  }

  const objects = {
    phone: `<rect class="object-frame" x="47" y="8" width="66" height="103" rx="12"/>
      <rect class="object-part" data-part="0" x="59" y="42" width="42" height="45" rx="5"/>
      <path class="object-part" data-part="1" d="M65 30h30v14H65z"/>
      <rect class="object-part" data-part="2" x="65" y="91" width="30" height="10" rx="4"/>
      <path class="object-detail" d="M75 65h10m-5-5v10m-7 25h14"/>`,
    car: `<path class="object-frame" d="M18 76v-15l18-8 17-24h54l23 23 12 11v13z"/>
      <path class="object-part" data-part="2" d="M48 52l11-15h42l15 15z"/>
      <rect class="object-part" data-part="0" x="51" y="59" width="60" height="15" rx="4"/>
      <circle class="object-part" data-part="1" cx="42" cy="78" r="11"/>
      <circle class="object-part" data-part="1" cx="119" cy="78" r="11"/>
      <path class="object-detail" d="M76 64h9m-4-3v6"/>`,
    bread: `<path class="object-frame" d="M24 68q0-25 26-30l53-2q29 0 32 26l-5 23q-1 7-12 7H44q-20-2-20-24z"/>
      <path class="object-part" data-part="0" d="M38 66q10-20 22-15-3 15-22 15z"/>
      <path class="object-part" data-part="1" d="M63 67q10-21 22-15-3 15-22 15z"/>
      <path class="object-part" data-part="2" d="M87 67q10-22 23-16-3 15-23 16z"/>
      <path class="object-detail" d="M43 78q31 5 65-2"/>`
  };
  function chooseProduct(key) {
    product = key;
    layer = 'network';
    activeStep = -1;
    selectedPlace = null;
    drawObject();
    renderBuild();
    renderMap();
  }
  function chooseStep(index) {
    completed[product].add(index);
    activeStep = index;
    layer = 'network';
    selectedPlace = null;
    renderBuild();
    renderMap();
  }
  function drawObject() {
    $('buildObject').innerHTML = `<svg viewBox="0 0 160 118" aria-hidden="true">${objects[product]}</svg>`;
  }
  const buildCount = count => pair(
    `${count} of 3 steps connected`,`已连通 ${count} 个环节，共 3 个`);
  function renderBuild() {
    const done = completed[product];
    updateButtons('products',products,product);
    for (const node of $('buildSteps').children) {
      const index = Number(node.dataset.choice);
      node.firstElementChild.textContent = done.has(index) ? '✓' : '○';
      node.lastElementChild.textContent = L(products[product].steps[index].name);
      pressed(node,layer === 'network' && index === activeStep);
      node.setAttribute('aria-label', L(products[product].steps[index].name) + (done.has(index) ? (Lab.lang === 'zh' ? '，已连通' : ', connected') : ''));
    }
    for (const part of $('buildObject').querySelectorAll('[data-part]')) {
      const index = Number(part.dataset.part);
      part.classList.toggle('done',done.has(index));
      part.classList.toggle('active',layer === 'network' && index === activeStep);
    }
    set('buildProgress',done.size === 3 ? labels.assembled : buildCount(done.size));
    set('stepDetail',(layer === 'network' && products[product].steps[activeStep]?.detail) || labels.stepHint);
  }
  makeButtons('products',products,chooseProduct);
  makeButtons('layers',layers,chooseLayer);
  $('wholeNetwork').addEventListener('click',()=>chooseLayer('network'));
  for (let index=0; index<3; index++) {
    const node = button('build-step',String(index),()=>chooseStep(index));
    const icon = document.createElement('span');
    icon.className = 'step-icon';
    icon.setAttribute('aria-hidden','true');
    node.append(icon,document.createElement('span'));
    $('buildSteps').append(node);
  }
  drawObject();
  $('mapSpeak').addEventListener('click',()=>read(...mapReadParts));

  const fuels = [
    {name:pair('Oil','石油'),color:'#e0a063'},
    {name:pair('Natural gas','天然气'),color:'#7bbbea'},
    {name:pair('Coal','煤'),color:'#a4aadd'},
    {name:pair('Nuclear','核能'),color:'#de9ab9'},
    {name:pair('Hydropower','水能'),color:'#52b7ba'},
    {name:pair('Wind + solar','风能和太阳能'),color:'#a5e99f'},
    {name:pair('Other renewables','其他可再生能源'),color:'#efe2a0'}
  ];
  const regions = {world:pair('World','全球'),china:pair('China','中国'),us:pair('United States','美国')};
  const energyRows = {};
  const energyHead = $('energyTable').tHead.rows[0];
  for (const term of [labels.energySource,...Object.values(regions)]) {
    const cell = document.createElement('th');
    cell.scope = 'col';
    cell.textContent = L(term);
    energyHead.append(cell);
  }
  const energyCells = fuels.map(() => {
    const row = $('energyTable').tBodies[0].insertRow();
    const name = document.createElement('th');
    name.scope = 'row';
    row.append(name);
    return [name,...Object.keys(regions).map(()=>row.insertCell())];
  });
  for (const region of Object.keys(regions)) {
    const row = document.createElement('div');
    row.className = 'energy-row';
    row.innerHTML = '<div class="energy-name"><span></span><output class="energy-value"></output></div><div class="energy-stack" aria-hidden="true"></div>';
    const stack = row.lastElementChild;
    const segments = fuels.map(fuel=>{
      const item = document.createElement('span');
      item.className = 'energy-segment';
      item.style.setProperty('--swatch',fuel.color);
      stack.append(item);
      return item;
    });
    energyRows[region] = {name:row.querySelector('.energy-name span'),value:row.querySelector('output'),segments};
    $('energyBars').append(row);
  }
  fuels.forEach((fuel,index)=>{
    const node = button('choice energy-choice',index,()=>{
      focusFuel = index;
      renderEnergy();
    });
    node.style.setProperty('--swatch',fuel.color);
    const icon = document.createElement('i');
    icon.setAttribute('aria-hidden','true');
    node.append(icon,document.createElement('span'));
    $('energyChoices').append(node);
  });
  function energyHeadline(fuel,year) {
    return pair(`${fuel.en} share in ${year}`,`${year} 年${fuel.zh}占比`);
  }
  function energyCaption(year) {
    return pair(`Primary energy shares in ${year}`,`${year} 年一次能源占比`);
  }
  function renderEnergy() {
    const year = Number($('year').value);
    set('yearOut',year);
    set('energyCaption',energyCaption(year));
    const headline = energyHeadline(fuels[focusFuel].name,year);
    energyReadParts = [L(headline)];
    const summary = [];
    [labels.energySource,...Object.values(regions)].forEach((term,index)=>{
      energyHead.cells[index].textContent = L(term);
    });
    for (const [column,[region, entry]] of Object.entries(energyRows).entries()) {
      const shares = rwEnergy[region][year-2000];
      const total = shares.reduce((sum,value)=>sum+value,0);
      entry.name.textContent = L(regions[region]);
      entry.value.textContent = pct(shares[focusFuel]);
      const comparison = entry.name.textContent + ' ' + entry.value.textContent;
      summary.push(comparison);
      energyReadParts.push(comparison);
      entry.segments.forEach((segment,index)=>{
        segment.style.setProperty('--share',shares[index]/total*100 + '%');
        segment.classList.toggle('faint',index !== focusFuel);
        segment.classList.toggle('focus',index === focusFuel);
        energyCells[index][column+1].textContent = pct(shares[index]);
      });
    }
    for (const node of $('energyChoices').children) {
      const index = Number(node.dataset.choice);
      node.lastElementChild.textContent = L(fuels[index].name);
      energyCells[index][0].textContent = L(fuels[index].name);
      energyCells[index][0].parentElement.classList.toggle('selected-fuel',index === focusFuel);
      pressed(node,index === focusFuel);
    }
    set('energySummary',[L(headline),...summary].join(' · '));
    energyReadParts.push(L(labels.energyNote));
  }
  $('year').addEventListener('input',renderEnergy);
  $('energySpeak').addEventListener('click',()=>read(...energyReadParts));

  const waterLabels = [labels.stored,labels.farm,labels.wet];
  for (let i=0; i<waterLabels.length; i++) {
    const node = document.createElement('div');
    const name = document.createElement('dt');
    const value = document.createElement('dd');
    node.append(name,value);
    $('waterTotals').append(node);
  }
  function drawFlow(id, amount) {
    $(id).style.setProperty('--water-width',amount ? 3 + amount*.22 : 0);
    $(id).style.setProperty('--water-opacity',amount ? Math.min(1,.4 + amount/70) : 0);
  }
  function renderRiver() {
    const inflow = Number($('rain').value);
    const request = Number($('hold').value);
    const agreement = $('agreement').checked;
    const stored = Math.min(request,agreement ? Math.max(0,inflow-40) : inflow);
    const released = inflow - stored;
    const farm = Math.max(0,Math.min(40,released-15));
    const wet = released-farm;
    set('rainOut',units(inflow));
    set('holdOut',units(request));
    $('rain').setAttribute('aria-valuetext',units(inflow));
    $('hold').setAttribute('aria-valuetext',units(request));
    $('reservoir').style.transform = `scale(${.35+stored/108},${.4+stored/119})`;
    $('reservoir').style.opacity = stored ? .35 + stored/110 : 0;
    drawFlow('releaseFlow',released);
    drawFlow('farmFlow',farm);
    drawFlow('wetFlow',wet);
    $('farmFields').style.opacity = .2+farm/50;
    const water = [stored,farm,wet];
    riverReadParts = [];
    [...$('waterTotals').children].forEach((node,index)=>{
      const label = L(waterLabels[index]);
      const amount = units(water[index]);
      node.firstElementChild.textContent = label;
      node.lastElementChild.textContent = amount;
      riverReadParts.push(label+' '+amount);
    });
    const outcome = L(wet<15 ? labels.wetLow : farm<40 ? labels.farmLow : labels.farmFine);
    const rule = agreement && inflow < 40 ? labels.dryLimit : agreement && stored < Math.min(request,inflow) ? labels.damCut : null;
    const text = rule ? L(rule)+' '+outcome : outcome;
    set('riverSummary',text);
    riverReadParts.push(text);
  }
  for (const id of ['rain','hold','agreement']) $(id).addEventListener('input',renderRiver);
  $('riverSpeak').addEventListener('click',()=>read(...riverReadParts));

  const recycleModes = {
    battery:{name:pair('Lithium from batteries','电池中的锂'), old:100, demand:140,
      context:pair('In this model, old batteries hold 100 lithium units. New batteries need 140.',
        '模型起始数据：旧电池中有 100 份锂，新电池需要 140 份。')},
    magnets:{name:pair('Rare earths from magnets','磁体中的稀土'), old:100, demand:120,
      context:pair('In this model, old magnets hold 100 rare-earth units. New magnets need 120.',
        '模型起始数据：旧磁体中有 100 份稀土，新磁体需要 120 份。')}
  };
  makeButtons('recycleModes',recycleModes,key=>{
    recycleMode = key;
    renderRecycle();
  });
  function renderRecycle() {
    const mode = recycleModes[recycleMode];
    const collected = Number($('collect').value);
    const yieldRate = Number($('recover').value);
    const recovered = Number((mode.old*collected*yieldRate/10000).toFixed(2));
    const gap = Number((mode.demand-recovered).toFixed(2));
    set('collectOut',pct(collected));
    set('recoverOut',pct(yieldRate));
    $('collect').setAttribute('aria-valuetext',pct(collected));
    $('recover').setAttribute('aria-valuetext',pct(yieldRate));
    set('recovered',numbered(recovered));
    set('collectedAmount',units(collected));
    set('recoveredAmount',units(recovered));
    set('gapAmount',units(gap));
    $('loopCollected').style.opacity = collected/100;
    $('loopRecovered').style.opacity = recovered/100;
    $('recycleFill').style.width = recovered/mode.demand*100+'%';
    set('recycleContext',mode.context);
    recycleReadParts = [
      L(mode.context), L(labels.collected)+' '+units(collected), L(labels.recovered)+' '+units(recovered),
      L(labels.gap)+' '+units(gap), L(labels.gapDetail)
    ];
    updateButtons('recycleModes',recycleModes,recycleMode);
  }
  for (const id of ['collect','recover']) $(id).addEventListener('input',renderRecycle);
  $('recycleSpeak').addEventListener('click',()=>read(...recycleReadParts));

  const viewer = $('mediaViewer');
  const mediaCards = [];
  let openMedia = null;
  let openedBy = null;
  const mediaURL = item => item.page || 'https://www.youtube.com/watch?v=' + item.yt;
  const credit = item => [L(item.credit), item.license && L(item.license)].filter(Boolean).join(' · ');
  function showMedia(item, opener) {
    openMedia = item;
    openedBy = opener;
    const host = $('viewerMedia');
    if (item.src) {
      const image = new Image();
      image.addEventListener('error',()=>{
        image.hidden = true;
        host.textContent = L(labels.imageError);
      });
      host.append(image);
      image.src = item.src;
    } else if (location.protocol === 'file:') {
      host.textContent = L(labels.fileVideo);
    } else {
      const iframe = document.createElement('iframe');
      const url = new URL('https://www.youtube-nocookie.com/embed/' + item.yt);
      url.searchParams.set('hl',Lab.lang === 'zh' ? 'zh-CN' : 'en');
      url.searchParams.set('cc_load_policy','1');
      url.searchParams.set('cc_lang_pref',Lab.lang === 'zh' ? 'zh' : 'en');
      iframe.src = url.href;
      iframe.allow = 'encrypted-media; picture-in-picture; fullscreen';
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      host.append(iframe);
    }
    $('viewerSource').href = mediaURL(item);
    renderViewer();
    viewer.showModal();
    viewer.querySelector('button').focus();
  }
  function renderViewer() {
    if (!openMedia) return;
    set('viewerTitle',openMedia);
    set('viewerCredit',credit(openMedia));
    set('viewerDetail',openMedia.detail);
    set('viewerSource',openMedia.src ? labels.pictureSource : labels.watch);
    const embed = $('viewerMedia').firstElementChild;
    if (embed?.tagName === 'IMG') embed.alt = L(openMedia);
    else if (embed) embed.title = L(openMedia);
    else if (!openMedia.src) $('viewerMedia').textContent = L(labels.fileVideo);
    else if ($('viewerMedia').textContent) $('viewerMedia').textContent = L(labels.imageError);
  }
  viewer.addEventListener('close',()=>{
    $('viewerMedia').replaceChildren();
    openMedia = null;
    openedBy?.focus();
    openedBy = null;
  });
  function addMediaCard(id,item,index) {
    const card = document.createElement(item.src ? 'figure' : 'article');
    card.className = 'card field-card';
    const opener = button(item.src ? 'photo-opener' : 'choice video-opener',index,()=>showMedia(item,opener));
    const caption = document.createElement(item.src ? 'figcaption' : 'div');
    const title = document.createElement('h3');
    const description = document.createElement('p');
    const attribution = document.createElement('small');
    const source = document.createElement('a');
    source.className = 'media-link';
    source.href = mediaURL(item);
    source.target = '_blank';
    source.rel = 'noopener';
    caption.append(title,description,attribution);
    if (item.src) {
      const image = new Image();
      image.alt = '';
      image.loading = 'lazy';
      image.decoding = 'async';
      image.src = item.src;
      const badge = document.createElement('span');
      opener.append(image,badge);
      card.append(opener,caption);
    } else {
      const actions = document.createElement('div');
      actions.className = 'video-actions';
      actions.append(opener,source);
      caption.append(actions);
      card.append(caption);
    }
    if (item.src) caption.append(source);
    $(id).append(card);
    mediaCards.push({item,opener,title,description,attribution,source});
  }
  media.photos.forEach((item,index)=>addMediaCard('fieldGallery',item,index));
  media.videos.forEach((item,index)=>addMediaCard('fieldVideos',item,index));
  function renderMedia() {
    for (const {item,opener,title,description,attribution,source} of mediaCards) {
      const action = item.src ? labels.enlarge : labels.playClip;
      (item.src ? opener.lastElementChild : opener).textContent = L(action);
      opener.setAttribute('aria-label',L(action)+' · '+L(item));
      title.textContent = L(item);
      description.textContent = L(item.detail);
      attribution.textContent = credit(item);
      source.textContent = L(item.src ? labels.pictureSource : labels.watch);
    }
    renderViewer();
  }

  const q = (question, correct, distractors, explain) => ({q:question,options:[correct,...distractors],answer:0,explain});
  const quiz = [
    q(pair('Why is lithium-rich brine found in the Atacama basin?', '为什么阿塔卡马盐湖盆地有富含锂的盐水？'),
      pair('Evaporation in the dry basin helped concentrate lithium.', '干旱盆地中的蒸发让锂逐渐富集。'),
      [pair('Seasonal rain added fresh water and made the brine more concentrated.', '季节性降雨补充了淡水，让盐水变得更浓。'),pair('Lithium forms whenever water evaporates.', '只要有水蒸发，就会形成锂。'),pair('All groundwater carries about the same amount of lithium.', '各地地下水的锂含量都差不多。')],
      pair('Salts can build up where water evaporates over time. Rock chemistry and water movement also vary from place to place.', '水分长期蒸发，盐类物质会积累。各地岩石成分与水的流动情况也不同。')),
    q(pair('A country mines lithium and a second country refines it. What does this show?', '一个国家开采锂，另一个国家加工锂。这说明了什么？'),
      pair('Different parts of one supply chain can be in different places.', '同一条供应链的不同环节可以分布在不同地方。'),
      [pair('Refineries must be built right beside mines.', '加工厂必须建在矿山旁边。'),pair('Both countries must have similar lithium deposits.', '两国一定都有类似的锂矿床。'),pair('The country with the refinery must mine more lithium.', '有加工厂的国家一定开采了更多的锂。')],
      pair('Geology influences mine locations. Skills, power and transport also affect where refining happens.', '地质条件影响矿山的位置，技术、能源和交通也影响加工厂的选址。')),
    q(pair('One refinery supplies several battery makers. Which change reduces their risk if it stops?', '一家加工厂给多家电池厂供货。哪种做法能降低它停产带来的风险？'),
      pair('Qualify additional suppliers and keep backup stocks.', '提前核查备用供应商，并保留一定库存。'),
      [pair('Use the same refinery for every design.', '所有型号都用同一家加工厂供货。'),pair('Eliminate stocks of processed material.', '取消加工材料的库存。'),pair('Buy from one company at the same plant.', '改从同一家工厂的一家公司采购。')],
      pair('Extra suppliers and stock can cover some gaps. Each new supplier still needs checks on quality and working conditions.', '备用供应商和库存能弥补部分缺口。增加供应商时，仍要核查质量和劳动条件。')),
    q(pair('An electric car uses a lithium iron phosphate battery. Which material does its cathode need?', '一辆电动汽车用磷酸铁锂电池。它的正极需要哪种材料？'),
      pair('Lithium', '锂'),
      [pair('Cobalt', '钴'),pair('Crude oil', '原油'),pair('Neodymium', '钕')],
      pair('Lithium iron phosphate cathodes use lithium and contain no cobalt. Different battery designs can change which minerals are needed.', '磷酸铁锂正极含锂、不含钴。电池设计不同，所需矿产也会变化。')),
    q(pair('Coal’s share of energy falls. Can the amount of coal used still rise?', '煤占能源供应的比例下降，煤的用量还有可能上升吗？'),
      pair('Yes, if total energy supply grows enough.', '有可能，只要能源供应总量增长得足够多。'),
      [pair('Only when the amount of oil stays the same.', '只有石油用量不变时才有可能。'),pair('No, a smaller share always means less fuel.', '没有可能，占比降低就表示用量减少。'),pair('Only if coal’s share reaches 100%.', '只有煤的占比达到 100% 才有可能。')],
      pair('Ten percent of 200 units is 20. Fifteen percent of 100 units is 15. The smaller share can represent more energy.', '200 份的 10% 是 20 份，100 份的 15% 是 15 份。占比较小，实际用量仍可能更大。')),
    q(pair('In the river model, 70 units arrive and the dam seeks to store 40. What does the agreement change?', '河流模型中，来水 70 份，计划蓄水 40 份。启用协议后会怎样？'),
      pair('The dam stores 30 and releases 40 downstream.', '水坝蓄水 30 份，向下游放水 40 份。'),
      [pair('The dam stores 40 and releases 40 downstream.', '水坝蓄水 40 份，向下游放水 40 份。'),pair('The dam stores 70 and releases nothing.', '水坝蓄水 70 份，不向下游放水。'),pair('The dam releases only 15 units.', '水坝只向下游放水 15 份。')],
      pair('The agreement seeks a release of at least 40 units. The model divides 70 into 30 stored and 40 released.', '协议要求尽量放出至少 40 份水。在这个模型里，70 份来水分成 30 份蓄水和 40 份放水。')),
    q(pair('A drought cuts a wheat harvest. Which response can protect food security?', '干旱造成小麦减产。哪种做法有助于保障粮食安全？'),
      pair('Use grain reserves and buy from several reliable sources.', '动用粮食储备，并从多个可靠来源采购。'),
      [pair('Empty reserves before the next harvest comes in.', '在下一季收获前清空储备。'),pair('Choose one supplier in the same drought region.', '只找旱区里的一家供应商。'),pair('Stop tracking whether households can afford bread.', '停止了解家庭能否负担面包价格。')],
      pair('Reserves help bridge a shortfall. Diverse sources reduce dependence on one harvest. People also need to afford food.', '储备可以缓解短缺，多个来源可以减少对单一产区收成的依赖。人们还得买得起食物。')),
    q(pair('Old batteries contain 100 units of lithium. You collect 70% and recover 80% of what you collect. How much returns?', '旧电池含锂 100 份。先收集 70%，再回收其中的 80%，能得到多少份锂？'),
      pair('56 units', '56 份'),
      [pair('70 units', '70 份'),pair('80 units', '80 份'),pair('84 units', '84 份')],
      pair('Collection brings in 70 units. Recovering eight tenths of 70 returns 56 units.', '收集环节得到 70 份。回收这 70 份的十分之八，可以得到 56 份。')),
    q(pair('Satellite images show more evaporation ponds. What helps check the effect on nearby wetlands?', '卫星图像显示蒸发池变多了。怎样判断附近湿地是否受到影响？'),
      pair('Track water levels and water quality over time.', '持续监测水位和水质。'),
      [pair('Count how many phones come in one shipment.', '数一数一批货里有多少部手机。'),pair('Read the color of one pond once.', '只看一次其中一个池塘的颜色。'),pair('Use an oil production chart.', '查看石油产量图表。')],
      pair('Images show where ponds change. Field measurements show whether water conditions nearby change over time.', '图像能显示池塘在哪里变化。实地测量能了解附近的水文条件是否随时间发生变化。'))
  ];
  const review = $('review');
  Lab.quiz(review,quiz,{count:quiz.length});
  review.querySelector('.feedback').setAttribute('role','status');
  review.querySelector('.qtext').tabIndex = -1;
  review.addEventListener('click',event=>{
    if (event.target.closest('.opt')) review.querySelector('.qnext').focus();
    if (event.target.closest('.qnext')) review.querySelector('.qtext').focus();
  });

  const inBoth = make => ['en','zh'].flatMap(lang=>make(lang).map(value=>[value,lang]));
  const years = Array.from({length:25},(_,i)=>2000+i);
  const percentages = [...new Set(Object.values(rwEnergy).flat(2).map(pct))];
  const energyTexts = years.flatMap(year => [
    energyCaption(year),
    ...fuels.map(fuel=>energyHeadline(fuel.name,year))
  ]);
  const energySummaries = inBoth(lang=>years.flatMap(year=>fuels.map((fuel,index)=>[
    energyHeadline(fuel.name,year)[lang],
    ...Object.entries(regions).map(([key,region])=>region[lang]+' '+pct(rwEnergy[key][year-2000][index]))
  ].join(' · '))));
  const waterUnits = Array.from({length:101},(_,value)=>unit(value));
  const rateValues = Array.from({length:21},(_,index)=>index*5);
  const recoveryValues = [...new Set(rateValues.flatMap(a=>rateValues.map(b=>a*b/100)))];
  const recycleUnits = [...new Set([
    ...recoveryValues, ...Object.values(recycleModes).flatMap(mode=>recoveryValues.map(value=>mode.demand-value))
  ])].map(unit);
  const numbers = [...new Set([
    ...years, ...percentages, ...rateValues.map(pct), ...recoveryValues.map(numbered),
    ...Array.from({length:Math.max(...Object.values(layers).map(layer=>layer.points.length),...Object.values(products).map(product=>
      new Set(product.steps.flatMap(step=>step.points)).size))},(_,index)=>index+1)
  ])].map(String);
  const riverOutcomes = [labels.farmFine,labels.farmLow,labels.wetLow];
  const mediaItems = [...media.photos,...media.videos];
  const fillQuiz = (template, values) =>
    Object.fromEntries(['en','zh'].map(lang=>[lang,template[lang].replace(/\{(\w+)\}/g,(_,key)=>values[key])]));

  // Include exhibit states the collector cannot visit in a single pass.
  const panelTexts = [
    ...Object.values(labels),...Object.values(regions),...fuels.map(fuel=>fuel.name),
    ...Object.values(sources).map(({en,zh})=>({en,zh})),
    ...Object.values(places).flatMap(place=>[place.name,place.detail]),
    ...Object.values(layers).map(layer=>layer.name),
    ...Object.values(products).flatMap(entry=>[entry.name,...entry.steps.flatMap(step=>[step.name,step.detail])]),
    ...[0,1,2].map(buildCount),...Object.values(recycleModes).flatMap(mode=>[mode.name,mode.context]),
    ...mediaItems.flatMap(item=>[item,item.detail,item.credit,item.license].filter(Boolean)),
    ...energyTexts,...waterUnits,...recycleUnits,
    ...[Lab.UI.right,Lab.UI.nextQ,Lab.UI.again],
    ...quiz.map((_,index)=>fillQuiz(Lab.UI.q,{n:index+1,t:quiz.length})),
    ...Array.from({length:quiz.length+1},(_,score)=>fillQuiz(Lab.UI.done,{s:score,t:quiz.length}))
  ];
  Lab.readAll(()=>[
    ...rows([...panelTexts,...[...document.querySelectorAll('main [data-zh]')].map(node=>pair(node.dataset.en || node.textContent,node.dataset.zh))]),
    ...energySummaries,
    ...inBoth(lang=>[
      ...numbers,
      ...mediaItems.map(item=>[item.credit[lang],item.license?.[lang]].filter(Boolean).join(' · ')),
      ...[labels.damCut,labels.dryLimit].flatMap(rule=>riverOutcomes.map(outcome=>rule[lang]+' '+outcome[lang]))
    ])
  ]);
  if (Lab.collectAll) Lab.registerPool([
    ...rows(quiz.flatMap(item=>[item.q,...item.options,item.explain])),
    ...inBoth(lang=>quiz.map(item=>Lab.UI.wrong[lang]+item.options[item.answer][lang]))
  ]);
  Lab.readAll(()=>[mapReadParts,energyReadParts,riverReadParts,recycleReadParts].flatMap(parts=>[
    [parts.join(Lab.lang === 'zh' ? '。' : '. '),Lab.lang],...parts.map(part=>[part,Lab.lang])
  ]));
  const render = () => {
    renderBuild();
    renderMap(false);
    renderEnergy();
    renderRiver();
    renderRecycle();
    syncMotion();
    renderMedia();
  };
  renderMap();
  Lab.onLang(render);
})();
