(() => {
  'use strict';

  const el = id => document.getElementById(id);
  const pair = (en, zh) => ({ en, zh });
  const fill = (text, values) => Object.fromEntries(Object.entries(text).map(([lang, value]) => [
    lang, value.replace(/\{(\w+)\}/g, (_, key) => values[key])
  ]));
  const copy = {
    datesPlay: pair('Play dates', '播放影像'),
    datesPause: pair('Pause dates', '暂停影像'),
    datesReplay: pair('Replay dates', '重播影像'),
    elapsed: pair('{year} years after the eruption', '喷发后第 {year} 年'),
    split: pair('{left}% reference, {right}% selected year', '左侧对照占 {left}%，右侧所选年份占 {right}%'),
    plotPlay: pair('Play recovery', '播放恢复过程'),
    plotPause: pair('Pause recovery', '暂停恢复过程'),
    plotReplay: pair('Replay recovery', '重播恢复过程'),
    year: pair('Year {year}', '第 {year} 年'),
    roots: pair('{count} clumps', '{count} 丛'),
    rootSingle: pair('1 clump', '1 丛'),
    factsRoots: pair('{count} surviving root clumps', '{count} 丛根系存活'),
    factsRootSingle: pair('1 surviving root clump', '1 丛根系存活'),
    distance: pair('{distance} m', '{distance} 米'),
    factsDistance: pair('Seed source {distance} m away', '距种源 {distance} 米'),
    percent: pair('{cover}%', '{cover}%'),
    points: pair('{gap} percentage points', '{gap} 个百分点'),
    pointSingle: pair('1 percentage point', '1 个百分点'),
    equal: pair('Both plots have the same cover.', '两块样地的覆盖率相同。'),
    higherA: pair('Plot A has more cover', '样地 A 的覆盖率较高'),
    higherB: pair('Plot B has more cover', '样地 B 的覆盖率较高'),
    pinned: pair('Pinned year {year} for both plots.', '已标记两块样地第 {year} 年的数据。'),
    cleared: pair('Pins cleared.', '已清除标记。'),
    noPins: pair('No years pinned yet.', '还没有标记年份。'),
    star: pair('★ Early, middle, and late years pinned.', '★ 已标记早期、中期和晚期各一个年份。'),
    flowers: pair('Broadleaf lupines with purple flowers grow in patches on the volcanic deposits at Mount St. Helens.', '在圣海伦斯火山，阔叶羽扇豆在火山碎屑上开出一簇簇紫花。'),
    pumice: pair('Volcanic deposits covered the Pumice Plain in summer 1980. The flower photo shows a different view.', '1980 年夏天，火山碎屑覆盖了浮石平原。花丛照片的取景位置不同。')
  };
  const dates = [
    [1984, pair('June 17, 1984', '1984 年 6 月 17 日')],
    [1988, pair('August 31, 1988', '1988 年 8 月 31 日')],
    [1994, pair('September 1, 1994', '1994 年 9 月 1 日')],
    [1998, pair('August 27, 1998', '1998 年 8 月 27 日')],
    [2006, pair('September 2, 2006', '2006 年 9 月 2 日')],
    [2013, pair('August 20, 2013', '2013 年 8 月 20 日')]
  ];

  function setReadText(node, text) {
    const parts = text ? [text] : [];
    const value = JSON.stringify(parts);
    if (node.dataset.readPara !== value) node.dataset.readPara = value;
  }

  function show(id, text) {
    const node = el(id);
    const next = Lab.L(text);
    const changed = node.dataset.en !== text.en || node.dataset.zh !== text.zh;
    if (changed) {
      node.textContent = next;
      node.dataset.en = text.en;
      node.dataset.zh = text.zh;
    }
    if (node.hasAttribute('data-ex-read')) setReadText(node, next);
    return next;
  }

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const scheme = matchMedia('(prefers-color-scheme: dark)');
  const lastYear = 15;
  const baseline = { roots: 8, distance: 60 };
  const example = { roots: 2, distance: 160 };
  const rootsOrder = [32, 77, 18, 65, 25, 93, 59, 41, 83, 6, 51, 37];
  const plants = ['#446c42', '#547d47', '#5f7c43', '#3f6849', '#6c864c'];
  const cells = Array.from({ length: 100 }, (_, index) => ({ x: index % 10, y: Math.floor(index / 10) }));
  const hash = n => ((Math.imul(n + 1, 48271) ^ Math.imul(n + 17, 2654435761)) >>> 0) / 4294967296;
  const speck = n => hash(Math.imul(n + 1, n + 537) ^ (n >>> 3));
  const clamp = (n, min, max) => Math.max(min, Math.min(n, max));
  const ease = t => t * t * (3 - 2 * t);

  function plotModel({ roots, distance }) {
    const clumps = rootsOrder.slice(0, roots);
    const colonized = cells.map(({ x, y }, i) => {
      const slowSpot = hash(i) * 2.2;
      const byRoot = clumps.reduce((time, index) => {
        const from = cells[index];
        const steps = Math.hypot(from.x - x, from.y - y);
        return Math.min(time, steps ? 1 + steps * 2.7 + slowSpot : .85 + hash(i) * .85);
      }, Infinity);
      // Arrivals are concentrated at two gaps on the source-facing edge.
      const fromEdgeGap = Math.min(Math.abs(y - 2), Math.abs(y - 7));
      const bySeed = 1.2 + distance / 32 + x * 1.48 + fromEdgeGap * .8 + slowSpot;
      return { start: Math.min(byRoot, bySeed), root: byRoot <= bySeed };
    });
    const cover = Array.from({ length: lastYear + 1 }, (_, year) => (
      colonized.filter(cell => cell.start <= year).length
    ));
    return { clumps, colonized, cover };
  }

  const modelA = plotModel(baseline);
  let modelB = plotModel(example);
  const state = { orbit: 0, year: 0, grid: false, pins: new Set(), pinMessage: null, flowers: true };
  let orbitTimer = 0;
  let orbitTouched = false;
  let plotFrame = 0;
  let plotPlaying = false;
  let visiblePlotTime = 0;
  let plotTouched = false;
  let chartRedraw = 0;
  const backgrounds = new WeakMap();

  function showOrbit() {
    const [year, date] = dates[state.orbit];
    const range = el('orbit-year');
    range.value = state.orbit;
    range.setAttribute('aria-valuetext', show('orbit-date', date));
    show('orbit-elapsed', fill(copy.elapsed, { year: year - 1980 }));
    el('orbit-later').querySelectorAll('img').forEach((image, i) => image.classList.toggle('is-current', i === state.orbit));
    show('orbit-play', orbitTimer ? copy.datesPause : state.orbit === dates.length - 1 ? copy.datesReplay : copy.datesPlay);
  }

  function stopOrbit() {
    clearInterval(orbitTimer);
    orbitTimer = 0;
    showOrbit();
  }

  function startOrbit() {
    if (state.orbit === dates.length - 1) state.orbit = 0;
    orbitTimer = setInterval(() => {
      state.orbit++;
      if (state.orbit === dates.length - 1) stopOrbit();
      else showOrbit();
    }, 1250);
    showOrbit();
  }

  function showSplit() {
    const slider = el('orbit-split');
    const split = +slider.value;
    el('orbit-picture').style.setProperty('--split', `${split}%`);
    slider.setAttribute('aria-valuetext', Lab.L(fill(copy.split, { left: split, right: 100 - split })));
    show('orbit-reveal', fill(copy.percent, { cover: 100 - split }));
  }

  function fitCanvas(canvas) {
    const { width, height } = canvas.getBoundingClientRect();
    if (width < 1 || height < 1) return null;
    const scale = Math.min(devicePixelRatio || 1, 2);
    const pixelsWide = Math.round(width * scale);
    const pixelsHigh = Math.round(height * scale);
    if (canvas.width !== pixelsWide || canvas.height !== pixelsHigh) {
      canvas.width = pixelsWide;
      canvas.height = pixelsHigh;
    }
    const context = canvas.getContext('2d');
    if (!context) return null;
    context.setTransform(pixelsWide / width, 0, 0, pixelsHigh / height, 0, 0);
    return { context, width, height };
  }

  function soil(canvas, width, height) {
    const existing = backgrounds.get(canvas);
    if (existing?.width === canvas.width && existing.height === canvas.height) return existing;
    const texture = document.createElement('canvas');
    texture.width = canvas.width;
    texture.height = canvas.height;
    const c = texture.getContext('2d');
    c.scale(texture.width / width, texture.height / height);
    const wash = c.createLinearGradient(0, 0, width * .8, height);
    wash.addColorStop(0, '#d4c5aa');
    wash.addColorStop(.45, '#bfa88a');
    wash.addColorStop(1, '#ad9477');
    c.fillStyle = wash;
    c.fillRect(0, 0, width, height);
    // Soft contours and fixed ash grains remain visible when the plots are rewound.
    for (let band = 0; band < 10; band++) {
      c.beginPath();
      c.moveTo(-10, height * band / 10);
      c.bezierCurveTo(width * .2, height * (band - 2) / 10, width * .63, height * (band + 3) / 10, width + 10, height * (band - 1) / 10);
      c.strokeStyle = band % 2 ? '#766b5740' : '#efe3c65b';
      c.lineWidth = 1;
      c.stroke();
    }
    const grain = width / 270;
    for (let i = 0; i < 760; i++) {
      const x = speck(i * 7 + 5) * width;
      const y = speck(i * 7 + 19) * height;
      c.fillStyle = i % 3 ? '#f8e8ce76' : '#544a3982';
      c.beginPath();
      c.ellipse(x, y, (.7 + hash(i * 7 + 53) * 2.3) * grain, (.6 + hash(i * 7 + 71)) * grain, hash(i + 44) * 6.28, 0, Math.PI * 2);
      c.fill();
    }
    backgrounds.set(canvas, texture);
    return texture;
  }

  function drawTerrain(canvas, model, time) {
    const layout = fitCanvas(canvas);
    if (!layout) return;
    const { context: c, width, height } = layout;
    const dx = width / 10;
    const dy = height / 10;
    const unit = Math.min(dx, dy);
    c.drawImage(soil(canvas, width, height), 0, 0, width, height);
    cells.forEach(({ x, y }, index) => {
      const cell = model.colonized[index];
      const arrival = Math.ceil(cell.start);
      if (arrival > state.year) return;
      const size = motion.matches ? 1 : .36 + .64 * ease(clamp((time - arrival) / .72, 0, 1));
      const px = (x + .28 + hash(index + 100) * .44) * dx;
      const py = (y + .28 + hash(index + 300) * .44) * dy;
      const radius = unit * size * (.32 + hash(index + 200) * .19);
      const leafTone = plants[index % plants.length];
      c.fillStyle = '#39403246';
      c.beginPath();
      c.ellipse(px + radius * .15, py + radius * .23, radius * 1.1, radius * .92, .3, 0, Math.PI * 2);
      c.fill();
      const spin = hash(index + 400) * Math.PI;
      for (let leaf = 0; leaf < 5; leaf++) {
        const angle = spin + leaf * Math.PI * .4;
        c.fillStyle = leaf % 2 ? leafTone : cell.root ? '#5b834e' : '#6f8b54';
        c.beginPath();
        c.ellipse(px + Math.cos(angle) * radius * .58, py + Math.sin(angle) * radius * .58, radius * .76, radius * .35, angle, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = !cell.root && index % 3 === 0 && time - cell.start > .8 ? '#dec2e6' : '#b0bc72';
      c.beginPath();
      c.arc(px, py, Math.max(1.15, radius * .23), 0, Math.PI * 2);
      c.fill();
    });
    if (state.grid) {
      c.beginPath();
      for (let i = 1; i < 10; i++) {
        c.moveTo(i * dx, 0); c.lineTo(i * dx, height);
        c.moveTo(0, i * dy); c.lineTo(width, i * dy);
      }
      c.strokeStyle = '#342e23ac';
      c.lineWidth = 1;
      c.stroke();
      model.clumps.forEach(index => {
        const { x, y } = cells[index];
        const cx = (x + .5) * dx;
        const cy = (y + .5) * dy;
        const tip = unit * .3;
        c.beginPath();
        c.moveTo(cx, cy - tip); c.lineTo(cx + tip, cy); c.lineTo(cx, cy + tip); c.lineTo(cx - tip, cy); c.closePath();
        c.fillStyle = '#23352f'; c.fill();
        c.strokeStyle = '#fff6d5'; c.lineWidth = 1.5; c.stroke();
      });
    }
  }

  function chartPoint(c, x, y, symbol, color, interior, radius) {
    c.beginPath();
    if (symbol === 'circle') c.arc(x, y, radius, 0, Math.PI * 2);
    else { c.moveTo(x, y - radius); c.lineTo(x + radius, y); c.lineTo(x, y + radius); c.lineTo(x - radius, y); c.closePath(); }
    c.strokeStyle = color;
    c.lineWidth = 2;
    c.fillStyle = interior;
    c.fill();
    c.stroke();
  }

  function drawChart() {
    const canvas = el('cover-chart');
    const layout = fitCanvas(canvas);
    if (!layout) return;
    const { context: c, width, height } = layout;
    const style = getComputedStyle(canvas);
    const ink = style.getPropertyValue('--ink-2').trim();
    const rule = style.getPropertyValue('--field-line').trim();
    const paper = style.getPropertyValue('--field-bg').trim();
    const a = style.getPropertyValue('--moss').trim();
    const b = style.getPropertyValue('--violet').trim();
    const x = year => 34 + (width - 49) * year / lastYear;
    const y = cover => height - 24 - (height - 37) * cover / 100;
    c.clearRect(0, 0, width, height);
    c.font = '14px system-ui, sans-serif';
    c.textBaseline = 'middle';
    c.textAlign = 'right';
    [0, 25, 50, 75, 100].forEach(tick => {
      c.beginPath(); c.moveTo(x(0), y(tick)); c.lineTo(x(lastYear), y(tick));
      c.strokeStyle = rule; c.lineWidth = 1; c.stroke();
      c.fillStyle = ink; c.fillText(tick, x(0) - 6, y(tick));
    });
    c.textAlign = 'center';
    [0, 3, 6, 9, 12, 15].forEach(tick => c.fillText(tick, x(tick), height - 9));
    c.beginPath(); c.setLineDash([3, 5]);
    c.moveTo(x(state.year), y(0)); c.lineTo(x(state.year), y(100));
    c.strokeStyle = ink; c.stroke(); c.setLineDash([]);
    const pinned = [...state.pins].sort((a, b) => a - b);
    [[modelA, 'circle', a], [modelB, 'diamond', b]].forEach(([model, shape, color]) => {
      c.beginPath();
      model.cover.forEach((cover, year) => {
        if (year === 0) c.moveTo(x(year), y(cover));
        else c.lineTo(x(year), y(cover));
      });
      c.strokeStyle = color; c.lineWidth = 2;
      if (shape === 'diamond') c.setLineDash([5, 4]);
      c.stroke(); c.setLineDash([]);
      const radius = shape === 'circle' ? 6 : 3.5;
      pinned.forEach(year => chartPoint(c, x(year), y(model.cover[year]), shape, color, color, radius));
      if (!state.pins.has(state.year)) chartPoint(c, x(state.year), y(model.cover[state.year]), shape, color, paper, radius);
    });
  }

  function paintPlots() {
    drawTerrain(el('terrain-a'), modelA, visiblePlotTime);
    drawTerrain(el('terrain-b'), modelB, visiblePlotTime);
  }

  function showYear() {
    const { year } = state;
    ['plot-year', 'chart-year'].forEach(id => {
      const range = el(id);
      range.value = year;
      range.setAttribute('aria-valuetext', show(`${id}-value`, fill(copy.year, { year })));
    });
    const a = modelA.cover[year];
    const b = modelB.cover[year];
    show('cover-a', fill(copy.percent, { cover: a }));
    show('cover-b', fill(copy.percent, { cover: b }));
    show('chart-cover-a', fill(copy.percent, { cover: a }));
    show('chart-cover-b', fill(copy.percent, { cover: b }));
    const gap = Math.abs(a - b);
    show('gap-label', gap ? (a > b ? copy.higherA : copy.higherB) : copy.equal);
    el('gap-value').hidden = !gap;
    if (gap) show('gap-value', gap === 1 ? copy.pointSingle : fill(copy.points, { gap }));
    el('pin-year').setAttribute('aria-disabled', String(state.pins.has(year)));
    drawChart();
  }

  function renderPins() {
    const pinned = [...state.pins].sort((a, b) => a - b);
    const rows = pinned.map(year => `<tr><th scope="row">${year}</th><td>${modelA.cover[year]}%</td><td>${modelB.cover[year]}%</td></tr>`);
    el('pins-table').innerHTML = rows.join('') || `<tr><td colspan="3">${Lab.L(copy.noPins)}</td></tr>`;
    el('clear-pins').setAttribute('aria-disabled', String(!pinned.length));
    show('pin-status', state.pinMessage || pair('', ''));
  }

  function showSettings() {
    const roots = +el('root-count').value;
    const distance = +el('seed-distance').value;
    el('root-count').setAttribute('aria-valuetext', show('root-value', roots === 1 ? copy.rootSingle : fill(copy.roots, { count: roots })));
    el('seed-distance').setAttribute('aria-valuetext', show('distance-value', fill(copy.distance, { distance })));
    show('facts-roots-b', roots === 1 ? copy.factsRootSingle : fill(copy.factsRoots, { count: roots }));
    show('facts-distance-b', fill(copy.factsDistance, { distance }));
    modelB = plotModel({ roots, distance });
    paintPlots();
    showYear();
    renderPins();
  }

  function showPlay() {
    show('plot-play', plotPlaying ? copy.plotPause : state.year === lastYear ? copy.plotReplay : copy.plotPlay);
  }

  function stopPlots() {
    cancelAnimationFrame(plotFrame);
    plotPlaying = false;
    visiblePlotTime = state.year + .95;
    paintPlots();
    showPlay();
  }

  function jumpTo(year) {
    cancelAnimationFrame(plotFrame);
    plotPlaying = false;
    state.year = year;
    visiblePlotTime = year + .95;
    paintPlots();
    showYear();
    showPlay();
  }

  function startPlots(goal = lastYear) {
    if (state.year >= goal) jumpTo(0);
    const start = state.year;
    const fullMotion = !motion.matches;
    const startTime = performance.now();
    const pace = 700;
    plotPlaying = true;
    showPlay();
    const tick = now => {
      const next = Math.min(goal, start + (now - startTime) / pace);
      const year = Math.floor(next);
      const yearChanged = year !== state.year;
      visiblePlotTime = next;
      if (yearChanged) { state.year = year; showYear(); }
      if (fullMotion || yearChanged) paintPlots();
      if (next < goal) plotFrame = requestAnimationFrame(tick);
      else stopPlots();
    };
    plotFrame = requestAnimationFrame(tick);
  }

  function showFieldPhoto() {
    el('field-later').hidden = !state.flowers;
    el('field-early').hidden = state.flowers;
    el('show-flowers').setAttribute('aria-pressed', String(state.flowers));
    el('show-pumice').setAttribute('aria-pressed', String(!state.flowers));
    show('field-caption', state.flowers ? copy.flowers : copy.pumice);
    el('field-source').href = `https://commons.wikimedia.org/wiki/File:${state.flowers ? 'Cc-Lupinus-Latifolius' : 'MSH-Pumice-Plain'}.jpg`;
  }

  function showZoom() {
    const zoom = el('photo-zoom');
    el('photo-window').style.setProperty('--photo-zoom', zoom.value / 100);
    zoom.setAttribute('aria-valuetext', show('zoom-value', fill(copy.percent, { cover: zoom.value })));
  }

  const question = (en, zh, options, explainEn, explainZh) => ({ q: pair(en, zh), options, answer: 0, explain: pair(explainEn, explainZh) });
  const quiz = [
    question('Which event was the disturbance at Mount St. Helens?', '圣海伦斯火山发生的哪件事属于扰动？', [
      pair('The eruption knocked down trees and covered ground with ash.', '火山喷发推倒了树木，火山灰覆盖地面。'), pair('Young shoots appeared in scattered patches.', '零星的小块地面冒出了新芽。'), pair('Scientists recorded plant cover.', '研究人员记录了植被覆盖率。')
    ], 'The eruption changed the habitat suddenly. The return of plants happened during recovery.', '喷发突然改变了生境。植物重新生长是之后的恢复过程。'),
    question('Which two readings give a fair comparison of recovery at one point in time?', '要比较同一时刻的恢复程度，应该用哪两条记录？', [
      pair('Plot A in year 6 and Plot B in year 6.', '样地 A 第 6 年和样地 B 第 6 年。'), pair('Plot A in year 1 and Plot B in year 6.', '样地 A 第 1 年和样地 B 第 6 年。'), pair('Plot A in year 2 and Plot A in year 6.', '样地 A 第 2 年和样地 A 第 6 年。')
    ], 'Both plots have had six years to recover. A difference in cover cannot be explained by one having more time.', '两块样地都经历了 6 年恢复。覆盖率的差异不能归因于某一块恢复时间更长。'),
    question('Some plants sprout inside the plot before new seeds arrive. What could explain this?', '新种子到达之前，样地内部已长出一些新芽。可能的原因是什么？', [
      pair('Living roots survived under the surface.', '地面下有根系存活。'), pair('The new shoots were made of ash.', '新芽是火山灰形成的。'), pair('Every root was destroyed in the disturbance.', '扰动破坏了所有根系。')
    ], 'A plot with bare ground can still have living roots below it. Some plants can sprout again from those roots.', '地面光秃秃，地下仍可能有活根。部分植物可以从这些根系重新发芽。'),
    question('Both plots start with equal roots. Plot B’s seed source moves closer. What can happen in this model?', '两块样地的存活根系一样多。模型中，样地 B 的种源移近后，可能发生什么？', [
      pair('New plants establish sooner near the seed-facing edge of Plot B.', '样地 B 靠近种源的边缘更早长出植物。'), pair('The eruption date in Plot B becomes earlier.', '样地 B 经历扰动的日期变早。'), pair('More roots survive the original disturbance in Plot B.', '样地 B 在原来的扰动中存活的根系增多。')
    ], 'A nearby source can get seeds to the plot sooner. Both plots still start on the same day with the same number of surviving roots.', '种源较近，种子可以更早到达。两块样地仍从同一天开始，存活的根系也一样多。'),
    question('Cover rises from 20% in year 2 to 45% in year 6. By how many percentage points did it rise?', '覆盖率从第 2 年的 20% 升到第 6 年的 45%。增加了多少个百分点？', [
      pair('25 percentage points.', '25 个百分点。'), pair('45 percentage points.', '45 个百分点。'), pair('65 percentage points.', '65 个百分点。')
    ], 'Subtract the starting cover from the later cover: 45 − 20 = 25 percentage points.', '用后来的覆盖率减去起始覆盖率：45 减 20，增加了 25 个百分点。'),
    question('A satellite image shows a hillside has become greener. What evidence could identify which plants returned?', '卫星影像显示山坡变绿了。什么证据能说明哪些植物回来了？', [
      pair('A species list from surveys on the hillside.', '在这片山坡调查得到的物种名单。'), pair('The year printed on the satellite image.', '卫星影像上标注的拍摄年份。'), pair('A count of green patches in the same image.', '同一幅卫星影像上绿色斑块的数量。')
    ], 'Greenness shows a broad plant signal. A field survey can identify plants and record which species make up that cover.', '绿色能反映大范围的植被情况。实地调查可以辨认植物，记录覆盖地面的物种。'),
    question('Two plots each reach 60% cover. What could still differ between them?', '两块样地的覆盖率都达到 60%。它们还有什么可能不同？', [
      pair('The species that make up the cover.', '覆盖地面的植物种类。'), pair('The fraction of each plot covered by plants.', '每块样地被植物覆盖的比例。'), pair('The cover reading written as a percentage.', '用百分数表示的覆盖率读数。')
    ], 'Grasses could cover 60% of one plot while shrubs cover 60% of the other. Cover measures area.', '一块样地可能有 60% 被草覆盖，另一块有 60% 被灌木覆盖。覆盖率反映的是面积比例。'),
    question('What is the clearest way to test how surviving roots affect cover in the model?', '怎样用模型清楚地检验存活根系对覆盖率的影响？', [
      pair('Change only the number of surviving root clumps. Compare both plots in the same year.', '只改变存活根系的丛数，再比较两块样地同一年的覆盖率。'), pair('Change root count and seed distance together.', '同时改变根系丛数和种源距离。'), pair('Compare readings from different years.', '比较不同年份的记录。')
    ], 'Keep seed distance and time the same. A cover difference in this test follows from the change in surviving roots.', '保持种源距离和经过的时间相同。这样，测试中的覆盖率差异就由存活根系的变化造成。')
  ];

  function setupQuiz() {
    const host = el('quiz');
    Lab.quiz(host, quiz, { count: quiz.length });
    const prompt = host.querySelector('.qtext');
    const feedback = host.querySelector('.feedback');
    const explanation = host.querySelector('.explain');
    const next = host.querySelector('.qnext');
    prompt.tabIndex = -1;
    feedback.id = 'quiz-feedback';
    explanation.id = 'quiz-explanation';
    const readFeedback = () => {
      delete feedback.dataset.readPara;
      setReadText(feedback, Lab.readUnits(feedback)?.parts.join(' ') || '');
    };
    host.addEventListener('click', event => {
      if (event.target.closest('.opt')) {
        readFeedback();
        next.setAttribute('aria-describedby', 'quiz-feedback quiz-explanation');
        next.focus();
      } else if (event.target.closest('.qnext')) {
        readFeedback();
        next.removeAttribute('aria-describedby');
        prompt.focus();
      }
    });
    Lab.onLang(readFeedback);
  }

  const spoken = entries => entries.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  function registerReading() {
    const { q, right, wrong, nextQ, done, again } = Lab.UI;
    const quizFeedback = [
      right, nextQ, again,
      ...quiz.map(item => pair(wrong.en + item.options[item.answer].en, wrong.zh + item.options[item.answer].zh)),
      ...Array.from({ length: quiz.length }, (_, i) => fill(q, { n: i + 1, t: quiz.length })),
      ...Array.from({ length: quiz.length + 1 }, (_, s) => fill(done, { s, t: quiz.length }))
    ];
    const spokenFeedback = quizFeedback.map(({ en, zh }) => pair(
      en.replace(/^[✅❌🎉]\s*/u, '').replace(/\s*[▶↺]$/u, ''),
      zh.replace(/^[✅❌🎉]\s*/u, '').replace(/\s*[▶↺]$/u, '')
    ));
    if (Lab.collectAll) Lab.registerPool(spoken(quiz.flatMap(item => [item.q, ...item.options, item.explain])));
    Lab.readAll(() => {
      const template = document.createElement('template');
      const plain = value => {
        template.innerHTML = value.replace(/<br\s*\/?>/gi, ' ');
        return template.content.textContent.trim();
      };
      const staticCopy = [...document.querySelectorAll('[data-static-copy]')]
        .map(node => node.dataset.enHtml ? pair(plain(node.dataset.enHtml), plain(node.dataset.zhHtml)) : pair(node.dataset.en, node.dataset.zh));
      const numbers = Array.from({ length: 101 }, (_, n) => [
        pair(String(n), String(n)), fill(copy.percent, { cover: n }),
        fill(copy.points, { gap: n }), fill(copy.split, { left: n, right: 100 - n })
      ]).flat();
      const years = Array.from({ length: lastYear + 1 }, (_, year) => [fill(copy.year, { year }), fill(copy.pinned, { year })]).flat();
      const roots = Array.from({ length: 13 }, (_, count) => [fill(copy.roots, { count }), fill(copy.factsRoots, { count })]).flat();
      const distance = Array.from({ length: 10 }, (_, k) => [fill(copy.distance, { distance: 20 * (k + 1) }), fill(copy.factsDistance, { distance: 20 * (k + 1) })]).flat();
      const zoom = Array.from({ length: 10 }, (_, k) => fill(copy.percent, { cover: 110 + 10 * k }));
      return spoken([
        ...staticCopy, ...Object.values(copy).filter(text => !text.en.includes('{')),
        ...dates.flatMap(([year, date]) => [date, fill(copy.elapsed, { year: year - 1980 })]),
        ...years, ...roots, ...distance, ...numbers, ...zoom, ...quizFeedback, ...spokenFeedback
      ]);
    });
  }

  function init() {
    document.querySelectorAll('.recovery-hero [data-zh], .recovery-hero [data-zh-html], main [data-zh]').forEach(node => { node.dataset.staticCopy = 'yes'; });
    el('orbit-play').addEventListener('click', () => { orbitTouched = true; if (orbitTimer) stopOrbit(); else startOrbit(); });
    el('orbit-year').addEventListener('input', e => { orbitTouched = true; state.orbit = +e.target.value; stopOrbit(); });
    el('orbit-split').addEventListener('input', () => { orbitTouched = true; stopOrbit(); showSplit(); });

    el('plot-play').addEventListener('click', () => { plotTouched = true; if (plotPlaying) stopPlots(); else startPlots(); });
    const scrub = e => { plotTouched = true; jumpTo(+e.target.value); };
    el('plot-year').addEventListener('input', scrub);
    el('chart-year').addEventListener('input', scrub);
    el('survey-grid').addEventListener('change', e => { plotTouched = true; state.grid = e.target.checked; paintPlots(); });
    const settingsChange = () => { plotTouched = true; stopPlots(); showSettings(); };
    el('root-count').addEventListener('input', settingsChange);
    el('seed-distance').addEventListener('input', settingsChange);
    el('match-plots').addEventListener('click', () => {
      el('root-count').value = baseline.roots;
      el('seed-distance').value = baseline.distance;
      settingsChange();
    });
    el('load-example').addEventListener('click', () => {
      plotTouched = true;
      el('root-count').value = example.roots;
      el('seed-distance').value = example.distance;
      jumpTo(6);
      showSettings();
      el('plot-year').focus();
    });
    el('pin-year').addEventListener('click', () => {
      if (state.pins.has(state.year)) return;
      plotTouched = true;
      stopPlots();
      state.pins.add(state.year);
      const pinned = [...state.pins];
      state.pinMessage = pinned.some(y => y <= 3) && pinned.some(y => y >= 4 && y <= 9) && pinned.some(y => y >= 10)
        ? copy.star : fill(copy.pinned, { year: state.year });
      showYear(); renderPins();
    });
    el('clear-pins').addEventListener('click', () => {
      if (!state.pins.size) return;
      state.pins.clear(); state.pinMessage = copy.cleared;
      showYear(); renderPins();
    });
    el('show-flowers').addEventListener('click', () => { state.flowers = true; showFieldPhoto(); });
    el('show-pumice').addEventListener('click', () => { state.flowers = false; showFieldPhoto(); });
    el('photo-zoom').addEventListener('input', showZoom);

    const redraw = () => {
      cancelAnimationFrame(chartRedraw);
      chartRedraw = requestAnimationFrame(() => { paintPlots(); drawChart(); });
    };
    const sizeObserver = new ResizeObserver(redraw);
    ['terrain-a', 'terrain-b', 'cover-chart'].forEach(id => sizeObserver.observe(el(id)));
    new MutationObserver(redraw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    scheme.addEventListener('change', redraw);
    motion.addEventListener('change', e => { if (e.matches) { stopOrbit(); stopPlots(); } });
    new IntersectionObserver(([entry]) => {
      if (plotTouched || motion.matches) return;
      if (entry.isIntersecting && !plotPlaying && state.year < 6) startPlots(6);
      if (!entry.isIntersecting && plotPlaying) stopPlots();
    }, { threshold: .25 }).observe(document.querySelector('.plot-pair'));

    if (motion.matches) {
      state.orbit = dates.length - 1;
      state.year = 6;
      visiblePlotTime = 6.95;
    }
    setupQuiz();
    Lab.onLang(() => {
      showOrbit();
      showSplit();
      showSettings();
      showPlay();
      showFieldPhoto();
      showZoom();
      document.querySelectorAll('[data-ex-read][data-static-copy]').forEach(node => {
        setReadText(node, Lab.L(node.dataset));
      });
      const theme = document.querySelector('.lab-theme');
      theme.title = Lab.L(Lab.UI.theme);
      theme.setAttribute('aria-label', theme.title);
      const voice = document.querySelector('.lab-voice');
      voice.title = Lab.L(pair('Read-aloud voice', '朗读声音'));
      voice.setAttribute('aria-label', voice.title);
    });
    registerReading();
    const photoObserver = new IntersectionObserver(([entry]) => {
      if (orbitTouched || motion.matches) return;
      if (entry.isIntersecting && !orbitTimer && state.orbit < dates.length - 1) startOrbit();
      if (!entry.isIntersecting && orbitTimer) stopOrbit();
    }, { threshold: .25 });
    photoObserver.observe(el('orbit-picture'));
  }

  Lab.ready(init);
})();
