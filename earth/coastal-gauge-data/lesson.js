(() => {
  const pair = (en, zh) => ({en, zh});
  const q = (question, options, answer, explanation) => ({q:question, options, answer, explain:explanation});
  const quiz = [
    q(pair('Which line estimates the regular rise and fall driven by the Moon and Sun?', '哪条线表示主要由月球和太阳引起的海水周期性升降？'), [
      pair('Predicted tide', '预报潮位'), pair('Observed water during Matthew', '马修期间的实测水位'),
      pair('The zero line', '零线'), pair('The air pressure record', '气压记录')
    ], 0, pair('The prediction describes the astronomical tide. Observed water also includes effects from weather and other factors.', '预报潮位反映天文潮的变化。实测水位还受到天气等因素的影响。')),
    q(pair('Fort Pulaski recorded 2.592 m when the predicted tide was 0.299 m. What was the residual?', '普拉斯基堡的实测水位为 2.592 米，预报潮位为 0.299 米。残差是多少？'), [
      pair('2.293 m', '2.293 米'), pair('2.891 m', '2.891 米'),
      pair('−2.293 m', '−2.293 米'), pair('0.299 m', '0.299 米')
    ], 0, pair('Subtract the prediction from the observation. The positive result puts the observed water above the predicted tide.', '用实测水位减去预报潮位。残差为正，说明实测水位高于预报潮位。')),
    q(pair('One log marks 07:42 UTC. Which local reading matches it during this event?', '一份记录标着 07:42 UTC。风暴期间，它对应哪一个当地时刻？'), [
      pair('03:42 EDT', '03:42 EDT'), pair('07:42 EDT', '07:42 EDT'),
      pair('11:42 EDT', '11:42 EDT'), pair('07:46 EDT', '07:46 EDT')
    ], 0, pair('EDT is four hours behind UTC. Both labels describe the same moment after the conversion.', '美国东部夏令时间（EDT）比 UTC 慢 4 小时。换算后的两个时间表示同一时刻。')),
    q(pair('You raise the shared zero line by 0.5 m. What changes?', '把共同的零线抬高 0.5 米，哪些量会改变？'), [
      pair('Both height readings fall by 0.5 m. The residual stays the same.', '两个读数都减少 0.5 米，残差不变。'),
      pair('Both height readings rise by 0.5 m.', '两个读数都增加 0.5 米。'),
      pair('Only the predicted height falls.', '只有预报潮位的读数减小。'),
      pair('Only the residual falls.', '只有残差减小。')
    ], 0, pair('Both readings are measured from the new zero. Subtracting the same amount from each leaves their difference unchanged.', '两个读数都从新的零线量起。两项减去相同的数，差保持不变。')),
    q(pair('Each station uses its own mean higher high water as zero. How can you compare their actual elevations?', '两站各用本站的平均较高潮位作零点。怎样比较两处水面实际有多高？'), [
      pair('Convert both readings to one shared datum and unit.', '把两个读数换算到同一基准，使用同一单位。'),
      pair('Compare the numbers as they are.', '直接比较原来的数字。'),
      pair('Add the predicted levels to the observed levels.', '把实测水位与预报潮位相加。'),
      pair('Use the largest value from each graph.', '分别取两张图上的最大值。')
    ], 0, pair('Local tidal zeros can sit at different elevations. A shared datum makes the heights comparable.', '各站的潮汐零点可能高度不同。统一基准后，两个水位才可以直接比较。')),
    q(pair('Why can the maximum total water level occur later than the largest residual?', '为什么最高总水位可能出现在最大残差之后？'), [
      pair('The tide may still be rising while the residual shrinks.', '残差在减小，但天文潮可能仍在上涨。'),
      pair('A negative residual always means more flooding.', '残差为负时，淹水一定更严重。'),
      pair('Every tide gauge stops recording at high tide.', '每座潮位站在高潮时都会停止记录。'),
      pair('The predicted tide is always zero during a storm.', '风暴期间的预报潮位总为零。')
    ], 0, pair('A rising tide can add more height than the shrinking residual takes away. Total water can keep rising.', '天文潮的涨幅可能大于残差的降幅。这时，总水位还会继续上升。')),
    q(pair('At 07:42 UTC the Fort Pulaski residual was larger. Which next step helps explain why?', '07:42 UTC 时，普拉斯基堡的残差较大。接下来怎样调查原因？'), [
      pair('Compare winds and pressure with coastal shape and water depth.', '结合岸线形状和水深，比较风与气压的记录。'),
      pair('Assume the coast with the larger residual always has faster winds.', '认定残差较大的海岸风速总是更快。'),
      pair('Use a reading from another day as if it were simultaneous.', '把另一天的读数当作同一时刻的数据。'),
      pair('Set all readings to zero.', '把所有读数设成零。')
    ], 0, pair('Wind and pressure records give clues. The shape and depth of the coast affect how the water responds.', '风和气压记录能提供线索。岸线形状和水深会影响海水的变化。')),
    q(pair('The wind plot has a gap at your chosen time. What does the gap tell you?', '你选中的时刻，风速图上出现断点。这说明什么？'), [
      pair('There is no usable wind reading at that time.', '这一刻没有可用的风速读数。'),
      pair('The measured wind speed was zero.', '测得的风速为零。'),
      pair('The water level must also be missing.', '这一刻也一定缺少水位读数。'),
      pair('The wind was blowing from the north.', '当时吹的是北风。')
    ], 0, pair('A gap marks a missing or flagged measurement. A valid zero would be a point on the wind plot.', '断点表示缺少读数或读数被标为不可用。有效的零值在图上会有对应的数据点。'))
  ];

  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(() => quiz.flatMap(item => [item.q, ...item.options, item.explain]
      .map(copy => [Lab.L(copy), Lab.lang])));
  }

  Lab.ready(() => {
    const byId = id => document.getElementById(id);
    const L = (en, zh) => Lab.L(pair(en, zh));
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const timeSlider = byId('coast-time');
    const weatherSlider = byId('weather-time');
    const datumSlider = byId('datum-shift');
    const playButtons = [byId('coast-play'), byId('weather-play')];
    const zone = byId('coast-zone');
    const weatherButton = byId('show-wind');
    const pressureButton = byId('show-pressure');
    const maximum = coastRecords[0].length - 1;
    const example = 137;
    const receding = 219;
    const start = Date.UTC(2016, 9, 7, 18);
    const sampleMinutes = 6;
    const stations = ['fort', 'chs'].map((key, i) => {
      const data = coastRecords[i];
      const water = byId(key + '-plot');
      const weather = byId(key + '-weather');
      return {
        data, water, weather,
        scene:coastDisplay.shoreline(byId(key + '-view'), i === 1),
        waterPlot:coastDisplay.plots(water, data),
        weatherPlot:coastDisplay.plots(weather, data, true),
        stats:byId(key + '-values').querySelectorAll('dd'),
        ticks:byId(key + '-plot-times').children,
        weatherValue:byId(key + '-weather-value'),
        heroGap:byId(key + '-gap')
      };
    });
    let position = Number(timeSlider.value);
    let index = Math.round(position);
    let offset = 0;
    let local = false;
    let channel = 2;
    let pinned = null;
    let playing = !reduced.matches;
    const visibleScopes = new Set();
    let previous = null;
    let frameId = 0;
    let phase = 0;

    const dash = '−';
    const number = (mm, signed = false) => {
      const sign = mm < 0 ? dash : signed && mm > 0 ? '+' : '';
      return sign + (Math.abs(mm) / 1000).toFixed(3);
    };
    const unit = () => L('m', '米');
    const level = (mm, signed = false) => number(mm, signed) + ' ' + unit();
    const playCopy = active => active ? L('Pause replay', '暂停重放') : L('Play replay', '播放记录');
    const zoneCopy = useLocal => useLocal ? L('Show UTC', '显示 UTC') : L('Show local time', '显示当地时间');
    const rest = () => L('No reading at this time', '此时没有可用读数');
    const weatherUnits = selected => selected === 2 ? L('Wind speed · meters per second', '风速 · 米/秒')
      : L('Air pressure · hectopascals', '气压 · 百帕');
    const shiftCopy = value => value === 0 ? '0 ' + unit()
      : `${value > 0 ? '+' : dash}${(Math.abs(value) / 1000).toFixed(1)} ${unit()}`;
    const reference = value => value
      ? L(`Practice zero · ${shiftCopy(value)} from NAVD88`, `练习零线 · 相对 NAVD88 位移 ${shiftCopy(value)}`)
      : L('Reference zero · NAVD88', '参考零点 · NAVD88');
    function clock(i, useLocal = local) {
      const shift = useLocal ? 4 * 60 : 0;
      const instant = new Date(start + (i * sampleMinutes - shift) * 60000);
      const time = instant.toISOString().slice(11, 16);
      const day = instant.getUTCDate();
      const zoneName = useLocal ? 'EDT' : 'UTC';
      return L(`Oct ${day} · ${time} ${zoneName}`, `10 月 ${day} 日 · ${time} ${zoneName}`);
    }

    function readWeather(row, selected = channel) {
      if (row[selected] == null) return rest();
      const value = (row[selected] / 10).toFixed(1);
      if (selected === 4) return L(`${value} hPa`, `${value} 百帕`);
      if (row[selected] === 0) return L('0.0 m/s · calm', '0.0 米/秒 · 静风');
      return L(`${value} m/s · from ${row[3]}°`, `${value} 米/秒 · 风从 ${row[3]}° 方向吹来`);
    }

    function equation(shift = offset) {
      const [obs, pred] = coastRecords[0][example];
      const predicted = pred - shift;
      const term = predicted < 0 ? '(' + number(predicted) + ')' : number(predicted);
      return `${number(obs - shift)} − ${term} = ${level(obs - pred)}`;
    }

    const residual = ([observed, predicted]) => observed - predicted;
    function comparison(i) {
      const [fort, chs] = stations.map(station => residual(station.data[i]));
      const difference = fort - chs;
      if (difference === 0) return L('Both gauges have the same residual.', '两站的残差相同。');
      const site = difference > 0 ? L('Fort Pulaski', '普拉斯基堡') : L('Charleston', '查尔斯顿');
      const gap = level(Math.abs(difference));
      return L(`${site}’s residual is ${gap} higher.`, `${site}的残差大 ${gap}。`);
    }

    function pinnedCopy(i, useLocal = local) {
      const [fort, chs] = stations.map(station => residual(station.data[i]));
      const time = clock(i, useLocal);
      return L(`Pinned · ${time} · Fort Pulaski ${level(fort, true)} · Charleston ${level(chs, true)}`,
        `已记录 · ${time} · 普拉斯基堡 ${level(fort, true)} · 查尔斯顿 ${level(chs, true)}`);
    }

    function momentCopy(i) {
      const [[fo, fp], [co, cp]] = coastRecords.map(station => station[i]);
      return L(`${clock(i)}. Fort Pulaski. Observed ${level(fo - offset)}. Predicted ${level(fp - offset)}. Residual ${level(fo - fp)}. Charleston. Observed ${level(co - offset)}. Predicted ${level(cp - offset)}. Residual ${level(co - cp)}.`,
        `${clock(i)}。普拉斯基堡。实测水位 ${level(fo - offset)}。预报潮位 ${level(fp - offset)}。残差 ${level(fo - fp)}。查尔斯顿。实测水位 ${level(co - offset)}。预报潮位 ${level(cp - offset)}。残差 ${level(co - cp)}。`);
    }

    function updateReadings() {
      const label = clock(index);
      timeSlider.value = weatherSlider.value = index;
      timeSlider.setAttribute('aria-valuetext', label);
      weatherSlider.setAttribute('aria-valuetext', label);
      byId('clock-readout').textContent = byId('weather-clock').textContent = label;
      for (const station of stations) {
        const row = station.data[index];
        const [obs, pred] = row;
        station.stats[0].textContent = level(obs - offset);
        station.stats[1].textContent = level(pred - offset);
        station.stats[2].textContent = station.heroGap.textContent = level(residual(row), true);
        station.weatherValue.textContent = readWeather(row);
      }
      byId('live-comparison').textContent = comparison(index);
    }

    function updatePlay() {
      playButtons.forEach(button => { button.textContent = playCopy(playing); });
    }

    function updatePin() {
      byId('pin-result').textContent = pinned == null ? '' : pinnedCopy(pinned);
      byId('pin-jump').hidden = pinned == null;
    }

    function updateControls() {
      updatePlay();
      zone.textContent = zoneCopy(local);
      byId('time-start').textContent = clock(0);
      byId('time-end').textContent = clock(maximum);
      weatherButton.setAttribute('aria-pressed', String(channel === 2));
      pressureButton.setAttribute('aria-pressed', String(channel === 4));
      byId('weather-units').textContent = weatherUnits(channel);
      const shift = shiftCopy(offset);
      byId('chart-reference').textContent = reference(offset);
      const ticks = [0, maximum / 2, maximum].map(i => clock(i).match(/\d\d:\d\d/)[0]);
      for (const station of stations) ticks.forEach((label, i) => { station.ticks[i].textContent = label; });
      byId('datum-readout').textContent = shift;
      datumSlider.setAttribute('aria-valuetext', shift);
      byId('datum-equation').textContent = equation();
      byId('datum-zero').style.top = `${64 + (299 - offset) / 2293 * 40}%`;
      updatePin();
    }

    function drawScenes() {
      const lo = reduced.matches ? index : Math.floor(position);
      const hi = Math.min(maximum, lo + 1);
      const fraction = reduced.matches ? 0 : position - lo;
      for (const station of stations) {
        const a = station.data[lo];
        const b = station.data[hi];
        station.scene(a[0] + (b[0] - a[0]) * fraction, a[1] + (b[1] - a[1]) * fraction,
          offset, reduced.matches ? 0 : phase);
      }
    }

    function drawPlots() {
      for (const station of stations) {
        station.waterPlot(index, offset);
        station.weatherPlot(index, offset, channel);
      }
    }

    function refresh() {
      updateControls();
      updateReadings();
      drawPlots();
      drawScenes();
    }

    function pause() {
      const wasPlaying = playing;
      playing = false;
      position = index;
      previous = null;
      cancelAnimationFrame(frameId);
      frameId = 0;
      if (wasPlaying) {
        updatePlay();
        drawScenes();
      }
    }

    function seek(value) {
      pause();
      position = index = Math.max(0, Math.min(maximum, Math.round(value)));
      updateReadings();
      drawPlots();
      drawScenes();
    }

    function animate(now) {
      frameId = 0;
      if (!playing || !visibleScopes.size) { previous = null; return; }
      const dt = previous == null ? 0 : Math.min(40, now - previous);
      previous = now;
      phase += dt / 530;
      position = Math.min(maximum, position + dt * .0068);
      const nearest = Math.round(position);
      drawScenes();
      if (nearest !== index) {
        index = nearest;
        updateReadings();
        drawPlots();
      }
      if (position === maximum) pause();
      else frameId = requestAnimationFrame(animate);
    }

    function startFrame() {
      if (visibleScopes.size && playing && !frameId) frameId = requestAnimationFrame(animate);
    }

    function bindPlot(canvas) {
      let down = null;
      const select = event => {
        const box = canvas.getBoundingClientRect();
        const fraction = (event.clientX - box.left - coastDisplay.plotStart) /
          (box.width - coastDisplay.plotStart - coastDisplay.plotEnd);
        seek(fraction * maximum);
      };
      canvas.addEventListener('pointerdown', event => {
        if (!event.isPrimary || event.button !== 0) return;
        down = {x:event.clientX, y:event.clientY, drag:event.pointerType === 'mouse'};
        canvas.setPointerCapture(event.pointerId);
        if (down.drag) select(event);
      });
      canvas.addEventListener('pointermove', event => {
        if (!down || !event.isPrimary) return;
        const dx = Math.abs(event.clientX - down.x);
        const dy = Math.abs(event.clientY - down.y);
        down.drag ||= dx > 5 && dx > dy;
        if (down.drag) select(event);
      });
      canvas.addEventListener('pointerup', event => {
        if (down && event.isPrimary && (down.drag || (Math.abs(event.clientX - down.x) < 9 &&
          Math.abs(event.clientY - down.y) < 9))) select(event);
        down = null;
      });
      canvas.addEventListener('lostpointercapture', () => { down = null; });
    }

    stations.forEach(station => {
      bindPlot(station.water);
      bindPlot(station.weather);
    });
    [timeSlider, weatherSlider].forEach(slider => {
      slider.addEventListener('pointerdown', pause);
      slider.addEventListener('focus', pause);
      slider.addEventListener('input', () => seek(Number(slider.value)));
    });
    byId('worked-jump').addEventListener('click', () => seek(example));
    byId('late-jump').addEventListener('click', () => seek(receding));
    byId('weather-example').addEventListener('click', () => seek(example));
    byId('read-moment').addEventListener('click', () => {
      pause();
      Lab.speak(momentCopy(index));
    });
    playButtons.forEach(button => button.addEventListener('click', () => {
      if (playing) { pause(); return; }
      if (position === maximum) seek(0);
      playing = true;
      updatePlay();
      startFrame();
    }));
    zone.addEventListener('click', () => {
      pause();
      local = !local;
      refresh();
    });
    datumSlider.addEventListener('input', () => {
      pause();
      offset = Number(datumSlider.value);
      refresh();
    });
    byId('datum-reset').addEventListener('click', () => {
      datumSlider.value = 0;
      datumSlider.dispatchEvent(new Event('input'));
    });
    [[weatherButton, 2], [pressureButton, 4]].forEach(([button, next]) => {
      button.addEventListener('click', () => {
        pause();
        channel = next;
        refresh();
      });
    });
    byId('pin-time').addEventListener('click', () => {
      pause();
      pinned = index;
      updatePin();
    });
    byId('pin-jump').addEventListener('click', () => { if (pinned != null) seek(pinned); });

    const charleston = stations[1].data;
    const highest = measure => charleston.reduce((best, row, i) => measure(row) > measure(charleston[best]) ? i : best, 0);
    [['peak-water', highest(row => row[0])], ['peak-gap', highest(residual)]].forEach(([id, sample]) => {
      byId(id).addEventListener('click', () => {
        seek(sample);
        const plot = byId('chs-plot-label');
        plot.focus({preventScroll:true});
        plot.scrollIntoView({block:'center', behavior:reduced.matches ? 'instant' : 'smooth'});
      });
    });

    const sensorSlider = byId('sensor-slider');
    const sensorHeight = 200;
    const meters = cm => (cm / 100).toFixed(2) + ' ' + unit();
    const sensorCopy = height => L(
      `Sensor height ${meters(sensorHeight)} − gap ${meters(sensorHeight - height)} = water level ${meters(height)}`,
      `雷达高度 ${meters(sensorHeight)} − 到水面的距离 ${meters(sensorHeight - height)} = 水位 ${meters(height)}`);
    function updateSensor() {
      const height = Number(sensorSlider.value);
      byId('sensor-readout').textContent = sensorCopy(height);
      sensorSlider.setAttribute('aria-valuetext', meters(height));
      const waterline = 29 + (sensorHeight - height) / sensorHeight * 57;
      byId('sensor-water').style.top = waterline + '%';
      byId('sensor-beam').style.height = (waterline - 29) + '%';
    }
    sensorSlider.addEventListener('input', updateSensor);

    const quizBox = byId('coast-quiz');
    Lab.quiz(quizBox, quiz, {count:quiz.length});
    const questionText = quizBox.querySelector('.qtext');
    const nextQuestion = quizBox.querySelector('.qnext');
    questionText.tabIndex = -1;
    questionText.setAttribute('role', 'heading');
    questionText.setAttribute('aria-level', '3');
    quizBox.querySelector('.feedback').setAttribute('role', 'status');
    quizBox.querySelector('.explain').id = 'coast-quiz-explanation';
    nextQuestion.setAttribute('aria-describedby', 'coast-quiz-explanation');
    quizBox.addEventListener('click', event => {
      if (event.target.closest('.opt')) nextQuestion.focus();
      if (event.target.closest('.qnext')) questionText.focus();
    });
    const photos = [...document.querySelectorAll('[data-alt-zh]')].map(image => ({
      image, alt:pair(image.alt, image.dataset.altZh)
    }));
    Lab.onLang(() => {
      document.title = L('Read the Coast With Two Tide Gauges · Genius Classroom', '两座潮位站，读懂真实海岸水位 · 天才课堂');
      for (const {image, alt} of photos) image.alt = Lab.L(alt);
      refresh();
      updateSensor();
    });
    reduced.addEventListener('change', () => {
      if (reduced.matches) pause();
      refresh();
    });
    const scopes = [byId('replay-scope'), byId('weather-scope')];
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) visibleScopes.add(entry.target);
        else visibleScopes.delete(entry.target);
      }
      startFrame();
    });
    scopes.forEach(scope => observer.observe(scope));
    document.addEventListener('visibilitychange', () => {
      previous = null;
      if (!document.hidden) startFrame();
    });
    const resize = new ResizeObserver(() => {
      drawPlots();
      drawScenes();
    });
    resize.observe(document.querySelector('.coast-exhibit'));
    resize.observe(document.querySelector('.weather-desk'));
    new MutationObserver(drawPlots).observe(document.documentElement, {
      attributes:true, attributeFilter:['data-theme']
    });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', drawPlots);

    Lab.readAll(() => {
      const strings = new Set([
        playCopy(true), playCopy(false), zoneCopy(true), zoneCopy(false), rest(),
        weatherUnits(2), weatherUnits(4), momentCopy(index),
        ...photos.map(({alt}) => Lab.L(alt)),
        ...coastDisplay.ticks.water, ...coastDisplay.ticks.wind, ...coastDisplay.ticks.pressure
      ]);
      // Include closed disclosures and controls that the shared block pass skips.
      const staticNodes = document.querySelectorAll('.coast [data-zh], .coast-title [data-zh]');
      for (const node of staticNodes) {
        strings.add(node.dataset[Lab.lang]);
        const reading = Lab.readUnits(node);
        if (reading?.lang === Lab.lang) reading.parts.forEach(text => strings.add(text));
      }
      for (let height = Number(sensorSlider.min); height <= Number(sensorSlider.max); height += Number(sensorSlider.step)) {
        strings.add(sensorCopy(height));
      }
      for (let i = 0; i <= maximum; i++) {
        strings.add(comparison(i));
        for (const useLocal of [false, true]) {
          strings.add(clock(i, useLocal));
          strings.add(pinnedCopy(i, useLocal));
        }
        for (const {data} of stations) {
          strings.add(level(residual(data[i]), true));
          strings.add(readWeather(data[i], 2));
          strings.add(readWeather(data[i], 4));
        }
      }
      for (const useLocal of [false, true]) {
        for (const i of [0, maximum / 2]) strings.add(clock(i, useLocal).match(/\d\d:\d\d/)[0]);
      }
      for (let shift = Number(datumSlider.min); shift <= Number(datumSlider.max); shift += Number(datumSlider.step)) {
        strings.add(shiftCopy(shift));
        strings.add(reference(shift));
        strings.add(equation(shift));
        for (const {data} of stations) {
          for (const [observed, predicted] of data) {
            strings.add(level(observed - shift));
            strings.add(level(predicted - shift));
          }
        }
      }
      return [...strings].map(copy => [copy, Lab.lang]);
    });

    Lab.registerPool(() => {
      const total = quiz.length;
      const copy = [Lab.L(Lab.UI.right), Lab.L(Lab.UI.nextQ), Lab.L(Lab.UI.again)];
      quiz.forEach((item, i) => {
        copy.push(Lab.L(Lab.UI.wrong) + Lab.L(item.options[item.answer]));
        copy.push(Lab.fmt(Lab.UI.q, {n:i + 1, t:total}));
      });
      for (let score = 0; score <= total; score++) copy.push(Lab.fmt(Lab.UI.done, {s:score, t:total}));
      return copy.map(text => [text, Lab.lang]);
    });
  });
})();
