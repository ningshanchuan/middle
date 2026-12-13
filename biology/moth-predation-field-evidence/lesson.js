(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const pair = (en, zh) => ({en, zh});
  const select = (selector, key, value) => {
    $$(selector).forEach(button => button.setAttribute('aria-pressed', String(button.dataset[key] === value)));
  };
  const setCopy = (selector, copy) => { $(selector).textContent = Lab.L(copy); };
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const restSites = {
    trunk: {count: 48, detail: pair('Most of the moths found on trunks were on the north side.', '在树干上发现的蛾，大多停在朝北的一侧。')},
    branch: {count: 70, detail: pair('Side branches held the most moths. About nine in ten of those moths rested on the lower half.', '侧枝上发现的蛾最多。其中约九成停在侧枝的下半部。')},
    twig: {count: 17, detail: pair('A smaller group rested under or among thin twigs.', '少数蛾停在细枝下方或细枝之间。')}
  };

  const releaseSteps = [
    {id: 'dusk',
      time: pair('At dusk', '傍晚'),
      title: pair('One moth inside each sleeve', '每个网套放一只蛾'),
      detail: pair('Each mesh sleeve enclosed a branch. Overnight, the moth could settle on the bark inside.', '每个网套围住一根树枝。夜间，蛾可以在网套内的树皮上自行选择停栖点。')
    },
    {id: 'dawn',
      time: pair('Before sunrise', '日出前'),
      title: pair('The sleeves came off', '取下网套'),
      detail: pair('Majerus marked where undisturbed moths rested on bark. He removed any moths still on the mesh.', '马杰勒斯记录仍停在树皮上、未受惊扰的蛾的位置。停在网套上的蛾被取走。')
    },
    {id: 'check',
      time: pair('After sunrise', '日出后'),
      title: pair('Four hours after sunrise', '日出四小时后'),
      detail: pair('Majerus watched some branches through binoculars. Four hours after sunrise, he checked which moths were still present.', '马杰勒斯用望远镜观察部分树枝。日出约四小时后，他复查哪些蛾还在原处。')
    }
  ];

  // Cook et al. (2012), Table 2. The paper counted missing moths as eaten.
  const yearly = [
    {year: 2002, pale: {released: 706, missing: 162}, dark: {released: 101, missing: 31}},
    {year: 2003, pale: {released: 731, missing: 204}, dark: {released: 82, missing: 24}},
    {year: 2004, pale: {released: 751, missing: 128}, dark: {released: 53, missing: 17}},
    {year: 2005, pale: {released: 763, missing: 166}, dark: {released: 58, missing: 18}},
    {year: 2006, pale: {released: 774, missing: 145}, dark: {released: 34, missing: 6}},
    {year: 2007, pale: {released: 797, missing: 158}, dark: {released: 14, missing: 4}}
  ];

  const forms = ['pale', 'dark'];
  // Table 2, column 2, estimated from Majerus's light-trap graph.
  const lightTrapShares = [12, 10, 6, 7, 4, 2, 1];
  const pooled = {pale: {released: 0, missing: 0}, dark: {released: 0, missing: 0}};
  yearly.forEach(row => forms.forEach(form => {
    pooled[form].released += row[form].released;
    pooled[form].missing += row[form].missing;
  }));
  const rate = record => 100 * record.missing / record.released;

  const captions = {
    count: pair('Longer bars mean more missing moths. Switch to a rate to account for the unequal release sizes.', '横条越长，消失的只数越多。切换到“每百只”，就能比较放飞数量不同的两组。'),
    rate: pair('Both forms are now on the same basis. Each bar shows how many went missing per 100 released.', '现在两组可以直接比较。横条表示每放飞一百只，约有多少只消失。')
  };
  const layers = {
    seen: pair('Majerus saw birds taking some of the moths. Those attacks are direct observations.', '马杰勒斯亲眼看到鸟捕食了部分蛾。这些记录是直接观察的证据。'),
    inferred: pair('For the other missing moths, predation was inferred. An inference uses clues to explain what happened.', '其余蛾只记录了消失。研究者根据线索推断它们可能被捕食，这就是推断。')
  };
  const labels = {
    pause: pair('Pause sweep', '暂停光束'),
    play: pair('Start sweep', '启动光束'),
    allYears: pair('2002–2007, all years', '2002 至 2007 年，全部年份'),
    speechUnavailable: pair('The browser could not read this result aloud. The numbers are shown above.', '浏览器无法朗读这条数据。可在上方查看数值。')
  };

  function paintMoth(dark) {
    const sprite = document.createElement('canvas');
    sprite.width = 240;
    sprite.height = 150;
    const ctx = sprite.getContext('2d');
    const tile = document.createElement('canvas');
    tile.width = tile.height = 36;
    const texture = tile.getContext('2d');
    let seed = 117;
    const random = () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    texture.fillStyle = dark ? '#a7a08b' : '#3b352a';
    for (let i = 0; i < 190; i++) {
      texture.globalAlpha = random() * (dark ? .36 : .72);
      texture.fillRect(random() * 36, random() * 36, 1 + random() * 2.6, .6 + random() * 1.6);
    }
    const pattern = ctx.createPattern(tile, 'repeat');
    const hind = new Path2D('M119 73C83 67 50 65 35 82C34 88 42 105 51 110C48 116 66 123 73 121C75 129 98 127 108 117C119 106 118 92 119 73Z');
    const fore = new Path2D('M119 70C100 61 67 48 37 31C22 22 10 19 7 29C9 46 15 57 23 69C24 75 35 87 44 88C46 94 57 100 66 98C68 105 85 105 92 100C107 91 113 80 119 70Z');
    const veins = new Path2D('M117 73Q66 62 13 34M116 75Q76 77 28 68M113 80Q84 95 51 92M111 85Q95 113 65 116');
    const band = new Path2D('M43 36L39 48L48 55L48 64L65 74L64 82L77 90L75 100M78 53L74 64L83 71L80 79L92 86L91 97');
    const gradient = ctx.createLinearGradient(120, 65, 16, 40);
    gradient.addColorStop(0, dark ? '#241f1a' : '#707b71');
    gradient.addColorStop(.41, dark ? '#3d3831' : '#969e90');
    gradient.addColorStop(1, dark ? '#4b463b' : '#aab0a2');
    for (const mirrored of [false, true]) {
      ctx.save();
      if (mirrored) { ctx.translate(240, 0); ctx.scale(-1, 1); }
      ctx.fillStyle = dark ? '#393831' : '#838c7e';
      ctx.fill(hind);
      ctx.fillStyle = gradient;
      ctx.fill(fore);
      ctx.fillStyle = pattern;
      ctx.fill(fore);
      ctx.fill(hind);
      ctx.strokeStyle = dark ? '#1e1c18' : '#6f6b57';
      ctx.lineWidth = 1.2;
      ctx.stroke(fore);
      ctx.stroke(hind);
      ctx.strokeStyle = dark ? '#8b82704d' : '#50453270';
      ctx.stroke(veins);
      ctx.lineWidth = 2;
      ctx.stroke(band);
      ctx.restore();
    }
    ctx.fillStyle = dark ? '#35332b' : '#74725c';
    ctx.fill(new Path2D('M116 65Q120 59 124 65L128 83Q126 104 120 111Q113 100 112 82Z'));
    ctx.strokeStyle = dark ? '#302d24' : '#4e4c3e';
    ctx.lineWidth = 2;
    ctx.stroke(new Path2D('M117 68Q113 49 99 43M123 68Q127 49 141 43'));
    return sprite;
  }

  function sizeCanvas(canvas, draw) {
    const bounds = canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const ctx = canvas.getContext('2d');
    canvas.width = Math.round(bounds.width * ratio);
    canvas.height = Math.round(bounds.height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw(ctx, bounds.width, bounds.height);
  }

  function setupLight() {
    const stage = $('#bark-stage');
    const canvas = $('#bark-view');
    const wingMarkers = $('#wing-markers');
    const slider = $('#light');
    const output = $('#light-value');
    const ctx = canvas.getContext('2d');
    const specimens = [
      {image: paintMoth(false), x: .29, y: .60, angle: -.22},
      {image: paintMoth(true), x: .73, y: .47, angle: .21}
    ];
    let width = 0, height = 0, x = .18;
    let playing = !reducedMotion.matches, visible = false, hideOutline = true;
    let animation = 0, previous = 0, phase = 0, pointer = null;

    function paint() {
      if (!width || !height) return;
      ctx.clearRect(0, 0, width, height);
      const span = Math.min(width * .35, 209);
      for (const moth of specimens) {
        ctx.save();
        ctx.translate(moth.x * width, moth.y * height);
        ctx.rotate(moth.angle);
        ctx.drawImage(moth.image, -span / 2, -span * .30, span, span * .625);
        ctx.restore();
      }

      // Shade a single layer; the beam is one gradient, and wing textures are cached sprites.
      const lx = x * width, ly = (.69 - .30 * x) * height;
      const radius = Math.min(width * .34, height * .61);
      const shade = ctx.createRadialGradient(lx, ly, radius * .20, lx, ly, radius);
      shade.addColorStop(0, '#08190a00');
      shade.addColorStop(.63, '#09181023');
      shade.addColorStop(1, '#071510c8');
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, width, height);
      ctx.beginPath();
      ctx.arc(lx, ly, radius * .61, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffe5a797';
      ctx.lineWidth = 1.25;
      ctx.stroke();
      if (!hideOutline) {
        ctx.strokeStyle = '#fff1c3';
        ctx.setLineDash([5, 4]);
        for (const moth of specimens) {
          ctx.beginPath();
          ctx.ellipse(moth.x * width, moth.y * height, span * .54, span * .28, moth.angle, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.setLineDash([]);
      }
    }

    function showPosition() {
      const position = String(Math.round(x * 100));
      if (slider.value !== position) slider.value = position;
      if (output.textContent !== position + '%') output.textContent = position + '%';
    }

    function queue() {
      if (playing && visible && !document.hidden && !animation) animation = requestAnimationFrame(sweep);
    }

    function sweep(now) {
      animation = 0;
      if (!playing || !visible || document.hidden) { previous = 0; return; }
      if (previous) phase += Math.min(now - previous, 50) / 1050;
      previous = now;
      x = .18 + .64 * (1 - Math.cos(phase)) / 2;
      showPosition();
      paint();
      queue();
    }

    function motionCopy() {
      const copy = playing ? labels.pause : labels.play;
      const text = $('#motion-label');
      text.dataset.en = copy.en;
      text.dataset.zh = copy.zh;
      text.textContent = Lab.L(copy);
      $('#motion > span[aria-hidden]').textContent = playing ? 'Ⅱ' : '▶';
    }

    function setPlaying(on) {
      if (on && !playing) {
        const cosine = 1 - 2 * (x - .18) / .64;
        phase = Math.acos(Math.max(-1, Math.min(1, cosine)));
      }
      playing = on;
      previous = 0;
      if (!on && animation) { cancelAnimationFrame(animation); animation = 0; }
      motionCopy();
      queue();
    }

    function moveBeam(event) {
      const bounds = canvas.getBoundingClientRect();
      x = Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width));
      showPosition();
      paint();
    }

    stage.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      pointer = event.pointerId;
      stage.setPointerCapture(pointer);
      setPlaying(false);
      moveBeam(event);
    });
    stage.addEventListener('pointermove', event => {
      if (event.pointerId === pointer) moveBeam(event);
    });
    stage.addEventListener('lostpointercapture', () => { pointer = null; });
    slider.addEventListener('focus', () => setPlaying(false));
    slider.addEventListener('input', () => {
      setPlaying(false);
      x = Number(slider.value) / 100;
      showPosition();
      paint();
    });
    $('#motion').addEventListener('click', () => setPlaying(!playing));
    $('#outline').addEventListener('click', event => {
      hideOutline = !hideOutline;
      event.currentTarget.setAttribute('aria-pressed', String(!hideOutline));
      wingMarkers.hidden = hideOutline;
      paint();
    });
    $$('[data-bark]').forEach(button => button.addEventListener('click', () => {
      select('[data-bark]', 'bark', button.dataset.bark);
      stage.classList.toggle('is-dark', button.dataset.bark === 'dark');
    }));
    reducedMotion.addEventListener('change', () => setPlaying(!reducedMotion.matches));
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      previous = 0;
      queue();
    }).observe(stage);
    document.addEventListener('visibilitychange', () => { previous = 0; queue(); });
    new ResizeObserver(() => sizeCanvas(canvas, (_ctx, w, h) => { width = w; height = h; paint(); })).observe(stage);
    motionCopy();
    Lab.onLang(motionCopy);
  }

  function drawTree(ctx, width, height) {
    ctx.save();
    ctx.scale(width / 520, height / 240);
    const sky = ctx.createLinearGradient(0, 0, 0, 240);
    sky.addColorStop(0, '#284739');
    sky.addColorStop(1, '#172921');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 520, 240);
    ctx.fillStyle = '#9cab6727';
    const leaves = [[120, 40, 69], [192, 30, 41], [265, 22, 49], [458, 62, 63], [494, 31, 34], [353, 31, 56], [80, 65, 36]];
    for (const [x, y, radius] of leaves) {
      ctx.beginPath();
      ctx.ellipse(x, y, radius, radius * .63, -.22, 0, Math.PI * 2);
      ctx.fill();
    }
    const timber = ctx.createLinearGradient(0, 75, 0, 240);
    timber.addColorStop(0, '#9f9864');
    timber.addColorStop(1, '#574e37');
    ctx.fillStyle = timber;
    ctx.fill(new Path2D('M65 240C89 200 105 159 111 122C115 87 108 53 93 0L112 0C130 34 139 66 142 104C188 79 223 52 245 23L249 25C227 64 205 87 164 115C215 105 252 97 291 83C339 64 359 45 379 18L383 22C372 43 364 57 351 68C389 61 421 34 448 11L451 14C425 43 401 58 380 69C427 68 452 66 482 51L488 52C451 74 413 79 368 78C321 96 293 110 248 124C206 137 172 147 144 172C144 192 140 220 132 240Z'));
    ctx.strokeStyle = '#e0c77f65';
    ctx.lineWidth = 2.5;
    ctx.stroke(new Path2D('M91 236Q125 155 123 109M133 152Q167 134 222 119T359 76M143 122Q174 104 205 82M293 93Q327 75 346 58M107 237Q126 194 128 180'));
    ctx.strokeStyle = '#bec39283';
    ctx.lineCap = 'round';
    ctx.setLineDash([3, 8, 5, 15]);
    ctx.stroke(new Path2D('M112 228Q128 190 133 163M148 147Q197 126 225 118T297 97M340 82Q387 71 427 63'));
    ctx.restore();
  }

  function setupNotebook() {
    let site = 'branch';
    const time = $('#release-time');
    const count = Object.values(restSites).reduce((total, record) => total + record.count, 0);

    function renderSite() {
      const rest = restSites[site];
      $('#rest-count').textContent = rest.count + ' / ' + count + ' · ' + (rest.count / count * 100).toFixed(1) + '%';
      setCopy('#rest-detail', rest.detail);
      select('[data-site]', 'site', site);
    }

    function renderRelease() {
      const step = releaseSteps[Number(time.value)];
      const label = Lab.L(step.time);
      $('#release-scene').dataset.stage = step.id;
      time.setAttribute('aria-valuetext', label);
      $('#release-time-value').textContent = label;
      setCopy('#release-title', step.title);
      setCopy('#release-detail', step.detail);
    }

    $$('[data-site]').forEach(button => button.addEventListener('click', () => { site = button.dataset.site; renderSite(); }));
    time.addEventListener('input', renderRelease);
    new ResizeObserver(() => sizeCanvas($('#tree-view'), drawTree)).observe($('#tree-map'));
    Lab.onLang(() => { renderSite(); renderRelease(); });
  }

  function setupComparison() {
    let metric = 'count', layer = 'seen';
    const year = $('#year');
    const mosaic = $('#missing-mosaic');
    const formatter = new Intl.NumberFormat('en-US');
    const periods = [pooled, ...yearly];

    // The cells show the approximate pooled split, not individual records.
    const seenShare = 26;
    for (let index = 0; index < 100; index++) {
      const cell = document.createElement('span');
      cell.className = index < seenShare ? 'seen' : 'inferred';
      mosaic.append(cell);
    }

    function renderChart() {
      const record = periods[Number(year.value)];
      const max = metric === 'rate' ? 40 : 1000;
      $('#year-value').textContent = record.year || '2002–2007';
      year.setAttribute('aria-valuetext', record.year || Lab.L(labels.allYears));
      const scale = $('#scale');
      scale.replaceChildren(...Array.from({length: 5}, (_, tick) => {
        const label = document.createElement('span');
        label.textContent = formatter.format(tick * max / 4) + (metric === 'rate' ? '%' : '');
        return label;
      }));
      for (const form of forms) {
        const group = record[form];
        const numerator = metric === 'rate' ? rate(group) : group.missing;
        $('#' + form + '-bar').style.setProperty('--fill', numerator / max * 100 + '%');
        const fraction = formatter.format(group.missing) + ' / ' + formatter.format(group.released);
        $('#' + form + '-ratio').textContent = metric === 'rate' ? fraction + ' · ' + numerator.toFixed(1) + '%' : fraction;
      }
      setCopy('#plot-caption', captions[metric]);
      select('[data-metric]', 'metric', metric);
    }

    function renderLayer() {
      mosaic.dataset.layer = layer;
      $('#layer-value').textContent = '≈ ' + (layer === 'seen' ? seenShare : 100 - seenShare) + '%';
      setCopy('#layer-detail', layers[layer]);
      select('button[data-layer]', 'layer', layer);
    }

    const speechStatus = $('#speech-status');
    function hear(form) {
      speechStatus.textContent = '';
      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
        setCopy('#speech-status', labels.speechUnavailable);
        return;
      }
      const record = periods[Number(year.value)];
      const group = record[form];
      const pale = form === 'pale';
      const lang = Lab.lang;
      const name = pale ? pair('Pale form', '浅色型') : pair('Dark form', '黑色型');
      const when = record.year ? record.year + (lang === 'zh' ? ' 年' : '') : Lab.L(labels.allYears);
      const percentage = rate(group).toFixed(1);
      const line = lang === 'zh'
        ? `${when}。${name.zh}放飞 ${group.released} 只，消失 ${group.missing} 只，约占百分之 ${percentage}。`
        : `${when}. ${name.en}. ${group.missing} of ${group.released} released moths went missing, about ${percentage} percent.`;
      Lab.stopSpeech();
      const speech = new SpeechSynthesisUtterance(line);
      speech.lang = lang === 'zh' ? 'zh-CN' : 'en-US';
      const voice = Lab.voiceFor(lang);
      if (voice) { speech.voice = voice; speech.lang = voice.lang; }
      speech.rate = Lab.speakRate();
      speech.addEventListener('error', event => {
        if (event.error !== 'canceled' && event.error !== 'interrupted') {
          setCopy('#speech-status', labels.speechUnavailable);
        }
      });
      speechSynthesis.speak(speech);
    }

    year.addEventListener('input', renderChart);
    $$('[data-metric]').forEach(button => button.addEventListener('click', () => { metric = button.dataset.metric; renderChart(); }));
    $$('button[data-layer]').forEach(button => button.addEventListener('click', () => { layer = button.dataset.layer; renderLayer(); }));
    $$('[data-listen]').forEach(button => button.addEventListener('click', () => hear(button.dataset.listen)));
    Lab.onLang(() => {
      renderChart();
      renderLayer();
      if (speechStatus.textContent) setCopy('#speech-status', labels.speechUnavailable);
    });
  }

  function setupClaims() {
    const slider = $('#trend-year');
    const start = Number(slider.min);
    const bars = lightTrapShares.map((share, index) => {
      const column = document.createElement('div');
      const bar = document.createElement('span');
      const label = document.createElement('span');
      bar.className = 'trend-bar';
      bar.style.setProperty('--share', share / 12 * 100 + '%');
      label.className = 'trend-label';
      label.textContent = String(start + index);
      column.append(bar, label);
      return column;
    });
    $('#trend-plot').append(...bars);

    function renderTrend() {
      const index = Number(slider.value) - start;
      const share = lightTrapShares[index];
      $('#trend-value').textContent = slider.value + ' · ≈ ' + share + '%';
      slider.setAttribute('aria-valuetext', Lab.lang === 'zh'
        ? `${slider.value} 年，约百分之 ${share}`
        : `${slider.value}, about ${share} percent`);
      bars.forEach((bar, year) => bar.classList.toggle('is-current', year === index));
    }
    slider.addEventListener('input', renderTrend);
    Lab.onLang(renderTrend);

    const pins = $$('[data-pin]');
    const finished = $('#claim-finished');
    const announcement = $('#claim-announcement');
    pins.forEach(button => button.addEventListener('click', () => {
      const note = document.getElementById(button.dataset.pin);
      const show = note.hidden;
      note.hidden = !show;
      button.setAttribute('aria-pressed', String(show));
      finished.hidden = !pins.every(pin => pin.getAttribute('aria-pressed') === 'true');
      announcement.textContent = show ? note.textContent.trim() + (finished.hidden ? '' : ' ' + finished.querySelector('[data-zh]').textContent) : '';
    }));
    Lab.onLang(() => { announcement.textContent = ''; });
  }

  const quiz = [
    {
      q: pair('What were typica and carbonaria in the release study?', '放飞实验里的浅色型和黑色型有什么关系？'),
      options: [pair('Two forms of the same moth species', '同一种蛾的两种类型'), pair('Two bird species', '两种鸟'), pair('A young moth and an adult', '幼虫和成虫'), pair('Two species that looked alike', '外形相似的两个物种')],
      answer: 0, explain: pair('Both were peppered moths. The wing colors differed.', '它们都是桦尺蛾，翅色不同。')
    },
    {
      q: pair('What is the denominator for the dark form’s loss rate across all six years?', '计算六年合计的黑色型消失比例时，分母是什么？'),
      options: [pair('All 4,864 moths released', '全部放飞的 4,864 只蛾'), pair('The 100 dark moths that went missing', '消失的 100 只黑色型蛾'), pair('The 342 dark moths released', '放飞的 342 只黑色型蛾'), pair('The 135 wild moths found resting', '发现的 135 只停栖野生蛾')],
      answer: 2, explain: pair('Divide the number missing by the number released in the same form.', '消失数量要除以同一类型的放飞数量。')
    },
    {
      q: pair('Across the six years combined, what did the release records show?', '六年的放飞记录合在一起，显示了什么？'),
      options: [pair('The two forms had the same loss rate.', '两种蛾的消失比例相同。'), pair('A larger share of dark moths went missing.', '黑色型消失的比例更高。'), pair('More dark moths went missing by count.', '黑色型消失的只数更多。'), pair('Exactly half of each form went missing.', '两种蛾都恰好消失了一半。')],
      answer: 1, explain: pair('The loss rates were about 29% for the dark form and 21% for the pale form.', '黑色型约有 29% 消失，浅色型约有 21% 消失。')
    },
    {
      q: pair('Which record directly shows bird predation?', '哪条记录直接显示了鸟类捕食？'),
      options: [pair('A branch was empty at the morning check.', '早上复查时，枝条上没有蛾。'), pair('Many wild moths rested on side branches.', '许多野生蛾停在侧枝上。'), pair('The dark form became less common in nearby samples.', '附近样本里的黑色型变少了。'), pair('Majerus watched a bird take a moth.', '马杰勒斯亲眼看见鸟捕食一只蛾。')],
      answer: 3, explain: pair('Seeing the event identifies the cause. An empty resting spot leaves other possibilities open.', '亲眼看到捕食，就能确认原因。停栖点空了，也可能有别的原因。')
    },
    {
      q: pair('How did the wild sightings help interpret the release experiment?', '野生蛾的停栖记录怎样帮助我们理解放飞实验？'),
      options: [pair('They showed which moths passed on their wing color.', '记录显示了哪些蛾把翅色传给后代。'), pair('They showed that branches used for releases were natural resting places.', '记录显示，放飞用的侧枝也是蛾自然停栖的地方。'), pair('They proved birds ate every missing moth.', '记录证明鸟吃了每只消失的蛾。'), pair('They supplied the total number released.', '记录提供了放飞蛾的总数。')],
      answer: 1, explain: pair('Many moths rested on branches, and some rested on trunks or twigs. Where they land affects visibility.', '许多蛾停在侧枝上，也有蛾停在树干或细枝上。位置会影响蛾是否显眼。')
    },
    {
      q: pair('Which clue makes predation a reasonable explanation for many disappearances?', '哪条线索让“许多蛾被捕食”的解释更有道理？'),
      options: [pair('All the trees had the same color.', '所有树的颜色都一样。'), pair('The dark moths changed color after dawn.', '黑色型在黎明后改变了翅色。'), pair('Peppered moths rarely leave their resting spots in daylight unless disturbed.', '白天，桦尺蛾若未受惊扰，很少飞离停栖点。'), pair('Both forms were released in equal numbers.', '两种蛾的放飞数量相同。')],
      answer: 2, explain: pair('Daytime flight was uncommon, and some bird attacks were witnessed. Some missing moths still may have moved.', '蛾白天很少飞走，也确实有捕食被目击。仍有些蛾可能自行离开。')
    },
    {
      q: pair('Which conclusion do the results from Coton support?', '根据科顿的实验结果，可以得出哪项结论？'),
      options: [pair('Dark moths are easier to spot in every forest.', '任何树林里的黑色型都更容易被发现。'), pair('Birds ate every moth that was absent.', '鸟吃掉了每只消失的蛾。'), pair('English and Chinese moths show the same pattern.', '英国和中国的蛾都呈现相同规律。'), pair('At the Coton site, bird predation probably contributed to the higher loss rate for dark moths.', '在科顿附近的实验地点，鸟类捕食很可能使黑色型消失的比例更高。')],
      answer: 3, explain: pair('The experiment was at one relatively clean site. Other backgrounds and species need their own evidence.', '实验只在一处污染较少的地点做过。换了背景或物种，就需要另找证据。')
    },
    {
      q: pair('How can camouflage change the mix of wing colors over generations?', '保护色怎样使种群中各翅色类型的比例逐代改变？'),
      options: [pair('Better-hidden moths may survive to have more offspring that inherit their color.', '更隐蔽的蛾更可能活下来，留下更多继承其翅色的后代。'), pair('Birds teach moths to change wing color.', '鸟教会蛾改变翅色。'), pair('Each moth changes its inherited color to match the bark.', '每只蛾都会把遗传来的翅色改得和树皮一样。'), pair('The number of eggs is always the same for both forms.', '两种蛾的产卵数量永远相同。')],
      answer: 0, explain: pair('If wing color affects survival and reproduction, inherited colors can become more or less common over generations.', '如果翅色影响存活和繁殖，某种可遗传翅色就可能逐代变多或变少。')
    }
  ];

  const feedbackText = text => text.replace(/^[✅❌]\s*/u, '');

  function setupQuiz() {
    const host = $('#moth-quiz');
    Lab.quiz(host, quiz, {count: quiz.length});
    const question = $('.qtext');
    const feedback = $('.feedback');
    const explanation = $('.explain');
    const response = document.createElement('div');
    response.setAttribute('role', 'status');
    response.setAttribute('aria-atomic', 'true');
    response.tabIndex = -1;
    feedback.before(response);
    response.append(feedback, explanation);
    question.tabIndex = -1;

    function exposeFeedback() {
      if (feedback.textContent) {
        feedback.dataset.readPara = JSON.stringify([feedbackText(feedback.textContent)]);
      } else {
        delete feedback.dataset.readPara;
      }
    }
    host.addEventListener('click', event => {
      if (event.target.closest('.opt') && !$('.opt:not(:disabled)')) {
        exposeFeedback();
        response.focus();
      } else if (event.target.closest('.qnext')) {
        exposeFeedback();
        question.focus();
      }
    });
    Lab.onLang(exposeFeedback);
  }

  function localizeSharedControls() {
    const names = [
      ['.lab-nav .home', Lab.UI.home],
      ['.lab-nav .crumb a', pair('Biology', '生物')],
      ['.lab-voice', pair('Read-aloud voice', '朗读声音')],
      ['.lab-theme', Lab.UI.theme]
    ];
    names.forEach(([selector, copy]) => {
      const control = $(selector);
      const label = Lab.L(copy);
      control.setAttribute('aria-label', label);
      control.title = label;
    });
    setCopy('.lab-footer > p', pair(
      'Textbook unit · PEP Grade 8, Book 2 · Evolution',
      '对应教材 · 人教版八年级下册 · 生物的进化'
    ));
  }

  Lab.ready(() => {
    // Keep the full bilingual copy, including closed details, panel changes and button text.
    const fixed = $$('main [data-zh], .moth-heading [data-zh]').map(node =>
      pair(node.textContent.trim(), node.dataset.zh));
    const dynamic = [
      ...Object.values(restSites).map(site => site.detail),
      ...releaseSteps.flatMap(step => [step.title, step.detail]),
      ...Object.values(captions), ...Object.values(layers),
      labels.pause, labels.play, labels.speechUnavailable,
      Lab.UI.nextQ, Lab.UI.again,
      pair(feedbackText(Lab.UI.right.en), feedbackText(Lab.UI.right.zh))
    ];
    const imageDescriptions = $$('[data-alt-zh]').map(node => pair(node.alt, node.dataset.altZh));
    const readPairs = entries => entries.flatMap(entry => [[entry.en, 'en'], [entry.zh, 'zh']]);
    Lab.readAll(() => readPairs([...fixed, ...dynamic, ...imageDescriptions]));
    Lab.registerPool(() => readPairs(quiz.flatMap(item => {
      const answer = item.options[item.answer];
      return [item.q, ...item.options, item.explain,
        pair(feedbackText(Lab.UI.wrong.en + answer.en), feedbackText(Lab.UI.wrong.zh + answer.zh))];
    })));
    Lab.readAll(() => {
      const closed = $$('main details:not([open])');
      closed.forEach(detail => { detail.open = true; });
      try {
        return Lab.blockTexts($('main'));
      } finally {
        closed.forEach(detail => { detail.open = false; });
      }
    });
    Lab.onLang(() => $$('[data-alt-zh]').forEach((img, index) => { img.alt = Lab.L(imageDescriptions[index]); }));
    Lab.onLang(localizeSharedControls);
    setupQuiz();
    setupLight();
    setupNotebook();
    setupComparison();
    setupClaims();
  });
})();
