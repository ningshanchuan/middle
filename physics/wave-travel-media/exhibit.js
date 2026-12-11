(() => {
  'use strict';

  const pair = (en, zh) => ({ en, zh });
  const words = {
    pause: pair('Pause', '暂停'),
    play: pair('Play', '播放'),
    zoom: pair('Sound and light are slowed by different amounts. Compare sound with sound and light with light.',
      '声和光分别按不同倍数放慢。请在两道之间比较同一种波。'),
    shared: pair('Both waves use the same clock. Light arrives before the screen can show it moving.',
      '声和光使用同一个时钟。屏幕还来不及显示光的移动，光就已到达。'),
    replay: pair('Launch again', '重发脉冲'),
    ready: pair('Show launch', '显示发射'),
    arrived: pair('Show arrivals', '显示到达'),
    launchView: pair('The pulses are at the sources.', '脉冲位于发射端。'),
    arrivalView: pair('The detectors show which pulses arrived.', '探测器显示哪些脉冲已经到达。'),
    absent: pair('No arrival', '无法到达'),
    standard: pair('PEP Grade 8 Physics, Volume 1 · Sound and light', '人教版八年级上册 · 声现象与光现象'),
    theme: pair('Toggle light or dark theme', '切换浅色或深色主题'),
    voice: pair('Read-aloud voice', '朗读声音'),
    fullscreen: pair('Full screen', '全屏'),
    closeFullscreen: pair('Exit full screen', '退出全屏')
  };
  const materials = {
    air: { name: pair('Air', '空气'), index: 1.000293 },
    water: { name: pair('Water', '水'), sound: 1480, index: 1.333 },
    glass: { name: pair('Glass', '玻璃'), sound: 5640, index: 1.474 },
    vacuum: { name: pair('Vacuum', '真空'), sound: null, index: 1 }
  };
  const quiz = [
    {
      q: pair('In lane B, which pulse reaches the detector when the lane is a vacuum?', 'B 道换成真空后，哪种脉冲能到达探测器？'),
      options: [pair('Only light', '只有光'), pair('Only sound', '只有声'), pair('Both pulses', '两种脉冲都能到达'), pair('Neither pulse', '两种脉冲都不能到达')],
      answer: 0,
      explain: pair('Light can travel through vacuum. Sound needs matter to pass vibrations along.', '光可以在真空中传播。声需要物质把振动传下去。')
    },
    {
      q: pair('Keep the same distance. What changes when you replace air with water?', '保持探测距离不变。把空气换成水，传播用时怎样变？'),
      options: [pair('Both pulses take less time.', '两个脉冲的用时都缩短。'), pair('Sound takes less time, and light takes more.', '声的用时缩短，光的用时延长。'), pair('Sound takes more time, and light takes less.', '声的用时延长，光的用时缩短。'), pair('Both pulses take more time.', '两个脉冲的用时都延长。')],
      answer: 1,
      explain: pair('Sound moves faster in water than in air. Light moves more slowly in water than in air.', '与空气相比，声在水中传播得更快，光在水中传播得更慢。')
    },
    {
      q: pair('A sound pulse travels 150 meters in 0.10 seconds. About how fast is it moving?', '声脉冲在 0.10 秒内传播了 150 米。它的速度约是多少？'),
      options: [pair('15 meters per second', '15 米每秒'), pair('150 meters per second', '150 米每秒'), pair('1,500 meters per second', '1500 米每秒'), pair('15,000 meters per second', '15000 米每秒')],
      answer: 2,
      explain: pair('Divide distance by time. 150 meters divided by 0.10 seconds equals 1,500 meters per second.', '用路程除以时间。150 米除以 0.10 秒，等于 1500 米每秒。')
    },
    {
      q: pair('You double the detector distance in water. What happens to the sound travel time?', '在水中把探测距离加倍，声的传播用时怎样变？'),
      options: [pair('It halves.', '变为原来的一半。'), pair('It stays the same.', '保持不变。'), pair('It quadruples.', '变为原来的四倍。'), pair('It doubles.', '变为原来的两倍。')],
      answer: 3,
      explain: pair('With speed fixed, double the distance takes double the time.', '速度不变时，通过两倍的路程需要两倍的时间。')
    },
    {
      q: pair('What does the marked air particle do as the sound pulse passes?', '声脉冲经过时，被标记的空气微粒怎样运动？'),
      options: [pair('It vibrates near its starting point.', '它在原来的位置附近振动。'), pair('It travels with the pulse to the end.', '它随着脉冲一直跑到末端。'), pair('It only jumps upward.', '它只向上跳动。'), pair('It stays perfectly still.', '它完全不动。')],
      answer: 0,
      explain: pair('The vibration travels through the air. Each particle moves back and forth near its starting point.', '振动向前传播。每个微粒只在原来的位置附近来回移动。')
    },
    {
      q: pair('Both lanes contain air. What makes sound arrive sooner at the same distance?', '两道都装有空气，探测距离相同。怎样让声更早到达？'),
      options: [pair('Cool the air.', '降低空气温度。'), pair('Warm the air.', '升高空气温度。'), pair('Use a larger lamp.', '换一盏更大的灯。'), pair('Change the display clock.', '切换动画的计时方式。')],
      answer: 1,
      explain: pair('Sound moves slightly faster in warmer air. At the same distance, it takes less time.', '空气温度升高，声速会略微增大。通过同样的路程，所用时间更短。')
    },
    {
      q: pair('The sound takes 100 milliseconds. The light takes 0.7 microseconds. Which time is shorter?', '声用时 100 毫秒，光用时 0.7 微秒。哪个用时更短？'),
      options: [pair('100 milliseconds', '100 毫秒'), pair('They are equal.', '两者一样长。'), pair('0.7 microseconds', '0.7 微秒'), pair('You need the medium to compare them.', '必须知道介质才能比较。')],
      answer: 2,
      explain: pair('100 milliseconds is 100,000 microseconds. That is much longer than 0.7 microseconds.', '100 毫秒等于 100000 微秒，比 0.7 微秒长得多。')
    },
    {
      q: pair('A sound pulse reaches the detector sooner in this glass than in air. What does that show?', '声脉冲在这种玻璃中比在空气中更早到达同一距离的探测器。这说明什么？'),
      options: [pair('Light must also be faster in glass.', '光在玻璃中也一定更快。'), pair('Sound travels at the same speed in every solid.', '声在所有固体中的速度都相同。'), pair('Sound can cross a vacuum.', '声可以穿过真空。'), pair('Sound travels faster in this glass than in air.', '声在这种玻璃中比在空气中传播得快。')],
      answer: 3,
      explain: pair('At a fixed distance, a shorter time means a higher speed. Other solids can have different sound speeds.', '路程相同时，用时越短，速度越快。声在不同固体中的速度可以不同。')
    }
  ];

  const c = 299792458;
  const maxDistance = 300;
  const soundScale = .910;
  const lightScale = .0000015;
  const screenTravel = 3.3;
  const cycle = 4.35;
  const aqua = '#75f4dc';
  const gold = '#ffd585';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = id => document.getElementById(id);
  const distance = $('distance');
  const temperature = $('temperature');
  const phase = $('phase');
  const sonarDepth = $('sonar-depth');
  const racePlay = $('race-play');
  const particlePlay = $('particle-play');
  const sonarPlay = $('sonar-play');
  const sonarView = document.querySelector('.wave-sonar-view');
  const ping = sonarView.querySelector('.wave-ping');
  const measurements = new Map();
  const airSpeed = () => 331 * Math.sqrt(1 + Number(temperature.value) / 273);
  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

  function paintSurface(canvas) {
    const ctx = canvas.getContext('2d');
    return {
      canvas,
      ctx,
      width: 0,
      height: 0,
      resize() {
        const ratio = Math.min(devicePixelRatio || 1, 2);
        const bounds = canvas.getBoundingClientRect();
        this.width = bounds.width;
        this.height = bounds.height;
        canvas.width = Math.round(bounds.width * ratio);
        canvas.height = Math.round(bounds.height * ratio);
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      }
    };
  }

  function addBar(chart) {
    const row = document.createElement('div');
    row.className = 'wave-bar-row';
    row.innerHTML = '<span></span><b></b><div class="wave-bar-track" aria-hidden="true"><i></i></div>';
    chart.append(row);
    return { row, label: row.firstChild, value: row.querySelector('b'), fill: row.querySelector('i') };
  }

  const lanes = ['a', 'b'].map(letter => {
    const select = $('medium-' + letter);
    return {
      letter: letter.toUpperCase(), select,
      surface: paintSurface($('lane-' + letter)),
      soundBar: addBar($('sound-bars')),
      lightBar: addBar($('light-bars'))
    };
  });
  const particleSurface = paintSurface($('particle-canvas'));
  const race = { active: !motion.matches, visible: false, once: false, time: motion.matches ? screenTravel : .13 };
  const particle = { active: !motion.matches, visible: false, time: motion.matches ? 1.9 : .2 };
  const sonar = { active: !motion.matches, visible: false, time: motion.matches ? 1 : .28 };
  const stages = new Map([
    [$('race-stage'), race],
    [$('particle-stage'), particle],
    [$('sonar-stage'), sonar]
  ]);
  const particleCycle = 3.8;
  let zoom = true;
  let frame = 0;
  let lastTick = 0;

  function setSpoken(node, text) {
    node.dataset.readPara = JSON.stringify([Lab.L(text)]);
    measurements.set(node, text);
  }

  function setRange(input, output, display, value) {
    output.textContent = display;
    input.setAttribute('aria-valuetext', Lab.L(value));
    const label = input.parentElement.firstElementChild;
    setSpoken(input.parentElement, pair(
      (label.dataset.en ?? label.textContent) + '. ' + value.en,
      label.dataset.zh + '。' + value.zh
    ));
  }

  function showBar(bar, label, time, scale, unit, conversion, decimals) {
    const value = time === null ? null : (time * conversion).toFixed(decimals);
    const units = unit === 'ms' ? pair('milliseconds', '毫秒') : pair('microseconds', '微秒');
    bar.label.textContent = Lab.L(label);
    bar.value.textContent = value === null ? Lab.L(words.absent) : value + ' ' + unit;
    bar.fill.style.width = (time === null ? 0 : time * 100 / scale) + '%';
    const reading = value === null ? words.absent : pair(value + ' ' + units.en, value + ' ' + units.zh);
    setSpoken(bar.row, pair(label.en + '. ' + reading.en, label.zh + '。' + reading.zh));
  }

  function updateInstruments() {
    const meters = Number(distance.value);
    const temp = temperature.value;
    const currentAirSpeed = Math.round(airSpeed());
    setRange(distance, $('distance-value'), meters + ' m', pair(meters + ' meters', meters + ' 米'));
    setRange(temperature, $('temp-value'), temp + ' °C', pair(temp + ' degrees Celsius', temp + ' 摄氏度'));
    $('air-speed').textContent = currentAirSpeed + ' m/s';
    setSpoken($('air-speed').parentElement, pair('Sound speed in air. ' + currentAirSpeed + ' meters per second',
      '空气中的声速。' + currentAirSpeed + ' 米每秒'));
    for (const lane of lanes) {
      const id = lane.select.value;
      const material = materials[id];
      const label = pair(lane.letter + ' · ' + material.name.en, lane.letter + ' · ' + material.name.zh);
      const speed = id === 'air' ? airSpeed() : material.sound;
      lane.soundTime = speed === null ? null : meters / speed;
      lane.lightTime = meters * material.index / c;
      lane.select.parentElement.dataset.medium = id;
      showBar(lane.soundBar, label, lane.soundTime, soundScale, 'ms', 1000, 1);
      showBar(lane.lightBar, label, lane.lightTime, lightScale, 'µs', 1000000, 3);
    }
  }

  function dot(ctx, x, y, radius, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function line(ctx, x1, y1, x2, y2, stroke, width = 1) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function diamond(ctx, x, y, size, fill) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = fill;
    ctx.fillRect(-size / 2, -size / 2, size, size);
    ctx.restore();
  }

  const trackInset = 17;
  function shadeTrack(ctx, width, y, height, medium, isLight) {
    ctx.beginPath();
    ctx.roundRect(0, y, width, height, 8);
    ctx.fillStyle = isLight ? '#0b1a296b' : '#081a27a8';
    ctx.fill();
    ctx.strokeStyle = '#9dd7eb38';
    ctx.lineWidth = 1;
    ctx.stroke();
    const middle = y + height / 2;
    line(ctx, trackInset, middle, width - trackInset, middle, '#acd8e94a');
    if (medium === 'vacuum') return;

    const spacing = medium === 'air' ? 21 : 13;
    for (let x = 10; x < width - 7; x += spacing) {
      if (medium === 'glass') {
        line(ctx, x, y + height - 5, x + 7, y + 5, '#bdd6ff28');
      } else {
        const sway = medium === 'water' ? 3 * Math.sin(x * .07) : 0;
        dot(ctx, x, middle - 7 + sway, 1.25, '#b3e8f77d');
        dot(ctx, x + 4, middle + 7 + sway, 1.05, '#b3e8f75c');
      }
    }
  }

  function drawPulse(ctx, source, detector, y, progress, isLight) {
    const color = isLight ? gold : aqua;
    const x = source + (detector - source) * progress;
    if (isLight) diamond(ctx, source, y, 8, '#a78959');
    else dot(ctx, source, y, 4, '#6ba89e');

    if (progress > 0) {
      const tail = Math.max(source, x - (isLight ? 56 : 42));
      if (x > tail) {
        const beam = ctx.createLinearGradient(tail, y, x, y);
        beam.addColorStop(0, color + '00');
        beam.addColorStop(1, color + 'b9');
        line(ctx, tail, y, x, y, beam, isLight ? 4 : 12);
      }
    }
    ctx.save();
    ctx.shadowBlur = progress > 0 ? 18 : 5;
    ctx.shadowColor = color;
    if (isLight) diamond(ctx, x, y, 8, color);
    else {
      for (let band = -2; band < 2; band++) {
        const mark = x + band * 3.5;
        if (mark < source - 4 || mark > detector) continue;
        const size = 10 - Math.abs(band) * 2;
        line(ctx, mark, y - size, mark, y + size, color, 2);
      }
    }
    if (progress === 1) {
      const halo = ctx.createRadialGradient(detector, y, 2, detector, y, 17);
      halo.addColorStop(0, color + '72');
      halo.addColorStop(1, color + '00');
      dot(ctx, detector, y, 17, halo);
      ctx.beginPath();
      ctx.arc(detector, y, 9.5, 0, Math.PI * 2);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawLane(lane) {
    const { ctx, width, height } = lane.surface;
    if (!width || !height) return;
    ctx.clearRect(0, 0, width, height);
    const gap = 7;
    const trackHeight = (height - gap - 14) / 2;
    const detector = trackInset + (width - 2 * trackInset) * Number(distance.value) / maxDistance;
    const medium = lane.select.value;
    ctx.save();
    for (const isLight of [false, true]) {
      const row = 7 + (isLight ? trackHeight + gap : 0);
      shadeTrack(ctx, width, row, trackHeight, medium, isLight);
    }
    ctx.setLineDash([4, 4]);
    line(ctx, detector, 4, detector, height - 4, '#e0effad6', 1.5);
    ctx.setLineDash([]);
    diamond(ctx, detector, 4, 6, '#f2f7ff');
    diamond(ctx, detector, height - 4, 6, '#f2f7ff');
    const soundY = 7 + .5 * trackHeight;
    const lightY = 7 + 1.5 * trackHeight + gap;
    if (lane.soundTime !== null) {
      const progress = Math.min(1, race.time / screenTravel * soundScale / lane.soundTime);
      drawPulse(ctx, trackInset, detector, soundY, progress, false);
    } else {
      dot(ctx, trackInset, soundY, 4, '#6ba89e');
      const stop = Math.min(trackInset + 12, (trackInset + detector) / 2);
      line(ctx, stop - 4, soundY - 4, stop + 4, soundY + 4, '#e6eff9', 1.5);
      line(ctx, stop - 4, soundY + 4, stop + 4, soundY - 4, '#e6eff9', 1.5);
    }
    const lightClock = zoom ? lightScale : soundScale;
    const lightProgress = Math.min(1, race.time / screenTravel * lightClock / lane.lightTime);
    drawPulse(ctx, trackInset, detector, lightY, lightProgress, true);
    ctx.restore();
  }

  function drawParticles() {
    const { ctx, width, height } = particleSurface;
    if (!width || !height) return;
    ctx.clearRect(0, 0, width, height);
    const position = clamp(particle.time / particleCycle, 0, 1);
    const pulseX = width * (position * 1.38 - .19);
    const spacing = (width - 28) / (width < 400 ? 14 : 21);
    const markedIndex = width < 400 ? 7 : 10;
    const home = 14 + markedIndex * spacing;
    const middle = height / 2;
    const band = Math.max(spacing * 2.8, 42);
    const glow = ctx.createLinearGradient(pulseX - band, 0, pulseX + band, 0);
    glow.addColorStop(0, '#37ddc800');
    glow.addColorStop(.5, '#37ddc82c');
    glow.addColorStop(1, '#37ddc800');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
    for (const row of [-1, 0, 1]) {
      const y = middle + row * 24;
      line(ctx, 13, y, width - 13, y, '#92c8e632');
      for (let x = 14; x <= width - 13; x += spacing) {
        const u = (x - pulseX) / band;
        const displacement = -u * Math.exp(-u * u * 1.9) * spacing * 2.1;
        dot(ctx, x, y, 1, '#9ecfdf66');
        dot(ctx, x + displacement, y, row === 0 ? 3.2 : 2.6, '#7eeadc');
      }
    }
    ctx.setLineDash([3, 4]);
    line(ctx, home, middle - 34, home, middle + 34, '#ffe1a59a');
    ctx.setLineDash([]);
    const u = (home - pulseX) / band;
    const x = home - u * Math.exp(-u * u * 1.9) * spacing * 2.1;
    dot(ctx, x, middle, 4, gold);
    ctx.beginPath();
    ctx.arc(x, middle, 9, 0, Math.PI * 2);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = gold;
    ctx.stroke();
  }

  function drawSonar() {
    const depth = Number(sonarDepth.value);
    const seabed = depth / Number(sonarDepth.max);
    const progress = clamp(sonar.time / seabed, 0, 2);
    const returning = progress > 1;
    const position = seabed * (returning ? 2 - progress : progress);
    sonarView.style.setProperty('--ping-position', position);
    ping.classList.toggle('returning', returning);
  }

  function updateSonar() {
    const depth = Number(sonarDepth.value);
    const roundTrip = (2 * depth / 1500).toFixed(2);
    setRange(sonarDepth, $('sonar-depth-value'), depth + ' m', pair(depth + ' meters', depth + ' 米'));
    $('sonar-time').textContent = roundTrip + ' s';
    setSpoken($('sonar-time').parentElement, pair('Round-trip time. ' + roundTrip + ' seconds',
      '回声往返用时。' + roundTrip + ' 秒'));
    sonarView.style.setProperty('--seabed-position', depth / Number(sonarDepth.max));
    drawSonar();
  }

  function updatePhase() {
    const value = Math.round(clamp(particle.time / particleCycle, 0, 1) * 100);
    if (Number(phase.value) !== value) phase.value = value;
    if ($('phase-value').textContent !== value + '%' || phase.dataset.lang !== Lab.lang) {
      phase.dataset.lang = Lab.lang;
      setRange(phase, $('phase-value'), value + '%', pair(value + ' percent', '百分之 ' + value));
    }
  }

  function tick(now) {
    frame = 0;
    const delta = lastTick ? Math.min(.05, (now - lastTick) / 1000) : 0;
    lastTick = now;
    if (race.active && race.visible) {
      race.time += delta;
      if (race.time >= cycle) {
        race.time = race.once ? screenTravel : 0;
        if (race.once) {
          race.active = false;
          race.once = false;
          updateButtons();
        }
      }
      lanes.forEach(drawLane);
    }
    if (particle.active && particle.visible) {
      particle.time = (particle.time + delta * airSpeed() / 343) % (particleCycle + .35);
      drawParticles();
      if (document.activeElement !== phase) updatePhase();
    }
    if (sonar.active && sonar.visible) {
      const turn = Number(sonarDepth.value) / Number(sonarDepth.max);
      sonar.time = (sonar.time + delta * .6) % (2 * turn + .3);
      drawSonar();
    }
    schedule();
  }

  function schedule() {
    const animate = !document.hidden && (race.active && race.visible ||
      particle.active && particle.visible || sonar.active && sonar.visible);
    if (animate && !frame) frame = requestAnimationFrame(tick);
    if (!animate) {
      cancelAnimationFrame(frame);
      frame = 0;
      lastTick = 0;
    }
  }

  function updateButtons() {
    racePlay.textContent = Lab.L(race.active ? words.pause : words.play);
    particlePlay.textContent = Lab.L(particle.active ? words.pause : words.play);
    sonarPlay.textContent = Lab.L(sonar.active ? words.pause : words.play);
    const stepping = motion.matches && !race.active;
    const atSource = race.time === 0;
    const replayLabel = atSource ? words.arrived : words.ready;
    $('race-replay').textContent = Lab.L(stepping ? replayLabel : words.replay);
    $('zoom-clock').setAttribute('aria-pressed', String(zoom));
    $('same-clock').setAttribute('aria-pressed', String(!zoom));
    const clock = zoom ? words.zoom : words.shared;
    const view = atSource ? words.launchView : words.arrivalView;
    const copy = stepping ? pair(clock.en + ' ' + view.en, clock.zh + view.zh) : clock;
    if ($('clock-copy').textContent !== Lab.L(copy)) $('clock-copy').textContent = Lab.L(copy);
    setSpoken($('clock-copy'), copy);
  }

  function restartRace() {
    race.time = race.active ? 0 : screenTravel;
    lanes.forEach(drawLane);
    updateButtons();
    schedule();
  }

  function changeClock(magnified) {
    zoom = magnified;
    restartRace();
  }

  function dragOn(canvas, move) {
    let pointer = null;
    canvas.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      pointer = event.pointerId;
      canvas.setPointerCapture(pointer);
      move(event);
    });
    canvas.addEventListener('pointermove', event => {
      if (pointer === event.pointerId) move(event);
    });
    canvas.addEventListener('lostpointercapture', () => { pointer = null; });
  }

  function setupQuiz() {
    const host = $('wave-quiz');
    Lab.quiz(host, quiz, { count: quiz.length });
    const question = host.querySelector('.qtext');
    const feedback = host.querySelector('.feedback');
    const next = host.querySelector('.qnext');
    question.tabIndex = -1;
    question.setAttribute('role', 'heading');
    question.setAttribute('aria-level', '3');
    feedback.setAttribute('role', 'status');
    host.querySelector('.explain').id = 'wave-answer-explanation';
    next.setAttribute('aria-describedby', 'wave-answer-explanation');
    host.addEventListener('click', event => {
      if (event.target.closest('.opt')) next.focus();
      if (event.target === next) question.focus();
    });
    return host;
  }

  Lab.ready(() => {
    const footerNote = document.querySelector('.lab-footer > p');
    if (footerNote) {
      footerNote.dataset.zh = words.standard.zh;
      footerNote.dataset.en = words.standard.en;
    }
    const staticNodes = [...document.querySelectorAll('.wave-hero [data-zh], main [data-zh], .lab-nav [data-zh], .lab-footer [data-zh]')];
    const staticCopy = staticNodes.map(element => pair(element.dataset.en ?? element.textContent.trim(), element.dataset.zh));
    const imageDescriptions = Array.from(document.querySelectorAll('[data-alt-zh]'), image =>
      pair(image.alt, image.dataset.altZh));
    const formulas = [
      pair('Speed equals distance divided by time.', '速度等于路程除以时间。'),
      pair('150 meters divided by 0.1014 seconds is about 1,480 meters per second.',
        '150 米除以 0.1014 秒，约等于 1480 米每秒。'),
      pair('150 meters divided by 0.000000667 seconds is about 225 million meters per second.',
        '150 米除以 0.000000667 秒，约等于每秒 2.25 亿米。')
    ];
    const formulaNodes = [...document.querySelectorAll('.wave-equation, .wave-number')];
    Lab.onLang(() => {
      staticNodes.forEach((element, index) => {
        if (element.closest('main, .wave-hero')) element.dataset.readPara = JSON.stringify([Lab.L(staticCopy[index])]);
      });
      formulaNodes.forEach((element, index) => setSpoken(element, formulas[index]));
      for (const button of document.querySelectorAll('.lab-lang button')) {
        button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang));
      }
      updateInstruments();
      updatePhase();
      updateSonar();
      updateButtons();
      for (const key of ['theme', 'voice']) {
        const button = document.querySelector('.lab-' + key);
        button.title = Lab.L(words[key]);
        button.setAttribute('aria-label', button.title);
      }
      document.querySelectorAll('[data-alt-zh]').forEach(img => {
        img.dataset.altEn ??= img.alt;
        img.alt = Lab.L(pair(img.dataset.altEn, img.dataset.altZh));
      });
      document.querySelectorAll('[data-aria-zh]').forEach(element => {
        element.dataset.ariaEn ??= element.getAttribute('aria-label');
        element.setAttribute('aria-label', Lab.L(pair(element.dataset.ariaEn, element.dataset.ariaZh)));
      });
    });
    const resize = new ResizeObserver(() => {
      for (const lane of lanes) {
        lane.surface.resize();
        drawLane(lane);
      }
      particleSurface.resize();
      drawParticles();
    });
    const visibility = new IntersectionObserver(entries => {
      for (const entry of entries) {
        stages.get(entry.target).visible = entry.isIntersecting;
      }
      schedule();
    });
    for (const stage of stages.keys()) visibility.observe(stage);
    resize.observe(particleSurface.canvas);
    for (const lane of lanes) {
      const canvas = lane.surface.canvas;
      resize.observe(canvas);
      lane.select.addEventListener('change', () => {
        updateInstruments();
        restartRace();
      });
      dragOn(canvas, event => {
        const bounds = canvas.getBoundingClientRect();
        const proportion = (event.clientX - bounds.left - trackInset) / (bounds.width - 2 * trackInset);
        const next = clamp(Math.round(proportion * maxDistance / 10) * 10, 30, maxDistance);
        if (next === Number(distance.value)) return;
        distance.value = next;
        updateInstruments();
        lanes.forEach(drawLane);
      });
    }
    distance.addEventListener('input', () => {
      updateInstruments();
      lanes.forEach(drawLane);
    });
    temperature.addEventListener('input', () => {
      updateInstruments();
      lanes.forEach(drawLane);
    });
    racePlay.addEventListener('click', () => {
      race.active = !race.active;
      race.once = false;
      if (race.active && race.time >= screenTravel) race.time = 0;
      updateButtons();
      schedule();
    });
    particlePlay.addEventListener('click', () => {
      particle.active = !particle.active;
      if (particle.active && particle.time >= particleCycle) particle.time = 0;
      updateButtons();
      schedule();
    });
    sonarPlay.addEventListener('click', () => {
      sonar.active = !sonar.active;
      updateButtons();
      schedule();
    });
    sonarDepth.addEventListener('input', () => {
      sonar.time = sonar.active ? 0 : Number(sonarDepth.value) / Number(sonarDepth.max);
      updateSonar();
    });
    phase.addEventListener('focus', () => {
      particle.active = false;
      updatePhase();
      updateButtons();
      schedule();
    });
    phase.addEventListener('input', () => {
      particle.time = Number(phase.value) / 100 * particleCycle;
      particle.active = false;
      drawParticles();
      updatePhase();
      updateButtons();
      schedule();
    });
    dragOn(particleSurface.canvas, event => {
      const bounds = particleSurface.canvas.getBoundingClientRect();
      const position = (event.clientX - bounds.left) / bounds.width;
      phase.value = Math.round(clamp((position + .19) / 1.38, 0, 1) * 100);
      phase.dispatchEvent(new Event('input'));
    });
    $('race-replay').addEventListener('click', () => {
      if (motion.matches && !race.active) {
        race.time = race.time === 0 ? screenTravel : 0;
        lanes.forEach(drawLane);
        updateButtons();
        return;
      }
      if (!race.active) {
        race.active = true;
        race.once = true;
      }
      restartRace();
    });
    $('zoom-clock').addEventListener('click', () => changeClock(true));
    $('same-clock').addEventListener('click', () => changeClock(false));
    document.addEventListener('visibilitychange', schedule);
    motion.addEventListener('change', () => {
      if (motion.matches) {
        race.active = false;
        race.once = false;
        particle.active = false;
        sonar.active = false;
        restartRace();
      }
      updateButtons();
      schedule();
    });
    const quizHost = setupQuiz();
    const spoken = items => items.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
    Lab.readAll(() => spoken([
      ...staticCopy,
      ...imageDescriptions,
      ...Object.values(words),
      ...measurements.values(),
      ...lanes.flatMap(lane => Object.values(materials).map(({ name }) =>
        pair(lane.letter + ' · ' + name.en, lane.letter + ' · ' + name.zh)))
    ]).concat(['.qtext > [data-noread]', '.feedback', '.qnext'].flatMap(selector => {
      const node = quizHost.querySelector(selector);
      return node?.textContent && node.getClientRects().length ? [[node.textContent.trim(), Lab.lang]] : [];
    })));
    if (Lab.collectAll) {
      Lab.registerPool(spoken(quiz.flatMap(item => [item.q, ...item.options, item.explain])));
    }
  });
})();
