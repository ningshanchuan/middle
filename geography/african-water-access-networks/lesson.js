(() => {
  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({en, zh});
  const put = (selector, text) => { $(selector).textContent = L(text); };

  const nodes = {
    stream: {
      name: pair('Stream', '溪流'),
      detail: pair('A shared intake draws water from the stream. The pipe splits into two just downstream.',
        '共用取水口从溪流取水。水进入管线后不远，就分成两路。')
    },
    treatment: {
      name: pair('Water plant', '水厂'),
      edges: ['intake', 'plant'],
      detail: pair('The plant filters and disinfects water for the clinic and homes. The field branch leaves before treatment.',
        '水厂过滤并消毒，为诊所和住户供水。农田支线在水厂之前就已分出。')
    },
    tank: {
      name: pair('Storage tank', '储水罐'),
      edges: ['intake', 'plant', 'storage'],
      detail: pair('The tank stores treated water. From here, separate pipes carry it to the clinic and homes.',
        '储水罐存放处理后的水。两条管线分别把水送到诊所和住户。')
    },
    clinic: {
      name: pair('Clinic', '诊所'),
      detail: pair('The clinic needs a steady supply for jobs like handwashing and cleaning. It has its own branch.',
        '洗手和清洁都需要稳定供水。诊所有独立的供水支线。')
    },
    homes: {
      name: pair('Homes', '住户'),
      detail: pair('This branch supplies a shared tap for households. The trip to collect water continues along paths on foot.',
        '这条支线通到住户共用的取水点。居民还要沿小路步行去取水。')
    },
    field: {
      name: pair('Field', '农田'),
      detail: pair('An irrigation pipe brings water to crops. This model branch bypasses the water plant.',
        '灌溉管线为作物供水。模型里的农田支线绕过了水厂。')
    }
  };
  const scenarios = {
    normal: pair('The plant and pipes are working. Each open branch shares the water drawn from the stream.',
      '水厂和管线都正常运行。从溪流取来的水分给各条开启的支线。'),
    break: pair('The homes pipe is broken and shut off. The clinic and field have separate branches. Rainfall stays the same.',
      '住户的管线破裂，已关闭。诊所和农田各有支线。降雨量没有变化。'),
    treatment: pair('The plant is stopped and the storage tank is empty. The field branch can still flow. Rainfall stays the same.',
      '水厂停止运行，储水罐也已用空。农田支线仍可供水。降雨量没有变化。')
  };
  const routes = {
    homes: {
      edges: ['intake', 'plant', 'storage', 'homes'],
      text: pair('Stream → Water plant → Tank → Homes', '溪流 → 水厂 → 储水罐 → 住户')
    },
    clinic: {
      edges: ['intake', 'plant', 'storage', 'clinic'],
      text: pair('Stream → Water plant → Tank → Clinic', '溪流 → 水厂 → 储水罐 → 诊所')
    },
    field: {
      edges: ['intake', 'field'],
      text: pair('Stream → Irrigation branch → Field', '溪流 → 灌溉支线 → 农田')
    }
  };
  const labels = {
    pause: pair('Pause flow', '暂停水流'),
    play: pair('Play flow', '播放水流'),
    freeze: pair('Freeze this route', '定格这条线路'),
    unfreeze: pair('Show all routes', '查看全部线路'),
    pauseWalk: pair('Pause the walks', '暂停步行动画'),
    playWalk: pair('Play the walks', '播放步行动画'),
    plantOff: pair('Plant shut down', '水厂已停运'),
    tankEmpty: pair('Tank empty', '储水已用完'),
    stopped: pair('Service stopped', '供水中断'),
    idle: pair('Valve closed', '阀门关闭'),
    partial: pair('Below requested amount', '水量低于需求'),
    full: pair('Requested amount delivered', '水量满足需求'),
    speechUnavailable: pair('Read-aloud is unavailable for these numbers in this browser.', '此浏览器暂时无法朗读这些数字。'),
    alt: pair('A worker installs a row of metal taps beside a blue pipe in Kigeme, Rwanda.',
      '在卢旺达基盖梅，一名工人正在蓝色水管旁安装一排金属龙头。')
  };
  const photoNotes = {
    pipe: pair('The blue supply pipe runs down the slope. The source behind it is outside this photo.',
      '蓝色供水管顺着坡面向下延伸。照片没有拍到它连接的水源。'),
    taps: pair('The metal bar holds several taps. Once the line is open, people can fill containers here.',
      '金属横管上装着几个龙头。管线开通后，人们可以在这里接水。'),
    base: pair('The worker is building a firm surface below the taps. A level base keeps containers steady.',
      '工人正在龙头下方修筑坚实的台面。平整的台面能让水桶放得稳。')
  };
  const fieldNotes = {
    rusizi: {
      title: pair('A water point by Nkanka Health Center', '恩坎卡卫生中心旁的取水点'),
      number: pair('Nearly 43,000 people reached', '供水惠及近 4.3 万人'),
      context: pair('Floods and landslides damaged water systems in Rusizi. In 2026, UNICEF reported that repairs and extensions reached nearly 43,000 people across the district.',
        '洪水和滑坡曾损坏鲁西济区的供水系统。联合国儿童基金会在 2026 年报道，修复和扩建工程让整个区近 4.3 万人受益。'),
      evidence: pair('Find the tap above the white container. Nyirabasabose Béathe says water helps the health center keep equipment clean.',
        '找一找白色水桶上方的龙头。尼拉巴萨博塞·贝阿特说，有了供水，卫生中心就能更好地清洗器材。'),
      imageLabel: pair('Open the Rusizi photo ↗', '打开鲁西济照片 ↗'),
      storyLabel: pair('Read the Rusizi report ↗', '阅读鲁西济报道 ↗'),
      credit: pair('Photo at UNICEF Rwanda · Théoneste Iyakaremye, UNI980138', '照片来源：联合国儿童基金会卢旺达办事处，泰奥内斯特·伊亚卡雷米摄，编号 UNI980138'),
      image: 'https://www.unicef.org/rwanda/sites/unicef.org.rwanda/files/styles/media_large_image/public/Safe%20Water%20Documentation%20Project%20_5.webp?itok=zc9ocQ_n',
      story: 'https://www.unicef.org/rwanda/stories/access-safe-water-restoring-lives'
    },
    nyamasheke: {
      title: pair('A closer water point in Muko', '穆科村有了更近的取水点'),
      number: pair('An hour to fetch water before repairs', '修复前，取水曾耗时一小时'),
      context: pair('In Muko, Faris Uwitonze used to spend an hour fetching water. After repairs and new construction, he could collect it closer to home.',
        '尼亚马谢凯区的法里斯·乌维通泽说，他过去取一次水要花一小时。当地修复并新建了供水设施，他家附近也有了取水点。'),
      evidence: pair('Look for the yellow containers and the stream of water entering one of them. The photo records water flowing at this spot that day.',
        '找找黄色水桶，再看看流进其中一只桶里的水。照片记录了那天这个取水点正在出水。'),
      imageLabel: pair('Open the Muko photo ↗', '打开穆科村照片 ↗'),
      storyLabel: pair('Read the Nyamasheke report ↗', '阅读尼亚马谢凯报道 ↗'),
      credit: pair('Photo at UNICEF Rwanda · Théoneste Iyakaremye, 2023', '照片来源：联合国儿童基金会卢旺达办事处，泰奥内斯特·伊亚卡雷米摄，2023 年'),
      image: 'https://www.unicef.org/rwanda/sites/unicef.org.rwanda/files/styles/media_large_image/public/B18A3478.JPG.webp?itok=Nl2jAyTL',
      story: 'https://www.unicef.org/rwanda/stories/restoring-hope-nyamasheke-triumph-over-water-scarcity-0'
    }
  };

  const quiz = [
    {
      q: pair('A river runs past two villages. Only one has a working tap. What does this show?', '一条河流过两个村庄。只有一个村庄的龙头能正常供水。这说明什么？'),
      options: [
        pair('A nearby source and reliable access are different.', '附近有水源和能稳定用上水是两回事。'),
        pair('Both villages must have the same service.', '两个村庄的供水条件一定相同。'),
        pair('There is less rainfall in the village without a tap.', '没有龙头的村庄降雨一定更少。')
      ],
      answer: 0,
      explain: pair('Water is present near both villages. Working collection points and connections help people use it.', '两村附近都有水。正常运行的取水点和供水线路让人们用得上水。')
    },
    {
      q: pair('In the model, which route brings treated water to the homes?', '在模型中，哪条线路把处理后的水送到住户？'),
      options: [
        pair('Stream → water plant → tank → homes', '溪流 → 水厂 → 储水罐 → 住户'),
        pair('Stream → field → homes', '溪流 → 农田 → 住户'),
        pair('Tank → stream → homes', '储水罐 → 溪流 → 住户')
      ],
      answer: 0,
      explain: pair('The plant treats the water. The tank stores it, and the homes branch delivers it.', '水厂处理水，储水罐存水，住户支线再把水送到取水点。')
    },
    {
      q: pair('The homes pipe breaks. The clinic pipe stays open. Which users lose water in the model?', '住户的管线破裂，诊所的管线仍然开通。模型里哪里会停水？'),
      options: [pair('The homes only', '只有住户'), pair('The homes and clinic', '住户和诊所'), pair('The field only', '只有农田')],
      answer: 0,
      explain: pair('Only the homes use that branch. The clinic has a different pipe, and the field bypasses treatment.', '只有住户用这条支线。诊所有自己的支线，农田支线则在水厂之前分出。')
    },
    {
      q: pair('The plant stops and the tank runs empty. Which branch can still deliver water?', '水厂停运，储水罐也已用空。哪条支线仍可供水？'),
      options: [pair('The irrigation branch', '灌溉支线'), pair('The homes branch', '住户支线'), pair('The clinic branch', '诊所支线')],
      answer: 0,
      explain: pair('The irrigation branch splits off before treatment. Its untreated water is for the model field only.', '灌溉支线在水处理前分出。这条支线中的原水只用于模型里的农田。')
    },
    {
      q: pair('With normal flow, the field share rises from 3 to 6 units. How much reaches the homes?', '正常供水时，农田分到的水从 3 单位增加到 6 单位。住户能收到多少？'),
      options: [pair('3 units', '3 单位'), pair('6 units', '6 单位'), pair('9 units', '9 单位')],
      answer: 0,
      explain: pair('Subtract the field’s 6 units and the clinic’s 3 units from 12. The homes get the remaining 3.', '从 12 单位中减去农田的 6 单位和诊所的 3 单位，住户得到剩下的 3 单位。')
    },
    {
      q: pair('In the walking model, which change saves time even when both taps work?', '在步行模型中，两处取水点都正常供水。哪种变化可以缩短取水时间？'),
      options: [
        pair('Moving the hillside tap closer to homes', '把山坡取水点移到离住户更近的地方'),
        pair('Making the same path look wider on a map', '把同一条小路在图上画宽一些'),
        pair('Giving the riverside tap a new name', '给河畔取水点换个名字')
      ],
      answer: 0,
      explain: pair('Moving the tap closer shortens both legs of the collection trip. The source can stay the same.', '取水点搬近后，去程和回程都缩短了，水源可以保持不变。')
    },
    {
      q: pair('What does the photo from Muko show directly?', '穆科村的照片直接记录了什么？'),
      options: [
        pair('Water went into a container at that location.', '在那个取水点，有水流进了桶里。'),
        pair('Water there passed every quality test.', '那里的水通过了所有水质检测。'),
        pair('Every tap in the district worked that day.', '当天全区的龙头都正常出水。')
      ],
      answer: 0,
      explain: pair('The photo shows water flowing into a bucket at that tap. Check water tests for quality and other tap records for service elsewhere.', '照片拍到水从这个龙头流进桶里。水质要查检测结果，其他取水点的供水情况要查当地记录。')
    },
    {
      q: pair('A farm has too little usable water for its crops. How could this affect trade?', '一个农场缺少适合灌溉的水。当地的贸易可能受到怎样的影响？'),
      options: [
        pair('A smaller harvest could leave less produce to sell.', '收成可能减少，能出售的农产品也可能减少。'),
        pair('The harvest would automatically get larger.', '农场的收成一定会增加。'),
        pair('Repairing a market stall would restore irrigation.', '修好市场摊位就能恢复灌溉。')
      ],
      answer: 0,
      explain: pair('Irrigation supports crop growth. When farms harvest less, there may be fewer goods for the market.', '灌溉帮助作物生长。收成减少时，运到市场出售的货物也可能减少。')
    }
  ];

  const state = { scenario: 'normal', node: 'stream', route: 'homes', frozen: false, photo: 'taps', place: 'rusizi' };
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = motionPreference.matches;
  let walkPaused = motionPreference.matches;
  let map, flow, mapTime = .19, walkMinutes = 0, frame = 0, previous = null;
  let mapVisible = false, walkVisible = false;
  const intakeLimit = 12;
  const capacities = {homes: 6, clinic: 3, field: 6};
  const toggles = (attribute, key) => {
    $$(`[data-${attribute}]`).forEach(button => button.setAttribute('aria-pressed', button.dataset[attribute] === key));
  };
  function distribution(field) {
    const shut = state.scenario === 'treatment';
    const clinic = shut ? 0 : Math.min(capacities.clinic, intakeLimit - field);
    const homes = shut || state.scenario === 'break' ? 0 : Math.min(capacities.homes, intakeLimit - field - clinic);
    return {intake: field + clinic + homes, plant: clinic + homes, storage: clinic + homes, homes, clinic, field};
  }

  function paintMap() {
    if (!map || !flow) return;
    const blocked = state.scenario === 'treatment' ? 'plant' : state.scenario === 'break' ? 'homes' : null;
    const trace = state.frozen ? routes[state.route].edges : (routes[state.node]?.edges || nodes[state.node].edges);
    map.draw(flow, mapTime, trace, blocked);
  }

  function frameStep(now) {
    frame = 0;
    const elapsed = previous === null ? 0 : Math.min(.035, (now - previous) / 1000);
    previous = now;
    if (mapVisible && !paused && !state.frozen) {
      mapTime += elapsed;
      paintMap();
    }
    if (walkVisible && !walkPaused) {
      walkMinutes = (walkMinutes + elapsed * 4) % (walkTime(hillDistance) + 2);
      paintWalk();
    }
    syncAnimation();
  }

  function syncAnimation() {
    if (!document.hidden && ((mapVisible && !paused && !state.frozen) || (walkVisible && !walkPaused))) {
      if (!frame) frame = requestAnimationFrame(frameStep);
    } else {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = null;
    }
  }

  function renderMapControls() {
    put('#mapMotion', state.frozen ? labels.unfreeze : paused ? labels.play : labels.pause);
    put('#freezeRoute', state.frozen ? labels.unfreeze : labels.freeze);
    toggles('node', state.node);
    toggles('route', state.route);
    put('#nodeName', nodes[state.node].name);
    put('#nodeDetail', nodes[state.node].detail);
    put('#routePath', routes[state.route].text);
    if (flow) renderMapStatus();
    paintMap();
    syncAnimation();
  }

  function serviceStatus(key) {
    if (flow[key] === 0) return key === 'field' ? labels.idle : labels.stopped;
    return flow[key] < capacities[key] ? labels.partial : labels.full;
  }

  function renderMapStatus() {
    const stopped = {};
    for (const key of Object.keys(capacities)) if (!flow[key]) stopped[key] = serviceStatus(key);
    if (state.scenario === 'treatment') {
      stopped.treatment = labels.plantOff;
      stopped.tank = labels.tankEmpty;
    }
    for (const [id, node] of Object.entries(nodes)) {
      const button = $(`[data-node="${id}"]`);
      const condition = stopped[id];
      button.dataset.status = condition ? 'stopped' : 'flowing';
      button.setAttribute('aria-label', condition ? `${L(node.name)}. ${L(condition)}` : L(node.name));
    }
    const stateLabel = stopped[state.node];
    $('#nodeState').hidden = !stateLabel;
    put('#nodeState', stateLabel);
    put('#routeState', serviceStatus(state.route));
  }

  function renderFlow() {
    const field = $('#fieldShare').valueAsNumber;
    flow = distribution(field);
    const volume = L(pair(`${field} of ${intakeLimit} units`, `${field} / ${intakeLimit} 单位`));
    $('#shareValue').textContent = volume;
    $('#fieldShare').setAttribute('aria-valuetext', volume);
    toggles('scenario', state.scenario);
    for (const [key, goal] of Object.entries(capacities)) {
      const card = $(`[data-service="${key}"]`);
      const value = flow[key];
      $('output', card).textContent = L(pair(`${value} / ${goal} units`, `${value} / ${goal} 单位`));
      $$('.unit-bar i', card).forEach((cell, i) => cell.classList.toggle('on', i < value));
      $('.service-state', card).textContent = L(serviceStatus(key));
    }
    renderMapStatus();
    paintMap();
  }

  function chooseNode(key) {
    state.node = key;
    if (routes[key]) state.route = key;
    else if (key === 'stream') state.frozen = false;
    else if (key !== 'stream' && state.route === 'field') state.route = 'homes';
    renderMapControls();
  }

  function setupMap() {
    const host = $('#flowMap');
    for (const [id, node] of Object.entries(nodes)) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'map-node';
      button.dataset.node = id;
      button.setAttribute('aria-controls', 'nodeNote routeChain');
      button.innerHTML = '<span class="node-hit" aria-hidden="true"></span><span class="node-label"></span>';
      $('.node-label', button).textContent = L(node.name);
      button.onclick = () => chooseNode(id);
      $('#mapNodes').appendChild(button);
    }
    for (const [key, goal] of Object.entries(capacities)) {
      const bar = $(`[data-service="${key}"] .unit-bar`);
      for (let i = 0; i < goal; i++) bar.appendChild(document.createElement('i'));
    }
    new ResizeObserver(([entry]) => {
      const {width, height} = entry.contentRect;
      if (!width || !height) return;
      map = WaterLandscape.create($('#landscape'), $('#flowCanvas'), width, height);
      for (const id of Object.keys(nodes)) {
        const {x, y} = map.positions[id];
        const button = $(`[data-node="${id}"]`);
        button.style.left = `${x}px`;
        button.style.top = `${y}px`;
      }
      paintMap();
    }).observe(host);
    const appear = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.target === host) mapVisible = entry.isIntersecting;
        else walkVisible = entry.isIntersecting;
      }
      syncAnimation();
    });
    appear.observe(host);
    appear.observe($('#walkTracks'));
    document.addEventListener('visibilitychange', syncAnimation);
    motionPreference.addEventListener('change', event => {
      paused = event.matches;
      walkPaused = event.matches;
      renderMapControls();
      renderWalkMotion();
    });
    function showAllRoutes() {
      state.frozen = false;
      state.node = 'stream';
    }
    $('#mapMotion').onclick = () => {
      if (state.frozen) showAllRoutes();
      else paused = !paused;
      renderMapControls();
    };
    $('#freezeRoute').onclick = () => {
      if (state.frozen) showAllRoutes();
      else {
        state.frozen = true;
        state.node = state.route;
      }
      renderMapControls();
    };
    $$('[data-scenario]').forEach(button => {
      button.onclick = () => {
        state.scenario = button.dataset.scenario;
        put('#scenarioNote', scenarios[state.scenario]);
        renderFlow();
      };
    });
    $$('[data-route]').forEach(button => { button.onclick = () => chooseNode(button.dataset.route); });
    $('#fieldShare').addEventListener('input', renderFlow);
  }

  const walkers = $$('.walk-track').map(track => $('.walker', track));
  const metersPerMinute = 60;
  const waitMinutes = 4;
  const nearDistance = 120;
  const maxDistance = Number($('#tapDistance').max);
  let hillDistance = $('#tapDistance').valueAsNumber;
  const walkTime = meters => 2 * meters / metersPerMinute + waitMinutes;

  function paintWalk() {
    [nearDistance, hillDistance].forEach((distance, index) => {
      const leg = distance / metersPerMinute;
      const progress = Math.max(0, Math.min(walkMinutes, leg, leg * 2 + waitMinutes - walkMinutes));
      const position = progress * metersPerMinute / maxDistance * 100;
      walkers[index].style.transform = `translateX(${position}%)`;
    });
  }

  function renderWalkMotion() {
    put('#walkMotion', walkPaused ? labels.playWalk : labels.pauseWalk);
    syncAnimation();
  }

  function renderWalk() {
    const trip = min => pair(`${min} min`, `${min} 分钟`);
    put('#nearTime', trip(walkTime(nearDistance)));
    put('#hillTime', trip(walkTime(hillDistance)));
    const distance = pair(`${hillDistance} m`, `${hillDistance} 米`);
    put('#distanceValue', distance);
    $('#tapDistance').setAttribute('aria-valuetext', L(distance));
    $('#hillTrack').style.setProperty('--tap-pos', `${hillDistance / maxDistance * 100}%`);
    paintWalk();
  }

  function speakLive(text, status) {
    // Live totals change with each adjustment, so only browser speech reads them.
    status.hidden = false;
    status.textContent = '';
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      status.textContent = L(labels.speechUnavailable);
      return;
    }
    Lab.stopSpeech();
    const voice = Lab.voiceFor(Lab.lang);
    const audio = new SpeechSynthesisUtterance(L(text));
    audio.lang = Lab.lang === 'zh' ? 'zh-CN' : 'en-US';
    if (voice) audio.voice = voice;
    audio.rate = Math.min(1.6, Lab.speakRate());
    audio.onerror = event => {
      if (!['canceled', 'interrupted'].includes(event.error)) status.textContent = L(labels.speechUnavailable);
    };
    try { speechSynthesis.speak(audio); }
    catch { status.textContent = L(labels.speechUnavailable); }
  }

  function readWalk() {
    const minutes = walkTime(hillDistance);
    speakLive(pair(
      `Riverside round trip, ${walkTime(nearDistance)} minutes. Hillside distance, ${hillDistance} meters one way. Hillside round trip, ${minutes} minutes.`,
      `河畔住户取水来回用时 ${walkTime(nearDistance)} 分钟。山坡住户单程 ${hillDistance} 米，取水来回用时 ${minutes} 分钟。`), $('#walkSpeechStatus'));
  }

  function readFlow() {
    speakLive(pair(
      `Homes received ${flow.homes} of ${capacities.homes} units. Clinic received ${flow.clinic} of ${capacities.clinic} units. Field received ${flow.field} of ${capacities.field} units.`,
      `住户收到 ${flow.homes} 单位，需求 ${capacities.homes} 单位。诊所收到 ${flow.clinic} 单位，需求 ${capacities.clinic} 单位。农田收到 ${flow.field} 单位，需求 ${capacities.field} 单位。`), $('#flowSpeechStatus'));
  }

  function renderPhoto() {
    toggles('detail', state.photo);
    put('#photoDetail', photoNotes[state.photo]);
  }

  function renderField() {
    toggles('place', state.place);
    const note = fieldNotes[state.place];
    put('#fieldTitle', note.title);
    put('#fieldNumber', note.number);
    put('#fieldContext', note.context);
    put('#fieldEvidence', note.evidence);
    put('#fieldCredit', note.credit);
    put('#fieldImageLink', note.imageLabel);
    put('#fieldStoryLink', note.storyLabel);
    $('#fieldImageLink').href = note.image;
    $('#fieldStoryLink').href = note.story;
  }

  const staticCopy = $$(':is(header, main) [data-zh], :is(header, main) [data-zh-html]').map(element => {
    const translated = document.createElement('template');
    if (element.dataset.zhHtml) translated.innerHTML = element.dataset.zhHtml;
    return pair(element.textContent.trim(), element.dataset.zh || translated.content.textContent.trim());
  });
  const { q: questionCount, right, wrong, nextQ, done, again } = Lab.UI;
  const formatPair = (template, replacements) => Object.fromEntries(Object.entries(template).map(([lang, value]) =>
    [lang, value.replace(/\{([a-z]+)\}/g, (_, key) => replacements[key])]));
  const quizCopy = [right, nextQ, again, ...quiz.flatMap((item, index) => {
    const correct = item.options[item.answer];
    return [item.q, ...item.options, item.explain, pair(wrong.en + correct.en, wrong.zh + correct.zh),
      formatPair(questionCount, {n: index + 1, t: quiz.length}), formatPair(done, {s: index, t: quiz.length})];
  }), formatPair(done, {s: quiz.length, t: quiz.length})];
  const dynamicCopy = [
    ...Object.values(nodes).flatMap(node => [node.name, node.detail]),
    ...Object.values(scenarios), ...Object.values(routes).map(route => route.text),
    ...Object.values(labels), ...Object.values(photoNotes),
    ...Object.values(fieldNotes).flatMap(note => Object.values(note).filter(value => typeof value !== 'string'))
  ];
  const toClips = copy => copy.flatMap(text => [[text.en, 'en'], [text.zh, 'zh']]);
  Lab.readAll(() => toClips([...staticCopy, ...$$('[data-nav]').map(node => pair(node.dataset.nav, node.dataset.navZh))]));
  Lab.readAll(() => $$('.water-deeper').flatMap(deep => {
    const previouslyOpen = deep.open;
    deep.open = true;
    try {
      return Lab.blockTexts(deep);
    } finally {
      deep.open = previouslyOpen;
    }
  }));
  if (Lab.collectAll) Lab.registerPool(toClips([...dynamicCopy, ...quizCopy]));

  Lab.ready(() => {
    setupMap();
    $('#tapDistance').addEventListener('input', event => {
      hillDistance = event.target.valueAsNumber;
      walkMinutes = 0;
      renderWalk();
    });
    $('#readNumbers').onclick = readWalk;
    $('#readFlow').onclick = readFlow;
    $('#walkMotion').onclick = () => {
      walkPaused = !walkPaused;
      renderWalkMotion();
    };
    $$('[data-detail]').forEach(button => {
      button.onclick = () => { state.photo = button.dataset.detail; renderPhoto(); };
    });
    $$('[data-place]').forEach(button => {
      button.onclick = () => { state.place = button.dataset.place; renderField(); };
    });
    const host = $('#quiz');
    Lab.quiz(host, quiz, {count: quiz.length});
    const question = $('.qtext', host);
    const feedback = $('.feedback', host);
    const next = $('.qnext', host);
    question.tabIndex = -1;
    feedback.setAttribute('role', 'status');
    const prepareQuizText = () => {
      $('span[data-noread]', question)?.removeAttribute('data-noread');
      if (feedback.textContent && !feedback.firstElementChild) {
        const verdict = document.createElement('p');
        verdict.textContent = feedback.textContent;
        feedback.replaceChildren(verdict);
      }
    };
    host.addEventListener('click', event => {
      prepareQuizText();
      if (event.detail === 0 && event.target.closest('.opt')) next.focus();
      if (event.target === next) question.focus();
    });
    Lab.onLang(prepareQuizText);
  });

  const localizedAttributes = $$('[data-aria-zh]').map(element => [element, element.getAttribute('aria-label')]);
  Lab.onLang(() => {
    for (const [element, en] of localizedAttributes) element.setAttribute('aria-label', L(pair(en, element.dataset.ariaZh)));
    if (!Lab.topic) document.title = L(pair('How Water Reaches a Village · Genius Classroom', '水怎样到达村庄？ · 天才课堂'));
    for (const [selector, text] of [['.lab-theme', Lab.UI.theme], ['.lab-voice', pair('Read-aloud voice', '朗读声音')]]) {
      const control = $(selector);
      if (control) {
        control.title = L(text);
        control.setAttribute('aria-label', L(text));
      }
    }
    $('.lab-nav .home')?.setAttribute('aria-label', L(Lab.UI.home));
    $('.lab-nav .crumb a')?.setAttribute('aria-label', L(Lab.subject));
    for (const [id, node] of Object.entries(nodes)) {
      put(`[data-node="${id}"] .node-label`, node.name);
    }
    $('#tapPhoto').alt = L(labels.alt);
    renderMapControls();
    put('#scenarioNote', scenarios[state.scenario]);
    renderFlow();
    renderWalk();
    renderWalkMotion();
    renderPhoto();
    renderField();
    $$('main [role="status"]').forEach(status => {
      if (status.id.endsWith('SpeechStatus') && status.textContent) status.textContent = L(labels.speechUnavailable);
    });
  });
})();
