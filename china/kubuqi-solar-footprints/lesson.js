(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const bi = (en, zh) => ({ en, zh });
  const t = text => Lab.L(text);
  const pressed = (buttons, active) => buttons.forEach((button, i) =>
    button.setAttribute('aria-pressed', String(active === i)));
  const setText = (element, text) => {
    const value = t(text);
    if (element.dataset.text === value) return;
    element.textContent = value;
    element.dataset.text = value;
  };
  const number = (value, decimals = 0) => new Intl.NumberFormat(
    Lab.lang === 'zh' ? 'zh-CN' : 'en-US',
    { minimumFractionDigits: decimals, maximumFractionDigits: decimals }
  ).format(value);

  // Native sliders handle touch and keyboard. A cancelled pointer gesture restores its starting value.
  function reversibleRange(input, render) {
    let drag;
    input.addEventListener('pointerdown', event => {
      if (event.isPrimary && event.button === 0) drag = { id: event.pointerId, before: input.value };
    });
    input.addEventListener('input', render);
    const cancel = event => {
      if (event.pointerId !== drag?.id) return;
      input.value = drag.before;
      drag = null;
      render();
    };
    window.addEventListener('pointercancel', cancel, true);
    input.addEventListener('lostpointercapture', cancel);
    window.addEventListener('pointerup', event => {
      if (event.pointerId === drag?.id) drag = null;
    }, true);
  }

  function scrubPicture(map, getValue, draw, stop) {
    let drag;
    function move(event) {
      if (event.pointerId !== drag?.id) return;
      const { left, width } = map.getBoundingClientRect();
      const value = Math.round(100 * (event.clientX - left) / width);
      draw(Math.max(0, Math.min(100, value)));
    }
    map.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      stop();
      drag = { id: event.pointerId, before: getValue() };
      map.setPointerCapture(event.pointerId);
      move(event);
    });
    map.addEventListener('pointermove', move);
    map.addEventListener('pointerup', event => {
      if (event.pointerId !== drag?.id) return;
      move(event);
      drag = null;
    });
    const cancel = event => {
      if (event.pointerId !== drag?.id) return;
      draw(drag.before);
      drag = null;
    };
    map.addEventListener('pointercancel', cancel);
    map.addEventListener('lostpointercapture', cancel);
  }

  const mapText = {
    pause: bi('Pause', '暂停'),
    resume: bi('Resume', '继续')
  };
  const assets = 'kubuqi-solar-footprints/';
  const mapViews = {
    horse: {
      scale: bi('500 m', '500 米'), fraction: .111, width: 870, height: 570,
      description: bi('A dark horse-shaped array appears among the dunes in 2024.', '2024 年的影像中，沙丘之间出现了深色的骏马形阵列。')
    },
    plain: {
      scale: bi('2 km', '2 千米'), fraction: .0955, width: 1200, height: 787,
      description: bi('Many new blocks surround the small patch visible in 2017.', '2017 年影像里的小块阵列周围，多了许多新阵列。')
    }
  };

  function initMap() {
    const map = $('#compare-map');
    const range = $('#curtain');
    const cutoff = $('#curtain-value');
    const replay = $('#replay');
    const pause = $('#pause');
    const mapLeft = $('#map-left');
    const mapRight = $('#map-right');
    const dateButtons = $$('[data-reveal]');
    const notes = [$('#view-notes'), $('#plain-notes')];
    const images = [$('#early-image'), $('#later-image')];
    const viewButtons = $$('[data-view]').filter(el => el.matches('button'));
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const duration = 2250;
    let view = 'horse', percent = 100, frame = 0, elapsed = 0, previous = null, status = 'idle';
    let inView = false, approached = false, introPlayed = false;

    function scale() {
      const spec = mapViews[view];
      map.style.setProperty('--scale-width', spec.fraction * 100 + 'cqw');
      setText($('#scale-label'), spec.scale);
      setText($('#map-description'), spec.description);
    }

    function drawCut(value, force = false) {
      map.style.setProperty('--cut', value + '%');
      if (value > 0 && value < 100) value = Math.max(1, Math.min(99, Math.round(value)));
      if (value === percent && !force) return;
      percent = value;
      map.toggleAttribute('data-edge', value === 0 || value === 100);
      mapLeft.hidden = value < 42;
      mapRight.hidden = value > 58;
      pressed(dateButtons, value === 0 ? 0 : value === 100 ? 1 : -1);
      range.value = value;
      const speech = Lab.lang === 'zh'
        ? '2024 年影像占画面 ' + value + '%'
        : value + '% of the view shows 2024';
      range.setAttribute('aria-valuetext', speech);
      cutoff.textContent = Lab.lang === 'zh' ? '2024 年 · ' + value + '%' : value + '% · 2024';
    }

    function paintPlayback() {
      if (reduced.matches && [pause, replay].includes(document.activeElement)) range.focus({ preventScroll: true });
      pause.hidden = replay.hidden = reduced.matches;
      pause.setAttribute('aria-disabled', String(status === 'idle'));
      setText(pause, status === 'paused' ? mapText.resume : mapText.pause);
    }

    function stopPlayback(next = 'idle') {
      cancelAnimationFrame(frame);
      previous = null;
      status = next;
      paintPlayback();
    }

    function step(now) {
      if (status !== 'playing') return;
      if (previous !== null) elapsed += Math.min(40, now - previous);
      previous = now;
      const u = Math.min(1, elapsed / duration);
      const eased = u * u * (3 - 2 * u);
      drawCut(100 * eased);
      if (u === 1) stopPlayback();
      else frame = requestAnimationFrame(step);
    }

    function play() {
      status = 'playing';
      paintPlayback();
      frame = requestAnimationFrame(step);
    }

    function reveal() {
      stopPlayback();
      elapsed = 0;
      drawCut(0);
      play();
    }

    function checkImages() {
      const failed = images.some(img => img.complete && !img.naturalWidth);
      $('#map-fallback').hidden = !failed;
      if (!inView || introPlayed || approached || reduced.matches || document.hidden) return;
      if (!images.every(img => img.complete && img.naturalWidth)) return;
      introPlayed = true;
      reveal();
    }

    function changeView(next) {
      if (view === next) return;
      stopPlayback();
      view = next;
      map.dataset.view = view;
      const spec = mapViews[view];
      images.forEach((img, i) => {
        img.width = spec.width;
        img.height = spec.height;
        img.src = assets + view + '-' + (i === 0 ? '2017' : '2024') + '.jpg';
      });
      const index = view === 'horse' ? 0 : 1;
      pressed(viewButtons, index);
      notes.forEach((note, i) => { note.hidden = i !== index; });
      scale();
      checkImages();
    }

    viewButtons.forEach(button => button.addEventListener('click', () => changeView(button.dataset.view)));
    dateButtons.forEach(button => button.addEventListener('click', () => {
      stopPlayback();
      drawCut(Number(button.dataset.reveal));
    }));
    const manual = () => {
      stopPlayback();
      drawCut(Number(range.value));
    };
    range.addEventListener('pointerdown', event => {
      if (event.isPrimary && event.button === 0) stopPlayback();
    });
    reversibleRange(range, manual);
    scrubPicture(map, () => percent, drawCut, stopPlayback);
    replay.addEventListener('click', () => { if (!reduced.matches) reveal(); });
    pause.addEventListener('click', () => {
      if (status === 'playing') stopPlayback('paused');
      else if (status === 'paused') play();
    });
    reduced.addEventListener('change', () => {
      stopPlayback();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && status === 'playing') stopPlayback('paused');
      if (!document.hidden) checkImages();
    });
    images.forEach(img => {
      img.addEventListener('load', checkImages);
      img.addEventListener('error', checkImages);
    });
    checkImages();
    Lab.onLang(() => {
      drawCut(percent, true);
      paintPlayback();
      scale();
    });
    // The introduction plays once. Any early interaction takes priority over it.
    const exhibit = map.closest('.orbital');
    ['pointerdown', 'keydown', 'click'].forEach(type => exhibit.addEventListener(type, () => { approached = true; }));
    const intro = new IntersectionObserver(entries => {
      inView = entries.some(entry => entry.intersectionRatio >= .35);
      checkImages();
      if (!inView && status === 'playing') stopPlayback('paused');
    }, { threshold: .35 });
    // Include the controls so someone using them can keep the comparison playing.
    intro.observe($('.orbital-figure'));
    return next => {
      approached = true;
      changeView(next);
      stopPlayback();
      drawCut(100);
    };
  }

  const sites = [
    { id: 'A', name: bi('Sunny ridge','向阳沙脊'), sun: 5.5, slope: 11, access: 28 },
    { id: 'B', name: bi('Flat sand','平坦沙地'), sun: 4.8, slope: 3, access: 12 },
    { id: 'C', name: bi('Near the factory','靠近厂区'), sun: 4.2, slope: 6, access: 4 }
  ];
  const metrics = {
    sun: {
      label: bi('Minimum full-power hours per day', '每日等效满功率小时数下限'),
      note: bi('The model counts sunlight as hours at full power. Bars that reach or cross the line meet the rule.',
        '模型把光照折算成满功率发电的小时数。达到或超过虚线的地块符合条件。'),
      min: 3.5, max: 6, step: .1, initial: 4.5, higher: true
    },
    slope: {
      label: bi('Maximum slope', '坡度上限'),
      note: bi('Steeper ground can make installation harder. Bars that end at or before the line pass.',
        '坡越陡，安装通常越难。条形末端不超过虚线的地块符合条件。'),
      min: 0, max: 15, step: 1, initial: 8, higher: false
    },
    access: {
      label: bi('Maximum distance to the factory', '到厂区的距离上限'),
      note: bi('A nearby factory may need a shorter connection. Bars that end at or before the line pass.',
        '厂区较近时，往往可以少铺一些输电线路。条形末端不超过虚线的地块符合条件。'),
      min: 0, max: 32, step: 1, initial: 15, higher: false
    }
  };
  const siteText = {
    pass: bi('Meets limit', '符合条件'),
    miss: bi('Outside limit', '不符合条件'),
    match: bi('The current site meets the active rule.', '当前地块符合这条条件。'),
    noMatch: bi('The current site falls outside the active rule.', '当前地块不符合这条条件。'),
    same: bi('Same site', '同一地块'),
    current: bi('Current site', '当前地块'),
    reference: bi('Pinned site', '对照地块'),
    estimated: bi('Estimated annual generation', '估算年发电量'),
    pinned: bi('Pinned comparison', '已固定的对照')
  };
  function annual(site) {
    return Math.round(site.sun * 365);
  }
  function amount(value, key) {
    if (key === 'sun') return number(value, 1) + (Lab.lang === 'zh' ? ' 小时' : ' h');
    if (key === 'slope') return number(value) + '°';
    return number(value) + (Lab.lang === 'zh' ? ' 千米' : ' km');
  }
  const energy = value => number(value) + (Lab.lang === 'zh' ? ' 兆瓦时' : ' MWh');

  function initSiting() {
    const buttons = $$('button[data-site]');
    const metricButtons = $$('[data-metric]');
    const chart = $$('[data-chart]');
    const table = $$('[data-table-site]');
    const range = $('#site-range');
    const limit = $('#limit');
    const defaults = () => Object.fromEntries(Object.entries(metrics).map(([key, metric]) => [key, metric.initial]));
    let active = 1, pinned = 1, key = 'sun', limits = defaults();

    function render() {
      const site = sites[active], reference = sites[pinned], metric = metrics[key], threshold = limits[key];
      const siteName = item => item.id + ' · ' + t(item.name);
      const okay = item => metric.higher ? item[key] >= threshold : item[key] <= threshold;
      pressed(buttons, active);
      pressed(metricButtons, metricButtons.findIndex(button => button.dataset.metric === key));
      range.value = active;
      range.setAttribute('aria-valuetext', siteName(site));
      $('#site-current').textContent = siteName(site);
      $('#generation-value').textContent = energy(annual(site));
      const change = annual(site) - annual(reference);
      const difference = (change >= 0 ? '+' : '−') + energy(Math.abs(change));
      const compared = active === pinned ? t(siteText.same) : difference;
      $('#baseline-value').textContent = siteName(reference) + ' · ' + compared;
      setText($('#limit-label'), metric.label);
      setText($('#constraint-note'), metric.note);
      setText($('#constraint-result'), okay(site) ? siteText.match : siteText.noMatch);
      limit.min = metric.min;
      limit.max = metric.max;
      limit.step = metric.step;
      limit.value = threshold;
      limit.setAttribute('aria-valuetext', amount(threshold, key));
      $('#limit-value').textContent = amount(threshold, key);
      const proportion = value => (100 * value / metric.max) + '%';
      sites.forEach((item, i) => {
        const qualifiers = [siteName(item)];
        if (i === active) qualifiers.push(t(siteText.current));
        if (i === pinned) qualifiers.push(t(siteText.reference));
        buttons[i].setAttribute('aria-label', siteName(item));
        chart[i].setAttribute('aria-label', qualifiers.join(' · '));
        chart[i].toggleAttribute('data-selected', i === active);
        chart[i].style.setProperty('--bar', proportion(item[key]));
        chart[i].style.setProperty('--threshold', proportion(threshold));
        chart[i].querySelector('.bar-number').textContent = amount(item[key], key);
        setText(chart[i].querySelector('.bar-status'), okay(item) ? siteText.pass : siteText.miss);
        table[i].toggleAttribute('data-selected', i === active);
        table[i].querySelectorAll('td').forEach((cell, n) => {
          const field = ['sun', 'slope', 'access'][n];
          cell.textContent = amount(item[field], field);
        });
      });
    }

    buttons.forEach((button, i) => button.addEventListener('click', () => { active = i; render(); }));
    metricButtons.forEach(button => button.addEventListener('click', () => { key = button.dataset.metric; render(); }));
    reversibleRange(range, () => { active = Number(range.value); render(); });
    reversibleRange(limit, () => { limits[key] = Number(limit.value); render(); });
    $('#pin').addEventListener('click', () => { pinned = active; render(); });
    $('#reset-model').addEventListener('click', () => {
      active = pinned = 1;
      key = 'sun';
      limits = defaults();
      render();
    });
    const read = $('#read-model');
    read.hidden = !window.speechSynthesis || !window.SpeechSynthesisUtterance;
    read.addEventListener('click', () => {
      Lab.stopSpeech();
      const sentence = [
        t(sites[active].name), t(siteText.estimated), $('#generation-value').textContent,
        t(metrics[key].label), $('#limit-value').textContent, $('#constraint-result').textContent
      ].join('. ');
      const utterance = new SpeechSynthesisUtterance(sentence);
      utterance.lang = Lab.lang === 'zh' ? 'zh-CN' : 'en-US';
      window.speechSynthesis.speak(utterance);
    });
    render();
    Lab.onLang(render);
  }

  const evidenceTypes = {
    image: bi('Visible in the image', '影像中可见'),
    report: bi('Reported figure', '报道中的数据'),
    measured: bi('Field measurement', '实地测量结果'),
    test: bi('Needs repeated surveys', '需要反复测量')
  };
  const sourceLabels = {
    horse: bi('Compare the horse images', '比较骏马特写'),
    plain: bi('Compare the wider images', '比较沙地全景'),
    report: bi('Open the China Energy News report', '查看中国能源新闻网报道'),
    study: bi('See how researchers measured wind and sand','看看研究人员怎样测风沙')
  };
  const sources = {
    horse: '#curtain',
    plain: '#curtain',
    report: 'https://www.cpnn.com.cn/news/hy/202411/t20241113_1750926.html',
    study: 'https://epjournal.csee.org.cn/en/article/doi/10.12057/j.issn.1002-0799.2407.04001/'
  };
  const claims = [
    {
      name: bi('Horse outline','骏马轮廓'), kind: 'image', source: 'horse',
      title: bi('Dark blocks trace a horse in 2024.', '2024 年，深色地块勾出骏马的轮廓。'),
      clue: bi('Slide between the two crops. The horse-shaped pattern appears in the later scene.',
        '来回滑动两幅影像。骏马图案在较晚的影像中出现。')
    },
    {
      name: bi('Annual generation','年发电量'), kind: 'report', source: 'report',
      title: bi('About 2 billion kWh per year at the Dalad solar base.', '达拉特光伏基地年发电约 20 亿千瓦时。'),
      clue: bi('China Energy News reported this figure in 2024. It covers the Dalad base, which includes Junma. NASA gives the same figure for Junma alone.',
        '中国能源新闻网在 2024 年报道了这个数字。统计范围是包含骏马电站的达拉特光伏基地。NASA 把同一数字归于骏马电站。')
    },
    {
      name: bi('Wind speed','风速'), kind: 'measured', source: 'study',
      title: bi('Researchers measured slower wind in the solar area they studied.', '研究人员测得光伏区内的风速较低。'),
      clue: bi('To compare sites, researchers can measure wind at equal heights beside panels and in open sand.',
        '研究人员可以在光伏板旁和开阔沙地的同一高度测风，再比较两处的风速。')
    },
    {
      name: bi('Dune movement','沙丘移动'), kind: 'test', source: 'study',
      title: bi('Dunes might shift less near the arrays.', '阵列附近的沙丘可能移动得更少。'),
      clue: bi('Follow the same dune crests over time. Compare them with dunes away from the arrays.',
        '反复测量同一条沙丘脊线的位置，再与远离阵列的沙丘比较。')
    },
    {
      name: bi('New arrays','新增阵列'), kind: 'image', source: 'plain',
      title: bi('The 2024 scene has more dark arrays.', '2024 年的影像中，深色阵列变多了。'),
      clue: bi('Use the wider view. Many straight-edged blocks appear around the earlier small patch.',
        '切到全景。早期的小块阵列周围，出现了许多边缘笔直的地块。')
    }
  ];
  const radarAlt = bi('A grayscale radar image with the horse outline near the center.',
    '灰度雷达影像，骏马轮廓在画面中部。');

  function initEvidence(showMap) {
    const cardTray = $('#evidence-cards');
    const source = $('#claim-source');
    const preview = $('#evidence-preview');
    let selected = 0;
    const cardButtons = claims.map((claim, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-controls', preview.id);
      button.addEventListener('click', () => {
        selected = i;
        render();
      });
      cardTray.append(button);
      return button;
    });
    source.addEventListener('click', () => {
      const { source: key, kind } = claims[selected];
      if (kind === 'image') showMap(key);
    });
    const radar = $('#radar');
    const radarFrame = $('#radar-frame');
    const radarView = $('#radar-view');
    radarView.addEventListener('click', () => {
      const full = radarFrame.toggleAttribute('data-full');
      radarView.setAttribute('aria-pressed', String(full));
    });
    const radarFallback = () => {
      const failed = radar.complete && !radar.naturalWidth;
      $('#radar-fallback').hidden = !failed;
      radarView.disabled = failed;
    };
    radar.addEventListener('error', radarFallback);
    radarFallback();

    function render() {
      radar.alt = t(radarAlt);
      pressed(cardButtons, selected);
      cardButtons.forEach((button, i) => setText(button, claims[i].name));
      const claim = claims[selected];
      preview.dataset.kind = claim.kind;
      setText($('#claim-type'), evidenceTypes[claim.kind]);
      setText($('#claim-title'), claim.title);
      setText($('#claim-clue'), claim.clue);
      setText(source, sourceLabels[claim.source]);
      source.href = sources[claim.source];
    }
    render();
    Lab.onLang(render);
  }

  const question = (q, options, explain) => ({ q, options, answer: 0, explain });
  const quiz = [
    question(bi('What helps line up the two Landsat images?', '怎样让两幅 Landsat 影像对准？'), [
      bi('Match a winding channel and other fixed landmarks.', '对照弯曲的河道等固定地标。'),
      bi('Put the darkest block in the center of both.', '让最深色的地块都位于正中央。'),
      bi('Enlarge the older image until its colors match.', '放大旧影像，直到两图颜色一样。')
    ], bi('Matching locations means a difference is less likely to come from a shifted frame.', '地标对准后，看到的差异更可能来自地面变化。')),
    question(bi('Where is this band of solar arrays?', '这些光伏阵列所在的地带在哪里？'), [
      bi('South of the Yellow River, on the Kubuqi side.', '黄河以南，靠库布齐沙漠一侧。'),
      bi('In the main channel of the Yellow River.', '黄河主河道里。'),
      bi('North of the Yellow River.', '黄河以北。')
    ], bi('The locator places the arrays on the desert side, south of the river.', '位置示意图表明，阵列位于黄河以南的沙漠一侧。')),
    question(bi('Which feature helps identify a new array?', '哪种特征有助于辨认新增光伏阵列？'), [
      bi('Repeated, straight-edged dark blocks.', '重复排列、边缘笔直的深色地块。'),
      bi('Only a slightly different shade of sand.', '仅仅是沙子的颜色略有不同。'),
      bi('The curved ridges typical of dunes.', '沙丘上常见的弯曲脊线。')
    ], bi('The layout gives a pattern clue. The 2024 image also shows more of those dark blocks.', '规则排列提供了线索。2024 年影像中，这样的深色地块也更多。')),
    question(bi('The sunny ridge is steep and far from the factory. How does it compare with flat sand?', '向阳沙脊坡大，离厂区也远。与平坦沙地相比，它的条件怎样？'), [
      bi('It could generate more energy. It may be harder to install and connect.', '可能多发电，安装和接线也可能更难。'),
      bi('More sun makes the slope flatter.', '光照越强，坡度就越小。'),
      bi('The long distance always raises the energy estimate.', '距离越远，估算的发电量一定越高。')
    ], bi('The model uses sunlight for energy. Slope and distance affect the site screen.', '模型用光照估算发电量，用坡度和距离筛选地块。')),
    question(bi('A 1 MW array runs at full power for 4 hours. How much energy does it make?', '装机容量 1 兆瓦的阵列满功率运行 4 小时，发出多少电能？'), [
      bi('4 megawatt-hours', '4 兆瓦时'), bi('4 megawatts', '4 兆瓦'), bi('1 megawatt-hour', '1 兆瓦时')
    ], bi('Multiply power by time. One megawatt times four hours gives four megawatt-hours.', '功率乘以时间。1 兆瓦乘以 4 小时，等于 4 兆瓦时。')),
    question(bi('Which source reported an annual generation figure?', '下面哪一项报道了年发电量？'), [
      bi('The China Energy News report.', '中国能源新闻网的报道。'),
      bi('The size of the horse drawing alone.', '单凭骏马图案的面积。'),
      bi('The color of the dunes.', '沙丘的颜色。')
    ], bi('China Energy News reported about 2 billion kWh a year for the Dalad base. Annual generation comes from a full year of meter records.', '中国能源新闻网报道了达拉特基地年发电约 20 亿千瓦时。年发电量要用全年的发电记录来统计。')),
    question(bi('What evidence would help test whether nearby dunes move less?', '想检验阵列附近的沙丘是否移得更少，该找什么证据？'), [
      bi('Repeated dune surveys near the arrays and at similar open sites.', '多次测量阵列附近与相似开阔地的沙丘位置。'),
      bi('The installed megawatts of the array.', '阵列的装机容量有多少兆瓦。'),
      bi('One still photo of the horse.', '一张骏马图案的照片。')
    ], bi('Repeated surveys record movement. A similar open site gives you a comparison.', '重复测量可以记录移动。开阔地的相似沙丘提供对照。')),
    question(bi('What can a matching pair of winter images show directly?', '对准后的两幅冬季影像能直接告诉我们什么？'), [
      bi('Where more arrays were visible in the later image.', '后来哪些地方能看到新增的阵列。'),
      bi('How much electricity reached each factory.', '每家工厂收到了多少电。'),
      bi('How fast the wind blew along the ground.', '地面附近的风吹得多快。')
    ], bi('The photos show visible land cover. Energy delivery and wind speed require other records.', '影像显示地表覆盖。送电量和风速需要其他记录。'))
  ];

  const rows = pairs => pairs.flatMap(pair =>
    ['en', 'zh'].flatMap(lang => Lab.paragraphClips(pair[lang], lang).map(clip => [clip, lang])));

  function plainHTML(html) {
    const node = document.createElement('template');
    node.innerHTML = html;
    node.content.querySelectorAll('rt, rp').forEach(el => el.remove());
    return node.content.textContent;
  }

  function registerReads() {
    const staticPairs = $$('main [data-zh], main [data-zh-html]')
      .filter(el => !el.closest('[data-noread]'))
      .map(el => el.hasAttribute('data-zh-html')
        ? bi(plainHTML(el.dataset.enHtml ?? el.innerHTML), plainHTML(el.dataset.zhHtml))
        : bi(el.dataset.en ?? el.textContent, el.dataset.zh));
    const ui = Lab.UI;
    const interactive = [
      ...Object.values(mapText), ...Object.values(mapViews).flatMap(view => [view.scale, view.description]),
      ...sites.map(site => site.name), ...Object.values(metrics).flatMap(metric => [metric.label, metric.note]),
      ...Object.values(siteText), ...Object.values(evidenceTypes), ...Object.values(sourceLabels),
      ...claims.flatMap(claim => [claim.name, claim.title, claim.clue]),
      radarAlt, bi('A', 'A'), bi('B', 'B'), bi('C', 'C'),
      ui.right, ui.wrong, ui.nextQ, ui.again,
      ...quiz.map(item => bi(ui.wrong.en + item.options[item.answer].en, ui.wrong.zh + item.options[item.answer].zh)),
      ...quiz.map((_, i) => bi(
        ui.q.en.replace('{n}', i + 1).replace('{t}', quiz.length),
        ui.q.zh.replace('{n}', i + 1).replace('{t}', quiz.length)
      )),
      ...Array.from({ length: quiz.length + 1 }, (_, score) => bi(
        ui.done.en.replace('{s}', score).replace('{t}', quiz.length),
        ui.done.zh.replace('{s}', score).replace('{t}', quiz.length)
      ))
    ];
    Lab.readAll(() => rows([...staticPairs, ...interactive].map(pair => {
      const clean = value => value.replace(/[\p{Extended_Pictographic}️▶]/gu, '').trim();
      return bi(clean(pair.en), clean(pair.zh));
    })));
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(rows(quiz.flatMap(item => [item.q, ...item.options, item.explain])));
    }
  }

  Lab.ready(() => {
    registerReads();
    const showMap = initMap();
    initSiting();
    initEvidence(showMap);
    const quizBox = $('#solar-quiz');
    Lab.quiz(quizBox, quiz, { count: quiz.length });
    const questionText = quizBox.querySelector('.qtext');
    questionText.tabIndex = -1;
    quizBox.querySelector('.feedback').setAttribute('role', 'status');
    quizBox.addEventListener('click', event => {
      if (event.target.closest('.opt') && event.detail === 0) quizBox.querySelector('.qnext').focus();
      if (event.target.closest('.qnext')) questionText.focus();
    });
  });
})();
