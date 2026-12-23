(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const number = value => Number(value.toFixed(2)).toString();
  const grams = value => number(value) + L(pair(' g', ' 克'));
  const ratio = (salt, total) => {
    const value = 100 * salt / total;
    const rounded = Number(value.toFixed(2));
    return (Math.abs(value - rounded) > 1e-10 ? '≈ ' : '') + rounded + '%';
  };
  const copy = {
    title: pair('A Label That Says Exactly Five Percent', '配出一瓶百分之五的盐水'),
    pause: pair('Pause', '暂停'),
    play: pair('Play', '播放'),
    replay: pair('Replay', '重播'),
    tare: pair('Tare the empty vessel to subtract its mass.', '先给空容器去皮，扣除容器质量。'),
    tared: pair('Slide to load, or type a mass to the nearest 0.1 g.', '拖动滑块加料，或输入质量，精确到 0.1 克。'),
    adjustMass: pair('Enter a mass within the slider’s range, to the nearest 0.1 g.', '请输入滑块范围内的质量，精确到 0.1 克。'),
    sentSalt: pair('All the weighed salt reached the bottle.', '称好的盐已全部倒入瓶中。'),
    sentWater: pair('All the weighed water reached the bottle.', '称好的水已全部倒入瓶中。'),
    bring: pair('Transfer salt and water here from the balances.', '把天平上称好的盐和水倒进这里。'),
    needsSalt: pair('Water is in the bottle. Add salt to make a solution.', '水已入瓶。再倒入称好的盐。'),
    needsWater: pair('Salt is in the bottle. Add water to dissolve it.', '盐已入瓶。再倒入称好的水来溶解盐。'),
    stir: pair('Both materials are in. Stir until the crystals dissolve.', '盐和水已入瓶。搅拌，让晶粒溶解。'),
    stirred: pair('Clear solution. The label can now show its mass percent.', '盐水已经澄清，可以记录溶质质量分数了。'),
    saturated: pair('Some crystals remain. Try a new bottle with more water or less salt.', '还有晶粒没有溶解。重配时可以多加水或少加盐。'),
    bottled: pair('Label recorded. Compare the measured values with your target.', '标签已记录。把实测值与目标对照。'),
    traceSalt: pair('Salt is one part of the total and the numerator of the fraction.', '盐占总质量的一部分，也是质量分数算式的分子。'),
    traceWater: pair('Water makes up the rest of the total mass.', '总质量中，除了盐，其余部分就是水。'),
    traceTotal: pair('The whole bar is the total. After dissolving, use it as the denominator.', '整条表示总质量。盐完全溶解后，用总质量作分母。'),
    waitForDissolve: pair('Stir to dissolve the salt before calculating the solution’s mass percent.', '等盐完全溶解，再计算溶液的溶质质量分数。'),
    match: pair('★ Both targets met. Your label is ready.', '★ 两项目标都已达到，标签已贴好。'),
    wrongMass: pair('The percentage matches. The total mass differs from the target.', '质量分数达标。总质量与目标不同。'),
    wrongPercent: pair('The total mass matches. The percentage differs from the target.', '总质量达标。质量分数与目标不同。'),
    wrongBoth: pair('Both measurements differ from the target. The label records the actual bottle.', '两项实测值都与目标不同。标签记录的是瓶中实际配比和质量。'),
    observe: pair('The vertical mark is 100 g. Compare each bar’s length and the percentage above it.', '竖线标出 100 克。比较条形图的长度和上方的百分数。'),
    recovered: pair('Replacing the measured loss restores both the original mass and the original percentage.', '补足已知损失的盐，总质量和质量分数都恢复了。'),
    scaled: pair('Adding salt restores 5%. This bottle is now larger than the original.', '补盐后，质量分数回到 5%。总质量比原来大。'),
    remade: pair('Both comparison bottles are back to the original recipe.', '两只对照瓶都恢复到原配方。'),
    bottleView: pair('See the bottle', '看整瓶盐水'),
    particlesView: pair('See particles', '放大看粒子'),
    modelLabel: pair('100 grams of salt solution at five percent by mass.', '100 克盐水，溶质质量分数为百分之五。')
  };
  const showText = (id, value) => {
    const node = $('#' + id);
    const text = L(value);
    if (node.textContent !== text) node.textContent = text;
  };
  const read = text => Lab.speak(text, { inner: true });

  // Opening scene. Each frame draws a few shapes, with no textured pixel loops or clipping.
  const canvas = $('#dissolve-scene');
  const width = 560;
  const height = 355;
  canvas.width = width * 2;
  canvas.height = height * 2;
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2);
  const range = $('#motion-range');
  const progressValue = $('#motion-value');
  const heroLabel = $('#hero-label');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const duration = 4600;
  let progress = motion.matches ? 1 : 0;
  let playing = !motion.matches;
  let magnified = false;
  let frame = 0;
  let previousTime = null;
  let inView = true;
  const ease = value => {
    const t = clamp(value, 0, 1);
    return t * t * (3 - 2 * t);
  };
  const glassShape = new Path2D('M224 86H336V108C336 128 349 136 371 150Q402 168 402 204V280Q402 311 372 315H188Q158 311 158 280V204Q158 168 189 150C211 136 224 128 224 108Z');
  const glassBottom = new Path2D('M169 293Q172 307 195 308H365Q388 307 391 293');
  const glassEdge = new Path2D('M219 139C195 149 169 170 169 197V271');
  const gradient = (x1, y1, x2, y2, stops) => {
    const fill = ctx.createLinearGradient(x1, y1, x2, y2);
    for (const [offset, color] of stops) fill.addColorStop(offset, color);
    return fill;
  };
  const glassTint = gradient(158, 120, 402, 120, [
    [0, '#9bf1ea6d'], [.05, '#e3fff280'], [.12, '#66b2b72a'], [.55, '#e2fff10b'], [.89, '#6ed0c931'], [1, '#8bdedc95']
  ]);
  const waterTint = gradient(0, 188, 0, 311, [[0, '#99eee476'], [.23, '#68cfd15c'], [1, '#247f967d']]);
  const capTint = gradient(219, 0, 341, 0, [[0, '#335951'], [.23, '#79a698'], [.53, '#40655b'], [1, '#163a39']]);
  const chamberTint = gradient(0, 64, 0, 292, [[0, '#102f34'], [1, '#183d41']]);
  const glow = ctx.createRadialGradient(280, 313, 6, 280, 313, 178);
  glow.addColorStop(0, '#a1fcdb58');
  glow.addColorStop(1, '#a1fcdb00');
  const motes = Array.from({ length: 11 }, (_, index) => ({
    delay: index * .023,
    turn: index * 1.83
  }));
  const dispersedPositions = [
    [105, 100], [265, 235], [420, 188], [199, 158],
    [118, 230], [321, 90], [222, 90], [463, 124],
    [368, 252], [310, 163], [173, 264], [381, 130],
    [434, 255], [153, 132], [94, 183], [255, 131]
  ];
  const ions = dispersedPositions.map(([toX, toY], index) => {
    const row = Math.floor(index / 4);
    return {
      positive: (index + row) % 2 === 0,
      fromX: 229 + index % 4 * 34,
      fromY: 126 + row * 34,
      toX,
      toY
    };
  });

  function crystal(x, y, size, angle, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#fff1c4';
    ctx.fillRect(-size / 2, -size / 2, size, size);
    ctx.strokeStyle = '#fff9ea';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-size / 2, -size / 2, size, size);
    ctx.fillStyle = '#ac875a';
    ctx.beginPath();
    ctx.moveTo(size / 2, -size / 2);
    ctx.lineTo(size / 2, size / 2);
    ctx.lineTo(-size / 2, size / 2);
    ctx.fill();
    ctx.restore();
  }

  function pill(x, y, w, h, radius, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fill();
  }

  function drawOpening() {
    ctx.clearRect(0, 0, width, height);
    if (magnified) drawIons();
    else drawBottle();
    const percent = Math.round(progress * 100);
    if (+range.value !== percent) range.value = percent;
    if (progressValue.value !== percent + '%') progressValue.value = percent + '%';
    heroLabel.hidden = magnified || progress < .95;
  }

  function drawIons() {
    pill(65, 62, 430, 236, 28, chamberTint);
    ctx.strokeStyle = '#9ae9d690';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    for (const ion of ions) {
      const spread = ease((progress - .16 - (ion.fromY - 126) / 850) / .7);
      const x = ion.fromX + (ion.toX - ion.fromX) * spread;
      const y = ion.fromY + (ion.toY - ion.fromY) * spread;
      pill(x - 15, y - 15, 30, 30, ion.positive ? 15 : 5, ion.positive ? '#ffcb85' : '#adf8eb');
      ctx.fillStyle = '#193c34';
      ctx.font = 'bold 25px system-ui';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ion.positive ? '+' : '−', x, y);
    }
  }

  function drawBottle() {
    ctx.fillStyle = glow;
    ctx.fillRect(94, 274, 372, 64);
    ctx.fillStyle = '#081f22b5';
    ctx.beginPath();
    ctx.ellipse(280, 316, 125, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = glassTint;
    ctx.fill(glassShape);

    const ripple = Math.sin(progress * 34) * 6 * (1 - ease((progress - .61) / .39)) * ease(progress * 4);
    ctx.beginPath();
    ctx.moveTo(161, 195);
    ctx.bezierCurveTo(236, 185 + ripple, 323, 208 - ripple, 399, 195);
    ctx.lineTo(399, 279);
    ctx.quadraticCurveTo(400, 305, 375, 309);
    ctx.lineTo(185, 309);
    ctx.quadraticCurveTo(160, 305, 161, 278);
    ctx.closePath();
    ctx.fillStyle = waterTint;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(162, 195);
    ctx.bezierCurveTo(236, 185 + ripple, 323, 208 - ripple, 398, 195);
    ctx.strokeStyle = '#c4fff3b7';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    motes.forEach((mote, index) => {
      const fall = clamp((progress - mote.delay) / .32, 0, 1);
      const spread = ease((progress - .29 - mote.delay) / .44);
      const x = 280 + Math.sin(mote.turn) * (30 + spread * 70);
      const y = 25 + Math.cos(mote.turn) * 19 + fall * fall * (238 + index % 3 * 10);
      if (spread < .98) crystal(x, y, 9 + index % 4 * 3, mote.turn + fall * 3, 1 - spread);
    });
    const wave = ease((progress - .26) / .44);
    if (wave > 0 && wave < 1) {
      ctx.strokeStyle = '#d5fff2';
      ctx.globalAlpha = .7 * (1 - wave);
      ctx.beginPath();
      ctx.ellipse(280, 195, 7 + wave * 102, 2 + wave * 8, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    ctx.lineWidth = 1.7;
    ctx.strokeStyle = '#c7f8e2b2';
    ctx.stroke(glassShape);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#edfff3a0';
    ctx.stroke(glassEdge);
    ctx.strokeStyle = '#b0f7ecc4';
    ctx.stroke(glassBottom);
    pill(220, 82, 120, 11, 5, '#96dbd8a3');
    const seal = ease((progress - .80) / .19);
    if (seal > 0) {
      ctx.globalAlpha = seal;
      pill(219, 52 + 8 * seal, 122, 23, 6, capTint);
      ctx.globalAlpha = 1;
    }
  }

  function renderMotionButton() {
    showText('motion-btn', playing ? copy.pause : progress === 1 ? copy.replay : copy.play);
  }

  function startFrame() {
    if (playing && inView && !document.hidden && !frame) frame = requestAnimationFrame(tick);
  }

  function tick(time) {
    frame = 0;
    if (!playing || !inView || document.hidden) return;
    if (previousTime !== null) progress = Math.min(1, progress + Math.min(time - previousTime, 50) / duration);
    previousTime = time;
    drawOpening();
    if (progress === 1) {
      playing = false;
      previousTime = null;
      renderMotionButton();
    }
    startFrame();
  }

  $('#motion-btn').addEventListener('click', () => {
    if (!playing && progress === 1) progress = 0;
    playing = !playing;
    previousTime = null;
    drawOpening();
    renderMotionButton();
    startFrame();
  });
  range.addEventListener('input', () => {
    playing = false;
    previousTime = null;
    progress = +range.value / 100;
    drawOpening();
    renderMotionButton();
  });
  function renderViewButton() {
    showText('zoom-btn', magnified ? copy.bottleView : copy.particlesView);
  }
  $('#zoom-btn').addEventListener('click', () => {
    magnified = !magnified;
    renderViewButton();
    $('#particle-key').hidden = !magnified;
    drawOpening();
  });
  motion.addEventListener('change', event => {
    if (!event.matches) return;
    playing = false;
    previousTime = null;
    drawOpening();
    renderMotionButton();
  });
  document.addEventListener('visibilitychange', () => {
    previousTime = null;
    startFrame();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      previousTime = null;
      startFrame();
    }).observe(canvas);
  }
  drawOpening();
  startFrame();

  // Keep the balance and target masses in integer tenths of a gram.
  const vessels = {
    salt: { empty: 126, load: 0, tared: false, delivered: 0, limit: 250 },
    water: { empty: 384, load: 0, tared: false, delivered: 0, limit: 2200 }
  };
  const station = (key, part) => $('#' + key + '-' + part);
  const recipeMass = $('#target-mass');
  const recipePercent = $('#target-percent');
  const benchBottle = $('#bench-bottle');
  const ledger = $('#bottle-ledger');
  const bottleLabel = $('#label-bottle');
  const stirButton = $('#stir');
  const saltLimit = .3612; // Grams of NaCl per gram of water at 25 °C (USGS).
  let phase = 'empty';
  let trace = 'total';
  const target = () => {
    const mass = +recipeMass.value;
    const percent = +recipePercent.value;
    const salt = mass * percent / 100;
    return { mass, percent, salt, water: mass - salt };
  };

  function renderVessel(key, vessel) {
    const gross = vessel.empty + vessel.load;
    const tare = vessel.tared ? vessel.empty : 0;
    const entry = station(key, 'entry');
    station(key, 'station').style.setProperty('--load', 90 * vessel.load / vessel.limit + '%');
    showText(key + '-reading', grams((gross - tare) / 10));
    showText(key + '-math', grams(gross / 10) + ' − ' + grams(tare / 10));
    station(key, 'tare').disabled = vessel.tared;
    const slider = station(key, 'range');
    slider.disabled = entry.disabled = !vessel.tared || vessel.delivered > 0;
    slider.setAttribute('aria-valuetext', grams(vessel.load / 10));
    const valid = entry.validity.valid;
    station(key, 'transfer').disabled = !valid || vessel.load === 0;
    entry.setAttribute('aria-invalid', String(!valid));
    showText(key + '-guide', vessel.delivered ? (key === 'salt' ? copy.sentSalt : copy.sentWater) :
      !vessel.tared ? copy.tare : valid ? copy.tared : copy.adjustMass);
  }

  function setLoad(key, value, fromEntry = false) {
    const vessel = vessels[key];
    vessel.load = clamp(Math.round(value * 10), 0, vessel.limit);
    station(key, 'range').value = vessel.load / 10;
    if (!fromEntry) station(key, 'entry').value = vessel.load / 10;
    renderVessel(key, vessel);
  }

  function setBar(bar, salt, water, scale) {
    const total = salt + water;
    bar.style.width = 100 * total / scale + '%';
    bar.firstElementChild.style.width = (total ? 100 * salt / total : 0) + '%';
    bar.lastElementChild.style.width = (total ? 100 * water / total : 0) + '%';
  }

  function renderBench() {
    const goal = target();
    const salt = vessels.salt.delivered / 10;
    const water = vessels.water.delivered / 10;
    const total = salt + water;
    const ready = salt > 0 && water > 0;
    const dissolved = phase === 'dissolved' || phase === 'labeled';
    const labeled = phase === 'labeled';
    const maxBar = Math.max(goal.mass, total) * 1.07;
    showText('preview-value', grams(goal.mass) + ' · ' + goal.percent + '%');
    $('#preview-liquid').style.height = 90 * goal.mass / 200 + '%';
    setBar($('#recipe-bar'), goal.salt, goal.water, 200);
    showText('target-mass-value', grams(goal.mass));
    showText('target-percent-value', goal.percent + '%');
    recipeMass.setAttribute('aria-valuetext', grams(goal.mass));
    recipePercent.setAttribute('aria-valuetext', goal.percent + '%');
    showText('recipe-salt', grams(goal.mass) + ' × ' + goal.percent + '% = ' + grams(goal.salt));
    showText('recipe-water', grams(goal.mass) + ' − ' + grams(goal.salt) + ' = ' + grams(goal.water));
    showText('ledger-salt', grams(salt));
    showText('ledger-water', grams(water));
    showText('ledger-total', grams(total));
    ledger.style.setProperty('--target', 100 * goal.mass / maxBar + '%');
    setBar($('#ledger-contents'), salt, water, maxBar);
    ledger.dataset.trace = trace;
    $$('.trace', ledger).forEach(button => button.setAttribute('aria-pressed', button.dataset.trace === trace));
    showText('trace-note', copy['trace' + trace[0].toUpperCase() + trace.slice(1)]);
    const term = (mass, name) => trace === name ? '<b>' + grams(mass) + '</b>' : grams(mass);
    $('#mass-sum').innerHTML = term(salt, 'salt') + ' + ' + term(water, 'water') + ' = ' + term(total, 'total');
    if (dissolved) {
      $('#mass-percent').dataset.noread = '';
      $('#mass-percent').innerHTML = '(' + term(salt, 'salt') + ' ÷ ' + term(total, 'total') + ') × 100% = ' + ratio(salt, total);
    } else {
      delete $('#mass-percent').dataset.noread;
      showText('mass-percent', copy.waitForDissolve);
    }
    benchBottle.style.setProperty('--liquid', 88 * water / 220 + '%');
    const solid = dissolved ? 0 : phase === 'saturated' ? salt - saltLimit * water : salt;
    benchBottle.style.setProperty('--crystals', Math.sqrt(solid / 25) * 27 + '%');
    benchBottle.classList.toggle('capped', labeled);
    stirButton.disabled = !ready || phase !== 'empty';
    bottleLabel.disabled = phase !== 'dissolved';
    const stageCopy = { labeled: copy.bottled, dissolved: copy.stirred, saturated: copy.saturated };
    showText('bottle-guide', stageCopy[phase] || (ready ? copy.stir : salt ? copy.needsWater : water ? copy.needsSalt : copy.bring));
    $('#bottle-paper').hidden = !labeled;
    showText('bottle-paper', labeled ? ratio(salt, total) + '\n' + grams(total) : '');
    $('#label-result').hidden = !labeled;
    if (labeled) {
      const massMatch = vessels.salt.delivered + vessels.water.delivered === goal.mass * 10;
      const percentMatch = vessels.salt.delivered * 100 === (vessels.salt.delivered + vessels.water.delivered) * goal.percent;
      showText('label-result', massMatch ? (percentMatch ? copy.match : copy.wrongPercent) : percentMatch ? copy.wrongMass : copy.wrongBoth);
    }
  }

  for (const [key, vessel] of Object.entries(vessels)) {
    const entry = station(key, 'entry');
    const slider = station(key, 'range');
    station(key, 'tare').addEventListener('click', event => {
      vessel.tared = true;
      renderVessel(key, vessel);
      if (event.detail === 0) slider.focus();
    });
    slider.addEventListener('input', () => setLoad(key, +slider.value));
    entry.addEventListener('input', () => {
      if (entry.validity.valid) setLoad(key, entry.valueAsNumber || 0, true);
      else renderVessel(key, vessel);
    });
    entry.addEventListener('change', () => {
      if (entry.validity.valid && entry.value !== '') setLoad(key, entry.valueAsNumber);
    });
    station(key, 'transfer').addEventListener('click', event => {
      vessel.delivered = vessel.load;
      setLoad(key, 0);
      renderBench();
      if (event.detail !== 0) return;
      const other = key === 'salt' ? 'water' : 'salt';
      if (!stirButton.disabled) stirButton.focus();
      else if (!vessels[other].tared) station(other, 'tare').focus();
      else station(other, 'range').focus();
    });
  }

  stirButton.addEventListener('click', event => {
    phase = 10000 * vessels.salt.delivered > 3612 * vessels.water.delivered ? 'saturated' : 'dissolved';
    benchBottle.classList.add('stirring');
    renderBench();
    if (event.detail === 0) (bottleLabel.disabled ? $('#new-bottle') : bottleLabel).focus();
  });
  bottleLabel.addEventListener('click', event => {
    phase = 'labeled';
    renderBench();
    if (event.detail === 0) $('#new-bottle').focus();
  });
  $('#new-bottle').addEventListener('click', () => {
    phase = 'empty';
    benchBottle.classList.remove('stirring');
    for (const [key, vessel] of Object.entries(vessels)) {
      vessel.tared = false;
      vessel.delivered = 0;
      setLoad(key, 0);
    }
    renderBench();
    station('salt', 'tare').focus();
  });
  [recipeMass, recipePercent].forEach(input => input.addEventListener('input', renderBench));
  $('#use-example').addEventListener('click', () => {
    recipeMass.value = 120;
    recipePercent.value = 7;
    renderBench();
    recipeMass.focus();
  });
  $$('.trace', ledger).forEach(button => button.addEventListener('click', () => {
    trace = button.dataset.trace;
    renderBench();
  }));
  $('#speak-bench').addEventListener('click', event => {
    const goal = target();
    const salt = vessels.salt.delivered / 10;
    const water = vessels.water.delivered / 10;
    const percent = phase === 'dissolved' || phase === 'labeled' ? ratio(salt, salt + water) : '';
    const units = {
      target: grams(goal.mass), goal: goal.percent + '%',
      saltReading: $('#salt-reading').textContent, waterReading: $('#water-reading').textContent,
      salt: grams(salt), water: grams(water), total: grams(salt + water)
    };
    const summary = Lab.fmt(pair(
      'Target {target} at {goal}. Salt balance {saltReading}. Water balance {waterReading}. In the bottle, {salt} of salt and {water} of water. Total {total}.',
      '目标总质量 {target}，质量分数 {goal}。盐的天平读数 {saltReading}。水的天平读数 {waterReading}。瓶里有 {salt} 盐和 {water} 水，总质量 {total}。'
    ), units);
    speakLiveValue(summary + (percent ? Lab.fmt(pair(' Solution mass percent {percent}.', ' 溶质质量分数 {percent}。'), { percent }) : ' ' + L(copy.waitForDissolve)));
  });

  // Each error starts from the same 5 g + 95 g reference.
  const lossInput = $('#loss');
  const extraInput = $('#extra');
  let repair = 'none';
  let addedSalt = 0;
  let extraCorrected = false;
  const lostTrial = () => ({ salt: 5 - (+lossInput.value), water: 95 });
  const extraTrial = () => ({
    salt: 5 + (extraCorrected ? +extraInput.value / 19 : 0),
    water: 95 + (+extraInput.value)
  });
  const mixtureMasses = (salt, water) => Lab.fmt(
    pair('{s} salt + {w} water = {t}', '盐 {s} + 水 {w} = {t}'), {
      s: grams(salt), w: grams(water), t: grams(salt + water)
    });
  function renderTrial(key, { salt, water }) {
    showText(key + '-percent', ratio(salt, salt + water));
    showText(key + '-masses', mixtureMasses(salt, water));
    setBar($('#' + key + '-bar'), salt, water, 120);
  }
  function renderErrors() {
    showText('loss-value', grams(+lossInput.value));
    showText('extra-value', grams(+extraInput.value));
    lossInput.setAttribute('aria-valuetext', grams(+lossInput.value));
    extraInput.setAttribute('aria-valuetext', grams(+extraInput.value));
    renderTrial('lost', lostTrial());
    renderTrial('extra', extraTrial());
    $('#recover').disabled = +lossInput.value === 0;
    $('#scale-up').disabled = +extraInput.value === 0 || extraCorrected;
    showText('repair-note', repair === 'none' ? copy.observe : copy[repair]);
    const hasAddedSalt = repair === 'scaled' || repair === 'recovered';
    const batch = repair === 'scaled' ? extraTrial() : lostTrial();
    $('#repair-math').hidden = !hasAddedSalt;
    showText('repair-math', hasAddedSalt ? Lab.fmt(pair('+{s} salt → {t} at 5%', '补 {s} 盐 → {t} 盐水，质量分数 5%'), {
      s: grams(addedSalt), t: grams(batch.salt + batch.water)
    }) : '');
  }
  lossInput.addEventListener('input', () => {
    repair = 'none';
    renderErrors();
  });
  extraInput.addEventListener('input', () => {
    extraCorrected = false;
    repair = 'none';
    renderErrors();
  });
  $('#recover').addEventListener('click', () => {
    addedSalt = +lossInput.value;
    lossInput.value = 0;
    repair = 'recovered';
    renderErrors();
    lossInput.focus({ preventScroll: true });
  });
  $('#scale-up').addEventListener('click', () => {
    addedSalt = +extraInput.value / 19;
    extraCorrected = true;
    repair = 'scaled';
    renderErrors();
    extraInput.focus({ preventScroll: true });
  });
  $('#remake').addEventListener('click', () => {
    lossInput.value = extraInput.value = 0;
    extraCorrected = false;
    repair = 'remade';
    renderErrors();
  });
  $('#compare-again').addEventListener('click', () => {
    lossInput.value = 1;
    extraInput.value = 9.5;
    extraCorrected = false;
    repair = 'none';
    renderErrors();
  });
  $('#speak-errors').addEventListener('click', event => {
    const lost = lostTrial();
    const extra = extraTrial();
    speakLiveValue(Lab.fmt(pair(
      'Salt loss trial. {s1} of salt and {w1} of water. Mass percent {p1}. Extra water trial. {s2} of salt and {w2} of water. Mass percent {p2}.',
      '损失盐的试验。盐 {s1}，水 {w1}，质量分数 {p1}。多加水的试验。盐 {s2}，水 {w2}，质量分数 {p2}。'
    ), {
      s1: grams(lost.salt), w1: grams(lost.water), p1: ratio(lost.salt, lost.salt + lost.water),
      s2: grams(extra.salt), w2: grams(extra.water), p2: ratio(extra.salt, extra.salt + extra.water)
    }));
  });

  const evaporation = $('#evaporation');
  function renderEvaporation() {
    const lost = +evaporation.value;
    const water = 95 - lost;
    showText('evaporation-value', grams(lost));
    evaporation.setAttribute('aria-valuetext', grams(lost));
    showText('evaporation-reading', mixtureMasses(5, water) + ' · ' + ratio(5, 5 + water));
    setBar($('#evaporation-bar'), 5, water, 100);
  }
  evaporation.addEventListener('input', renderEvaporation);

  const question = (q, options, answer, explain) => ({ q, options, answer, explain });
  const quiz = [
    question(
      pair('A 100 g bottle is 5% sodium chloride by mass. What is inside?', '100 克氯化钠溶液的溶质质量分数为 5%。瓶中有多少盐和水？'),
      [pair('5 g salt and 100 g water', '5 克盐和 100 克水'), pair('5 g salt and 95 g water', '5 克盐和 95 克水'), pair('95 g salt and 5 g water', '95 克盐和 5 克水')],
      1, pair('The 100 g is the mass of the whole solution. Salt accounts for 5 g and water for the other 95 g.', '100 克是整瓶溶液的总质量。其中 5 克是盐，其余 95 克是水。')
    ),
    question(
      pair('You need 150 g of a 6% salt solution. What masses do you need?', '要配制 150 克溶质质量分数为 6% 的盐水，需要称多少盐和水？'),
      [pair('6 g salt and 144 g water', '6 克盐和 144 克水'), pair('9 g salt and 150 g water', '9 克盐和 150 克水'), pair('9 g salt and 141 g water', '9 克盐和 141 克水')],
      2, pair('Six percent of 150 g is 9 g. Subtract that from 150 g to get 141 g of water.', '150 克乘以 6% 得到 9 克盐。150 克减去 9 克，得到 141 克水。')
    ),
    question(
      pair('An empty beaker reads 38.4 g. You tare it and add 95.0 g of water. What does the balance display?', '空烧杯的读数是 38.4 克。去皮后加入 95.0 克水，天平显示多少？'),
      [pair('95.0 g', '95.0 克'), pair('133.4 g', '133.4 克'), pair('56.6 g', '56.6 克')],
      0, pair('Taring subtracts the mass of the empty vessel. The display gives the mass of the added water.', '去皮已扣除空烧杯的质量，显示的是后来加入的水的质量。')
    ),
    question(
      pair('Some of the weighed salt sticks to its dish. Which transfer keeps the planned masses?', '一部分称好的盐粘在称量皿上。怎样转移才能保持配方中的质量？'),
      [pair('Rinse it in with fresh water from the tap.', '用新的自来水冲入混合容器。'), pair('Use part of the measured water to rinse all the salt in.', '用一部分已称好的水把剩余盐冲入混合容器。'), pair('Throw away the stuck crystals and pour in all the measured water.', '丢掉粘住的盐，再倒入全部称好的水。')],
      1, pair('Rinsing with the measured water moves the remaining salt into the mixture and preserves the planned water mass.', '用已经称好的水冲洗，可以把剩余的盐全部转移进去，也不会多加水。')
    ),
    question(
      pair('Only 4 g of the planned 5 g of salt reaches 95 g of water. What is the new mass percent?', '计划加入 5 克盐，实际只有 4 克盐进入 95 克水中。质量分数约为多少？'),
      [pair('About 4.04%', '约 4.04%'), pair('About 4.21%', '约 4.21%'), pair('Exactly 5%', '恰好 5%')],
      0, pair('Use the actual total, 4 g + 95 g = 99 g. The fraction 4 ÷ 99 is about 4.04%.', '实际总质量是 4 克加 95 克，共 99 克。4 除以 99，约为 4.04%。')
    ),
    question(
      pair('Start with 100 g of 5% salt solution. Add 9.5 g of water and 0.5 g of salt. What does the new label say?', '原有 100 克、5% 的盐水。再加 9.5 克水和 0.5 克盐。新标签应写什么？'),
      [pair('100 g and 5%', '100 克，5%'), pair('110 g and 5.5%', '110 克，5.5%'), pair('110 g and 5%', '110 克，5%')],
      2, pair('There are 5.5 g of salt in 110 g of solution. Dividing 5.5 by 110 gives 5%.', '110 克溶液中含 5.5 克盐。5.5 除以 110，得到 5%。')
    ),
    question(
      pair('You spill an unknown amount of dry salt and cannot recover it. You need 100 g at 5%. What should you do?', '干盐洒了一些，损失量不明，也无法回收。要配成 100 克、5% 的盐水，应该怎么办？'),
      [pair('Stir longer.', '多搅拌一会儿。'), pair('Start over and weigh both materials.', '重新称量盐和水，再配一份。'), pair('Keep adding water to reach 100 g.', '继续加水，直到总质量达到 100 克。')],
      1, pair('Reaching 100 g by adding water cannot restore the unknown salt mass. Restart with measured amounts.', '加水能达到 100 克，却无法补足未知的盐量。重新称量，才能保证配比。')
    ),
    question(
      pair('Why is clear salt water still a mixture?', '盐水看起来很透明，为什么仍是混合物？'),
      [pair('It contains water and evenly dispersed salt ions.', '水中均匀分散着盐形成的离子。'), pair('The salt turns into pure water.', '盐变成了纯水。'), pair('All the salt settles to the bottom.', '盐全部沉到杯底了。')],
      0, pair('A solution can look uniform and still contain more than one substance. Sodium and chloride ions remain in the water.', '溶液虽然看起来均匀，却仍含有多种成分。钠离子和氯离子仍留在水中。')
    )
  ];
  const quizPanel = $('#quiz');
  Lab.quiz(quizPanel, quiz, { count: quiz.length, pool: quiz });
  const quizFeedback = $('.feedback', quizPanel);
  const quizQuestion = $('.qtext', quizPanel);
  const spokenFeedback = text => text.replace(/^[✅❌]\s*/u, '');
  function updateFeedbackReading() {
    const text = spokenFeedback(quizFeedback.textContent);
    quizFeedback.dataset.readPara = JSON.stringify(text ? [text] : []);
  }
  quizFeedback.setAttribute('role', 'status');
  quizFeedback.tabIndex = quizQuestion.tabIndex = -1;
  quizPanel.addEventListener('click', event => {
    updateFeedbackReading();
    if (event.target.closest('.qnext')) quizQuestion.focus();
    if (event.target.closest('.opt')) quizFeedback.focus();
  });

  const clips = items => items.flatMap(item => [[item.en, 'en'], [item.zh, 'zh']]);
  const staticLabels = $$('label[data-zh], button[data-zh], button > [data-zh], summary[data-zh], a[data-zh], .hero-mass [data-zh], .scene-key [data-zh], .hero-label [data-zh], .recipe-preview figcaption [data-zh], .weigh-math [data-zh], .recipe [data-zh], .comparison-reference strong')
    .map(element => pair(element.dataset.en || element.textContent, element.dataset.zh));
  Lab.readAll(() => clips([...Object.values(copy), ...staticLabels, pair('5%', '5%')]));
  if (Lab.collectAll) {
    const feedback = quiz.map(item => {
      const answer = item.options[item.answer];
      return pair(spokenFeedback(Lab.UI.wrong.en + answer.en), spokenFeedback(Lab.UI.wrong.zh + answer.zh));
    });
    Lab.registerPool(clips([
      ...quiz.flatMap(item => [item.q, ...item.options, item.explain]),
      ...feedback, pair(spokenFeedback(Lab.UI.right.en), spokenFeedback(Lab.UI.right.zh)), Lab.UI.nextQ, Lab.UI.again
    ]));
    Lab.readAll(() => $$('main details').flatMap(detail => {
      const open = detail.open;
      detail.open = true;
      try { return Lab.blockTexts(detail); }
      finally { detail.open = open; }
    }));
  }

  Lab.ready(() => {
    const crumb = $('.lab-nav .crumb');
    if (crumb && !Lab.topic) {
      const trail = document.createElement('span');
      trail.className = 't';
      trail.append(' / ');
      const title = document.createElement('span');
      title.dataset.zh = copy.title.zh;
      title.textContent = copy.title.en;
      trail.append(title);
      crumb.append(trail);
      Lab.translate(crumb);
    }
  });
  Lab.onLang(() => {
    document.title = L(copy.title) + ' · ' + L(Lab.UI.home);
    for (const [key, vessel] of Object.entries(vessels)) renderVessel(key, vessel);
    renderBench();
    renderErrors();
    renderEvaporation();
    renderMotionButton();
    renderViewButton();
    updateFeedbackReading();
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
