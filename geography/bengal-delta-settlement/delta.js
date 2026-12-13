(() => {
  'use strict';

  const bilingual = (en, zh) => ({en, zh});
  const get = id => document.getElementById(id);
  const asset = 'bengal-delta-settlement/';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const row = entry => Object.entries(entry).map(([lang, text]) => [text, lang]);

  const copy = {
    title: bilingual('The Bengal Delta', '恒河三角洲'),
    pause: bilingual('Pause sweep', '暂停切换'),
    play: bilingual('Play sweep', '播放切换'),
    june: bilingual('2 Jun 2020', '2020 年 6 月 2 日'),
    july: bilingual('25 Jul 2020', '2020 年 7 月 25 日'),
    playRise: bilingual('Play the rise', '播放涨水过程'),
    pauseRise: bilingual('Pause the rise', '暂停涨水'),
    showHigh: bilingual('Show high water', '显示高水位'),
    showLow: bilingual('Show low water', '显示低水位'),
    curriculum: bilingual('PEP Grade 7 geography · South Asian rivers, monsoons and settlement',
      '人教版七年级地理 · 南亚的河流、季风与聚落'),
    voice: bilingual('Read-aloud voice', '朗读声音'),
    fullScreen: bilingual('Full screen', '全屏'),
    exitFullScreen: bilingual('Exit full screen', '退出全屏'),
    terrain: bilingual('Side view of a river, low rice fields and homes on slightly higher ground.',
      '河道、低处稻田和稍高处房屋的剖面图。'),
    juneAlt: bilingual('June satellite image. Narrow blue rivers wind through green land to the Bay of Bengal.',
      '6 月卫星影像。细窄的蓝色河道穿过绿色的陆地，流入孟加拉湾。'),
    julyAlt: bilingual('July satellite image. Dark blue water along the Jamuna spreads over a wider area.',
      '7 月卫星影像。贾木纳河沿岸深蓝色水面的范围明显扩大。')
  };

  function initWipe() {
    const wipe = get('wipe');
    const slider = get('wipe-range');
    const output = get('wipe-value');
    const button = get('wipe-motion');
    let running = !motion.matches;
    let inView = false;
    let previous = null;
    let frame = 0;
    let phase = Math.asin((48 - 40) / 28);
    let display = 48;
    let pointer = null;

    function show(value) {
      display = value;
      wipe.style.setProperty('--split', value + '%');
      const rounded = Math.round(value);
      if (slider.valueAsNumber !== rounded) slider.value = rounded;
      const label = rounded + '%';
      if (output.textContent !== label) output.textContent = label;
    }

    function animate(time) {
      if (previous !== null) phase += (time - previous) * 0.00068;
      previous = time;
      show(40 + 28 * Math.sin(phase));
      frame = requestAnimationFrame(animate);
    }

    function sync() {
      button.textContent = Lab.L(running ? copy.pause : copy.play);
      if (running && inView && !document.hidden) {
        if (!frame) frame = requestAnimationFrame(animate);
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
        previous = null;
      }
    }

    function pause() {
      if (!running) return;
      running = false;
      sync();
    }

    button.addEventListener('click', () => {
      if (running) {
        pause();
        return;
      }
      phase = Math.asin(Math.max(-1, Math.min(1, (display - 40) / 28)));
      running = true;
      sync();
    });
    function moveDivider(event) {
      const bounds = wipe.getBoundingClientRect();
      show(Math.round(Math.max(0, Math.min(100, (event.clientX - bounds.left) / bounds.width * 100))));
    }
    wipe.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      pause();
      pointer = event.pointerId;
      wipe.setPointerCapture(pointer);
      moveDivider(event);
    });
    window.addEventListener('pointermove', event => {
      if (event.pointerId === pointer) moveDivider(event);
    });
    window.addEventListener('pointerup', event => {
      if (event.pointerId !== pointer) return;
      moveDivider(event);
      pointer = null;
    });
    window.addEventListener('pointercancel', event => {
      if (event.pointerId === pointer) pointer = null;
    });
    slider.addEventListener('pointerdown', pause);
    slider.addEventListener('focus', pause);
    slider.addEventListener('input', () => {
      pause();
      show(Number(slider.value));
    });
    motion.addEventListener('change', event => {
      if (event.matches) pause();
    });
    document.addEventListener('visibilitychange', sync);
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    }).observe(wipe);
    Lab.onLang(() => {
      get('wipe-june').alt = Lab.L(copy.juneAlt);
      get('wipe-july').alt = Lab.L(copy.julyAlt);
      sync();
    });
    show(display);
  }

  const sites = {
    jamuna: {
      name: bilingual('Jamuna', '贾木纳河'),
      pin: bilingual('J', '贾'),
      area: bilingual('the inland Jamuna floodplain', '内陆的贾木纳河洪泛平原'),
      channels: [
        [[.42,0],[.42,.12],[.49,.26],[.51,.43],[.59,.60],[.61,.70],[.57,.82],[.51,1]],
        [[.50,0],[.52,.13],[.56,.26],[.66,.43],[.67,.50],[.58,.58]],
        [[.57,.80],[.60,.89],[.63,1]]
      ]
    },
    chandpur: {
      name: bilingual('Chandpur', '昌德布尔'),
      pin: bilingual('C', '昌'),
      area: bilingual('the river junction at Chandpur', '昌德布尔的河流交汇处'),
      channels: [
        [[.40,0],[.39,.16],[.40,.29],[.43,.38],[.49,.51],[.48,.68],[.44,.83],[.49,1]],
        [[0,.20],[.11,.29],[.20,.33],[.31,.39],[.39,.43],[.49,.51]]
      ]
    },
    barishal: {
      name: bilingual('Barishal', '巴里萨尔'),
      pin: bilingual('B', '巴'),
      area: bilingual('the lower delta at Barishal', '巴里萨尔所在的三角洲下游'),
      channels: [
        [[.93,0],[.87,.15],[.80,.26],[.75,.42],[.72,.59],[.80,.73],[.91,.84],[1,.9]],
        [[.76,.40],[.60,.48],[.61,.56],[.70,.61],[.80,.73]],
        [[.73,.53],[.72,.67],[.64,.76],[.62,.91],[.73,1]]
      ]
    }
  };

  const contrasts = {
    'chandpur-jamuna': bilingual(
      'The Jamuna has a long band of floodwater. At Chandpur, water spreads beside the river junction.',
      '贾木纳河沿岸的洪水呈长带状。昌德布尔的洪水则在河流交汇处附近扩展。'),
    'barishal-jamuna': bilingual(
      'The water along the Jamuna is clearly wider. Clouds hide part of Barishal in the July image, so the image cannot show whether those areas flooded.',
      '贾木纳河的水面明显变宽。7 月影像上，云遮住了巴里萨尔的部分地区，看不出云下的地方有没有被淹。'),
    'barishal-chandpur': bilingual(
      'Water spreads near the junction at Chandpur. Clouds cover parts of Barishal in July.',
      '昌德布尔的水面在河流交汇处附近扩大。7 月影像里，巴里萨尔部分地区被云遮住。')
  };
  const datedEvidence = bilingual('Flood observation on 25 July 2020.', '洪水观测日期是 2020 年 7 月 25 日。');

  function traceChannels(canvas, channels) {
    const context = canvas.getContext('2d');
    const width = canvas.width;
    context.clearRect(0, 0, width, width);
    context.lineJoin = 'round';
    context.lineCap = 'round';
    for (const points of channels) {
      const path = new Path2D();
      points.forEach(([x,y], index) => {
        if (index === 0) path.moveTo(x * width, y * width);
        else path.lineTo(x * width, y * width);
      });
      context.setLineDash([12, 12]);
      context.strokeStyle = '#153b38';
      context.lineWidth = 9;
      context.stroke(path);
      context.strokeStyle = '#a9fff1';
      context.lineWidth = 4;
      context.stroke(path);
    }
  }

  function initMaps() {
    const map = document.querySelector('.map-lab');
    const controls = [...map.querySelectorAll('[data-layer]')];
    const pins = [...map.querySelectorAll('[data-site]')];
    const selects = [get('left-site'), get('right-site')];
    const windows = [...map.querySelectorAll('.map-window')];
    const pair = ['jamuna', 'barishal'];
    const layers = {river: true, flood: true, population: false};
    let spokenSite = pair[0];
    const contrast = () => contrasts[[...pair].sort().join('-')];
    selects.forEach(select => {
      select.replaceChildren(...Object.keys(sites).map(key => new Option('', key)));
    });

    function setWindow(index, key) {
      const card = windows[index];
      for (const [kind, source] of [['base','june'], ['flood','july'], ['pop','population']]) {
        const ext = kind === 'pop' ? 'png' : 'webp';
        card.querySelector('.window-' + kind).src = asset + key + '-' + source + '.' + ext;
      }
      traceChannels(card.querySelector('canvas'), sites[key].channels);
    }

    function render() {
      const date = layers.flood ? copy.july : copy.june;
      controls.forEach(button => {
        const layer = button.dataset.layer;
        button.setAttribute('aria-pressed', layers[layer]);
        map.dataset[layer] = layers[layer];
      });
      pins.forEach(button => {
        const key = button.dataset.site;
        const name = Lab.L(sites[key].name);
        button.firstElementChild.textContent = Lab.L(sites[key].pin);
        button.setAttribute('aria-label', name);
        button.title = name;
        button.setAttribute('aria-pressed', pair[0] === key);
      });
      selects.forEach((select, index) => {
        select.value = pair[index];
        const card = windows[index];
        const area = Lab.L(sites[pair[index]].area);
        card.querySelector('.window-date').textContent = Lab.L(date);
        const frame = card.querySelector('.window-frame');
        frame.setAttribute('role', 'img');
        frame.setAttribute('aria-label', Lab.lang === 'zh'
          ? Lab.L(date) + '，' + area
          : area + ', ' + Lab.L(date));
      });
      get('pop-note').hidden = !layers.population;
      get('pop-off').hidden = layers.population;
      get('river-note').hidden = !layers.river;
      const evidence = get('evidence-text');
      const current = Lab.L(contrast());
      if (evidence.textContent !== current) evidence.textContent = current;
    }

    function selectSite(index, key) {
      if (pair[1 - index] === key) {
        pair[1 - index] = pair[index];
        setWindow(1 - index, pair[1 - index]);
      }
      pair[index] = key;
      spokenSite = key;
      setWindow(index, key);
      render();
    }

    selects.forEach((select, index) => {
      select.addEventListener('change', () => selectSite(index, select.value));
    });
    pins.forEach(button => button.addEventListener('click', () => selectSite(0, button.dataset.site)));
    controls.forEach(button => button.addEventListener('click', () => {
      const layer = button.dataset.layer;
      layers[layer] = !layers[layer];
      render();
    }));

    const speak = (key, contrast, lang) => {
      const place = sites[key].name[lang];
      const label = lang === 'zh' ? place + '。' : place + '.';
      return [label, datedEvidence[lang], contrast[lang]].join(lang === 'zh' ? '' : ' ');
    };

    get('read-evidence').addEventListener('click', () => {
      Lab.speak(speak(spokenSite, contrast(), Lab.lang));
    });
    Lab.readAll(() => {
      const reports = Object.entries(contrasts).flatMap(([pair, contrast]) => pair.split('-').flatMap(key =>
        ['en', 'zh'].map(lang => [speak(key, contrast, lang), lang])));
      return [...Object.values(contrasts).flatMap(row), ...reports];
    });

    pair.forEach((key, index) => setWindow(index, key));
    Lab.onLang(() => {
      for (const select of selects) {
        for (const option of select.options) option.textContent = Lab.L(sites[option.value].name);
      }
      render();
    });
  }

  const levels = [
    bilingual('Water stays inside the channel.', '水还在河道内。'),
    bilingual('Water spills into the low rice field.', '河水漫过岸边，流进低处的稻田。'),
    bilingual('Water reaches the ground beside the homes.', '水已经漫到房屋旁边的地面。')
  ];
  const bankY = 213;
  const firstHomeY = 180;
  const ground = [
    [0,211],[55,196],[85,203],[115,249],[133,297],[158,333],[181,341],[207,310],
    [238,235],[255,bankY],[280,222],[305,243],[376,247],[448,245],[502,233],[528,204],
    [553,181],[568,firstHomeY],[630,174],[690,166],[751,185],[800,180]
  ];
  const surfaceY = rise => 306 - rise * 32.6;

  function paintTerrain(canvas, value) {
    const ctx = canvas.getContext('2d');
    const polygon = (points, fill) => {
      ctx.beginPath();
      points.forEach(([x,y], index) => index ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    };
    const sky = ctx.createLinearGradient(0,0,0,260);
    sky.addColorStop(0,'#c9e6e1');
    sky.addColorStop(1,'#f3edcf');
    ctx.fillStyle = sky;
    ctx.fillRect(0,0,800,420);
    ctx.fillStyle = '#f5e1a6';
    ctx.beginPath();
    ctx.arc(128,76,36,0,2 * Math.PI);
    ctx.fill();
    polygon([[0,154],[88,123],[181,138],[258,99],[325,127],[403,112],[477,149],[574,136],[657,109],[735,136],[800,122],[800,260],[0,260]], '#a8c59e');
    polygon([[0,182],[99,159],[192,169],[282,148],[371,172],[459,159],[547,171],[630,148],[738,160],[800,146],[800,260],[0,260]], '#86aa83');
    polygon([...ground,[800,420],[0,420]], '#a17f55');
    polygon([...ground,...ground.toReversed().map(([x,y]) => [x,y + 17])], '#788956');
    polygon([...ground.map(([x,y]) => [x,y + 38]),[800,420],[0,420]], '#8f6d50');
    polygon([...ground.map(([x,y]) => [x,y + 63]),[800,420],[0,420]], '#795a44');

    for (let x = 315; x <= 468; x += 17) {
      const y = 246 - Math.max(0, x - 425) * .07;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y - 21);
      ctx.moveTo(x,y - 8);
      ctx.lineTo(x - 7,y - 18);
      ctx.moveTo(x,y - 8);
      ctx.lineTo(x + 8,y - 20);
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#456834';
      ctx.stroke();
    }
    for (const [x,y] of [[568,firstHomeY],[631,174],[687,168]]) {
      ctx.fillStyle = '#f3dba8';
      ctx.fillRect(x,y - 29,38,29);
      polygon([[x - 7,y - 26],[x + 18,y - 51],[x + 45,y - 26]], '#985234');
      ctx.fillStyle = '#513d37';
      ctx.fillRect(x + 19,y - 15,9,15);
    }

    const surface = surfaceY(value);
    const pool = [[176,341]];
    for (const side of [ground.filter(([x]) => x < 176).reverse(), ground.filter(([x]) => x > 176)]) {
      const shore = [];
      let last = [176,341];
      for (const point of side) {
        if (point[1] <= surface) {
          const fraction = (surface - last[1]) / (point[1] - last[1]);
          shore.push([last[0] + fraction * (point[0] - last[0]), surface]);
          break;
        }
        shore.push(point);
        last = point;
      }
      const left = side[0][0] < 176;
      if (shore.at(-1)[1] > surface) shore.push([shore.at(-1)[0], surface]);
      if (left) pool.unshift(...shore.reverse());
      else pool.push(...shore);
    }
    polygon(pool, '#2898aaec');
    ctx.beginPath();
    ctx.moveTo(pool[0][0], surface);
    ctx.lineTo(pool.at(-1)[0], surface);
    ctx.strokeStyle = '#baffec';
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  function initTerrain() {
    const canvas = get('terrain');
    const slider = get('water-level');
    const output = get('water-value');
    const status = get('terrain-status');
    const announcement = get('terrain-announcement');
    const button = get('terrain-motion');
    const high = 4.5;
    const low = slider.valueAsNumber;
    let height = low;
    let started = null;
    let frame = 0;
    let explored = false;

    function updateButton() {
      const label = motion.matches
        ? height >= high ? copy.showLow : copy.showHigh
        : frame ? copy.pauseRise : copy.playRise;
      button.textContent = Lab.L(label);
    }

    function show(value, announce = false) {
      height = value;
      const label = value.toFixed(1);
      if (slider.value !== String(Number(label))) slider.value = label;
      const reading = Lab.lang === 'zh' ? label + ' 米' : label + ' m';
      if (output.textContent !== reading) output.textContent = reading;
      const surface = surfaceY(value);
      const level = surface > bankY ? levels[0] : surface > firstHomeY ? levels[1] : levels[2];
      const next = Lab.L(level);
      if (status.textContent !== next) {
        status.textContent = next;
        if (announce) announcement.textContent = next;
      }
      paintTerrain(canvas, value);
    }

    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      started = null;
      updateButton();
    }

    function animate(time) {
      started ??= time;
      const progress = Math.min(1, (time - started) / 6500);
      const eased = progress * progress * (3 - 2 * progress);
      show(low + (high - low) * eased);
      if (progress < 1) frame = requestAnimationFrame(animate);
      else stop();
    }

    function play() {
      frame = requestAnimationFrame(animate);
      updateButton();
    }

    slider.addEventListener('focus', () => {
      explored = true;
      stop();
    });
    slider.addEventListener('input', () => {
      explored = true;
      stop();
      show(slider.valueAsNumber, true);
      updateButton();
    });
    button.addEventListener('click', () => {
      explored = true;
      if (motion.matches) {
        show(height >= high ? low : high, true);
        updateButton();
      } else if (frame) stop();
      else play();
    });
    motion.addEventListener('change', stop);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !explored && !motion.matches) {
        explored = true;
        play();
      } else if (!entry.isIntersecting && frame) {
        stop();
      }
    }, {threshold: 0.35});
    observer.observe(canvas);
    Lab.onLang(() => {
      canvas.setAttribute('aria-label', Lab.L(copy.terrain));
      announcement.textContent = '';
      show(height);
      updateButton();
    });
  }

  const question = (en, zh, answers, explainEn, explainZh) => ({
    q: bilingual(en, zh),
    options: answers.map(([optionEn, optionZh]) => bilingual(optionEn, optionZh)),
    answer: 0,
    explain: bilingual(explainEn, explainZh)
  });

  const questions = [
    question('Where do the rivers of the Bengal Delta reach the sea?', '恒河三角洲的河流汇入哪一片海域？',
      [['The Bay of Bengal','孟加拉湾'],['The Arabian Sea','阿拉伯海'],['The Sea of Japan','日本海']],
      'The Bay of Bengal is the broad body of water south of the delta.', '三角洲以南的大片水域就是孟加拉湾。'),
    question('What happens at a distributary?', '在分流河道，水流会怎样流动？',
      [['Water branches away from the main river.','一部分水从主河道分流出去。'],['Water flows into the main river.','水流汇入主河道。'],['Ocean water turns into rain.','海水变成雨水。']],
      'A distributary carries water away from the main channel. A tributary flows into it.', '分流河道把水引离主河道。汇入主河道的是支流。'),
    question('What helps build a delta over time?', '什么过程能逐渐形成三角洲？',
      [['Sediment settles as river water slows.','河水流速减慢，泥沙沉积下来。'],['A river removes all the soil at its mouth.','河流把河口的土壤全部冲走。'],['Wind removes every sandbank.','风把沙洲全部吹走。']],
      'Sediment builds up in and around river mouths and adds land over time.', '泥沙在河口和周围逐渐堆积，形成新的陆地。'),
    question('Which evidence shows water spreading near the Jamuna in this event?', '哪一项证据能说明这次洪水时贾木纳河附近水面扩大了？',
      [['A wider band of dark water along the river in July.','7 月影像里，沿河的深色水带变宽了。'],['More green area in the July image.','7 月影像里的绿色区域增加了。'],['Larger gold circles on the population layer.','人口图层上的金色圆点比较大。']],
      'Compare the same stretch of river. In these images, water looks dark blue to nearly black.', '对照同一段河流。这两张影像里的水面呈深蓝色或近黑色。'),
    question('Why compare the windows at the same map scale?', '为什么两个观察窗要采用同一比例尺？',
      [['Equal map lengths represent equal ground distances.','图上相同的长度代表相同的实地距离。'],['Both pictures must have the same weather.','两张图上的天气必须一样。'],['Each site must have the same number of residents.','两地的居民人数必须相同。']],
      'The scale bars help compare how far water spread in each view.', '用比例尺可以比较两地水面扩展的距离。'),
    question('What can July floodwater near population dots suggest?', '7 月的洪水水面靠近人口圆点，可以说明什么？',
      [['Some nearby residents may have been exposed to flooding.','附近可能有居民受到洪水影响。'],['The dots count exactly how many people were flooded.','圆点精确记录了受灾人数。'],['Every dot is a house seen by the satellite.','每个圆点都是卫星拍到的一栋房子。']],
      'The dots are estimates of where people lived in 2020. They do not count people affected on July 25.', '圆点表示 2020 年的人口分布估算，不能用来统计 7 月 25 日的受灾人数。'),
    question('Which pair gives a benefit and a cost of living beside a floodplain river?', '住在洪泛平原的河边，哪一项同时说出了好处和风险？',
      [['Water for rice fields and possible flood damage to crops.','河水可以灌溉稻田，洪水也可能损坏庄稼。'],['Dry soil and a permanent lack of water.','土壤干燥，而且长年缺水。'],['Steep hills and no seasonal change in the river.','山坡陡峭，河水没有季节变化。']],
      'The river can supply irrigation water. During heavy monsoon rain, it can also overflow into low fields.', '河水可以灌溉。季风带来强降雨时，河水也可能漫进低处的农田。'),
    question('Pale clouds cover part of the July image. What is the best map note?', '7 月影像有一部分被浅色云层盖住。怎样记录最准确？',
      [['Clouds hide the ground, so flooding there is uncertain.','云遮住了地面，那里是否被淹还不确定。'],['All cloud-covered areas were underwater.','有云的地方全被水淹了。'],['No water could be under the clouds.','云下面一定没有水。']],
      'Clouds can hide land and water alike. Use another image or another source to check.', '云会遮住陆地，也会遮住水面。可以用另一张影像或其他资料核实。')
  ];

  function initQuiz() {
    const quiz = get('delta-quiz');
    Lab.quiz(quiz, questions, {count: questions.length, pool: questions});
    const prompt = quiz.querySelector('.qtext');
    const feedback = quiz.querySelector('.feedback');
    prompt.tabIndex = -1;
    feedback.tabIndex = -1;
    feedback.setAttribute('aria-describedby', 'delta-quiz-explanation');
    quiz.querySelector('.explain').id = 'delta-quiz-explanation';
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt')) requestAnimationFrame(() => feedback.focus());
      if (event.target.closest('.qnext')) requestAnimationFrame(() => prompt.focus());
    }, {capture: true});

    Lab.registerPool(() => ['en', 'zh'].flatMap(lang => [
      ...[Lab.UI.right, Lab.UI.nextQ, Lab.UI.again].map(label => [label[lang], lang]),
      ...questions.map(item => [Lab.UI.wrong[lang] + item.options[item.answer][lang], lang]),
      ...questions.map((_, i) => [Lab.UI.q[lang].replace('{n}', i + 1).replace('{t}', questions.length), lang]),
      ...Array.from({length: questions.length + 1}, (_, score) =>
        [Lab.UI.done[lang].replace('{s}', score).replace('{t}', questions.length), lang])
    ]));
  }

  Lab.ready(() => {
    Lab.onLang(() => {
      document.title = Lab.L(copy.title) + ' · ' + Lab.L(Lab.UI.home);
      const footer = document.querySelector('.lab-footer > p');
      if (footer) footer.textContent = Lab.L(copy.curriculum);
      for (const [selector, label] of [['.lab-voice', copy.voice], ['.lab-theme', Lab.UI.theme]]) {
        const button = document.querySelector(selector);
        button.title = Lab.L(label);
        button.setAttribute('aria-label', button.title);
      }
    });
    initWipe();
    initMaps();
    initTerrain();
    initQuiz();

    Lab.readAll(() => [
      ...Object.values(copy).flatMap(row),
      ...row(Lab.UI.theme),
      ...Object.values(sites).flatMap(site => [site.name, site.pin, site.area].flatMap(row)),
      ...levels.flatMap(row),
      ...row(datedEvidence),
      ...[...document.querySelectorAll('.delta-section[data-nav]')]
        .flatMap(section => row(bilingual(section.dataset.nav, section.dataset.navZh))),
      ...[...document.querySelectorAll('.delta-hero [data-zh], .delta-section [data-zh]')]
        .map(node => bilingual(node.dataset.en ?? node.textContent, node.dataset.zh)).flatMap(row)
    ]);
    Lab.registerPool(questions.flatMap(item => [item.q, ...item.options, item.explain].flatMap(row)));
  });
})();

