(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const copy = (en, zh) => ({ en, zh });
  const cities = {
    nj: { name: copy('Nanjing', '南京'), x: 112, y: 105 },
    sz: { name: copy('Suzhou', '苏州'), x: 339, y: 184 },
    sh: { name: copy('Shanghai', '上海'), x: 508, y: 208 },
    hz: { name: copy('Hangzhou', '杭州'), x: 314, y: 335 }
  };
  const hubNames = {
    sh: copy('Shanghai Hongqiao', '上海虹桥站'),
    nj: copy('Nanjing', '南京')
  };
  const links = [
    { id: 'ns', from: 'nj', to: 'sz', km: 215, minutes: 65, line: 'east' },
    { id: 'ss', from: 'sz', to: 'sh', km: 85, minutes: 25, line: 'east' },
    { id: 'sh', from: 'sh', to: 'hz', km: 160, minutes: 45, line: 'south' },
    { id: 'nh', from: 'nj', to: 'hz', km: 250, minutes: 70, line: 'inland' }
  ];
  const settings = { destination: 'hz', rail: true, water: true, link: true, motionOverride: null };
  const messages = {
    on: copy('On', '开启'),
    off: copy('Off', '关闭'),
    open: copy('Open', '接通'),
    closed: copy('Closed', '断开'),
    pause: copy('Pause motion', '暂停动画'),
    play: copy('Play motion', '播放动画'),
    railOff: copy('Rail layer off', '铁路图层已关闭'),
    waterOff: copy('Shipping layer off', '航线图层已关闭'),
    noRail: copy('Turn on rail to see the passenger itinerary.', '开启铁路图层，即可查看旅客行程。'),
    noWater: copy('Turn on water to see the cargo itinerary.', '开启航线图层，即可查看货运行程。'),
    cargoRoute: copy('Nanjing Port → Waigaoqiao, Shanghai', '南京港 → 上海外高桥港区'),
    cargoNote: copy('Downriver to the estuary, where the river meets the sea.', '顺流而下，到达江水入海的河口。'),
    direct: copy('No change of trains in this model.', '在模型中，这段旅程不用换车。'),
    origin: copy('Suzhou, departure city', '苏州，出发城市'),
    pinUnchanged: copy('Release over a city dot to move the destination pin.', '在城市圆点上松开，即可移动终点标记。'),
    textbook: copy('PEP grade 8 geography · Southern China and the Yangtze River Delta', '人教版八年级地理下册 · 南方地区：长江三角洲地区'),
    voice: copy('Read-aloud voice', '朗读声音'),
    empty: copy('—', '—')
  };
  const stages = [
    copy('A suburban farm grows, picks and packs the greens.', '城郊农场种菜、采收，再把青菜装箱。'),
    copy('A truck follows roads into the city. Its route links farms and markets.', '卡车沿着道路进城，把农场与市场连起来。'),
    copy('A city restaurant buys the greens and serves them to customers.', '市区的餐馆买来青菜，做成菜肴端给顾客。')
  ];

  const quiz = [
    { q: copy('Which city lies northwest of Suzhou on the route map?', '交通图上，哪座城市位于苏州西北方？'),
      options: [copy('Nanjing', '南京'), copy('Shanghai', '上海'), copy('Hangzhou', '杭州')],
      answer: 0, explain: copy('With north at the top, Nanjing is above and to the left of Suzhou.', '图上方为北。南京在苏州的左上方，也就是西北方。') },
    { q: copy('A traveler goes from Suzhou to Hangzhou and changes trains at Shanghai Hongqiao. What is the interchange?', '旅客从苏州去杭州，在上海虹桥站换车。哪里是换乘枢纽？'),
      options: [copy('Suzhou', '苏州'), copy('Hangzhou', '杭州'), copy('Shanghai Hongqiao', '上海虹桥站')],
      answer: 2, explain: copy('An interchange is where the traveler switches routes. Hangzhou is the destination.', '换乘枢纽是旅客换车的地方。杭州是这段旅程的目的地。') },
    { q: copy('In the model, the Shanghai–Hangzhou rail link closes. How can a traveler get from Suzhou to Hangzhou?', '在模型中关闭沪杭铁路连线后，旅客怎样从苏州到杭州？'),
      options: [copy('Take a cargo ship straight to Hangzhou', '搭货船直达杭州'), copy('Take the rail detour via Nanjing', '乘火车绕经南京'), copy('Take the original route in the same time', '按原路走，用时不变')],
      answer: 1, explain: copy('The Nanjing route keeps Hangzhou reachable. The modeled trip grows from 85 to 150 minutes.', '仍能经南京到达杭州，但模型用时由 85 分钟增至 150 分钟。') },
    { q: copy('The rail clock shows 85 min and 245 km. What does 245 km describe?', '铁路行程显示“85 分钟、245 千米”。245 千米表示什么？'),
      options: [copy('Speed along the route', '沿途速度'), copy('Time spent changing trains', '换乘用时'), copy('Total modeled distance along the route', '模型中的路线总长')],
      answer: 2, explain: copy('Kilometers measure distance. Minutes measure time. Add the two rail legs to get 245 km.', '千米是距离单位，分钟是时间单位。两段铁路相加为 245 千米。') },
    { q: copy('What feature gives ships a route from inland Nanjing toward Shanghai?', '哪一地理事物为货船从内陆南京驶向上海提供了通道？'),
      options: [copy('Lake Tai', '太湖'), copy('The Yangtze River', '长江'), copy('The Shanghai–Hangzhou railway', '沪杭铁路')],
      answer: 1, explain: copy('The Yangtze connects inland ports with the river mouth near Shanghai.', '长江把内陆港口和上海附近的河口连在一起。') },
    { q: copy('Which example shows how a city and its suburbs depend on each other?', '哪个例子体现了市区和城郊之间的相互联系？'),
      options: [copy('A suburban farm supplies greens to a city restaurant.', '城郊农场给市区餐馆供应青菜。'), copy('A train changes direction in an empty yard.', '一列火车在空站场里改变行驶方向。'), copy('A mapmaker uses two colors for rivers.', '制图者用两种颜色表示河流。')],
      answer: 0, explain: copy('The farm grows food. The restaurant buys it and serves it to customers. Roads connect the two.', '农场种菜，餐馆买菜并供应给顾客。道路把两地连起来。') },
    { q: copy('Which source shows the rail corridors as mapped in 2018?', '哪份资料显示了 2018 年版地图收录的铁路走廊？'),
      options: [copy('The astronaut photograph from 2024', '2024 年的太空夜景照片'), copy('The dated railway map', '标有版本日期的铁路地图'), copy('The model’s passenger clock', '模型中的旅客时钟')],
      answer: 1, explain: copy('The 2018 rail map records the routes included in that edition. The night photo records city lights.', '2018 年版铁路图记录了当时收录的线路。夜景照片记录的是当时的城市灯光。') },
    { q: copy('A container moves from ship to train at Savannah. What role does Savannah play?', '集装箱在萨凡纳港从船上转到火车上。这里发挥了什么作用？'),
      options: [copy('Final market for every container', '每个集装箱的最终市场'), copy('Source of all the goods', '所有货物的产地'), copy('A transfer point linking water and rail', '衔接水运和铁路的转运点')],
      answer: 2, explain: copy('The port connects ships with the inland rail network. The container can continue toward Atlanta.', '港口把海运和内陆铁路连起来，集装箱可以继续运往亚特兰大。') }
  ];

  // Search the few possible paths, with an extra 15 minutes whenever the service changes.
  function bestTrip(destination, includeLink) {
    let best;
    function visit(city, stops, legs, minutes, km, interchange) {
      if (best && minutes >= best.minutes) return;
      if (city === destination) {
        best = { stops, legs, minutes, km, interchange };
        return;
      }
      for (const link of links) {
        if (link.id === 'sh' && !includeLink) continue;
        const next = link.from === city ? link.to : link.to === city ? link.from : '';
        if (!next || stops.includes(next)) continue;
        const previous = legs.at(-1);
        const change = previous && previous.line !== link.line;
        visit(next, [...stops, next], [...legs, link], minutes + link.minutes + (change ? 15 : 0), km + link.km, change ? city : interchange);
      }
    }
    visit('sz', ['sz'], [], 0, 0, null);
    return best;
  }

  const units = (number, lang, unit) => {
    if (lang === 'zh') return number + (unit === 'km' ? ' 千米' : ' 分钟');
    return number + ' ' + unit;
  };
  const railCopy = (trip, lang) => {
    if (!trip) return [messages.railOff[lang], messages.empty[lang], messages.empty[lang], messages.noRail[lang]];
    const hub = trip.interchange && hubNames[trip.interchange][lang];
    return [
      trip.stops.map(id => cities[id].name[lang]).join(' → '),
      units(trip.minutes, lang, 'min'),
      units(trip.km, lang, 'km'),
      hub ? (lang === 'zh' ? '在' + hub + '换乘，计 15 分钟。' : 'Change at ' + hub + '. Allow 15 minutes.') : messages.direct[lang]
    ];
  };
  const cargoCopy = (active, lang) => active
    ? [messages.cargoRoute[lang], lang === 'zh' ? '19 小时 30 分钟' : '19 h 30 min', units(350, lang, 'km'), messages.cargoNote[lang]]
    : [messages.waterOff[lang], messages.empty[lang], messages.empty[lang], messages.noWater[lang]];
  const cityLabel = (id, lang) => {
    const name = cities[id].name[lang];
    return id === 'sz' ? messages.origin[lang] : lang === 'zh' ? '把终点设为' + name : 'Set destination to ' + name;
  };
  const targets = ['nj', 'sh', 'hz'];
  const railFields = ['#railItinerary', '#railTime', '#railKm', '#railNote'];
  const cargoFields = ['#cargoItinerary', '#cargoTime', '#cargoKm', '#cargoNote'];
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const motionPlaying = () => settings.motionOverride ?? !motionPreference.matches;
  const map = $('#mapStage');
  const railSvg = Object.fromEntries(links.map(link => [link.id, $('#rail-' + link.id)]));
  const waterPath = $('#riverRoute');
  const trainLight = $('#trainLight');
  const shipLight = $('#shipLight');
  const select = $('#destination');
  const routeStatus = $('#routeStatus');
  const waterLength = waterPath.getTotalLength();
  let railTrack = [];
  let trackLength = 0;
  let animationId = 0;
  let elapsed = 0;
  let lastFrame = null;
  let inView = false;

  for (const [id, city] of Object.entries(cities)) {
    const marker = document.createElement(id === 'sz' ? 'span' : 'button');
    marker.className = 'map-city';
    marker.dataset.city = id;
    marker.style.left = (city.x / 640 * 100) + '%';
    marker.style.top = (city.y / 420 * 100) + '%';
    marker.innerHTML = '<i aria-hidden="true"></i><span class="city-name"></span>';
    if (id !== 'sz') marker.type = 'button';
    $('#mapCities').append(marker);
  }

  function renderMotionButton() {
    const playing = motionPlaying();
    const button = $('#motionButton');
    button.textContent = L(playing ? messages.pause : messages.play);
    if (!playing || document.hidden) stopCratePreview();
    if (playing && inView && !document.hidden && (settings.rail || settings.water)) {
      if (!animationId) animationId = requestAnimationFrame(animate);
    } else {
      cancelAnimationFrame(animationId);
      animationId = 0;
      lastFrame = null;
    }
  }

  function placeLight(light, path, length, offset, reversed = false) {
    const current = path.getPointAtLength(offset);
    const before = path.getPointAtLength(Math.max(0, offset - 1));
    const after = path.getPointAtLength(Math.min(length, offset + 1));
    const angle = Math.atan2(after.y - before.y, after.x - before.x) * 180 / Math.PI;
    light.setAttribute('transform', 'translate(' + current.x + ' ' + current.y + ') rotate(' + (angle + (reversed ? 180 : 0)) + ')');
  }
  function paint() {
    if (railTrack.length) {
      const phase = (elapsed / 5400 + .18) % 1;
      const traveled = trackLength * phase;
      const segment = railTrack.find(part => traveled < part.start + part.length) || railTrack.at(-1);
      const offset = traveled - segment.start;
      placeLight(trainLight, segment.path, segment.length, segment.reverse ? segment.length - offset : offset, segment.reverse);
      trainLight.style.opacity = Math.min(1, phase * 18, (1 - phase) * 18);
    }
    if (settings.water) {
      const phase = (elapsed / 9400 + .27) % 1;
      placeLight(shipLight, waterPath, waterLength, waterLength * phase);
      shipLight.style.opacity = Math.min(1, phase * 18, (1 - phase) * 18);
    }
  }
  function animate(now) {
    if (lastFrame !== null) elapsed += Math.min(now - lastFrame, 40);
    lastFrame = now;
    paint();
    animationId = requestAnimationFrame(animate);
  }
  function updateLabels() {
    const { lang } = Lab;
    for (const marker of $$('.map-city', map)) {
      const id = marker.dataset.city;
      $('.city-name', marker).textContent = cities[id].name[lang];
      if (id === 'sz') {
        marker.title = L(messages.origin);
        continue;
      }
      marker.setAttribute('aria-label', cityLabel(id, lang));
    }
    select.replaceChildren(...targets.map(id => new Option(cities[id].name[lang], id)));
    select.value = settings.destination;
  }
  const switchConfig = [
    ['rail', '#railSwitch', messages.on, messages.off],
    ['water', '#waterSwitch', messages.on, messages.off],
    ['link', '#linkSwitch', messages.open, messages.closed]
  ];
  function renderRoutes(change) {
    const trip = settings.rail ? bestTrip(settings.destination, settings.link) : null;
    $('#railLayer').toggleAttribute('hidden', !settings.rail);
    $('#waterLayer').toggleAttribute('hidden', !settings.water);
    trainLight.toggleAttribute('hidden', !trip);
    shipLight.toggleAttribute('hidden', !settings.water);
    $('#closedMark').toggleAttribute('hidden', settings.link);
    $('#linkSwitch').disabled = !settings.rail;
    railSvg.sh.classList.toggle('closed', !settings.link);
    Object.entries(railSvg).forEach(([id, path]) => path.classList.toggle('active', !!trip?.legs.some(leg => leg.id === id)));

    for (const [key, selector, on, off] of switchConfig) {
      const button = $(selector);
      button.setAttribute('aria-pressed', String(settings[key]));
      $('[data-state]', button).textContent = L(settings[key] ? on : off);
    }
    for (const marker of $$('.map-city', map)) {
      const id = marker.dataset.city;
      marker.classList.toggle('is-origin', id === 'sz');
      marker.classList.toggle('is-via', id === trip?.interchange);
      marker.classList.toggle('is-end', id === settings.destination);
    }
    select.value = settings.destination;
    for (const id of targets) $(`[data-city="${id}"]`, map).setAttribute('aria-pressed', String(id === settings.destination));
    const rail = railCopy(trip, Lab.lang);
    const cargo = cargoCopy(settings.water, Lab.lang);
    rail.forEach((value, index) => { $(railFields[index]).textContent = value; });
    cargo.forEach((value, index) => { $(cargoFields[index]).textContent = value; });
    if (change) routeStatus.textContent = (change === 'water' ? cargo : rail).filter(value => value !== '—').join(' · ');
    else routeStatus.textContent = '';

    trackLength = 0;
    railTrack = (trip?.legs || []).map((leg, index) => {
      const path = railSvg[leg.id];
      const length = path.getTotalLength();
      const start = trackLength;
      trackLength += length;
      return { path, length, start, reverse: trip.stops[index] !== leg.from };
    });
    paint();
    renderMotionButton();
  }
  function choose(id) {
    if (id === settings.destination && settings.rail) return;
    settings.destination = id;
    settings.rail = true;
    renderRoutes('rail');
  }

  // Only a drag that starts on the selected pin takes over the pointer. The rest of the map can scroll.
  let drag = null;
  let swallowClick = false;
  const ghost = $('#dragPin');
  function updateDrag(event) {
    if (!drag || event.pointerId !== drag.id) return;
    if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 6) drag.moved = true;
    if (!drag.moved) return;
    const box = map.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    ghost.hidden = false;
    ghost.style.left = Math.max(0, Math.min(box.width, x)) + 'px';
    ghost.style.top = Math.max(0, Math.min(box.height, y)) + 'px';
    let closest = 33;
    drag.target = null;
    for (const id of targets) {
      const city = cities[id];
      const distance = Math.hypot(x - city.x / 640 * box.width, y - city.y / 420 * box.height);
      if (distance < closest) {
        closest = distance;
        drag.target = id;
      }
    }
    for (const marker of $$('.map-city', map)) marker.classList.toggle('is-target', marker.dataset.city === drag.target);
  }
  function endDrag(event) {
    if (!drag || event.pointerId !== drag.id) return;
    if (event.type === 'pointerup') {
      updateDrag(event);
      if (drag.moved) {
        if (drag.target) choose(drag.target);
        else routeStatus.textContent = L(messages.pinUnchanged);
        swallowClick = true;
        setTimeout(() => { swallowClick = false; }, 0);
      }
    }
    ghost.hidden = true;
    $('.is-target', map)?.classList.remove('is-target');
    drag = null;
  }
  map.addEventListener('pointerdown', event => {
    const button = event.target.closest('button.is-end');
    if (!button || event.button !== 0 || drag) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false, target: null };
    button.setPointerCapture(event.pointerId);
  });
  map.addEventListener('pointermove', updateDrag);
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => map.addEventListener(type, endDrag));
  map.addEventListener('click', event => {
    const marker = event.target.closest('button[data-city]');
    if (marker && !swallowClick) choose(marker.dataset.city);
  });
  select.addEventListener('change', () => choose(select.value));
  switchConfig.forEach(([key, selector]) => {
    $(selector).addEventListener('click', () => {
      settings[key] = !settings[key];
      renderRoutes(key);
    });
  });
  $('#motionButton').addEventListener('click', () => {
    settings.motionOverride = !motionPlaying();
    renderMotionButton();
  });
  motionPreference.addEventListener('change', () => {
    settings.motionOverride = null;
    renderMotionButton();
  });
  document.addEventListener('visibilitychange', renderMotionButton);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    renderMotionButton();
  }).observe(map);

  const crateStage = $('#handoffStage');
  const range = $('#crateTrack');
  const crateProgress = $('#crateProgress');
  const stops = $$('[data-stage]');
  let previewFrame = 0;
  let currentStop = -1;

  function renderCrate(position, translate = false) {
    crateStage.style.setProperty('--crate-travel', position * .675 + '%');
    const percent = Math.round(position) + '%';
    if (crateProgress.value !== percent) crateProgress.value = percent;
    const stop = Math.round(+range.value / 50);
    if (stop !== currentStop || translate) {
      currentStop = stop;
      stops.forEach((button, index) => button.setAttribute('aria-pressed', String(index === stop)));
      $('#handoffText').textContent = L(stages[stop]);
    }
  }
  function stopCratePreview() {
    cancelAnimationFrame(previewFrame);
    previewFrame = 0;
  }
  function setCrate(position) {
    const rounded = Math.round(position);
    if (+range.value !== rounded) range.value = rounded;
    renderCrate(position);
  }
  function playCratePreview() {
    let start;
    const frame = now => {
      start ??= now;
      const t = Math.min(1, (now - start) / 3000);
      setCrate(100 * t * t * (3 - 2 * t));
      previewFrame = t < 1 ? requestAnimationFrame(frame) : 0;
    };
    previewFrame = requestAnimationFrame(frame);
  }
  const cratePreview = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    cratePreview.disconnect();
    if (motionPlaying() && !document.hidden && !$('.handoff').contains(document.activeElement)) playCratePreview();
  }, { threshold: .5 });
  cratePreview.observe(crateStage);
  range.addEventListener('focus', stopCratePreview);
  range.addEventListener('pointerdown', stopCratePreview);
  range.addEventListener('input', () => {
    stopCratePreview();
    delete crateStage.dataset.jump;
    renderCrate(+range.value);
  });
  stops.forEach((button, index) => button.addEventListener('click', () => {
    stopCratePreview();
    crateStage.dataset.jump = '';
    setCrate(50 * index);
  }));

  const historicMap = $('#historicMap');
  const historicLabel = $('#historicLabel');
  const historicButtons = $$('[data-map-view]');
  function renderHistoric(view) {
    historicMap.dataset.view = view;
    historicLabel.hidden = view === 'overview';
    historicLabel.textContent = view === 'overview' ? '' : L(cities[view].name);
    historicButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.mapView === view)));
  }
  historicButtons.forEach(button => button.addEventListener('click', () => renderHistoric(button.dataset.mapView)));

  // Include closed details and alternate labels. Clocks and scrubber percentages stay as live values.
  Lab.readAll(() => {
    const list = [];
    for (const lang of ['en', 'zh']) {
      const staticCopy = el => lang === 'zh' ? el.dataset.zh : el.dataset.en || el.textContent;
      const add = (...texts) => texts.forEach(text => {
        Lab.paragraphClips(text.trim(), lang).forEach(clip => list.push([clip, lang]));
      });
      for (const element of $$('main [data-zh], .delta-hero [data-zh]')) {
        add(staticCopy(element));
      }
      for (const section of $$('main [data-nav]')) add(lang === 'zh' ? section.dataset.navZh : section.dataset.nav);
      for (const element of $$('.delta-hero [data-zh-html]')) {
        const html = lang === 'zh' ? element.dataset.zhHtml : element.dataset.enHtml;
        if (html) add(new DOMParser().parseFromString(html, 'text/html').body.textContent);
      }
      add('CC BY-SA 2.0');
      add(...Object.values(messages).filter(item => item !== messages.empty).map(item => item[lang]));
      add(...stages.map(item => item[lang]));
      add($$('#mapCaption [data-zh]').map(staticCopy).join(' '));
      for (const [id, city] of Object.entries(cities)) add(city.name[lang], cityLabel(id, lang));
      for (const value of [false, true]) {
        for (const target of targets) {
          const [itinerary, , , note] = railCopy(bestTrip(target, value), lang);
          add(itinerary, note);
        }
        for (const [, selector, on, off] of switchConfig) {
          const label = $(selector + ' [data-zh]');
          add(staticCopy(label) + ' ' + (value ? on[lang] : off[lang]));
        }
      }
    }
    return list;
  });
  if (Lab.collectAll) {
    const ui = Lab.UI;
    const spoken = text => text.replace(/[✅❌🎉▶↺]/gu, '').trim();
    Lab.registerPool(['en', 'zh'].flatMap(lang => {
      const rows = quiz.flatMap(item => [
        item.q[lang], ...item.options.map(option => option[lang]), item.explain[lang],
        spoken(ui.wrong[lang] + item.options[item.answer][lang])
      ]);
      rows.push(spoken(ui.right[lang]), spoken(ui.nextQ[lang]), spoken(ui.again[lang]));
      for (let index = 1; index <= quiz.length; index++) {
        rows.push(ui.q[lang].replace('{n}', index).replace('{t}', quiz.length));
      }
      for (let score = 0; score <= quiz.length; score++) {
        rows.push(spoken(ui.done[lang].replace('{s}', score).replace('{t}', quiz.length)));
      }
      return rows.map(text => [text, lang]);
    }));
  }
  Lab.onLang(() => {
    $('.lab-footer > p').textContent = L(messages.textbook);
    for (const [selector, label] of [['.lab-voice', messages.voice], ['.lab-theme', Lab.UI.theme]]) {
      const button = $(selector);
      button.title = L(label);
      button.setAttribute('aria-label', L(label));
    }
    updateLabels();
    renderRoutes();
    renderCrate(+range.value, true);
    renderHistoric(historicMap.dataset.view);
  });
  Lab.ready(() => {
    const host = $('#quiz');
    Lab.quiz(host, quiz, { count: quiz.length });
    const question = $('.qtext', host);
    const options = $('.opts', host);
    const feedback = $('.feedback', host);
    const explanation = $('.explain', host);
    const next = $('.qnext', host);
    question.id = 'deltaQuestion';
    question.tabIndex = -1;
    options.setAttribute('role', 'group');
    options.setAttribute('aria-labelledby', question.id);
    feedback.id = 'deltaFeedback';
    explanation.id = 'deltaRationale';
    next.setAttribute('aria-describedby', feedback.id + ' ' + explanation.id);
    host.addEventListener('click', event => {
      if (event.target.closest('.opt')) next.focus({ preventScroll: true });
      else if (event.target.closest('.qnext')) question.focus();
    });
  });
})();
