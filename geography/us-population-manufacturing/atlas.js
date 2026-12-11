(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const t = (en, zh) => ({ en, zh });
  const places = {
    '26163': t('Wayne County, Michigan', '韦恩县，密歇根州'),
    '18039': t('Elkhart County, Indiana', '埃尔克哈特县，印第安纳州'),
    '36061': t('New York County, New York', '纽约县，纽约州'),
    '06037': t('Los Angeles County, California', '洛杉矶县，加利福尼亚州'),
    '13313': t('Whitfield County, Georgia', '惠特菲尔德县，佐治亚州'),
    '06003': t('Alpine County, California', '阿尔派恩县，加利福尼亚州')
  };
  const shortNames = {
    '26163': t('Wayne County', '韦恩县'),
    '18039': t('Elkhart County', '埃尔克哈特县'),
    '36061': t('New York County', '纽约县'),
    '06037': t('Los Angeles County', '洛杉矶县'),
    '13313': t('Whitfield County', '惠特菲尔德县'),
    '06003': t('Alpine County', '阿尔派恩县')
  };
  const text = {
    greatLakes: t('Great Lakes county', '五大湖地区的县'),
    outside: t('County outside the Great Lakes', '五大湖地区以外的县'),
    totals: t('Comparison measure', '对照指标'),
    population: t('Residents', '居民人数'),
    density: t('People per km²', '每平方千米的人口'),
    jobs: t('Factory jobs', '制造业岗位数'),
    share: t('Factory job share', '制造业岗位占比'),
    withheld: t('Withheld', '未公开'),
    speech: t('Read these values', '朗读本县数据'),
    jobLegend: t('Larger squares mean more jobs', '方块越大，岗位越多'),
    shareLegend: t('Larger squares mean a higher job share', '方块越大，岗位占比越高'),
    replay: t('Replay dots', '重播人口点动画'),
    showPopulation: t('Show population dots', '显示人口点'),
    sail: t('Play the voyage', '播放航行动画'),
    pause: t('Pause the voyage', '暂停航行动画'),
    resume: t('Resume the voyage', '继续航行'),
    replayRoute: t('Replay the voyage', '重播航行动画'),
    noVoice: t('The browser voice is unavailable.', '浏览器语音不可用。'),
    voiceSettings: t('Read-aloud voice', '朗读声音'),
    chooseLanguage: t('Lesson language', '课程语言'),
    photo: t('Aerial view of the Ford factory and its industrial surroundings in Dearborn, Michigan.', '俯瞰密歇根州迪尔伯恩的福特工厂和周边厂区。'),
    sourceLicense: t('CC BY-SA 2.0', 'CC BY-SA 2.0'),
    textbook: t('Textbook unit · PEP Grade 7 geography, United States', '对应教材 · 人教版七年级下册地理《美国》'),
    shareGrid: t('Manufacturing share of private jobs', '制造业占私营岗位的比重')
  };
  const stops = [
    {
      title: t('Duluth · Load the ore', '德卢斯 · 装载铁矿石'),
      note: t('Trains bring small balls of iron ore, called pellets, to ports such as Duluth. Freighters take them across Lake Superior.', '火车把加工成小球的铁矿石运到德卢斯等港口。货船装好后，横渡苏必利尔湖。')
    },
    {
      title: t('Soo Locks · Descend toward Lake Huron', '苏船闸 · 下降到通往休伦湖的水位'),
      note: t('The locks raise or lower ships between water levels. This ship descends toward Lake Huron with its load aboard.', '船闸让船只在不同水位之间升降。这艘货船随水位下降，继续驶向休伦湖。')
    },
    {
      title: t('Detroit area · Deliver to a mill', '底特律一带 · 送矿石到钢厂'),
      note: t('Steel mills turn iron ore into steel. Manufacturers use steel to make cars, appliances, and many other products.', '钢厂用铁矿石生产钢材。汽车、家电和许多其他产品都要用到钢材。')
    }
  ];

  const data = usClusterData;
  const layers = {
    land: new Path2D(data.land),
    states: new Path2D(data.states),
    density: data.density.map(path => new Path2D(path)),
    lakes: new Path2D(data.lakes)
  };
  const groups = [['26163', '18039'], ['36061', '06037', '13313', '06003']];
  const sampleIds = groups.flat();
  const selected = ['26163', '36061'];
  const cards = [];
  const grids = [];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const mapWindow = $('#map-window');
  const mapCanvas = $('#national-map');
  const mapSlider = $('#map-swipe');
  const mapDivider = $('#map-divider');
  const routeWindow = $('#route-window');
  const routeCanvas = $('#route-map');
  const routeSlider = $('#route-slider');
  const mapTarget = mapCanvas.getContext('2d');
  const routeTarget = routeCanvas.getContext('2d');
  const densityColors = ['#173b3c', '#286054', '#499274', '#92e4b5'];
  const digit = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });
  const fmt = value => digit.format(value);
  const percent = p => fmt(p) + '%';
  const jobShare = row => row.jobs == null ? null : 100 * row.jobs / row.allJobs;
  const clamp = (number, min, max) => Math.max(min, Math.min(number, max));
  const ease = x => 1 - (1 - x) ** 3;

  let metric = 'count';
  let swipe = 0;
  let mapScale = 1;
  let mapBuffer;
  let dotBands = [];
  let revealStart = null;
  let mapFrame = 0;

  // Follow a schematic polyline at a steady speed, regardless of waypoint spacing.
  const routePoints = [...data.route[0], ...data.route[1].slice(1)];
  const distance = [0];
  for (let i = 1; i < routePoints.length; i++) {
    const [a, b] = [routePoints[i - 1], routePoints[i]];
    distance.push(distance[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const routeLength = distance.at(-1);
  const waypointIndices = [0, data.route[0].length - 1, routePoints.length - 1];
  const stopValues = waypointIndices.map(index => 100 * distance[index] / routeLength);
  let routeScale = 1;
  let routeBuffer;
  let routeValue = 0;
  let activeStop = -1;
  let routeFrame = 0;

  function canvasContext(canvas, rect) {
    const [x, y, width, height] = rect;
    const cssWidth = canvas.getBoundingClientRect().width;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const pixels = Math.max(1, Math.round(cssWidth * ratio));
    if (canvas.width !== pixels || canvas.height !== Math.round(pixels * height / width)) {
      canvas.width = pixels;
      canvas.height = Math.round(pixels * height / width);
    }
    const scale = pixels / width;
    canvas.getContext('2d').setTransform(scale, 0, 0, scale, -x * scale, -y * scale);
    return scale;
  }

  function bufferFor(canvas) {
    const buffer = document.createElement('canvas');
    buffer.width = canvas.width;
    buffer.height = canvas.height;
    return buffer;
  }

  function bufferContext(target, rect, scale) {
    const ctx = target.getContext('2d');
    ctx.setTransform(scale, 0, 0, scale, -rect[0] * scale, -rect[1] * scale);
    return ctx;
  }

  function paintGround(ctx, rect, mode) {
    const [x, y, width, height] = rect;
    const glow = ctx.createRadialGradient(x + width * .63, y + height * .4, 0, x + width * .63, y + height * .4, width * .73);
    glow.addColorStop(0, mode === 'route' ? '#214347' : '#183b40');
    glow.addColorStop(1, '#0b252a');
    ctx.fillStyle = glow;
    ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = '#a2c1b013';
    ctx.lineWidth = .7;
    ctx.beginPath();
    const spacing = mode === 'route' ? 24 : 46;
    for (let gx = x + spacing; gx < x + width; gx += spacing) {
      ctx.moveTo(gx, y); ctx.lineTo(gx, y + height);
    }
    for (let gy = y + spacing; gy < y + height; gy += spacing) {
      ctx.moveTo(x, gy); ctx.lineTo(x + width, gy);
    }
    ctx.stroke();
    ctx.fillStyle = mode === 'jobs' ? '#203a3a' : '#204b46';
    ctx.fill(layers.land);
    if (mode === 'density') {
      layers.density.forEach((path, index) => {
        ctx.fillStyle = densityColors[index];
        ctx.fill(path);
      });
    }
    ctx.strokeStyle = mode === 'route' ? '#76aca187' : '#76aca17a';
    ctx.lineWidth = mode === 'route' ? .7 : 1.3;
    ctx.stroke(layers.land);
    ctx.strokeStyle = mode === 'density' ? '#8ac3a493' : '#71aa9d69';
    ctx.stroke(layers.states);
    ctx.fillStyle = mode === 'route' ? '#0a272c' : '#15383e';
    ctx.fill(layers.lakes);
    ctx.strokeStyle = '#8ccdcc7d';
    ctx.lineWidth = mode === 'route' ? .54 : 1;
    ctx.stroke(layers.lakes);
  }

  function rebuildMap() {
    mapScale = canvasContext(mapCanvas, data.rect);
    mapBuffer = Object.fromEntries(['population', 'density', 'jobs'].map(mode => {
      const buffer = bufferFor(mapCanvas);
      paintGround(bufferContext(buffer, data.rect, mapScale), data.rect, mode);
      return [mode, buffer];
    }));
    // Rasterize the dot groups once so the animation just composites four images.
    const radius = mapWindow.clientWidth < 500 ? 1.48 : 1.17;
    dotBands = ['#65d3a4a4', '#8ae6b39e', '#b5f1b19a', '#7ae8c28e'].map((color, band) => {
      const dots = bufferFor(mapCanvas);
      const ctx = bufferContext(dots, data.rect, mapScale);
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = band * 2; i < data.dots.length; i += 8) {
        const x = data.dots[i];
        const y = data.dots[i + 1];
        ctx.moveTo(x + radius, y);
        ctx.arc(x, y, radius, 0, 2 * Math.PI);
      }
      ctx.fill();
      return dots;
    });
    queueMap();
  }

  function paintJobMarks(ctx) {
    const dividerX = data.rect[0] + data.rect[2] * swipe / 100;
    for (const id of sampleIds) {
      const row = data.places[id];
      const [x, y] = row.xy;
      if (x >= dividerX && swipe < 100) continue;
      const isSelected = selected.includes(id);
      const cssUnit = data.rect[2] / mapWindow.clientWidth;
      const share = jobShare(row);
      const normalized = metric === 'count' ? row.jobs / 320000 : share / 55;
      const size = row.jobs == null ? 12 : 31 * Math.sqrt(normalized);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(cssUnit, cssUnit);
      ctx.strokeStyle = isSelected ? '#ffe4bd' : '#ffc686';
      ctx.fillStyle = row.jobs == null ? '#162c32' : '#f7a958a3';
      ctx.lineWidth = isSelected ? 2 : 1.2;
      ctx.beginPath();
      ctx.rect(-size / 2, -size / 2, size, size);
      ctx.fill();
      ctx.stroke();
      if (row.jobs == null) {
        ctx.beginPath();
        ctx.moveTo(-3, -3); ctx.lineTo(3, 3);
        ctx.moveTo(3, -3); ctx.lineTo(-3, 3);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function queueMap() {
    if (!mapFrame) mapFrame = requestAnimationFrame(drawMap);
  }

  function drawMap(now) {
    mapFrame = 0;
    if (!mapBuffer) return;
    const ctx = mapTarget;
    const { width: pixels, height } = mapCanvas;
    const [x, y] = data.rect;
    const progress = revealStart == null ? 1 : clamp((now - revealStart) / 1500, 0, 1);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(mapBuffer[metric === 'rate' ? 'density' : 'population'], 0, 0);
    if (metric === 'count') {
      dotBands.forEach((dots, i) => {
        const step = ease(clamp((progress - i * .10) / .70, 0, 1));
        ctx.globalAlpha = step;
        ctx.drawImage(dots, (1 - step) * (32 + i * 9) * mapScale, (step - 1) * (35 + i * 13) * mapScale);
      });
      ctx.globalAlpha = 1;
    }
    if (swipe > 0) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, pixels * swipe / 100, height);
      ctx.clip();
      ctx.drawImage(mapBuffer.jobs, 0, 0);
      ctx.restore();
      ctx.setTransform(mapScale, 0, 0, mapScale, -x * mapScale, -y * mapScale);
      paintJobMarks(ctx);
    }
    if (progress === 1 || metric === 'rate' || swipe === 100) revealStart = null;
    else queueMap();
  }

  function updateSwipe() {
    const value = Lab.lang === 'zh' ? '岗位图占宽度的 ' + swipe + '%' : swipe + '% map width for jobs';
    mapSlider.value = swipe;
    mapSlider.setAttribute('aria-valuetext', value);
    $('#swipe-value').textContent = value;
    const edge = swipe === 0 || swipe === 100;
    mapWindow.style.setProperty('--divider', (edge ? (swipe ? 96 : 4) : swipe) + '%');
    mapDivider.classList.toggle('is-edge', edge);
    $$('#swipe-choices button').forEach(button => {
      button.setAttribute('aria-pressed', String(Number(button.dataset.swipe) === swipe));
    });
    queueMap();
  }

  function showSwipe(value) {
    swipe = clamp(Math.round(value), 0, 100);
    updateSwipe();
  }

  function placePin(index) {
    const id = selected[index];
    const pin = $(index ? '#pin-b' : '#pin-a');
    const [x, y, width, height] = data.rect;
    const [px, py] = data.places[id].xy;
    pin.style.setProperty('--pin-x', 100 * (px - x) / width + '%');
    pin.style.setProperty('--pin-y', 100 * (py - y) / height + '%');
  }

  function makeCounty(index) {
    const letter = index ? 'B' : 'A';
    const slug = letter.toLowerCase();
    const article = $('#county-template').content.firstElementChild.cloneNode(true);
    const picker = $('.county-select', article);
    article.id = 'county-' + slug;
    picker.id = 'county-choice-' + slug;
    $('.county-label', article).htmlFor = picker.id;
    $('.county-badge', article).textContent = letter;
    groups[index].forEach(id => picker.add(new Option('', id)));
    picker.value = selected[index];
    picker.addEventListener('change', () => selectCounty(index, picker.value));
    $('.county-listen', article).addEventListener('click', () => speakCounty(index));
    $('#county-cards').append(article);
    cards.push({ article, picker });
  }

  function selectCounty(index, id) {
    selected[index] = id;
    $('.county-speech-status', cards[index].article).hidden = true;
    renderCounty(index);
    renderGrid(index);
    updatePairs();
    queueMap();
  }

  function makeGrid(index) {
    const gridCard = document.createElement('article');
    gridCard.className = 'job-grid-card';
    gridCard.innerHTML = '<label class="cluster-sr"></label><select class="county-select"></select>' +
      '<p class="job-grid-heading"><span class="share-label"></span><output data-noread></output></p>' +
      '<div class="job-grid-art" aria-hidden="true"><div class="job-grid"></div></div>';
    const picker = $('select', gridCard);
    picker.id = 'grid-choice-' + index;
    $('label', gridCard).htmlFor = picker.id;
    groups[index].forEach(id => picker.add(new Option('', id)));
    picker.addEventListener('change', () => selectCounty(index, picker.value));
    $('.job-grid', gridCard).append(...Array.from({ length: 100 }, () => document.createElement('i')));
    $('#job-grids').append(gridCard);
    grids[index] = gridCard;
  }

  function renderCounty(index) {
    const id = selected[index];
    const row = data.places[id];
    const { article, picker } = cards[index];
    $('.county-label', article).textContent = Lab.L(index ? text.outside : text.greatLakes);
    [...picker.options].forEach(option => { option.textContent = Lab.L(places[option.value]); });
    picker.value = id;
    $('.listen-label', article).textContent = Lab.L(text.speech);
    $('.people-label', article).textContent = Lab.L(metric === 'rate' ? text.density : text.population);
    $('.jobs-label', article).textContent = Lab.L(metric === 'rate' ? text.share : text.jobs);
    $('.people-value', article).textContent = metric === 'rate' ? fmt(row.population / row.area) : fmt(row.population);
    const jobs = $('.jobs-value', article);
    jobs.classList.toggle('is-missing', row.jobs == null);
    jobs.textContent = row.jobs == null ? '× ' + Lab.L(text.withheld) :
      (metric === 'rate' ? percent(jobShare(row)) : fmt(row.jobs));
    placePin(index);
  }

  function renderGrid(index) {
    const id = selected[index];
    const card = grids[index];
    const share = jobShare(data.places[id]);
    const missing = share == null;
    const picker = $('select', card);
    $('label', card).textContent = Lab.L(index ? text.outside : text.greatLakes);
    [...picker.options].forEach(option => { option.textContent = Lab.L(shortNames[option.value]); });
    picker.value = id;
    $('.share-label', card).textContent = Lab.L(text.shareGrid);
    const shareTenths = Math.round((share ?? 0) * 10);
    $('.job-grid-heading output', card).textContent = missing ? '× ' + Lab.L(text.withheld) : percent(shareTenths / 10);
    $('.job-grid-art', card).classList.toggle('is-missing', missing);
    $$('.job-grid i', card).forEach((tile, i) => {
      tile.style.setProperty('--filled', clamp((shareTenths - i * 10) * 10, 0, 100) + '%');
    });
  }

  function updatePairs() {
    $$('[data-pair]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.pair === selected.join(',')));
    });
  }

  function speakCounty(index) {
    const status = $('.county-speech-status', cards[index].article);
    const report = () => { status.textContent = Lab.L(text.noVoice); status.hidden = false; };
    status.hidden = true;
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      report();
      return;
    }
    const id = selected[index];
    const row = data.places[id];
    const name = Lab.L(places[id]);
    const density = fmt(row.population / row.area);
    const people = fmt(row.population);
    const jobs = fmt(row.jobs);
    const share = fmt(jobShare(row));
    let sentence;
    if (Lab.lang === 'zh') {
      const first = metric === 'rate' ? '每平方千米约有 ' + density + ' 人。' : '居民 ' + people + ' 人。';
      const second = row.jobs == null ? '制造业岗位数未公开。' :
        (metric === 'rate' ? '制造业岗位占私营岗位的百分之 ' + share + '。' : '制造业岗位 ' + jobs + ' 个。');
      sentence = name + '。' + first + second;
    } else {
      const first = metric === 'rate' ? density + ' people per square kilometer.' : people + ' residents.';
      const second = row.jobs == null ? 'Factory job count withheld.' :
        (metric === 'rate' ? share + ' percent of private jobs are factory jobs.' : jobs + ' factory jobs.');
      sentence = name + '. ' + first + ' ' + second;
    }
    const utterance = new SpeechSynthesisUtterance(sentence);
    const voice = Lab.voiceFor?.(Lab.lang);
    utterance.lang = voice?.lang || (Lab.lang === 'zh' ? 'zh-CN' : 'en-US');
    if (voice) utterance.voice = voice;
    utterance.rate = Lab.speakRate?.() || 1;
    utterance.onerror = event => {
      if (!['canceled', 'interrupted'].includes(event.error) && selected[index] === id) report();
    };
    Lab.stopSpeech();
    const synth = window.speechSynthesis;
    // The shared instance method looks up recordings. Live values go straight to speech synthesis.
    const browserSpeak = Object.getPrototypeOf(synth).speak;
    if (typeof browserSpeak === 'function') browserSpeak.call(synth, utterance);
    else synth.speak(utterance);
  }

  function renderMetric() {
    const rate = metric === 'rate';
    $('#metric-choices').setAttribute('aria-label', Lab.L(text.totals));
    $$('#metric-choices button').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.metric === metric));
    });
    $('#density-key').hidden = !rate;
    $('#dot-key').hidden = rate;
    $('#jobs-key').textContent = Lab.L(rate ? text.shareLegend : text.jobLegend);
    cards.forEach((_, index) => renderCounty(index));
    queueMap();
  }

  function pointAt(value) {
    const target = value / 100 * routeLength;
    const i = distance.findIndex(d => d >= target && d > 0);
    const index = i < 1 ? routePoints.length - 1 : i;
    const [a, b] = [routePoints[index - 1], routePoints[index]];
    const part = clamp((target - distance[index - 1]) / (distance[index] - distance[index - 1]), 0, 1);
    return [a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part, Math.atan2(b[1] - a[1], b[0] - a[0])];
  }

  function drawRoute() {
    if (!routeBuffer) return;
    const ctx = routeTarget;
    const [rx, ry] = data.routeRect;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(routeBuffer, 0, 0);
    ctx.setTransform(routeScale, 0, 0, routeScale, -rx * routeScale, -ry * routeScale);
    const [x, y, heading] = pointAt(routeValue);
    ctx.translate(x, y);
    ctx.rotate(heading);
    ctx.fillStyle = '#fff2ce';
    ctx.shadowColor = '#ffc686';
    ctx.shadowBlur = 7 * routeScale;
    ctx.beginPath();
    ctx.moveTo(-6, -2.3);
    ctx.lineTo(3, -2.3);
    ctx.lineTo(7, 0);
    ctx.lineTo(3, 2.3);
    ctx.lineTo(-6, 2.3);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#35645e';
    ctx.fillRect(-4, -1.2, 6, 2.4);
  }

  function rebuildRoute() {
    routeScale = canvasContext(routeCanvas, data.routeRect);
    routeBuffer = bufferFor(routeCanvas);
    const ctx = bufferContext(routeBuffer, data.routeRect, routeScale);
    paintGround(ctx, data.routeRect, 'route');
    ctx.strokeStyle = '#ffc987';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([3, 2.8]);
    ctx.beginPath();
    routePoints.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffc987';
    for (const [stop, index] of waypointIndices.entries()) {
      const [x, y] = routePoints[index];
      ctx.beginPath();
      // The symbols match the fixed controls under the map.
      if (stop === 0) ctx.arc(x, y, 3.5, 0, Math.PI * 2);
      if (stop === 1) {
        ctx.moveTo(x, y - 4); ctx.lineTo(x + 4, y);
        ctx.lineTo(x, y + 4); ctx.lineTo(x - 4, y); ctx.closePath();
      }
      if (stop === 2) ctx.rect(x - 3.5, y - 3.5, 7, 7);
      ctx.fill();
    }
    drawRoute();
  }

  function renderStop(index) {
    activeStop = index;
    $('#route-title').textContent = Lab.L(stops[index].title);
    $('#route-text').textContent = Lab.L(stops[index].note);
    $$('#route-stops button').forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  }

  function showRoute(value) {
    routeValue = value;
    const progress = Math.round(value) + '%';
    routeSlider.value = Math.round(value);
    $('#route-progress').textContent = progress;
    const closest = stopValues.reduce((best, stop, index) =>
      Math.abs(stop - value) < Math.abs(stopValues[best] - value) ? index : best, 0);
    if (activeStop !== closest) renderStop(closest);
    routeSlider.setAttribute('aria-valuetext', progress + ' · ' + Lab.L(stops[activeStop].title));
    drawRoute();
  }

  function renderMotionControls() {
    $('#replay-label').textContent = Lab.L(reduce.matches ? text.showPopulation : text.replay);
    const control = $('#sail');
    control.hidden = reduce.matches;
    control.textContent = Lab.L(routeFrame ? text.pause :
      routeValue === 100 ? text.replayRoute : routeValue > 0 ? text.resume : text.sail);
  }

  function stopRouteMotion() {
    if (routeFrame) cancelAnimationFrame(routeFrame);
    routeFrame = 0;
  }

  function sailRoute() {
    const started = performance.now();
    const from = routeValue === 100 ? 0 : routeValue;
    const animate = now => {
      const progress = clamp(from + (now - started) / 75, 0, 100);
      showRoute(progress);
      routeFrame = progress < 100 ? requestAnimationFrame(animate) : 0;
      if (!routeFrame) renderMotionControls();
    };
    routeFrame = requestAnimationFrame(animate);
    renderMotionControls();
  }

  function wireControls() {
    let pointer = null;
    const offset = event => {
      const box = mapWindow.getBoundingClientRect();
      return 100 * (event.clientX - box.left) / box.width;
    };
    mapWindow.addEventListener('pointerdown', event => {
      if (pointer !== null || event.button !== 0) return;
      pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, dragging: false };
      mapWindow.setPointerCapture(event.pointerId);
    });
    mapWindow.addEventListener('pointermove', event => {
      if (pointer?.id !== event.pointerId) return;
      const dx = Math.abs(event.clientX - pointer.x);
      const dy = Math.abs(event.clientY - pointer.y);
      if (dx > 4 && dx > dy) pointer.dragging = true;
      if (pointer.dragging) showSwipe(offset(event));
    });
    mapWindow.addEventListener('pointerup', event => {
      if (pointer?.id !== event.pointerId) return;
      const moved = Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y);
      if (pointer.dragging || moved < 8) showSwipe(offset(event));
      pointer = null;
    });
    const release = event => { if (pointer?.id === event.pointerId) pointer = null; };
    mapWindow.addEventListener('lostpointercapture', release);
    mapWindow.addEventListener('pointercancel', release);
    mapSlider.addEventListener('input', () => showSwipe(Number(mapSlider.value)));
    $$('#swipe-choices button').forEach(button => {
      button.addEventListener('click', () => showSwipe(Number(button.dataset.swipe)));
    });
    $$('#metric-choices button').forEach(button => {
      button.addEventListener('click', () => {
        metric = button.dataset.metric;
        if (metric === 'rate' && swipe === 0) showSwipe(76);
        renderMetric();
      });
    });
    $$('[data-pair]').forEach(button => {
      button.addEventListener('click', () => {
        button.dataset.pair.split(',').forEach((id, index) => selectCounty(index, id));
      });
    });
    $('#replay-dots').addEventListener('click', () => {
      metric = 'count';
      revealStart = reduce.matches ? null : performance.now();
      showSwipe(0);
      renderMetric();
    });

    let routeTouched = false;
    const takeRouteControl = () => {
      routeTouched = true;
      stopRouteMotion();
    };
    routeSlider.addEventListener('input', () => {
      const value = Number(routeSlider.value);
      takeRouteControl();
      showRoute(value);
      renderMotionControls();
    });
    const pauseForInput = () => {
      takeRouteControl();
      renderMotionControls();
    };
    routeSlider.addEventListener('pointerdown', pauseForInput);
    routeSlider.addEventListener('focus', pauseForInput);
    $$('#route-stops button').forEach(button => {
      button.addEventListener('click', () => {
        takeRouteControl();
        showRoute(stopValues[Number(button.dataset.stop)]);
        renderMotionControls();
      });
    });
    $('#route-listen').addEventListener('click', () => {
      pauseForInput();
      Lab.speak(Lab.L(stops[activeStop].note));
    });
    $('#sail').addEventListener('click', () => {
      routeTouched = true;
      if (routeFrame) pauseForInput();
      else if (!reduce.matches) sailRoute();
    });
    if ('IntersectionObserver' in window) {
      const watch = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
          if (!reduce.matches && !routeTouched) {
            routeTouched = true;
            sailRoute();
          }
        } else if (routeFrame) {
          pauseForInput();
        }
      }, { threshold: .55 });
      watch.observe(routeWindow);
    }
    reduce.addEventListener('change', () => {
      if (reduce.matches) {
        revealStart = null;
        stopRouteMotion();
        queueMap();
      }
      renderMotionControls();
    });
  }

  Lab.ready(() => {
    groups.forEach((_, index) => { makeCounty(index); makeGrid(index); });
    wireControls();
    const watcher = new ResizeObserver(entries => {
      for (const entry of entries) {
        if (entry.target === mapWindow) rebuildMap();
        else rebuildRoute();
      }
    });
    watcher.observe(mapWindow);
    watcher.observe(routeWindow);
    revealStart = reduce.matches ? null : performance.now();
    showRoute(0);
    updatePairs();
    Lab.onLang(() => {
      $('#rouge-photo').alt = Lab.L(text.photo);
      const standard = $('.lab-footer > p');
      if (standard) standard.textContent = Lab.L(text.textbook);
      const voice = $('.lab-voice');
      const theme = $('.lab-theme');
      const home = $('.lab-nav .home');
      const language = $('.lab-lang');
      if (voice) voice.title = voice.ariaLabel = Lab.L(text.voiceSettings);
      if (theme) theme.title = theme.ariaLabel = Lab.L(Lab.UI.theme);
      if (home) home.ariaLabel = Lab.L(Lab.UI.home);
      if (language) {
        language.setAttribute('role', 'group');
        language.ariaLabel = Lab.L(text.chooseLanguage);
        $$('button', language).forEach(button => {
          button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang));
        });
      }
      document.title = $('.cluster-heading h1').textContent + ' · ' + Lab.L(Lab.UI.home);
      $$('.county-speech-status').forEach(status => { status.textContent = Lab.L(text.noVoice); });
      updateSwipe();
      renderMetric();
      grids.forEach((_, index) => renderGrid(index));
      renderStop(activeStop);
      showRoute(routeValue);
      renderMotionControls();
    });

    // Shared block reading handles paragraphs. Supply the short UI and every route panel
    // as exact text as well. Live values have data-noread and use the browser voice.
    Lab.readAll(() => {
      const copy = [
        ...Object.values(places), ...Object.values(shortNames), ...Object.values(text),
        ...stops.flatMap(stop => [stop.title, stop.note])
      ];
      const staticCopy = $$('.clusters [data-zh], .lab-nav [data-zh], .lab-footer [data-zh]')
        .map(node => t(node.dataset.en ?? node.textContent, node.dataset.zh));
      return [...staticCopy, ...copy].flatMap(item =>
        ['en', 'zh'].flatMap(lang => Lab.paragraphClips(item[lang].trim(), lang).map(line => [line, lang]))
      );
    });
  });
})();
