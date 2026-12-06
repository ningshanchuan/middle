(() => {
  'use strict';

  const $ = Lab.$;
  const all = selector => Array.from(document.querySelectorAll(selector));
  const pair = (en, zh) => ({ en, zh });
  const say = (selector, words) => {
    const node = $(selector);
    const value = Lab.L(words);
    if (node.textContent !== value) node.textContent = value;
  };
  const show = (selector, visible) => { $(selector).hidden = !visible; };
  const pressed = (selector, value, key) => all(selector).forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset[key] === String(value)));
  });
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const phoneLayout = matchMedia('(max-width: 740px)');
  function bringStageIntoView(selector) {
    const stage = $(selector).closest('.q-instrument');
    if (phoneLayout.matches && stage.getBoundingClientRect().bottom < 160) {
      stage.scrollIntoView({ block: 'center', behavior: motion.matches ? 'instant' : 'smooth' });
    }
  }
  const pool = [];
  const remember = (...items) => {
    items.flat(Infinity).filter(item => item?.en && item?.zh).forEach(item => pool.push(item));
  };
  const sequence = (...parts) => pair(parts.map(p => p.en).join(' '), parts.map(p => p.zh).join(' '));
  const fill = (words, n) => pair(words.en.replace('{n}', n), words.zh.replace('{n}', n));
  const format = (words, n) => Lab.L(fill(words, n));
  function renderBreadcrumb() {
    // The hub filters soon entries until publication. Direct previews still get a topic crumb.
    const topic = Lab.topic || Lab.subject?.all?.find(item => item.id === document.body.dataset.topic);
    const breadcrumb = $('.lab-nav .crumb');
    if (!topic || !breadcrumb) return;
    let current = $('.lab-nav .crumb .t');
    if (!current) {
      current = document.createElement('span');
      current.className = 't';
      current.setAttribute('aria-current', 'page');
      breadcrumb.append(current);
    }
    current.textContent = '/ ' + Lab.L(pair('Quantum', '量子世界'));
    current.title = Lab.L(topic);
    document.title = Lab.L(topic) + ' · ' + Lab.L(pair('Genius Classroom', '天才课堂'));
  }
  function setGroupLabels() {
    all('[data-label]').forEach(node => {
      node.dataset.englishLabel ??= node.getAttribute('aria-label');
      node.setAttribute('aria-label', Lab.lang === 'zh' ? node.dataset.label : node.dataset.englishLabel);
    });
    const navLabels = [
      ['.lab-nav .home', pair('Genius Classroom', '天才课堂')],
      ['.lab-nav .crumb a', pair('Physics', '物理')],
      ['.lab-nav .lab-voice', pair('Read-aloud voice', '朗读声音')],
      ['.lab-nav .lab-theme', pair('Toggle dark mode', '切换深色模式')]
    ];
    navLabels.forEach(([selector, name]) => {
      const button = $(selector);
      if (!button) return;
      button.setAttribute('aria-label', Lab.L(name));
      button.title = Lab.L(name);
    });
  }

  function canvasSurface(selector, draw) {
    const canvas = $(selector);
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    function paint() {
      if (!ctx) return;
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (!width || !height) return;
      const pixelsWide = Math.round(width * ratio);
      const pixelsHigh = Math.round(height * ratio);
      if (canvas.width !== pixelsWide || canvas.height !== pixelsHigh) {
        canvas.width = pixelsWide;
        canvas.height = pixelsHigh;
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);
      draw(ctx, width, height);
    }
    new ResizeObserver(paint).observe(canvas);
    return paint;
  }
  function circle(ctx, x, y, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  function runAnimation(milliseconds, paint, drawFrame, done) {
    if (motion.matches) {
      drawFrame(1);
      paint();
      done?.();
      return null;
    }
    let frame;
    let start;
    function tick(now) {
      start ??= now;
      const progress = motion.matches ? 1 : Math.min(1, (now - start) / milliseconds);
      drawFrame(progress);
      paint();
      if (progress < 1) frame = requestAnimationFrame(tick);
      else done?.();
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }

  const steps = [
    {
      mode: pair('Ripple tank', '水波槽'),
      title: pair('When two ripples meet', '两道涟漪相遇时'),
      prompt: pair('Picture pond ripples going through two gaps. Tap a guess to send the waves.', '想象池塘里的涟漪穿过两道窄缝。选一个猜想，让水波出发。'),
      choices: [pair('Some paths stay calm', '有些地方很平静'), pair('Ripples everywhere', '到处都有波纹')],
      again: pair('Replay ripples', '重放水波'),
      next: pair('Next: try light', '下一步：换成光'),
      caption: pair('Follow the ripples from two narrow openings. Look for quiet paths between moving water.', '顺着两条窄缝出来的水波看。找一找水面上几乎不动的地带。'),
      result: pair('Look for quiet lanes between the ripples.', '留意波纹之间几乎不动的地带。'),
      why: pair('A wave peak can cancel an equally deep dip. This overlap is called interference.', '同样高的波峰和同样深的波谷会抵消。波相遇时相互加强或减弱，叫作干涉。')
    },
    {
      mode: pair('Light beam', '光束'),
      title: pair('Swap ripples for light', '把水波换成光'),
      prompt: pair('Tap a guess to shine one color through the slits. What will the screen show?', '选一个猜想，让单色光穿过双缝。屏幕上会出现什么？'),
      choices: [pair('An even glow', '均匀发亮'), pair('Bright and dark stripes', '明暗相间的条纹')],
      again: pair('Replay light waves', '重放光波'),
      next: pair('Next: send electrons', '下一步：发射电子'),
      caption: pair('Compare the overlapping waves with the screen on the right.', '对照彼此交叠的波和右侧屏幕上的图案。'),
      result: pair('The screen shows bright and dark stripes.', '屏幕上出现了明暗相间的条纹。'),
      why: pair('Light waves add at bright stripes and cancel at dark ones. These stripes are fringes.', '光波在亮处加强，在暗处抵消。这样的条纹叫作干涉条纹。')
    },
    {
      mode: pair('Electron source', '电子源'),
      title: pair('Build stripes from single dots', '一个个小点，拼出条纹'),
      prompt: pair('What can thousands of hits draw? Tap a guess to send the first electron.', '几千个落点能画出什么？选一个猜想，发射第一个电子。'),
      choices: [pair('A smooth cloud', '一片模糊的点云'), pair('A striped pattern', '一条条条纹')],
      again: pair('Build to 3,200 hits', '累积到 3,200 个落点'),
      repeat: pair('Run again', '再试一次'),
      next: pair('Next: measure the paths', '下一步：测量路径'),
      caption: pair('Each dot marks one arrival. The screen records where it lands.', '一个点代表一次探测。屏幕记录电子落在哪里。'),
      result: pair('Thousands of single hits form fringes.', '数千个单独的落点形成了干涉条纹。'),
      why: pair('The electron’s wave combines both possible paths. That combination is called superposition.', '电子的量子波包含两条可能的路径。这种组合叫作量子叠加。')
    },
    {
      mode: pair('Which-slit detector', '路径探测器'),
      title: pair('Find out which slit', '查一查电子走哪条缝'),
      prompt: pair('Turn on a path detector. What happens when it records the slit each electron uses?', '打开路径探测器后，它会记录电子经过哪条缝。条纹会怎样？'),
      choices: [pair('The stripes disappear', '干涉条纹消失'), pair('The stripes stay', '干涉条纹保留')],
      again: pair('Run again', '再做一次'),
      caption: pair('Compare the same number of hits with the path detector off and on.', '比较路径探测器关闭和开启时的图案。两组落点总数相同。'),
      result: pair('The fringes disappear. Two broad, overlapping bands remain.', '干涉条纹消失了。剩下的是两条有重叠的宽带。'),
      why: pair('The detector interacts with each electron. A clear path record removes interference.', '探测器与电子相互作用。能分清电子走哪条缝时，干涉条纹就会消失。')
    }
  ];
  const slitWords = {
    model: pair('Model · top view', '模型 · 俯视'),
    gauge: pair('Wave gauge', '波动强度'),
    screen: pair('Screen', '屏幕'),
    hits: pair('Detected electrons', '记录到的电子数'),
    hitsPerScreen: pair('Hits per screen', '每屏落点数'),
    building: pair('Collecting hits…', '正在记录落点……'),
    one: pair('One electron, one dot.', '一个电子，一个落点。'),
    oneWhy: pair('Add thousands more, with only one electron in the model at a time.', '继续累积数千次。模型每次只发射一个电子。'),
    correct: pair('You called it.', '你猜对了。'),
    revisit: pair('Surprised?', '有点意外吗？'),
    complete: pair('Double-slit investigation complete.', '双缝实验完成。'),
    observe: pair('Watch the pattern grow.', '看图案渐渐成形。'),
    fringes: pair('Yes. A wave model explains how adding or canceling makes stripes.', '对。波动模型能解释波怎样加强或抵消，形成条纹。'),
    hitsModel: pair('Each hit fits a particle model. Wave interference explains how the stripes form.', '一次落点适合用粒子模型解释。条纹的形成则适合用波的干涉来解释。'),
    comparison: pair('The left screen has no path record. The right screen records each path. Compare the stripes.', '左屏没有路径记录，右屏记录了每个电子的路径。比较两边的条纹。')
  };
  steps.forEach(step => remember(Object.values(step)));
  remember(Object.values(slitWords));
  steps.forEach(step => {
    remember(sequence(slitWords.correct, step.result), sequence(slitWords.revisit, step.result));
  });

  const totalHits = 3200;
  const guesses = [null, null, null, null];
  const answers = [0, 1, 1, 0];
  let stepIndex = 0;
  let unlocked = 0;
  let phase = 0;
  let activity = 'ready';
  let cancelSlit;
  let slitShots = [];
  let referenceShots = [];
  let count = 0;
  let evidence;

  // Geometry uses fixed model coordinates so resizing leaves the same pattern in place.
  const waveNumber = wavelength => Math.PI * 2 / wavelength;
  const phaseFromSlit = (x, y, slitY, k) => Math.hypot(x - .40, (y - slitY) * .75) * k;
  const intensity = (y, wavelength) => {
    const k = waveNumber(wavelength);
    const phaseGap = phaseFromSlit(.75, y, .38, k) - phaseFromSlit(.75, y, .62, k);
    return (1 + Math.cos(phaseGap)) / 2;
  };

  const raster = document.createElement('canvas');
  raster.width = 160;
  raster.height = 104;
  const rasterContext = raster.getContext('2d');
  const waveImage = rasterContext?.createImageData(raster.width, raster.height);
  const fieldCache = new Map();
  function getField(wavelength) {
    if (fieldCache.has(wavelength)) return fieldCache.get(wavelength);
    const size = raster.width * raster.height;
    const sine = new Float32Array(size);
    const cosine = new Float32Array(size);
    const k = waveNumber(wavelength);
    for (let i = 0; i < size; i++) {
      const x = (i % raster.width) / (raster.width - 1) * .75;
      const y = Math.floor(i / raster.width) / (raster.height - 1);
      const a = x < .40 ? (x - .40) * k : phaseFromSlit(x, y, .38, k);
      const b = x < .40 ? a : phaseFromSlit(x, y, .62, k);
      const scale = x < .40
        ? .34 * Math.exp(-Math.pow((y - .5) / .37, 4))
        : .47 * Math.exp(-(x - .40) * 1.45);
      sine[i] = (Math.sin(a) + Math.sin(b)) * scale;
      cosine[i] = (Math.cos(a) + Math.cos(b)) * scale;
    }
    const result = { sine, cosine };
    fieldCache.set(wavelength, result);
    return result;
  }
  function drawWaveField(ctx, w, h) {
    if (!waveImage) return;
    const water = stepIndex === 0;
    const wavelength = water ? .052 : .034;
    const field = getField(wavelength);
    const t = Math.sin(phase);
    const v = Math.cos(phase);
    const data = waveImage.data;
    const crest = water ? [115, 249, 199] : [233, 236, 255];
    const dip = water ? [77, 145, 168] : [155, 127, 244];
    for (let i = 0; i < field.sine.length; i++) {
      const a = field.sine[i] * v - field.cosine[i] * t;
      const strength = Math.abs(a);
      const color = a >= 0 ? crest : dip;
      data[i * 4] = color[0];
      data[i * 4 + 1] = color[1];
      data[i * 4 + 2] = color[2];
      data[i * 4 + 3] = Math.pow(strength, 1.48) * 211;
    }
    rasterContext.putImageData(waveImage, 0, 0);
    ctx.drawImage(raster, 0, h * .06, w * .75, h * .88);
    for (let y = 0; y < h * .88; y += 1) {
      const brightness = intensity(y / (h * .88), wavelength);
      const fade = 1 - .46 * Math.pow(Math.abs(y / (h * .88) * 2 - 1), 2);
      const grad = ctx.createLinearGradient(w * .755, 0, w * .98, 0);
      const alpha = brightness * fade;
      grad.addColorStop(0, water ? 'rgba(134,255,213,' + alpha * .82 + ')' : 'rgba(206,192,255,' + alpha + ')');
      grad.addColorStop(1, water ? 'rgba(134,255,213,0)' : 'rgba(206,192,255,.04)');
      ctx.fillStyle = grad;
      ctx.fillRect(w * .755, y + h * .06, w * .225, 1.2);
    }
  }

  // A and B are two broad slit profiles. A path record removes only the cross term.
  function distribution(measured) {
    const cdf = [];
    let total = 0;
    const k = waveNumber(.031);
    for (let i = 0; i < 500; i++) {
      const y = (i + .5) / 500;
      const a = Math.exp(-.25 * Math.pow((y - .37) / .098, 2));
      const b = Math.exp(-.25 * Math.pow((y - .63) / .098, 2));
      const phaseGap = phaseFromSlit(.75, y, .38, k) - phaseFromSlit(.75, y, .62, k);
      total += a * a + b * b + (measured ? 0 : 2 * a * b * Math.cos(phaseGap));
      cdf.push(total);
    }
    return cdf.map(value => value / total);
  }
  const distributions = [distribution(false), distribution(true)];
  function sampleShots(measured, size) {
    const cdf = distributions[Number(measured)];
    return Array.from({ length: size }, () => {
      const p = Math.random();
      let low = 0;
      let high = cdf.length - 1;
      while (low < high) {
        const mid = (low + high) >> 1;
        if (cdf[mid] < p) low = mid + 1;
        else high = mid;
      }
      return [Math.random(), (low + Math.random()) / cdf.length];
    });
  }
  function drawDots(ctx, shots, n, x, width, h, color) {
    ctx.fillStyle = color;
    for (let i = 0; i < n; i++) {
      const [u, v] = shots[i];
      const size = n === 1 ? 3.4 : 1.05;
      ctx.fillRect(x + 4 + u * (width - 8), h * (.06 + v * .88), size, size);
    }
  }

  const paintSlit = canvasSurface('#slit-canvas', (ctx, w, h) => {
    const detector = stepIndex === 3 && activity !== 'ready';
    const left = w * (detector ? .345 : .40);
    const screen = w * (detector ? .54 : .75);
    const screenWidth = w * .983 - screen;
    const upper = h * (.06 + .38 * .88);
    const lower = h * (.06 + .62 * .88);
    const source = w * .115;
    const comparing = detector && count > 0;
    const lit = stepIndex < 2 && activity !== 'ready';

    ctx.fillStyle = '#081a18';
    ctx.fillRect(0, 0, w, h);
    for (let x = 12; x < w; x += 17) {
      for (let y = 9; y < h; y += 17) circle(ctx, x, y, .72, '#24433d');
    }
    ctx.fillStyle = '#0e2826';
    ctx.fillRect(screen, h * .05, screenWidth, h * .90);
    if (lit) drawWaveField(ctx, w, h);
    else {
      // A guide beam stops at the slits. No electron trajectory is drawn through the apparatus.
      ctx.strokeStyle = '#406d61';
      ctx.setLineDash([3, 6]);
      ctx.beginPath();
      ctx.moveTo(source + 10, h / 2);
      ctx.lineTo(left - 10, h / 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.lineWidth = 1;
    ctx.strokeStyle = '#48736a';
    ctx.strokeRect(screen, h * .05, screenWidth, h * .90);
    if (comparing) {
      const half = screenWidth / 2;
      ctx.strokeRect(screen + half, h * .05, half, h * .90);
      drawDots(ctx, referenceShots, count, screen, half, h, '#c2bbff83');
      drawDots(ctx, slitShots, count, screen + half, half, h, '#a3f8d470');
    } else if (stepIndex >= 2 && count) {
      drawDots(ctx, slitShots, count, screen, screenWidth, h, count === 1 ? '#f4f2ff' : '#b7aaff95');
    }
    ctx.lineCap = 'round';
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#90b8ad';
    ctx.beginPath();
    ctx.moveTo(left, h * .09); ctx.lineTo(left, upper - 7);
    ctx.moveTo(left, upper + 7); ctx.lineTo(left, lower - 7);
    ctx.moveTo(left, lower + 7); ctx.lineTo(left, h * .91);
    ctx.stroke();
    for (const y of [upper, lower]) {
      circle(ctx, left, y, detector && count ? 6 : 3.2, detector && count ? '#ffd780' : '#8cf1cb');
    }
    const glow = ctx.createRadialGradient(source, h / 2, 1, source, h / 2, 27);
    glow.addColorStop(0, stepIndex >= 2 ? '#b5a7ff88' : '#8df1c991');
    glow.addColorStop(1, '#0000');
    circle(ctx, source, h / 2, 27, glow);
    if (!lit && stepIndex < 2) {
      ctx.lineWidth = 1;
      for (const radius of [13, 19, 26, 34]) {
        ctx.strokeStyle = 'rgba(144,246,208,' + (1 - radius / 43) * .62 + ')';
        ctx.beginPath();
        ctx.arc(source, h / 2, radius, -1.18, 1.18);
        ctx.stroke();
      }
    }
    circle(ctx, source, h / 2, 6, stepIndex >= 2 ? '#cfc6ff' : '#a0f7d3');
    circle(ctx, source, h / 2, 2, '#f1fff9');
  });

  function renderSlit() {
    const step = steps[stepIndex];
    say('#slit-mode', step.mode);
    say('#screen-label', stepIndex === 0 ? slitWords.gauge : slitWords.screen);
    $('#slit-instrument').classList.toggle('is-compare', stepIndex === 3 && activity !== 'ready');
    show('#screen-off', stepIndex === 3 && activity !== 'ready');
    show('#screen-on', stepIndex === 3 && activity !== 'ready');
    say('#slit-title', step.title);
    say('#slit-prompt', step.prompt);
    show('#slit-prompt', activity === 'ready');
    show('.q-steps', unlocked > 0);
    say('#slit-caption', stepIndex === 3 && count ? slitWords.comparison : step.caption);
    renderSlitMeter();
    all('[data-step]').forEach((button, i) => {
      button.hidden = i > unlocked;
      if (i === stepIndex) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    step.choices.forEach((choice, i) => say('[data-guess="' + i + '"]', choice));
    pressed('[data-guess]', guesses[stepIndex], 'guess');
    show('#slit-choices', activity === 'ready');
    show('#slit-run', activity !== 'ready');
    show('#slit-reset', activity !== 'ready');
    $('#slit-run').setAttribute('aria-disabled', String(activity === 'running'));
    say('#slit-run', activity === 'running' ? slitWords.building
      : activity === 'one' ? step.again
      : step.repeat || step.again);
    const complete = activity === 'complete';
    show('#slit-feedback', activity !== 'ready');
    show('#slit-badge', complete && stepIndex === 3);
    say('#slit-badge', slitWords.complete);
    const match = guesses[stepIndex] === answers[stepIndex];
    say('#slit-verdict', activity === 'running' ? slitWords.observe : activity === 'one' ? slitWords.one
      : sequence(match ? slitWords.correct : slitWords.revisit, step.result));
    show('#slit-why', complete || activity === 'one');
    say('#slit-why', activity === 'one' ? slitWords.oneWhy : step.why);
    show('#slit-next', complete && stepIndex < 3);
    say('#slit-next', step.next || slitWords.complete);
  }
  function renderSlitMeter() {
    $('#slit-meter').toggleAttribute('data-noread', activity === 'running');
    if (stepIndex < 2) {
      say('#slit-meter', slitWords.model);
      return;
    }
    const meter = sequence(stepIndex === 3 ? slitWords.hitsPerScreen : slitWords.hits, pair('· {n}', '· {n}'));
    say('#slit-meter', fill(meter, count.toLocaleString('en-US')));
  }
  function resetSlit() {
    cancelSlit?.();
    cancelSlit = null;
    count = 0;
    phase = 0;
    activity = 'ready';
    guesses[stepIndex] = null;
    renderSlit();
    paintSlit();
  }
  function selectStep(index, focus) {
    if (stepIndex === index) return;
    stepIndex = index;
    resetSlit();
    if (focus) $('#slit-title').focus({ preventScroll: true });
  }
  function finishSlit() {
    cancelSlit = null;
    activity = 'complete';
    unlocked = Math.max(unlocked, Math.min(3, stepIndex + 1));
    renderSlit();
  }
  all('[data-step]').forEach(button => button.onclick = () => selectStep(Number(button.dataset.step), false));
  all('[data-guess]').forEach(button => button.onclick = () => {
    guesses[stepIndex] = Number(button.dataset.guess);
    runSlit();
    $('#slit-run').focus({ preventScroll: true });
  });
  $('#slit-reset').onclick = () => {
    resetSlit();
    $('#slit-title').focus({ preventScroll: true });
  };
  $('#slit-next').onclick = () => {
    selectStep(stepIndex + 1, true);
    bringStageIntoView('#slit-canvas');
  };
  $('#slit-run').onclick = runSlit;
  function runSlit() {
    if (activity === 'running') return;
    bringStageIntoView('#slit-canvas');
    cancelSlit?.();
    if (stepIndex < 2) {
      finishSlit();
      phase = 0;
      paintSlit();
      cancelSlit = runAnimation(2100, paintSlit, progress => { phase = progress * Math.PI * 6; }, () => { cancelSlit = null; });
      return;
    }
    if (stepIndex === 2 && (activity === 'ready' || activity === 'complete')) {
      slitShots = sampleShots(false, totalHits);
      count = 1;
      activity = 'one';
      renderSlit();
      paintSlit();
      return;
    }
    if (stepIndex === 3) {
      referenceShots = referenceShots.length ? referenceShots : sampleShots(false, totalHits);
      slitShots = sampleShots(true, totalHits);
      count = 0;
    }
    const initial = count;
    activity = 'running';
    renderSlit();
    cancelSlit = runAnimation(2500, paintSlit, progress => {
      const eased = progress * progress * (3 - 2 * progress);
      count = Math.max(1, Math.round(initial + (totalHits - initial) * eased));
      renderSlitMeter();
    }, () => {
      if (stepIndex === 2) referenceShots = slitShots;
      finishSlit();
    });
  }

  function renderEvidence() {
    show('#evidence-result', Boolean(evidence));
    if (evidence) say('#evidence-result', evidence === 'fringes' ? slitWords.fringes : slitWords.hitsModel);
    pressed('[data-evidence]', evidence, 'evidence');
  }
  all('[data-evidence]').forEach(button => button.onclick = () => {
    evidence = button.dataset.evidence;
    renderEvidence();
  });


  const photonTransitions = {
    3: { nm: 656.3, color: '#ff7474', top: .46, text: pair('Step 3 to 2 makes red light at 656.3 nm.', '从第 3 级跳到第 2 级，发出波长为 656.3 纳米的红光。') },
    4: { nm: 486.1, color: '#66e8ff', top: .27, text: pair('Step 4 to 2 makes blue-green light at 486.1 nm.', '从第 4 级跳到第 2 级，发出波长为 486.1 纳米的蓝绿色光。') },
    5: { nm: 434.0, color: '#8797ff', top: .15, text: pair('Step 5 to 2 makes blue-violet light at 434.0 nm.', '从第 5 级跳到第 2 级，发出波长为 434.0 纳米的蓝紫光。') }
  };
  const atomWords = {
    search: pair('That made red. Try the other drop.', '这一跳发出了红光。试试另一个。'),
    compare: pair('Now test the small drop.', '再试试较小的一跳。'),
    shortest: pair('That’s the shortest wavelength here.', '这是这里波长最短的光。')
  };
  const lamplight = [
    {
      file: 'hydrogen.jpg', width: 2337, height: 240,
      source: 'Visible_spectrum_of_hydrogen.jpg',
      author: 'Jan Homann', license: 'CC BY-SA 3.0',
      lines: [410.2, 434, 486.1, 656.3],
      caption: pair('A few lines, with one far from the others.', '谱线较少，有一条离其他几条很远。'),
      explanation: pair('Hydrogen. Look for the gap before the lone red line.', '这是氢。注意那条独立的红线前面有一大段空白。')
    },
    {
      file: 'neon.jpg', width: 1754, height: 242,
      source: 'Visible_spectrum_of_neon.jpg',
      author: 'Jan Homann', license: 'CC BY-SA 3.0',
      lines: [540.1, 585.2, 594.5, 602.9, 607.4, 614.3, 621.7, 626.6, 633.4, 640.2, 650.7, 659.9, 667.8, 692.9],
      caption: pair('Many lines bunch together on the right.', '许多谱线挤在右边。'),
      explanation: pair('Neon. Many close lines sit in the orange and red part.', '这是氖。橙光和红光区域有许多挨得很近的谱线。')
    },
    {
      file: 'sodium.png', width: 745, height: 97,
      source: 'High_pressure_sodium_spectrum.png',
      author: 'Umop503', license: 'CC0 1.0',
      lines: [589.0, 589.6],
      caption: pair('A broad, bright yellow patch sits near the middle.', '靠近中间有一片又宽又亮的黄色。'),
      explanation: pair('Sodium has a famous yellow pair. The high-pressure lamp in the photo broadens the lines.', '钠有两条著名的黄色谱线。照片里的高压钠灯使谱线变宽了。')
    }
  ];
  const lampWords = {
    credit: pair('Wikimedia Commons', '维基共享资源'),
    miss: pair('Try another lamp. Compare the gaps, then check where the strongest lines are.', '再试一盏灯。先比较空隙，再找最明显的谱线。'),
    success: pair('Matched!', '配对成功！'),
    finished: pair('All three lamps matched!', '三盏灯全部配对成功！'),
    next: pair('Next lamp', '下一盏灯'),
    reset: pair('Start again', '重新开始')
  };
  remember(Object.values(photonTransitions).map(transition => transition.text), Object.values(lampWords), Object.values(atomWords));
  remember(sequence(photonTransitions[3].text, atomWords.search), sequence(photonTransitions[4].text, atomWords.compare),
    sequence(photonTransitions[5].text, atomWords.shortest));
  lamplight.forEach(lamp => remember(lamp.caption, lamp.explanation,
    sequence(lampWords.success, lamp.explanation), sequence(lampWords.finished, lamp.explanation),
    pair(lamp.author + ' · ' + lampWords.credit.en, lamp.author + ' · ' + lampWords.credit.zh), pair(lamp.license, lamp.license)));
  let level;
  let atomMotion = [];
  const litLines = new Set();
  const atomDot = $('#atom-dot');
  const photonDot = $('#atom-photon');

  function lineColor(wavelength) {
    if (wavelength < 445) return '#827dff';
    if (wavelength < 505) return '#62dfff';
    if (wavelength < 564) return '#92ff91';
    if (wavelength < 598) return '#ffe16c';
    if (wavelength < 622) return '#ffac62';
    return '#ff7272';
  }
  function drawSpectrum(host, lines) {
    host.replaceChildren(...lines.map(wavelength => {
      const element = document.createElement('span');
      element.className = 'q-line';
      element.style.left = (wavelength - 400) / 3 + '%';
      element.style.setProperty('--line-color', lineColor(wavelength));
      return element;
    }));
  }
  function renderAtom() {
    pressed('[data-level]', level, 'level');
    const started = litLines.size > 0;
    const compared = litLines.has(3) && litLines.has(4);
    ['#atom-output', '#atom-reset', '#atom-axis', '.q-rung-2 span', '.q-rung-3 span', '.q-rung-4 span'].forEach(id => show(id, started));
    show('#atom-why', compared);
    show('#atom-more', compared);
    show('.q-rung-5', litLines.has(5));
    if (started) {
      const result = photonTransitions[level].text;
      const hint = level === 5 ? atomWords.shortest : compared ? null : level === 3 ? atomWords.search : atomWords.compare;
      say('#atom-output', hint ? sequence(result, hint) : result);
    }
    drawSpectrum($('#atom-spectrum'), [...litLines].map(n => photonTransitions[n].nm));
  }
  all('[data-level]').forEach(button => button.onclick = () => {
    bringStageIntoView('#atom-dot');
    level = Number(button.dataset.level);
    const { top, color } = photonTransitions[level];
    atomMotion.forEach(animation => animation.cancel());
    photonDot.style.setProperty('--photon', color);
    $('#atom-spectrum').style.setProperty('--active-line', color);
    if (!motion.matches) {
      const offset = (top - .79) * atomDot.parentElement.clientHeight;
      const start = `translate(-50%, calc(-50% + ${offset}px))`;
      const hop = atomDot.animate([{ transform: start }, { transform: start, offset: .24 }, { transform: 'translate(-50%, -50%)' }], { duration: 420, easing: 'ease-in-out' });
      const light = photonDot.animate([
        { left: '39%', top: '79%', opacity: 0 }, { left: '48%', top: '72%', opacity: 1 }, { left: '92%', top: '48%', opacity: 0 }
      ], { delay: 400, duration: 720, easing: 'ease-out' });
      atomMotion = [hop, light];
    }
    litLines.add(level);
    renderAtom();
  });
  $('#atom-reset').onclick = () => {
    atomMotion.forEach(animation => animation.cancel());
    level = undefined;
    litLines.clear();
    $('#atom-more').open = false;
    $('#atom-spectrum').style.removeProperty('--active-line');
    renderAtom();
    $('[data-level="3"]').focus();
  };

  let lampOrder = Lab.shuffle(lamplight.map((_, i) => i));
  let lampRound = 0;
  let lampGuess;
  const photo = $('#mystery-photo');
  const photoCredit = $('#mystery-credit');
  all('[data-lamp]').forEach((button, i) => {
    drawSpectrum(button.querySelector('.q-ref-spectrum'), lamplight[i].lines);
    button.onclick = () => {
      if (lampGuess === lampOrder[lampRound]) return;
      lampGuess = i;
      renderMatch();
    };
  });
  function renderMatch() {
    const i = lampOrder[lampRound];
    const lamp = lamplight[i];
    photo.alt = Lab.L(lamp.caption);
    if (photo.getAttribute('src') !== 'quantum/' + lamp.file) photo.src = 'quantum/' + lamp.file;
    photo.width = lamp.width;
    photo.height = lamp.height;
    photoCredit.href = 'https://commons.wikimedia.org/wiki/File:' + lamp.source;
    photoCredit.textContent = lamp.author + ' · ' + Lab.L(lampWords.credit);
    const license = $('#mystery-license');
    license.href = lamp.license === 'CC0 1.0' ? 'https://creativecommons.org/publicdomain/zero/1.0/' : 'https://creativecommons.org/licenses/by-sa/3.0/';
    license.textContent = lamp.license;
    say('#mystery-caption', lamp.caption);
    pressed('[data-lamp]', lampGuess, 'lamp');
    const matched = lampGuess === i;
    const finished = matched && lampRound === lampOrder.length - 1;
    show('#match-next', matched);
    show('#match-reset', (lampRound > 0 || lampGuess !== undefined) && !finished);
    say('#match-next', finished ? lampWords.reset : lampWords.next);
    show('#match-result', lampGuess !== undefined);
    $('#match-result').classList.toggle('q-complete', finished);
    if (matched) {
      say('#match-result', sequence(finished ? lampWords.finished : lampWords.success, lamp.explanation));
    } else if (lampGuess !== undefined) say('#match-result', lampWords.miss);
    all('[data-lamp]').forEach(button => button.setAttribute('aria-disabled', String(matched)));
  }
  function setLampRound(round) {
    lampRound = round;
    lampGuess = undefined;
    renderMatch();
    $('#match-title').focus();
  }
  function restartMatch() {
    lampOrder = Lab.shuffle(lamplight.map((_, i) => i));
    setLampRound(0);
  }
  $('#match-next').onclick = () => lampRound === lampOrder.length - 1 ? restartMatch() : setLampRound(lampRound + 1);
  $('#match-reset').onclick = restartMatch;

  const tunnelWords = {
    none: pair('Ready to test', '准备试验'),
    ball: pair('0 / 100 through', '通过 0 / 100'),
    electron: pair('{n} / 100 through', '通过 {n} / 100'),
    width: pair('{n} pm', '{n} 皮米'),
    lower: pair('New width. Try another batch at this setting.', '宽度变了。用这个宽度再试一轮。'),
    outcome: pair('{n} of 100 electrons got through. The ball bounced back every time.', '这轮有 {n} 个电子穿过屏障，共试了 100 次。小球每次都被弹回。'),
    noneThrough: pair('Zero got through this time. A tiny chance can give zero hits in 100 trials.', '这轮没有电子穿过。机会很小时，试 100 次也可能一次都碰不到。'),
    guessYes: pair('You called it.', '你猜对了。'),
    guessNo: pair('Here’s the surprise.', '结果有点出乎意料。'),
    testing: pair('Testing both tracks…', '两条跑道都在试验中……'),
    chance: pair('Model chance per electron: {n}%. Wider barriers lower the chance.', '模型预测：每个电子穿过的概率为 {n}%。屏障越宽，越难穿过。')
  };
  remember(Object.values(tunnelWords));
  let widthPm = 100;
  let tunnelGuess;
  let tunnelTrials;
  let tunnelStarted = false;
  let tunnelTested = false;
  let tunnelTime = 0;
  let cancelTunnel;
  let widthChanged = false;
  let tunnelRunning = false;
  // For a square barrier with V = 2E the transmission simplifies to sech²(kappa × width).
  // For a 2 eV electron, kappa is about 7.25 inverse nanometers.
  const transmitted = (width = widthPm) => 1 / Math.cosh(7.25 * width / 1000) ** 2;
  const tunnelChance = width => fill(tunnelWords.chance, (100 * transmitted(width)).toFixed(1));
  for (let w = 100; w <= 500; w += 25) remember(fill(tunnelWords.width, w), tunnelChance(w));
  for (let n = 0; n <= 100; n++) {
    const outcome = n ? fill(tunnelWords.outcome, n) : tunnelWords.noneThrough;
    remember(fill(tunnelWords.electron, n), outcome);
    if (n) remember(sequence(tunnelWords.guessYes, outcome), sequence(tunnelWords.guessNo, outcome));
  }
  const paintTunnel = canvasSurface('#tunnel-canvas', (ctx, w, h) => {
    ctx.fillStyle = '#081a18';
    ctx.fillRect(0, 0, w, h);
    const lane = w / 2;
    const y = h * .68;
    const obstacle = lane * (.12 + (widthPm - 100) / 2200);
    const edge = lane * .48;
    const top = h * .19;
    const pathColor = '#40665d';

    for (const left of [0, lane]) {
      for (let x = left + 8; x < left + lane; x += 14) {
        for (let dot = 12; dot < h; dot += 15) circle(ctx, x, dot, .65, '#25423b');
      }
      ctx.fillStyle = pathColor;
      ctx.fillRect(left + 9, y + 10, lane - 18, 1);
      const barrierGradient = ctx.createLinearGradient(left + edge, 0, left + edge + obstacle, 0);
      barrierGradient.addColorStop(0, '#9a86d4');
      barrierGradient.addColorStop(1, '#554779');
      ctx.fillStyle = barrierGradient;
      ctx.fillRect(left + edge, top, obstacle, h * .68);
      ctx.strokeStyle = '#c1b1f3';
      ctx.strokeRect(left + edge, top, obstacle, h * .68);
    }
    ctx.fillStyle = '#54796e';
    ctx.fillRect(lane, 1, 1, h - 2);

    const start = lane * .15;
    const touch = edge - 9;
    const position = tunnelTime < .47 ? tunnelTime / .47 : Math.max(0, (1 - tunnelTime) / .53);
    const ballX = start + (touch - start) * position;
    circle(ctx, ballX, y, 8, '#ffd083');
    circle(ctx, ballX - 2, y - 2, 3, '#fff1cc');

    const incident = tunnelTime < .48;
    const center = incident ? start + (edge - start) * tunnelTime / .48 : edge - (edge - start) * (tunnelTime - .48) / .52;
    const afterCenter = edge + obstacle + (lane - edge - obstacle) * (.27 + .35 * Math.max(0, (tunnelTime - .48) / .52));
    const usePackets = tunnelStarted && tunnelTime >= .48;
    const transmission = transmitted();
    const amplitude = x => {
      const packet = pos => Math.exp(-Math.pow((x - pos) / (lane * .13), 2));
      if (x < edge) return packet(center) * (usePackets ? Math.sqrt(1 - transmission) : 1);
      if (!usePackets) return 0;
      if (x < edge + obstacle) return .55 * Math.exp(-(x - edge) / lane * 4.5);
      return packet(afterCenter) * Math.sqrt(transmission);
    };
    ctx.beginPath();
    for (let x = 8; x < lane - 8; x += 1) {
      const wiggle = Math.sin(x / lane * 58 - tunnelTime * 27) * amplitude(x) * h * .18;
      if (x === 8) ctx.moveTo(lane + x, y + wiggle);
      else ctx.lineTo(lane + x, y + wiggle);
    }
    ctx.strokeStyle = '#a0f6cf';
    ctx.lineWidth = 2;
    ctx.stroke();
    if (usePackets && tunnelTrials > 0) {
      // The outlined dot marks detections beyond the barrier, separate from the wave sketch.
      circle(ctx, lane + afterCenter, y + 20, 4.5, '#e9fff5');
      ctx.strokeStyle = '#8df1c9';
      ctx.beginPath();
      ctx.arc(lane + afterCenter, y + 20, 8, 0, Math.PI * 2);
      ctx.stroke();
    }
  });
  function renderTunnel() {
    const done = tunnelTrials !== undefined;
    pressed('[data-tunnel-guess]', tunnelGuess, 'tunnelGuess');
    show('#tunnel-choices', !tunnelStarted);
    show('#tunnel-prompt', !tunnelStarted);
    show('#tunnel-result', tunnelStarted);
    show('#tunnel-why', tunnelTested);
    show('#tunnel-more', tunnelTested);
    show('#tunnel-run', tunnelStarted);
    show('#tunnel-reset', tunnelStarted);
    $('#tunnel-run').setAttribute('aria-disabled', String(tunnelRunning));
    $('#barrier-width').disabled = tunnelRunning;
    const widthLabel = format(tunnelWords.width, widthPm);
    $('#tunnel-meter').textContent = widthLabel;
    $('#barrier-value').textContent = widthLabel;
    $('#barrier-width').setAttribute('aria-valuetext', widthLabel);
    say('#tunnel-chance', tunnelChance(widthPm));
    say('#ball-count', done ? tunnelWords.ball : tunnelWords.none);
    if (done) $('#electron-count').textContent = format(tunnelWords.electron, tunnelTrials);
    else say('#electron-count', tunnelWords.none);
    if (done) {
      const outcome = tunnelTrials ? fill(tunnelWords.outcome, tunnelTrials) : tunnelWords.noneThrough;
      say('#tunnel-result', widthPm === 100 && tunnelTrials
        ? sequence(tunnelGuess === 1 ? tunnelWords.guessYes : tunnelWords.guessNo, outcome) : outcome);
    } else if (tunnelRunning) say('#tunnel-result', tunnelWords.testing);
    else if (widthChanged) say('#tunnel-result', tunnelWords.lower);
  }
  all('[data-tunnel-guess]').forEach(button => button.onclick = () => {
    tunnelGuess = Number(button.dataset.tunnelGuess);
    runTunnel();
    $('#tunnel-run').focus({ preventScroll: true });
  });
  $('#barrier-width').oninput = event => {
    widthPm = Number(event.target.value);
    tunnelTrials = undefined;
    tunnelTime = .77;
    widthChanged = true;
    renderTunnel();
    paintTunnel();
  };
  $('#tunnel-run').onclick = runTunnel;
  function runTunnel() {
    if (tunnelRunning) return;
    bringStageIntoView('#tunnel-canvas');
    tunnelStarted = true;
    tunnelRunning = true;
    widthChanged = false;
    tunnelTrials = undefined;
    tunnelTime = 0;
    renderTunnel();
    paintTunnel();
    cancelTunnel = runAnimation(1300, paintTunnel, progress => {
      tunnelTime = progress * .92;
    }, () => {
      tunnelRunning = false;
      tunnelTested = true;
      const chance = transmitted();
      tunnelTrials = 0;
      for (let trial = 0; trial < 100; trial++) {
        if (Math.random() < chance) tunnelTrials++;
      }
      renderTunnel();
      paintTunnel();
    });
  }
  $('#tunnel-reset').onclick = () => {
    cancelTunnel?.();
    widthPm = 100;
    tunnelTime = 0;
    tunnelGuess = undefined;
    tunnelTrials = undefined;
    tunnelStarted = tunnelTested = widthChanged = tunnelRunning = false;
    $('#barrier-width').value = 100;
    $('#tunnel-more').open = false;
    renderTunnel();
    paintTunnel();
    $('#tunnel-title').focus({ preventScroll: true });
  };


  const tech = [
    {
      title: pair('A key from orbit', '从太空分发密钥'),
      intro: pair('Imagine sending a secret from space. What did Micius help share using light?', '想象从太空传来一个秘密。墨子号用光帮助共享了什么？'),
      choices: [pair('A secret key', '一把密钥'), pair('A video call', '一次视频通话')],
      answer: 0,
      caption: pair('Follow the light from the satellite to the dish on Earth.', '顺着光看，从卫星一直到地面接收天线。'),
      result: pair('China launched Micius in 2016. Its light pulses helped share a key to protect messages.', '2016 年，中国发射了墨子号。它用光脉冲帮助共享密钥，密钥可以保护消息。'),
      extra: pair('Eavesdropping can disturb the signals. In 2017, the link reached 1,200 km, farther than Beijing to Shanghai.', '窃听可能会干扰信号。2017 年，这条星地链路最远达到 1,200 千米，比北京到上海的直线距离还远。'),
      art: '<path d="M-30 179 Q188 65 449 178 V220 H-30Z" fill="#153e35" stroke="#77ab97" stroke-width="2"/><path d="M-8 204 Q182 88 445 204" fill="none" stroke="#32675c" stroke-width="2" stroke-dasharray="4 8"/><g transform="translate(134 58) rotate(-14)" stroke="#aca8ee" stroke-width="2" fill="#3b4276"><rect x="-56" y="-10" width="41" height="20" rx="4"/><rect x="15" y="-10" width="41" height="20" rx="4"/><path d="M-43-9v18m14-18v18m58-18v18m14-18v18" stroke="#958ed8"/><rect x="-15" y="-15" width="30" height="30" rx="7" fill="#cec4ff"/><path d="M-8 17q8 12 16 0" fill="none"/></g><path class="signal pulse" d="M148 76L266 140" stroke="#a2f6d7" stroke-width="3" stroke-linecap="round" stroke-dasharray="5 9"/><g transform="translate(275 146)" stroke="#c4ebd9" stroke-width="3" fill="none"><path d="M-16-16Q-18 1 3 0m-1 0-8 16M-16 16H5"/><circle class="signal" cx="-8" cy="-8" r="14" stroke="#a2f6d7"/></g>'
    },
    {
      title: pair('An LED pixel', '会发光的像素'),
      intro: pair('Mix red, green, and blue light on a phone screen. What color can they make together?', '把手机屏幕上的红光、绿光、蓝光混在一起。它们能合成什么颜色？'),
      choices: [pair('Black', '黑色'), pair('White', '白色')],
      answer: 1,
      caption: pair('Three tiny lights work together. Look for the result in the circle.', '三个小光源一起工作。留意圆圈里出现什么颜色。'),
      result: pair('The three lights can add up to white. Each LED makes its own color.', '三种光可以合成白光。每个发光二极管发出自己的颜色。'),
      extra: pair('Electrons in an LED drop in energy and emit light. The material sets the energy gap.', '发光二极管里的电子降低能量，发出光。能量差取决于所用材料。'),
      art: '<rect x="121" y="32" width="178" height="125" rx="24" fill="#183632" stroke="#64958a" stroke-width="2"/><g fill="#284640"><rect x="147" y="55" width="36" height="79" rx="9"/><rect x="192" y="55" width="36" height="79" rx="9"/><rect x="237" y="55" width="36" height="79" rx="9"/></g><g class="signal"><rect x="149" y="57" width="32" height="75" rx="8" fill="#ff8e96"/><rect x="194" y="57" width="32" height="75" rx="8" fill="#94fdb1"/><rect x="239" y="57" width="32" height="75" rx="8" fill="#96b4ff"/></g>'
    },
    {
      title: pair('Light in step', '步调一致的光'),
      intro: pair('Imagine a barcode scanner. Will the light waves in its laser beam stay in step?', '想象一台条形码扫描器。它的激光束里，光波会保持同样的步调吗？'),
      choices: [pair('They stay in step', '保持同样的步调'), pair('They drift out of step', '渐渐失去同步')],
      answer: 0,
      caption: pair('Watch the beam light up the barcode.', '看光束如何照亮条形码。'),
      result: pair('The waves stay in step. In the laser, one photon can trigger a matching photon.', '光波保持同步。在激光器里，一个光子能触发材料发出一个与它相同的光子。'),
      extra: pair('Keep real laser beams away from people. Never look into the beam.', '不要把真实的激光束对准任何人，也不要直视光束。'),
      art: '<rect x="51" y="78" width="95" height="37" rx="10" fill="#544985" stroke="#bfb3ff" stroke-width="2"/><path d="M132 80v33" stroke="#d8cffd" stroke-width="5"/><rect x="279" y="50" width="92" height="93" rx="14" fill="#a6c2b9"/><path d="M296 68v57m9-57v57m14-57v57m8-57v57m12-57v57m12-57v57" stroke="#152c2a" stroke-width="4"/><path class="signal pulse" d="M145 97H349" stroke="#ff9ea6" stroke-width="4" stroke-dasharray="12 3" stroke-linecap="round"/>'
    },
    {
      title: pair('A map made with magnets', '用磁场看见身体内部'),
      intro: pair('An MRI shows what’s inside a knee after a sports injury. What sends the signal?', '运动伤了膝盖，磁共振可以拍出内部图像。信号来自哪里？'),
      choices: [pair('A camera flash', '相机的闪光灯'), pair('Hydrogen in the body', '人体里的氢')],
      answer: 1,
      caption: pair('Watch for the rings around the body inside the scanner.', '留意扫描仪里，身体周围出现的圆环。'),
      result: pair('A magnet and radio pulse affect hydrogen nuclei. The nuclei give off signals as they relax.', '磁场和无线电脉冲会影响氢原子核。氢原子核恢复时会发出信号。'),
      extra: pair('The scanner turns those signals into a picture.', '扫描仪把这些信号变成图像。'),
      art: '<rect x="135" y="23" width="150" height="142" rx="32" fill="#3a5b55" stroke="#9dc2b4" stroke-width="2"/><ellipse cx="210" cy="94" rx="49" ry="50" fill="#0d2220" stroke="#7faaa0" stroke-width="4"/><rect x="67" y="110" width="194" height="13" rx="6" fill="#89aa9f"/><path d="M135 107h69m56 20h-102" stroke="#d5eee6" stroke-width="4" stroke-linecap="round"/><circle cx="217" cy="104" r="8" fill="#bab6eb"/><g class="signal" fill="none" stroke="#a3f5d7" stroke-width="2"><ellipse cx="207" cy="85" rx="29" ry="20"/><ellipse cx="207" cy="85" rx="41" ry="30"/></g>'
    },
    {
      title: pair('A chip with qubits', '带量子比特的芯片'),
      intro: pair('Picture a new game console. Would a quantum chip speed up every task?', '想象一台新游戏机。量子芯片会让所有任务都变快吗？'),
      choices: [pair('Every task', '所有任务都变快'), pair('Some tasks may benefit', '有些任务可能变快')],
      answer: 1,
      caption: pair('Follow the control signals to the four dots on this sketch of a chip.', '顺着控制信号看，芯片上的四个点亮了起来。'),
      result: pair('Quantum computers use qubits. Those are bits that can combine quantum possibilities.', '量子计算机使用量子比特。量子比特可以把多种可能的状态叠加起来。'),
      extra: pair('Interference can speed up certain problems. Qubits can still pick up errors.', '利用干涉可以加快某些问题的求解。量子比特也容易出错。'),
      art: '<rect x="150" y="40" width="120" height="112" rx="19" fill="#2e4d45" stroke="#8cb7ab" stroke-width="2"/><rect x="177" y="64" width="66" height="64" rx="12" fill="#4e4677" stroke="#b4a8e9" stroke-width="2"/><g stroke="#7bb0a1" fill="none" stroke-width="3"><path d="M66 65h63l22 12m-89 19h88m-84 34h63l22-12m118-41 22-12h63m-84 31h88m-89 22 22 12h63"/></g><g class="signal"><circle cx="195" cy="82" r="5" fill="#bcb1ff"/><circle cx="225" cy="82" r="5" fill="#bcb1ff"/><circle cx="195" cy="111" r="5" fill="#aaf8d4"/><circle cx="225" cy="111" r="5" fill="#aaf8d4"/><path class="pulse" d="M69 96h101m80 0h102" stroke="#aaf8d4" stroke-width="4" stroke-dasharray="6 8"/></g>'
    }
  ];
  tech.forEach(item => remember(item.title, item.intro, item.choices, item.caption, item.result, item.extra));
  let device = 1;
  let techGuess;
  function renderTech() {
    const item = tech[device];
    pressed('[data-device]', device, 'device');
    say('#tech-title', item.title);
    say('#tech-copy', item.intro);
    say('#tech-caption', item.caption);
    item.choices.forEach((choice, i) => say('[data-tech-guess="' + i + '"]', choice));
    pressed('[data-tech-guess]', techGuess, 'techGuess');
    const revealed = techGuess !== undefined;
    show('#tech-feedback', revealed);
    show('#tech-reset', revealed);
    show('#tech-extra', Boolean(item.extra));
    say('#tech-verdict', techGuess === item.answer ? slitWords.correct : slitWords.revisit);
    say('#tech-result', item.result);
    if (item.extra) say('#tech-extra', item.extra);
    const art = $('#tech-art');
    if (art.dataset.device !== String(device)) {
      art.dataset.device = device;
      const mix = device === 1 ? '<circle cx="342" cy="95" r="24" fill="#101f22" stroke="#84a5ad" stroke-width="2"/><path d="M307 95h7" stroke="#84a5ad" stroke-width="2"/><circle class="signal pixel-mix" cx="342" cy="95" r="18" fill="#fbfff8"/>' : '';
      art.innerHTML = '<svg viewBox="0 0 420 190" aria-hidden="true" focusable="false">' + item.art + mix + '</svg>';
    }
    art.classList.toggle('is-on', revealed);
  }
  all('[data-device]').forEach(button => button.onclick = () => {
    device = Number(button.dataset.device);
    techGuess = undefined;
    renderTech();
    $('#tech-title').focus();
  });
  all('[data-tech-guess]').forEach(button => button.onclick = () => {
    bringStageIntoView('#tech-art');
    techGuess = Number(button.dataset.techGuess);
    const art = $('#tech-art');
    if (art.classList.contains('is-on') && !motion.matches) {
      art.classList.remove('is-on');
      void art.offsetWidth;
    }
    renderTech();
  });
  $('#tech-reset').onclick = () => {
    techGuess = undefined;
    renderTech();
    $('[data-tech-guess="0"]').focus({ preventScroll: true });
  };

  const myths = [
    {
      claim: pair('Looking at the screen is what erases the electron stripes.', '只要有人看屏幕，电子条纹就会消失。'),
      fact: false,
      why: pair('A detector must physically record which path the particle took. Reading the screen leaves that pattern intact.', '路径探测器要与粒子发生相互作用，才能记录它走哪边。单纯查看屏幕，不会改变已有的图案。')
    },
    {
      claim: pair('One electron can leave a single dot in a wave-like pattern.', '每个电子都只留下一个点，累积起来却能形成像波一样的干涉图案。'),
      fact: true,
      why: pair('One hit is a dot. Many hits reveal the pattern of where electrons tend to land.', '一次探测留下一个点。许多次之后，才能看出电子更容易落在哪里。')
    },
    {
      claim: pair('An electron can tunnel through a barrier without gaining energy.', '电子可以在不增加能量的情况下穿过屏障。'),
      fact: true,
      why: pair('Its wave can extend past the barrier. The electron can arrive with the same energy.', '电子的量子波可以延伸到屏障外。电子到达另一侧时，能量可以保持不变。')
    },
    {
      claim: pair('A quantum computer makes every task faster.', '量子计算机什么都算得更快。'),
      fact: false,
      why: pair('Speedups depend on the task and the method. Qubits also pick up errors.', '能否加速，取决于任务和算法。量子比特也容易出错。')
    }
  ];
  const mythWords = {
    count: pair('Card {n} of 4', '第 {n} 张，共 4 张'),
    well: pair('Good call.', '判断对了。'),
    fact: pair('This one is true.', '这一条是真的。'),
    myth: pair('This one is a myth.', '这一条是假的。'),
    next: pair('Next card', '下一张'),
    reset: pair('Replay cards', '重玩卡片'),
    finish: pair('Four cards explored.', '四张卡片都探索完了。')
  };
  remember(Object.values(mythWords));
  myths.forEach((card, i) => {
    const alternate = card.fact ? mythWords.fact : mythWords.myth;
    remember(card.claim, card.why, fill(mythWords.count, i + 1));
    for (const verdict of [mythWords.well, alternate]) {
      const result = sequence(verdict, card.why);
      remember(i === myths.length - 1 ? sequence(result, mythWords.finish) : result);
    }
  });
  let mythRound = 0;
  let mythGuess;
  function renderMyth() {
    const item = myths[mythRound];
    $('#myth-progress').textContent = format(mythWords.count, mythRound + 1);
    say('#myth-claim', item.claim);
    pressed('[data-myth]', mythGuess, 'myth');
    const answered = mythGuess !== undefined;
    show('#myth-result', answered);
    $('#myth-result').classList.toggle('q-complete', answered && mythRound === myths.length - 1);
    show('#myth-next', answered);
    show('#myth-reset', mythRound > 0 && !(answered && mythRound === myths.length - 1));
    say('#myth-next', mythRound === myths.length - 1 ? mythWords.reset : mythWords.next);
    if (answered) {
      const prefix = Boolean(mythGuess) === item.fact ? mythWords.well : item.fact ? mythWords.fact : mythWords.myth;
      const result = sequence(prefix, item.why);
      say('#myth-result', mythRound === myths.length - 1 ? sequence(result, mythWords.finish) : result);
    }
  }
  all('[data-myth]').forEach(button => button.onclick = () => {
    mythGuess = Number(button.dataset.myth);
    renderMyth();
  });
  function setMythRound(round) {
    mythRound = round;
    mythGuess = undefined;
    renderMyth();
    $('#myth-claim').focus({ preventScroll: true });
  }
  $('#myth-next').onclick = () => setMythRound((mythRound + 1) % myths.length);
  $('#myth-reset').onclick = () => setMythRound(0);

  const filmWords = {
    play: pair('Play film', '播放影片'), pause: pair('Pause', '暂停'), replay: pair('Replay film', '重播影片'),
    position: pair('{n} seconds', '{n} 秒')
  };
  remember(filmWords.play, filmWords.pause, filmWords.replay);
  const film = $('#electron-video');
  const filmSeek = $('#film-seek');
  const filmClock = position => Math.floor(position / 60) + ':' + String(position % 60).padStart(2, '0');
  function renderFilm() {
    const duration = Number.isFinite(film.duration) ? Math.floor(film.duration) : 0;
    const position = Math.min(duration, Math.floor(film.currentTime));
    say('#film-play', film.ended ? filmWords.replay : film.paused ? filmWords.play : filmWords.pause);
    filmSeek.max = duration || 1;
    filmSeek.value = position;
    filmSeek.disabled = !duration || Boolean(film.error);
    filmSeek.setAttribute('aria-valuetext', format(filmWords.position, position));
    $('#film-time').textContent = filmClock(position);
  }
  function filmFailed() {
    show('#film-error', true);
    renderFilm();
  }
  $('#film-play').onclick = () => {
    if (!film.paused) film.pause();
    else film.play().catch(error => { if (error.name !== 'AbortError') filmFailed(); });
  };
  filmSeek.oninput = () => { film.currentTime = Number(filmSeek.value); };
  ['loadedmetadata', 'timeupdate', 'play', 'pause', 'ended'].forEach(event => film.addEventListener(event, renderFilm));
  film.addEventListener('playing', () => show('#film-error', false));
  film.addEventListener('error', filmFailed);
  film.querySelector('source').addEventListener('error', filmFailed);
  film.controls = false;
  show('#film-controls', true);

  const quiz = [
    {
      q: pair('A wave crest meets an equally deep trough. What happens there?', '一个波峰遇到同样深的波谷。相遇处会发生什么？'),
      options: [pair('They cancel each other', '两者相互抵消'), pair('The crest gets twice as high', '波峰变成两倍高'), pair('The waves turn into light', '水波变成光')],
      answer: 0,
      explain: pair('The peak lifts the water as much as the dip lowers it. The effects cancel.', '波峰让水面升高，波谷让水面降低。升高和降低的幅度相同，刚好抵消。')
    },
    {
      q: pair('Which evidence does a wave model of light explain especially well?', '哪种证据特别适合用光的波动模型来解释？'),
      options: [pair('A single detector click', '探测器的一次记录'), pair('Bright and dark fringes', '明暗相间的干涉条纹'), pair('The color of the screen frame', '屏幕边框的颜色')],
      answer: 1,
      explain: pair('Light waves can strengthen or cancel each other at different places.', '光波可以在不同位置相互加强或抵消。')
    },
    {
      q: pair('What does the screen record when just one electron arrives?', '只有一个电子到达时，屏幕记录下什么？'),
      options: [pair('A full set of stripes', '一整组条纹'), pair('Two dots at once', '同时出现的两个点'), pair('One small dot', '一个小点')],
      answer: 2,
      explain: pair('Each electron produces one hit. Many hits build the pattern.', '每个电子产生一次探测记录。许多落点才拼出图案。')
    },
    {
      q: pair('What removes the double-slit fringes in the electron model?', '在电子双缝模型里，什么操作会让干涉条纹消失？'),
      options: [pair('Reading the screen afterward', '过后查看屏幕'), pair('Recording which slit each electron uses', '记录每个电子经过哪条缝'), pair('Sending electrons one at a time', '把电子一个个发射出去')],
      answer: 1,
      explain: pair('A physical path record makes the two alternatives distinguishable. The interference then disappears.', '留下物理记录后，两条路径就可以区分开来。干涉条纹随之消失。')
    },
    {
      q: pair('A hydrogen electron makes a larger energy drop. How does the photon change?', '氢原子的电子向下跃迁，能量差更大时，发出的光子会怎样？'),
      options: [pair('Its wavelength gets shorter', '波长变短'), pair('Its wavelength stays the same', '波长不变'), pair('Its wavelength gets longer', '波长变长')],
      answer: 0,
      explain: pair('The photon carries the energy lost in the drop. More energy means a shorter wavelength.', '光子带走跃迁时释放的能量。能量越高，波长越短。')
    },
    {
      q: pair('Why can scientists tell hydrogen and neon apart from their light?', '为什么科学家能用发出的光区分氢和氖？'),
      options: [pair('All atoms make the same lines', '所有原子的谱线都一样'), pair('Neon always makes one line', '氖总是只产生一条谱线'), pair('The two elements have different line patterns', '两种元素的谱线图案不同')],
      answer: 2,
      explain: pair('Different allowed energies give each element its own pattern of spectral lines.', '每种元素的允许能级不同，因此光谱各有特征。')
    },
    {
      q: pair('In this model, what happens when you widen the barrier without changing its height?', '在这个模型中，保持屏障高度不变，把屏障加宽会怎样？'),
      options: [pair('Makes tunneling less likely', '隧穿的机会变小'), pair('Makes tunneling more likely', '隧穿的机会变大'), pair('Gives every electron more energy', '给每个电子增加能量')],
      answer: 0,
      explain: pair('Less of the wave reaches the far side when the barrier is wider.', '屏障越宽，另一侧的量子波越弱，探测到电子的机会越小。')
    },
    {
      q: pair('What did the Micius satellite help share with a ground station?', '墨子号帮助与地面站共享了什么？'),
      options: [pair('A beam that carries ordinary matter', '传送普通物质的光束'), pair('A secret key made using light signals', '借助光信号生成的密钥'), pair('Messages that travel faster than light', '比光传播得还快的信息')],
      answer: 1,
      explain: pair('Quantum measurements helped the teams share a key. That key could protect later messages.', '量子测量帮助实验团队共享密钥。这个密钥可以用来保护之后发送的信息。')
    }
  ];
  quiz.forEach(question => remember(question.q, question.options, question.explain));
  const quizBox = $('#quiz');
  Lab.quiz(quizBox, quiz, { count: quiz.length });
  const quizQuestion = $('#quiz .qtext');
  quizQuestion.id = 'quiz-question';
  quizQuestion.tabIndex = -1;
  $('#quiz .opts').id = 'quiz-options';
  $('#quiz .feedback').id = 'quiz-feedback';
  $('#quiz .feedback').setAttribute('role', 'status');
  $('#quiz .explain').id = 'quiz-why';
  quizBox.addEventListener('click', event => {
    if (event.target.matches('.qnext')) quizQuestion.focus();
    if (event.target.matches('.opt')) {
      const next = $('#quiz .qnext');
      next.setAttribute('aria-describedby', 'quiz-why');
      next.focus({ preventScroll: true });
    }
  });

  // Include the shared quiz's progress and answer phrases, which its block reader skips.
  remember(pair('Correct!', '答对了！'), pair('Next question', '下一题'), pair('Play again', '再来一轮'));
  quiz.forEach((question, i) => {
    const answer = question.options[question.answer];
    remember(pair(`Question ${i + 1} of ${quiz.length}`, `第 ${i + 1} 题 / 共 ${quiz.length} 题`),
      pair('Not quite. Answer: ' + answer.en, '不对，正确答案：' + answer.zh));
  });
  for (let score = 0; score <= quiz.length; score++) {
    remember(pair(`Finished! You got ${score} of ${quiz.length} right.`, `完成！你答对了 ${score} / ${quiz.length} 题。`));
  }

  all('[data-listen]').forEach(button => {
    button.onclick = () => {
      const clips = button.dataset.listen.split(' ').flatMap(id => {
        const element = document.getElementById(id);
        if (!element.getClientRects().length || element.hasAttribute('data-noread')) return [];
        const children = element.matches('div') ? element.querySelectorAll('button, span[data-zh]:not(button *)') : [];
        const nodes = children.length ? [...children] : [element];
        return nodes.filter(node => node.getClientRects().length).flatMap(node => {
          const units = Lab.readUnits?.(node);
          if (units && !node.matches('[data-lamp]')) return units.parts.map(clip => [clip, units.lang]);
          if (node.matches('[data-lamp]')) return [[Array.from(node.querySelectorAll('[data-zh]'), span => {
            return Lab.lang === 'zh' ? span.dataset.zh : span.dataset.en;
          }).join(' '), Lab.lang]];
          const copy = node.cloneNode(true);
          copy.querySelectorAll('rt,rp,.py,[aria-hidden="true"]').forEach(item => item.remove());
          return [[copy.textContent.replace(/\p{Extended_Pictographic}/gu, '').trim().replace(/\s+/g, ' '), Lab.lang]];
        });
      }).filter(([clip]) => clip);
      function playClip(i, ok) {
        if (ok === false || !clips[i]) return;
        const [clip, lang] = clips[i];
        Lab.speak(clip, { lang, inner: i < clips.length - 1, onend: next => playClip(i + 1, next) });
      }
      playClip(0, true);
    };
  });
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    // The block reader covers ordinary prose. Register unopened states and controls in both languages.
    for (const label of [slitWords.hits, slitWords.hitsPerScreen]) {
      for (const n of ['0', '1', '3,200']) remember(sequence(label, pair('· ' + n, '· ' + n)));
    }
    for (let n = 0; n <= 92; n++) remember(fill(filmWords.position, n));
    remember(pair('Quantum', '量子世界'), pair('CC BY 3.0', 'CC BY 3.0'),
      ...['2', '3', '4', '5'].map(n => pair(n, n)));
    const staticCopy = all('body > header [data-zh], main [data-zh], main [data-label]').map(element => pair(
      (element.dataset.en ?? (element.dataset.label ? element.getAttribute('aria-label') : element.textContent)).trim(),
      element.dataset.zh ?? element.dataset.label
    ));
    const sectionNames = all('[data-nav]').map(element => pair(element.dataset.nav, element.dataset.navZh));
    const lampLabels = all('[data-lamp]').map(button => sequence(...[...button.querySelectorAll('[data-zh]')].map(element => pair(
      element.dataset.en ?? element.textContent.trim(), element.dataset.zh
    ))));
    Lab.registerPool([...pool, ...staticCopy, ...sectionNames, ...lampLabels].flatMap(words => [
      [words.en, 'en'], [words.zh, 'zh']
    ]).filter(([value]) => !value.includes('{n}')));
  }

  Lab.onLang(() => {
    renderBreadcrumb();
    setGroupLabels();
    renderSlit();
    paintSlit();
    renderEvidence();
    renderAtom();
    renderMatch();
    renderTunnel();
    paintTunnel();
    renderTech();
    renderMyth();
    renderFilm();
  });
})();

