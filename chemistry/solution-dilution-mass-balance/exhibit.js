(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const bilingual = (en, zh) => ({ en, zh });
  const A = bilingual('Stock A', 'A 原液');
  const B = bilingual('Stock B', 'B 原液');
  const blend = bilingual('Blend', '混合液');
  const water = bilingual('Pure water', '纯水');
  const sample = bilingual('Poured-off sample', '倒出的样品');
  const vapor = bilingual('Collected water', '收集到的水');
  const diluted = bilingual('Diluted solution', '稀释后的溶液');
  const remains = bilingual('Solution left', '剩余溶液');
  const sugarWord = bilingual('sugar', '糖');
  const waterWord = bilingual('water', '水');
  const empty = bilingual('Empty', '空杯');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const SUCROSE_PER_GRAM_OF_WATER = 2.039;
  const CRYSTAL_PREVIEW_LOSS = 20;
  const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(v, max));
  const ease = v => v * v * (3 - 2 * v);
  const n = value => String(Number(value.toFixed(2)));
  const massText = value => bilingual(n(value) + ' g', n(value) + ' 克');
  const grams = value => L(massText(value));
  const percent = liquid => total(liquid) > 0 ? n(liquid.sugar / total(liquid) * 100) + '%' : '—';
  const total = liquid => liquid.sugar + liquid.water;
  const portion = (mass, fraction) => ({ sugar: mass * fraction, water: mass * (1 - fraction) });
  const add = (a, b) => ({ sugar: a.sugar + b.sugar, water: a.water + b.water });
  const subtract = (a, b) => ({ sugar: a.sugar - b.sugar, water: a.water - b.water });
  const multiply = (liquid, amount) => ({ sugar: liquid.sugar * amount, water: liquid.water * amount });
  const row = (label, liquid) => ({ label, liquid });
  const modes = {
    blend: {
      amounts: [150, 50],
      limits: [200, 200],
      labels: [bilingual('Stock A · 20% sugar', 'A 原液 · 含糖 20%'), bilingual('Stock B · 60% sugar', 'B 原液 · 含糖 60%')],
      hint: bilingual('Move either slider. Try adding more of the stronger stock and see how the mass percent of the blend changes.', '拖动任一滑块。试着多加一些较浓的原液，看看混合液的溶质质量分数怎样变化。'),
      ledger: bilingual('The two starting stocks and their blend. Bar length shows mass.', '比较两杯原液和混合液。条形长度表示质量。')
    },
    dilute: {
      amounts: [100],
      limits: [200],
      labels: [bilingual('Water to add', '加入水的质量')],
      hint: bilingual('Add water to 100 g of Stock A. Watch 20 g of sugar spread through more liquid.', '给 100 克 A 原液加水。留意这 20 克糖怎样分散在更多溶液中。'),
      ledger: bilingual('The starting stock, the added water and the diluted solution.', '比较起初的原液、加入的水和稀释后的糖水。')
    },
    sample: {
      amounts: [20],
      limits: [100],
      labels: [bilingual('Solution to pour off', '倒出溶液的质量')],
      hint: bilingual('Pour off some of the 100 g stock. Watch sugar and water leave together.', '从 100 克 A 原液中倒出一部分。留意糖和水怎样一起流出。'),
      ledger: bilingual('The starting stock, the sample that left and the solution still in the beaker.', '比较起初的原液、倒出的糖水和杯中剩余的糖水。')
    },
    evaporate: {
      amounts: [20],
      limits: [65],
      labels: [bilingual('Water to evaporate', '蒸发掉的水的质量')],
      hint: bilingual('Evaporate water from 100 g of Stock A. The model counts water that leaves as collected in the second beaker.', '蒸发掉 100 克 A 原液中的一部分水。模型把离开原液的水计入另一杯。冷却后，水蒸气会变回液态水。'),
      ledger: bilingual('The starting stock, the recovered water and the concentrated solution left behind.', '比较起初的原液、收集到的水和杯中剩下的浓糖水。')
    }
  };
  const messages = {
    pause: bilingual('Pause', '暂停'),
    resume: bilingual('Resume', '继续'),
    replay: bilingual('Replay', '重播'),
    pauseGrowth: bilingual('Pause growth', '暂停演示'),
    resumeGrowth: bilingual('Resume growth', '继续演示'),
    replayGrowth: bilingual('Replay growth', '重播结晶'),
    showCrystals: bilingual('Show crystals', '看析出的晶体'),
    showBefore: bilingual('Show starting syrup', '看起初的糖水'),
    start: bilingual('Show start', '看起点'),
    end: bilingual('Show result', '看结果'),
    ready: bilingual('All the sugar is dissolved.', '糖已全部溶解。'),
    saturated: bilingual('The liquid is saturated. The extra sugar forms crystals.', '溶液已饱和。多出的糖结成了晶体。'),
    current: bilingual('Current balance readings.', '当前天平读数。'),
    results: bilingual('Mass ledger.', '质量账本。'),
    zero: bilingual('There is nothing to transfer. Increase the amount to see it move.', '现在没有液体可转移。调大用量，就能看到变化。')
  };
  let mode = 'blend';

  function experiment(kind, amounts) {
    const [first, second] = amounts;
    const stock = portion(100, .2);
    if (kind === 'blend') {
      const a = portion(first, .2);
      const b = portion(second, .6);
      return {
        left: row(A, a), right: row(B, b), moved: a, leftEnd: A, rightEnd: blend,
        rows: [row(A, a), row(B, b), row(blend, add(a, b))]
      };
    }
    if (kind === 'dilute') {
      const added = portion(first, 0);
      return {
        left: row(water, added), right: row(A, stock), moved: added, leftEnd: water, rightEnd: diluted,
        rows: [row(A, stock), row(water, added), row(diluted, add(stock, added))]
      };
    }
    const sampling = kind === 'sample';
    const moved = portion(first, sampling ? .2 : 0);
    const receiver = sampling ? sample : vapor;
    return {
      left: row(A, stock), right: row(receiver, portion(0, 0)), moved, leftEnd: remains, rightEnd: receiver,
      rows: [row(A, stock), row(receiver, moved), row(remains, subtract(stock, moved))]
    };
  }

  function ratioSentence(liquid) {
    if (total(liquid) <= 0) return bilingual('The vessel is empty. There is no solution to assign a mass percent.', '杯中没有溶液，因此没有溶质质量分数。');
    return bilingual(
      `${n(liquid.sugar)} g sugar ÷ ${massText(total(liquid)).en} solution × 100% = ${percent(liquid)}`,
      `${n(liquid.sugar)} 克糖 ÷ ${n(total(liquid))} 克溶液 × 100% = ${percent(liquid)}`
    );
  }

  function rowSentence(entry) {
    const { label, liquid } = entry;
    const m = n(total(liquid)), s = n(liquid.sugar), w = n(liquid.water);
    const fraction = percent(liquid);
    return bilingual(
      `${label.en}. ${m} grams total. ${s} grams sugar. ${w} grams water. ${fraction === '—' ? 'No mass percent.' : fraction + ' sugar by mass.'}`,
      `${label.zh}。总质量 ${m} 克。糖 ${s} 克，水 ${w} 克。${fraction === '—' ? '无质量分数。' : '溶质质量分数为 ' + fraction + '。'}`
    );
  }

  function rowDisplay(entry) {
    const { label, liquid } = entry;
    const mass = massText(total(liquid));
    const sugar = massText(liquid.sugar);
    const water = massText(liquid.water);
    const fraction = percent(liquid);
    return {
      label,
      total: bilingual(`${mass.en} · ${fraction === '—' ? empty.en : fraction}`,
        `${mass.zh} · ${fraction === '—' ? empty.zh : fraction}`),
      components: bilingual(`${sugar.en} ${sugarWord.en} + ${water.en} ${waterWord.en}`,
        `糖 ${sugar.zh} ＋ 水 ${water.zh}`)
    };
  }

  const stage = $('#pour-scene');
  const crystalScene = $('#crystal-scene');
  const timeline = $('#pour-progress');
  const play = $('#play-pour');
  const inputs = [$('#mass-1'), $('#mass-2')];
  const crystalInput = $('#water-lost');
  const ledgerRows = Array.from({ length: 3 }, () => {
    const el = document.createElement('dl');
    el.className = 'ledger-row';
    el.innerHTML = '<dt></dt><dd class="total"></dd><dd class="components"><span class="ledger-bar" aria-hidden="true"><span class="sugar"></span><span class="water"></span></span><span class="component-values"></span></dd>';
    $('#ledger-rows').append(el);
    return { name: $('dt', el), total: $('.total', el), components: $('.component-values', el), sugar: $('.sugar', el), water: $('.water', el) };
  });
  let data = experiment(mode, modes[mode].amounts);
  let progress = motion.matches ? 1 : .22;
  let playing = false;
  let frame = 0;
  let crystalFrame = 0;
  let crystalExplored = false;
  let crystalLost = motion.matches ? CRYSTAL_PREVIEW_LOSS : 0;
  let crystalProgress = 0;
  let crystalPlaying = false;
  let crystalPaused = false;
  let targetActive = false;

  function updateTarget() {
    const [a, b] = modes.blend.amounts;
    $('#blend-star').hidden = !targetActive || mode !== 'blend' || a === 0 || a !== b;
  }

  function updateLedger() {
    const barScale = Math.max(1, ...data.rows.map(entry => total(entry.liquid)));
    data.rows.forEach((entry, index) => {
      const { liquid } = entry;
      const el = ledgerRows[index];
      const display = rowDisplay(entry);
      el.name.textContent = L(display.label);
      el.total.textContent = L(display.total);
      el.components.textContent = L(display.components);
      el.sugar.style.width = liquid.sugar / barScale * 100 + '%';
      el.water.style.width = liquid.water / barScale * 100 + '%';
    });
    $('#ledger-note').textContent = L(modes[mode].ledger);
    $('#mass-math').textContent = L(ratioSentence(data.rows[2].liquid));
    updateTarget();
  }

  function updateControls() {
    const current = modes[mode];
    $('#bench-hint').textContent = L(current.hint);
    $$('[data-mode]').forEach(button => button.setAttribute('aria-pressed', button.dataset.mode === mode));
    inputs.forEach((input, index) => {
      const hidden = index >= current.amounts.length;
      input.parentElement.hidden = hidden;
      if (hidden) return;
      const amount = current.amounts[index];
      input.max = current.limits[index];
      input.value = amount;
      input.setAttribute('aria-valuetext', grams(amount));
      $('#mass-label-' + (index + 1)).textContent = L(current.labels[index]);
      $('#mass-value-' + (index + 1)).textContent = grams(amount);
    });
  }

  function scaleReadings() {
    const moved = multiply(data.moved, ease(clamp((progress - .15) / .7)));
    return [
      row(progress >= 1 ? data.leftEnd : data.left.label, subtract(data.left.liquid, moved)),
      row(total(moved) > 0 ? data.rightEnd : data.right.label, add(data.right.liquid, moved))
    ];
  }

  function put(selector, value) {
    const el = $(selector);
    if (el.dataset.displayValue === value) return;
    el.textContent = value;
    el.dataset.displayValue = value;
  }

  function playControl() {
    const key = motion.matches ? (progress >= 1 ? 'start' : 'end') :
      playing ? 'pause' : progress > 0 && progress < 1 ? 'resume' : 'replay';
    put('#play-label', L(messages[key]));
    put('#play-icon', playing ? 'Ⅱ' : '▶');
    const isEmpty = total(data.moved) === 0;
    // Keep focus on the sliders while their values pass through zero.
    play.disabled = isEmpty;
    timeline.disabled = isEmpty;
    $('#transfer-note').textContent = isEmpty ? L(messages.zero) : '';
    $('#transfer-note').hidden = !isEmpty;
  }

  function drawBench() {
    const [left, right] = scaleReadings();
    put('#left-label', L(left.label));
    put('#right-label', L(right.label));
    put('#left-mass', grams(total(left.liquid)));
    put('#right-mass', grams(total(right.liquid)));
    put('#system-mass', grams(total(data.left.liquid) + total(data.right.liquid)));
    const value = Math.round(progress * 100);
    timeline.value = value;
    put('#pour-percent', value + '%');
    drawPour(left.liquid, right.liquid);
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    playing = false;
    playControl();
  }

  function run(from = 0) {
    stop();
    if (motion.matches || total(data.moved) === 0) {
      progress = 1;
      drawBench();
      playControl();
      return;
    }
    progress = from;
    playing = true;
    playControl();
    let started;
    function tick(now) {
      started ??= now;
      progress = clamp(from + (now - started) / 3650);
      drawBench();
      if (progress < 1) frame = requestAnimationFrame(tick);
      else stop();
    }
    frame = requestAnimationFrame(tick);
  }

  function crystalSample(lost) {
    const waterLeft = 40 - lost;
    const sugarLeft = Math.min(60, waterLeft * SUCROSE_PER_GRAM_OF_WATER);
    return { water: waterLeft, sugar: sugarLeft, solid: 60 - sugarLeft };
  }

  function crystalSummary(liquid) {
    const w = n(liquid.water), s = n(liquid.sugar), c = n(liquid.solid), p = percent(liquid);
    return bilingual(
      `${w} grams of water. ${s} grams of dissolved sugar. ${c} grams of sugar crystals. The liquid is ${p} sugar by mass.`,
      `水 ${w} 克，溶解的糖 ${s} 克，糖晶体 ${c} 克。液体中的溶质质量分数为 ${p}。`
    );
  }

  function crystalStatus(liquid) {
    const status = liquid.solid > 0 ? messages.saturated : messages.ready;
    return bilingual(
      `${status.en} Liquid: ${percent(liquid)} sugar by mass.`,
      `${status.zh}液体中的溶质质量分数为 ${percent(liquid)}。`
    );
  }

  function showCrystal() {
    const liquid = crystalSample(crystalLost);
    crystalInput.value = crystalLost;
    crystalInput.setAttribute('aria-valuetext', grams(crystalLost));
    put('#water-lost-value', grams(crystalLost));
    put('#crystal-water', grams(liquid.water));
    put('#crystal-dissolved', grams(liquid.sugar));
    put('#crystal-solid', grams(liquid.solid));
    put('#crystal-state', L(crystalStatus(liquid)));
  }

  function drawCrystal() {
    showCrystal();
    drawCrystals(crystalSample(crystalLost));
  }

  function bindWhenVisible(element, callback) {
    if (!window.IntersectionObserver) return callback();
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      callback();
    }, { threshold: .35 });
    observer.observe(element);
  }

  function crystalControl() {
    const key = motion.matches ? (crystalLost === 0 ? 'showCrystals' : 'showBefore') :
      crystalPlaying ? 'pauseGrowth' : crystalPaused ? 'resumeGrowth' : 'replayGrowth';
    put('#crystal-play-label', L(messages[key]));
    put('#crystal-play-icon', crystalPlaying ? 'Ⅱ' : '▶');
  }

  function runCrystals(from = 0) {
    crystalProgress = from;
    crystalPlaying = true;
    crystalPaused = false;
    crystalControl();
    let started;
    function tick(now) {
      started ??= now;
      crystalProgress = clamp(from + (now - started) / 3050);
      const lost = CRYSTAL_PREVIEW_LOSS * ease(crystalProgress);
      const step = Math.round(lost * 2) / 2;
      if (step !== crystalLost) {
        crystalLost = step;
        showCrystal();
      }
      drawCrystals(crystalSample(lost));
      if (crystalProgress < 1) crystalFrame = requestAnimationFrame(tick);
      else stopCrystals();
    }
    crystalFrame = requestAnimationFrame(tick);
  }

  function stopCrystals(paused = false) {
    cancelAnimationFrame(crystalFrame);
    crystalFrame = 0;
    crystalPlaying = false;
    crystalPaused = paused;
    crystalControl();
  }

  function takeOverCrystals() {
    crystalExplored = true;
    stopCrystals();
  }

  const localeLinks = {
    en: 'https://phet.colorado.edu/sims/html/concentration/latest/concentration_en.html',
    zh: 'https://phet.colorado.edu/sims/html/concentration/latest/concentration_zh_CN.html'
  };
  const textbook = bilingual(
    'Textbook unit · PEP Grade 9 Chemistry, Volume 2, Unit 9: Solutions. Calculating the solute mass fraction.',
    '对应教材 · 人教版化学九年级下册第九单元《溶液》，溶质质量分数及其计算。'
  );
  const pageTitle = bilingual('Track the Solute Through Mixing and Dilution', '稀释与混合：跟踪溶质质量');
  const voiceLabel = bilingual('Read-aloud voice', '朗读声音');

  let benchExplored = false;
  function startInteraction() {
    benchExplored = true;
    stop();
  }

  function readParts(parts) {
    function next(index) {
      if (index < parts.length) Lab.speak(L(parts[index]), { onend: completed => { if (completed) next(index + 1); } });
    }
    next(0);
  }

  function init() {
    $$('[data-mode]').forEach(button => button.addEventListener('click', () => {
      if (mode === button.dataset.mode) return;
      startInteraction();
      mode = button.dataset.mode;
      data = experiment(mode, modes[mode].amounts);
      updateControls();
      updateLedger();
      run();
    }));
    inputs.forEach((input, index) => input.addEventListener('input', () => {
      startInteraction();
      modes[mode].amounts[index] = Number(input.value);
      data = experiment(mode, modes[mode].amounts);
      progress = 1;
      updateControls();
      updateLedger();
      drawBench();
      playControl();
    }));
    play.addEventListener('click', () => {
      benchExplored = true;
      if (motion.matches) {
        progress = progress >= 1 ? 0 : 1;
        drawBench();
        playControl();
      } else if (playing) stop();
      else run(progress >= 1 ? 0 : progress);
    });
    timeline.addEventListener('input', () => {
      const value = Number(timeline.value);
      startInteraction();
      progress = value / 100;
      drawBench();
      playControl();
    });
    crystalInput.addEventListener('pointerdown', takeOverCrystals);
    crystalInput.addEventListener('keydown', event => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'Home', 'End', 'PageUp', 'PageDown'].includes(event.key)) takeOverCrystals();
    });
    crystalInput.addEventListener('input', () => {
      takeOverCrystals();
      crystalLost = Number(crystalInput.value);
      drawCrystal();
    });
    $('#play-crystal').addEventListener('click', () => {
      crystalExplored = true;
      if (motion.matches) {
        crystalLost = crystalLost === 0 ? CRYSTAL_PREVIEW_LOSS : 0;
        drawCrystal();
        crystalControl();
      } else if (crystalPlaying) {
        stopCrystals(true);
        drawCrystal();
      } else {
        runCrystals(crystalPaused ? crystalProgress : 0);
      }
    });
    $('#bench-deeper').addEventListener('toggle', event => {
      if (event.currentTarget.open) targetActive = true;
      updateTarget();
    });
    $('#blend-target').addEventListener('click', () => {
      $('[data-mode=blend]').click();
      inputs[0].focus({ preventScroll: true });
      inputs[0].scrollIntoView({ block: 'center', behavior: motion.matches ? 'instant' : 'smooth' });
    });
    $('#read-ledger').addEventListener('click', () => {
      startInteraction();
      readParts([
        messages.current, ...scaleReadings().map(rowSentence), systemMassText(), messages.results,
        modes[mode].ledger, ...data.rows.map(rowSentence), ratioSentence(data.rows[2].liquid)
      ]);
    });
    $('#read-crystal').addEventListener('click', () => {
      if (crystalPlaying) {
        stopCrystals(true);
        drawCrystal();
      }
      Lab.speak(L(crystalSummary(crystalSample(crystalLost))));
    });
    motion.addEventListener('change', () => {
      if (motion.matches) {
        stop();
        if (crystalPlaying) {
          stopCrystals();
          crystalLost = CRYSTAL_PREVIEW_LOSS;
          drawCrystal();
        }
        progress = 1;
        drawBench();
      }
      playControl();
      crystalControl();
    });
    Lab.onLang(() => {
      $('#phet-launch').href = localeLinks[Lab.lang];
      document.title = `${L(pageTitle)} · ${L(Lab.UI.home)}`;
      const description = $('meta[name=description]');
      description.dataset.contentEn ??= description.content;
      description.content = Lab.lang === 'zh' ? description.dataset.contentZh : description.dataset.contentEn;
      const footerUnit = $('.lab-footer > p');
      if (footerUnit) footerUnit.textContent = L(textbook);
      const voice = $('.lab-voice');
      if (voice) {
        voice.title = L(voiceLabel);
        voice.setAttribute('aria-label', L(voiceLabel));
      }
      $('.lab-nav .home')?.setAttribute('aria-label', L(Lab.UI.home));
      $('.lab-nav .crumb a')?.setAttribute('aria-label', L(Lab.subject));
      $$('.lab-lang button').forEach(button => button.setAttribute('aria-pressed', button.dataset.lang === Lab.lang));
      const photo = $('.crystal-photo img');
      photo.alt = Lab.lang === 'zh' ? photo.dataset.altZh : 'Translucent brown sugar crystals clustered together';
      updateControls();
      updateLedger();
      drawBench();
      playControl();
      drawCrystal();
      crystalControl();
    });
    if (window.ResizeObserver) {
      const size = new ResizeObserver(entries => {
        if (entries.some(entry => entry.target === stage)) drawBench();
        if (entries.some(entry => entry.target === crystalScene)) drawCrystal();
      });
      size.observe(stage);
      size.observe(crystalScene);
    } else window.addEventListener('resize', () => { drawBench(); drawCrystal(); });
    bindWhenVisible(stage, () => { if (!benchExplored && !motion.matches) run(progress); });
    bindWhenVisible(crystalScene, () => {
      if (!motion.matches && !crystalExplored) runCrystals();
    });
    initQuiz();
  }

  function prepare(canvas, width, height) {
    const size = canvas.getBoundingClientRect();
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(size.width * ratio), h = Math.round(size.height * ratio);
    if (!w || !h) return null;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const g = canvas.getContext('2d');
    const scale = Math.min(w / width, h / height);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#10282d';
    g.fillRect(0, 0, w, h);
    g.setTransform(scale, 0, 0, scale, (w - width * scale) / 2, (h - height * scale) / 2);
    return g;
  }

  function fillRounded(g, x, y, w, h, radius, color) {
    g.beginPath();
    g.roundRect(x, y, w, h, radius);
    g.fillStyle = color;
    g.fill();
  }

  function gradient(g, x, y, x2, y2, stops) {
    const grad = g.createLinearGradient(x, y, x2, y2);
    stops.forEach(([offset, color]) => grad.addColorStop(offset, color));
    return grad;
  }

  function atmosphere(g, width, height, tabletop) {
    const halo = g.createRadialGradient(width * .5, height * .27, 12, width * .5, height * .37, width * .72);
    halo.addColorStop(0, '#2c5554');
    halo.addColorStop(.66, '#143437');
    halo.addColorStop(1, '#10282d');
    g.fillStyle = halo;
    g.fillRect(0, 0, width, height);
    g.fillStyle = gradient(g, 0, tabletop, 0, height, [[0, '#274448'], [1, '#10282d']]);
    g.fillRect(0, tabletop, width, height - tabletop);
    g.strokeStyle = '#abc7be20';
    g.beginPath();
    g.moveTo(0, tabletop + .5);
    g.lineTo(width, tabletop + .5);
    g.stroke();
    g.fillStyle = '#b7d9ce20';
    for (let x = 20; x < width; x += 28) {
      for (let y = 18; y < tabletop - 9; y += 28) g.fillRect(x, y, 1.3, 1.3);
    }
  }

  function glassOutline(g) {
    g.beginPath();
    g.moveTo(-72, 6);
    g.lineTo(-58, 139);
    g.quadraticCurveTo(-57, 151, -43, 153);
    g.quadraticCurveTo(0, 159, 43, 153);
    g.quadraticCurveTo(56, 151, 59, 139);
    g.lineTo(70, 10);
    g.quadraticCurveTo(73, 5, 81, 3);
    g.quadraticCurveTo(52, -8, 0, -8);
    g.quadraticCurveTo(-60, -8, -72, 6);
    g.closePath();
  }

  function liquidHeight(mass) {
    return mass ? 116 * Math.pow(clamp(mass / 400), .59) + 7 : 0;
  }

  function tint(liquid) {
    return total(liquid) > 0 ? clamp(liquid.sugar / total(liquid) / .6) : 0;
  }

  function glass(g, x, y, liquid, angle = 0, solid = 0) {
    const strength = tint(liquid);
    const height = solid ? liquidHeight(total(liquid)) + solid * .22 : liquidHeight(total(liquid));
    g.save();
    g.translate(x, y + 76);
    g.rotate(angle);
    g.translate(0, -76);
    glassOutline(g);
    g.fillStyle = gradient(g, -72, 0, 75, 0, [[0, '#abf2e54d'], [.14, '#a1d4c820'], [.45, '#acd3c615'], [.79, '#c8f9ec37'], [1, '#a1decc41']]);
    g.fill();
    g.save();
    g.clip();
    if (height) {
      g.translate(0, 76);
      g.rotate(-angle);
      g.translate(0, -76);
      const top = 151 - height;
      const hue = strength ? 48 - 14 * strength : 179;
      const saturation = strength ? 88 : 67;
      g.fillStyle = gradient(g, -74, top, 71, 152, [
        [0, `hsla(${hue}, ${saturation}%, ${78 - 12 * strength}%, .75)`],
        [.52, `hsla(${hue}, ${saturation}%, ${62 - 20 * strength}%, .73)`],
        [1, `hsla(${hue - 6}, ${saturation}%, ${52 - 22 * strength}%, .91)`]
      ]);
      g.fillRect(-150, top, 300, 220);
      g.beginPath();
      g.ellipse(0, top, 71, 7, 0, 0, Math.PI * 2);
      g.fillStyle = `hsla(${hue}, 78%, 75%, .56)`;
      g.fill();
      g.lineWidth = 1.25;
      g.strokeStyle = `hsla(${hue}, 91%, 89%, .8)`;
      g.stroke();
      g.fillStyle = '#ffefad';
      for (let i = 0; i < Math.min(38, Math.round(liquid.sugar * .7)); i++) {
        const px = (i * 47 % 109) - 54;
        const py = top + 5 + ((i * 71 % 97) / 100) * Math.max(0, height - 8);
        g.globalAlpha = .30 + i % 5 * .13;
        g.beginPath();
        g.arc(px, py, i % 3 === 0 ? 2 : 1.1, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;
      if (solid > 0) {
        for (let i = 0; i < 15; i++) {
          const size = Math.min(15, solid * (.35 + (i % 5) * .09));
          crystal(g, ((i * 38) % 103) - 51, 151 - (i % 3) * size * .49, size, i * .6);
        }
      }
    }
    g.restore();
    glassOutline(g);
    g.strokeStyle = '#bceee1af';
    g.lineWidth = 1.8;
    g.stroke();
    g.beginPath();
    g.ellipse(0, 3, 71, 9, 0, 0, Math.PI * 2);
    g.strokeStyle = '#c8f1e67d';
    g.stroke();
    g.lineWidth = 2.7;
    g.beginPath();
    g.moveTo(-62, 16);
    g.lineTo(-52, 132);
    g.moveTo(59, 20);
    g.lineTo(52, 96);
    g.strokeStyle = '#edfff9bb';
    g.stroke();
    for (let i = 0; i < 7; i++) {
      const top = 32 + i * 15;
      g.beginPath();
      g.moveTo(43, top);
      g.lineTo(i % 2 ? 53 : 55, top);
      g.lineWidth = 1.45;
      g.strokeStyle = '#e3f8f2b3';
      g.stroke();
    }
    g.restore();
  }

  function crystal(g, x, y, size, turn) {
    g.save();
    g.translate(x, y);
    g.rotate(turn);
    g.beginPath();
    g.moveTo(-.95 * size, -.24 * size);
    g.lineTo(-.47 * size, -.88 * size);
    g.lineTo(.36 * size, -size);
    g.lineTo(size, -.2 * size);
    g.lineTo(.74 * size, .58 * size);
    g.lineTo(-.12 * size, .81 * size);
    g.closePath();
    g.fillStyle = gradient(g, 0, -size, 0, size, [[0, '#fff3bb'], [.48, '#e9a447'], [1, '#994917']]);
    g.fill();
    g.strokeStyle = '#ffe7a4';
    g.lineWidth = .7;
    g.stroke();
    g.beginPath();
    g.moveTo(-.47 * size, -.88 * size);
    g.lineTo(.26 * size, -.22 * size);
    g.lineTo(.36 * size, -size);
    g.moveTo(.26 * size, -.22 * size);
    g.lineTo(.74 * size, .58 * size);
    g.moveTo(.26 * size, -.22 * size);
    g.lineTo(-.95 * size, -.24 * size);
    g.strokeStyle = '#ffefb8ba';
    g.stroke();
    g.restore();
  }

  function balance(g, x, y, mass, settled) {
    const suspension = clamp(mass / 400) * 11;
    g.beginPath();
    g.ellipse(x, y + 49, 105, 13, 0, 0, Math.PI * 2);
    g.fillStyle = '#08191c9c';
    g.fill();
    fillRounded(g, x - 77, y + 17, 154, 29, 7, '#172d30');
    fillRounded(g, x - 77, y + 17, 154, 14, 7, '#6b8581');
    fillRounded(g, x - 37, y + 24, 74, 15, 4, '#122b2c');
    fillRounded(g, x - 25, y + 29, 50, 4, 2, settled ? '#9cf4d4' : '#efca82');
    fillRounded(g, x - 19, y + suspension - 2, 38, 20 - suspension, 3, '#4b6664');
    fillRounded(g, x - 90, y - 2 + suspension, 180, 10, 5, '#769b94');
    fillRounded(g, x - 90, y - 4 + suspension, 180, 5, 3, '#c0ded3');
    return y - 157 + suspension;
  }

  function ribbon(g, start, finish, amount, strength, time) {
    const x = start.x, y = start.y;
    const dx = finish.x - x, dy = finish.y - y;
    const a = { x: x + dx * .35, y: y - 31 };
    const b = { x: finish.x - 6, y: finish.y - 83 };
    const path = () => {
      g.beginPath();
      g.moveTo(x, y);
      g.bezierCurveTo(a.x, a.y, b.x, b.y, finish.x, finish.y);
    };
    const hue = strength ? 49 - 10 * strength : 181;
    const weight = 4 + amount * 9;
    g.lineCap = 'round';
    path();
    g.strokeStyle = `hsla(${hue}, 90%, 70%, ${amount * .19})`;
    g.lineWidth = weight + 11;
    g.stroke();
    path();
    g.strokeStyle = gradient(g, x, y, finish.x, finish.y, [[0, `hsla(${hue}, 90%, 86%, ${amount * .88})`], [.65, `hsla(${hue}, 85%, 65%, ${amount * .8})`], [1, `hsla(${hue}, 95%, 80%, ${amount})`]]);
    g.lineWidth = weight;
    g.stroke();
    path();
    g.lineWidth = 1.5;
    g.strokeStyle = `rgba(255, 252, 209, ${amount * .8})`;
    g.stroke();
    for (let i = 0; i < 12; i++) {
      const t = (time * 4.6 + i / 12) % 1, u = 1 - t;
      const px = u ** 3 * x + 3 * u * u * t * a.x + 3 * u * t * t * b.x + t ** 3 * finish.x;
      const py = u ** 3 * y + 3 * u * u * t * a.y + 3 * u * t * t * b.y + t ** 3 * finish.y;
      g.beginPath();
      g.arc(px + Math.sin(i * 3 + time * 50) * 3, py, i % 3 === 0 ? 2.25 : 1.2, 0, Math.PI * 2);
      g.fillStyle = strength > 0 ? '#fff1a8' : '#dbfff8';
      g.globalAlpha = amount * .88;
      g.fill();
    }
    g.globalAlpha = amount * .62;
    g.beginPath();
    g.ellipse(finish.x, finish.y, 12 + Math.sin(time * 45) * 4, 3, 0, 0, Math.PI * 2);
    g.strokeStyle = '#faffd3';
    g.lineWidth = 1.6;
    g.stroke();
    g.globalAlpha = 1;
  }

  function vaporTrail(g, leftY, rightY, opacity) {
    g.fillStyle = '#d9fffc';
    for (let i = 0; i < 27; i++) {
      const t = (progress * 3.5 + i / 27) % 1;
      const x = 175 + 332 * t + Math.sin(i * 4 + progress * 37) * 15 * Math.sin(Math.PI * t);
      const y = leftY + (rightY - leftY) * t - 133 * Math.sin(Math.PI * t);
      g.globalAlpha = opacity * (.17 + .67 * Math.sin(Math.PI * t));
      g.beginPath();
      g.arc(x, y, 1.4 + i % 4 * .56, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
  }

  function drawPour(left, right) {
    const g = prepare(stage, 680, 362);
    if (!g) return;
    atmosphere(g, 680, 362, 296);
    const active = total(data.moved) > 0;
    const flow = active ? ease(clamp((progress - .12) / .18)) * ease(clamp((.91 - progress) / .18)) : 0;
    const tilt = active ? ease(clamp(progress / .26)) * ease(clamp((1 - progress) / .22)) : 0;
    const x1 = 172, x2 = 508, scaleY = 274;
    const settled = progress === 0 || progress === 1;
    const y1 = balance(g, x1, scaleY, mode === 'evaporate' ? total(left) : total(left) * (1 - tilt), settled);
    const y2 = balance(g, x2, scaleY, total(right), settled);
    const rightSurface = y2 + 151 - liquidHeight(total(right));
    if (mode === 'evaporate') {
      glass(g, x1, y1, left);
      glass(g, x2, y2, right);
      if (flow) vaporTrail(g, y1 + 151 - liquidHeight(total(left)), rightSurface, flow);
    } else {
      const lift = y1 - tilt * 66;
      const slide = x1 + tilt * 31;
      const angle = tilt * 1.43;
      glass(g, x2, y2, right);
      glass(g, slide, lift, left, angle);
      if (flow) {
        const start = {
          x: slide + 78 * Math.cos(angle) + 73 * Math.sin(angle),
          y: lift + 76 + 78 * Math.sin(angle) - 73 * Math.cos(angle)
        };
        ribbon(g, start, { x: x2 - 28, y: rightSurface }, flow, tint(data.moved), progress);
      }
    }
  }

  function drawCrystals(liquid) {
    const g = prepare(crystalScene, 444, 191);
    if (!g) return;
    atmosphere(g, 444, 191, 151);
    g.save();
    g.translate(143, 13);
    g.scale(.91, .91);
    glass(g, 0, 0, liquid, 0, liquid.solid);
    g.restore();
    const scale = clamp(liquid.solid / 39.61);
    g.strokeStyle = '#ffdb977e';
    g.setLineDash([3, 5]);
    g.beginPath();
    g.moveTo(178, 139);
    g.lineTo(252, 114);
    g.stroke();
    g.setLineDash([]);
    g.beginPath();
    g.arc(312, 99, 63, 0, Math.PI * 2);
    g.fillStyle = '#10282d';
    g.fill();
    g.strokeStyle = '#ffdb9780';
    g.stroke();
    g.save();
    g.clip();
    for (let i = 0; i < 6; i++) {
      const size = (15 + i % 3 * 15) * scale;
      if (size > .5) crystal(g, 270 + (i * 29) % 72, 126 - (i % 3) * size * .85, size, i * 1.2);
    }
    g.restore();
  }

  const question = (en, zh, options, answer, enExplain, zhExplain) => ({
    q: bilingual(en, zh), options: options.map(([a, b = a]) => bilingual(a, b)), answer, explain: bilingual(enExplain, zhExplain)
  });
  const questions = [
    question('A solution is 20% sugar by mass. What does 20% describe?', '某糖水的溶质质量分数为 20%。这里的 20% 表示什么？',
      [['20 g sugar per 100 g of water', '每 100 克水中有 20 克糖'], ['20 g sugar per 100 g of solution', '每 100 克溶液中有 20 克糖'], ['20 g water per 100 g of solution', '每 100 克溶液中有 20 克水']], 1,
      'The denominator is the entire solution. Each 100 g contains 20 g of dissolved sugar and 80 g of water.',
      '分母是溶液的总质量。每 100 克溶液中有 20 克溶解的糖和 80 克水。'),
    question('How much sugar is dissolved in 150 g of 20% stock?', '150 克 20% 的原液中溶解了多少克糖？',
      [['20 g', '20 克'], ['120 g', '120 克'], ['30 g', '30 克']], 2,
      'Multiply 150 g by 0.20. The result is 30 g of sugar.',
      '150 克乘以 0.20，得到 30 克糖。'),
    question('Add 100 g of water to 100 g of 20% stock. What is the final mass percent?', '向 100 克 20% 的原液中加入 100 克水，稀释后的溶质质量分数是多少？',
      [['10%'], ['20%'], ['40%']], 0,
      'The sugar mass is still 20 g. It now makes up 20 g out of 200 g, or 10%.',
      '糖的质量仍是 20 克。溶液总质量变成 200 克，因此质量分数是 10%。'),
    question('Pour 20 g from a well-mixed 20% solution. How much sugar leaves?', '从混合均匀的 20% 糖水中倒出 20 克溶液，会带走多少克糖？',
      [['0 g', '0 克'], ['4 g', '4 克'], ['20 g', '20 克']], 1,
      'The sample has the same mass percent as the stock. Twenty percent of 20 g is 4 g.',
      '样品与原液的溶质质量分数相同。20 克的 20% 是 4 克。'),
    question('Blend 150 g of 20% stock and 50 g of 60% stock. What is the final mass percent?', '把 150 克 20% 的原液与 50 克 60% 的原液混合，溶质质量分数是多少？',
      [['40%'], ['30%'], ['60%']], 1,
      'Each stock contributes 30 g of sugar. Divide 60 g of sugar by 200 g of solution. That gives 30%.',
      '两种原液各带来 30 克糖。糖共 60 克，除以溶液总质量 200 克，得到 30%。'),
    question('Start with 100 g of 20% stock. Which leaves a higher percent of sugar in the cup?', '从 100 克 20% 的原液开始，哪种操作会使杯中糖的质量分数升高？',
      [['Evaporating 20 g of water', '蒸发 20 克水'], ['Pouring off 20 g of solution', '倒出 20 克溶液'], ['Adding 20 g of water', '加入 20 克水']], 0,
      'Evaporation leaves 20 g of sugar in 80 g of solution, or 25%. Pouring leaves 20%. Adding water lowers it.',
      '蒸发后，80 克溶液中仍有 20 克糖，质量分数升至 25%。倒出一部分，质量分数仍是 20%。加水则会使质量分数降低。'),
    question('At 20 °C, about 40.8 g of sugar can dissolve in 20 g of water. If there are 60 g of sugar in all, about how many grams form crystals?', '20 °C 时，20 克水最多能溶解约 40.8 克糖。若共有 60 克糖，约有多少克会析出？',
      [['0 g', '0 克'], ['40.8 g', '40.8 克'], ['19.2 g', '19.2 克']], 2,
      'About 40.8 g stays dissolved. The difference, about 19.2 g, is solid sugar and stays out of the solution mass.',
      '约 40.8 克糖能保持溶解。多出的约 19.2 克糖成为固体，不能计入溶液质量。'),
    question('A 20 °C blend contains 60 g of sugar and 140 g of water. That water can hold about 285 g of dissolved sugar. What happens to the sugar?', '20 °C 时，混合液有 60 克糖、140 克水。这些水最多能溶解约 285 克糖。混合液里的糖会怎样？',
      [['Some sugar forms crystals.', '一部分糖会结晶。'], ['All 60 g can stay dissolved.', '60 克糖都能保持溶解。'], ['Only 20 g can stay dissolved.', '只有 20 克糖能保持溶解。']], 1,
      'Compare the 60 g of sugar with the 285 g limit for that amount of water. The solution is below the limit, so all the sugar can stay dissolved.',
      '把 60 克糖与 285 克的溶解上限比较。糖的质量低于上限，因此可以全部溶解。')
  ];

  function initQuiz() {
    const quiz = $('#mix-quiz');
    Lab.quiz(quiz, questions, { count: questions.length });
    const prompt = $('.qtext', quiz);
    prompt.tabIndex = -1;
    const feedback = $('.feedback', quiz);
    feedback.tabIndex = -1;
    const explanation = $('.explain', quiz);
    explanation.id = 'mix-quiz-explanation';
    feedback.setAttribute('aria-describedby', explanation.id);
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt')) feedback.focus();
      if (event.target.closest('.qnext')) prompt.focus();
    });
  }

  const rowsFor = pairs => pairs.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  const plain = html => {
    const template = document.createElement('template');
    template.innerHTML = html;
    return template.content.textContent.trim();
  };
  const staticText = $$('.dilution-hero [data-zh], .dilution-hero [data-zh-html], main [data-zh], main [data-zh-html]')
    .map(el => bilingual((el.dataset.en ?? (el.dataset.enHtml ? plain(el.dataset.enHtml) : el.textContent)).trim(),
      el.dataset.zh ?? plain(el.dataset.zhHtml)));
  const exampleAmounts = { blend: [150, 50], dilute: [100], sample: [20], evaporate: [20] };
  const ledgerText = entries => entries.flatMap(entry => [rowSentence(entry), ...Object.values(rowDisplay(entry))]);
  const examples = Object.entries(modes).flatMap(([kind, { labels, hint, ledger }]) => {
    const ex = experiment(kind, exampleAmounts[kind]);
    return [
      ...labels, hint, ledger, ex.left.label, ex.right.label, ex.leftEnd, ex.rightEnd,
      ...ledgerText(ex.rows), ratioSentence(ex.rows[2].liquid)
    ];
  });
  function systemMassText() {
    const mass = massText(total(data.left.liquid) + total(data.right.liquid));
    return bilingual(`Liquid in both beakers ${mass.en}`, `两杯的液体总质量 ${mass.zh}`);
  }
  const scaleText = () => [
    ...scaleReadings().flatMap(entry => [entry.label, massText(total(entry.liquid)), rowSentence(entry)]),
    systemMassText()
  ];
  const crystalText = lost => {
    const liquid = crystalSample(lost);
    return [massText(lost), massText(liquid.water), massText(liquid.sugar), massText(liquid.solid),
      crystalStatus(liquid), crystalSummary(liquid)];
  };
  const quizFeedback = q => bilingual(
    Lab.UI.wrong.en + q.options[q.answer].en,
    Lab.UI.wrong.zh + q.options[q.answer].zh
  );
  const quizSize = questions.length;
  const quizStatus = Array.from({ length: quizSize + 1 }, (_, score) => {
    const substitute = (text, key, value) => text.replace(key, value).replace('{t}', quizSize);
    return [
      bilingual(substitute(Lab.UI.done.en, '{s}', score), substitute(Lab.UI.done.zh, '{s}', score)),
      ...(score === quizSize ? [] : [bilingual(substitute(Lab.UI.q.en, '{n}', score + 1),
        substitute(Lab.UI.q.zh, '{n}', score + 1))])
    ];
  }).flat();

  Lab.readAll(() => rowsFor([
    ...staticText, ...examples, ...Object.values(messages), empty, sugarWord, waterWord, textbook, voiceLabel,
    ...ledgerText(data.rows), ratioSentence(data.rows[2].liquid), ratioSentence(portion(0, 0)),
    ...scaleText(), ...modes[mode].amounts.map(massText),
    bilingual(timeline.value + '%', timeline.value + '%'),
    ...[0, CRYSTAL_PREVIEW_LOSS, crystalLost].flatMap(crystalText),
    bilingual('Full screen', '全屏'), bilingual('Exit full screen', '退出全屏'),
    Lab.UI.right, Lab.UI.nextQ, Lab.UI.again, ...quizStatus, ...questions.map(quizFeedback)
  ]));
  if (Lab.collectAll) {
    Lab.registerPool(rowsFor(questions.flatMap(q => [q.q, ...q.options, q.explain])));
  }
  Lab.ready(init);
})();
