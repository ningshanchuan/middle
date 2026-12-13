(() => {
  'use strict';

  const $ = Lab.$;
  const all = selector => Array.from(document.querySelectorAll(selector));
  const pair = (en, zh) => ({ en, zh });
  const say = (selector, words) => {
    const node = $(selector);
    const value = Lab.L(words);
    if (node.dataset.copy !== value) {
      node.dataset.copy = value;
      node.textContent = value;
    }
  };
  const show = (selector, visible) => { $(selector).hidden = !visible; };
  const pressed = (selector, value, key) => all(selector).forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset[key] === String(value)));
  });
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const pool = [];
  const remember = (...items) => {
    items.flat(Infinity).filter(item => item?.en && item?.zh).forEach(item => pool.push(item));
  };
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
    function resize() {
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
      paint();
    }
    function paint() {
      if (!ctx || !width || !height) return;
      ctx.clearRect(0, 0, width, height);
      draw(ctx, width, height);
    }
    new ResizeObserver(resize).observe(canvas);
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


  const slitModes = [
    {
      mode: pair('Water waves', '水波'),
      title: pair('Watch ripples overlap', '看水波在缝后交叠'),
      prompt: pair('Slide toward a longer wavelength. Watch the gap between the bands change.', '把波长调长。留意条带之间的距离怎样变化。'),
      caption: pair('Two sets of ripples spread from the gaps. Look for still lanes between them.', '两道水波从窄缝向外扩散。留意几乎不动的水面。'),
      observation: pair('The gauge is brightest where the waves move the water most.', '右侧标尺越亮，表示那里的水面起伏越大。')
    },
    {
      mode: pair('Light waves', '光波'),
      title: pair('Compare the spacing of the light bands', '比较光的条纹间距'),
      prompt: pair('Change the wavelength and compare the bright bands on the screen.', '改变波长，比较屏幕上的亮条纹。'),
      caption: pair('Light waves from two slits overlap. Look for bright and dark bands at the right.', '两条缝出来的光波彼此交叠。留意右侧明暗相间的条纹。'),
      observation: pair('Bright bands mark places where waves add together.', '亮条纹出现在光波相互加强的地方。')
    },
    {
      mode: pair('Electrons', '电子'),
      title: pair('How electron hits form stripes', '电子落点怎样形成条纹？'),
      prompt: pair('Move the slider back to one hit. Then add more electrons and compare.', '把滑块拉回一个落点。再多发些电子，比较图案。'),
      caption: pair('Each dot marks one electron hit. Watch the stripes grow on the detector screen.', '每个点代表一次电子探测。看条纹在探测屏上渐渐成形。'),
      observation: pair('The bright bands grow where electrons land more often.', '电子落得更密的地方，条带会越来越亮。')
    }
  ];
  const slitWords = {
    gauge: pair('Wave gauge', '波动强度'),
    screen: pair('Detector screen', '探测屏'),
    comparison: pair('Both screens use the same hit count. The right screen shows a run with a path record.', '两屏落点数相同。右屏开启了路径记录。'),
    measured: pair('Compare the gaps on the left with the broad bands on the right.', '左边有细条纹，右边是较宽的亮带。'),
    play: pair('Build up hits', '累积落点'),
    pause: pair('Pause buildup', '暂停累积'),
    replay: pair('Replay buildup', '重放累积过程'),
    wavePlay: pair('Play waves', '播放波动'),
    wavePause: pair('Pause waves', '暂停波动'),
    waveStep: pair('Advance wave', '波形前进一步'),
    hits: pair('{n} hits per screen', '每屏 {n} 个落点')
  };
  const wavelengthNames = [pair('Shortest', '最短'), pair('Short', '较短'), pair('Medium', '中等'), pair('Long', '较长'), pair('Longest', '最长')];
  const wavelengths = [[.036, .043, .052, .062, .073], [.025, .029, .034, .041, .048]];
  const hitStops = [0, 1, 25, 100, 400, 1000, 2000, 3200];
  const totalHits = hitStops.at(-1);
  const number = value => value.toLocaleString('en-US');
  remember(slitModes.map(Object.values), Object.values(slitWords), wavelengthNames,
    hitStops.map(n => fill(slitWords.hits, number(n))));
  let stepIndex = 2;
  let measured = false;
  let waveLength = 2;
  let wavePlaying = !motion.matches;
  let phase = .8;
  let count = motion.matches ? totalHits : 48;
  let building = !motion.matches;
  let slitVisible = false;
  let lastFrame;
  let slitFrame;
  let referenceShots;
  let slitShots;
  const slitSlider = $('#slit-hits');
  const waveSlider = $('#wave-length');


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
  const waveOpacity = Uint8Array.from({ length: 512 }, (_, i) => Math.pow(i / 511, 1.48) * 211);
  const gaugeCache = new Map();
  function waveGauge(wavelength, water) {
    if (gaugeCache.has(wavelength)) return gaugeCache.get(wavelength);
    const gauge = document.createElement('canvas');
    gauge.width = 48;
    gauge.height = 220;
    const g = gauge.getContext('2d');
    for (let y = 0; y < gauge.height; y++) {
      const fraction = y / gauge.height;
      const fade = 1 - .46 * Math.pow(Math.abs(fraction * 2 - 1), 2);
      const alpha = intensity(fraction, wavelength) * fade;
      const gradient = g.createLinearGradient(0, 0, gauge.width, 0);
      gradient.addColorStop(0, water ? 'rgba(134,255,213,' + alpha * .82 + ')' : 'rgba(206,192,255,' + alpha + ')');
      gradient.addColorStop(1, water ? 'rgba(134,255,213,0)' : 'rgba(206,192,255,.04)');
      g.fillStyle = gradient;
      g.fillRect(0, y, gauge.width, 1);
    }
    gaugeCache.set(wavelength, gauge);
    return gauge;
  }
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
    const wavelength = wavelengths[stepIndex][waveLength];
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
      data[i * 4 + 3] = waveOpacity[Math.round(strength * 511)];
    }
    rasterContext.putImageData(waveImage, 0, 0);
    ctx.drawImage(raster, 0, h * .06, w * .75, h * .88);
    ctx.drawImage(waveGauge(wavelength, water), w * .755, h * .06, w * .225, h * .88);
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
      const size = n === 1 ? 3.4 : 1.2 + 1.1 / (1 + n / 340);
      ctx.fillRect(x + 4 + u * (width - 8), h * (.06 + v * .88), size, size);
    }
  }


  const paintSlit = canvasSurface('#slit-canvas', (ctx, w, h) => {
    const detector = stepIndex === 2 && measured;
    const left = w * (stepIndex === 2 ? .27 : .40);
    const screen = w * (stepIndex === 2 ? .47 : .75);
    const screenWidth = w * .983 - screen;
    const upper = h * (.06 + .38 * .88);
    const lower = h * (.06 + .62 * .88);
    const source = w * .115;
    const comparing = detector && count > 0;
    const lit = stepIndex < 2;

    const background = ctx.createLinearGradient(0, 0, w, h);
    background.addColorStop(0, '#0c201e');
    background.addColorStop(1, '#141b32');
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, w, h);
    for (let x = 12; x < w; x += 17) {
      for (let y = 9; y < h; y += 17) circle(ctx, x, y, .72, '#24433d');
    }
    ctx.fillStyle = lit ? '#0e2826' : '#101427';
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
      drawDots(ctx, referenceShots, Math.round(count), screen, half, h, '#c8c2ffb0');
      drawDots(ctx, slitShots, Math.round(count), screen + half, half, h, '#a3f8d4a8');
    } else if (stepIndex >= 2 && count) {
      drawDots(ctx, referenceShots, Math.round(count), screen, screenWidth, h, count < 100 ? '#efebffcf' : '#c0b4ffc0');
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
    circle(ctx, source, h / 2, 6, stepIndex >= 2 ? '#cfc6ff' : '#a0f7d3');
    circle(ctx, source, h / 2, 2, '#f1fff9');
  });


  function resetHits() {
    referenceShots = sampleShots(false, totalHits);
    slitShots = sampleShots(true, totalHits);
  }
  resetHits();

  function renderSlitCount() {
    const hits = Math.round(count);
    const label = number(hits);
    $('#slit-value').value = label;
    $('#slit-meter').value = stepIndex === 2 ? label : '';
    // Keep the thumb useful during autoplay. It represents the nearest labeled stop below the current count.
    const stop = hitStops.findLastIndex(n => n <= hits);
    slitSlider.value = stop;
    const accessibleValue = format(slitWords.hits, building ? number(hitStops[stop]) : label);
    if (slitSlider.getAttribute('aria-valuetext') !== accessibleValue) {
      slitSlider.setAttribute('aria-valuetext', accessibleValue);
    }
  }

  function renderSlit() {
    const step = slitModes[stepIndex];
    const electrons = stepIndex === 2;
    const compare = electrons && measured;
    pressed('[data-step]', stepIndex, 'step');
    $('#slit-instrument').classList.toggle('is-electron', electrons);
    $('#slit-instrument').classList.toggle('is-compare', compare);
    show('#screen-off', compare);
    show('#screen-on', compare);
    show('#screen-label', !compare);
    show('#hit-controls', electrons);
    show('#wave-controls', !electrons);
    say('#slit-mode', step.mode);
    say('#slit-title', step.title);
    say('#slit-prompt', step.prompt);
    say('#slit-caption', compare ? slitWords.comparison : step.caption);
    say('#slit-observation', compare ? slitWords.measured : step.observation);
    say('#screen-label', stepIndex === 0 ? slitWords.gauge : slitWords.screen);
    say('#slit-play', building ? slitWords.pause : count >= totalHits ? slitWords.replay : slitWords.play);
    $('#slit-add').setAttribute('aria-disabled', String(count >= totalHits));
    say('#wave-play', motion.matches ? slitWords.waveStep : wavePlaying ? slitWords.wavePause : slitWords.wavePlay);
    say('#wave-value', wavelengthNames[waveLength]);
    waveSlider.setAttribute('aria-valuetext', Lab.L(wavelengthNames[waveLength]));
    renderSlitCount();
    paintSlit();
  }

  function scheduleSlit() {
    if (slitFrame || !slitVisible || (stepIndex === 2 ? !building : !wavePlaying)) return;
    slitFrame = requestAnimationFrame(tickSlit);
  }
  function tickSlit(now) {
    slitFrame = undefined;
    const elapsed = Math.min(40, now - (lastFrame ?? now));
    lastFrame = now;
    if (stepIndex === 2) {
      count = Math.min(totalHits, count + elapsed * (.14 + .0005 * count));
      if (count >= totalHits) {
        building = false;
        renderSlit();
      }
      renderSlitCount();
    } else {
      phase = (phase + elapsed * .006) % (2 * Math.PI);
    }
    paintSlit();
    scheduleSlit();
  }
  function resumeSlit() {
    cancelAnimationFrame(slitFrame);
    slitFrame = lastFrame = undefined;
    renderSlit();
    scheduleSlit();
  }

  new IntersectionObserver(([entry]) => {
    slitVisible = entry.isIntersecting;
    resumeSlit();
  }).observe($('#slit-instrument'));
  motion.addEventListener('change', () => {
    if (motion.matches) {
      building = wavePlaying = false;
      if (count === 48) count = totalHits;
    }
    resumeSlit();
  });
  all('[data-step]').forEach(button => button.onclick = () => {
    stepIndex = Number(button.dataset.step);
    resumeSlit();
  });
  slitSlider.oninput = () => {
    building = false;
    count = hitStops[Number(slitSlider.value)];
    resumeSlit();
  };
  $('#slit-add').onclick = () => {
    if (count >= totalHits) return;
    building = false;
    count = Math.round(count) + 1;
    resumeSlit();
  };
  $('#slit-detector').onchange = event => {
    measured = event.target.checked;
    renderSlit();
  };
  $('#slit-play').onclick = () => {
    if (count >= totalHits) {
      resetHits();
      count = 1;
    }
    if (motion.matches) count = totalHits;
    else building = !building;
    resumeSlit();
  };
  waveSlider.oninput = () => {
    waveLength = Number(waveSlider.value);
    renderSlit();
  };
  $('#wave-play').onclick = () => {
    if (motion.matches) phase = (phase + .9) % (2 * Math.PI);
    else wavePlaying = !wavePlaying;
    resumeSlit();
  };


  const photonTransitions = {
    3: { nm: 656.3, color: '#ff7474', top: .46, text: pair('Step 3 to 2 makes red light at 656.3 nm.', '从第 3 级跳到第 2 级，发出波长为 656.3 纳米的红光。') },
    4: { nm: 486.1, color: '#66e8ff', top: .27, text: pair('Step 4 to 2 makes blue-green light at 486.1 nm.', '从第 4 级跳到第 2 级，发出波长为 486.1 纳米的蓝绿色光。') },
    5: { nm: 434.0, color: '#8797ff', top: .15, text: pair('Step 5 to 2 makes blue-violet light at 434.0 nm.', '从第 5 级跳到第 2 级，发出波长为 434.0 纳米的蓝紫光。') }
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

  const atomBlank = pair('Choose a drop to add a line.', '选一次跃迁，添加一条谱线。');
  const lampComplete = pair('All three spectra explored.', '已经看过三种光谱。');
  const commons = pair('Wikimedia Commons', '维基共享资源');
  remember(Object.values(photonTransitions).map(transition => transition.text), atomBlank, lampComplete,
    lamplight.map(lamp => [lamp.caption, lamp.explanation]));
  let level = 3;
  let atomMotion = [];
  let autoAtom = true;
  const litLines = new Set([3]);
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
    say('#atom-output', level ? photonTransitions[level].text : atomBlank);
    drawSpectrum($('#atom-spectrum'), [...litLines].map(n => photonTransitions[n].nm));
  }
  function emitPhoton(nextLevel) {
    autoAtom = false;
    level = nextLevel;
    const { top, color } = photonTransitions[level];
    atomMotion.forEach(animation => animation.cancel());
    photonDot.style.setProperty('--photon', color);
    $('#atom-spectrum').style.setProperty('--active-line', color);
    if (!motion.matches) {
      const offset = (top - .79) * atomDot.parentElement.clientHeight;
      const start = 'translate(-50%, calc(-50% + ' + offset + 'px))';
      const hop = atomDot.animate([{ transform: start }, { transform: start, offset: .24 }, { transform: 'translate(-50%, -50%)' }], { duration: 420, easing: 'ease-in-out' });
      const light = photonDot.animate([
        { left: '39%', top: '79%', opacity: 0 }, { left: '48%', top: '72%', opacity: 1 }, { left: '92%', top: '48%', opacity: 0 }
      ], { delay: 400, duration: 720, easing: 'ease-out' });
      atomMotion = [hop, light];
    }
    litLines.add(level);
    renderAtom();
  }
  all('[data-level]').forEach(button => button.onclick = () => emitPhoton(Number(button.dataset.level)));
  $('#atom-reset').onclick = () => {
    autoAtom = false;
    atomMotion.forEach(animation => animation.cancel());
    level = undefined;
    litLines.clear();
    $('#atom-spectrum').style.removeProperty('--active-line');
    renderAtom();
  };
  function showOnEntry(node, play) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (!motion.matches) play();
    }, { threshold: .25 });
    observer.observe(node);
  }
  showOnEntry($('#atom-stage'), () => { if (autoAtom) emitPhoton(3); });
  motion.addEventListener('change', () => {
    if (motion.matches) atomMotion.forEach(animation => animation.cancel());
  });

  let lampIndex = 0;
  const visitedLamps = new Set([0]);
  const photo = $('#lamp-photo');
  const photoCredit = $('#lamp-credit');
  function renderLamp() {
    const lamp = lamplight[lampIndex];
    const src = 'quantum/' + lamp.file;
    photo.alt = Lab.L(lamp.caption);
    if (photo.getAttribute('src') !== src) {
      photo.width = lamp.width;
      photo.height = lamp.height;
      photo.src = src;
    }
    photoCredit.href = 'https://commons.wikimedia.org/wiki/File:' + lamp.source;
    photoCredit.textContent = lamp.author + ' · ' + Lab.L(commons);
    const license = $('#lamp-license');
    license.href = lamp.license === 'CC0 1.0' ? 'https://creativecommons.org/publicdomain/zero/1.0/' : 'https://creativecommons.org/licenses/by-sa/3.0/';
    license.textContent = lamp.license;
    say('#lamp-caption', lamp.caption);
    say('#lamp-result', lamp.explanation);
    pressed('[data-lamp]', lampIndex, 'lamp');
    drawSpectrum($('#lamp-spectrum'), lamp.lines);
  }
  all('[data-lamp]').forEach(button => button.onclick = () => {
    lampIndex = Number(button.dataset.lamp);
    visitedLamps.add(lampIndex);
    renderLamp();
    if (visitedLamps.size === lamplight.length) {
      const completion = $('#lamp-complete');
      say('#lamp-complete', lampComplete);
      completion.classList.add('q-complete');
    }
  });


  const tunnelWords = {
    ready: pair('Ready to sample', '可以开始抽样'),
    ball: pair('0 / 100 through', '通过 0 / 100'),
    electron: pair('{n} / 100 through', '通过 {n} / 100'),
    width: pair('{n} pm', '{n} 皮米'),
    readyStatus: pair('The model is ready to run 100 trials.', '模型已就绪，可以试 100 次。'),
    outcome: pair('{n} of 100 electrons got through. The ball always bounced back.', '100 个电子中有 {n} 个穿过屏障。小球每次都弹了回来。'),
    noneThrough: pair('Zero got through this time. A small chance can give zero hits in 100 trials.', '这轮没有电子穿过。机会很小时，试 100 次也可能一次都碰不到。'),
    testing: pair('Sampling both tracks…', '两条跑道都在抽样……'),
    chance: pair('Model chance per electron · {n}%', '模型中单个电子的通过概率 · {n}%')
  };
  remember(Object.values(tunnelWords));
  let widthPm = 100;
  let tunnelTrials;
  let tunnelTime = .77;
  let cancelTunnel;
  let tunnelRunning = false;
  let autoTunnel = true;
  // For a square barrier with V = 2E the transmission simplifies to sech²(kappa × width).
  // For a 2 eV electron, kappa is about 7.25 inverse nanometers.
  const transmitted = (width = widthPm) => 1 / Math.cosh(7.25 * width / 1000) ** 2;
  const tunnelChance = width => fill(tunnelWords.chance, (100 * transmitted(width)).toFixed(1));
  for (let w = 100; w <= 500; w += 25) remember(fill(tunnelWords.width, w), tunnelChance(w));
  for (let n = 0; n <= 100; n++) {
    const outcome = n ? fill(tunnelWords.outcome, n) : tunnelWords.noneThrough;
    remember(fill(tunnelWords.electron, n), outcome);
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
    const usePackets = tunnelTime >= .48;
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
    const widthLabel = format(tunnelWords.width, widthPm);
    say('#tunnel-meter', fill(tunnelWords.width, widthPm));
    say('#barrier-value', fill(tunnelWords.width, widthPm));
    $('#barrier-width').setAttribute('aria-valuetext', widthLabel);
    say('#tunnel-chance', tunnelChance(widthPm));
    say('#ball-count', done ? tunnelWords.ball : tunnelWords.ready);
    say('#electron-count', done ? fill(tunnelWords.electron, tunnelTrials) : tunnelWords.ready);
    say('#tunnel-result', done
      ? (tunnelTrials ? fill(tunnelWords.outcome, tunnelTrials) : tunnelWords.noneThrough)
      : (tunnelRunning ? tunnelWords.testing : tunnelWords.readyStatus));
    $('#tunnel-run').setAttribute('aria-disabled', String(tunnelRunning));
  }
  function setBarrier(width) {
    autoTunnel = false;
    cancelTunnel?.();
    widthPm = width;
    tunnelTrials = undefined;
    tunnelTime = .77;
    tunnelRunning = false;
    $('#barrier-width').value = width;
    renderTunnel();
    paintTunnel();
  }
  $('#barrier-width').oninput = event => setBarrier(Number(event.target.value));
  $('#tunnel-reset').onclick = () => setBarrier(100);
  $('#tunnel-run').onclick = runTunnel;
  function runTunnel() {
    if (tunnelRunning) return;
    autoTunnel = false;
    tunnelRunning = true;
    tunnelTrials = undefined;
    tunnelTime = 0;
    renderTunnel();
    paintTunnel();
    cancelTunnel = runAnimation(1300, paintTunnel, progress => {
      tunnelTime = progress * .92;
    }, () => {
      tunnelRunning = false;
      const chance = transmitted();
      tunnelTrials = 0;
      for (let trial = 0; trial < 100; trial++) {
        if (Math.random() < chance) tunnelTrials++;
      }
      renderTunnel();
      paintTunnel();
    });
  }
  showOnEntry($('.q-tunnel-display'), () => { if (autoTunnel) runTunnel(); });


  const deviceArt = [
    '<path d="M-30 179 Q188 65 449 178 V220 H-30Z" fill="#153e35" stroke="#77ab97" stroke-width="2"/><path d="M-8 204 Q182 88 445 204" fill="none" stroke="#32675c" stroke-width="2" stroke-dasharray="4 8"/><g transform="translate(134 58) rotate(-14)" stroke="#aca8ee" stroke-width="2" fill="#3b4276"><rect x="-56" y="-10" width="41" height="20" rx="4"/><rect x="15" y="-10" width="41" height="20" rx="4"/><path d="M-43-9v18m14-18v18m58-18v18m14-18v18" stroke="#958ed8"/><rect x="-15" y="-15" width="30" height="30" rx="7" fill="#cec4ff"/><path d="M-8 17q8 12 16 0" fill="none"/></g><path class="signal pulse" d="M148 76L266 140" stroke="#a2f6d7" stroke-width="3" stroke-linecap="round" stroke-dasharray="5 9"/><g transform="translate(275 146)" stroke="#c4ebd9" stroke-width="3" fill="none"><path d="M-16-16Q-18 1 3 0m-1 0-8 16M-16 16H5"/><circle class="signal" cx="-8" cy="-8" r="14" stroke="#a2f6d7"/></g>',
    '<rect x="121" y="32" width="178" height="125" rx="24" fill="#183632" stroke="#64958a" stroke-width="2"/><g fill="#284640"><rect x="147" y="55" width="36" height="79" rx="9"/><rect x="192" y="55" width="36" height="79" rx="9"/><rect x="237" y="55" width="36" height="79" rx="9"/></g><g class="signal"><rect x="149" y="57" width="32" height="75" rx="8" fill="#ff8e96"/><rect x="194" y="57" width="32" height="75" rx="8" fill="#94fdb1"/><rect x="239" y="57" width="32" height="75" rx="8" fill="#96b4ff"/></g>',
    '<rect x="51" y="78" width="95" height="37" rx="10" fill="#544985" stroke="#bfb3ff" stroke-width="2"/><path d="M132 80v33" stroke="#d8cffd" stroke-width="5"/><rect x="279" y="50" width="92" height="93" rx="14" fill="#a6c2b9"/><path d="M296 68v57m9-57v57m14-57v57m8-57v57m12-57v57m12-57v57" stroke="#152c2a" stroke-width="4"/><path class="signal pulse" d="M145 97H349" stroke="#ff9ea6" stroke-width="4" stroke-dasharray="12 3" stroke-linecap="round"/>',
    '<rect x="135" y="23" width="150" height="142" rx="32" fill="#3a5b55" stroke="#9dc2b4" stroke-width="2"/><ellipse cx="210" cy="94" rx="49" ry="50" fill="#0d2220" stroke="#7faaa0" stroke-width="4"/><rect x="67" y="110" width="194" height="13" rx="6" fill="#89aa9f"/><path d="M135 107h69m56 20h-102" stroke="#d5eee6" stroke-width="4" stroke-linecap="round"/><circle cx="217" cy="104" r="8" fill="#bab6eb"/><g class="signal" fill="none" stroke="#a3f5d7" stroke-width="2"><ellipse cx="207" cy="85" rx="29" ry="20"/><ellipse cx="207" cy="85" rx="41" ry="30"/></g>',
    '<rect x="150" y="40" width="120" height="112" rx="19" fill="#2e4d45" stroke="#8cb7ab" stroke-width="2"/><rect x="177" y="64" width="66" height="64" rx="12" fill="#4e4677" stroke="#b4a8e9" stroke-width="2"/><g stroke="#7bb0a1" fill="none" stroke-width="3"><path d="M66 65h63l22 12m-89 19h88m-84 34h63l22-12m118-41 22-12h63m-84 31h88m-89 22 22 12h63"/></g><g class="signal"><circle cx="195" cy="82" r="5" fill="#bcb1ff"/><circle cx="225" cy="82" r="5" fill="#bcb1ff"/><circle cx="195" cy="111" r="5" fill="#aaf8d4"/><circle cx="225" cy="111" r="5" fill="#aaf8d4"/><path class="pulse" d="M69 96h101m80 0h102" stroke="#aaf8d4" stroke-width="4" stroke-dasharray="6 8"/></g>'
  ];
  const devices = [
    {
      mode: pair('Micius satellite', '墨子号卫星'),
      title: pair('Send a light pulse', '发出光脉冲'),
      prompt: pair('Send a pulse from the satellite to the station on Earth.', '从卫星向地面站发出一道光脉冲。'),
      caption: pair('Follow the dashed link from the satellite to the ground station.', '沿虚线看，从卫星一直到地面站。'),
      labels: [pair('Satellite','卫星'), pair('Light link','光链路'), pair('Ground station','地面站')],
      button: pair('Send pulse', '发送脉冲'),
      ready: pair('This sketch shows one pulse in a link that reached up to 1,200 km.', '图中画出星地链路上的一次脉冲。实验最远达到 1,200 千米。'),
      active: pair('The ground station receives light. Many signals help the teams share a key.', '地面站接收光信号。实验团队用许多这样的信号共享密钥。')
    },
    {
      mode: pair('An LED pixel', '一个 LED 像素'),
      title: pair('Mix three lights', '把三种光混合'),
      prompt: pair('Turn one light down. Watch the circle change as the three lights add together.', '调低一路光。留意三路光混合后，圆形光斑怎样变化。'),
      caption: pair('Three light bars feed the round color sample. The sliders show each level in numbers.', '三条光带合成右边的圆形光斑。滑块用数字显示每路光的强度。'),
      labels: [pair('Light bars','光带'), pair('Add together','光相加'), pair('Mixed light','混合光')]
    },
    {
      mode: pair('Barcode laser', '条形码激光器'),
      title: pair('Light up a barcode', '照亮条形码'),
      prompt: pair('Fire the model laser. Follow the beam to the stripes.', '打开模型中的激光器。看光束照到条形码上。'),
      caption: pair('Follow the beam from the laser on the left to the stripes on the right.', '顺着光束看，从左边的激光器到右边的条形码。'),
      labels: [pair('Laser','激光器'), pair('Light beam','光束'), pair('Barcode','条形码')],
      button: pair('Pulse laser', '发出激光脉冲'),
      ready: pair('One photon can trigger the emission of another in step with it.', '一个光子能触发另一个光子的发射，两者的光波步调一致。'),
      active: pair('The beam lights the barcode. A reader can detect the reflected light.', '光束照亮条形码。读码器可以探测反射回来的光。')
    },
    {
      mode: pair('MRI scanner', '磁共振扫描仪'),
      title: pair('Send a radio pulse', '发出无线电脉冲'),
      prompt: pair('Pulse the scanner. Watch the rings around the body inside it.', '启动扫描脉冲。留意扫描仪里身体周围的圆环。'),
      caption: pair('The rings mark the signal returning from hydrogen nuclei inside the body.', '圆环表示人体内氢原子核产生的信号。'),
      labels: [pair('Body','人体'), pair('Magnet','磁体'), pair('Signal','信号')],
      button: pair('Pulse scanner', '启动扫描脉冲'),
      ready: pair('Hydrogen nuclei respond to the magnet and radio waves.', '氢原子核会受到磁场与无线电波的影响。'),
      active: pair('The body produces a signal. A computer uses many signals to build an image.', '人体产生信号。计算机用许多这样的信号生成图像。')
    },
    {
      mode: pair('Quantum chip', '量子芯片'),
      title: pair('Pulse a quantum chip', '向量子芯片发送脉冲'),
      prompt: pair('Send a control pulse. Follow the lines toward the four dots.', '发送控制脉冲。沿着线路看向芯片上的四个点。'),
      caption: pair('The dots represent qubits. A control signal changes their quantum state.', '圆点表示量子比特。控制信号会改变它们的量子状态。'),
      labels: [pair('Control lines','控制线路'), pair('Qubits','量子比特'), pair('Readout lines','读取线路')],
      button: pair('Send control pulse', '发送控制脉冲'),
      ready: pair('A qubit is a quantum bit. The sketch shows four.', '量子比特是量子计算的信息单位。图中画了四个。'),
      active: pair('The control changes the qubits. Interference changes which results are likely.', '控制信号改变量子比特。干涉会改变各个结果出现的概率。')
    }
  ];
  const rgbWords = {
    white: pair('All three lights at full strength make white in this model.', '在这个模型里，三路光都最强时合成白光。'),
    black: pair('All three lights are off. The sample is dark.', '三路光都关了。光斑变暗了。'),
    gray: pair('The three lights are equal. A lower setting makes a darker gray.', '三路光一样强。一起调低时，合成的灰色更暗。'),
    mixed: pair('The circle shows the three settings added together.', '圆形光斑显示三路光混合后的效果。')
  };
  remember(devices.map(Object.values), Object.values(rgbWords));
  let device = 1;
  let activated = false;
  const art = $('#tech-art');
  const colorSliders = all('[data-channel]');
  function renderPixel() {
    const values = colorSliders.map(input => {
      const value = Number(input.value);
      $('#value-' + input.dataset.channel).value = value + '%';
      input.setAttribute('aria-valuetext', value + '%');
      art.querySelector('.pixel-' + input.dataset.channel).style.opacity = value / 100;
      return value;
    });
    const [r, g, b] = values;
    art.querySelector('.pixel-mix').setAttribute('fill', 'rgb(' + values.map(n => Math.round(255 * n / 100)).join(',') + ')');
    say('#tech-result', r === g && g === b
      ? (r === 100 ? rgbWords.white : r === 0 ? rgbWords.black : rgbWords.gray)
      : rgbWords.mixed);
  }
  function renderTech() {
    const item = devices[device];
    const pixel = device === 1;
    pressed('[data-device]', device, 'device');
    say('#tech-mode', item.mode);
    say('#tech-title', item.title);
    say('#tech-prompt', item.prompt);
    say('#tech-caption', item.caption);
    item.labels.forEach((label, i) => say('#tech-label-' + 'abc'[i], label));
    show('#rgb-controls', pixel);
    show('#tech-activate', !pixel);
    if (art.dataset.device !== String(device)) {
      art.dataset.device = device;
      const mix = pixel ? '<circle cx="342" cy="95" r="24" fill="#101f22" stroke="#84a5ad" stroke-width="2"/><path d="M307 95h7" stroke="#84a5ad" stroke-width="2"/><circle class="pixel-mix" cx="342" cy="95" r="18" fill="#fff"/>' : '';
      art.innerHTML = '<svg viewBox="0 0 420 190" aria-hidden="true" focusable="false">' + deviceArt[device] + mix + '</svg>';
      if (pixel) {
        [...art.querySelectorAll('.signal rect')].forEach((rect, i) => rect.classList.add('pixel-' + colorSliders[i].dataset.channel));
      }
    }
    art.classList.toggle('is-on', pixel || activated);
    if (pixel) renderPixel();
    else {
      say('#tech-activate', item.button);
      say('#tech-result', activated ? item.active : item.ready);
    }
  }
  all('[data-device]').forEach(button => button.onclick = () => {
    device = Number(button.dataset.device);
    activated = false;
    renderTech();
  });
  colorSliders.forEach(input => input.oninput = renderPixel);
  $('#tech-activate').onclick = () => {
    art.classList.remove('is-on');
    // Restart the signal animation on repeated presses.
    void art.offsetWidth;
    activated = true;
    renderTech();
  };


  const filmWords = {
    play: pair('Play film', '播放影片'), pause: pair('Pause', '暂停'), replay: pair('Replay film', '重播影片'),
    position: pair('{n} seconds', '{n} 秒')
  };
  remember(filmWords.play, filmWords.pause, filmWords.replay);
  const film = $('#electron-video');
  const filmSeek = $('#film-seek');
  const filmSource = film.querySelector('source');
  let filmPreparation;
  function prepareFilm() {
    // Buffer this short clip for scrubbing, including on static servers that lack byte-range requests.
    filmPreparation ??= fetch(filmSource.src).then(response => {
      if (!response.ok) throw new Error('Film download failed');
      return response.blob();
    }).then(blob => {
      const url = URL.createObjectURL(blob);
      film.src = url;
      window.addEventListener('pagehide', event => {
        if (!event.persisted) URL.revokeObjectURL(url);
      });
    }).catch(() => film.load());
    return filmPreparation;
  }
  const filmObserver = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    filmObserver.disconnect();
    prepareFilm();
  }, { rootMargin: '250px' });
  filmObserver.observe(film);
  const filmClock = position => Math.floor(position / 60) + ':' + String(position % 60).padStart(2, '0');
  function renderFilm() {
    const duration = Number.isFinite(film.duration) ? Math.ceil(film.duration) : 0;
    const position = film.ended || film.currentTime === film.duration
      ? duration : Math.floor(film.currentTime);
    say('#film-play', film.ended ? filmWords.replay : film.paused ? filmWords.play : filmWords.pause);
    filmSeek.max = duration || 1;
    filmSeek.value = position;
    filmSeek.disabled = !duration || Boolean(film.error);
    filmSeek.setAttribute('aria-valuetext', format(filmWords.position, position));
    $('#film-time').textContent = filmClock(position);
  }
  function filmFailed() {
    if (film.src.startsWith('blob:')) {
      URL.revokeObjectURL(film.src);
      film.removeAttribute('src');
      film.load();
      return;
    }
    show('#film-error', true);
    renderFilm();
  }
  $('#film-play').onclick = async () => {
    if (!film.paused) film.pause();
    else {
      await prepareFilm();
      film.play().catch(error => { if (error.name !== 'AbortError') filmFailed(); });
    }
  };
  filmSeek.oninput = () => { film.currentTime = Math.min(film.duration, Number(filmSeek.value)); };
  ['loadedmetadata', 'timeupdate', 'play', 'pause', 'ended'].forEach(event => film.addEventListener(event, renderFilm));
  film.addEventListener('playing', () => show('#film-error', false));
  film.addEventListener('error', filmFailed);
  filmSource.addEventListener('error', filmFailed);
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


  function readable(node) {
    const clone = node.cloneNode(true);
    clone.querySelectorAll('rt,rp,.py,[aria-hidden="true"],[data-noread],[hidden],input,svg,canvas').forEach(item => item.remove());
    return clone.textContent.replace(/\s+/g, ' ').trim();
  }
  function listenUnits(id) {
    const element = document.getElementById(id);
    if (!element || !element.getClientRects().length || element.closest('[data-noread]')) return [];
    if (element.matches('#quiz-question, #quiz-feedback, #quiz-why')) return [element];
    if (!element.matches('div, article, figure')) return [element];
    return [...element.querySelectorAll('h3, p, figcaption, button, output, span[data-zh], #tech-labels > span')];
  }

  all('[data-listen]').forEach(button => {
    button.onclick = () => {
      const clips = button.dataset.listen.split(' ').flatMap(listenUnits)
        .filter(node => node.getClientRects().length && !node.closest('[data-noread]'))
        .flatMap(node => Lab.paragraphClips(readable(node), Lab.lang)).filter(Boolean);
      const lang = Lab.lang;
      function playClip(i, ok) {
        if (ok === false || !clips[i]) return;
        Lab.speak(clips[i], { lang, inner: i < clips.length - 1, onend: next => playClip(i + 1, next) });
      }
      playClip(0, true);
    };
  });

  if (Lab.collectAll) {
    for (let n = 0; n <= 92; n++) remember(fill(filmWords.position, n));
    for (let n = 0; n <= 100; n += 10) remember(pair(n + '%', n + '%'));
    const staticCopy = all('main [data-zh], main [data-label]').filter(node => !node.closest('[data-noread]'))
      .map(node => pair(
        (node.dataset.en ?? (node.dataset.label ? node.getAttribute('aria-label') : readable(node))).trim(),
        node.dataset.zh ?? node.dataset.label
      ));
    const sectionNames = all('[data-nav]').map(node => pair(node.dataset.nav, node.dataset.navZh));
    Lab.registerPool([...pool, ...staticCopy, ...sectionNames].flatMap(words => [
      [words.en, 'en'], [words.zh, 'zh']
    ]).filter(([value]) => value && !value.includes('{n}')));
  }

  Lab.onLang(() => {
    renderBreadcrumb();
    setGroupLabels();
    renderSlit();
    renderAtom();
    renderLamp();
    if (visitedLamps.size === lamplight.length) say('#lamp-complete', lampComplete);
    renderTunnel();
    paintTunnel();
    renderTech();
    renderFilm();
  });
  if (document.documentElement.classList.contains('q-initializing')) {
    window.LabPinyin?.refresh();
    document.documentElement.classList.remove('q-initializing');
  }
})();
