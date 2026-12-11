(() => {
  'use strict';
  const { duration, blockArea, original, gardens, simulate } = UrbanRainModel;
  const scenes = UrbanRainScenes;
  const $ = id => document.getElementById(id);
  const pair = (en, zh) => ({ en, zh });
  const lessonTitle = pair('Where a City’s Rain Goes', '一场雨落进城市：径流与渗透');
  const text = (id, copy) => { $(id).textContent = Lab.L(copy); };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const surfaces = {
    roof: pair('Roofs & paving', '屋顶和硬地'),
    plant: pair('Planted ground', '植被地面'),
    porous: pair('Porous paving', '透水铺面'),
    garden: pair('Rain garden', '雨水花园')
  };
  const notes = {
    roof: pair('Most of the rain slides into the gutter.', '多数雨水沿着硬地流进排水沟。'),
    plant: pair('Some rain soaks into the soil.', '一部分雨水会渗入土壤。'),
    porous: pair('Water slips through pores and collects below.', '雨水穿过孔隙，暂存在铺面下。'),
    garden: pair('The planted hollow holds water as it soaks in.', '下凹的花园能暂存雨水，让雨水慢慢下渗。')
  };
  const player = {
    play: pair('▶ Play', '▶ 播放'),
    pause: pair('Ⅱ Pause', 'Ⅱ 暂停'),
    step: pair('Step 10 min', '前进 10 分钟'),
    end: pair('Show end', '查看末尾'),
    reset: pair('↺ Back to start', '↺ 回到起点'),
    replay: pair('↺ Replay', '↺ 重播')
  };
  const speeds = [
    pair('1 m/s', '每秒 1 米'), pair('2 m/s', '每秒 2 米'), pair('3 m/s', '每秒 3 米')
  ];
  const streamNotes = [
    pair('Sand settles 2 meters downstream. The dissolved material keeps moving.', '沙粒在下游 2 米处沉底。溶解物继续顺流而下。'),
    pair('Sand settles 4 meters downstream. The dissolved material keeps moving.', '沙粒在下游 4 米处沉底。溶解物继续顺流而下。'),
    pair('Sand settles 6 meters downstream. The dissolved material keeps moving.', '沙粒在下游 6 米处沉底。溶解物继续顺流而下。')
  ];
  const streamControls = {
    trace: pair('↺ Trace again', '↺ 再追踪一次'),
    start: pair('Show starting points', '查看起点'),
    end: pair('Show destinations', '查看去向')
  };
  const media = {
    show: pair('▶ Play the USGS animation', '▶ 播放美国地质调查局动图（原图为英文）'),
    hide: pair('Stop and close animation', '停止并关闭动图'),
    alt: pair('Rain falls over dense housing, single-family homes, and a commercial district.', '雨落在高密度住宅区、独栋住宅区和商业区。'),
    loading: pair('Loading animation…', '正在加载动图…'),
    error: pair('The animation could not load. Close it and try again, or open the source below.', '动图加载失败。可以关闭后重试，或打开下方的原图链接。')
  };
  const blockName = (i, type) => pair(`Block ${i + 1}. ${surfaces[type].en}`, `地块 ${i + 1}，${surfaces[type].zh}`);
  const blockNote = (i, type) => pair(
    `${blockName(i, type).en}. ${notes[type].en}`, `${blockName(i, type).zh}。 ${notes[type].zh}`
  );
  const minutes = n => pair(`${n} min`, `${n} 分钟`);
  const mm = n => pair(`${n} mm`, `${n} 毫米`);
  const cubic = (v, digits = 0) => pair(`${v.toFixed(digits)} m³`, `${v.toFixed(digits)} 立方米`);
  const rate = v => pair(`${v.toFixed(1)} m³/min`, `${v.toFixed(1)} 立方米/分钟`);
  const peakAt = t => pair(`Peak at minute ${t}`, `第 ${t} 分钟达到峰值`);
  const brushNote = type => pair(`Brush: ${surfaces[type].en}. Select a block.`, `已选地表：${surfaces[type].zh}。请选择地块。`);
  const copyNote = pair('B now matches A. Both outlets have the same flow.', '街区 B 已与 A 相同。两个出口的流量相同。');
  const presetNote = pair('The rain garden design is ready. Follow the storm again.', '已换成雨水花园方案，可以再观察一遍。');
  const footerStandard = pair('Geography · Rivers, settlements, and people’s relationships with the environment', '地理 · 河流与聚落、人地协调观');
  const photoAlt = pair(document.querySelector('[data-alt-zh]').alt, document.querySelector('[data-alt-zh]').dataset.altZh);

  const question = (en, zh, options, explanation) => ({
    q: pair(en, zh),
    options: options.map(words => pair(...words)),
    answer: 0,
    explain: pair(...explanation)
  });
  const quiz = [
    question('Rain lands on the far side of the gold divide. Where does its surface runoff go?', '雨落在金色分水线的另一侧。地表径流会流向哪里？', [
      ['Downhill toward a different outlet', '沿坡向下，流向另一个出口'],
      ['Always into the nearest storm drain across the ridge', '总是越过山脊，流进最近的雨水口'],
      ['Back up the slope to the ridge', '沿坡向上，流回山脊']
    ], ['The divide separates land that drains to different outlets. Surface flow follows the downhill slope.', '分水线把汇向不同出口的区域分开。地表水沿着坡面往下流。']),
    question('Water sits in a rain garden just after a storm. What is that water doing then?', '雨刚停，花园的洼地里还有积水。此时，这些水处于哪种状态？', [
      ['It is in temporary storage.', '暂存在花园里。'],
      ['It has already infiltrated.', '已经渗入地下。'],
      ['It has already passed the watershed outlet.', '已经流出流域出口。']
    ], ['Water held in the hollow is stored. It can soak in or drain away later.', '留在洼地里的水属于暂存。它之后可以下渗或排走。']),
    question('What makes porous paving permeable?', '透水铺面为什么能让水通过？', [
      ['Water passes through pores or gaps.', '水能穿过孔隙或缝隙。'],
      ['Rain only falls on the neighboring blocks.', '雨只落在相邻地块上。'],
      ['The paving sends water uphill.', '铺面能让水向坡上流。']
    ], ['Permeability describes how easily water passes through a material. Pores or gaps provide paths.', '透水性表示水通过材料的难易程度。孔隙或缝隙为水提供通道。']),
    question('Which setup shows the effect of land cover alone?', '哪种比较能单独看出地表的影响？', [
      ['Keep rainfall, area, slopes, and drains the same.', '保持降雨、面积、坡度和排水设施相同。'],
      ['Make the storm stronger over the redesigned neighborhood.', '让改造后的街区下更大的雨。'],
      ['Steepen the slope and change the cover together.', '同时增大坡度并改变地表。']
    ], ['Change only land cover. Keep the storm, area, slopes, and drainage routes the same.', '只改变地表。降雨、面积、坡度和排水路线都保持相同。']),
    question('The outlet flow curve peaks at 5 m³ per minute. What does that tell you?', '出口流量曲线的峰值是每分钟 5 立方米。它表示什么？', [
      ['The highest outflow rate during the run', '这次模拟中出口流量的最大值'],
      ['The total water leaving during the whole run', '整次模拟流过出口的总水量'],
      ['The depth of rain at the outlet', '出口处的降雨深度']
    ], ['Peak flow is the highest rate. Total runoff adds the water leaving during all the minutes.', '峰值流量表示出水最快时的流量。总径流量要把各分钟流出的水量加起来。']),
    question('A block is 1,000 m² and gets 12 mm of rain. How much rain falls on it?', '一个 1,000 平方米的地块降雨 12 毫米，一共落下多少水？', [
      ['12 cubic meters', '12 立方米'], ['1.2 cubic meters', '1.2 立方米'], ['120 cubic meters', '120 立方米']
    ], ['Rain volume equals area times depth. A depth of 12 millimeters is 0.012 meters, so 1,000 × 0.012 = 12.', '降雨体积等于面积乘以降雨深度。12 毫米是 0.012 米，1,000 × 0.012 = 12。']),
    question('A stream slows down. What can happen to sand and dissolved salt?', '水流变缓时，沙粒和溶解在水里的盐可能分别怎样变化？', [
      ['Sand can settle while dissolved salt keeps moving with the water.', '沙粒可以沉底，溶解的盐继续随水流动。'],
      ['Both always settle together.', '两者总是一起沉底。'],
      ['The sand dissolves and the salt turns into sand.', '沙粒溶解，盐变成沙粒。']
    ], ['Sand grains are solid particles and can sink. Dissolved salt is mixed into the water.', '沙粒是固体颗粒，可以下沉。溶解的盐混在水里。']),
    question('What trade-off comes with a curbside rain garden?', '在路边建雨水花园，需要权衡什么？', [
      ['It can hold some runoff and needs space plus maintenance.', '它能暂存一些径流，也需要占地和维护。'],
      ['It can hold every storm and needs no care.', '它能装下所有暴雨的雨水，而且不用维护。'],
      ['It only works if water cannot enter it.', '只有雨水进不去时，它才有效。']
    ], ['A garden can slow runoff, but its storage is limited. The inlet and planting need upkeep.', '花园能让径流慢下来，但蓄水容量有限。进水口和植物需要维护。']),
    question('What would help turn the model into a flood estimate for a real street?', '要用模型估算一条真实街道的洪水风险，还需要什么？', [
      ['Measurements of local soil, slope, and drainage', '当地土壤、坡度和排水设施的实测数据'],
      ['A larger drawing of the same imaginary blocks', '画一张更大的虚构地块图'],
      ['The assumption that all rain soaks in', '假定雨水全部渗入地下']
    ], ['Real surfaces and drainage networks differ. Local measurements can show when channels or pipes may overflow.', '真实地表和排水系统各不相同。当地实测数据有助于估算沟渠或管道何时可能溢流。'])
  ];

  const staticCopy = [...document.querySelectorAll('.rain-hero [data-zh], .rain-hero [data-zh-html], main [data-zh], main [data-zh-html]')].map(el => {
    const template = document.createElement('template');
    template.innerHTML = el.dataset.zhHtml || '';
    return pair(el.textContent.trim(), el.dataset.zh || template.content.textContent.trim());
  });
  const sectionLinks = [...document.querySelectorAll('[data-nav]')].map(el => pair(el.dataset.nav, el.dataset.navZh));
  const clipRows = copies => copies.flatMap(copy => ['en', 'zh'].flatMap(lang => {
    const clean = copy[lang].replace(/[\p{Extended_Pictographic}️‍▧▲◎↺↑▶Ⅱ]/gu, ' ').replace(/\s+/g, ' ').trim();
    return clean ? [[clean, lang]] : [];
  }));
  Lab.readAll(() => clipRows([
    ...staticCopy, ...sectionLinks, ...Object.values(player), ...Object.values(media), ...Object.values(surfaces),
    ...Object.values(notes), photoAlt, ...speeds, ...streamNotes, ...Object.values(streamControls),
    ...original.flatMap((_, i) => Object.keys(surfaces).flatMap(type => [blockName(i, type), blockNote(i, type)])),
    ...Object.keys(surfaces).map(brushNote), copyNote, presetNote, footerStandard,
    ...Array.from({ length: duration + 1 }, (_, i) => minutes(i)),
    ...Array.from({ length: duration + 1 }, (_, i) => peakAt(i)),
    ...Array.from({ length: 7 }, (_, i) => mm(12 + i * 6)),
    ...Array.from({ length: 7 }, (_, i) => cubic((12 + i * 6) * blockArea * original.length / 1000)),
    ...Array.from({ length: 17 }, (_, i) => cubic(i)),
    ...Array.from({ length: duration + 1 }, (_, i) => pair(String(i), String(i))),
    pair('A', 'A'), pair('B', 'B'),
    Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
    ...quiz.map(q => pair(Lab.UI.wrong.en + q.options[q.answer].en, Lab.UI.wrong.zh + q.options[q.answer].zh)),
    ...Array.from({ length: quiz.length }, (_, i) => quizCount(Lab.UI.q, '{n}', i + 1)),
    ...Array.from({ length: quiz.length + 1 }, (_, i) => quizCount(Lab.UI.done, '{s}', i))
  ]));
  function quizCount(copy, token, count) {
    const format = lang => copy[lang].replace(token, count).replace('{t}', quiz.length);
    return pair(format('en'), format('zh'));
  }
  if (Lab.collectAll) {
    Lab.registerPool(clipRows(quiz.flatMap(q => [q.q, ...q.options, q.explain])));
  }

  Lab.ready(() => {
    const timeInputs = [$('storm-time'), $('chart-time')], rainInput = $('rain-depth'), speedInput = $('stream-speed');
    const mapA = $('map-a'), mapB = $('map-b'), plotCanvas = $('flow-plot'), streamCanvas = $('stream-scene');
    const gardenCanvas = $('garden-scene'), gardenInput = $('garden-inflow');
    const drawA = scenes.makeMap(mapA), drawB = scenes.makeMap(mapB);
    const blocks = [...gardens];
    let brush = 'garden', selected = 4, depth = +rainInput.value;
    let selectionMessage = blockNote(selected, blocks[selected]);
    let baseline, redesign;
    let time = 16, playing = !reduce.matches, phase = time / 4.5;
    let speed = +speedInput.value, streamProgress = reduce.matches ? 1 : 0, streamRunning = !reduce.matches;
    let gardenVolume = +gardenInput.value, gardenShown = gardenVolume;
    let stormVisible = true, plotVisible = false, streamVisible = false;
    let raf = 0, lastFrame = 0, previousTick = -1;
    const budget = [...$('budget-rows').rows].map(row => [...row.cells].slice(1));
    const presets = $('garden-preset');
    const paintButtons = [...$('brushes').querySelectorAll('button')];
    const marks = [];

    function paint(i) {
      selected = i;
      blocks[i] = brush;
      selectionMessage = blockNote(i, brush);
      refreshModel();
      renderBlocks();
    }

    original.forEach((_, i) => {
      const mark = document.createElement('button');
      mark.type = 'button';
      mark.className = 'rain-map-target';
      const [x, y] = scenes.markers[i];
      mark.style.left = `${100 * x / scenes.W}%`;
      mark.style.top = `${100 * y / scenes.H}%`;
      mark.innerHTML = `<span aria-hidden="true">${i + 1}</span>`;
      mark.addEventListener('click', () => paint(i));
      $('map-targets').append(mark);
      marks.push(mark);
    });

    function renderBlocks() {
      paintButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.brush === brush)));
      blocks.forEach((surface, i) => {
        const title = Lab.L(blockName(i, surface));
        marks[i].title = title;
        marks[i].setAttribute('aria-label', title);
        marks[i].setAttribute('aria-current', String(i === selected));
      });
      text('block-note', selectionMessage);
    }

    function renderClock(force = false) {
      const tick = Math.floor(time);
      if (!force && tick === previousTick) return;
      previousTick = tick;
      for (const input of timeInputs) {
        input.value = tick;
        input.setAttribute('aria-valuetext', Lab.L(minutes(tick)));
      }
      text('time-value', minutes(tick));
      text('chart-time-value', minutes(tick));
      text('map-flow-a', rate(baseline.flow[tick]));
      text('map-flow-b', rate(redesign.flow[tick]));
      budget.forEach(([a, b], i) => {
        a.textContent = baseline.snapshots[tick][i].toFixed(1);
        b.textContent = redesign.snapshots[tick][i].toFixed(1);
      });
    }

    function renderRates() {
      text('depth-value', mm(depth));
      rainInput.setAttribute('aria-valuetext', $('depth-value').textContent);
      text('storm-volume', cubic(depth * blockArea * original.length / 1000));
      for (const [key, run] of [['a', baseline], ['b', redesign]]) {
        text(`peak-${key}`, rate(run.peak));
        text(`peak-time-${key}`, peakAt(run.peakTime));
      }
    }

    function resultSpeech() {
      const t = Math.floor(time);
      const items = [pair(`Minute ${t}. Flow rates are in cubic meters per minute.`, `第 ${t} 分钟。流量的单位是立方米每分钟。`)];
      for (const [name, run] of [['A', baseline], ['B', redesign]]) {
        const now = run.flow[t].toFixed(1), peak = run.peak.toFixed(1), at = run.peakTime;
        items.push(pair(`${name} is at ${now}. Its peak is ${peak} at minute ${at}.`, `街区 ${name} 的当前流量为 ${now}。第 ${at} 分钟达到峰值 ${peak}。`));
      }
      items.push(pair('The water budget is in cubic meters.', '水量的单位是立方米。'));
      budget.forEach(([a, b]) => {
        const label = a.parentElement.cells[0];
        items.push(pair(`${label.dataset.en}. A: ${a.textContent}. B: ${b.textContent}.`, `${label.dataset.zh}。A 为 ${a.textContent}，B 为 ${b.textContent}。`));
      });
      return items;
    }
    Lab.readAll(() => clipRows([
      ...resultSpeech(), ...[baseline, redesign].flatMap(run => [rate(run.peak), rate(run.flow[Math.floor(time)])]),
      ...budget.flat().map(cell => pair(cell.textContent, cell.textContent))
    ]));

    function drawMaps() {
      drawA(original, baseline, time, phase, null, depth);
      drawB(blocks, redesign, time, phase, selected, depth);
    }
    function drawChart() { scenes.plot(plotCanvas, baseline, redesign, time); }
    function drawStream() { scenes.stream(streamCanvas, speed, streamProgress); }
    function drawGarden() { scenes.garden(gardenCanvas, gardenShown); }
    function renderPlay() {
      text('storm-play', reduce.matches ? (time >= duration ? player.end : player.step) : playing ? player.pause : player.play);
      $('storm-play').disabled = reduce.matches && time >= duration;
      text('storm-replay', reduce.matches ? player.reset : player.replay);
    }

    function refreshModel() {
      baseline = simulate(original, depth);
      redesign = simulate(blocks, depth);
      renderRates();
      renderClock(true);
      drawMaps();
      drawChart();
    }
    function active() {
      return (playing && (stormVisible || plotVisible) || streamRunning && streamVisible || gardenShown !== gardenVolume) && !document.hidden;
    }
    function requestFrame() {
      if (!raf && active()) {
        lastFrame = 0;
        raf = requestAnimationFrame(frame);
      }
    }
    function frame(stamp) {
      raf = 0;
      if (!active()) return;
      const elapsed = lastFrame ? Math.min(.05, (stamp - lastFrame) / 1000) : 0;
      lastFrame = stamp;
      if (playing && (stormVisible || plotVisible)) {
        time = Math.min(duration, time + elapsed * 4.5);
        phase += elapsed;
        renderClock();
        if (stormVisible) drawMaps();
        if (plotVisible) drawChart();
        if (time >= duration) { playing = false; renderPlay(); }
      }
      if (streamRunning && streamVisible) {
        streamProgress = Math.min(1, streamProgress + elapsed * speed / 12);
        drawStream();
        if (streamProgress >= 1) {
          streamRunning = false;
          renderStreamControls();
        }
      }
      if (gardenShown !== gardenVolume) {
        gardenShown += (gardenVolume - gardenShown) * (1 - Math.exp(-elapsed * 16));
        if (Math.abs(gardenVolume - gardenShown) < .02) gardenShown = gardenVolume;
        drawGarden();
      }
      if (active()) raf = requestAnimationFrame(frame);
    }

    function seek(t) {
      playing = false;
      time = t;
      phase = t / 4.5;
      renderPlay();
      renderClock(true);
      drawMaps();
      drawChart();
    }
    function replay() {
      seek(0);
      playing = !reduce.matches;
      renderPlay();
      requestFrame();
    }
    function applyCover(preset, run) {
      blocks.splice(0, blocks.length, ...preset);
      selected = 4;
      selectionMessage = run ? presetNote : copyNote;
      refreshModel();
      renderBlocks();
      if (run) reduce.matches ? seek(duration) : replay();
    }
    $('reset-cover').addEventListener('click', () => applyCover(original, false));
    presets.addEventListener('click', () => applyCover(gardens, true));
    $('street-preset').addEventListener('click', () => {
      presets.click();
      $('storm').scrollIntoView({ behavior: reduce.matches ? 'instant' : 'smooth' });
      $('storm-replay').focus({ preventScroll: true });
    });
    paintButtons.forEach(button => button.addEventListener('click', () => {
      brush = button.dataset.brush;
      selectionMessage = brushNote(brush);
      renderBlocks();
    }));
    timeInputs.forEach(input => input.addEventListener('input', () => seek(+input.value)));
    rainInput.addEventListener('input', () => {
      depth = +rainInput.value;
      refreshModel();
    });
    $('storm-replay').addEventListener('click', replay);
    $('storm-play').addEventListener('click', () => {
      if (reduce.matches) seek(Math.min(duration, time + 10));
      else if (!playing && time >= duration) replay();
      else {
        playing = !playing;
        renderPlay();
        requestFrame();
      }
    });
    function speakParts(parts) {
      const lang = Lab.lang;
      const next = index => {
        if (index < parts.length && Lab.lang === lang) {
          Lab.speak(parts[index], { lang, onend: ok => { if (ok) next(index + 1); } });
        }
      };
      next(0);
    }
    $('results-listen').addEventListener('click', () => speakParts(resultSpeech().map(Lab.L)));
    document.querySelectorAll('[data-listen]').forEach(button => button.addEventListener('click', () => {
      const parts = button.dataset.listen.split(' ').map(id => {
        const copy = $(id).cloneNode(true);
        copy.querySelectorAll('rt,rp,.py').forEach(el => el.remove());
        return copy.textContent.trim();
      });
      speakParts(parts);
    }));

    function renderStreamText() {
      text('speed-value', speeds[speed - 1]);
      speedInput.setAttribute('aria-valuetext', Lab.L(speeds[speed - 1]));
      text('stream-detail', streamNotes[speed - 1]);
      renderStreamControls();
    }
    function renderStreamControls() {
      text('stream-replay', reduce.matches ? (streamProgress === 0 ? streamControls.end : streamControls.start) : streamControls.trace);
      $('stream-play').hidden = reduce.matches;
      text('stream-play', streamRunning ? player.pause : player.play);
    }
    function trace() {
      streamProgress = reduce.matches ? 1 : 0;
      streamRunning = !reduce.matches;
      renderStreamText();
      drawStream();
      requestFrame();
    }
    speedInput.addEventListener('input', () => {
      speed = +speedInput.value;
      trace();
    });
    $('stream-replay').addEventListener('click', () => {
      if (reduce.matches) {
        streamProgress = Number(streamProgress === 0);
        renderStreamText();
        drawStream();
      } else trace();
    });
    $('stream-play').addEventListener('click', () => {
      if (streamProgress === 1) trace();
      else {
        streamRunning = !streamRunning;
        renderStreamControls();
        requestFrame();
      }
    });

    function renderGarden() {
      const held = Math.min(scenes.gardenCapacity, gardenVolume);
      text('garden-inflow-value', cubic(gardenVolume));
      gardenInput.setAttribute('aria-valuetext', Lab.L(cubic(gardenVolume)));
      text('garden-held', cubic(held));
      text('garden-spilled', cubic(gardenVolume - held));
    }
    gardenInput.addEventListener('input', () => {
      gardenVolume = +gardenInput.value;
      renderGarden();
      if (reduce.matches) {
        gardenShown = gardenVolume;
        drawGarden();
      } else requestFrame();
    });

    const graphic = $('usgs-animation'), gifToggle = $('gif-toggle'), gifStatus = $('gif-status');
    let mediaState;
    gifToggle.addEventListener('click', () => {
      graphic.hidden = !graphic.hidden;
      gifToggle.setAttribute('aria-expanded', String(!graphic.hidden));
      if (graphic.hidden) {
        graphic.querySelector('img')?.remove();
        mediaState = null;
      }
      else {
        const image = document.createElement('img');
        mediaState = media.loading;
        image.width = 1328;
        image.height = 597;
        image.onload = image.onerror = event => {
          if (!image.isConnected) return;
          mediaState = event.type === 'error' ? media.error : null;
          image.hidden = Boolean(mediaState);
          renderMedia();
        };
        graphic.prepend(image);
        image.src = 'urban-watershed-runoff/usgs-runoff.gif';
      }
      renderMedia();
    });
    function renderMedia() {
      gifToggle.textContent = Lab.L(graphic.hidden ? media.show : media.hide);
      const image = graphic.querySelector('img');
      if (image) image.alt = Lab.L(media.alt);
      gifStatus.textContent = Lab.L(mediaState);
      gifStatus.hidden = !mediaState;
      document.querySelector('[data-alt-zh]').alt = Lab.L(photoAlt);
    }

    refreshModel();
    const quizEl = $('rain-quiz');
    Lab.quiz(quizEl, quiz, { count: quiz.length });
    const quizText = quizEl.querySelector('.qtext'), nextQuestion = quizEl.querySelector('.qnext');
    quizText.tabIndex = -1;
    quizEl.querySelector('.feedback').setAttribute('role', 'status');
    quizEl.addEventListener('click', event => {
      if (event.target.closest('.opt')) nextQuestion.focus();
      if (event.target.closest('.qnext')) quizText.focus();
    });
    Lab.onLang(() => {
      renderPlay();
      renderBlocks();
      renderClock(true);
      renderRates();
      renderStreamText();
      renderMedia();
      renderGarden();
      document.title = `${Lab.L(lessonTitle)} · ${Lab.L(Lab.UI.home)}`;
      const localizeLabel = (selector, label) => {
        const control = document.querySelector(selector);
        if (!control) return;
        control.setAttribute('aria-label', Lab.L(label));
        control.title = Lab.L(label);
      };
      localizeLabel('.lab-theme', Lab.UI.theme);
      localizeLabel('.lab-voice', pair('Read-aloud voice', '朗读声音'));
      localizeLabel('.lab-nav .home', Lab.UI.home);
      if (Lab.subject) localizeLabel('.lab-nav .crumb a', Lab.subject);
      const footer = document.querySelector('.lab-footer p');
      if (footer) footer.textContent = Lab.L(footerStandard);
    });
    const consoleEl = document.querySelector('.rain-console');
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.target === consoleEl) {
          stormVisible = entry.isIntersecting;
          if (stormVisible) drawMaps();
        } else if (entry.target === plotCanvas) {
          plotVisible = entry.isIntersecting;
          if (plotVisible) drawChart();
        } else {
          streamVisible = entry.isIntersecting;
          if (streamVisible) drawStream();
        }
      }
      requestFrame();
    });
    [consoleEl, plotCanvas, streamCanvas].forEach(el => observer.observe(el));
    const resize = new ResizeObserver(() => { drawMaps(); drawChart(); drawStream(); drawGarden(); });
    [mapA, mapB, plotCanvas, streamCanvas, gardenCanvas].forEach(el => resize.observe(el));
    window.addEventListener('labtheme', drawChart);
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', drawChart);
    reduce.addEventListener('change', () => {
      if (reduce.matches) seek(Math.floor(time));
      renderPlay();
      trace();
      gardenShown = gardenVolume;
      drawGarden();
    });
    document.addEventListener('visibilitychange', requestFrame);
    drawStream();
    drawGarden();
    requestFrame();
  });
})();
