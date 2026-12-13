(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const put = (selector, message) => { $(selector).textContent = L(message); };
  const coverClasses = ['forest', 'developed', 'water', 'other'];
  const coverNames = [
    pair('Forest', '森林'),
    pair('Developed land', '建设用地'),
    pair('Open water', '开阔水面'),
    pair('Other land cover', '其他土地覆盖'),
  ];
  const sites = {
    head: { mark: 'A', name: pair('Chattahoochee headwaters', '查塔胡奇河源头'), huc: '031300010101' },
    chick: { mark: 'B', name: pair('Chickamauga Creek', '奇卡莫加溪'), huc: '031300010104' },
  };
  const layers = {
    drainage: {
      heading: pair('Water gathers downhill', '水从高处向低处汇集'),
      description: pair('Follow the main river from the Blue Ridge, past Helen, into Lake Lanier. The outlines around A and B mark two smaller drainage areas.', '主河道从蓝岭山脉流出，经过海伦镇，再汇入拉尼尔湖。A 和 B 的轮廓圈出两个小流域。'),
    },
    cover: {
      heading: pair('Land cover in the two subwatersheds', '两处小流域的土地覆盖'),
      description: pair('Look for the patches of forest, developed land and water on both sides of the river in A and B.', '看 A 和 B，找出河流两侧分布的森林、建设用地和水面。'),
    },
    county: {
      heading: pair('Forsyth County', '福赛斯县'),
      description: pair('The shaded county straddles the drainage divide. The estimate counts residents across the whole county.', '着色的福赛斯县跨过了分水岭。人口估算统计全县居民。'),
      key: pair('County boundaries', '县界'),
      people: 281933,
      scope: pair('county residents · April 2025', '全县居民 · 2025 年 4 月'),
    },
    region: {
      heading: pair('The 11-county Atlanta region', '亚特兰大 11 县地区'),
      description: pair('The Atlanta Regional Commission groups eleven counties for planning. The two study sites lie outside that region, upstream of Lake Lanier.', '亚特兰大区域委员会以 11 个县为规划范围。地图上的两处研究地点都在该范围之外，位于拉尼尔湖上游。'),
      key: pair('Planning-region boundary', '规划区边界'),
      people: 5285474,
      scope: pair('regional residents · April 2025', '地区居民 · 2025 年 4 月'),
    },
  };
  const text = {
    key: pair('Map key', '地图图例'),
    pause: pair('Pause flow', '暂停水流'),
    play: pair('Play flow', '播放水流'),
    step: pair('Move drop', '移动水滴'),
    pin: pair('Pin observation', '钉选这条记录'),
    replace: pair('Replace pin', '替换已钉选的记录'),
    unpin: pair('Remove pin', '取下图钉'),
    pinned: pair('Pinned observation', '已钉选的记录'),
    spotlight: pair('Highlighted land cover', '当前高亮'),
    selected: pair('Selected site', '当前选点'),
    percentGap: pair('Gap in percentage points', '两处相差的百分点'),
    noPins: pair('Pin a cover observation to add it to this map.', '钉上一条土地覆盖记录，就能把它加到这张地图上。'),
    noteSource: pair('Source [2]', '资料 [2]'),
    claim: pair('My claim and evidence', '我的判断和依据'),
    limit: pair('Evidence still needed', '还需要的证据'),
    empty: pair('Space for a field note', '注记待填写'),
    video: pair('GPB Education video about the Chattahoochee River', '佐治亚公共广播教育频道的查塔胡奇河视频'),
    photo: pair('Trees reflected in the Chattahoochee River at Whitewater Creek', '白水溪附近，查塔胡奇河水面映着两岸的树木'),
    code: pair('Watershed ID', '水文单元代码'),
    voice: pair('Read-aloud voice', '朗读声音'),
    title: pair('What a Watershed Map Can Tell Atlanta', '一张流域图能告诉亚特兰大什么？'),
    curriculum: pair('Georgia Grade 8 geography · SS8G1c–d', '佐治亚州八年级地理 · SS8G1c–d'),
  };
  const supplyStops = [
    pair('The lake holds river water. Buford Dam releases water back into the Chattahoochee downstream.', '拉尼尔湖蓄存河水。布福德大坝把水放回下游的查塔胡奇河。'),
    pair('Farther downstream, an intake draws river water into a pumping station. Pumps move it to a treatment plant.', '在更下游，河水从取水口进入泵站。水泵把河水送往净水厂。'),
    pair('The plant treats the river water. Filters remove particles, and disinfection controls germs.', '净水厂处理河水。过滤可去除颗粒，消毒可控制病菌。'),
    pair('Pipes deliver treated water to homes and businesses in the service area.', '管网把处理过的水送到供水范围内的家庭和企业。'),
  ];
  const quiz = [
    {
      q: pair('Follow the Chattahoochee downstream. Which order matches the map?', '沿查塔胡奇河顺流而下，哪一项符合地图上的顺序？'),
      options: [
        pair('Blue Ridge → Lake Lanier → near Atlanta', '蓝岭山脉 → 拉尼尔湖 → 亚特兰大附近'),
        pair('Lake Lanier → near Atlanta → Blue Ridge', '拉尼尔湖 → 亚特兰大附近 → 蓝岭山脉'),
        pair('Near Atlanta → Lake Lanier → Blue Ridge', '亚特兰大附近 → 拉尼尔湖 → 蓝岭山脉'),
      ],
      answer: 0,
      explain: pair('The headwaters start in the Blue Ridge. The river flows into Lake Lanier and continues toward Atlanta.', '源头位于蓝岭山脉。河水先汇入拉尼尔湖，从湖的下游继续流向亚特兰大。'),
    },
    {
      q: pair('Rain falls on opposite sides of a drainage divide. Where can the two drops go?', '雨滴落在分水岭的两侧，两滴水可能流向哪里？'),
      options: [
        pair('Different outlets', '不同的出口'),
        pair('The county seat', '县政府所在地'),
        pair('Only the nearest lake on the map', '只能流向图上最近的湖'),
      ],
      answer: 0,
      explain: pair('A divide follows high ground such as a ridge. Surface water drains downhill toward the outlet on its side.', '分水岭沿山脊等高地延伸。地表水沿所在一侧的坡面下流，汇向对应的出口。'),
    },
    {
      q: pair('What is the denominator of the forest share for Chickamauga Creek?', '计算奇卡莫加溪小流域的森林占比时，分母是什么？'),
      options: [
        pair('All land-cover cells inside that study boundary', '这处小流域界线以内的全部土地覆盖格子'),
        pair('Only the forest cells inside the boundary', '这条界线内的森林格子'),
        pair('All cells in the 11-county planning region', '11 县规划区内的全部格子'),
      ],
      answer: 0,
      explain: pair('Divide the forest cells by all the sampled cells in that subwatershed, including water cells.', '用森林格子数除以这处小流域内的全部采样格子数，其中也包括水面格子。'),
    },
    {
      q: pair('A has 80% forest and B has 60%. How large is the gap in forest share?', 'A 的森林占比是 80%，B 是 60%。两处占比相差多少？'),
      options: [pair('20 percentage points', '20 个百分点'), pair('20 hectares', '20 公顷'), pair('60 percentage points', '60 个百分点')],
      answer: 0,
      explain: pair('Subtract 60 from 80 for a gap of 20 percentage points. Hectares measure area.', '80 减 60，得到 20 个百分点。公顷是面积单位。'),
    },
    {
      q: pair('What can the 2025 Forsyth County figure tell a reader?', '福赛斯县 2025 年的人口数能说明什么？'),
      options: [
        pair('The estimated number of people in the whole county', '全县约有多少居民'),
        pair('The number of people in the Chickamauga Creek subwatershed', '奇卡莫加溪小流域内有多少居民'),
        pair('How many households draw water from Lake Lanier', '有多少户家庭使用拉尼尔湖的水'),
      ],
      answer: 0,
      explain: pair('The estimate follows county lines. A watershed population needs data located within its drainage boundary.', '这项估算以县界为范围。要估算流域人口，需找出汇水范围内的人口资料。'),
    },
    {
      q: pair('What would help compare how much two creeks rise after the same storm?', '要比较同一场雨后两条溪流的水位上涨幅度，哪项资料最有帮助？'),
      options: [
        pair('Rainfall and water levels before and after the storm at both sites', '两处的雨量，以及雨前和雨后的水位'),
        pair('The metro region’s total population', '都会区总人口'),
        pair('The county boundary map by itself', '仅有一张县界地图'),
      ],
      answer: 0,
      explain: pair('Observations from the same event can connect rainfall to changes at each creek.', '把同一场雨的雨量与两条溪流的水位变化对应起来，就能比较它们对这场雨的反应。'),
    },
    {
      q: pair('How does Lake Lanier help support metro Atlanta?', '拉尼尔湖怎样支持亚特兰大都会区的发展？'),
      options: [
        pair('It stores river water and supports water supply and recreation.', '它蓄存河水，为供水和游憩提供条件。'),
        pair('Its banks determine the region’s county lines.', '它的湖岸决定了当地的县界。'),
        pair('It directs all water from Atlanta uphill into the Blue Ridge.', '它把亚特兰大的水全部送上蓝岭山脉。'),
      ],
      answer: 0,
      explain: pair('Buford Dam creates the reservoir and regulates flows. That system is part of the region’s water supply.', '布福德大坝形成水库，并调节河流流量。这套系统是地区供水的一部分。'),
    },
    {
      q: pair('Which claim can the basin profile [1] and the land-cover map [2] support together?', '结合流域概况 [1] 和土地覆盖图 [2]，哪项判断有依据？'),
      options: [
        pair('The two study areas drain toward Lake Lanier and have different land-cover shares.', '两处研究地点的水都汇向拉尼尔湖，土地覆盖占比各有不同。'),
        pair('Each creek supplies the same number of homes.', '两条溪流为同样多的家庭供水。'),
        pair('Each creek carried the same amount of runoff in the last storm.', '上一场雨中，两条溪流的径流量相同。'),
      ],
      answer: 0,
      explain: pair('The basin profile shows the drainage connection. The land-cover data describe the ground in each study area.', '流域概况显示水流的汇集关系。土地覆盖数据说明两处研究区域的地表状况。'),
    },
  ];

  Lab.ready(() => {
    const map = window.WatershedMap;
    const entries = Object.entries(sites);
    const markerIds = Object.keys(sites);
    const sources = new Map();
    const shares = map.counts.map(counts => {
      const total = counts.reduce((sum, count) => sum + count, 0);
      return counts.map(count => count / total * 100);
    });
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const screen = $('#river-map');
    const routeSlider = $('#route');
    const routeButton = $('#route-play');
    const quizHost = $('#river-quiz');
    const supplyTrack = $('.supply-track');
    const supplyButtons = $$('.supply-stop');
    const noteInputs = ['#claim', '#limit'].map(id => $(id));
    const languageDrafts = { en: ['', ''], zh: ['', ''] };
    let draftLanguage = Lab.lang;
    let layer = 'drainage';
    let active = 'head';
    let spotlight = 0;
    let supplyStage = 0;
    let playing = !reduced.matches;
    let inView = true;
    let progress = 0;
    let frame = 0;
    let lastTime;
    let lastShown = -1;

    const path = (name, css, id = '') =>
      `<path ${id ? `id="${id}"` : ''} class="${css}" d="${map[name]}" vector-effect="non-scaling-stroke"/>`;
    const base = () => path('basin', 'basin-shape') + path('headwaters', 'watershed-outline');
    const water = () => path('lake', 'lake-shape') + path('tributaries', 'tributaries')
      + path('river', 'river-halo') + path('river', 'river-line');
    const civic = `<g class="civic-layer county-layer">${path('counties', 'county-lines')}${path('forsyth', 'county-shape')}</g>
      <g class="civic-layer region-layer">${path('region', 'region-shape')}</g>`;
    // The prepared trace follows the main stem from the Blue Ridge toward Atlanta.
    const trace = `M${map.trace.map(point => point.join(',')).join(' ')}`;
    const drops = Array.from({ length: 5 }, (_, i) =>
      `<g class="flow-drop" ${i ? '' : 'id="lead-drop"'}><circle class="drop-aura" r="${i ? 9 : 14}"/><circle class="river-drop" r="${i ? 3.5 : 6}"/></g>`).join('');
    $('#map-art').innerHTML = `<div class="cover-tile"></div><svg viewBox="0 0 1040 800" focusable="false">
      ${base()}${civic}${path('head', 'site-area', 'area-head')}${path('chick', 'site-area', 'area-chick')}${water()}
      <g id="marker-leaders"></g><path class="trace-halo" d="${trace}" vector-effect="non-scaling-stroke"/>
        <path id="trace-line" class="trace" d="${trace}" pathLength="100"/>${drops}</svg>`;
    const place = (el, [x, y]) => {
      el.style.setProperty('--x', `${x / 10.4}%`);
      el.style.setProperty('--y', `${y / 8}%`);
    };
    const markerPoints = {
      head: [map.points.head[0] - 48, map.points.head[1] + 25],
      chick: [map.points.chick[0] + 61, map.points.chick[1] + 22],
    };
    const leader = key => `<path class="pin-leader" d="M${map.points[key].join(',')} L${markerPoints[key].join(',')}" vector-effect="non-scaling-stroke"/>`;
    $('#marker-leaders').innerHTML = markerIds.map(leader).join('');
    ['atlanta', 'helen', 'lanier', 'forsyth'].forEach(key => place($(`#label-${key}`), map.points[key]));
    ['atlanta', 'lanier'].forEach(key => place($(`#note-${key}`), map.points[key]));
    function changePin(key) {
      if (sources.get(key) === spotlight) sources.delete(key);
      else sources.set(key, spotlight);
      renderMarkers();
      renderCover();
      renderNotebook();
    }
    entries.forEach(([key]) => {
      const button = $(`#marker-${key}`);
      place(button, markerPoints[key]);
      button.addEventListener('click', () => {
        active = key;
        renderMarkers();
      });
      const card = $(`.cover-card[data-site="${key}"]`);
      const noteMarker = $(`#note-${key}`);
      place(noteMarker, markerPoints[key]);
      $('.cover-bar', card).innerHTML = shares[markerIds.indexOf(key)].map((share, i) =>
        `<span class="${coverClasses[i]}" style="width:${share}%"></span>`).join('');
      $('.pin', card).addEventListener('click', () => changePin(key));
      noteMarker.addEventListener('click', () => changePin(key));
    });
    $('#annotation-map').innerHTML = `<svg viewBox="0 0 1040 800" focusable="false">${base()}
      ${water()}${markerIds.map(key => path(key, 'site-area', `small-${key}`) + leader(key)).join('')}</svg>`;

    const routePath = $('#trace-line');
    const routeLength = routePath.getTotalLength();
    const dropNodes = $$('.flow-drop');
    function positionDrops() {
      dropNodes.forEach((drop, i) => {
        const position = i ? (progress + i / dropNodes.length) % 1 : progress;
        const { x, y } = routePath.getPointAtLength(position * routeLength);
        drop.setAttribute('transform', `translate(${x},${y})`);
      });
      const percent = Math.round(progress * 100);
      if (lastShown !== percent) {
        routePath.style.strokeDashoffset = 100 - percent;
        routeSlider.value = percent;
        $('#route-value').textContent = `${percent}%`;
        lastShown = percent;
      }
    }
    function tick(time) {
      if (lastTime !== undefined) progress = (progress + Math.min(time - lastTime, 60) / 16500) % 1;
      lastTime = time;
      positionDrops();
      frame = requestAnimationFrame(tick);
    }
    function syncMotion() {
      routeButton.textContent = L(reduced.matches ? text.step : playing ? text.pause : text.play);
      screen.dataset.playing = String(playing && !reduced.matches);
      if (playing && inView && !document.hidden && !reduced.matches) {
        if (!frame) frame = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
        lastTime = undefined;
      }
      positionDrops();
    }
    routeButton.addEventListener('click', () => {
      if (reduced.matches) progress = progress >= 1 ? 0 : Math.min(1, progress + .25);
      else playing = !playing;
      syncMotion();
    });
    routeSlider.addEventListener('input', () => {
      progress = Number(routeSlider.value) / 100;
      playing = false;
      syncMotion();
    });
    reduced.addEventListener('change', () => {
      if (reduced.matches) playing = false;
      syncMotion();
    });
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncMotion();
    }).observe(screen);
    document.addEventListener('visibilitychange', syncMotion);

    function renderLayer() {
      const info = layers[layer];
      screen.dataset.layer = layer;
      $$('.layer-grid button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.layer === layer)));
      $('.cover-key').hidden = layer !== 'cover';
      $('.civic-key').hidden = !info.key;
      $('#label-forsyth').hidden = layer !== 'county';
      put('#civic-key-text', info.key || pair('', ''));
      put('#layer-heading', info.heading);
      put('#layer-description', info.description);
      $('#layer-number').hidden = !info.people;
      $('#map-key').setAttribute('aria-label', L(text.key));
      if (info.people) {
        $('#population').textContent = new Intl.NumberFormat(Lab.lang === 'zh' ? 'zh-CN' : 'en-US').format(info.people);
        put('#population-label', info.scope);
      }
    }
    function renderMarkers() {
      entries.forEach(([key]) => {
        const selected = key === active;
        const pinned = sources.has(key);
        const button = $(`#marker-${key}`);
        button.setAttribute('aria-pressed', String(selected));
        button.classList.toggle('is-pinned', pinned);
        $(`#area-${key}`).classList.toggle('selected', selected);
        $(`#area-${key}`).classList.toggle('pinned', pinned);
      });
      const site = sites[active];
      $('#selection-label').textContent = `${L(text.selected)} · ${site.mark} · ${L(site.name)}`;
      $('#selection-value').textContent = `${shares[markerIds.indexOf(active)][0].toFixed(1)}%`;
    }
    function renderCover() {
      $('#cover-cards').dataset.spot = spotlight;
      $$('.cover-switch button').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.cover) === spotlight)));
      $$('.cover-card').forEach((card, i) => {
        const pinned = sources.get(card.dataset.site);
        $('.cover-focus-label', card).textContent = L(coverNames[spotlight]);
        $('.cover-focus output', card).textContent = `${shares[i][spotlight].toFixed(1)}%`;
        const pin = $('.pin', card);
        pin.textContent = L(pinAction(card.dataset.site));
        const status = $('.pin-status', card);
        status.hidden = pinned === undefined;
        status.textContent = pinned === undefined ? '' : `${L(text.pinned)} · ${L(coverNames[pinned])}`;
      });
      const [first, second] = shares.map(row => Number(row[spotlight].toFixed(1)));
      const gap = Math.abs(first - second);
      put('#comparison-label', text.percentGap);
      $('#difference').textContent = gap.toFixed(1);
    }
    function pinAction(key) {
      if (!sources.has(key)) return text.pin;
      return sources.get(key) === spotlight ? text.unpin : text.replace;
    }
    function renderNotebook() {
      $('#pin-category').textContent = `${L(text.spotlight)} · ${L(coverNames[spotlight])}`;
      const list = $('#pinned-evidence');
      const items = [];
      entries.forEach(([key, { mark, huc, name }], i) => {
        const group = sources.get(key);
        const pinned = group !== undefined;
        $(`#small-${key}`).classList.toggle('pinned', pinned);
        const marker = $(`#note-${key}`);
        marker.classList.toggle('is-pinned', pinned);
        marker.setAttribute('aria-pressed', String(group === spotlight));
        marker.setAttribute('aria-label', `${mark} · ${L(name)} · ${L(pinAction(key))}`);
        if (!pinned) return;
        const line = document.createElement('p');
        const reading = document.createElement('span');
        reading.setAttribute('data-noread', '');
        reading.textContent = `${shares[i][group].toFixed(1)}%`;
        const unit = document.createElement('small');
        const id = document.createElement('span');
        id.setAttribute('data-noread', '');
        id.textContent = ` ${huc}`;
        unit.append(L(text.code), id);
        line.append(`${mark} · ${L(name)} · ${L(text.noteSource)} · ${L(coverNames[group])} `, reading);
        const wrapper = document.createElement('div');
        wrapper.className = 'pinned-entry';
        wrapper.append(line, unit);
        items.push(wrapper);
      });
      if (!items.length) {
        const line = document.createElement('p');
        line.textContent = L(text.noPins);
        items.push(line);
      }
      list.replaceChildren(...items);
    }
    function renderVideoTitle() {
      const video = $('#river-video iframe');
      if (video) video.title = L(text.video);
    }
    function renderSupply() {
      supplyTrack.dataset.stage = supplyStage;
      supplyButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === supplyStage)));
      put('#supply-reading', supplyStops[supplyStage]);
    }
    supplyButtons.forEach((button, i) => button.addEventListener('click', () => {
      supplyStage = i;
      renderSupply();
    }));
    function renderLanguage() {
      if (draftLanguage !== Lab.lang) {
        languageDrafts[draftLanguage] = noteInputs.map(input => input.value);
        draftLanguage = Lab.lang;
        noteInputs.forEach((input, i) => { input.value = languageDrafts[draftLanguage][i]; });
      }
      document.title = `${L(text.title)} · ${L(Lab.UI.home)}`;
      $('.river-photo img').alt = L(text.photo);
      $('.lab-footer > p').textContent = L(text.curriculum);
      for (const [selector, message] of [
        ['.lab-nav .home', Lab.UI.home], ['.lab-nav .crumb a', Lab.subject],
        ['.lab-theme', Lab.UI.theme], ['.lab-voice', text.voice],
      ]) {
        const control = $(selector);
        if (!control || !message) continue;
        control.setAttribute('aria-label', L(message));
        control.title = L(message);
      }
      renderLayer();
      renderMarkers();
      renderCover();
      renderNotebook();
      renderSupply();
      preparePrint();
      renderVideoTitle();
      syncMotion();
    }
    $$('.layer-grid button').forEach(button => button.addEventListener('click', () => {
      layer = button.dataset.layer;
      renderLayer();
    }));
    $$('.cover-switch button').forEach(button => button.addEventListener('click', () => {
      spotlight = Number(button.dataset.cover);
      renderCover();
      renderNotebook();
    }));
    const layerSpeech = info => ({
      en: `${info.heading.en}. ${info.description.en}`,
      zh: `${info.heading.zh}。 ${info.description.zh}`,
    });
    $('#layer-listen').addEventListener('click', () => {
      const info = layers[layer];
      const lang = Lab.lang;
      Lab.speak(L(layerSpeech(info)), {
        onend(ok) {
          if (!ok || !info.people || lang !== Lab.lang || layers[layer] !== info ||
              !window.SpeechSynthesisUtterance || !window.speechSynthesis) return;
          // Keep the population value in the browser voice, outside the recording pool.
          const speech = new SpeechSynthesisUtterance(`${info.people} ${L(info.scope)}`);
          speech.lang = lang === 'zh' ? 'zh-CN' : 'en-US';
          const voice = Lab.voiceFor(lang);
          if (voice) speech.voice = voice;
          speech.rate = Lab.speakRate();
          window.speechSynthesis.speak(speech);
        },
      });
    });
    const clip = $('.video-panel');
    clip.addEventListener('toggle', () => {
      if (!clip.open || $('#river-video iframe')) return;
      const video = document.createElement('iframe');
      video.src = 'https://www.youtube-nocookie.com/embed/KqYhEEDQre4';
      video.allow = 'encrypted-media; picture-in-picture; fullscreen';
      video.allowFullscreen = true;
      video.referrerPolicy = 'strict-origin-when-cross-origin';
      $('#river-video').append(video);
      renderVideoTitle();
    });
    function preparePrint() {
      const fallback = L(text.empty);
      $('#print-claim').textContent = `${L(text.claim)}\n${noteInputs[0].value.trim() || fallback}`;
      $('#print-limit').textContent = `${L(text.limit)}\n${noteInputs[1].value.trim() || fallback}`;
    }
    const sourceDrawer = $('#sources');
    let restoreSources;
    addEventListener('beforeprint', () => {
      restoreSources ??= sourceDrawer.open;
      sourceDrawer.open = true;
      preparePrint();
    });
    addEventListener('afterprint', () => {
      if (restoreSources !== undefined) sourceDrawer.open = restoreSources;
      restoreSources = undefined;
    });
    $('#print-note').addEventListener('click', () => window.print());

    Lab.quiz(quizHost, quiz, { count: quiz.length, pool: quiz });
    const quizQuestion = $('.qtext', quizHost);
    const quizFeedback = $('.feedback', quizHost);
    quizQuestion.tabIndex = -1;
    quizFeedback.setAttribute('role', 'status');
    function readQuizFeedback() {
      const words = quizFeedback.textContent.trim().replace(/^[✅❌]\s*/u, '');
      quizFeedback.dataset.readPara = JSON.stringify(words ? [words] : []);
    }
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) $('.qnext', quizHost).focus();
      else if (event.target.closest('.qnext')) quizQuestion.focus();
      readQuizFeedback();
    });
    Lab.onLang(readQuizFeedback);

    const dynamic = [
      ...Object.values(text), ...supplyStops, ...coverNames, ...entries.map(([, site]) => site.name),
      ...Object.values(layers).flatMap(info => [info.heading, info.description, info.scope, info.key, layerSpeech(info)].filter(Boolean)),
      Lab.UI.nextQ, Lab.UI.again, pair('Correct!', '答对了！'),
      ...quiz.flatMap(item => [item.q, ...item.options, item.explain, pair(
        `${Lab.UI.wrong.en.replace(/^❌\s*/u, '')}${item.options[item.answer].en}`,
        `${Lab.UI.wrong.zh.replace(/^❌\s*/u, '')}${item.options[item.answer].zh}`,
      )]),
    ];
    const staticLabels = $$('main [data-zh]').map(el => pair(el.dataset.en || el.textContent, el.dataset.zh));
    // The shared reader speaks these captions and source entries as complete blocks.
    const groupedLabels = $$('.river-photo figcaption, #sources li, .map-credits, .related').map(el => {
      const fragments = $$('[data-zh]', el);
      const separator = el.matches('li') ? '' : ' ';
      return pair(
        fragments.map(child => child.dataset.en || child.textContent).join(separator),
        fragments.map(child => child.dataset.zh).join(separator),
      );
    });
    const states = entries.flatMap(([, site]) => [
      pair(`${text.selected.en} · ${site.mark} · ${site.name.en}`, `${text.selected.zh} · ${site.mark} · ${site.name.zh}`),
      ...coverNames.map(cover => pair(
        `${site.mark} · ${site.name.en} · ${text.noteSource.en} · ${cover.en}`,
        `${site.mark} · ${site.name.zh} · ${text.noteSource.zh} · ${cover.zh}`,
      )),
    ]);
    for (const cover of coverNames) {
      for (const label of [text.spotlight, text.pinned]) states.push(pair(`${label.en} · ${cover.en}`, `${label.zh} · ${cover.zh}`));
    }
    if (Lab.collectAll) Lab.registerPool([...dynamic, ...staticLabels, ...groupedLabels, ...states].flatMap(message =>
      ['en', 'zh'].flatMap(lang => Lab.paragraphClips(message[lang], lang).map(clip => [clip, lang]))));
    Lab.onLang(renderLanguage);
  });
})();
