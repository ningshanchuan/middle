(() => {
  'use strict';

  const o = (en, zh) => ({ en, zh });
  const { $, L } = Lab;
  const bins = window.fossilBins;
  const boundary = window.fossilBoundary;
  const boundaryIndex = bins.findIndex(([, end]) => end === boundary);
  const format = (text, values) => ({
    en: text.en.replace(/\{(\w+)\}/g, (_, key) => values[key]),
    zh: text.zh.replace(/\{(\w+)\}/g, (_, key) => values[key])
  });
  const put = (id, text) => {
    const el = $(id);
    const next = L(text);
    if (el.textContent !== next) el.textContent = next;
  };
  const midpoint = ([start, end]) => (start + end) / 2;
  const ranges = {
    close: { older: 260, younger: 244, step: .05, richTop: 700, ticks: [260, 256, 252, 248, 244] },
    wide: { older: 300, younger: 220, step: .05, richTop: 1000, ticks: [300, 280, 260, 240, 220] },
    full: { older: 542, younger: 0, step: .1, richTop: 4500, ticks: [542, 400, 250, 100, 0] }
  };
  const replayStart = midpoint(bins[boundaryIndex]);
  const replayEnd = midpoint(bins[boundaryIndex + 1]);
  const labels = {
    range: o('{older}–{younger} Ma', '距今 {older}–{younger} 百万年'),
    richness: o('About {n} genera', '约 {n} 个属'),
    intensity: o('{n}% of genera last recorded here', '{n}% 的属最后一次见于该时段'),
    noIntensity: o('No estimate in this interval', '这一时段没有估计值'),
    before: o('Before the boundary', '界线之前'),
    after: o('After the boundary', '界线之后'),
    last: o('Last Permian interval', '二叠纪最后时段'),
    first: o('First Triassic interval', '三叠纪最初时段'),
    pause: o('Pause animation', '暂停动画'),
    play: o('Resume animation', '继续动画'),
    crossing: o('Replay the crossing', '重播大灭绝'),
    otherSide: o('Show the other side', '切换到界线另一侧'),
    older: o('Move to the older interval', '移到较早的时段'),
    younger: o('Move to the younger interval', '移到较晚的时段'),
    ageAxis: o('Age (Ma)', '距今（百万年）'),
    tally: o('{finds} finds · {groups} distinct groups', '{finds} 条化石记录 · {groups} 个不同类群'),
    overlay: o('The dashed line models a sampling gap near 280 Ma. You found {groups} of 5 groups. Fewer groups make the gap deeper.',
      '虚线模拟距今约 2.8 亿年的采样缺口。五个类群中，你采到了 {groups} 个。采到的类群越少，缺口越深。'),
    overlayComplete: o('All five groups were found. The dashed simulation now follows the published solid line.', '五个类群都找到了。模拟的虚线现在与原数据的实线重合。'),
    overlayOutside: o('The simulated gap is near 280 Ma. Switch to the wider view to see it.', '采样缺口模拟在距今约 2.8 亿年处。切换到较宽的时间范围即可查看。'),
    complete: o('★ All five groups found', '★ 五个类群都找到了'),
    reading: o('{rock}. {rich}. {intensity}.', '{rock}。{rich}。{intensity}。'),
    effort: o('{n} of 6 samples collected', '已取 {n} 份，共 6 份'),
    exposed: o('Sample {n}, uncovered: {shapes}', '样本 {n} 已打开：{shapes}'),
    covered: o('Sample {n}, covered. Uncover up to this sample.', '样本 {n} 未打开。打开到这份样本。'),
    zoom: o('{n} times magnification', '放大 {n} 倍')
  };
  const samples = [
    ['spiral', 'trilobite'],
    ['spiral', 'trilobite'],
    ['shell', 'spiral'],
    ['crinoid', 'shell'],
    ['crinoid', 'spiral'],
    ['coral', 'shell']
  ];
  const ink = {
    spiral: '#ebc28a', trilobite: '#a7dbc3', shell: '#f0d09e', crinoid: '#b7daca', coral: '#f5aa8c'
  };
  const shapeNames = {
    spiral: o('coil', '旋壳'), trilobite: o('trilobite', '三叶虫'), shell: o('fan shell', '扇形壳'),
    crinoid: o('sea lily', '海百合'), coral: o('coral', '珊瑚')
  };
  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const ageInput = $('#age');
  const overlay = $('#overlay');
  const effort = $('#effort');
  const rangeButtons = Lab.$$('[data-range]');
  const picks = Lab.$$('[data-pick]');
  let mode = 'close';
  let age = replayStart;
  let playing = !reduced.matches;
  let tourTime = 0;
  let tourActive = playing;
  let phase = 0;
  let visible = true;
  let lastTick = 0;
  let frame = 0;
  let currentIndex = -1;
  let gapFraction = 0;
  let colors;
  let seaBackdrop;

  function ageIndex(time) {
    return Math.max(0, bins.findIndex(([, end], i) => time > end || i === bins.length - 1));
  }

  function period(index) {
    if (index === boundaryIndex) return labels.last;
    if (index === boundaryIndex + 1) return labels.first;
    return index < boundaryIndex ? labels.before : labels.after;
  }

  function intervalTexts(index) {
    const [older, younger, genera, intensity] = bins[index];
    const range = format(labels.range, { older: +older.toFixed(2), younger: +younger.toFixed(2) });
    const era = period(index);
    const rock = o(`${range.en} · ${era.en}`, `${range.zh} · ${era.zh}`);
    const rich = format(labels.richness, { n: Math.round(genera) });
    const loss = intensity === null ? labels.noIntensity : format(labels.intensity, { n: +intensity.toFixed(1) });
    const reading = Object.fromEntries(['en', 'zh'].map(lang => [
      lang, format(labels.reading, { rock: rock[lang], rich: rich[lang], intensity: loss[lang] })[lang]
    ]));
    return { range, era, rock, rich, loss, reading };
  }

  function updateReadout(force = false) {
    ageInput.value = ranges[mode].older - age;
    const index = ageIndex(age);
    if (!force && index === currentIndex) return;
    currentIndex = index;
    const { range, era, rock, rich, loss, reading } = intervalTexts(index);
    ageInput.setAttribute('aria-valuetext', L(reading));
    $('#older').setAttribute('aria-disabled', index === ageIndex(ranges[mode].older));
    $('#younger').setAttribute('aria-disabled', index === ageIndex(ranges[mode].younger));
    picks.forEach((button, offset) => button.setAttribute('aria-pressed', index === boundaryIndex + offset));
    put('#sea-age', range);
    put('#sea-period', era);
    put('#rock-note', rock);
    put('#richness-value', rich);
    put('#intensity-value', loss);
  }

  function setAge(value, announce = false) {
    age = clamp(value, ranges[mode].younger, ranges[mode].older);
    updateReadout();
    drawPlots();
    if (!playing) drawSea();
    if (announce) put('#selection-status', intervalTexts(currentIndex).reading);
  }

  function syncMode() {
    const { older, younger, step } = ranges[mode];
    ageInput.max = older - younger;
    ageInput.step = step;
    rangeButtons.forEach(button => button.setAttribute('aria-pressed', button.dataset.range === mode));
  }

  function selectMode(next) {
    pauseTour();
    mode = next;
    syncMode();
    const { older, younger } = ranges[mode];
    setAge(age > older || age < younger ? replayStart : age, true);
    updateReadout(true);
    updateOverlayNote();
  }

  function jumpTo(index) {
    pauseTour();
    setAge(midpoint(bins[index]), true);
  }

  function fitCanvas(canvas) {
    const { width, height } = canvas.getBoundingClientRect();
    const ratio = Math.min(2, devicePixelRatio || 1);
    const pixelWidth = Math.round(width * ratio);
    const pixelHeight = Math.round(height * ratio);
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    return { ctx, width, height };
  }

  function refreshPalette() {
    const style = getComputedStyle($('.fossil-lesson'));
    const prop = key => style.getPropertyValue(key).trim();
    colors = {
      jade: prop('--jade'), copper: prop('--copper'), ink: prop('--ink-2'),
      outline: prop('--outline'), fill: prop('--mist'), surface: prop('--surface')
    };
    drawPlots();
  }

  function plotGeometry(width, height) {
    return { left: 47, right: width - 23, top: 9, bottom: height - 48 };
  }

  function drawPlot(canvas, abundance) {
    const { ctx, width, height } = fitCanvas(canvas);
    if (!width || !height) return;
    const { left, right, top, bottom } = plotGeometry(width, height);
    const { older, younger, richTop, ticks } = ranges[mode];
    const timeX = time => left + (older - time) / (older - younger) * (right - left);
    const valueY = value => bottom - (bottom - top) * value / (abundance ? richTop : 60);
    const yTicks = abundance ? [0, richTop / 2, richTop] : [0, 20, 40, 60];

    ctx.clearRect(0, 0, width, height);
    ctx.font = '14px Nunito, "Microsoft YaHei", sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'right';
    for (const value of yTicks) {
      const y = valueY(value);
      ctx.fillStyle = colors.ink;
      ctx.fillText(abundance ? Math.round(value) : value + '%', left - 6, Math.max(10, y));
      ctx.fillStyle = colors.outline;
      ctx.fillRect(left, y, right - left, 1);
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(left - 1, top - 1, right - left + 2, bottom - top + 2);
    ctx.clip();
    const chosen = bins[currentIndex];
    if (chosen) {
      ctx.fillStyle = colors.fill;
      ctx.fillRect(timeX(chosen[0]), top, Math.max(2, timeX(chosen[1]) - timeX(chosen[0])), bottom - top);
    }
    const windowBins = bins.filter(([start, end]) => end < older && start > younger);
    if (abundance) {
      const trace = simulated => {
        ctx.beginPath();
        windowBins.forEach(([start, end, count], i) => {
          const distance = (start + end) / 2 - 280;
          const value = simulated ? count * (1 - gapFraction * Math.exp(-.5 * (distance / 7) ** 2)) : count;
          const y = valueY(value);
          if (i === 0) ctx.moveTo(timeX(start), y);
          else ctx.lineTo(timeX(start), y);
          ctx.lineTo(timeX(end), y);
        });
      };
      trace(false);
      ctx.strokeStyle = colors.jade;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      if (overlay.checked && mode !== 'close') {
        trace(true);
        ctx.strokeStyle = colors.copper;
        ctx.lineWidth = 1.7;
        ctx.setLineDash([5, 5]);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = colors.copper;
      for (const [start, end, , loss] of windowBins) {
        if (loss === null) continue;
        const x = timeX(start);
        const y = valueY(loss);
        ctx.globalAlpha = start === chosen?.[0] ? 1 : .62;
        const span = timeX(end) - x;
        const inset = Math.min(1, span * .18);
        ctx.fillRect(x + inset / 2, y, Math.max(.6, span - inset), bottom - y);
      }
      ctx.globalAlpha = 1;
    }
    ctx.setLineDash([2, 4]);
    ctx.strokeStyle = colors.copper;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(timeX(boundary), top);
    ctx.lineTo(timeX(boundary), bottom);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = colors.ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(timeX(age), top);
    ctx.lineTo(timeX(age), bottom);
    ctx.stroke();
    if (chosen && (abundance || chosen[3] !== null)) {
      ctx.fillStyle = abundance ? colors.jade : colors.copper;
      ctx.strokeStyle = colors.surface;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(timeX(age), valueY(chosen[abundance ? 2 : 3]), 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = colors.ink;
    ctx.textAlign = 'center';
    ticks.forEach(time => ctx.fillText(time, timeX(time), bottom + 15));
    ctx.fillText(L(labels.ageAxis), (left + right) / 2, bottom + 35);
  }

  function drawPlots() {
    if (!colors) return;
    drawPlot($('#richness'), true);
    drawPlot($('#intensity'), false);
  }

  function fossil(ctx, kind, x, y, radius, rotation = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.scale(radius, radius);
    ctx.strokeStyle = ink[kind];
    ctx.fillStyle = ink[kind];
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.lineWidth = .062;
    ctx.beginPath();
    if (kind === 'trilobite') {
      ctx.ellipse(0, 0, .55, .95, 0, 0, Math.PI * 2);
      ctx.moveTo(-.48, -.48);
      ctx.quadraticCurveTo(0, -.85, .48, -.48);
      for (let j = -3; j <= 3; j++) {
        const y = j * .19 + .1;
        const span = .52 - Math.max(0, y) * .25;
        ctx.moveTo(-span, y);
        ctx.quadraticCurveTo(0, y + .19, span, y);
      }
      for (const side of [-1, 1]) {
        ctx.moveTo(side * .19, -.55);
        ctx.quadraticCurveTo(side * .22, .1, side * .09, .84);
      }
    } else if (kind === 'spiral') {
      ctx.ellipse(0, 0, .91, .82, 0, 0, Math.PI * 2);
      for (let j = 0; j <= 100; j++) {
        const a = j * .14;
        const r = .045 + j * .0085;
        const px = Math.cos(a) * r, py = Math.sin(a) * r * .9;
        if (j === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      for (let j = 0; j < 12; j++) {
        const a = j * Math.PI / 6;
        ctx.moveTo(Math.cos(a) * .66, Math.sin(a) * .59);
        ctx.lineTo(Math.cos(a) * .89, Math.sin(a) * .8);
      }
    } else if (kind === 'shell') {
      ctx.moveTo(0, .64);
      ctx.bezierCurveTo(-1.23, -.38, -.78, -1, 0, -.7);
      ctx.bezierCurveTo(.78, -1, 1.23, -.38, 0, .64);
      for (let j = -3; j <= 3; j++) {
        ctx.moveTo(0, .58);
        ctx.quadraticCurveTo(j * .18, -.18, j * .25, -.61 + Math.abs(j) * .08);
      }
      ctx.moveTo(-.57, .04);
      ctx.quadraticCurveTo(0, -.2, .57, .04);
    } else if (kind === 'crinoid') {
      ctx.moveTo(.34, .88);
      ctx.quadraticCurveTo(-.27, .45, 0, -.15);
      for (let j = -2; j <= 2; j++) {
        ctx.moveTo(0, -.08);
        ctx.quadraticCurveTo(j * .3, -.17, j * .32, -.88 + Math.abs(j) * .11);
        ctx.moveTo(j * .2, -.34);
        ctx.lineTo(j * .3 + .14, -.54);
      }
    } else {
      ctx.moveTo(-.37, .78);
      ctx.quadraticCurveTo(.14, .46, .59, -.33);
      ctx.ellipse(.21, -.38, .56, .42, -.27, 0, Math.PI * 2);
      for (let j = 0; j < 8; j++) {
        const a = j * Math.PI / 4;
        ctx.moveTo(.21, -.38);
        ctx.lineTo(.21 + Math.cos(a) * .49, -.38 + Math.sin(a) * .37);
      }
    }
    ctx.stroke();
    ctx.restore();
  }

  const drift = Array.from({ length: 38 }, (_, i) => ({
    x: ((i * 109 + 41) % 997) / 997,
    y: ((i * 181 + 79) % 977) / 977,
    size: 8 + ((i * 23) % 30),
    rotation: i * 2.4,
    kind: Object.keys(ink)[i % 5]
  }));

  function paintSeabed({ ctx, width, height }) {
    const seam = width * .60;
    const sea = ctx.createLinearGradient(0, 0, width, height);
    sea.addColorStop(0, '#113c37');
    sea.addColorStop(.59, '#14483e');
    sea.addColorStop(1, '#151f20');
    ctx.fillStyle = sea;
    ctx.fillRect(0, 0, width, height);

    const glow = ctx.createRadialGradient(seam, height * .38, 0, seam, height * .38, height * .73);
    glow.addColorStop(0, 'rgba(246,180,104,.39)');
    glow.addColorStop(1, 'rgba(203,150,90,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
    for (let layer = 0; layer < 12; layer++) {
      const base = height * (.38 + layer * .062);
      ctx.beginPath();
      for (let x = 0; x <= width + 12; x += 12) {
        const y = base + 9 * Math.sin(x * .011 + layer * .19) + 6 * Math.sin(x * .022 + layer * .25);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineTo(width + 12, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fillStyle = layer % 3 === 0 ? 'rgba(163,151,102,.13)' : 'rgba(11,34,28,.18)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(199,193,147,.15)';
      ctx.lineWidth = .8;
      ctx.stroke();
    }
    for (let i = 0; i < 240; i++) {
      const x = ((i * 131) % 1637) / 1637 * width;
      const y = ((i * 227) % 929) / 929 * height;
      ctx.fillStyle = i % 3 ? 'rgba(224,226,183,.14)' : 'rgba(9,25,25,.34)';
      ctx.fillRect(x, y, i % 3 ? 1 : 2, i % 3 ? 1 : 2);
    }

    ctx.save();
    ctx.strokeStyle = '#ffce88';
    ctx.lineWidth = 2;
    ctx.shadowBlur = 12;
    ctx.shadowColor = '#f4b965';
    ctx.beginPath();
    ctx.moveTo(seam + 9, 0);
    ctx.lineTo(seam - 1, height * .31);
    ctx.lineTo(seam + 2, height * .49);
    ctx.lineTo(seam - 11, height * .74);
    ctx.lineTo(seam - 15, height);
    ctx.stroke();
    ctx.restore();
  }

  function drawSea() {
    const canvas = $('#sea');
    const { ctx, width, height } = fitCanvas(canvas);
    if (!width || !height) return;
    if (!seaBackdrop || seaBackdrop.width !== canvas.width || seaBackdrop.height !== canvas.height) {
      seaBackdrop = document.createElement('canvas');
      seaBackdrop.width = canvas.width;
      seaBackdrop.height = canvas.height;
      const background = seaBackdrop.getContext('2d');
      background.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
      paintSeabed({ ctx: background, width, height });
    }
    ctx.drawImage(seaBackdrop, 0, 0, width, height);

    const crossed = clamp((boundary + .4 - age) / .65, 0, 1);
    const density = 1 - crossed * .37;
    for (const [i, piece] of drift.entries()) {
      const x = ((piece.x + phase * (.011 + i % 4 * .003)) % 1.16 - .08) * width;
      const y = height * (.43 + .47 * piece.y) + Math.sin(phase * .9 + i) * 6;
      if (width < 500 && i > 23) continue;
      const visibility = piece.kind === 'trilobite' ? 1 - crossed : density;
      ctx.globalAlpha = (.32 + .11 * (1 - piece.y)) * visibility;
      fossil(ctx, piece.kind, x, y, piece.size * (width < 500 ? .76 : 1), piece.rotation + .09 * phase);
    }
    ctx.globalAlpha = 1;

    const radius = Math.min(width * .15, height * .27);
    const y = height * .55 + Math.sin(phase * .72) * 5;
    for (const { kind, x, opacity, rotation } of [
      { kind: 'trilobite', x: width * .35 + width * .16 * crossed, opacity: 1 - crossed, rotation: -.28 },
      { kind: 'spiral', x: width * .76 + width * .05 * crossed, opacity: .82 - crossed * .13, rotation: .25 }
    ]) {
      if (!opacity) continue;
      ctx.globalAlpha = opacity * .24;
      ctx.fillStyle = '#172f2a';
      ctx.beginPath();
      ctx.ellipse(x, y, radius * 1.32, radius * 1.12, -.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = opacity;
      ctx.shadowColor = ink[kind];
      ctx.shadowBlur = 10;
      fossil(ctx, kind, x, y, radius, rotation);
      ctx.shadowBlur = 0;
    }
    ctx.globalAlpha = 1;
  }

  function requestFrame() {
    if (!frame && playing && visible && !document.hidden) frame = requestAnimationFrame(animate);
  }

  function animate(now) {
    frame = 0;
    if (!playing || !visible || document.hidden) {
      lastTick = 0;
      return;
    }
    const elapsed = lastTick ? Math.min(.05, (now - lastTick) / 1000) : 0;
    lastTick = now;
    phase += elapsed;
    if (tourActive) {
      tourTime += elapsed;
      if (tourTime > 1) {
        const progress = clamp((tourTime - 1) / 5, 0, 1);
        const eased = progress * progress * (3 - 2 * progress);
        setAge(replayStart + (replayEnd - replayStart) * eased);
        if (progress === 1) tourActive = false;
      }
    }
    drawSea();
    requestFrame();
  }

  function updateTourLabel() {
    put('#tour', playing ? labels.pause : labels.play);
    $('#tour').hidden = reduced.matches;
    put('#replay', reduced.matches ? labels.otherSide : labels.crossing);
  }

  function pauseTour() {
    tourActive = false;
  }

  function setPlaying(value) {
    playing = value;
    lastTick = 0;
    updateTourLabel();
    if (playing) requestFrame();
    else if (frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }

  function replay() {
    if (reduced.matches) {
      jumpTo(age > boundary ? boundaryIndex + 1 : boundaryIndex);
      return;
    }
    if (mode !== 'close') selectMode('close');
    tourTime = 0;
    tourActive = true;
    setAge(replayStart, true);
    setPlaying(true);
  }

  function bindPlot(canvas) {
    let pointer = null;
    const seek = (event, announce = false) => {
      const rect = canvas.getBoundingClientRect();
      const { left, right } = plotGeometry(rect.width, rect.height);
      const { older, younger, step } = ranges[mode];
      const fraction = clamp((event.clientX - rect.left - left) / (right - left), 0, 1);
      pauseTour();
      setAge(older - Math.round((older - younger) * fraction / step) * step, announce);
    };
    canvas.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
      canvas.setPointerCapture(pointer.id);
      if (event.pointerType === 'mouse') seek(event);
    });
    canvas.addEventListener('pointermove', event => {
      if (event.pointerId !== pointer?.id) return;
      const dx = Math.abs(event.clientX - pointer.x);
      const dy = Math.abs(event.clientY - pointer.y);
      if (event.pointerType === 'mouse' || dx > Math.max(dy, 5)) seek(event);
    });
    canvas.addEventListener('pointerup', event => {
      if (event.pointerId === pointer?.id) seek(event, true);
      pointer = null;
    });
    canvas.addEventListener('lostpointercapture', () => { pointer = null; });
  }

  function makeTray(host, interactive = false) {
    host.replaceChildren(...samples.map((group, i) => {
      const tile = document.createElement(interactive ? 'button' : 'div');
      tile.className = 'rock-tile';
      if (interactive) {
        tile.type = 'button';
        tile.addEventListener('click', () => {
          effort.value = i + 1;
          updateSamples();
        });
        const number = document.createElement('span');
        number.className = 'tile-number';
        number.setAttribute('aria-hidden', 'true');
        number.textContent = i + 1;
        tile.appendChild(number);
      }
      for (const kind of group) {
        const icon = document.createElement('canvas');
        icon.width = 84;
        icon.height = 56;
        icon.setAttribute('aria-hidden', 'true');
        fossil(icon.getContext('2d'), kind, 42, 28, 23, -.14);
        tile.appendChild(icon);
      }
      return tile;
    }));
  }

  function tally(count) {
    const finds = samples.slice(0, count).flat();
    return { finds: finds.length, groups: new Set(finds).size };
  }

  function tileLabel(i, open) {
    const n = i + 1;
    if (!open) return format(labels.covered, { n });
    const names = samples[i].map(kind => shapeNames[kind]);
    return o(
      format(labels.exposed, { n, shapes: names.map(name => name.en).join(' and ') }).en,
      format(labels.exposed, { n, shapes: names.map(name => name.zh).join('、') }).zh
    );
  }

  function updateOverlayNote() {
    const result = tally(Number(effort.value));
    const note = mode === 'close' ? labels.overlayOutside : gapFraction ? format(labels.overlay, result) : labels.overlayComplete;
    put('#overlay-note', note);
    $('#overlay-note').hidden = !overlay.checked;
  }

  function updateSamples() {
    const count = Number(effort.value);
    const result = tally(count);
    const total = tally(samples.length);
    put('#full-sample', format(labels.tally, total));
    put('#partial-sample', format(labels.tally, result));
    $('#effort-value').textContent = `${count} / ${samples.length}`;
    effort.setAttribute('aria-valuetext', L(format(labels.effort, { n: count })));
    [...$('#lower-tray').children].forEach((tile, i) => {
      tile.classList.toggle('covered', i >= count);
      tile.setAttribute('aria-label', L(tileLabel(i, i < count)));
    });
    put('#all-found', count === samples.length ? labels.complete : '');
    gapFraction = 1 - result.groups / total.groups;
    updateOverlayNote();
    drawPlots();
  }

  function updateSpecimen(input) {
    const specimen = input.closest('.specimen');
    specimen.style.setProperty('--magnification', input.value);
    specimen.querySelector('output').value = `${input.value}×`;
    input.setAttribute('aria-valuetext', L(format(labels.zoom, { n: input.value })));
  }

  const quiz = [
    {
      q: o('A layer yields five fossils, all from one genus. What does that sample contain?', '一层岩石里找到 5 件同一属的化石。这个样本有多少条记录、多少个属？'),
      options: [o('Five occurrences and one genus', '5 条记录，1 个属'), o('One occurrence and five genera', '1 条记录，5 个属'), o('Five occurrences and five genera', '5 条记录，5 个属')],
      answer: 0,
      explain: o('Each find adds an occurrence. Richness counts each distinct genus once.', '每发现一件化石，就多一条记录。计算丰富度时，每个属只算一次。')
    },
    {
      q: o('You move right along the age axis from 260 Ma to 240 Ma. Where are you going?', '沿时间轴向右，从距今 2.6 亿年移到距今 2.4 亿年，时间怎样变化？'),
      options: [o('Toward younger rock', '移到较年轻的岩层'), o('Toward older rock', '移到较古老的岩层'), o('Across two bins of exactly the same age', '移到年龄完全相同的另一时段')],
      answer: 0,
      explain: o('Smaller Ma values are closer to today. Match the two plots by age to compare the same bin.', '距今年数越小，越接近今天。按年代对齐两图，就能比较同一个时段。')
    },
    {
      q: o('What does about 51% extinction intensity mean in the last Permian bin?', '二叠纪最后一个时段的灭绝强度约为 51%，这表示什么？'),
      options: [o('About half the marine genera counted there reached their last recorded appearance', '该时段统计到的海洋动物属中，约一半在此最后出现'), o('About half the fossil specimens were broken', '约一半化石标本破损了'), o('Exactly 51% of all species on Earth disappeared', '地球上恰好有 51% 的物种消失')],
      answer: 0,
      explain: o('This percentage describes last appearances of the selected marine genera within that bin.', '这个比例以该时段纳入统计的海洋动物属为基数，数的是其中最后一次出现的属。')
    },
    {
      q: o('Which observation best shows a major loss of marine richness near 252 Ma?', '哪条观察最能说明约 2.52 亿年前海洋动物属的丰富度大幅下降？'),
      options: [o('The count falls from about 424 genera to 218 in the next bin', '属数从约 424 降到下一时段的 218'), o('Older ages are on the left side of the plot', '图上较早的年代在左边'), o('A photo shows one curled trilobite', '一张照片里有一只蜷起来的三叶虫')],
      answer: 0,
      explain: o('The two adjacent bins straddle the boundary. Their counts show nearly a halving of observed genus richness.', '相邻两个时段分处界线两侧，记录到的属数减少了将近一半。')
    },
    {
      q: o('Ten genera disappear. Ten new genera appear in the next bin. What happens to richness in this example?', '10 个属消失，下一时段又出现 10 个新属。丰富度怎样变化？'),
      options: [o('It stays the same', '保持不变'), o('It drops by ten', '减少 10 个属'), o('It rises by ten', '增加 10 个属')],
      answer: 0,
      explain: o('The two changes balance in the richness count. The extinction measure still records the losses.', '新出现的属和消失的属数量相同，丰富度不变。灭绝强度仍会反映消失的情况。')
    },
    {
      q: o('Two beds originally had the same groups. Why might one bed look less rich?', '两个岩层原有的类群相同，为什么其中一个看起来丰富度更低？'),
      options: [o('Fewer exposed rocks and samples hid some groups', '露出的岩石少，样本也少，一些类群没被采到'), o('Each group in that bed must have gone extinct', '那一层的每个类群都一定灭绝了'), o('Older age numbers always mean lower richness', '距今年数越大，丰富度一定越低')],
      answer: 0,
      explain: o('Less sampling can miss rare groups. Preservation and rock exposure also change what researchers can find.', '采样少就容易漏掉稀有类群。保存条件和岩石出露程度也会影响发现。')
    },
    {
      q: o('Which evidence would show that the end-Permian extinction was widespread?', '哪条证据能说明二叠纪末的灭绝波及许多地方？'),
      options: [o('Many well-dated sites show losses around the same time', '多处年代明确的地点都在相近的时间出现类群减少'), o('One fossil shelf contains fewer specimens than another', '一个标本架上的化石比另一个少'), o('A simulated sampling curve has a dip', '模拟采样曲线出现一个低谷')],
      answer: 0,
      explain: o('Repeated losses at independent sites are stronger evidence. A local gap can result from missing rocks or poor preservation.', '多个地点都出现相似变化，证据更有力。单个地点的空缺可能源于岩层缺失或保存条件差。')
    },
    {
      q: o('Which claim fits both the graphs and a limit of their evidence?', '哪项判断既符合两张图，又指出了证据的局限？'),
      options: [o('Around 252 Ma many marine genera disappeared from the record. Preservation can affect the estimate.', '约 2.52 亿年前，许多海洋动物属从化石记录中消失。保存条件会影响估计。'), o('The curve tells us exactly how many land animals lived at every age.', '曲线能准确告诉我们每个时段有多少只陆生动物。'), o('One drop on the chart proves the cause of the extinction.', '图表中出现一次下降，就能证明灭绝的原因。')],
      answer: 0,
      explain: o('The two graphs show that many marine genera disappeared from the fossil record around the same time. The fossil record is incomplete, and causes require other evidence.', '两张图显示，许多海洋动物属在差不多同一时段从化石记录中消失。化石记录不完整，查明原因还需要其他证据。')
    }
  ];

  const nextTopic = o('Fossils & geologic time', '化石与地质时间');
  const textbook = o('Textbook connection · Grade 8 biology, history of evolution', '教材衔接 · 人教版八年级下册《生物进化的历程》');
  const description = o(document.querySelector('meta[name="description"]').content, '观察古海洋动画，对照两张化石数据图，放大观察两件真实标本，探索二叠纪末大灭绝。');
  const magnifications = [1, 1.25, 1.5, 1.75, 2, 2.25, 2.5];
  const textRows = list => ['en', 'zh'].flatMap(lang =>
    [...new Set(list.map(text => text[lang]))].map(line => [line, lang])
  );
  const normalizeHTML = html => {
    const node = document.createElement('template');
    node.innerHTML = html;
    return node.content.textContent.trim();
  };
  const staticTexts = [...document.querySelectorAll('header.fossil-head [data-zh], header.fossil-head [data-zh-html], main [data-zh], main [data-zh-html]')].map(el => o(
    el.textContent.trim(), el.dataset.zh ?? normalizeHTML(el.dataset.zhHtml)
  ));
  Lab.readAll(() => textRows([
    ...staticTexts,
    ...Lab.$$('[data-nav]').map(section => o(section.dataset.nav, section.dataset.navZh)),
    nextTopic, textbook,
    labels.pause, labels.play, labels.older, labels.younger, labels.otherSide, labels.ageAxis,
    labels.overlayComplete, labels.overlayOutside, labels.complete,
    ...[...new Set(Object.values(ranges).flatMap(range => [0, range.richTop / 2, range.richTop, ...range.ticks]))]
      .map(n => o(String(n), String(n))),
    ...['0%', '20%', '40%', '60%', '←', '→'].map(text => o(text, text)),
    labels.before, labels.after, labels.first, labels.last, labels.noIntensity,
    ...samples.flatMap((_, i) => [tileLabel(i, true), tileLabel(i, false), o(String(i + 1), String(i + 1))]),
    ...Array.from({ length: samples.length + 1 }, (_, n) => [
      format(labels.tally, tally(n)), format(labels.overlay, tally(n)), format(labels.effort, { n }), o(`${n} / 6`, `${n} / 6`)
    ]).flat(),
    ...magnifications.flatMap(n => [format(labels.zoom, { n }), o(`${n}×`, `${n}×`)]),
    ...Lab.$$('.specimen img').map(img => o(img.dataset.altEn || img.alt, img.dataset.altZh))
  ]));
  if (Lab.collectAll) {
    const quizUI = [o('✅ Correct!', '✅ 答对了！'), o('Next question ▶', '下一题 ▶'), o('Play again ↺', '再来一轮 ↺')];
    const quizCounts = Array.from({ length: quiz.length + 1 }, (_, n) => [
      n ? o(`Question ${n} of ${quiz.length}`, `第 ${n} 题 / 共 ${quiz.length} 题`) : quizUI[0],
      o(`🎉 Finished! You got ${n} of ${quiz.length} right.`, `🎉 完成！你答对了 ${n} / ${quiz.length} 题。`)
    ]).flat();
    Lab.registerPool(() => textRows([...quizUI, ...quizCounts, ...quiz.flatMap(item => {
      const answer = item.options[item.answer];
      return [item.q, ...item.options, item.explain, o(`❌ Not quite. Answer: ${answer.en}`, `❌ 不对，正确答案：${answer.zh}`)];
    })]));
  }

  Lab.ready(() => {
    makeTray($('#upper-tray'));
    makeTray($('#lower-tray'), true);
    syncMode();
    updateReadout(true);
    refreshPalette();
    drawSea();
    Lab.quiz($('#quiz'), quiz, { count: quiz.length });
    const quizHost = $('#quiz');
    const feedback = $('.feedback', quizHost);
    const question = $('.qtext', quizHost);
    const explanation = $('.explain', quizHost);
    feedback.classList.add('pline');
    feedback.setAttribute('aria-live', 'polite');
    question.tabIndex = -1;
    explanation.tabIndex = -1;
    quizHost.addEventListener('click', event => {
      if (event.target.matches('.opt')) explanation.focus();
      if (event.target.matches('.qnext')) question.focus();
    });

    const next = $('.lab-footer .next[href^="seed-germination.html"]');
    if (next) {
      next.setAttribute('href', '../earth/fossils-time.html');
      const name = $('b', next);
      name.textContent = nextTopic.en;
      name.dataset.zh = nextTopic.zh;
    }
    const curriculum = $('.lab-footer > p');
    if (curriculum) {
      curriculum.textContent = textbook.en;
      curriculum.dataset.zh = textbook.zh;
    }

    $('#tour').addEventListener('click', () => setPlaying(!playing));
    $('#replay').addEventListener('click', replay);
    rangeButtons.forEach(button => button.addEventListener('click', () => selectMode(button.dataset.range)));
    [$('#older'), $('#younger')].forEach((button, i) => button.addEventListener('click', () => {
      if (button.getAttribute('aria-disabled') === 'false') jumpTo(currentIndex + (i ? 1 : -1));
    }));
    $('#read-bin').addEventListener('click', () => Lab.speak(L(intervalTexts(currentIndex).reading)));
    picks.forEach((button, offset) => button.addEventListener('click', () => jumpTo(boundaryIndex + offset)));
    ageInput.addEventListener('input', () => {
      pauseTour();
      setAge(ranges[mode].older - Number(ageInput.value));
    });
    overlay.addEventListener('change', () => {
      if (overlay.checked && mode === 'close') selectMode('wide');
      updateOverlayNote();
      drawPlots();
    });
    effort.addEventListener('input', updateSamples);
    $('#show-overlay').addEventListener('click', () => {
      overlay.checked = true;
      selectMode('wide');
      setAge(280, true);
      overlay.focus({ preventScroll: true });
      overlay.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', block: 'center' });
    });
    const specimenControls = Lab.$$('.specimen-control input');
    specimenControls.forEach(input => input.addEventListener('input', () => updateSpecimen(input)));
    const specimenPhotos = Lab.$$('.specimen img');
    specimenPhotos.forEach(img => { img.dataset.altEn = img.alt; });
    bindPlot($('#richness'));
    bindPlot($('#intensity'));

    new ResizeObserver(() => {
      drawPlots();
      drawSea();
    }).observe($('.exhibit'));
    new MutationObserver(refreshPalette).observe(document.documentElement, {
      attributes: true, attributeFilter: ['data-theme']
    });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', refreshPalette);
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      if (!visible) lastTick = 0;
      requestFrame();
    }).observe($('#sea'));
    document.addEventListener('visibilitychange', requestFrame);
    reduced.addEventListener('change', event => {
      if (event.matches) {
        pauseTour();
        setPlaying(false);
      } else updateTourLabel();
    });
    Lab.onLang(() => {
      $('#older').setAttribute('aria-label', L(labels.older));
      $('#younger').setAttribute('aria-label', L(labels.younger));
      const themeName = L(o('Toggle light and dark theme', '切换浅色与深色主题'));
      $('.lab-theme').setAttribute('aria-label', themeName);
      $('.lab-theme').title = themeName;
      const voiceName = L(o('Read-aloud voice', '朗读声音'));
      $('.lab-voice').setAttribute('aria-label', voiceName);
      $('.lab-voice').title = voiceName;
      document.querySelector('meta[name="description"]').content = L(description);
      specimenPhotos.forEach(img => { img.alt = Lab.lang === 'zh' ? img.dataset.altZh : img.dataset.altEn; });
      specimenControls.forEach(updateSpecimen);
      updateReadout(true);
      put('#selection-status', '');
      updateTourLabel();
      updateSamples();
    });
    requestFrame();
  });
})();
