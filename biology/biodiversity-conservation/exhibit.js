(() => {
  'use strict';

  const {END, tally, records, makeView} = window.WoodlandExhibit;
  const byId = id => document.getElementById(id);
  const all = selector => [...document.querySelectorAll(selector)];
  const pair = (en, zh) => ({en, zh});
  const L = Lab.L;
  const design = {
    dry:{cost:2, label:pair('Dry crossing','干燥通道')},
    wet:{cost:2, label:pair('Damp crossing','湿润通道')},
    pool:{cost:1, label:pair('Protected pool','已保护的水塘')}
  };
  const tiles = Object.keys(design);
  const budgetLimit = 3;
  const bareRoad = {road:true, dry:false, wet:false, pool:false};
  const initial = {...bareRoad, road:false};
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const state = {
    layout:{...initial}, reference:{...bareRoad}, notice:'roadNotice', crossing:'over',
    camera:'trail', cameraNight:END, scale:'genes', night:reducedMotion.matches ? END : .55,
    playing:!reducedMotion.matches
  };
  const copy = {
    addRoad:pair('Add a road','修一条路'),
    removeRoad:pair('Remove road','移除公路'),
    pause:pair('Pause','暂停'),
    play:pair('Play','播放'),
    replay:pair('Replay','重播'),
    roadNotice:pair('The road splits both routes. Try a crossing or protect the pool with your three credits.','公路切断了两条路线。用手里的 3 点预算搭建通道，或保护水塘。'),
    restoredNotice:pair('The road is back. Your previous tiles are in place.','公路已恢复，之前放置的卡片也已就位。'),
    budgetNotice:pair('This tile costs more than you have left. Remove a tile to free up credits.','剩余预算不够。可以先移除一张卡片，收回预算。'),
    matchNotice:pair('Place each tile at the site with its letter.','把卡片放到字母相同的位置。'),
    saveNotice:pair('This layout is saved as A. Change a crossing to compare the same animals in layout B.','已保存为布局 A。换一条通道，就能比较同一批动物在布局 B 中的表现。'),
    clearNotice:pair('All tiles are cleared. You have three credits to spend.','已清空卡片。现在有 3 点预算可用。'),
    dryAdded:pair('The dry crossing opens the deer route.','干燥通道接通了鹿的路线。'),
    wetAdded:pair('The damp crossing opens the route to the breeding pool.','湿润通道接通了去水塘的路线。'),
    poolAdded:pair('All six breeding spaces are protected. A damp crossing lets salamanders reach them.','6 个繁殖空间都受到保护。有了湿润通道，钝口螈就能到达水塘。'),
    tileRemoved:pair('Tile removed. Its credits are available again.','已移除卡片，收回了这张卡片所用的预算。'),
    dryOpen:pair('Deer route open','鹿的路线通畅'),
    dryBlocked:pair('Deer route blocked','鹿的路线被公路阻断'),
    wetOpen:pair('Salamander route open','钝口螈的路线通畅'),
    wetBlocked:pair('Salamander route blocked','钝口螈的路线被公路阻断'),
    emptyLayout:pair('Road only','只有公路'),
    connectedLayout:pair('Connected woodland · no road','林地相连，尚无公路'),
    noRecords:pair('No records in this sample yet.','这份样本暂时没有记录。'),
    trailSite:pair('West trail camera','西侧小径相机'),
    poolSite:pair('East pool camera','东侧池岸相机'),
    trailSummary:pair('The trail camera samples passing deer. It is outside the salamanders’ route.','小径相机记录经过的鹿，钝口螈的路线不在取景范围内。'),
    poolSummary:pair('The model pool camera detects some salamanders. Others can pass outside its view.','模型的池岸相机能拍到一些钝口螈。其他个体可能从镜头之外经过。'),
    poolBlocked:pair('In this layout the road blocks the model salamanders’ route to the pool camera.','在这个布局里，公路挡住了钝口螈。它们到不了池岸相机附近。'),
    dayZero:pair('Start','开始'),
    footer:pair('PEP Grade 8 Biology · Biodiversity and its conservation · Georgia Grade 7 Life Science S7L4c','人教版生物学八年级下册 · 生物多样性及其保护 · 佐治亚州七年级生命科学 S7L4c'),
    voice:pair('Read-aloud voice','朗读声音')
  };
  const nightLabel = night => night === 0 ? copy.dayZero : pair('Night ' + night, '第 ' + night + ' 夜');
  const budgetLabel = value => pair(value + ' / 3 credits left', '剩余 ' + value + ' / 3 点');
  const siteLabel = key => {
    const letter = {dry:'A',wet:'B',pool:'C'}[key];
    return pair(letter + ' · ' + design[key].label.en, letter + ' 点 · ' + design[key].label.zh);
  };
  const used = () => tiles.reduce((total,key)=>total + (state.layout[key] ? design[key].cost : 0),0);
  const spending = () => budgetLimit - used();
  const view = makeView(byId('woodlandMap'));
  const cameraView = makeView(byId('cameraMap'));
  const pins = all('[data-site]');
  const tileButtons = all('[data-tile]');
  const slider = byId('season');
  const cameraSlider = byId('cameraNight');
  let visible = true;
  let frame = 0;
  let lastTick = 0;
  let artTime = 0;
  let transition = 0;
  let dragged = null;

  function put(element, text) {
    if (element.dataset.en === text.en && element.dataset.zh === text.zh && element.textContent === L(text)) return;
    element.dataset.en = text.en;
    element.dataset.zh = text.zh;
    element.textContent = L(text);
  }

  function set(id, text) {
    put(byId(id), text);
  }

  function count(id, n, total) {
    const element = byId(id);
    const value = n + ' / ' + total;
    if (element.textContent !== value) element.textContent = value;
  }

  function configureReadout() {
    const night = Math.floor(state.night);
    set('night',nightLabel(night));
    slider.value = night;
    slider.setAttribute('aria-valuetext',L(nightLabel(night)));
    const counts = tally(state.layout,state.night);
    count('deerCount',counts.dry,4);
    count('salamanderCount',counts.wet,6);
    count('breedingCount',counts.breeding,6);
  }

  function renderPlayback() {
    const buttonText = state.playing ? copy.pause : state.night >= END ? copy.replay : copy.play;
    byId('playIcon').className = state.playing ? 'pause' : 'play';
    set('playText',buttonText);
    configureReadout();
  }

  function redraw() {
    view.draw(state.layout,state.night,artTime,state.camera,reducedMotion.matches || !visible);
  }

  function tick(ms) {
    frame = 0;
    if (!visible || document.hidden) { lastTick = 0; return; }
    const delta = lastTick ? Math.min(.05,(ms-lastTick)/1000) : 0;
    lastTick = ms;
    if (state.playing) {
      const previousNight = Math.floor(state.night);
      state.night = Math.min(END,state.night + delta * .82);
      if (!reducedMotion.matches) artTime += delta;
      if (Math.floor(state.night) !== previousNight) configureReadout();
      if (state.night === END) {
        state.playing = false;
        renderPlayback();
      }
    }
    redraw();
    transition = Math.max(0,transition-delta);
    if (state.playing || transition > 0) schedule();
    else lastTick = 0;
  }

  function schedule() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function layoutLabel(layout) {
    if (!layout.road) return copy.connectedLayout;
    const applied = tiles.filter(key=>layout[key]).map(key=>design[key].label);
    return applied.length ? pair(applied.map(x=>x.en).join(' + '), applied.map(x=>x.zh).join(' + ')) : copy.emptyLayout;
  }

  function renderComparison() {
    for (const [prefix,layout] of [['saved',state.reference],['current',state.layout]]) {
      const results = tally(layout);
      set(prefix+'Layout',layoutLabel(layout));
      count(prefix+'Deer',results.dry,4);
      count(prefix+'Wet',results.wet,6);
      count(prefix+'Breed',results.breeding,6);
      const diagram = byId(prefix+'Diagram');
      diagram.replaceChildren();
      for (const key of ['dry','wet']) {
        const blocked = layout.road && !layout[key];
        const line = document.createElement('div');
        line.className = 'compare-line' + (blocked ? ' blocked' : '');
        line.innerHTML = '<span></span><i aria-hidden="true"></i><b></b><em></em><b></b><i aria-hidden="true"></i>';
        put(line.firstElementChild,copy[key+(blocked ? 'Blocked' : 'Open')]);
        diagram.append(line);
      }
    }
    const different = tiles.some(key=>state.reference[key] !== state.layout[key]);
    byId('comparisonStar').hidden = !(state.layout.road && state.reference.road && different && tiles.some(key=>state.reference[key]));
  }

  function renderBuild() {
    const road = state.layout.road;
    byId('roadToggle').setAttribute('aria-expanded',String(road));
    set('roadText',road ? copy.removeRoad : copy.addRoad);
    byId('buildPanel').hidden = !road;
    byId('openNotice').hidden = road;
    byId('mapNotice').hidden = !road;
    for (const pin of pins) {
      const key = pin.dataset.site;
      pin.hidden = !road;
      pin.setAttribute('aria-label',L(siteLabel(key)));
      pin.setAttribute('aria-pressed',String(state.layout[key]));
    }
    for (const tile of tileButtons) {
      const key = tile.dataset.tile;
      tile.setAttribute('aria-pressed',String(state.layout[key]));
      tile.querySelector('.tile-state').textContent = state.layout[key] ? '✓' : '';
    }
    set('budget',budgetLabel(spending()));
    all('.budget-dots i').forEach((dot,i)=>dot.classList.toggle('available',i<spending()));
    set('mapNotice',copy[state.notice]);
  }

  function recordText(record) {
    const n = Math.ceil(record.time);
    const creature = record.route === 'dry' ? pair('Deer','白尾鹿') : pair('Salamander','钝口螈');
    return pair('Night ' + n + ' · ' + creature.en + ' ' + record.id,
      '第 ' + n + ' 夜 · ' + creature.zh + ' ' + record.id);
  }

  function renderCamera() {
    const camera = state.camera;
    const found = records(state.layout,camera,state.cameraNight);
    all('[data-camera]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.camera === camera)));
    set('cameraNightValue',nightLabel(state.cameraNight));
    cameraSlider.value = state.cameraNight;
    cameraSlider.setAttribute('aria-valuetext',L(nightLabel(state.cameraNight)));
    set('cameraMapSite',camera === 'trail' ? copy.trailSite : copy.poolSite);
    drawCamera();
    byId('detectionCount').textContent = found.length;
    byId('individualCount').textContent = new Set(found.map(record=>record.id)).size;
    const list = byId('cameraRecords');
    list.replaceChildren();
    for (const text of found.length ? found.map(recordText) : [copy.noRecords]) {
      const item = document.createElement('p');
      item.className = 'record-chip';
      put(item,text);
      list.append(item);
    }
    set('cameraSummary',camera === 'trail' ? copy.trailSummary :
      state.layout.road && !state.layout.wet ? copy.poolBlocked : copy.poolSummary);
  }

  function drawCamera() {
    cameraView.draw(state.layout,state.cameraNight,0,state.camera,true,true);
  }

  function updateExperiment() {
    if (!reducedMotion.matches) transition = .5;
    renderBuild();
    renderComparison();
    renderCamera();
    renderPlayback();
    redraw();
    schedule();
  }

  function place(key, installed = !state.layout[key]) {
    if (!state.layout.road) return;
    if (installed && !state.layout[key] && spending() < design[key].cost) {
      state.notice = 'budgetNotice';
      renderBuild();
      return;
    }
    state.layout[key] = installed;
    state.notice = installed ? key + 'Added' : 'tileRemoved';
    updateExperiment();
  }

  const scales = {
    genes:{
      title:pair('Inherited differences within one species','同一物种内部的遗传差异'),
      text:pair('Compare two spotted salamanders. Individuals of one species can carry different versions of genes.','比较两只斑点钝口螈。同一物种的个体可以携带同一基因的不同版本。'),
      example:pair('The lower symbols show one gene. Each animal has two copies in this example. The copies can match or differ.','下方的符号表示同一个基因。在这个例子中，每只动物有两份拷贝，可以相同，也可以不同。'),
      key:pair('Circle and diamond · two gene versions','圆形与菱形：两种基因版本'),
      art:'<path d="M52 65q29-29 59-12t55 0m26 15q29-29 59-12t55 0" fill="none" stroke="#9bcea7" stroke-width="13" stroke-linecap="round"/><g fill="#f6d78e"><circle cx="93" cy="54" r="3"/><circle cx="113" cy="61" r="3"/><circle cx="234" cy="57" r="3"/><circle cx="254" cy="64" r="3"/></g><path d="M98 78v13m143-11v13" stroke="#97c1b0" stroke-dasharray="3 3"/><g stroke="#e9f3d0" stroke-width="2"><circle cx="89" cy="104" r="7" fill="#dd9b5f"/><circle cx="107" cy="104" r="7" fill="#dd9b5f"/><circle cx="232" cy="104" r="7" fill="#dd9b5f"/><path d="m250 96 8 8-8 8-8-8Z" fill="#7c9ddd"/></g>'
    },
    species:{
      title:pair('Different species share a place','不同物种生活在同一个地方'),
      text:pair('A woodland can contain deer, salamanders, oaks and many other species.','林地里有白尾鹿、斑点钝口螈、栎树等许多物种。'),
      example:pair('Compare counts of 8, 1 and 1 with 4, 3 and 3. Both samples have three species. The second is more even.','比较两组个体数：8、1、1 和 4、3、3。两组都有 3 个物种，第二组的个体数更均衡。'),
      key:pair('Left to right · deer, salamander, oak','从左到右：鹿、钝口螈、栎树'),
      art:'<g fill="#ddbd7b"><path d="M57 71l26-14 26 14-12 24H68Z"/><path d="M75 63V42l-12-8m28 30V41l13-9" fill="none" stroke="#ddbd7b" stroke-width="5" stroke-linecap="round"/></g><path d="M133 86q28-32 56-14t42-5" fill="none" stroke="#a2dcc1" stroke-width="12" stroke-linecap="round"/><g fill="#f6d78e"><circle cx="167" cy="69" r="3"/><circle cx="187" cy="75" r="3"/></g><path d="M283 83v24m-11 0h22" stroke="#d4b88e" stroke-width="6" stroke-linecap="round"/><path d="M253 70c0-10 11-15 15-16 0-21 29-23 31-3 18 0 31 29 9 36h-43c-12-2-20-11-12-17Z" fill="#85ad72"/>'
    },
    ecosystems:{
      title:pair('A landscape holds different ecosystems','一片景观包含不同的生态系统'),
      text:pair('Woodlands, marshes and pools have different communities and conditions.','林地、沼泽和水塘有各自的生物群落和环境条件。'),
      example:pair('A seasonal pool fills with rain. It can dry later in the year. Its conditions suit different living things than the drier forest floor.','季节性水塘会积蓄雨水，也可能在一年中干涸。水塘和较干的林地地面适合不同的生物。'),
      key:pair('Left to right · woodland, marsh, pool','从左到右：林地、沼泽、水塘'),
      art:'<path d="M49 94c9-43 69-58 103-36 37 23 25 36-6 43-45 12-105 12-97-7Z" fill="#7caa70"/><path d="M156 100c-2-26 67-43 86-24 25 24-56 46-86 24Z" fill="#a8b570"/><path d="M220 85c-6-19 21-39 62-40 47-1 61 39 12 48-34 7-68 8-74-8Z" fill="#72b7ad"/><path d="M245 73h22m2 12h27" stroke="#ddf2d0" stroke-width="2" stroke-linecap="round"/><path d="M81 80V64m-12 1 12-25 12 25Zm38 7V56m-15 4 15-32 15 32Zm33 26V70m-12 0 12-22 12 22Z" fill="#285847" stroke="#285847" stroke-width="3"/><path d="M184 96l-7-16m9 16 8-13m7 7-2-19m5 19 7-13" stroke="#365b42" stroke-width="3" stroke-linecap="round"/>'
    }
  };

  function renderScale() {
    const scale = scales[state.scale];
    set('scaleTitle',scale.title);
    set('scaleText',scale.text);
    set('scaleExample',scale.example);
    set('scaleKey',scale.key);
    byId('scaleArt').innerHTML = '<svg viewBox="0 0 360 140" aria-hidden="true" focusable="false">' + scale.art + '</svg>';
    all('[data-scale]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.scale === state.scale)));
  }

  const crossings = {
    over:{label:pair('Planted bridge','植被天桥'), caption:pair('An overpass carries soil and plants above traffic. It gives animals a continuous path across the highway.','天桥上的泥土和植物在车流上方连成一条路，让动物能从公路上方通过。')},
    under:{label:pair('Tunnel','下穿通道'), caption:pair('An underpass runs beneath the road. Its size, light and moisture affect which animals use it.','下穿通道从公路下方穿过。大小、光照和湿度会影响哪些动物愿意使用它。')},
    fence:{label:pair('Guide fence','引导围栏'), caption:pair('The dotted lines show fences beside the road. They guide animals toward a crossing entrance.','虚线表示路边的围栏。围栏把动物引向通道入口。')}
  };

  function renderCrossing() {
    const key = state.crossing;
    byId('crossingPlan').dataset.view = key;
    set('crossingLabel',crossings[key].label);
    set('crossingCaption',crossings[key].caption);
    all('[data-crossing]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.crossing === key)));
  }

  const quiz = [
    {
      q:pair('Different gene versions occur in one salamander species. Which kind of diversity is this?','同一种钝口螈有不同的基因版本。这体现了哪种多样性？'),
      options:[pair('Genetic diversity','遗传多样性'),pair('Species diversity','物种多样性'),pair('Ecosystem diversity','生态系统多样性')],
      answer:0, explain:pair('Genetic diversity describes inherited variation within a species.','遗传多样性指同一物种内部的遗传差异。')
    },
    {
      q:pair('A nature reserve includes a woodland, a marsh and a pool. What does this illustrate?','一个自然保护区有林地、沼泽和水塘。这体现了什么？'),
      options:[pair('One individual’s genes','一个个体的基因'),pair('Ecosystem diversity','生态系统多样性'),pair('The age of a species','一个物种出现的时间')],
      answer:1, explain:pair('The woodland, marsh and pool have different communities and physical conditions.','林地、沼泽和水塘有不同的生物群落和环境条件。')
    },
    {
      q:pair('Two sites have three species each. At one site, nearly all the animals belong to one species. What differs?','两个地点各有 3 个物种。其中一处几乎全是同一种动物。两处有什么不同？'),
      options:[pair('How even the species abundances are','各物种的个体数量是否均衡'),pair('The number of species','物种数量'),pair('The number of habitats in the region','该地区的栖息地数量')],
      answer:0, explain:pair('Both sites have three species. At one site, those species have less even numbers of individuals.','两处都各有 3 个物种，但其中一处的各物种个体数量更不均衡。')
    },
    {
      q:pair('A road leaves the pool intact but cuts its route from the woods. What changed?','水塘还在，但公路切断了从林地过去的路线。发生了什么变化？'),
      options:[pair('A new species appeared','出现了新物种'),pair('The pool became a forest','水塘变成了森林'),pair('The habitat became fragmented','栖息地发生了破碎化')],
      answer:2, explain:pair('Both patches remain. The road makes movement between them harder.','两处栖息地都还在，但道路阻碍了动物在两处之间移动。')
    },
    {
      q:pair('Which model layout lets all six salamanders reach the pool and have breeding space?','哪种布局能让 6 只钝口螈都到达水塘，并拥有繁殖空间？'),
      options:[pair('Damp crossing and pool protection','湿润通道加水塘保护'),pair('Dry crossing and pool protection','干燥通道加水塘保护'),pair('Pool protection alone','只保护水塘')],
      answer:0, explain:pair('The damp crossing opens the route. Pool protection keeps all six model breeding spaces available.','湿润通道接通路线，水塘保护保留模型中的 6 个繁殖空间。')
    },
    {
      q:pair('Layout A helps four deer cross. Layout B helps six salamanders cross. Which statement fits?','布局 A 帮助 4 只鹿通过。布局 B 帮助 6 只钝口螈通过。哪种说法有依据？'),
      options:[pair('Layout B helps both species more','布局 B 对两个物种都更有帮助'),pair('The layouts help different animals','两种布局帮助了不同的动物'),pair('Layout A started with no salamanders','布局 A 开始时没有钝口螈')],
      answer:1, explain:pair('Both layouts start with the same animals. Each crossing fits a different species in the model.','两种布局的起始动物相同。模型里的两条通道各适合一种动物。')
    },
    {
      q:pair('Four camera records show D1, D1, D3 and D4. How many different deer were recorded?','四条相机记录分别是 D1、D1、D3、D4。拍到了几只不同的鹿？'),
      options:[pair('Two','两只'),pair('Four','四只'),pair('Three','三只')],
      answer:2, explain:pair('D1 appears twice. The camera recorded three individual deer and could have missed others.','D1 出现了两次。相机只拍到了 3 只不同的鹿，也可能漏拍了其他鹿。')
    },
    {
      q:pair('The pool camera took no salamander photos. What can you conclude from the photos alone?','池岸相机没有拍到钝口螈。仅凭相片能得出什么结论？'),
      options:[pair('The camera recorded no salamanders there','这台相机没有记录到钝口螈'),pair('The whole area has no salamanders','整个地区都没有钝口螈'),pair('All the salamanders moved away','所有钝口螈都迁走了')],
      answer:0, explain:pair('A camera samples a small area for a limited time. Animals may pass elsewhere or escape detection.','一台相机只在一定时间内观察小范围。动物可能从别处经过，也可能没被拍到。')
    },
    {
      q:pair('Before building a crossing, how can you better predict which animals will use it?','建通道前，怎样更准确地预测哪些动物会使用它？'),
      options:[pair('Run the same model again without new information','不加入新信息，把同一个模型再跑一遍'),pair('Measure local animal routes and habitat across seasons','跨季节调查当地动物路线和栖息地'),pair('Count only the photos from one camera on one night','只数一台相机一夜拍到的照片')],
      answer:1, explain:pair('Field data help test whether the model’s routes and habitat assumptions fit the site.','实地数据能检验模型假设的路线和栖息地条件是否符合当地情况。')
    },
    {
      q:pair('Which action is an example of conserving a species in its own habitat?','哪项措施属于在原栖息地保护物种？'),
      options:[pair('Store seeds in a seed bank','在种子库保存种子'),pair('Grow a rare plant in a botanic garden','在植物园种植珍稀植物'),pair('Protect a wetland used by wild salamanders','保护野生钝口螈生活的湿地')],
      answer:2, explain:pair('Protecting the wetland keeps the species and the habitat it depends on together.','保护湿地，就是在钝口螈原来生活的地方保住它所需的环境。')
    }
  ];

  const readings = texts => texts.flatMap(text=>[[text.en,'en'],[text.zh,'zh']]);
  const quizTexts = [Lab.UI.right,pair('Correct!','答对了！'),Lab.UI.nextQ,Lab.UI.again];
  for (const item of quiz) {
    const answer = item.options[item.answer];
    const feedback = lang => Lab.UI.wrong[lang].replace(/^[^\p{L}]+/u,'')+answer[lang];
    quizTexts.push(item.q,...item.options,item.explain,pair(feedback('en'),feedback('zh')));
  }
  for (let i=0;i<=quiz.length;i++) {
    if (i) quizTexts.push(pair(...['en','zh'].map(lang=>Lab.UI.q[lang].replace('{n}',i).replace('{t}',quiz.length))));
    quizTexts.push(pair(...['en','zh'].map(lang=>Lab.UI.done[lang].replace('{s}',i).replace('{t}',quiz.length))));
  }
  Lab.registerPool(readings(quizTexts));
  const plain = html => {
    const template = document.createElement('template');
    template.innerHTML = html;
    return template.content.textContent.trim();
  };
  const staticTexts = all('.habitat-hero [data-zh], main [data-zh], main [data-zh-html]')
    .map(element=>pair(
      element.dataset.en ?? plain(element.dataset.enHtml ?? element.innerHTML),
      element.dataset.zh ?? plain(element.dataset.zhHtml)
    ));
  const possibleLayouts = [initial,...[[],['dry'],['wet'],['pool'],['dry','pool'],['wet','pool']]
    .map(keys=>({...bareRoad,...Object.fromEntries(keys.map(key=>[key,true]))}))];
  const dynamicTexts = [
    ...Object.values(copy),
    ...Object.values(scales).flatMap(({title,text,example,key})=>[title,text,example,key]),
    ...Object.values(crossings).flatMap(Object.values),
    ...possibleLayouts.map(layoutLabel),
    ...Array.from({length:END+1},(_, i)=>nightLabel(i)),
    ...Array.from({length:budgetLimit+1},(_, i)=>budgetLabel(i)),
    ...tiles.map(siteLabel),
    ...['trail','pool'].flatMap(camera=>records(initial,camera).map(recordText)),
    ...all('[data-alt-zh]').map(image=>pair(image.alt,image.dataset.altZh)),
    ...all('[data-aria-zh]').map(element=>pair(element.dataset.ariaEn,element.dataset.ariaZh)),
    ...all('[data-nav]').map(element=>pair(element.dataset.nav,element.dataset.navZh)),
    pair('A','A'),pair('B','B'),pair('C','C'),
    ...Array.from({length:7},(_, i)=>pair(i+' / 6',i+' / 6')),
    ...Array.from({length:5},(_, i)=>pair(i+' / 4',i+' / 4')),
    ...Array.from({length:5},(_, i)=>pair(String(i),String(i)))
  ];
  Lab.readAll(()=>[...readings([...staticTexts,...dynamicTexts]),...Lab.blockTexts(document.querySelector('main'))]);

  byId('roadToggle').addEventListener('click',()=>{
    state.layout.road = !state.layout.road;
    state.notice = used() ? 'restoredNotice' : 'roadNotice';
    updateExperiment();
  });
  for (const button of tileButtons) {
    const key = button.dataset.tile;
    button.addEventListener('click',()=>place(key));
    button.addEventListener('dragstart',event=>{
      dragged = key;
      pins.find(pin=>pin.dataset.site === key).classList.add('is-ready');
      event.dataTransfer.effectAllowed = 'copy';
      event.dataTransfer.setData('text/plain',key);
    });
    button.addEventListener('dragend',()=>{
      dragged = null;
      pins.find(pin=>pin.dataset.site === key).classList.remove('is-ready');
    });
  }
  for (const pin of pins) {
    const key = pin.dataset.site;
    pin.addEventListener('click',()=>place(key));
    pin.addEventListener('dragover',event=>{
      if (!dragged) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
    });
    pin.addEventListener('drop',event=>{
      event.preventDefault();
      if (dragged === key) place(key,true);
      else if (dragged) {state.notice = 'matchNotice'; renderBuild();}
      dragged = null;
    });
  }
  byId('clearLayout').addEventListener('click',()=>{
    state.layout = {...bareRoad};
    state.notice = 'clearNotice';
    updateExperiment();
  });
  byId('saveLayout').addEventListener('click',()=>{
    state.reference = {...state.layout};
    state.notice = 'saveNotice';
    renderBuild();
    renderComparison();
  });
  byId('playSeason').addEventListener('click',()=>{
    if (!state.playing && state.night >= END) state.night = 0;
    state.playing = !state.playing;
    renderPlayback();
    redraw();
    schedule();
  });
  slider.addEventListener('input',()=>{
    state.playing = false;
    state.night = Number(slider.value);
    renderPlayback();
    redraw();
  });
  cameraSlider.addEventListener('input',()=>{
    state.cameraNight = Number(cameraSlider.value);
    renderCamera();
  });
  all('[data-camera]').forEach(button=>button.addEventListener('click',()=>{
    state.camera = button.dataset.camera;
    renderCamera();
    redraw();
  }));
  all('[data-scale]').forEach(button=>button.addEventListener('click',()=>{
    state.scale = button.dataset.scale;
    renderScale();
  }));
  all('[data-crossing]').forEach(button=>button.addEventListener('click',()=>{
    state.crossing = button.dataset.crossing;
    renderCrossing();
  }));
  new ResizeObserver(()=>{
    view.resize();
    redraw();
  }).observe(byId('woodlandStage'));
  new ResizeObserver(()=>{
    cameraView.resize();
    drawCamera();
  }).observe(byId('cameraStage'));
  new IntersectionObserver(([entry])=>{
    visible = entry.isIntersecting;
    lastTick = 0;
    if (visible) {redraw(); schedule();}
  }).observe(byId('woodlandStage'));
  reducedMotion.addEventListener('change',()=>{
    if (reducedMotion.matches) {
      state.playing = false;
      transition = 0;
      renderPlayback();
      redraw();
    }
  });
  document.addEventListener('visibilitychange',()=>{lastTick=0; schedule();});
  Lab.ready(()=>{
    const quizHost = byId('habitatQuiz');
    Lab.quiz(quizHost,quiz,{count:quiz.length,pool:quiz});
    const feedback = quizHost.querySelector('.feedback');
    feedback.setAttribute('role','status');
    feedback.classList.add('pline');
    const question = quizHost.querySelector('.qtext');
    question.tabIndex = -1;
    quizHost.addEventListener('click',event=>{
      const control = event.target.closest('button');
      if (!control || event.detail) return;
      setTimeout(()=>{
        if (control.matches('.opt')) quizHost.querySelector('.qnext').focus();
        if (control.matches('.qnext')) question.focus();
      },0);
    },true);
    const footer = document.querySelector('.lab-footer > p');
    if (footer) put(footer,copy.footer);
  });
  Lab.onLang(()=>{
    for (const img of all('[data-alt-zh]')) {
      if (!img.dataset.altEn) img.dataset.altEn = img.alt;
      img.alt = Lab.lang === 'zh' ? img.dataset.altZh : img.dataset.altEn;
    }
    for (const element of all('[data-aria-zh]')) {
      element.setAttribute('aria-label',Lab.lang === 'zh' ? element.dataset.ariaZh : element.dataset.ariaEn);
    }
    for (const [selector,label] of [['.lab-voice',copy.voice],['.lab-theme',Lab.UI.theme]]) {
      const button = document.querySelector(selector);
      if (button) {
        button.title = L(label);
        button.setAttribute('aria-label',L(label));
      }
    }
    renderBuild();
    renderPlayback();
    renderComparison();
    renderScale();
    renderCamera();
    renderCrossing();
  });
  view.resize();
  redraw();
  schedule();
})();
