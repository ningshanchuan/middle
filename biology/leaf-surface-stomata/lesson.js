(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const o = (en, zh) => ({en, zh});
  const sideNames = [o('Upper surface', '叶片正面'), o('Lower surface', '叶片背面')];
  const templates = [
    o('{surface} · Field {field} · {count} marked', '{surface} · 视野 {field} · 已标记 {count} 个'),
    o('{surface}, field {field}. {count} marked.', '{surface}，视野 {field}。已标记 {count} 个气孔。'),
    o('{surface} · Field {field} · Pair {pair}', '{surface} · 视野 {field} · 第 {pair} 对保卫细胞'),
    o('Stoma {pair}', '气孔 {pair}'),
    o('Field {field}', '视野 {field}')
  ];
  const [reportText, spokenReport, sourceText, poreText, fieldText] = templates;
  const videoTitle = o('Travel Deep Inside a Leaf · California Academy of Sciences', '探访红杉叶片内部 · 加州科学院');
  const videoFile = 'Travel_Deep_Inside_a_Leaf_-_Annotated_Version_-_California_Academy_of_Sciences.webm';
  const videoUrl = 'https://upload.wikimedia.org/wikipedia/commons/transcoded/5/5b/' +
    videoFile + '/' + videoFile + '.360p.vp9.webm';
  const videoNotes = [
    [5, 17, o('The camera rushes toward a coast redwood.', '镜头飞向一株海岸红杉。')],
    [25, 37, o('At the surface, the camera homes in on one tiny pore.', '镜头靠近叶面，对准一个微小的气孔。')],
    [40, 48, o('Two guard cells frame the entrance into the leaf.', '两侧的保卫细胞围成了通往叶片内部的小孔。')],
    [48, 59, o('Past the pore, the camera shows air spaces between the leaf cells.', '穿过气孔，可以看见叶片细胞之间的空气间隙。')],
    [63, 74, o('Inside a cell, the camera passes structures like its nucleus.', '镜头进入一个细胞，经过细胞核等结构。')],
    [84, 96, o('The camera enters a chloroplast, where the leaf captures light.', '镜头进入叶绿体。叶片在这里捕获光能。')],
    [112, 127, o('The model zooms in on tiny structures that capture light energy.', '模型继续放大，呈现捕获光能的微小结构。')],
    [147, 159, o('The leaf turns light energy into chemical energy it can use.', '叶片把光能转化成可以利用的化学能。')]
  ];
  const microCaptions = [
    o('Electron micrograph, 500×. Oval stomata dot a smooth sumac leaf. The scale bar represents 25 micrometers.',
      '500 倍电子显微镜图像。光滑漆树的叶面上散布着椭圆形的气孔。比例尺代表 25 微米。'),
    o('Electron micrograph, 5,000×. Two lip-shaped guard cells surround a pore in lyre-leaved sand cress. The scale bar represents 5 micrometers.',
      '5000 倍电子显微镜图像。一对保卫细胞像两片嘴唇，围住琴叶拟南芥的气孔。比例尺代表 5 微米。'),
    o('Light micrograph of a sand cress cross section. The pore at the top leads into a large air space. The scale bar represents 5 micrometers.',
      '光学显微镜下的琴叶拟南芥叶片横切面。画面上方两细胞之间的气孔通向叶片内部的空腔。比例尺代表 5 微米。')
  ];
  const quiz = [
    {
      q: o('What do two guard cells surround?', '两个保卫细胞围成了什么？'),
      options: [o('The opening of a stoma', '气孔的孔隙'), o('An entire leaf vein', '整条叶脉'), o('The whole epidermis', '整层表皮')],
      answer: 0,
      explain: o('A pair of guard cells surrounds a pore in the epidermis and controls how wide it opens.', '一对保卫细胞围着表皮中的孔隙，调节孔隙的大小。')
    },
    {
      q: o('Which gas enters through stomata and supplies a raw material for photosynthesis?', '哪种气体通过气孔进入叶片，为光合作用提供原料？'),
      options: [o('Carbon dioxide', '二氧化碳'), o('Nitrogen', '氮气'), o('Oxygen', '氧气')],
      answer: 0,
      explain: o('The leaf uses carbon dioxide to help make sugars during photosynthesis.', '叶片进行光合作用时，利用二氧化碳制造糖类。')
    },
    {
      q: o('A leaf loses water vapor through its stomata. What is this process called?', '叶片通过气孔散失水蒸气。这个过程叫什么？'),
      options: [o('Transpiration', '蒸腾作用'), o('Germination', '萌发'), o('Pollination', '传粉')],
      answer: 0,
      explain: o('Transpiration is water loss from a plant as vapor. Much of that water vapor escapes through stomata.', '蒸腾作用是植物以水蒸气的形式散失水分的过程。植物主要通过气孔散失水分。')
    },
    {
      q: o('A field has 9 stomata. Six close. How many stomata are still present?', '一个视野里有 9 个气孔，其中 6 个闭合。这个视野里一共有几个气孔？'),
      options: [o('9', '9 个'), o('3', '3 个'), o('6', '6 个')],
      answer: 0,
      explain: o('All 9 are still present. Only 3 are open. Each closed stoma still has its guard-cell pair.', '9 个气孔都还在，其中 3 个张开。闭合的气孔仍有一对保卫细胞。')
    },
    {
      q: o('Which plan gives a fair comparison of the two leaf surfaces?', '采用哪种方法可以公平比较叶片两面的气孔分布？'),
      options: [
        o('Use one field size and sample several matched spots on both sides.', '用相同大小的视野，在两面各取几个位置对应的样本。'),
        o('Use a larger field on the lower side.', '在背面使用更大的视野。'),
        o('Count only the most crowded spot on each side.', '在每面只数气孔最多的位置。')
      ],
      answer: 0,
      explain: o('Equal areas make counts comparable. Several matched spots capture differences across the leaf.', '面积相同，计数才便于比较。多取几个位置，才能看到叶片各处的差异。')
    },
    {
      q: o('Equal windows on one leaf average 4 stomata above and 8 below. What does this support?', '一片叶子用等面积视野取样，正面平均 4 个气孔，背面平均 8 个。可以得出什么结论？'),
      options: [
        o('The sampled underside has a higher mean count on this leaf.', '这片叶的样本中，背面每个视野的平均气孔数较多。'),
        o('All plants have exactly twice as many stomata below.', '所有植物的叶片背面气孔数都恰好是正面的两倍。'),
        o('Every sampled pore on the underside was open.', '样本中背面的气孔全部张开了。')
      ],
      answer: 0,
      explain: o('These counts describe the sampled fields on one leaf. Study more leaves to see how common the pattern is.', '这些计数反映了这片叶取样位置的情况。多观察几片叶，才知道这种分布是否普遍。')
    },
    {
      q: o('What can happen when a plant narrows its pores during a dry spell?', '天气干旱时，植物缩小气孔开度，可能发生什么？'),
      options: [
        o('It loses less water vapor, and carbon dioxide enters less easily.', '散失的水蒸气减少，二氧化碳也更难进入。'),
        o('New guard cells quickly cover the leaf.', '新的保卫细胞很快覆盖整片叶。'),
        o('Carbon dioxide enters more easily through the smaller gaps.', '二氧化碳更容易通过变小的孔隙。')
      ],
      answer: 0,
      explain: o('A narrower pore makes it harder for water vapor to leave and carbon dioxide to enter.', '孔隙变窄后，水蒸气更难出去，二氧化碳也更难进来。')
    },
    {
      q: o('How can guard cells help a leaf work as an organ?', '保卫细胞怎样帮助叶片完成它的功能？'),
      options: [
        o('They change the width of pores in the epidermis.', '它们调节叶片表皮上孔隙的宽度。'),
        o('They replace the leaf’s veins when water is scarce.', '缺水时，它们代替叶脉。'),
        o('They pump sugar from the roots to the leaf.', '它们把糖从根泵送到叶。')
      ],
      answer: 0,
      explain: o('Guard cells are specialized cells in the epidermis. By changing pore width, they help the whole leaf regulate gas exchange.', '保卫细胞是表皮中具有特殊功能的细胞。它们调节气孔开度，帮助整片叶进行气体交换。')
    }
  ];

  const fieldCodes = ['A', 'B', 'C'];
  const marks = Array.from({length: 6}, () => new Set());
  const records = Array(6).fill(null);
  const focus = Array(6).fill(0);
  const apertures = StomataScene.fields.map(pores => pores.map(pore => pore.opening));
  const state = {side: 0, field: 0, outlines: false};
  const currentField = () => state.side * 3 + state.field;
  const L = pair => Lab.L(pair);
  const fill = (pair, values) => L(pair).replace(/\{(\w+)\}/g, (_, key) => values[key]);
  const sampleValues = () => ({
    surface: L(sideNames[state.side]),
    field: fieldCodes[state.field],
    count: marks[currentField()].size,
    pair: focus[currentField()] + 1
  });

  function setupHero() {
    const canvas = $('leaf-scene');
    const ctx = canvas.getContext('2d');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const control = $('hero-motion');
    const buttons = [...document.querySelectorAll('.hero-side [data-side]')];
    let playing = !reduce.matches, paused = false, inView = false;
    let side = 0, shownSide = 0, frame = 0, last = null;
    let time = 0, flip = 0;

    function resize() {
      const width = Math.min(960, Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 1.5)));
      if (!width || width === canvas.width) return;
      canvas.width = width;
      canvas.height = Math.round(width * 570 / 960);
      ctx.setTransform(canvas.width / 960, 0, 0, canvas.height / 570, 0, 0);
      paint();
    }
    function paint() {
      StomataScene.hero(ctx, flip, time);
      const visibleSide = Number(flip > .5);
      if (visibleSide !== shownSide) {
        shownSide = visibleSide;
        buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === shownSide)));
      }
    }
    function syncControl() {
      control.children[0].hidden = !playing;
      control.children[1].hidden = !paused;
      control.children[2].hidden = playing || paused;
      control.hidden = reduce.matches;
    }
    function tick(now) {
      frame = 0;
      if (!inView || document.hidden) return;
      const dt = Math.min(48, last === null ? 0 : now - last);
      last = now;
      if (playing) {
        time += dt;
        const progress = Math.max(0, Math.min(1, (time - 580) / 960));
        flip = progress * progress * (3 - 2 * progress);
        if (time >= 3200) {
          playing = false;
          side = 1;
          syncControl();
        }
      } else if (!paused) {
        flip += (side - flip) * (1 - Math.exp(-dt / 78));
        if (Math.abs(side - flip) < .008) flip = side;
      }
      paint();
      schedule();
    }
    function schedule() {
      const moving = playing || (!paused && flip !== side);
      if (!frame && moving && inView && !document.hidden) frame = requestAnimationFrame(tick);
    }
    function stopFrame() {
      if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      last = null;
    }
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      stopFrame();
      schedule();
    }, {threshold: .25}).observe(canvas);
    document.addEventListener('visibilitychange', () => {
      stopFrame();
      schedule();
    });
    control.addEventListener('click', () => {
      const wasPlaying = playing;
      if (!playing && !paused) {
        time = 0;
        flip = 0;
      }
      playing = !wasPlaying;
      paused = wasPlaying;
      stopFrame();
      syncControl();
      paint();
      schedule();
    });
    buttons.forEach((button, i) => button.addEventListener('click', () => {
      playing = false;
      paused = false;
      side = i;
      stopFrame();
      if (reduce.matches || !inView) flip = side;
      syncControl();
      paint();
      schedule();
    }));
    reduce.addEventListener('change', () => {
      if (reduce.matches) {
        side = playing || paused ? Number(flip >= .5) : side;
        playing = false;
        paused = false;
        flip = side;
        stopFrame();
      }
      syncControl();
      paint();
    });
    syncControl();
    new ResizeObserver(resize).observe(canvas);
    resize();
    paint();
  }

  function init() {
    const markLayer = $('pore-marks'), slider = $('sample-field'), opening = $('pore-opening');
    const fieldCtx = $('field-scene').getContext('2d');
    const mapCtx = $('sample-leaf').getContext('2d');
    const guardCtx = $('guard-scene').getContext('2d');
    const sideButtons = [...document.querySelectorAll('.scope-controls [data-side]')];
    const statusMessages = [...$('record-status').children];
    const outline = $('show-cell-rings');
    const gasDiagram = $('gas-diagram');
    let openingFrame = 0, lastShownOpening = .7;
    const reduceOpening = matchMedia('(prefers-reduced-motion: reduce)');
    setupHero();
    const flowObserver = new IntersectionObserver(([entry]) => {
      gasDiagram.classList.toggle('in-view', entry.isIntersecting);
    }, {threshold: .25});
    flowObserver.observe(gasDiagram);
    reduceOpening.addEventListener('change', () => updateOpening());

    function showStatus(line) {
      statusMessages.forEach((message, i) => { message.hidden = line !== i; });
    }
    function drawField() {
      const id = currentField();
      StomataScene.field(fieldCtx, id, marks[id], focus[id], apertures[id][focus[id]], state.outlines);
    }
    function updateNotebook() {
      const id = currentField();
      const report = fill(reportText, sampleValues());
      if ($('field-report').textContent !== report) $('field-report').textContent = report;
      document.querySelectorAll('[data-record]').forEach(td => {
        const [side, field] = td.dataset.record.split(':').map(Number);
        const cell = side * 3 + field;
        td.classList.toggle('selected', cell === id);
        td.textContent = records[cell] ?? '—';
      });
      document.querySelectorAll('[data-mean]').forEach(td => {
        const start = Number(td.dataset.mean) * 3;
        const group = records.slice(start, start + 3);
        td.textContent = group.includes(null) ? '—' : new Intl.NumberFormat(Lab.lang, {
          maximumFractionDigits: 1
        }).format(group.reduce((total, n) => total + n, 0) / 3);
      });
    }
    function fieldStatus() {
      const id = currentField();
      if (records[id] !== null && records[id] !== marks[id].size) showStatus(3);
      else if (!records.includes(null)) showStatus(2);
      else showStatus(records[id] === null ? 0 : 1);
    }
    function paintOpening(value) {
      StomataScene.anatomy(guardCtx, value);
      gasDiagram.style.setProperty('--gap', (value * 36) + '%');
    }
    function updateOpening(animate = false) {
      const id = currentField();
      const target = apertures[id][focus[id]];
      const value = Math.round(100 * target);
      opening.value = value;
      $('opening-value').textContent = value + '%';
      $('pair-source').textContent = fill(sourceText, sampleValues());
      gasDiagram.classList.toggle('closed', target === 0);
      $('gas-open').hidden = target === 0;
      $('gas-closed').hidden = target !== 0;
      if (openingFrame) {
        cancelAnimationFrame(openingFrame);
        openingFrame = 0;
      }
      if (!animate || reduceOpening.matches) {
        lastShownOpening = target;
        paintOpening(target);
        return;
      }
      const previous = lastShownOpening, start = performance.now();
      const step = now => {
        const fraction = Math.min(1, (now - start) / 190);
        lastShownOpening = target + (previous - target) * (1 - fraction) ** 3;
        paintOpening(lastShownOpening);
        openingFrame = fraction < 1 ? requestAnimationFrame(step) : 0;
      };
      openingFrame = requestAnimationFrame(step);
    }
    function updatePoreLabels() {
      [...markLayer.children].forEach((button, i) => {
        button.setAttribute('aria-label', fill(poreText, {pair: i + 1}));
        button.classList.toggle('pair-focus', i === focus[currentField()]);
      });
    }
    function buildMarkers() {
      const id = currentField();
      markLayer.replaceChildren(...StomataScene.fields[id].map(({x, y}, i) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'pore-tap';
        button.style.left = x * 100 + '%';
        button.style.top = y * 100 + '%';
        button.setAttribute('aria-pressed', String(marks[id].has(i)));
        button.addEventListener('click', () => {
          focus[id] = i;
          if (!marks[id].delete(i)) marks[id].add(i);
          button.setAttribute('aria-pressed', String(marks[id].has(i)));
          drawField();
          updatePoreLabels();
          updateNotebook();
          fieldStatus();
          updateOpening();
        });
        return button;
      }));
      updatePoreLabels();
    }
    function refreshField() {
      slider.value = state.field;
      slider.setAttribute('aria-valuetext', fill(fieldText, sampleValues()));
      buildMarkers();
      drawField();
      updateNotebook();
      fieldStatus();
      updateOpening();
    }
    function setSide(side) {
      if (state.side === side && markLayer.children.length) return;
      state.side = side;
      sideButtons.forEach(button => {
        button.setAttribute('aria-pressed', String(Number(button.dataset.side) === side));
      });
      StomataScene.map(mapCtx, side);
      refreshField();
    }

    sideButtons.forEach(button => button.addEventListener('click', () => {
      setSide(Number(button.dataset.side));
    }));
    slider.addEventListener('input', () => {
      state.field = Number(slider.value);
      refreshField();
    });
    outline.addEventListener('click', () => {
      state.outlines = !state.outlines;
      outline.setAttribute('aria-pressed', String(state.outlines));
      drawField();
    });
    $('clear-marks').addEventListener('click', () => {
      marks[currentField()].clear();
      [...markLayer.children].forEach(button => button.setAttribute('aria-pressed', 'false'));
      drawField();
      updateNotebook();
      fieldStatus();
    });
    $('record-field').addEventListener('click', () => {
      records[currentField()] = marks[currentField()].size;
      updateNotebook();
      fieldStatus();
    });
    const readCount = $('read-field');
    readCount.addEventListener('click', () => {
      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
        showStatus(4);
        return;
      }
      fieldStatus();
      Lab.stopSpeech();
      const utterance = new SpeechSynthesisUtterance(fill(spokenReport, sampleValues()));
      utterance.lang = Lab.lang === 'zh' ? 'zh-CN' : 'en-US';
      const voice = Lab.voiceFor?.(Lab.lang);
      if (voice) utterance.voice = voice;
      utterance.rate = Lab.speakRate?.() ?? 1;
      utterance.onerror = event => {
        if (event.error !== 'interrupted' && event.error !== 'canceled') showStatus(4);
      };
      speechSynthesis.speak(utterance);
    });
    opening.addEventListener('input', () => {
      const id = currentField();
      apertures[id][focus[id]] = Number(opening.value) / 100;
      updateOpening(true);
      drawField();
    });

    $('photo-toggle').addEventListener('click', event => {
      const photo = $('photo-marks');
      photo.hidden = !photo.hidden;
      event.currentTarget.setAttribute('aria-pressed', String(!photo.hidden));
    });
    const microButtons = [...document.querySelectorAll('[data-micro]')];
    const microImage = $('micro-image');
    function updateMicroCaption() {
      $('micro-caption').textContent = L(microCaptions[Number(microImage.dataset.view)]);
    }
    microButtons.forEach((button, index) => button.addEventListener('click', () => {
      microButtons.forEach((item, i) => item.setAttribute('aria-pressed', String(i === index)));
      microImage.dataset.view = index;
      updateMicroCaption();
    }));
    function localizeVideo(player) {
      player.setAttribute('aria-label', L(videoTitle));
      if (!player.textTracks.length) return;
      const track = player.textTracks[0];
      const mode = track.mode;
      if (mode === 'disabled') track.mode = 'hidden';
      for (const cue of Array.from(track.cues ?? [])) track.removeCue(cue);
      for (const [start, end, note] of videoNotes) track.addCue(new VTTCue(start, end, L(note)));
      track.mode = mode;
    }
    $('play-redwood').addEventListener('click', event => {
      const control = event.currentTarget;
      const currentPlayer = $('redwood-player');
      const status = $('video-status');
      status.hidden = true;
      control.children[0].hidden = !currentPlayer;
      control.children[1].hidden = !!currentPlayer;
      control.setAttribute('aria-expanded', String(!currentPlayer));
      $('redwood-photo').hidden = !currentPlayer;
      if (currentPlayer) {
        currentPlayer.remove();
        return;
      }
      const player = document.createElement('video');
      player.id = 'redwood-player';
      player.controls = true;
      player.playsInline = true;
      player.muted = true;
      if (window.VTTCue) player.addTextTrack('captions').mode = 'showing';
      localizeVideo(player);
      player.addEventListener('error', () => { status.hidden = false; });
      player.src = videoUrl;
      $('redwood-screen').append(player);
      player.focus({preventScroll: true});
      player.play().catch(() => {
        if (player.isConnected && player.error) status.hidden = false;
      });
    });
    Lab.onLang(() => {
      document.title = L(o('Turn Over a Leaf and Count Its Pores', '翻到叶片背面，看看气孔分布')) + ' · ' + L(Lab.UI.home);
      const theme = document.querySelector('.lab-theme');
      theme.title = theme.ariaLabel = L(Lab.UI.theme);
      const voice = document.querySelector('.lab-voice');
      voice.title = voice.ariaLabel = L(o('Read-aloud voice', '朗读声音'));
      for (const image of [$('zebrina-photo'), $('redwood-photo')]) {
        image.dataset.altEn ??= image.alt;
        image.alt = Lab.lang === 'zh' ? image.dataset.altZh : image.dataset.altEn;
      }
      const player = $('redwood-player');
      if (player) localizeVideo(player);
      slider.setAttribute('aria-valuetext', fill(fieldText, sampleValues()));
      updatePoreLabels();
      updateNotebook();
      $('pair-source').textContent = fill(sourceText, sampleValues());
      updateMicroCaption();
    });

    setSide(0);
    const quizHost = $('stoma-quiz');
    Lab.quiz(quizHost, quiz);
    quizHost.querySelector('.qtext').setAttribute('aria-live', 'polite');
    quizHost.querySelector('.feedback').setAttribute('role', 'status');
    quizHost.querySelector('.explain').id = 'quiz-explanation';
    quizHost.querySelector('.qnext').setAttribute('aria-describedby', 'quiz-explanation');
    quizHost.addEventListener('click', event => {
      if (event.target.matches('.opt')) quizHost.querySelector('.qnext').focus();
      if (event.target.matches('.qnext')) quizHost.querySelector('.opt')?.focus();
    });
    document.querySelector('.lab-footer p').innerHTML =
      '<span data-zh="人教版七年级下册 · 植物体内的物质与能量变化">PEP Grade 7, Book 2 · Matter and energy changes in plants</span>';
    registerReading();
  }

  function registerReading() {
    const rows = pair => [[pair.en, 'en'], [pair.zh, 'zh']];
    const probe = document.createElement('span');
    const textPairs = [...document.querySelectorAll(':is(main, .stoma-hero, .lab-nav, .lab-footer) :is([data-zh], [data-zh-html], [data-read-letter])')]
      .filter(node => !node.closest('.quiz,[data-noread]'))
      .map(node => {
        if (node.hasAttribute('data-read-letter')) return o(node.textContent, node.textContent);
        if (node.hasAttribute('data-zh')) return o(node.dataset.en ?? node.textContent.trim(), node.dataset.zh);
        return o(...[node.dataset.enHtml ?? node.innerHTML, node.dataset.zhHtml].map(html => {
          probe.innerHTML = html.replace(/<br\s*\/?\s*>/gi, ' ');
          probe.querySelectorAll('rt').forEach(ruby => ruby.remove());
          return probe.textContent.trim();
        }));
      });
    const readRows = pairs => pairs.flatMap(rows).flatMap(([text, lang]) => {
      probe.textContent = text;
      return (Lab.readUnits(probe)?.parts ?? [text]).map(part => [part, lang]);
    });
    Lab.readAll(() => readRows([...textPairs, ...microCaptions, videoTitle, ...videoNotes.map(([, , note]) => note)]));
    if (Lab.collectAll) {
      const feedback = quiz.map(({options, answer}) => o(
        Lab.UI.wrong.en + options[answer].en,
        Lab.UI.wrong.zh + options[answer].zh
      ));
      Lab.registerPool(readRows([
        ...quiz.flatMap(q => [q.q, ...q.options, q.explain]),
        Lab.UI.right, Lab.UI.nextQ, Lab.UI.again, ...feedback
      ]));
    }
  }

  Lab.ready(init);
})();
