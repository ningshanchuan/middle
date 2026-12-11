(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const pair = (en, zh) => ({en, zh});
  const tr = (en, zh) => Lab.L(pair(en, zh));
  const renderedText = new WeakMap();
  const write = (node, text) => {
    if (renderedText.get(node) === text && !node.dataset.zh) return;
    if (node.textContent !== text) node.textContent = text;
    renderedText.set(node, text);
  };
  function readout(node, text, spoken = text) {
    write(node, text);
    if (node.lang !== Lab.lang) node.lang = Lab.lang;
    const clip = JSON.stringify([spoken]);
    if (node.dataset.readPara !== clip) node.dataset.readPara = clip;
  }
  const phi = value => value.toFixed(1);
  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
  const heightText = value => pair(value + ' centimeters', value + ' 厘米');
  const potText = value => pair('Pot ' + value, '第 ' + value + ' 盆');
  const dayText = value => pair('Day ' + value, '第 ' + value + ' 天');
  const trayLetter = index => 'ABCD'[index];
  const trayName = index => pair('Tray ' + trayLetter(index), trayLetter(index) + ' 盘');
  const trayTitle = index => pair('Tray ' + trayLetter(index) + ' soil pH', trayLetter(index) + ' 盘土壤 pH');
  const countText = count => pair(count === 1 ? '1 pot' : count + ' pots', count + ' 盆');
  const copy = {
    play: pair('Play time-lapse', '播放生长回放'),
    pause: pair('Pause time-lapse', '暂停生长回放'),
    replay: pair('Replay time-lapse', '再次播放'),
    first: pair('Show day 1', '查看第 1 天'),
    last: pair('Show day 21', '查看第 21 天'),
    edit: pair('Select a tray and slide its pH. Try matching tray B to tray A.', '先选一盘，再滑动 pH。试着把 B 盘调到和 A 盘相同。'),
    control: pair('Tray A stays at pH 6.5. You can still add or remove pots for comparison.', 'A 盘的 pH 固定为 6.5。你仍可以增减盆数，比较个体差异。'),
    jump: pair('Showing day 21 so the growth difference is easier to see.', '已跳到第 21 天，这时的生长差异更容易看清。'),
    reset: pair('Trial reset. The four trays are back to their starting settings.', '实验已重置，四盘都恢复了初始设置。'),
    fair: pair('All trays start with the same moisture. Switch this on to see what extra water can change.', '各盘起初湿度相同。打开开关，看看土壤过湿会带来什么变化。'),
    confounded: pair('A and D now differ in pH and moisture. To see the effect of water alone, compare the two versions of D below.', 'A 盘和 D 盘的 pH 与湿度都不同。要单独看水分的影响，可以比较下方 D 盘在两种湿度下的数据。'),
    confoundedSamePH: pair('A and D have the same pH now. Below, the same D seedling shows what moisture changes in the model.', '现在 A 盘和 D 盘的 pH 相同。下方用 D 盘的同一株幼苗说明湿度如何影响模型中的生长。'),
    sameMoisture: pair('Same soil moisture', '相同土壤湿度'),
    wetMoisture: pair('Tray D has wetter soil', 'D 盘土壤过湿'),
    green: pair('Green', '绿色'),
    light: pair('Light green', '浅绿色'),
    pale: pair('Yellow-green', '黄绿色'),
    acidic: pair('Acidic', '酸性'),
    neutral: pair('Neutral', '中性'),
    basic: pair('Basic', '碱性'),
    low: pair('Lower availability', '较难吸收'),
    middle: pair('Moderate availability', '吸收难易适中'),
    high: pair('Higher availability', '容易吸收')
  };

  const initialPH = [6.5, 5, 7.5, 8.5];
  const lastDay = 21;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const trays = initialPH.map(ph => ({ph, count: 2}));
  let selected = 1;
  let wet = false;
  let day = reduced.matches ? lastDay : 1;
  let visibleDay = 0;
  let playing = !reduced.matches;
  const visibleExhibits = new Set();
  let frame = 0;
  let previousTime = 0;
  let scrubbed = false;
  let trialStatus = null;

  // Illustrative responses at the nine half-unit pH settings.
  const growthAtPH = [.43, .57, .76, .91, 1, .96, .84, .66, .48];
  const leafStressAtPH = [.64, .42, .20, .06, 0, .09, .28, .63, .91];
  const variation = [
    [-1.1, 1.1, -1.9, .55],
    [.8, -1.1, 1.7, -.55],
    [-1.45, 1.2, .1, .65],
    [.75, -1.55, .4, 1.5]
  ];
  function specimen(index, pot, time, ph = trays[index].ph, waterlogged = wet && index === 3) {
    const phStep = Math.round((ph - 4.5) * 2);
    const elapsed = (time - 1) / 20;
    const growth = 1 - (1 - elapsed) ** 2;
    const offset = variation[index][pot];
    const waterFactor = waterlogged ? .67 : 1;
    const height = 2.8 + offset * .18 + growth * (21 * growthAtPH[phStep] * waterFactor + offset);
    const stress = clamp(growth * (leafStressAtPH[phStep] + (1 - waterFactor) + offset * .025), 0, 1);
    return {height, stress};
  }
  const chooseTone = stress => stress < .28 ? copy.green : stress < .61 ? copy.light : copy.pale;

  const canvas = byId('grow-canvas');
  const context = canvas.getContext('2d');
  const backdrop = document.createElement('canvas');
  const background = backdrop.getContext('2d');
  let sceneWidth = 0;
  let sceneHeight = 0;
  let pixelRatio = 1;

  function ellipse(ctx, x, y, rx, ry, fill) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
  }
  function line(ctx, x1, y1, x2, y2) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  const grain = (seed => () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296))(614);
  const specks = Array.from({length: 180}, () => [grain(), grain(), grain()]);
  const soilTop = () => sceneHeight * .76;

  function paintBackdrop() {
    const w = sceneWidth;
    const h = sceneHeight;
    background.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    const room = background.createLinearGradient(0, 0, 0, h);
    room.addColorStop(0, '#132e2a');
    room.addColorStop(.57, '#2c5a46');
    room.addColorStop(1, '#132f2b');
    background.fillStyle = room;
    background.fillRect(0, 0, w, h);
    const sunlight = background.createRadialGradient(w * .49, h * .45, 2, w * .49, h * .52, Math.max(w * .5, h * .88));
    sunlight.addColorStop(0, '#d9cc7748');
    sunlight.addColorStop(.48, '#b7cb7f24');
    sunlight.addColorStop(1, '#74a48500');
    background.fillStyle = sunlight;
    background.fillRect(0, 0, w, h);
    background.lineWidth = 1;
    background.strokeStyle = '#bed9aa26';
    const sill = soilTop() - h * .04;
    for (let index = 0; index < 4; index++) {
      const center = w * (index + .5) / 4;
      const side = w * .106;
      background.beginPath();
      background.roundRect(center - side, h * .13, side * 2, sill - h * .13, [side * .55, side * .55, 4, 4]);
      background.stroke();
      line(background, center, h * .14, center, sill);
      line(background, center - side, h * .35, center + side, h * .35);
      line(background, center - side, h * .53, center + side, h * .53);
    }
    specks.forEach(([x, y, size]) => {
      if (y < .72) ellipse(background, x * w, y * h, .45 + size * 1.35, .45 + size * 1.35, size < .5 ? '#ede9a12e' : '#c8e4bd23');
    });
    const sillFill = background.createLinearGradient(0, soilTop() + 5, 0, h);
    sillFill.addColorStop(0, '#13392f');
    sillFill.addColorStop(1, '#102a26');
    background.fillStyle = sillFill;
    background.fillRect(0, soilTop() + 5, w, h);
    background.strokeStyle = '#80aa8e52';
    line(background, 0, h - 10, w, h - 10);
  }

  function drawLeaf(x, y, length, angle, stress) {
    context.save();
    context.translate(x, y);
    context.rotate(angle);
    const color = 113 - 63 * stress;
    const leaf = context.createLinearGradient(0, -length * .38, 0, length * .37);
    leaf.addColorStop(0, 'hsl(' + color + ' 57% 62%)');
    leaf.addColorStop(.55, 'hsl(' + color + ' 49% 46%)');
    leaf.addColorStop(1, 'hsl(' + (color + 9) + ' 55% 30%)');
    context.beginPath();
    context.moveTo(0, 0);
    context.bezierCurveTo(length * .12, -length * .45, length * .65, -length * .49, length, -length * .04);
    context.bezierCurveTo(length * .77, length * .25, length * .33, length * .48, 0, 0);
    context.fillStyle = leaf;
    context.fill();
    context.strokeStyle = '#e1efb35f';
    context.lineWidth = .65;
    context.stroke();
    context.beginPath();
    context.moveTo(0, 0);
    context.quadraticCurveTo(length * .48, -length * .11, length * .92, -length * .04);
    context.stroke();
    for (let vein = 1; vein <= 3; vein++) {
      const at = length * (.17 + .17 * vein);
      line(context, at, -length * .06, at + length * .14, -length * (.29 - vein * .03));
      line(context, at, -length * .06, at + length * .12, length * (.24 - vein * .025));
    }
    context.restore();
  }

  function paintPlant(x, y, width, index, pot, time, clock) {
    const {height, stress} = specimen(index, pot, time);
    const h = height * (y - 56) / 26.5;
    const bend = ((pot + index) % 2 ? 1 : -1) * h * .035;
    const sway = Math.sin(clock / 1500 + index * 1.6 + pot * 2) * (playing ? h * .024 : 0);
    const lean = bend + sway;
    const top = x + lean;
    const stemGreen = 'hsl(' + (113 - 45 * stress) + ' 42% 56%)';
    const leafLength = (width * .55 + Math.min(width * .13, 7)) * (.37 + .63 * Math.min(1, height / 21));
    context.beginPath();
    context.moveTo(x, y + 2);
    context.bezierCurveTo(x - lean * .15, y - h * .34, x + lean * .65, y - h * .72, top, y - h);
    context.strokeStyle = stemGreen;
    context.lineWidth = clamp(width / 12, 1.3, 3);
    context.lineCap = 'round';
    context.stroke();
    const lower = y - h * .52;
    const upper = y - h * .74;
    const maturity = clamp((height - 4) / 6, 0, 1);
    if (maturity > 0) {
      drawLeaf(x + lean * .35, lower, leafLength * .87 * maturity, Math.PI + .34 + lean * .011, stress);
      drawLeaf(x + lean * .7, upper, leafLength * maturity, -.39 + lean * .012, stress * .92);
    }
    drawLeaf(top, y - h, leafLength * .74, Math.PI + .48 + lean * .013, stress);
    drawLeaf(top, y - h, leafLength * .83, -.65 + lean * .015, stress);
  }

  function paintPot(x, y, width, depth, index, pot, time) {
    const span = width * .85;
    const damp = wet && index === 3;
    const glaze = context.createLinearGradient(x - span, y, x + span, y + depth);
    glaze.addColorStop(0, damp ? '#4a5144' : '#7a6249');
    glaze.addColorStop(.48, damp ? '#34443d' : '#594335');
    glaze.addColorStop(1, damp ? '#243e37' : '#372b25');
    ellipse(context, x, y + depth + 3, span * .68, 4, '#0318148a');
    context.beginPath();
    context.moveTo(x - span * .5, y);
    context.lineTo(x - span * .35, y + depth);
    context.quadraticCurveTo(x, y + depth + 5, x + span * .35, y + depth);
    context.lineTo(x + span * .5, y);
    context.closePath();
    context.fillStyle = glaze;
    context.fill();
    context.strokeStyle = '#b8dace64';
    context.lineWidth = 1;
    context.stroke();
    context.save();
    context.clip();
    for (let i = 0; i < 9; i++) {
      const [a, b, c] = specks[(index * 13 + pot * 9 + i) % specks.length];
      ellipse(context, x + (a - .5) * span, y + b * depth, .45 + c, .55, '#ebc89960');
    }
    const maturity = (specimen(index, pot, time).height - 2) / 24;
    const rootDepth = depth * (.19 + maturity * .74);
    const side = pot % 2 ? -1 : 1;
    context.strokeStyle = '#f6dc9ada';
    context.lineWidth = clamp(width / 25, .6, 1.38);
    context.beginPath();
    context.moveTo(x, y);
    context.bezierCurveTo(x + span * .20 * side, y + rootDepth * .3, x - span * .18 * side, y + rootDepth * .5, x + span * .08 * side, y + rootDepth);
    context.moveTo(x + span * .06 * side, y + rootDepth * .32);
    context.quadraticCurveTo(x - span * .18 * side, y + rootDepth * .39, x - span * .30 * side, y + rootDepth * .62);
    context.moveTo(x - span * .01 * side, y + rootDepth * .63);
    context.quadraticCurveTo(x + span * .2 * side, y + rootDepth * .69, x + span * .29 * side, y + rootDepth * .9);
    context.stroke();
    context.restore();
    ellipse(context, x, y, span * .5, 3, damp ? '#466558' : '#9b805a');
    ellipse(context, x, y, span * .42, 1.6, damp ? '#2b3932' : '#5b4632');
  }

  function paint(time = 0) {
    if (!context || !sceneWidth) return;
    const w = sceneWidth;
    const h = sceneHeight;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.drawImage(backdrop, 0, 0, w, h);
    const trayWidth = w / 4;
    const soil = soilTop();
    trays.forEach(({count}, index) => {
      const center = (index + .5) * trayWidth;
      const compact = w < 570;
      const spread = trayWidth * (compact ? .77 : .71);
      const width = spread / (compact ? count : Math.max(2.2, count - .25));
      const depth = Math.min(h * .18, width * 1.7);
      ellipse(context, center, soil + h * .146, trayWidth * .42, h * .043, '#091c18aa');
      context.fillStyle = selected === index ? '#bdac6b' : '#50816c';
      context.beginPath();
      context.roundRect(center - trayWidth * .44, soil + depth - 1, trayWidth * .88, compact ? 4 : 6, 3);
      context.fill();
      const positions = Array.from({length: count}, (_, pot) => center + spread * ((pot + .5) / count - .5));
      positions.forEach((x, pot) => paintPot(x, soil, width, depth, index, pot, day));
      positions.forEach((x, pot) => paintPlant(x, soil, width, index, pot, day, time));
    });
  }

  function measureScene() {
    if (!context) return;
    const box = canvas.getBoundingClientRect();
    sceneWidth = box.width;
    sceneHeight = box.height;
    pixelRatio = Math.min(2, devicePixelRatio || 1);
    canvas.width = backdrop.width = Math.round(sceneWidth * pixelRatio);
    canvas.height = backdrop.height = Math.round(sceneHeight * pixelRatio);
    if (!sceneWidth || !sceneHeight) return;
    paintBackdrop();
    paint();
  }

  const trayButtons = [...document.querySelectorAll('#tray-selector button')];
  const daySliders = ['grow-day', 'evidence-day'].map(byId);
  const phSlider = byId('tray-ph');
  const wetSwitch = byId('wet-tray');
  const playButtons = ['play-growth', 'play-evidence'].map(byId);
  const addButton = byId('add-pot');
  const removeButton = byId('remove-pot');
  const rowElements = trays.map((_, index) => {
    const row = document.createElement('div');
    row.className = 'plot-row';
    row.dataset.group = index;
    row.innerHTML = '<div class="plot-key"><b></b><small></small></div><div class="dot-track"><i class="span-line"></i></div>';
    const track = row.querySelector('.dot-track');
    const dots = Array.from({length: 4}, (_, pot) => {
      const dot = document.createElement('i');
      dot.className = 'growth-dot';
      dot.style.top = [22, 41, 62, 81][pot] + '%';
      track.append(dot);
      return dot;
    });
    byId('height-plot').append(row);
    const pots = Array.from({length: 4}, () => {
      const entry = byId('pot-data').insertRow();
      const tray = entry.insertCell();
      const pot = entry.insertCell();
      return {entry, tray, pot, height: entry.insertCell(), tone: entry.insertCell()};
    });
    return {
      row, name: row.querySelector('b'), ph: row.querySelector('small'),
      spread: row.querySelector('.span-line'), dots, pots
    };
  });

  const humidityPH = ph => pair('pH ' + phi(ph) + ' · wet', 'pH ' + phi(ph) + ' · 过湿');
  const phText = ph => pair('pH ' + phi(ph), 'pH ' + phi(ph));
  const controlName = pair('A control', 'A 对照');
  const plotName = index => index === 0 ? controlName : pair(trayLetter(index), trayLetter(index));

  function showHeight(node, value) {
    const label = phi(value);
    readout(node, label, Lab.L(heightText(label)));
  }

  function renderDay() {
    visibleDay = clamp(Math.round(day), 1, lastDay);
    const label = Lab.L(dayText(visibleDay));
    ['stage-day', 'day-value', 'plot-day'].forEach(id => readout(byId(id), label));
    daySliders.forEach(slider => {
      slider.value = visibleDay;
      slider.setAttribute('aria-valuetext', label);
    });
    trays.forEach(({count, ph}, index) => {
      const row = rowElements[index];
      const plants = Array.from({length: count}, (_, pot) => specimen(index, pot, visibleDay));
      const heights = plants.map(plant => Number(phi(plant.height)));
      const wetRow = wet && index === 3;
      const floor = Math.min(...heights);
      const ceil = Math.max(...heights);
      const key = Lab.L(plotName(index));
      row.row.classList.toggle('wet', wetRow);
      write(row.name, key);
      write(row.ph, Lab.L(wetRow ? humidityPH(ph) : phText(ph)));
      row.spread.style.left = floor / 30 * 100 + '%';
      row.spread.style.width = (ceil - floor) / 30 * 100 + '%';
      row.dots.forEach((dot, pot) => {
        dot.hidden = pot >= count;
        if (pot < count) dot.style.left = heights[pot] / 30 * 100 + '%';
      });
      row.pots.forEach(({entry, tray, pot, height, tone}, potIndex) => {
        entry.hidden = potIndex >= count;
        if (entry.hidden) return;
        readout(tray, key);
        readout(pot, String(potIndex + 1), Lab.L(potText(potIndex + 1)));
        showHeight(height, plants[potIndex].height);
        readout(tone, Lab.L(chooseTone(plants[potIndex].stress)));
      });
    });
    if (wet) {
      showHeight(byId('normal-height'), specimen(3, 0, visibleDay, trays[3].ph, false).height);
      showHeight(byId('wet-height'), specimen(3, 0, visibleDay).height);
    }
  }

  function renderPlayback() {
    const label = reduced.matches ? (day >= lastDay ? copy.first : copy.last)
      : playing ? copy.pause : day >= lastDay ? copy.replay : copy.play;
    playButtons.forEach(button => readout(button, Lab.L(label)));
  }

  function renderTrialStatus() {
    const status = byId('trial-status');
    status.hidden = !trialStatus;
    readout(status, Lab.L(trialStatus));
  }

  function updateScene() {
    renderDay();
    paint();
    renderPlayback();
  }

  function renderSettings() {
    trayButtons.forEach((button, index) => {
      button.setAttribute('aria-pressed', String(index === selected));
      readout(button.querySelector('.tray-value'), Lab.L(phText(trays[index].ph)));
    });
    const {ph, count} = trays[selected];
    phSlider.value = ph;
    phSlider.disabled = selected === 0;
    phSlider.setAttribute('aria-valuetext', 'pH ' + phi(ph));
    readout(byId('tray-label'), Lab.L(trayTitle(selected)));
    readout(byId('tray-value'), phi(ph), 'pH ' + phi(ph));
    readout(byId('tray-hint'), Lab.L(selected === 0 ? copy.control : copy.edit));
    readout(byId('pot-count'), Lab.L(countText(count)));
    addButton.disabled = count >= 4;
    removeButton.disabled = count <= 1;
    byId('tray-selector').setAttribute('aria-label', tr('Select a tray', '选择育苗盘'));
    byId('moisture').classList.toggle('changed', wet);
    readout(byId('moisture'), Lab.L(wet ? copy.wetMoisture : copy.sameMoisture));
    const comparison = trays[3].ph === trays[0].ph ? copy.confoundedSamePH : copy.confounded;
    readout(byId('wet-note'), Lab.L(wet ? comparison : copy.fair));
    byId('water-effect').hidden = !wet;
    renderTrialStatus();
    updateScene();
  }

  function tick(time) {
    frame = 0;
    const elapsed = previousTime ? Math.min(time - previousTime, 40) : 0;
    previousTime = time;
    day = Math.min(lastDay, day + elapsed / 390);
    if (visibleExhibits.has(canvas)) paint(time);
    if (visibleDay !== Math.round(day)) renderDay();
    if (day >= lastDay) {
      playing = false;
      previousTime = 0;
      renderPlayback();
      paint();
    } else schedule();
  }

  function schedule() {
    if (!frame && playing && visibleExhibits.size && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function suspend() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
  }

  function pause() {
    playing = false;
    suspend();
  }

  const nutrients = [
    {name: pair('Iron (Fe)', '铁（Fe）'), band: [23, 24, 24, 23, 20, 16, 11, 7, 4]},
    {name: pair('Phosphorus (P)', '磷（P）'), band: [6, 9, 12, 18, 24, 24, 19, 13, 10]},
    {name: pair('Calcium (Ca)', '钙（Ca）'), band: [5, 7, 10, 15, 20, 22, 24, 24, 23]}
  ];
  const probe = byId('nutrient-ph');
  const bandElements = nutrients.map(({band}) => {
    const container = document.createElement('div');
    container.className = 'nutrient-band';
    const upper = band.map((width, i) => (10 + i * 35) + ',' + (17 - width / 2));
    const lower = band.map((width, i) => (10 + i * 35) + ',' + (17 + width / 2)).reverse();
    container.innerHTML = '<h4></h4><p></p><svg class="band-graphic" viewBox="0 0 300 34" preserveAspectRatio="none" aria-hidden="true">' +
      '<polygon class="band-fill" points="' + upper.concat(lower).join(' ') + '"/>' +
      '<path class="band-neutral" d="M185 1V33"/><path class="band-marker" d="M10 1V33"/><circle class="band-point" cx="10" cy="17" r="3.3"/></svg>';
    byId('nutrient-bands').append(container);
    return {name: container.querySelector('h4'), state: container.querySelector('p'), cursor: container.querySelectorAll('.band-marker,.band-point')};
  });

  const acidity = value => value === 7 ? copy.neutral : value < 7 ? copy.acidic : copy.basic;
  const probeText = value => pair('pH ' + phi(value) + ' · ' + acidity(value).en, 'pH ' + phi(value) + ' · ' + acidity(value).zh);
  function renderProbe() {
    const value = Number(probe.value);
    const step = Math.round((value - 4.5) * 2);
    const label = Lab.L(probeText(value));
    readout(byId('probe-value'), label);
    probe.setAttribute('aria-valuetext', label);
    nutrients.forEach(({name, band}, index) => {
      const element = bandElements[index];
      const level = band[step] <= 9 ? copy.low : band[step] < 19 ? copy.middle : copy.high;
      readout(element.name, Lab.L(name));
      readout(element.state, Lab.L(level));
      element.cursor.forEach(part => { part.style.transform = 'translateX(' + step * 35 + 'px)'; });
    });
  }

  const spots = [...document.querySelectorAll('.sample-spot')];
  const samples = [
    pair('The sample bag is empty.', '样品袋还是空的。'),
    pair('1 scoop in the bag.', '袋里已有 1 份土。'),
    pair('2 scoops in the bag.', '袋里已有 2 份土。'),
    pair('3 scoops in the bag.', '袋里已有 3 份土。'),
    pair('4 scoops in the bag.', '袋里已有 4 份土。'),
    pair('5 scoops. One mixed sample is ready for the lab.', '5 份土混成一份样品，可以送去检测了。')
  ];
  const spotText = index => pair('Sampling spot ' + (index + 1), '取样点 ' + (index + 1));

  function renderSample() {
    spots.forEach((spot, index) => {
      spot.setAttribute('aria-label', Lab.L(spotText(index)));
      readout(spot, String(index + 1), Lab.L(spotText(index)));
    });
    const count = spots.filter(spot => spot.getAttribute('aria-pressed') === 'true').length;
    readout(byId('sample-count'), Lab.L(samples[count]));
  }

  function question(q, options, explain) {
    return {q: pair(...q), options: options.map(option => pair(...option)), answer: 0, explain: pair(...explain)};
  }
  const questions = [
    question(['Which soil reading is acidic?', '哪一项土壤 pH 读数表示酸性？'],
      [['pH 5.0', 'pH 5.0'], ['pH 7.0', 'pH 7.0'], ['pH 8.5', 'pH 8.5']],
      ['At room temperature, pH below 7 is acidic. A pH of 7 is neutral. Above 7 is basic.', '在常温下，pH 小于 7 呈酸性，等于 7 呈中性，大于 7 呈碱性。']),
    question(['Why might roots get less iron at pH 8.5?', 'pH 为 8.5 时，根为什么可能吸收到较少的铁？'],
      [['Iron may dissolve less readily in soil water.', '铁可能较难溶在土壤水分中。'], ['All the iron leaves through the stem.', '铁全都从茎里流走了。'], ['High pH creates extra iron in the soil.', '较高的 pH 会在土里产生更多铁。']],
      ['Roots take up dissolved nutrients. Basic conditions often make iron harder to dissolve.', '根吸收的是已溶解的养分。偏碱的条件通常会让铁更难溶解。']),
    question(['What is tray A used for?', 'A 盘在实验中有什么作用？'],
      [['It provides a baseline at pH 6.5.', '它提供 pH 为 6.5 的比较基准。'], ['It tests several pH values at once.', '它同时检验好几个 pH 值。'], ['It changes light and pH together.', '它同时改变光照和 pH。']],
      ['A control gives the other trays a reference condition for comparison.', '对照组提供一个基准条件，便于和其他盘比较。']),
    question(['Which change adds a replicate?', '怎样增加一个平行重复？'],
      [['Grow a seedling in a separate pot under the same conditions.', '在相同条件下，用另一盆单独种一株。'], ['Measure the same seedling twice.', '把同一株幼苗测量两次。'], ['Give one pot extra light.', '给其中一盆增加光照。']],
      ['Replicates are separate pots. Measuring one seedling twice still gives one individual.', '平行重复要用独立的盆。量两次同一株，测到的仍是一个个体。']),
    question(['A and D differ in both pH and moisture. Why is the comparison harder to interpret?', 'A 盘和 D 盘的 pH 与湿度都不同。为什么较难解释结果？'],
      [['Either condition could affect growth.', '两个条件都可能影响生长。'], ['Plants in wetter soil cannot be measured.', '土太湿，植株就没法测量。'], ['The pH scale stops working.', 'pH 标度失效了。']],
      ['Moisture is a second variable. To isolate pH, compare trays with the same moisture.', '湿度成了第二个变量。要单独判断 pH 的影响，应让各盘湿度相同。']),
    question(['A tray has heights of 14, 17, and 19 cm. What is its height range?', '同一盘的株高为 14、17、19 厘米。极差是多少？'],
      [['5 cm', '5 厘米'], ['3 cm', '3 厘米'], ['19 cm', '19 厘米']],
      ['Subtract the shortest height from the tallest. The result is 19 − 14 = 5 cm.', '用最高的株高减去最低的株高，19 − 14 = 5 厘米。']),
    question(['Which comparison best shows a growth difference between trays?', '哪种比较最能说明各盘幼苗的生长差异？'],
      [['Compare all the pots on the same day.', '在同一天比较所有盆。'], ['Compare tray A on day 21 with tray B on day 4.', '用 A 盘第 21 天的数据和 B 盘第 4 天的数据比较。'], ['Compare only the tallest seedling in each tray.', '每盘只比较最高的那一株。']],
      ['Using the same day controls for age. Using all pots shows variation within each tray.', '用同一天的数据可以排除苗龄的差异。比较各盆还能看出同一盘内的个体差异。']),
    question(['Which claim fits the starting trial results?', '哪一个结论符合初始设置下的结果？'],
      [['In this model, the bean seedlings grew taller at pH 6.5 than at 8.5.', '在这个模型中，pH 为 6.5 时的菜豆幼苗比 pH 为 8.5 时长得高。'], ['Every plant grows tallest at pH 6.5.', '所有植物都在 pH 为 6.5 时长得最高。'], ['Leaf color alone proves an iron shortage.', '只看叶色，就能断定幼苗缺铁。']],
      ['The evidence covers these seedlings and conditions. Different plants can thrive at different pH values.', '证据只涉及这些幼苗和实验条件。不同植物适宜的 pH 范围可能不同。'])
  ];

  function renderQuiz() {
    const quiz = byId('soil-quiz');
    Lab.quiz(quiz, questions, {count: questions.length, pool: questions});
    const questionText = quiz.querySelector('.qtext');
    const feedback = quiz.querySelector('.feedback');
    const explanation = quiz.querySelector('.explain');
    questionText.tabIndex = feedback.tabIndex = -1;
    explanation.id = 'soil-quiz-explanation';
    feedback.setAttribute('aria-describedby', explanation.id);
    const markForReading = () => {
      const text = Lab.speechNorm(feedback.textContent.replace(/[✅❌]/g, ''));
      if (text) readout(feedback, feedback.textContent, text);
      else delete feedback.dataset.readPara;
    };
    Lab.onLang(markForReading);
    quiz.addEventListener('click', event => {
      const choice = event.target.closest('.opt:not(:disabled)');
      const next = event.target.closest('.qnext');
      if (choice || next) queueMicrotask(() => {
        markForReading();
        (choice ? feedback : questionText).focus();
      });
    }, {capture: true});
  }

  Lab.ready(() => {
    // The hub marks planned lessons as coming soon until the publishing pass.
    const crumb = document.querySelector('.lab-nav .crumb');
    const pending = Lab.subject?.all?.find(topic => topic.id === document.body.dataset.topic);
    let crumbName;
    if (!Lab.topic && pending && crumb && !crumb.querySelector('.t')) {
      const trail = document.createElement('span');
      trail.className = 't';
      crumbName = document.createElement('span');
      trail.append('/ ', crumbName);
      crumb.append(trail);
    }
    new ResizeObserver(measureScene).observe(canvas);
    const observer = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        if (isIntersecting) visibleExhibits.add(target);
        else visibleExhibits.delete(target);
      }
      if (visibleExhibits.size) schedule();
      else suspend();
    });
    observer.observe(canvas);
    observer.observe(byId('height-plot'));
    document.addEventListener('visibilitychange', () => document.hidden ? suspend() : schedule());
    reduced.addEventListener('change', () => {
      if (reduced.matches) pause();
      updateScene();
    });
    playButtons.forEach(button => button.addEventListener('click', () => {
      trialStatus = null;
      renderTrialStatus();
      scrubbed = false;
      if (reduced.matches) day = day >= lastDay ? 1 : lastDay;
      else if (playing) pause();
      else {
        if (day >= lastDay) day = 1;
        playing = true;
        schedule();
      }
      updateScene();
    }));
    byId('reset-growth').addEventListener('click', () => {
      pause();
      trays.forEach((tray, index) => { tray.ph = initialPH[index]; tray.count = 2; });
      selected = 1;
      wet = wetSwitch.checked = false;
      day = 1;
      scrubbed = false;
      trialStatus = copy.reset;
      renderSettings();
    });
    daySliders.forEach(slider => slider.addEventListener('input', () => {
      pause();
      day = Number(slider.value);
      scrubbed = true;
      trialStatus = null;
      renderTrialStatus();
      updateScene();
    }));
    trayButtons.forEach((button, index) => button.addEventListener('click', () => {
      selected = index;
      trialStatus = null;
      renderSettings();
    }));
    phSlider.addEventListener('input', () => {
      pause();
      trays[selected].ph = Number(phSlider.value);
      if (!scrubbed && day < 6) {
        day = lastDay;
        trialStatus = copy.jump;
      }
      renderSettings();
    });
    addButton.addEventListener('click', () => {
      trays[selected].count = Math.min(4, trays[selected].count + 1);
      renderSettings();
      if (addButton.disabled) removeButton.focus();
    });
    removeButton.addEventListener('click', () => {
      trays[selected].count = Math.max(1, trays[selected].count - 1);
      renderSettings();
      if (removeButton.disabled) addButton.focus();
    });
    wetSwitch.addEventListener('change', () => {
      pause();
      wet = wetSwitch.checked;
      if (!scrubbed && day < 6) day = lastDay;
      renderSettings();
    });
    probe.addEventListener('input', renderProbe);
    spots.forEach(spot => spot.addEventListener('click', () => {
      spot.setAttribute('aria-pressed', String(spot.getAttribute('aria-pressed') !== 'true'));
      renderSample();
    }));
    renderQuiz();
    const meta = document.querySelector('meta[name="description"]');
    const description = pair(meta.content, meta.dataset.descriptionZh);
    Lab.onLang(() => {
      meta.content = Lab.L(description);
      if (crumbName) {
        const name = Lab.L(pending);
        write(crumbName, name);
        document.title = name + tr(' · Genius Classroom', ' · 天才课堂');
      }
      renderSettings();
      renderProbe();
      renderSample();
    });
    measureScene();

    // The shared block reader captures prose. Include folded panels, control labels,
    // and alternate states in the recording manifest as well.
    const staticPairs = [...document.querySelectorAll('.soil-hero [data-zh], .soil-section [data-zh], .soil-hero h1')]
      .map(node => pair(node.dataset.enHtml ?? node.dataset.en ?? node.textContent,
        node.dataset.zhHtml ?? node.dataset.zh))
      .map(entry => pair(...['en', 'zh'].map(lang => Lab.speechNorm(entry[lang].replace(/▶/g, '')))));
    const creditPairs = [...document.querySelectorAll('[data-read-links]')].map(group =>
      pair(...['en', 'zh'].map(lang => [...group.querySelectorAll('a')]
        .map(link => link.dataset[lang] ?? link.textContent).join(' · '))));
    const dayPairs = Array.from({length: lastDay}, (_, index) => dayText(index + 1));
    const phValues = Array.from({length: 9}, (_, index) => 4.5 + index / 2);
    const phPairs = phValues.flatMap(ph => [phText(ph), humidityPH(ph), probeText(ph)]);
    const measurements = new Set();
    variation.forEach((pots, tray) => pots.forEach((_, pot) => {
      for (const ph of tray === 0 ? [6.5] : phValues) {
        for (let time = 1; time <= lastDay; time++) {
          measurements.add(phi(specimen(tray, pot, time, ph, false).height));
          if (tray === 3) measurements.add(phi(specimen(tray, pot, time, ph, true).height));
        }
      }
    }));
    const states = [
      ...staticPairs, ...creditPairs, ...Object.values(copy), ...dayPairs, ...phPairs, ...samples,
      ...spots.map((_, index) => spotText(index)),
      ...[...measurements].map(heightText),
      ...trays.flatMap((_, index) => [trayTitle(index), trayName(index), plotName(index)]),
      ...Array.from({length: 4}, (_, index) => [countText(index + 1), potText(index + 1)]).flat(),
      ...nutrients.map(nutrient => nutrient.name), pair('Select a tray', '选择育苗盘')
    ];
    const quizLabel = (template, field, value) => pair(...['en', 'zh'].map(lang =>
      template[lang].replace(field, value).replace('{t}', questions.length)));
    const quizProgress = questions.map((_, index) => quizLabel(Lab.UI.q, '{n}', index + 1));
    const quizScores = Array.from({length: questions.length + 1}, (_, score) => quizLabel(Lab.UI.done, '{s}', score));
    const readRows = texts => ['en', 'zh'].flatMap(lang => [...new Set(texts.map(entry => entry[lang]))].map(value => [value, lang]));
    const right = pair(Lab.UI.right.en.replace('✅ ', ''), Lab.UI.right.zh.replace('✅ ', ''));
    Lab.readAll(() => readRows([...states, ...quizProgress, ...quizScores, right, Lab.UI.again, Lab.UI.nextQ]));
    if (Lab.collectAll) {
      Lab.registerPool(readRows(questions.flatMap(({q, options, answer, explain}) =>
        [q, ...options, explain, pair(...['en', 'zh'].map(lang =>
          Lab.UI.wrong[lang].replace('❌ ', '') + options[answer][lang]))])));
    }
  });
})();
