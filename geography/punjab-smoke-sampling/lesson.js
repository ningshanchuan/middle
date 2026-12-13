(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const copy = (en, zh) => ({ en, zh });
  const fieldNames = ['A', 'B', 'C'];
  const dayEnd = 180;
  const duration = 8;
  const openingMinute = 24;
  const defaultStarts = [0, 25, 145];
  const laterStarts = [16, 56, 156];
  const passes = [30, 150];
  const scans = Array.from({ length: dayEnd / 10 }, (_, i) => 2 + i * 10);
  const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const clock = $('#clock');
  const play = $('#play');
  const compare = $('#compare');
  const compareText = $('[data-copy]', compare);
  const scanBadge = $('#scan-badge');
  const passCells = [$('#pass-one'), $('#pass-two')];
  const sliderRows = $$('#fire-controls > div').map(row => ({
    input: $('input', row), output: $('output', row)
  }));

  const text = {
    play: copy('▶ Play', '▶ 播放'),
    pause: copy('Ⅱ Pause', 'Ⅱ 暂停'),
    later: copy('Try later starts', '试试推后起火'),
    back: copy('Return to my schedule', '回到原来的安排'),
    noHits: copy('All three fires fit between scans or outside the scan times.', '两种扫描都没赶上这三场火。'),
    sameResult: copy('Both methods catch the same number of fires. Only fires burning at scan time count.', '两种观测检出的场数相同。只有扫描时正在烧的火才计入。'),
    moreScans: copy('More fires overlap the ten-minute scans than the two passes.', '赶上每 10 分钟一次扫描的火更多。'),
    morePasses: copy('Some fires overlap a pass but fit between the ten-minute scans.', '有火赶上了过境，却落在两次频繁扫描之间。'),
    pending: copy('Awaiting pass', '卫星还未过境'),
    empty: copy('No hot spots', '未检出热源'),
    noActiveFires: copy('None', '无'),
    scanHit: copy('Latest pass · Heat detected', '最近一次过境 · 检出热源'),
    scanMiss: copy('Latest pass · No hot spots', '最近一次过境 · 未检出热源'),
    guide: copy(
      'Try later starts. See whether a change in start times affects which fires are detected. Use the sliders or arrow keys to move each fire. The time slider lets you see any moment. The two-pass and ten-minute totals count each fire once.',
      '试试把起火时间推后。调整起火时间，看看观测检出的火点会不会变。用滑块或方向键移动起火时间。拨动时间滑块，可查看任意时刻。两种观测都只给每场火计数一次。'
    )
  };

  let starts = defaultStarts.slice();
  let alternate = laterStarts.slice();
  let comparing = false;
  let time = openingMinute;
  let playing = !prefersReducedMotion.matches;
  let onScreen = !('IntersectionObserver' in window);
  let frame = 0;
  let previousFrame = null;
  let cache;
  let renderedMinute = -1;

  function schedule() { return comparing ? alternate : starts; }

  function write(element, value) {
    if (element.dataset.rendered === value) return;
    element.dataset.rendered = value;
    element.textContent = value;
  }

  function formatTime(minute) {
    const rounded = Math.floor(minute);
    return `${13 + Math.floor(rounded / 60)}:${String(rounded % 60).padStart(2, '0')}`;
  }

  function spokenTime(minute) {
    const hour = 13 + Math.floor(minute / 60);
    const rest = minute % 60;
    if (Lab.lang === 'zh') return `${hour} 点${rest ? ` ${rest} 分` : ''}`;
    return `${hour - 12}${rest ? ` ${String(rest).padStart(2, '0')}` : ''} p.m.`;
  }

  function isBurning(start, minute) {
    return minute >= start && minute < start + duration;
  }

  function sightings(times, allStarts) {
    return times.map(minute => ({
      minute, fields: fieldNames.filter((_, i) => isBurning(allStarts[i], minute))
    }));
  }

  function uniqueFields(records, through) {
    return new Set(records.filter(record => record.minute <= through).flatMap(record => record.fields));
  }

  function timelineMarks(container, times) {
    return times.map(minute => {
      const mark = document.createElement('i');
      mark.style.left = `${minute / dayEnd * 100}%`;
      container.append(mark);
      return mark;
    });
  }

  const passMarks = timelineMarks($('#pass-marks'), passes);
  const scanMarks = timelineMarks($('#scan-marks'), scans);
  const eventBands = timelineMarks($('#event-bands'), [0, 0, 0]);
  eventBands.forEach((band, index) => {
    band.style.top = `calc(${index + .5} * var(--row-height))`;
    band.style.width = `${duration / dayEnd * 100}%`;
  });

  function renderSchedule() {
    const current = schedule();
    const polar = sightings(passes, current);
    const geo = sightings(scans, current);
    const polarTotal = uniqueFields(polar, dayEnd).size;
    const geoTotal = uniqueFields(geo, dayEnd).size;
    cache = { polar, geo, polarTotal, geoTotal };
    renderedMinute = -1;

    compare.setAttribute('aria-pressed', String(comparing));
    write(compareText, L(comparing ? text.back : text.later));
    compare.setAttribute('aria-label', L(comparing ? text.back : text.later));
    sliderRows.forEach(({ input, output }, index) => {
      const minute = current[index];
      input.value = minute;
      input.setAttribute('aria-valuetext', spokenTime(minute));
      input.setAttribute('aria-label', L(copy(`Field ${fieldNames[index]} start time`, `田块 ${fieldNames[index]} 的起火时间`)));
      write(output, formatTime(minute));
      eventBands[index].style.left = `${minute / dayEnd * 100}%`;
    });

    write($('#polar-total'), `${polarTotal} / 3`);
    write($('#quick-total'), `${polarTotal} / 3`);
    write($('#geo-total'), `${geoTotal} / 3`);
    const explanation = !geoTotal && !polarTotal ? text.noHits
      : geoTotal === polarTotal ? text.sameResult
        : geoTotal > polarTotal ? text.moreScans : text.morePasses;
    write($('#record-reason'), L(explanation));
  }

  function announceSchedule() {
    const { polarTotal, geoTotal } = cache;
    write($('#schedule-announcement'), L(copy(
      `Two passes catch ${polarTotal} of 3. Ten-minute scans catch ${geoTotal} of 3.`,
      `两次过境检出 ${polarTotal} 场。每 10 分钟一次的扫描检出 ${geoTotal} 场。共有三场火。`
    )));
  }

  function renderTimeline(minute) {
    const timeLabel = formatTime(minute);
    clock.value = minute;
    clock.setAttribute('aria-valuetext', spokenTime(minute));
    write($('#map-clock'), timeLabel);
    write($('#clock-value'), timeLabel);
    const active = fieldNames.filter((_, index) => isBurning(schedule()[index], minute));
    eventBands.forEach((band, index) => band.classList.toggle('active', active.includes(fieldNames[index])));
    write($('#burning-now'), active.length ? active.join(' · ') : L(text.noActiveFires));
    const updateMarks = (marks, records) => marks.forEach((mark, index) => {
      const record = records[index];
      const future = record.minute > minute;
      mark.classList.toggle('future', future);
      mark.classList.toggle('hit', !future && record.fields.length > 0);
    });
    updateMarks(passMarks, cache.polar);
    updateMarks(scanMarks, cache.geo);
    cache.polar.forEach((record, index) => {
      const summary = record.fields.length ? record.fields.join(' · ') : L(text.empty);
      write(passCells[index], record.minute > minute ? L(text.pending) : summary);
    });
    write($('#geo-seen'), `${uniqueFields(cache.geo, minute).size} / 3`);
    const lastPass = minute >= passes[1] ? cache.polar[1] : minute >= passes[0] ? cache.polar[0] : null;
    scanBadge.hidden = !lastPass;
    if (lastPass) write(scanBadge, L(lastPass.fields.length ? text.scanHit : text.scanMiss));
  }

  function renderTime() {
    const minute = Math.floor(time);
    if (minute !== renderedMinute) {
      renderTimeline(minute);
      renderedMinute = minute;
    }
    $('#time-marker').style.left = `${time / dayEnd * 100}%`;
    drawMap(time, schedule());
  }

  function setPlaying(value) {
    playing = value;
    write(play, L(playing ? text.pause : text.play));
    play.setAttribute('aria-label', L(playing ? copy('Pause the simulation', '暂停模拟') : copy('Play the simulation', '播放模拟')));
    previousFrame = null;
    queueFrame();
  }

  function queueFrame() {
    if (frame && (!playing || !onScreen || document.hidden)) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    if (!frame && playing && onScreen && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function tick(timestamp) {
    frame = 0;
    if (previousFrame !== null) time = Math.min(dayEnd, time + Math.min(80, timestamp - previousFrame) * .009);
    previousFrame = timestamp;
    renderTime();
    if (time >= dayEnd) setPlaying(false);
    else queueFrame();
  }

  function goTo(minute) {
    setPlaying(false);
    time = minute;
    renderTime();
  }

  let cancelActiveDrag;
  function watchRange(input, preview, begin, commit = () => {}) {
    let gesture = null;
    function move(event) {
      const bounds = input.getBoundingClientRect();
      const thumb = 20;
      const min = Number(input.min);
      const max = Number(input.max);
      const ratio = (event.clientX - bounds.left - thumb / 2) / Math.max(1, bounds.width - thumb);
      const value = Math.round(min + Math.max(0, Math.min(1, ratio)) * (max - min));
      if (value === Number(input.value)) return;
      input.value = value;
      preview(value);
    }
    function end(cancelled) {
      const { pointer, rollback } = gesture;
      gesture = null;
      cancelActiveDrag = null;
      if (input.hasPointerCapture(pointer)) input.releasePointerCapture(pointer);
      if (cancelled) rollback();
      else commit();
    }
    input.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      event.preventDefault();
      cancelActiveDrag?.();
      input.focus({ preventScroll: true });
      gesture = { pointer: event.pointerId, rollback: begin() };
      cancelActiveDrag = () => end(true);
      input.setPointerCapture(event.pointerId);
      move(event);
    });
    input.addEventListener('pointermove', event => {
      if (gesture?.pointer === event.pointerId) move(event);
    });
    input.addEventListener('pointerup', event => {
      if (gesture?.pointer !== event.pointerId) return;
      move(event);
      end(false);
    });
    for (const name of ['pointercancel', 'lostpointercapture']) {
      input.addEventListener(name, event => {
        if (gesture?.pointer === event.pointerId) end(true);
      });
    }
    input.addEventListener('keydown', event => {
      if (gesture && event.key === 'Escape') {
        event.preventDefault();
        end(true);
      }
    });
    input.addEventListener('input', () => {
      preview(Number(input.value));
      if (!gesture) commit();
    });
  }

  function beginModelDrag() {
    const snapshot = { time, playing, starts: schedule().slice() };
    setPlaying(false);
    return () => {
      schedule().splice(0, fieldNames.length, ...snapshot.starts);
      renderSchedule();
      goTo(snapshot.time);
      setPlaying(snapshot.playing);
    };
  }

  /* The terrain and puff sprite are painted once. Each frame composites a small
     number of translucent sprites, one sweep gradient and three field markers. */
  const map = $('#map');
  const canvas = $('#plain');
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;
  const fields = [[174, 192], [267, 240], [401, 266]];
  const city = [536, 307];
  const startsInView = [[-260, 24], [780, -34]];

  function surface(w, h) {
    const layer = document.createElement('canvas');
    layer.width = w;
    layer.height = h;
    return layer.getContext('2d');
  }

  function seededRandom(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function ridge(x) {
    return 40 + .225 * x + 17 * Math.sin(x / 125) + 10 * Math.sin(x / 57);
  }

  function terrainLayer() {
    const ground = surface(width, height);
    if (!ground) return null;
    const rng = seededRandom(793);
    const soil = ground.createLinearGradient(34, 48, 720, 530);
    soil.addColorStop(0, '#233f35');
    soil.addColorStop(.47, '#435944');
    soil.addColorStop(1, '#163c39');
    ground.fillStyle = soil;
    ground.fillRect(0, 0, width, height);

    ground.save();
    ground.translate(454, 257);
    ground.rotate(.19);
    const crops = ['#8b8c5b', '#527856', '#9e915c', '#758654', '#315b46', '#5a7951'];
    for (let row = -13; row <= 14; row++) {
      for (let col = -29; col <= 29; col++) {
        const left = col * 20 + row % 3 * 5 - 8;
        const top = row * 14 + 4 * Math.sin(col * .55);
        const groundX = left * .982 - top * .189 + 454;
        const groundY = left * .189 + top * .982 + 257;
        if (groundY < ridge(groundX) + 11) continue;
        ground.globalAlpha = .13 + rng() * .32;
        ground.fillStyle = crops[Math.floor(rng() * crops.length)];
        ground.fillRect(left, top, 12 + rng() * 6, 8 + rng() * 4);
      }
    }
    ground.restore();

    const mountains = ground.createLinearGradient(250, 0, 210, 200);
    mountains.addColorStop(0, '#8a9480');
    mountains.addColorStop(.63, '#536d63');
    mountains.addColorStop(1, '#294940');
    ground.fillStyle = mountains;
    ground.beginPath();
    ground.moveTo(0, 0);
    ground.lineTo(width, 0);
    for (let x = width; x >= 0; x -= 8) ground.lineTo(x, ridge(x));
    ground.closePath();
    ground.fill();

    for (let line = 0; line < 33; line++) {
      ground.beginPath();
      for (let x = -10; x <= width + 10; x += 5) {
        const fold = Math.sin(x * .08 + line * .36) * 4 + Math.sin(x * .029 - line * .23) * 8;
        const y = ridge(x) - line * 6 + fold * Math.min(1, line * .32);
        if (x === -10) ground.moveTo(x, y);
        else ground.lineTo(x, y);
      }
      ground.lineWidth = line % 4 === 1 ? 2.3 : .9;
      ground.strokeStyle = line % 4 === 1 ? '#e6ead571' : '#193c3896';
      ground.stroke();
    }

    for (let x = 12; x < width; x += 14) {
      const y = ridge(x) - 17 - rng() * 54;
      ground.beginPath();
      ground.moveTo(x - rng() * 10, y - 12);
      ground.lineTo(x + 7, y + 7);
      ground.lineTo(x + 17, y + 2 + rng() * 13);
      ground.strokeStyle = '#eff1dd53';
      ground.stroke();
    }

    function river(from, curves) {
      ground.beginPath();
      ground.moveTo(...from);
      curves.forEach(curve => ground.bezierCurveTo(...curve));
      ground.lineWidth = 6;
      ground.strokeStyle = '#203f3c';
      ground.stroke();
      ground.lineWidth = 2;
      ground.strokeStyle = '#93cbb98e';
      ground.stroke();
    }

    river([280, 63], [[227, 125, 291, 143, 187, 153], [128, 166, 191, 199, 90, 226], [44, 232, 89, 281, -12, 318]]);
    river([568, 158], [[533, 204, 567, 241, 536, 300], [509, 349, 609, 363, 658, 393], [702, 432, 803, 403, 963, 449]]);
    river([723, 201], [[656, 240, 712, 287, 739, 304], [811, 351, 840, 328, 963, 392]]);

    for (let dot = 0; dot < 160; dot++) {
      const x = city[0] + (rng() + rng() - 1) * 116;
      const y = city[1] + (rng() + rng() - 1) * 71;
      ground.fillStyle = dot % 3 ? '#e1be8c98' : '#fff1b0bd';
      ground.fillRect(x, y, 1 + rng() * 2.5, 1 + rng() * 1.6);
    }
    const urbanHaze = ground.createRadialGradient(614, 331, 2, 614, 331, 167);
    urbanHaze.addColorStop(0, '#beacd25f');
    urbanHaze.addColorStop(.58, '#bea8d230');
    urbanHaze.addColorStop(1, '#bea8d200');
    ground.fillStyle = urbanHaze;
    ground.fillRect(443, 162, 342, 314);
    return ground.canvas;
  }

  function smokeSprite() {
    const brush = surface(160, 160);
    if (!brush) return null;
    const rng = seededRandom(228);
    for (let i = 0; i < 14; i++) {
      const x = 52 + rng() * 55;
      const y = 51 + rng() * 58;
      const r = 26 + rng() * 23;
      const gradient = brush.createRadialGradient(x, y, 0, x, y, r);
      gradient.addColorStop(0, '#e9e9ced2');
      gradient.addColorStop(.43, '#dde9db68');
      gradient.addColorStop(1, '#d3e7de00');
      brush.fillStyle = gradient;
      brush.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    return brush.canvas;
  }

  function sweepSprite() {
    const layer = surface(330, 1);
    if (!layer) return null;
    const beam = layer.createLinearGradient(0, 0, 330, 0);
    beam.addColorStop(0, '#76f5e000');
    beam.addColorStop(.44, '#76f5e056');
    beam.addColorStop(.51, '#c0ffeea1');
    beam.addColorStop(.56, '#76f5e042');
    beam.addColorStop(1, '#76f5e000');
    layer.fillStyle = beam;
    layer.fillRect(0, 0, 330, 1);
    return layer.canvas;
  }

  function heatSprite() {
    const layer = surface(72, 72);
    if (!layer) return null;
    const halo = layer.createRadialGradient(36, 36, 3, 36, 36, 36);
    halo.addColorStop(0, '#ffd484b7');
    halo.addColorStop(1, '#ffa44700');
    layer.fillStyle = halo;
    layer.fillRect(0, 0, 72, 72);
    return layer.canvas;
  }

  const ground = ctx && terrainLayer();
  const puff = ctx && smokeSprite();
  const beam = ctx && sweepSprite();
  const heat = ctx && heatSprite();

  function drawSmoke(startAt, x, y, timeAt, index) {
    if (!puff) return;
    for (let emitted = 0; emitted < duration; emitted += 1) {
      const age = timeAt - startAt - emitted;
      if (age < 0 || age > 93) continue;
      const length = 45 + age * 3.2;
      const depth = 38 + age * 1.35;
      const drift = (Math.sin(age / 13 + emitted * .41 + index) - Math.sin(emitted * .41 + index)) * Math.min(18, age * .39);
      const cx = x + age * 8.7;
      const cy = y + age * 1.8 + drift;
      const appear = Math.min(1, age / 1.5);
      ctx.globalAlpha = appear * (.26 + .20 * Math.min(1, age / 7)) * (1 - age / 94);
      ctx.drawImage(puff, cx - length * .48, cy - depth * .5, length, depth);
    }
    ctx.globalAlpha = 1;
  }

  function drawSweep(minute) {
    if (!beam) return;
    passes.forEach((pass, index) => {
      const difference = minute - pass;
      if (Math.abs(difference) > 10) return;
      const [entry, angle] = startsInView[index];
      const sweepX = entry + (difference + 10) * (index === 0 ? 56 : -48);
      ctx.save();
      ctx.transform(1, 0, angle / height, 1, sweepX, 0);
      ctx.drawImage(beam, -165, 0, 330, height);
      ctx.restore();
    });
  }

  function drawMap(minute, current) {
    if (!ctx || !ground) return;
    ctx.drawImage(ground, 0, 0);
    const at = prefersReducedMotion.matches ? Math.floor(minute) : minute;
    fields.forEach(([x, y], index) => drawSmoke(current[index], x, y, at, index));
    drawSweep(at);
    fields.forEach(([x, y], index) => {
      const active = isBurning(current[index], at);
      if (active && heat) ctx.drawImage(heat, x - 36, y - 36);
      ctx.beginPath();
      ctx.moveTo(x, y - 13);
      ctx.lineTo(x + 13, y);
      ctx.lineTo(x, y + 13);
      ctx.lineTo(x - 13, y);
      ctx.closePath();
      ctx.fillStyle = active ? '#ffdf9f' : '#162d2bee';
      ctx.strokeStyle = active ? '#fff5d4' : '#dbbf80';
      ctx.lineWidth = 3;
      ctx.fill();
      ctx.stroke();
    });
  }

  const photoStory = [
    copy('Look for pale haze along the snowy foothills. VIIRS, a satellite instrument, shows the haze from above.', '沿着积雪山麓，看浅色烟霾如何铺开。卫星上的 VIIRS 仪器从太空拍到这片烟霾。'),
    copy('Natural color is on the left. Heat detections appear as red rings on the right. Follow the same haze across both views.', '左侧是自然色影像。右侧红圈标出热异常点。沿着分界线两侧，找找同一片烟霾。'),
    copy('Red rings mark places where VIIRS detected unusual heat. Haze extends far beyond many rings.', '红圈标出 VIIRS 测到异常高温的位置。许多红圈外还有大片烟霾。')
  ];
  const photoAlt = [
    copy('Pale haze spreads south of the snowy Himalayas.', '浅色烟霾在积雪的喜马拉雅山脉以南铺开。'),
    copy('Red rings mark detections on the same satellite image.', '同一幅卫星影像上，红圈标出了热异常点。')
  ];
  const photos = [$('#haze-image'), $('#heat-image')];
  const photoSlider = $('#photo-slider');
  let reveal = 0;

  function renderPhoto() {
    const failed = photos.map(photo => photo.dataset.failed === 'true');
    const shown = failed[0] ? 100 : failed[1] ? 0 : reveal;
    photos.forEach((photo, index) => {
      photo.hidden = failed[index];
      photo.alt = L(photoAlt[index]);
      photo.setAttribute('aria-hidden', String(failed[index] || (index === 0 ? shown === 100 : shown === 0)));
    });
    const frame = $('#photo-frame');
    frame.style.setProperty('--photo-reveal', `${shown}%`);
    frame.dataset.unavailable = failed.every(Boolean);
    $('#photo-divider').hidden = shown === 0 || shown === 100;
    $('#photo-fallback').hidden = !failed.some(Boolean);
    photoSlider.value = shown;
    photoSlider.disabled = failed.some(Boolean);
    photoSlider.setAttribute('aria-valuetext', `${shown}%`);
    write($('#photo-value'), `${shown}%`);
    $$('[data-layer]').forEach(button => {
      button.disabled = failed.some(Boolean);
      button.setAttribute('aria-pressed', String(Number(button.dataset.layer) === shown));
    });
    write($('#photo-story'), L(photoStory[shown === 0 ? 0 : shown === 100 ? 2 : 1]));
  }

  const tools = [
    {
      title: copy('A strip across a turning Earth', '在转动的地球上扫过一条带'),
      signal: copy('Narrow strip · Heat at overpass time', '一条扫描带 · 过境时的热源'),
      detail: copy('A polar-orbiting satellite passes near both poles. Earth turns underneath, so the next pass crosses a different strip. VIIRS can pick out relatively small fires.', '极轨卫星绕行时经过两极附近。地球在下方自转，下次扫过的地带就变了。VIIRS 能识别一些较小的火。')
    },
    {
      title: copy('Many looks at the same region', '反复看同一片区域'),
      signal: copy('Wide view · Heat at repeated scan times', '较宽的视野 · 多次扫描时的热源'),
      detail: copy('A geostationary satellite orbits above the equator. It takes one turn as Earth makes one turn. Korea’s GEO-KOMPSAT-2A imaged this region every ten minutes. Smaller fires can still escape detection.', '地球静止卫星在赤道上空运行。地球自转一圈，它也绕行一圈。韩国的 GEO-KOMPSAT-2A 每 10 分钟拍摄一次这里，仍可能漏掉较小的火。')
    },
    {
      title: copy('Measuring fine particles near the ground', '测量近地面的细颗粒物'),
      signal: copy('One place · Fine particles near the ground', '一个地点 · 近地面的细颗粒物'),
      detail: copy('A ground monitor measures fine particles in the air at one place. Pair those readings with wind records to help trace where the smoke came from.', '地面监测站测量一个地点空气里的细颗粒物。将读数和风向记录对照，有助于追查烟从哪里来。')
    }
  ];
  let activeTool = 0;

  function renderTool() {
    const tool = tools[activeTool];
    $$('[data-tool]').forEach((button, index) => button.setAttribute('aria-pressed', String(index === activeTool)));
    $('#tool-scene').dataset.view = activeTool;
    write($('#tool-signal'), L(tool.signal));
    write($('#tool-title'), L(tool.title));
    write($('#tool-detail'), L(tool.detail));
  }

  const quiz = [
    {
      q: copy('Where are Punjab and Haryana in this lesson’s map?', '在这张图上，旁遮普邦和哈里亚纳邦位于哪里？'),
      options: [copy('On the plain south of the Himalayas', '喜马拉雅山脉以南的平原上'), copy('On the highest Himalayan peaks', '喜马拉雅山脉的最高峰上'), copy('On islands far offshore', '远离海岸的岛屿上')],
      answer: 0, explain: copy('Both are on the northwestern part of the Indo-Gangetic Plain, with Haryana southeast of Punjab.', '两地都在印度河—恒河平原的西北部，哈里亚纳邦位于旁遮普邦东南。')
    },
    {
      q: copy('How can harvesting rice lead to smoke over the plain?', '水稻收割后，平原上为什么可能出现烟？'),
      options: [copy('Some farmers burn leftover stalks before sowing winter wheat.', '一些农户种冬小麦前会焚烧秸秆。'), copy('Sowing wheat always releases smoke from the soil.', '播种小麦一定会让土壤冒烟。'), copy('Harvested rice makes the wind stop.', '收割水稻会让风停下来。')],
      answer: 0, explain: copy('Burning crop residue releases smoke. Wind can then carry it to towns downwind.', '焚烧秸秆会产生烟。风可把烟带到下风处的城镇。')
    },
    {
      q: copy('What does a red ring in NASA’s image mark?', 'NASA 影像中的红圈标出了什么？'),
      options: [copy('A place where the sensor detected unusual heat', '仪器测到异常高温的地方'), copy('The outer edge of the airborne haze', '烟霾在空中的外缘'), copy('A zone with a measured ground-level particle count', '已测出地面颗粒物数量的区域')],
      answer: 0, explain: copy('A red ring marks a hot spot. The smoke can travel far from that point.', '红圈标出了热异常点。烟可以从那里飘到很远。')
    },
    {
      q: copy('A field burns from 13:56 until 14:04. Which scan can detect the heat?', '一块田从 13:56 烧到 14:04。哪次扫描能拍到热源？'),
      options: [copy('The scan at 14:02', '14:02 的扫描'), copy('The pass at 13:30', '13:30 的过境扫描'), copy('The pass at 15:30', '15:30 的过境扫描')],
      answer: 0, explain: copy('Only 14:02 falls within the time when the field is burning.', '只有 14:02 落在燃烧时段内。')
    },
    {
      q: copy('What is a strength of a geostationary satellite?', '地球静止卫星的一个长处是什么？'),
      options: [copy('It can scan the same region often.', '能频繁扫描同一片区域。'), copy('It measures particles at every street corner.', '能测量每个街角的颗粒物。'), copy('It always detects every small fire.', '总能发现所有小火。')],
      answer: 0, explain: copy('It keeps the same region in view as Earth turns. Small fires can still be missed.', '它随地球自转同步运行，持续观测同一区域，但仍可能漏掉小火。')
    },
    {
      q: copy('Why can hazy skies and fewer satellite detections occur together?', '为什么火点检出数减少时，天空仍可能有烟霾？'),
      options: [copy('Short fires can fall between scans, and smoke can linger.', '短时火可能落在扫描间隔里，烟却能留下。'), copy('Fewer red rings always mean cleaner air.', '红圈越少，空气就一定越干净。'), copy('Any haze must be from a fire visible at that moment.', '有烟霾就一定能看到正在燃烧的火。')],
      answer: 0, explain: copy('Sampling misses some fires. Smoke can persist and mix with pollution from other sources.', '抽样观测会漏掉一些火。烟会留下，还可能和其他污染混在一起。')
    },
    {
      q: copy('Which observation measures fine particles near street level?', '哪种观测测量街道附近的细颗粒物？'),
      options: [copy('Readings from a ground-level particle monitor', '地面颗粒物监测站的读数'), copy('The number of colors in a satellite image', '卫星影像里的颜色数量'), copy('The speed of the satellite alone', '只看卫星飞行速度')],
      answer: 0, explain: copy('A ground monitor measures the amount of fine particles in the air at its location.', '地面监测站测量所在地点空气中的细颗粒物含量。')
    },
    {
      q: copy('How did poor visibility affect travel in the Delhi example?', '德里的例子中，低能见度怎样影响了出行？'),
      options: [copy('Some flights had to land elsewhere.', '一些航班改降别处。'), copy('Planes could see the runways from farther away.', '飞机能从更远处看见跑道。'), copy('Airports moved to higher ground.', '机场搬到了地势更高的地方。')],
      answer: 0, explain: copy('Dense fog and smog made it harder to see. Some flights were diverted.', '浓雾和烟霾使远处难以看清，一些航班因此改降。')
    }
  ];

  function withoutPinyin(html) {
    const template = document.createElement('template');
    template.innerHTML = html;
    $$('rt, rp', template.content).forEach(node => node.remove());
    return template.content.textContent.trim();
  }
  const staticCopy = $$('.smoke-hero [data-zh], .smoke-main [data-zh], .smoke-main [data-zh-html]').map(node =>
    copy(node.textContent.trim(), node.dataset.zh ?? withoutPinyin(node.dataset.zhHtml))
  );
  const templateCopy = [
    ...staticCopy, ...Object.values(text), ...photoStory, ...photoAlt,
    ...tools.flatMap(tool => [tool.title, tool.detail, tool.signal]), Lab.UI.nextQ, Lab.UI.again, Lab.UI.right
  ];
  const speakable = value => value.replace(/[\p{Extended_Pictographic}️✓●○◆◇▶]/gu, ' ').trim();
  const readRows = pairs => pairs.flatMap(pair => [[speakable(pair.en), 'en'], [speakable(pair.zh), 'zh']]);
  Lab.readAll(() => readRows(templateCopy));
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(readRows(quiz.flatMap(item => [item.q, ...item.options, item.explain, copy(
      Lab.UI.wrong.en + item.options[item.answer].en,
      Lab.UI.wrong.zh + item.options[item.answer].zh
    )])));
  }

  Lab.onLang(() => {
    renderSchedule();
    renderTime();
    renderPhoto();
    renderTool();
    $('#sampling').setAttribute('aria-label', L(copy('Satellite lab', '卫星实验')));
    $('#fengyun-source').href = L(copy('https://www.nsmc.org.cn/nsmc/en/satellite/FY4.html', 'https://www.nsmc.org.cn/nsmc/cn/satellite/FY4.html'));
    write(play, L(playing ? text.pause : text.play));
    play.setAttribute('aria-label', L(playing ? copy('Pause the simulation', '暂停模拟') : copy('Play the simulation', '播放模拟')));
  });

  Lab.ready(() => {
    const quizPanel = $('#quiz');
    Lab.quiz(quizPanel, quiz, { count: quiz.length });
    const quizNext = $('.qnext', quizPanel);
    const question = $('.qtext', quizPanel);
    question.tabIndex = -1;
    $('.feedback', quizPanel).id = 'smoke-quiz-feedback';
    $('.explain', quizPanel).id = 'smoke-quiz-explanation';
    quizNext.setAttribute('aria-describedby', 'smoke-quiz-feedback smoke-quiz-explanation');
    quizPanel.addEventListener('click', event => {
      if (event.target.matches('.opt')) quizNext.focus();
      if (event.target === quizNext) question.focus();
    });
    compare.addEventListener('click', () => {
      cancelActiveDrag?.();
      comparing = !comparing;
      if (comparing) alternate = laterStarts.slice();
      renderSchedule();
      goTo(passes[0]);
      announceSchedule();
    });
    play.addEventListener('click', () => {
      if (time >= dayEnd) time = openingMinute;
      renderTime();
      setPlaying(!playing);
    });
    $('#replay').addEventListener('click', () => {
      time = openingMinute;
      renderTime();
      setPlaying(true);
    });
    $('#reset').addEventListener('click', () => {
      cancelActiveDrag?.();
      starts = defaultStarts.slice();
      alternate = laterStarts.slice();
      comparing = false;
      renderSchedule();
      goTo(openingMinute);
      announceSchedule();
    });
    $$('[data-pass]').forEach(button => button.addEventListener('click', () => goTo(Number(button.dataset.pass))));
    watchRange(clock, goTo, beginModelDrag);
    sliderRows.forEach(({ input }, index) => watchRange(input, minute => {
      schedule()[index] = minute;
      renderSchedule();
      goTo(minute + 4);
    }, beginModelDrag, announceSchedule));

    $$('[data-layer]').forEach(button => button.addEventListener('click', () => {
      reveal = Number(button.dataset.layer);
      renderPhoto();
    }));
    watchRange(photoSlider, value => {
      reveal = value;
      renderPhoto();
    }, () => {
      const oldReveal = reveal;
      return () => { reveal = oldReveal; renderPhoto(); };
    });
    photos.forEach(photo => {
      const failed = () => { photo.dataset.failed = 'true'; renderPhoto(); };
      photo.addEventListener('error', failed);
      if (photo.complete && !photo.naturalWidth) failed();
    });
    $$('[data-tool]').forEach(button => button.addEventListener('click', () => {
      activeTool = Number(button.dataset.tool);
      renderTool();
    }));

    $('#read-guide').addEventListener('click', () => Lab.speak(L(text.guide)));
    $('#read-obs').addEventListener('click', () => {
      const minute = Math.floor(time);
      const polarSeen = uniqueFields(cache.polar, minute).size;
      const geoSeen = uniqueFields(cache.geo, minute).size;
      Lab.speak(L(copy(
        `At ${spokenTime(minute)}, the two passes have recorded ${polarSeen} of 3 fires. The ten-minute scans have recorded ${geoSeen} of 3.`,
        `截至 ${spokenTime(minute)}，两次过境共拍到 ${polarSeen} 场火。每十分钟一次的扫描共拍到 ${geoSeen} 场火。模型共有三场火。`
      )));
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries => {
        onScreen = entries[0].isIntersecting;
        previousFrame = null;
        queueFrame();
      }).observe(map);
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelActiveDrag?.();
      previousFrame = null;
      queueFrame();
    });
    prefersReducedMotion.addEventListener('change', event => { if (event.matches) setPlaying(false); });
    setPlaying(playing);
  });
})();
