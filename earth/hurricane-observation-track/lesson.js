(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const pair = (en, zh) => ({en, zh});
  const say = Lab.L;
  const coast = pair('Caribbean Sea', '加勒比海');
  const gulf = pair('Gulf of Mexico', '墨西哥湾');
  const cuba = pair('Crossing western Cuba', '穿过古巴西部');
  const atlantic = pair('Atlantic Ocean', '大西洋');
  const inland = pair('Inland Florida', '佛罗里达内陆');
  // Selected rows from NOAA NHC Hurricane Ian report, Table 1. Longitudes are west.
  const track = [
    [26, '18:00', 19.7, 83.0, 80, coast],
    [27, '00:00', 20.8, 83.3, 85, coast],
    [27, '06:00', 21.8, 83.6, 100, coast],
    [27, '08:30', 22.2, 83.7, 110, pair('Landfall near La Coloma, Cuba', '在古巴拉科洛马附近登陆'), 'cuba'],
    [27, '12:00', 22.6, 83.6, 100, cuba],
    [27, '18:00', 23.5, 83.3, 105, gulf],
    [28, '00:00', 24.4, 83.0, 105, gulf],
    [28, '02:00', 24.6, 82.9, 110, pair('Dry Tortugas landfall', '在干龟群岛登陆'), 'tortugas'],
    [28, '06:00', 25.2, 82.9, 120, gulf],
    [28, '12:00', 26.0, 82.7, 140, pair('Peak over the Gulf', '在墨西哥湾达到最强'), 'peak'],
    [28, '18:00', 26.6, 82.4, 135, gulf],
    [28, '19:05', 26.7, 82.2, 130, pair('Landfall on Cayo Costa, Florida', '在佛罗里达州卡约科斯塔岛登陆'), 'cayo'],
    [28, '20:35', 26.8, 82.0, 125, pair('Landfall near Punta Gorda, Florida', '在佛罗里达州蓬塔戈尔达附近登陆'), 'punta'],
    [29, '00:00', 27.2, 81.7, 100, inland, 'inland'],
    [29, '06:00', 27.7, 81.1, 65, inland],
    [29, '12:00', 28.4, 80.6, 60, pair('Near Florida’s Atlantic coast', '佛罗里达州大西洋沿岸附近')],
    [29, '18:00', 28.9, 80.1, 65, atlantic],
    [30, '00:00', 29.6, 79.4, 70, atlantic],
    [30, '12:00', 31.5, 79.0, 75, atlantic],
    [30, '18:05', 33.3, 79.2, 70, pair('Landfall near Georgetown, South Carolina', '在南卡罗来纳州乔治敦附近登陆'), 'georgetown']
  ].map(([day, clock, lat, west, wind, place, event]) => {
    const iso = `2022-09-${day}T${clock}:00Z`;
    return {day, clock, lat, west, wind, place, event, iso, ms: Date.parse(iso)};
  });
  const cayo = track.findIndex(row => row.event === 'cayo');
  const film = byId('ian-movie');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const trackSlider = byId('track-time');
  const mapControl = byId('map-control');
  const coastSlider = byId('coast-position');
  const pins = [];
  let cursor = 5;
  let timer = 0;
  let hasInference = false;
  let filmWanted = !motion.matches;
  let inView = false;
  let filmMessage;
  let notebookMessage;

  const words = {
    filmPlay: pair('Play imagery', '播放影像'),
    filmPause: pair('Pause imagery', '暂停影像'),
    filmUnavailable: pair('Satellite still', '卫星静态影像'),
    filmFallback: pair('The still shows Ian’s eye. The imagery archive has the original time-lapse.', '静态图像显示伊恩的风眼。原始延时影像可在资料库中观看。'),
    filmRetry: pair('Select Play imagery to try again.', '点按“播放影像”重试。'),
    trackPlay: pair('Play track', '播放路径'),
    trackPause: pair('Pause track', '暂停路径'),
    trackReplay: pair('Replay track', '重播路径'),
    pin: pair('Pin this record', '固定这条记录'),
    unpin: pair('Unpin record', '取消固定'),
    remove: pair('Remove', '移除'),
    full: pair('Remove a pin to save another.', '移除一条已固定的记录后，就可以换一条。'),
    empty: pair('Your pinned records appear here.', '固定的记录会显示在这里。'),
    one: pair('Pin one more record to compare winds.', '再固定一条记录，就能比较两次风速。'),
    keepInference: pair('Pin process inference', '固定这条过程推断'),
    dropInference: pair('Remove process inference', '移除这条过程推断'),
    forecastNote: pair('Forecasters used the data and models they had at 15:00 UTC on September 27. That was 21 hours earlier.', '预报员用 9 月 27 日 15:00（UTC）已有的资料和模型作出预报。那是 21 小时前。'),
    bestNote: pair('Scientists later used aircraft and satellite observations, among other data. The estimate was 25 kt above the forecast.', '气象学家后来用飞机、卫星等观测资料估算风速。结果比先前的预报高 25 节。')
  };
  const surfaces = [
    {position:pair('Over the ocean', '海上'), note:pair('Warm seawater supplies moisture. Rising air carries water vapor toward the cloud.', '暖海补充水汽。湿空气上升，把水汽带到云层。')},
    {position:pair('At the coast', '海岸'), note:pair('The storm straddles land and sea. Some of the air entering it still comes from over warm water.', '风暴横跨陆地和海洋。流入风暴的空气仍有一部分来自暖海上空。')},
    {position:pair('Over land', '内陆'), note:pair('The supply from the ocean drops. The storm can still carry moist air inland and produce heavy rain.', '来自海洋的水汽补给减少。风暴仍可把湿空气带入内陆，造成暴雨。')}
  ];
  const dateText = row => pair(`Sep ${row.day} · ${row.clock} UTC`, `9 月 ${row.day} 日 · ${row.clock}（UTC）`);
  const unitText = wind => pair(`${wind} kt`, `${wind} 节`);
  const summaryText = row => pair(
    `${dateText(row).en} · ${unitText(row.wind).en}`,
    `${dateText(row).zh} · ${unitText(row.wind).zh}`
  );
  function category(wind) {
    const number = [64, 83, 96, 113, 137].filter(limit => wind >= limit).length;
    return number ? pair(`Category ${number}`, `${number} 级飓风`) : pair('Tropical storm', '热带风暴');
  }
  function elapsedText(minutes) {
    const hours = Math.floor(minutes / 60);
    const remainder = minutes % 60;
    return pair(
      [hours && `${hours} ${hours === 1 ? 'hour' : 'hours'}`, remainder && `${remainder} ${remainder === 1 ? 'minute' : 'minutes'}`].filter(Boolean).join(' '),
      [hours && `${hours} 小时`, remainder && `${remainder} 分钟`].filter(Boolean).join(' ')
    );
  }
  function compareText(first, second) {
    const difference = second.wind - first.wind;
    const elapsed = elapsedText(Math.round((second.ms - first.ms) / 60000));
    if (!difference) return pair(`Both records show ${first.wind} kt, ${elapsed.en} apart.`, `两条记录相隔 ${elapsed.zh}，风速都是 ${first.wind} 节。`);
    const change = Math.abs(difference);
    return difference > 0
      ? pair(`Wind rose by ${change} kt in ${elapsed.en}.`, `风速在 ${elapsed.zh}内上升了 ${change} 节。`)
      : pair(`Wind fell by ${change} kt in ${elapsed.en}.`, `风速在 ${elapsed.zh}内下降了 ${change} 节。`);
  }

  const svgNS = 'http://www.w3.org/2000/svg';
  function draw(parent, tag, attrs) {
    const node = document.createElementNS(svgNS, tag);
    for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
    parent.append(node);
    return node;
  }
  const linePoints = points => points.map(point => point.join(',')).join(' ');
  const mapXY = row => [(92 - row.west) * 18, (34.5 - row.lat) * 20].map(Math.round);
  const map = byId('track-map');
  for (const x of [36, 108, 180, 252, 324]) draw(map, 'path', {class:'ian-gridline', d:`M${x} 0V320`});
  for (const y of [50, 130, 210, 290]) draw(map, 'path', {class:'ian-gridline', d:`M0 ${y}H360`});
  const mapPoints = track.map(mapXY);
  draw(map, 'polyline', {class:'ian-route', points:linePoints(mapPoints)});
  const traveled = draw(map, 'polyline', {class:'ian-traveled'});
  for (const [index, [x, y]] of mapPoints.entries()) {
    const event = track[index].event;
    if (event && !['inland','peak'].includes(event)) {
      draw(map, 'path', {class:'ian-map-point ian-landfall', d:`M${x} ${y - 4}l4 4-4 4-4-4z`});
    } else {
      draw(map, 'circle', {class:'ian-map-point', cx:x, cy:y, r:2.6});
    }
  }
  const mapCursor = draw(map, 'g', {class:'ian-map-cursor'});
  draw(mapCursor, 'circle', {class:'ian-map-target', r:10});
  draw(mapCursor, 'circle', {class:'ian-center-mark', r:2.8});

  const plot = byId('wind-chart');
  const firstMS = track[0].ms;
  const totalMS = track.at(-1).ms - firstMS;
  const plotPoints = track.map(row => [37 + (row.ms - firstMS) / totalMS * 270, 128 - (row.wind - 50) * 1.17]);
  const [landX] = plotPoints[cayo];
  const series = linePoints(plotPoints);
  for (const y of [11, 69.5, 128]) draw(plot, 'path', {class:'ian-plot-grid', d:`M37 ${y}H307`});
  draw(plot, 'polygon', {class:'ian-area', points:`37,128 ${series} 307,128`});
  draw(plot, 'path', {class:'ian-landfall-line', d:`M${landX} 9V128`});
  draw(plot, 'polyline', {class:'ian-plot-series', points:series});
  for (const [x, y] of plotPoints) draw(plot, 'circle', {class:'ian-plot-dot', cx:x, cy:y, r:2});
  const plotPins = draw(plot, 'g', {});
  const plotCursor = draw(plot, 'circle', {class:'ian-plot-cursor', r:5.5});
  const tableCells = track.map(() => {
    const row = byId('records').insertRow();
    return [row.insertCell(), row.insertCell(), row.insertCell()];
  });

  function setTrackButton() {
    byId('track-play').textContent = say(timer ? words.trackPause : cursor === track.length - 1 ? words.trackReplay : words.trackPlay);
  }
  function renderTrack() {
    const row = track[cursor];
    const date = byId('record-date');
    date.dateTime = row.iso;
    date.textContent = say(dateText(row));
    byId('record-wind').textContent = say(unitText(row.wind));
    byId('record-place').textContent = say(row.place);
    byId('record-class').textContent = say(category(row.wind));
    trackSlider.value = cursor;
    trackSlider.setAttribute('aria-valuetext', say(summaryText(row)));
    mapControl.setAttribute('aria-valuenow', cursor + 1);
    mapControl.setAttribute('aria-valuetext', say(summaryText(row)));
    byId('track-back').disabled = cursor === 0;
    byId('track-next').disabled = cursor === track.length - 1;
    const pinned = pins.includes(cursor);
    const button = byId('pin-record');
    button.textContent = say(pinned ? words.unpin : words.pin);
    button.setAttribute('aria-pressed', pinned);
    const [mapX, mapY] = mapPoints[cursor];
    mapCursor.style.transform = `translate(${mapX}px, ${mapY}px)`;
    traveled.setAttribute('points', linePoints(mapPoints.slice(0, cursor + 1)));
    const [plotX, plotY] = plotPoints[cursor];
    plotCursor.style.transform = `translate(${plotX}px, ${plotY}px)`;
    setTrackButton();
  }

  function renderNotebook() {
    const list = byId('pins');
    list.replaceChildren();
    plotPins.replaceChildren();
    for (const index of pins) {
      const li = document.createElement('li');
      li.className = 'ian-pin';
      const description = document.createElement('span');
      description.textContent = say(summaryText(track[index]));
      const remove = document.createElement('button');
      remove.className = 'ian-btn';
      remove.type = 'button';
      remove.textContent = say(words.remove);
      remove.setAttribute('aria-label', `${say(words.remove)} · ${description.textContent}`);
      remove.addEventListener('click', () => {
        togglePin(index);
        (list.querySelector('button') || byId('notebook').querySelector('[data-jump]')).focus();
      });
      li.append(description, remove);
      markReadable(description);
      markReadable(remove);
      list.append(li);
      const [x, y] = plotPoints[index];
      draw(plotPins, 'circle', {class:'ian-plot-pin', cx:x, cy:y, r:9});
    }
    document.querySelectorAll('[data-jump]').forEach(button => {
      button.setAttribute('aria-pressed', pins.some(index => track[index].event === button.dataset.jump));
    });
    const normal = pins.length === 2 ? compareText(...pins.map(index => track[index])) : pins.length ? words.one : words.empty;
    byId('comparison').textContent = say(normal);
    const hint = byId('pin-status');
    hint.hidden = notebookMessage?.area !== 'notebook';
    hint.textContent = hint.hidden ? '' : say(notebookMessage.text);
    const transportHint = byId('pin-transport-status');
    transportHint.hidden = notebookMessage?.area !== 'transport';
    transportHint.textContent = transportHint.hidden ? '' : say(notebookMessage.text);
    byId('inference-link').hidden = hasInference;
    byId('saved-inference').hidden = !hasInference;
    byId('notebook-finished').hidden = !(hasInference && pins.length === 2);
    const inference = byId('pin-inference');
    inference.textContent = say(hasInference ? words.dropInference : words.keepInference);
    inference.setAttribute('aria-pressed', hasInference);
  }
  function stopTrack() {
    clearInterval(timer);
    timer = 0;
    setTrackButton();
  }
  function selectRecord(index) {
    stopTrack();
    cursor = Math.max(0, Math.min(track.length - 1, index));
    renderTrack();
  }
  function renderModel() {
    const value = Number(coastSlider.value);
    const surface = surfaces[value];
    byId('engine-diagram').dataset.position = value;
    byId('surface-note').textContent = say(surface.note);
    byId('model-position').textContent = say(surface.position);
    coastSlider.setAttribute('aria-valuetext', say(surface.position));
  }
  let showBest = false;
  function renderEvidence() {
    byId('show-forecast').setAttribute('aria-pressed', !showBest);
    byId('show-best').setAttribute('aria-pressed', showBest);
    byId('forecast-value').textContent = say(unitText(115));
    byId('best-value').textContent = say(unitText(140));
    byId('evidence-time').textContent = say(showBest ? words.bestNote : words.forecastNote);
  }
  byId('show-forecast').addEventListener('click', () => { showBest = false; renderEvidence(); });
  byId('show-best').addEventListener('click', () => { showBest = true; renderEvidence(); });
  new IntersectionObserver(([entry]) => {
    entry.target.classList.toggle('ian-model-visible', entry.isIntersecting);
  }, {threshold:0.25}).observe(byId('engine-diagram'));
  const filmButton = byId('film-motion');
  function renderFilm() {
    filmButton.textContent = say(filmButton.disabled ? words.filmUnavailable : filmWanted ? words.filmPause : words.filmPlay);
    const message = byId('film-message');
    message.hidden = !filmMessage;
    message.textContent = say(filmMessage);
  }
  function syncFilm() {
    if (!filmButton.disabled && filmWanted && inView && !document.hidden) {
      film.play().catch(error => {
        if (error.name === 'AbortError' || filmButton.disabled) return;
        filmWanted = false;
        filmMessage = words.filmRetry;
        renderFilm();
      });
    } else film.pause();
    renderFilm();
  }
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncFilm();
  }, {threshold:0.08}).observe(film);
  filmButton.addEventListener('click', () => {
    filmWanted = !filmWanted;
    filmMessage = undefined;
    syncFilm();
  });
  function showStill() {
    filmButton.disabled = true;
    filmWanted = false;
    filmMessage = words.filmFallback;
    renderFilm();
  }
  film.addEventListener('error', showStill);
  film.querySelector('source').addEventListener('error', showStill);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopTrack();
    syncFilm();
  });
  motion.addEventListener('change', event => {
    if (event.matches) {
      filmWanted = false;
      stopTrack();
      syncFilm();
    }
  });
  const sstToggle = byId('sst-toggle');
  const sstLayer = byId('sst-layer');
  function setOceanLayer(open) {
    sstLayer.hidden = !open;
    sstToggle.setAttribute('aria-expanded', open);
    const target = open ? sstLayer : sstToggle;
    target.focus({preventScroll:true});
    target.scrollIntoView({block:open ? 'start' : 'nearest', behavior:motion.matches ? 'instant' : 'smooth'});
  }
  sstToggle.addEventListener('click', () => setOceanLayer(sstLayer.hidden));
  byId('sst-close').addEventListener('click', () => setOceanLayer(false));
  sstLayer.addEventListener('keydown', event => { if (event.key === 'Escape') setOceanLayer(false); });

  trackSlider.max = track.length - 1;
  trackSlider.addEventListener('input', () => selectRecord(Number(trackSlider.value)));
  mapControl.addEventListener('click', event => {
    const bounds = map.getBoundingClientRect();
    const x = (event.clientX - bounds.left) * 360 / bounds.width;
    const y = (event.clientY - bounds.top) * 320 / bounds.height;
    const distance = ([pointX, pointY]) => Math.hypot(pointX - x, pointY - y);
    const closest = mapPoints.reduce((best, point, index) => distance(point) < distance(mapPoints[best]) ? index : best, 0);
    selectRecord(closest);
  });
  mapControl.addEventListener('keydown', event => {
    const targets = {ArrowLeft:cursor - 1, ArrowDown:cursor - 1, ArrowRight:cursor + 1, ArrowUp:cursor + 1, Home:0, End:track.length - 1};
    if (!Object.hasOwn(targets, event.key)) return;
    event.preventDefault();
    selectRecord(targets[event.key]);
  });
  byId('track-back').addEventListener('click', () => selectRecord(cursor - 1));
  byId('track-next').addEventListener('click', () => selectRecord(cursor + 1));
  byId('track-play').addEventListener('click', () => {
    if (timer) return stopTrack();
    if (cursor === track.length - 1) selectRecord(0);
    timer = setInterval(() => {
      cursor++;
      if (cursor === track.length - 1) stopTrack();
      renderTrack();
    }, 625);
    setTrackButton();
  });
  const pinCountText = count => pair(`${count} of 2 records pinned.`, `已固定 ${count} 条记录，共可固定 2 条。`);
  function togglePin(index, area = 'notebook') {
    stopTrack();
    const picked = pins.indexOf(index);
    const full = picked < 0 && pins.length === 2;
    if (picked >= 0) pins.splice(picked, 1);
    else if (!full) {
      pins.push(index);
      pins.sort((a, b) => a - b);
    }
    notebookMessage = {area, text:full ? words.full : pinCountText(pins.length)};
    renderTrack();
    renderNotebook();
  }
  document.querySelectorAll('[data-jump]').forEach(button => {
    button.addEventListener('click', () => togglePin(track.findIndex(row => row.event === button.dataset.jump)));
  });
  byId('pin-record').addEventListener('click', () => togglePin(cursor, 'transport'));
  coastSlider.addEventListener('input', renderModel);
  byId('pin-inference').addEventListener('click', () => { hasInference = !hasInference; renderNotebook(); });

  const question = (q, options, explain) => ({q, options, explain, answer:0});
  const quiz = [
    question(pair('Which happened first in Ian’s best-track record?', '在伊恩的最佳路径记录中，哪件事最早发生？'), [
      pair('Ian made landfall in western Cuba.', '伊恩在古巴西部登陆。'),
      pair('Ian reached peak winds of 140 kt.', '伊恩的风速达到最高值 140 节。'),
      pair('Ian made landfall near Cayo Costa.', '伊恩在卡约科斯塔岛附近登陆。')
    ], pair('Ian made landfall in Cuba on September 27. It reached peak strength and landed on Cayo Costa the next day.', '伊恩于 9 月 27 日在古巴登陆。次日，它达到最强，随后在卡约科斯塔岛登陆。')),
    question(pair('What does “130 kt at 19:05 UTC” describe at Cayo Costa?', '卡约科斯塔岛附近的记录“19:05（UTC），130 节”表示什么？'), [
      pair('An estimated maximum sustained wind at a stated time', '在指定时刻估算的最大持续风速'),
      pair('The speed of the storm center across the map', '风暴中心在地图上的移动速度'),
      pair('The amount of rain expected that evening', '当晚预计的降雨量')
    ], pair('It was the strongest one-minute average wind estimated near the surface at that time. UTC gives the time standard.', '这是当时近地面估算的一分钟平均风速的最大值。UTC 表示统一的时间基准。')),
    question(pair('At 19:05 UTC, Ian’s center reached Cayo Costa. What does “landfall” mean here?', '19:05（UTC），伊恩的中心到达卡约科斯塔岛附近。这里的“登陆”指什么？'), [
      pair('The storm center crossed the coast.', '风暴中心越过海岸。'),
      pair('The first rain reached the coast.', '第一阵雨到达海岸。'),
      pair('The storm’s winds reached their peak.', '风暴的风速达到最高值。')
    ], pair('Rain and wind can arrive before the center. Landfall is timed by where the center crosses the coast.', '风和雨可以比风暴中心更早到达。登陆时间以中心越过海岸的时刻为准。')),
    question(pair('How much did wind fall from 130 kt at Cayo Costa to 100 kt inland?', '从卡约科斯塔岛附近的 130 节到内陆的 100 节，风速下降了多少？'), [
      pair('30 kt', '30 节'), pair('13 kt', '13 节'), pair('230 kt', '230 节')
    ], pair('Subtract 100 from 130. These records are 4 hours and 55 minutes apart.', '用 130 减去 100。两条记录相隔 4 小时 55 分钟。')),
    question(pair('Which process releases heat into the air in Ian’s clouds?', '伊恩的云中，哪个过程向空气放热？'), [
      pair('Water vapor condenses into droplets.', '水汽凝结成小水滴。'),
      pair('Seawater evaporates at the surface.', '海水在海面蒸发。'),
      pair('Dry air moves past the storm.', '干空气从风暴旁经过。')
    ], pair('Evaporation takes in energy at the surface. Condensation releases energy in the clouds.', '蒸发在海面吸收能量。凝结在云中释放能量。')),
    question(pair('What else can affect intensity over warm water?', '风暴在暖海上时，还有什么会影响它的强度？'), [
      pair('Wind shear that tilts and disrupts the storm', '可能吹偏云团、打乱风暴结构的风切变'),
      pair('The choice of knots or kilometers per hour', '采用节还是千米每小时作单位'),
      pair('The name given to the storm', '给风暴起的名字')
    ], pair('A large change in wind with height can disrupt the storm’s circulation.', '如果风速或风向随高度变化很大，风暴的环流就可能受到破坏。')),
    question(pair('What can NASA’s September 26 temperature map tell us?', 'NASA 的 9 月 26 日海温图能告诉我们什么？'), [
      pair('Where the sea surface was warm on September 26', '9 月 26 日哪里的海面较暖'),
      pair('How warm the deep water was on September 28', '9 月 28 日深层海水的温度'),
      pair('How strong Ian would be at Florida landfall', '伊恩在佛罗里达登陆时的强度')
    ], pair('The map shows one day at the surface. Storm strength also depends on the atmosphere.', '海温图只显示某一天的海面温度。风暴强度还受大气条件影响。')),
    question(pair('Which statement is a forecast?', '哪句话属于预报？'), [
      pair('Ian’s center could pass near Florida tomorrow.', '伊恩的中心明天可能经过佛罗里达附近。'),
      pair('Terra imaged Ian near Cuba on September 27.', 'Terra 卫星在 9 月 27 日拍到了古巴附近的伊恩。'),
      pair('The best track puts Cayo Costa landfall at 19:05 UTC.', '最佳路径记录显示，登陆卡约科斯塔岛附近的时刻是 19:05（UTC）。')
    ], pair('The forecast estimates a future location. The image and best track describe earlier events.', '预报估计未来的位置。卫星影像和最佳路径记录描述已经发生的事。'))
  ];

  const quizBox = byId('quiz');
  Lab.quiz(quizBox, quiz, {count:quiz.length, pool:quiz});
  const questionText = quizBox.querySelector('.qtext');
  const quizFeedback = quizBox.querySelector('.feedback');
  const nextQuestion = quizBox.querySelector('.qnext');
  questionText.tabIndex = -1;
  quizFeedback.setAttribute('role', 'status');
  quizBox.addEventListener('click', event => {
    if (event.target.closest('.opt')) nextQuestion.focus();
    if (event.target === nextQuestion) questionText.focus();
  });

  const clips = (value, lang) => Lab.paragraphClips(value, lang).map(text => [text, lang]);
  const languageRows = rows => rows.flatMap(({en, zh}) => [...clips(en, 'en'), ...clips(zh, 'zh')]);
  const staticLessons = [...document.querySelectorAll('main [data-zh]')];
  const liveText = [
    ...document.querySelectorAll('main [data-zh]:is(a,button,label,summary,small,span)'),
    ...document.querySelectorAll('#record-date,#record-wind,#record-class,#record-place,#comparison,#model-position,#surface-note,#film-motion,#track-play,#pin-record,#pin-inference,#film-message,#pin-transport-status,#pin-status,#forecast-value,#best-value,#evidence-time'),
    quizFeedback, nextQuestion
  ];
  function markReadable(node) {
    const copy = node.cloneNode(true);
    copy.querySelectorAll('rt,rp,.py,[aria-hidden="true"]').forEach(annotation => annotation.remove());
    const text = copy.textContent.replace(/\s+/g, ' ').trim();
    const parts = text ? clips(text, Lab.lang).map(([part]) => part) : [];
    const data = JSON.stringify(parts);
    if (node.dataset.readPara !== data) node.dataset.readPara = data;
    node.lang = Lab.lang;
  }
  const onReadableChange = new MutationObserver(changes => {
    for (const {target} of changes) markReadable(target);
  });
  for (const node of liveText) onReadableChange.observe(node, {childList:true});
  function markQuizText() {
    const counter = questionText.querySelector('[data-noread]');
    if (counter) {
      counter.removeAttribute('data-noread');
      markReadable(counter);
    }
    quizBox.querySelectorAll('.opt,.explain').forEach(markReadable);
  }
  const quizTextObserver = new MutationObserver(markQuizText);
  for (const node of [questionText, quizBox.querySelector('.opts'), quizBox.querySelector('.explain')]) {
    quizTextObserver.observe(node, {childList:true});
  }
  markQuizText();

  const curriculum = pair('Earth science · Georgia S6E4e · PEP geography: weather, climate, and weather hazards',
    '地球科学 · 佐治亚州 S6E4e · 人教版地理：天气与气候、气象灾害');
  const lessonTitle = pair('Follow a Hurricane Through Real Observations', '跟着真实观测看飓风怎样变化');
  const description = pair('Replay Hurricane Ian with real satellite images and wind records.', '用真实的卫星影像和风速记录，重走伊恩飓风的路径。');
  Lab.onLang(() => {
    document.title = `${say(lessonTitle)} · ${say(Lab.UI.home)}`;
    document.querySelector('meta[name="description"]').content = say(description);
    const footer = document.querySelector('.lab-footer > p');
    if (footer) footer.textContent = say(curriculum);
    const theme = document.querySelector('.lab-theme');
    if (theme) theme.title = say(Lab.UI.theme);
    theme?.setAttribute('aria-label', say(Lab.UI.theme));
    const voice = document.querySelector('.lab-voice');
    if (voice) {
      voice.title = say(pair('Read-aloud voice', '朗读声音'));
      voice.setAttribute('aria-label', voice.title);
    }
    document.querySelector('.lab-nav .home')?.setAttribute('aria-label', say(Lab.UI.home));
    if (Lab.subject) document.querySelector('.lab-nav .crumb a')?.setAttribute('aria-label', say(Lab.subject));
    for (const button of document.querySelectorAll('.lab-lang button')) {
      button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang));
    }
    renderTrack();
    renderModel();
    renderEvidence();
    renderNotebook();
    renderFilm();
    track.forEach((row, index) => {
      const [date, wind, place] = tableCells[index];
      date.textContent = say(dateText(row));
      wind.textContent = say(unitText(row.wind));
      place.textContent = say(row.place);
    });
    for (const node of liveText) markReadable(node);
  });

  const stateText = [
    ...Object.values(words),
    ...surfaces.flatMap(({position, note}) => [position, note]),
    ...track.flatMap(row => [dateText(row), unitText(row.wind), row.place, summaryText(row), category(row.wind)]),
    ...[0, 1, 2].map(pinCountText),
    unitText(115), curriculum
  ];
  Lab.readAll(() => [
    ...languageRows([...stateText, ...staticLessons.map(node => pair(node.dataset.en || node.textContent.trim(), node.dataset.zh))]),
    ...Lab.blockTexts(document.querySelector('main'))
  ]);
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    const comparisons = track.flatMap((row, i) => track.slice(i + 1).map(later => compareText(row, later)));
    const format = (template, values) => pair(...['en', 'zh'].map(lang =>
      Object.entries(values).reduce((text, [key, value]) => text.replace(`{${key}}`, value), template[lang])));
    const ui = Lab.UI;
    Lab.registerPool(languageRows([
      ...quiz.flatMap(item => [item.q, ...item.options, item.explain]),
      ...quiz.map(item => pair(ui.wrong.en + item.options[item.answer].en, ui.wrong.zh + item.options[item.answer].zh)),
      ...quiz.map((_, index) => format(ui.q, {n:index + 1, t:quiz.length})),
      ...Array.from({length:quiz.length + 1}, (_, score) => format(ui.done, {s:score, t:quiz.length})),
      ui.right, ui.nextQ, ui.again,
      ...comparisons
    ]));
  }
})();
