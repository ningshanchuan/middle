(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const pair = (en, zh) => ({ en, zh });
  const text = {
    clockResult: pair('One tick takes {cabin} on board and {platform} on the platform.', '一格用时：车厢内 {cabin}，站台上 {platform}。'),
    trainGoal: pair('★ You found it! The platform tick is within 0.1 ns of 2 ns.', '★ 找到了！站台测得的一格用时与 2 纳秒相差不到 0.1 纳秒。'),
    trainLow: pair('Aim for 2 ns. Slide faster to stretch the platform tick.', '目标是 2 纳秒。再快一点，站台测得的一格会更长。'),
    trainHigh: pair('Aim for 2 ns. Slide slower to shorten the platform tick.', '目标是 2 纳秒。再慢一点，站台测得的一格会更短。'),
    multiplier: pair('Tick multiplier · {n}×', '一格用时的倍数 · {n} 倍'),
    speedValue: pair('{n} percent of light speed', '光速的 {n}%'),
    nanoseconds: pair('{n} ns', '{n} 纳秒'),
    age: pair('Age {n}', '{n} 岁'),
    elapsed: pair('{n} years passed', '过了 {n} 年'),
    gap: pair('{n} years', '{n} 年'),
    destination: pair('{star} · {distance} light-years', '{star} · {distance} 光年'),
    measuredLength: pair('Platform reading · {n} m', '站台读数 · {n} 米'),
    energy: pair('Total energy · {n}× the train’s energy at rest', '总能量 · 列车静止时能量的 {n} 倍'),
    satFixedNet: pair('Clocks in sync · 0 microseconds apart', '两钟同步 · 相差 0 微秒'),
    satAheadNet: pair('Satellite ahead by {n} microseconds after one day', '一天后，卫星钟比地面钟快 {n} 微秒'),
    satEffect: pair('{sign}{n} microseconds per day', '每天 {sign}{n} 微秒'),
    satRange: pair('One signal’s range error · {km} km', '单颗卫星的信号测距偏差 · {km} 千米'),
    satZero: pair('Range drift from this effect · 0 km', '这项效应造成的测距偏差 · 0 千米'),
    muonArrival: pair('About {n} out of 100 arrive', '每 100 个缪子，约有 {n} 个到达'),
    muonGround: pair('Average distance: {n} km. With no time dilation, it would be {plain} km.', '平均飞行距离是 {n} 千米。如果没有时间膨胀，平均只能飞 {plain} 千米。'),
    muonRide: pair('The ground rushes toward the muon. The moving 10 km gap measures just {n} km.', '地面迎着缪子冲过来。跟着缪子量，这段原本 10 千米的距离只有 {n} 千米。'),
    proximaAlt: pair('A bright white star with four rays in a field of smaller stars', '一颗亮白色的星，四道亮芒伸向周围的小星点'),
    gpsAlt: pair('A gold satellite with blue solar wings above Earth', '地球上空的金色卫星，两侧伸出蓝色太阳能板')
  };
  const stars = [
    { name: pair('Proxima Centauri', '比邻星'), distance: 4.24, color: '#ffad82' },
    { name: pair('Barnard’s Star', '巴纳德星'), distance: 6, color: '#f8aeb3' },
    { name: pair('Sirius', '天狼星'), distance: 8.6, color: '#abd9ff' }
  ];
  const satellites = {
    gps: { motion: -7.21, gravity: 45.65 },
    beidou: { motion: -6.86, gravity: 46.34 }
  };
  const cKmPerMicrosecond = .299792458;
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const { gamma, draw, plot } = window.RelativityTrain;
  const num = (value, digits = 0) => value.toFixed(digits);
  const percent = input => Number(input.value) / 100;
  const fill = (sentence, variables) => sentence.replace(/\{(\w+)\}/g, (token, key) => variables[key] ?? token);
  const localized = (row, variables = {}) => fill(Lab.L(row), variables);
  const tell = (id, key, variables) => {
    const wording = key ? localized(text[key], variables) : '';
    if ($(id).textContent !== wording) $(id).textContent = wording;
  };
  const progressBar = (id, fraction) => { $(id).style.transform = 'scaleX(' + fraction + ')'; };
  const trainSpeed = $('trainSpeed');
  const challengeSpeed = $('challengeSpeed');
  const trainPause = $('trainPause');
  const cabinCanvas = $('trainCabin');
  const platformCanvas = $('trainStation');
  const plotCanvas = $('gammaPlot');

  function sliderValue(input, outputId) {
    $(outputId).textContent = input.value + '%';
    input.setAttribute('aria-valuetext', localized(text.speedValue, { n: input.value }));
  }

  function playback(duration, update, done) {
    if (motionPreference.matches) {
      update(1);
      done?.();
      return () => {};
    }
    let frame;
    const start = performance.now();
    function tick(now) {
      const progress = motionPreference.matches ? 1 : Math.min(1, (now - start) / duration);
      update(progress);
      if (progress < 1) frame = requestAnimationFrame(tick);
      else done?.();
    }
    update(0);
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }

  function watchSize(element, redraw) {
    new ResizeObserver(redraw).observe(element);
  }

  const clock = { fraction: 1, inView: false, paused: false, announced: false, timer: 0, cancel: () => {} };

  function drawClock() {
    const beta = percent(trainSpeed);
    const cabin = Math.min(1, clock.fraction * gamma(beta));
    draw(cabinCanvas, platformCanvas, beta, cabin, clock.fraction);
    progressBar('cabinProgress', cabin);
    progressBar('stationProgress', clock.fraction);
  }
  function drawPlot() {
    if ($('trainMore').open) plot(plotCanvas, percent(trainSpeed));
  }
  function clockWords() {
    const factor = gamma(percent(trainSpeed));
    const platform = { n: num(factor, 2) };
    sliderValue(trainSpeed, 'trainRate');
    sliderValue(challengeSpeed, 'challengeRate');
    tell('trainTime', 'nanoseconds', { n: '1.00' });
    tell('stationTime', 'nanoseconds', platform);
    tell('gammaNow', 'multiplier', platform);
    const target = Math.abs(factor - 2) <= .1 ? 'trainGoal' : factor < 2 ? 'trainLow' : 'trainHigh';
    tell('trainChallenge', target);
    $('trainChallenge').classList.toggle('earned', target === 'trainGoal');
  }
  function announceClock() {
    clock.announced = true;
    tell('trainAnnounce', 'clockResult', {
      cabin: $('trainTime').textContent, platform: $('stationTime').textContent
    });
  }
  function stopClock() {
    clearTimeout(clock.timer);
    clock.cancel();
  }
  function queueFlash(delay) {
    if (clock.inView && !clock.paused && !motionPreference.matches && !document.hidden) {
      clock.timer = setTimeout(sendFlash, delay);
    }
  }
  function sendFlash(announce = false) {
    stopClock();
    clock.cancel = playback(850 * gamma(percent(trainSpeed)), fraction => {
      clock.fraction = fraction;
      drawClock();
    }, () => {
      if (announce) announceClock();
      queueFlash(950);
    });
  }
  function refreshAutoplay() {
    stopClock();
    queueFlash(0);
  }
  function syncMotionPreference() {
    trainPause.disabled = motionPreference.matches;
    clock.fraction = 1;
    drawClock();
    refreshAutoplay();
  }
  $('trainReplay').addEventListener('click', () => sendFlash(true));
  trainPause.addEventListener('click', () => {
    clock.paused = !clock.paused;
    trainPause.setAttribute('aria-pressed', String(clock.paused));
    refreshAutoplay();
  });
  motionPreference.addEventListener('change', syncMotionPreference);
  document.addEventListener('visibilitychange', refreshAutoplay);
  for (const speed of [trainSpeed, challengeSpeed]) {
    speed.addEventListener('input', () => {
      stopClock();
      trainSpeed.value = challengeSpeed.value = speed.value;
      clock.fraction = 1;
      clockWords();
      drawClock();
      drawPlot();
    });
    speed.addEventListener('change', () => {
      announceClock();
      queueFlash(420);
    });
  }
  watchSize(cabinCanvas, drawClock);
  watchSize(platformCanvas, drawClock);
  watchSize(plotCanvas, drawPlot);
  $('trainMore').addEventListener('toggle', drawPlot);

  const twins = { progress: 1, cancel: () => {} };
  const starSelect = $('tripStar');
  const tripSpeed = $('tripSpeed');
  stars.forEach((star, index) => starSelect.add(new Option(Lab.L(star.name), index)));

  function tripTimes(star, beta) {
    const earth = 2 * star.distance / beta;
    return { earth, ship: earth / gamma(beta) };
  }
  function twinRoute() {
    const progress = twins.progress;
    const position = progress <= .5 ? progress * 2 : (1 - progress) * 2;
    $('tripShip').style.transform = 'translateX(' + position * 100 + '%)';
    $('tripShip').classList.toggle('homebound', progress > .5 && progress < 1);
    $('tripShip').classList.toggle('in-flight', progress > 0 && progress < 1);
    progressBar('earthProgress', progress);
    progressBar('shipProgress', progress / gamma(percent(tripSpeed)));
  }
  function twinWords() {
    const star = stars[starSelect.selectedIndex];
    const { earth, ship } = tripTimes(star, percent(tripSpeed));
    tell('tripDestination', 'destination', { star: Lab.L(star.name), distance: star.distance });
    $('tripStarArt').style.setProperty('--star', star.color);
    sliderValue(tripSpeed, 'tripRate');
    tell('earthAge', 'age', { n: num(14 + earth, 1) });
    tell('shipAge', 'age', { n: num(14 + ship, 1) });
    tell('earthYears', 'elapsed', { n: num(earth, 1) });
    tell('shipYears', 'elapsed', { n: num(ship, 1) });
    tell('ageGap', 'gap', { n: num(earth - ship, 1) });
  }
  function fly() {
    twins.cancel();
    twins.cancel = playback(2500, progress => {
      twins.progress = progress;
      twinRoute();
    });
  }
  $('tripReplay').addEventListener('click', fly);
  starSelect.addEventListener('change', () => {
    twinWords();
    fly();
  });
  tripSpeed.addEventListener('input', () => {
    twins.cancel();
    twins.progress = 1;
    twinRoute();
    twinWords();
  });

  function rulerWords() {
    const speed = $('lengthSpeed');
    const factor = gamma(percent(speed));
    sliderValue(speed, 'lengthRate');
    $('rulerArt').style.setProperty('--ruler-width', 100 / factor + '%');
    tell('rulerLength', 'measuredLength', { n: num(100 / factor, 1) });
    tell('energyNow', 'energy', { n: num(factor, 2) });
    progressBar('energyBar', factor / gamma(.99));
  }
  $('lengthSpeed').addEventListener('input', rulerWords);

  let corrected = false;
  function satelliteWords() {
    const system = $('satSystem').value;
    const { motion, gravity } = satellites[system];
    const offset = motion + gravity;
    const km = offset * cKmPerMicrosecond;
    tell('satMotion', 'satEffect', { sign: '−', n: num(-motion, 2) });
    tell('satGravity', 'satEffect', { sign: '+', n: num(gravity, 2) });
    tell('satNet', corrected ? 'satFixedNet' : 'satAheadNet', { n: num(offset, 2) });
    $('satMarker').style.left = (26 + (corrected ? 0 : offset * 1.35)) + '%';
    $('satSync').classList.toggle('aligned', corrected);
    $('orbitArt').classList.toggle('beidou', system === 'beidou');
    tell('satDistance', corrected ? 'satZero' : 'satRange', { km: num(km, 2) });
    $('satCorrect').setAttribute('aria-pressed', String(corrected));
  }

  function animateClass(element, name) {
    element.classList.remove(name);
    void element.offsetWidth;
    element.classList.add(name);
  }
  function ping() {
    animateClass($('orbitArt'), 'sending');
  }
  $('satSystem').addEventListener('change', () => {
    satelliteWords();
    ping();
  });
  $('satCorrect').addEventListener('click', () => {
    corrected = !corrected;
    satelliteWords();
    ping();
  });

  const muonSpeed = $('muonSpeed');
  const muonLayer = $('muonDots');
  const muonDots = Array.from({ length: 32 }, (_, index) => {
    const dot = document.createElement('i');
    dot.className = 'muon-dot';
    dot.style.left = (4 + index * 92 / 31) + '%';
    muonLayer.appendChild(dot);
    return dot;
  });
  function muonData(beta) {
    const factor = gamma(beta);
    const plain = beta * cKmPerMicrosecond * 2.197;
    return { factor, plain, mean: plain * factor };
  }
  function muonWords() {
    const { factor, plain, mean } = muonData(percent(muonSpeed));
    sliderValue(muonSpeed, 'muonRate');
    tell('muonArrival', 'muonArrival', { n: num(100 * Math.exp(-10 / mean)) });
    tell('muonGround', 'muonGround', { n: num(mean, 1), plain: num(plain, 2) });
    tell('muonRide', 'muonRide', { n: num(10 / factor, 2) });
    progressBar('muonFrameBar', 1 / factor);
  }
  function drawShower() {
    const height = Math.max(0, muonLayer.clientHeight - 9);
    const { mean } = muonData(percent(muonSpeed));
    muonDots.forEach((dot, index) => {
      // Even survival quantiles, permuted to spread the arrivals across the detector.
      const rank = ((index * 13) % muonDots.length + .5) / muonDots.length;
      const fraction = Math.min(1, -Math.log(rank) * mean / 10);
      dot.style.setProperty('--end', height * fraction);
      dot.style.setProperty('--fall-time', Math.round(1180 * fraction) + 'ms');
      dot.classList.toggle('arrived', fraction === 1);
    });
  }
  function shower() {
    drawShower();
    animateClass(muonLayer, 'falling');
  }
  muonSpeed.addEventListener('input', () => {
    muonLayer.classList.remove('falling');
    muonWords();
    drawShower();
  });
  muonSpeed.addEventListener('change', shower);
  $('muonReplay').addEventListener('click', shower);
  watchSize(muonLayer, drawShower);

  const previews = new Map([[$('tripArt'), fly], [$('orbitArt'), ping], [$('muonSky'), shower]]);
  const exhibitObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.target === platformCanvas) {
        clock.inView = entry.isIntersecting;
        refreshAutoplay();
      } else if (entry.isIntersecting) {
        previews.get(entry.target)();
        exhibitObserver.unobserve(entry.target);
      }
    }
  }, { threshold: .25 });
  exhibitObserver.observe(platformCanvas);
  for (const stage of previews.keys()) exhibitObserver.observe(stage);

  const quiz = [
    {
      q: pair('Toss a ball upward on a train moving straight at steady speed. Where does it land?', '列车匀速直行时，把球竖直抛起。球会落在哪里？'),
      options: [pair('Back in the thrower’s hand', '抛球的人手里'), pair('Behind the thrower', '抛球的人身后'), pair('Ahead of the thrower', '抛球的人前面')],
      answer: 0,
      explain: pair('The ball shares the train’s forward motion. Physics works as usual inside.', '球跟列车一起向前运动。车厢里的物理规律和站台上的一样。')
    }, {
      q: pair('A moving train sends out a flash. Who measures the greater light speed in vacuum?', '飞驰的列车发出一道光。谁测出的真空光速更大？'),
      options: [pair('The platform observer', '站台上的人'), pair('The rider', '乘车的人'), pair('Both measure the same speed', '两人测得一样')],
      answer: 2,
      explain: pair('Steady observers measure the same light speed in vacuum, even when the source moves.', '即使光源在动，做匀速直线运动的观察者测得的真空光速也一样。')
    }, {
      q: pair('Why do platform clocks measure a longer tick for the moving light clock?', '为什么站台上的钟测出移动光钟的一格用时更长？'),
      options: [pair('The mirrors get farther apart vertically', '两面镜子的上下距离变大'), pair('Light follows a longer path at the same speed', '光速相同，光走的路更长'), pair('The light moves more slowly', '光传播得更慢')],
      answer: 1,
      explain: pair('The mirrors move sideways during the bounce. The diagonal path is longer.', '光反射的过程中，镜子也在横向移动。斜着走的路更长。')
    }, {
      q: pair('Lin flies to a star and returns. Why can the twins reunite at different ages?', '小林飞到一颗恒星再返回。为什么双胞胎重逢时年龄会不同？'),
      options: [pair('The ship’s clocks break', '飞船上的钟坏了'), pair('Both twins take the same path', '双胞胎走了相同的时空路线'), pair('Lin turns around. They take different paths through space and time.', '小林掉头返回，两人走过的时空路线不同。')],
      answer: 2,
      explain: pair('The clock aboard the ship records less elapsed time on this round trip.', '在这次往返中，飞船上的钟累积的时间较短。')
    }, {
      q: pair('How does a platform observer measure the passing train’s length?', '站台上的人怎样测量驶过的列车长度？'),
      options: [pair('Mark both ends at the same platform time', '在站台上同时记下车头和车尾的位置'), pair('Mark the front now and the back later', '先记车头位置，过一会儿再记车尾'), pair('Time the sound of its horn', '给列车鸣笛计时')],
      answer: 0,
      explain: pair('The ends keep moving. Use both positions from the same instant to measure length.', '车头和车尾一直在动。要用同一时刻的两个位置来量长度。')
    }, {
      q: pair('Can a spaceship with mass reach the speed of light?', '有质量的飞船能加速到光速吗？'),
      options: [pair('Yes, by traveling far enough', '能，只要飞得足够远'), pair('No, reaching it would take infinite energy', '不能，达到光速需要无限多的能量'), pair('Yes, if it turns around', '能，只要掉头')],
      answer: 1,
      explain: pair('The energy needed keeps rising without limit as the ship nears light speed.', '飞船越接近光速，所需的能量越大，而且没有上限。')
    }, {
      q: pair('Why do the GPS and BeiDou example clocks need a correction?', '为什么例子里的 GPS 和北斗卫星钟都需要校时？'),
      options: [pair('Speed and gravity change their rates', '速度和引力会改变钟的快慢'), pair('Radio waves stop in space', '无线电波在太空中会停下'), pair('Their clocks lose a whole day each orbit', '卫星每绕一圈，钟就少走一天')],
      answer: 0,
      explain: pair('Height speeds up the clock more than orbital motion slows it down.', '在高处走快的时间，比高速运动导致走慢的时间更多。')
    }, {
      q: pair('From Earth’s frame, why can fast muons reach ground detectors?', '从地面的参考系看，高速缪子为什么能到达地面探测器？'),
      options: [pair('They travel faster than light', '它们比光还快'), pair('They never decay', '它们永远不会衰变'), pair('Their average lifetime is longer in Earth’s frame', '从地面测得它们的平均寿命更长')],
      answer: 2,
      explain: pair('Time dilation gives fast muons more time, as measured from Earth, to reach the ground.', '从地面看，时间膨胀使高速缪子有更多时间飞到地面。')
    }
  ];

  function rows(items) {
    return items.flatMap(item => [[item.en, 'en'], [item.zh, 'zh']]).filter(([wording]) => wording);
  }
  const renderedPair = (key, variables) => pair(fill(text[key].en, variables), fill(text[key].zh, variables));
  const staticText = Array.from(document.querySelectorAll('.rel [data-zh], .rel [data-zh-html], .rel-skip'), el => {
    if (el.closest('[data-noread]')) return null;
    if (el.dataset.zh) return pair((el.dataset.en ?? el.textContent).trim(), el.dataset.zh);
    const template = document.createElement('template');
    template.innerHTML = el.dataset.enHtml ?? el.innerHTML;
    const english = template.content.textContent.trim().replace(/\s+/g, ' ');
    template.innerHTML = el.dataset.zhHtml;
    return pair(english, template.content.textContent.trim().replace(/\s+/g, ' '));
  }).filter(Boolean);
  const footerNote = pair('Enrichment · Motion, light, GPS and BeiDou', '课外拓展 · 机械运动、光、GPS 与北斗');
  const voiceLabel = pair('Read-aloud voice', '朗读声音');
  const fullscreenText = [pair('Full screen', '全屏'), pair('Exit full screen', '退出全屏')];
  const navText = Array.from(document.querySelectorAll('[data-nav]'), el => pair(el.dataset.nav, el.dataset.navZh));
  let preview;
  const stableText = Object.values(text).filter(item => !item.en.includes('{'));
  const starText = stars.flatMap(star => [
    star.name,
    pair(fill(text.destination.en, { star: star.name.en, distance: star.distance }),
      fill(text.destination.zh, { star: star.name.zh, distance: star.distance }))
  ]);
  const liveReadingIds = [
    'trainTime', 'stationTime', 'trainAnnounce', 'trainRate', 'challengeRate', 'gammaNow', 'tripRate', 'tripDestination', 'trainChallenge',
    'earthAge', 'shipAge', 'earthYears', 'shipYears', 'ageGap', 'lengthRate', 'rulerLength',
    'energyNow', 'satMotion', 'satGravity', 'satNet', 'satDistance', 'muonRate', 'muonArrival', 'muonGround', 'muonRide'
  ];
  Lab.readAll(() => [
    ...rows([...staticText, ...stableText, ...starText, ...navText, ...fullscreenText, footerNote, voiceLabel, Lab.UI.theme, ...(preview ? [preview] : [])]),
    ...liveReadingIds.map(id => [$(id).textContent.trim(), Lab.lang]).filter(([wording]) => wording),
    ...(Lab.blockTexts?.(document.querySelector('main')) || [])
  ]);

  // Register the complete quiz bank and the finite set of displayed model readouts for offline voices.
  if (Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(() => {
      const readings = [];
      const add = (key, variables) => readings.push(renderedPair(key, variables));
      for (let speed = 0; speed <= 99; speed++) {
        const beta = speed / 100;
        const factor = gamma(beta);
        const value = num(factor, 2);
        readings.push(pair(speed + '%', speed + '%'));
        add('speedValue', { n: speed });
        add('measuredLength', { n: num(100 / factor, 1) });
        add('energy', { n: value });
        if (speed <= 96) {
          const platform = renderedPair('nanoseconds', { n: value });
          const cabin = renderedPair('nanoseconds', { n: '1.00' });
          readings.push(platform, pair(
            fill(text.clockResult.en, { cabin: cabin.en, platform: platform.en }),
            fill(text.clockResult.zh, { cabin: cabin.zh, platform: platform.zh })
          ));
          add('multiplier', { n: value });
        }
        if (speed < 40) continue;
        for (const star of stars) {
          const { earth, ship } = tripTimes(star, beta);
          add('age', { n: num(14 + earth, 1) });
          add('age', { n: num(14 + ship, 1) });
          add('elapsed', { n: num(earth, 1) });
          add('elapsed', { n: num(ship, 1) });
          add('gap', { n: num(earth - ship, 1) });
        }
      }
      for (const { motion, gravity } of Object.values(satellites)) {
        const offset = motion + gravity;
        const km = offset * cKmPerMicrosecond;
        add('satEffect', { sign: '−', n: num(-motion, 2) });
        add('satEffect', { sign: '+', n: num(gravity, 2) });
        add('satAheadNet', { n: num(offset, 2) });
        add('satRange', { km: num(km, 2) });
      }
      for (let tenths = 950; tenths <= 998; tenths++) {
        const speed = tenths / 10;
        const { factor, plain, mean } = muonData(speed / 100);
        readings.push(pair(speed + '%', speed + '%'));
        add('speedValue', { n: speed });
        add('muonArrival', { n: num(100 * Math.exp(-10 / mean)) });
        add('muonGround', { n: num(mean, 1), plain: num(plain, 2) });
        add('muonRide', { n: num(10 / factor, 2) });
      }
      readings.push(...[1, 2, 3].map(n => pair(n + '×', n + '×')));
      return rows(readings);
    });
    Lab.registerPool(() => {
      const { q, done, right, wrong, again, nextQ } = Lab.UI;
      const bank = quiz.flatMap(item => {
        const correct = item.options[item.answer];
        return [item.q, ...item.options, item.explain, pair(wrong.en + correct.en, wrong.zh + correct.zh)];
      });
      for (let n = 0; n <= quiz.length; n++) {
        const variables = { n, t: quiz.length, s: n };
        if (n > 0) bank.push(pair(fill(q.en, variables), fill(q.zh, variables)));
        bank.push(pair(fill(done.en, variables), fill(done.zh, variables)));
      }
      return rows([...bank, right, again, nextQ]);
    });
  }

  Lab.ready(() => {
    // A direct visit also gets a title while the hub entry is awaiting publication.
    preview = !Lab.topic && Lab.subject?.all?.find(topic => topic.id === 'relativity');
    if (preview) {
      const crumb = document.querySelector('.lab-nav .crumb');
      if (crumb) {
        const title = document.createElement('span');
        const label = document.createElement('span');
        title.className = 't';
        label.textContent = preview.en;
        label.dataset.zh = preview.zh;
        title.append('/ ', label);
        crumb.append(title);
      }
    }
    const quizHost = $('relQuiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const question = quizHost.querySelector('.qtext');
    const next = quizHost.querySelector('.qnext');
    question.tabIndex = -1;
    quizHost.querySelector('.feedback').setAttribute('role', 'status');
    quizHost.querySelector('.explain').id = 'relQuizExplain';
    next.setAttribute('aria-describedby', 'relQuizExplain');
    quizHost.addEventListener('click', event => {
      if (event.target === next) question.focus();
      else if (event.target.matches('.opt') && event.target.disabled) next.focus({ preventScroll: true });
    });

    const footer = document.querySelector('.lab-footer p');
    const voice = document.querySelector('.lab-voice');
    const theme = document.querySelector('.lab-theme');
    const home = document.querySelector('.lab-nav .home');
    const subject = document.querySelector('.lab-nav .crumb a');
    Lab.onLang(() => {
      if (preview) document.title = Lab.L(preview) + ' · ' + Lab.L(Lab.UI.home);
      if (footer) footer.textContent = Lab.L(footerNote);
      if (home) home.setAttribute('aria-label', Lab.L(Lab.UI.home));
      if (subject) subject.setAttribute('aria-label', Lab.L(Lab.subject));
      for (const [control, label] of [[voice, voiceLabel], [theme, Lab.UI.theme]]) {
        if (!control) continue;
        control.title = Lab.L(label);
        control.setAttribute('aria-label', control.title);
      }
      $('proximaImage').alt = Lab.L(text.proximaAlt);
      $('gpsImage').alt = Lab.L(text.gpsAlt);
      stars.forEach((star, index) => { starSelect.options[index].text = Lab.L(star.name); });
      clockWords();
      if (clock.announced) announceClock();
      syncMotionPreference();
      drawPlot();
      twinWords();
      twinRoute();
      rulerWords();
      satelliteWords();
      muonWords();
      drawShower();
      // Pinyin and its navigation control take up space. Apply them with the translation.
      window.LabPinyin?.refresh();
    });
  });
})();
