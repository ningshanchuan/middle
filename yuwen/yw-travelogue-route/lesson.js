(() => {
  const pair = (en, zh) => ({ en, zh });
  const L = Lab.L;
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const park = window.TraveloguePark;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const printFiles = [
    '東海道五十三次之内_箱根_湖水図-Hakone;_Kosui_MET_DP122184.jpg',
    '東海道五十三次之内_蒲原_夜の雪-Evening_Snow_at_Kanbara,_from_the_series_"Fifty-three_Stations_of_the_Tōkaidō"_MET_DP109333.jpg',
    '東海道五十三次・庄野_白雨-Sudden_Shower_at_Shōno,_from_the_series_Fifty-three_Stations_of_the_Tōkaidō_MET_DP122216.jpg'
  ];
  const prints = [
    {
      name: pair('Hakone · View of the Lake', '箱根 · 湖水图'),
      note: pair('Look past the steep rocks to Lake Ashi. The pale peak of Mount Fuji rises beyond it.', '越过陡峭的山崖，能看见芦之湖。远处淡淡的山峰是富士山。'),
      detail: pair('The pale peak almost blends into the sky. Dark hills edge the blue lake.', '浅色的山峰几乎融进天空。深色的山丘沿着蓝色的湖面排开。')
    },
    {
      name: pair('Kanbara · Evening Snow', '蒲原 · 夜雪'),
      note: pair('Three figures cross the snow. Their dark outlines stand out against the white slope.', '三个人踏雪而过。白茫茫的山坡衬出深色的人影。'),
      detail: pair('A trail of footprints curves between the travelers and the snow-covered roofs.', '一串脚印弯弯曲曲，留在旅人和覆雪的房屋之间。')
    },
    {
      name: pair('Sudden Shower at Shōno', '庄野 · 白雨'),
      note: pair('Rain slashes across the hillside. Travelers lean into it, hurrying in opposite directions.', '雨线斜划过山坡。旅人弓着身子，朝两个方向匆匆赶路。'),
      detail: pair('A traveler holds a yellow umbrella low. Slanting rain cuts across the blue slope.', '旅人把黄色的伞压得很低。斜斜的雨线划过蓝色的山坡。')
    }
  ];
  const controls = {
    galleryPlay: pair('Play gallery', '播放版画'),
    galleryPause: pair('Pause gallery', '暂停版画'),
    film: pair('MOA Museum of Art · Hiroshige’s Tōkaidō series', 'MOA美术馆 · 歌川广重《东海道五十三次》'),
    walkPlay: pair('▶ Play the route', '▶ 播放游记路线'),
    walkPause: pair('Ⅱ Pause walk', 'Ⅱ 暂停游览'),
    walkDone: pair('Replay the walk', '重走一遍'),
    walkNext: pair('Next stop →', '下一站 →'),
    walkFinish: pair('Finish the walk', '结束游览'),
    walkReturn: pair('Back to the first stop', '回到第一站'),
    read: pair('Read this stop aloud', '朗读当前段落'),
    stopRead: pair('Stop reading', '停止朗读'),
    drag: pair('Reorder {stop}. Drag, or press the up or down arrow.', '调整“{stop}”的顺序。拖动把手，或按上下方向键。'),
    status: pair('Stop {number} of 3 · {stop}', '第 {number} 站，共 3 站 · {stop}'),
    done: pair('Draft paragraphs for all three stops are now visible.', '三站的游记段落已显示。'),
    replace: pair('Replace the current stop with {stop}', '把当前一站换成{stop}'),
    pace: pair('{stop} · {brief} → {full} sentences', '{stop} · 从 {brief} 句到 {full} 句'),
    readUnavailable: pair('Read-aloud is unavailable in this browser.', '当前浏览器无法朗读。'),
    observation: pair('Observation', '观察'),
    near: pair('Close view', '近看'),
    far: pair('Wide view', '远望'),
    theme: pair('Switch color theme', '切换明暗主题'),
    voice: pair('Read-aloud voice', '朗读声音')
  };

  const stops = {
    gate: {
      name: pair('Park gate', '公园门口'),
      inSentence: pair('park gate', '公园门口'),
      near: {
        observation: pair('Pale pebbles dotted the worn stone step.', '磨旧的石阶上散落着浅色的小石子。'),
        linger: [
          pair('A pebble clicked under my shoe.', '脚下的小石子咔哒一响。'),
          pair('I stepped back and saw a shallow dip in the stone.', '我退后一步，看见石阶上有一处浅浅的凹痕。')
        ],
        reflection: pair('The hollow made me think of all the feet that had passed here.', '那处小坑让我想起，这里不知有多少人走过。')
      },
      far: {
        observation: pair('Through the gate, the path bent toward a band of water.', '透过大门望去，小路拐向一带水光。'),
        linger: [
          pair('A line of trees hid the bend.', '一排树遮住了弯道。'),
          pair('A sliver of water shone through the trunks.', '树干间透出一线水光。')
        ],
        reflection: pair('That sliver made me want to see what was around the bend.', '那一线水光勾着我，想去看看弯道后面有什么。')
      }
    },
    bridge: {
      name: pair('Footbridge', '小桥'),
      inSentence: pair('footbridge', '小桥'),
      near: {
        observation: pair('Below the railing, a drop struck the water and made a ring.', '栏杆下，一滴水打在河面上，荡起一个圆圈。'),
        linger: [
          pair('The ring widened as it crossed the bridge’s shadow.', '波纹越过桥影，一圈圈往外荡。'),
          pair('By the time it reached the sunlit water, I could barely see it.', '到了有阳光的水面上，波纹已经淡得快看不见了。')
        ],
        reflection: pair('One drop made me slow down on a bridge I usually hurry across.', '一滴水让我在平时匆匆走过的小桥上停住了脚。')
      },
      far: {
        observation: pair('Over the rail, the far bank was a dark stripe beneath the hills.', '越过栏杆望去，远岸在山脚下拉出一道深色的线。'),
        linger: [
          pair('A bright strip of water opened beneath the trees.', '树影下，一带河水亮了起来。'),
          pair('It faded as a shadow moved across it.', '一道影子移过，亮光又淡了下去。')
        ],
        reflection: pair('I started to notice how the water below the trees kept getting brighter and darker.', '我这才留意到，对岸树下的水面一直在变亮、变暗。')
      }
    },
    reeds: {
      name: pair('Reed bank', '芦苇岸'),
      inSentence: pair('reed bank', '芦苇岸边'),
      near: {
        observation: pair('Two reed stalks brushed together with a dry whisper.', '两根芦苇轻轻碰在一起，沙沙作响。'),
        linger: [
          pair('One stem bent until its tip nearly touched the water.', '一根芦苇弯下腰，梢头几乎碰到水面。'),
          pair('As the gust passed, the stem sprang upright.', '一阵风过去，芦苇又弹直了。')
        ],
        reflection: pair('I could hear the wind here even when I could barely feel it.', '这里的风几乎吹不到脸上，却听得见。')
      },
      far: {
        observation: pair('Past the reeds, a band of green crossed the far bank.', '越过芦苇望去，对岸横着一带绿树。'),
        linger: [
          pair('The open water caught the light between me and the trees.', '我和绿树之间，开阔的河面泛着光。'),
          pair('Ripples broke that patch of light into strips.', '波纹把那片亮光分成一条条细线。')
        ],
        reflection: pair('From here, the river looked wider than it had on the map.', '从这里看，河似乎比地图上宽多了。')
      }
    },
    bluff: {
      name: pair('Lookout', '观景台'),
      inSentence: pair('lookout', '观景台'),
      near: {
        observation: pair('Drops of water clung to the wooden rail.', '木栏杆上挂着几滴水。'),
        linger: [
          pair('Two drops slid into each other and trembled.', '两滴水滑到一起，颤了颤。'),
          pair('Their weight pulled them over the edge.', '水珠越聚越重，从边沿滴了下去。')
        ],
        reflection: pair('I had come for the view, but a little drop held my eye.', '我本来是来看远景的，却被一滴小水珠吸引住了。')
      },
      far: {
        observation: pair('From the lookout, the river curved like a ribbon between the hills.', '站在观景台上远望，河水像一条缎带绕过山脚。'),
        linger: [
          pair('A path on the far bank disappeared behind a fold in the hill.', '对岸的小路拐过一处山坳，不见了。'),
          pair('At the bend, a last stripe of sunlight lay on the water.', '河湾处，最后一抹阳光铺在水面上。')
        ],
        reflection: pair('Seeing the whole bend made our walk feel like part of a much longer river.', '望见整个河湾，我才觉得，走了这么久，也只走过这条河的一小段。')
      }
    }
  };
  const keys = Object.keys(stops);
  const introPlace = pair('I started my walk at the {stop}.', '我从{stop}出发。');
  const betweenPlaces = pair('From the {past}, I followed the path to the {stop}.', '离开{past}，我沿着小路走到{stop}。');
  const timeTransitions = [
    pair('At the start of the walk, I paused at the {stop}.', '散步刚开始，我在{stop}停了一下。'),
    pair('A little later, I came to the {stop}.', '过了一会儿，我来到{stop}。'),
    pair('Toward the end of the walk, I stopped at the {stop}.', '快走完时，我在{stop}停下脚步。')
  ];

  const fill = (template, values) => Object.fromEntries(['en', 'zh'].map(lang => [
      lang, template[lang].replace(/\{(\w+)\}/g, (_, name) => values[name][lang] ?? values[name])
  ]));
  function transition(key, index, past, kind) {
    const template = kind === 'time' ? timeTransitions[index] : past ? betweenPlaces : introPlace;
    return fill(template, { stop: stops[key].inSentence, past: past ? stops[past].inSentence : '' });
  }

  function put(el, words) {
    const value = L(words);
    let text = el.textContent;
    if (el.querySelector('ruby')) {
      const copy = el.cloneNode(true);
      copy.querySelectorAll('rt, rp').forEach(node => node.remove());
      text = copy.textContent;
    }
    if (text !== value) el.textContent = value;
  }

  const gallery = { index: 2, active: !reducedMotion.matches, zoomed: false, visible: true, timer: 0 };
  const exhibit = $('.print-exhibit');
  const frames = all('[data-print]');
  const stationButtons = all('[data-station]');
  const creditLabels = prints.map(print => ({
    en: `${print.name.en} · Utagawa Hiroshige / The Met via Wikimedia Commons · CC0`,
    zh: `${print.name.zh} · 歌川广重 / 大都会艺术博物馆（经维基共享资源）· CC0`
  }));

  function showPrint(next = gallery.index) {
    if (next !== gallery.index) {
      gallery.zoomed = false;
      frames.forEach((frame, index) => {
        frame.classList.toggle('leaving', index === gallery.index);
        frame.classList.toggle('current', index === next);
      });
      gallery.index = next;
    }
    const print = prints[gallery.index];
    exhibit.classList.toggle('zoomed', gallery.zoomed);
    $('#print-focus').setAttribute('aria-pressed', gallery.zoomed);
    put($('#print-title'), print.name);
    put($('#print-note'), gallery.zoomed ? print.detail : print.note);
    put($('#print-play'), gallery.active ? controls.galleryPause : controls.galleryPlay);
    $('.print-stations').style.setProperty('--station', `${(gallery.index + .5) * 100 / frames.length}%`);
    stationButtons.forEach((button, index) => button.setAttribute('aria-pressed', index === gallery.index));
    exhibit.classList.toggle('raining', gallery.index === 2 && gallery.active && gallery.visible && !document.hidden);
    all('#print-credits a').forEach((link, index) => put(link, creditLabels[index]));
  }

  function schedulePrint() {
    clearTimeout(gallery.timer);
    if (!gallery.active || !gallery.visible || document.hidden) return;
    gallery.timer = setTimeout(() => {
      showPrint((gallery.index + 1) % prints.length);
      schedulePrint();
    }, 5200);
  }

  function toggleGallery(active) {
    gallery.active = active;
    if (active) gallery.zoomed = false;
    showPrint();
    schedulePrint();
  }

  function initGallery() {
    printFiles.forEach(name => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(name);
      item.append(link);
      $('#print-credits').append(item);
    });
    stationButtons.forEach((button, index) => button.addEventListener('click', () => {
      gallery.active = false;
      showPrint(index);
      schedulePrint();
    }));
    $('#print-play').addEventListener('click', () => toggleGallery(!gallery.active));
    $('#print-focus').addEventListener('click', () => {
      gallery.zoomed = !gallery.zoomed;
      toggleGallery(false);
    });
    $('#load-film').addEventListener('click', event => {
      const frame = document.createElement('iframe');
      frame.src = 'https://www.youtube-nocookie.com/embed/BcaIHHb_MKc';
      frame.title = L(controls.film);
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.allowFullscreen = true;
      $('#museum-film').append(frame);
      event.currentTarget.hidden = true;
      frame.focus();
    });
    $('#film-sources').addEventListener('toggle', event => {
      if (event.currentTarget.open) return;
      $('#museum-film').replaceChildren();
      $('#load-film').hidden = false;
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        gallery.visible = entry.isIntersecting;
        showPrint();
        schedulePrint();
      }).observe($('#print-stage'));
    }
    reducedMotion.addEventListener('change', event => { if (event.matches) toggleGallery(false); });
    document.addEventListener('visibilitychange', () => { showPrint(); schedulePrint(); });
    schedulePrint();
  }

  const model = {
    route: [], choices: {}, current: 0, feature: 'bridge', playing: false, started: false, finished: false, timer: 0
  };
  const mapButtons = [];
  const slotElements = [];
  const paceButtons = [];
  const draftBox = $('#route-draft');
  let walkPreview;
  let renderedView = '';
  let lensAnimation;

  function restoreRoute() {
    haltWalk();
    model.route = ['gate', 'bridge', 'bluff'];
    model.feature = 'bridge';
    model.current = 0;
    model.choices = {
      gate: { lens: 'far', reflection: false, cue: 'place' },
      bridge: { lens: 'near', reflection: true, cue: 'time' },
      reeds: { lens: 'near', reflection: false, cue: 'place' },
      bluff: { lens: 'far', reflection: false, cue: 'place' }
    };
    renderWriting();
  }

  function sentences(key, index, expanded) {
    const choice = model.choices[key];
    const scene = stops[key][choice.lens];
    return [
      { type: 'transition', words: transition(key, index, model.route[index - 1], choice.cue) },
      { type: 'observation', words: scene.observation },
      ...(expanded && key === model.feature ? scene.linger.map(words => ({ type: 'detail', words })) : []),
      ...(choice.reflection ? [{ type: 'reflection', words: scene.reflection }] : [])
    ];
  }

  function paragraph(lines) {
    const el = document.createElement('p');
    el.lang = Lab.lang;
    el.dataset.readPara = JSON.stringify(lines.map(line => L(line.words)));
    lines.forEach(({ type, words }, index) => {
      const part = document.createElement('span');
      part.className = `pline draft-${type}`;
      part.textContent = L(words);
      if (index && Lab.lang === 'en') el.append(' ');
      el.append(part);
    });
    return el;
  }

  function renderDraft() {
    const entries = model.route.map((key, index) => {
      const entry = document.createElement('li');
      const title = document.createElement('h4');
      put(title, stops[key].name);
      entry.append(title, paragraph(sentences(key, index, true)));
      return entry;
    });
    draftBox.replaceChildren(...entries);
  }

  function renderPacing() {
    const key = model.feature;
    const position = model.route.indexOf(key);
    const brief = sentences(key, position, false);
    const full = sentences(key, position, true);
    [['brief', brief], ['full', full]].forEach(([id, lines]) => {
      const marks = lines.map(({ type }) => {
        const mark = document.createElement('i');
        if (type === 'detail') mark.className = 'added';
        return mark;
      });
      $(`#${id}-meter`).replaceChildren(...marks);
      $(`#${id}-draft`).replaceChildren(paragraph(lines));
    });
    put($('#pace-summary'), fill(controls.pace, { stop: stops[key].name, brief: brief.length, full: full.length }));
    paceButtons.forEach((button, index) => {
      const stop = model.route[index];
      put(button, stops[stop].name);
      button.setAttribute('aria-pressed', stop === key);
    });
  }

  function renderWriting() {
    park.map($('#park-art'), model.route);
    renderDraft();
    renderPacing();
    renderStop();
  }

  function renderStop() {
    const key = model.route[model.current];
    const stop = stops[key];
    const choice = model.choices[key];
    const scene = stop[choice.lens];
    const [x, y] = park.spots[key];
    const marker = $('#walker');
    marker.style.setProperty('--walker-x', `${x / 7.2}%`);
    marker.style.setProperty('--walker-y', `${y / 4.4}%`);
    mapButtons.forEach((button, index) => {
      const mapKey = keys[index];
      const number = model.route.indexOf(mapKey) + 1;
      const order = button.firstElementChild;
      order.hidden = number === 0;
      order.textContent = number || '';
      put(button.lastElementChild, stops[mapKey].name);
      const label = number ? fill(controls.status, { number, stop: stops[mapKey].name }) : fill(controls.replace, { stop: stops[mapKey].name });
      button.setAttribute('aria-label', L(label));
      button.setAttribute('aria-pressed', mapKey === key);
    });
    slotElements.forEach(({ row, select, name, handle }, index) => {
      const words = stops[model.route[index]].name;
      const current = index === model.current;
      put(name, words);
      row.classList.toggle('current', current);
      select.setAttribute('aria-label', L(fill(controls.status, { number: index + 1, stop: words })));
      select.setAttribute('aria-pressed', current);
      handle.setAttribute('aria-label', L(fill(controls.drag, { stop: words })));
    });
    [...draftBox.children].forEach((entry, index) => {
      if (index === model.current) entry.setAttribute('aria-current', 'step');
      else entry.removeAttribute('aria-current');
    });

    const viewKey = `${key}-${choice.lens}`;
    if (renderedView !== viewKey) {
      const canvas = $('#view-art');
      park.view(canvas, key, choice.lens);
      if (renderedView && !reducedMotion.matches) {
        lensAnimation?.cancel();
        lensAnimation = canvas.animate?.([{ opacity: .66 }, { opacity: 1 }], { duration: 330, easing: 'ease-out' });
      }
      renderedView = viewKey;
    }
    put($('#view-tag'), controls[choice.lens]);
    put($('#view-stop'), stop.name);
    put($('#observation'), scene.observation);
    $('#observation-card').lang = Lab.lang;
    $('#observation-card').dataset.readPara = JSON.stringify([L(controls.observation), L(scene.observation)]);
    put($('#reflection'), scene.reflection);
    put($('#cue-preview'), transition(key, model.current, model.route[model.current - 1], choice.cue));
    $('#keep-reflection').checked = choice.reflection;
    all('[data-lens]').forEach(button => button.setAttribute('aria-pressed', button.dataset.lens === choice.lens));
    all('[data-cue]').forEach(button => button.setAttribute('aria-pressed', button.dataset.cue === choice.cue));
    $('#move-up').setAttribute('aria-disabled', model.current === 0);
    const lastStop = model.current === model.route.length - 1;
    $('#move-down').setAttribute('aria-disabled', lastStop);
    const play = model.playing ? controls.walkPause : model.finished ? controls.walkDone : controls.walkPlay;
    put($('#walk-play'), play);
    put($('#walk-map-play'), play);
    const next = model.finished ? controls.walkReturn : lastStop ? controls.walkFinish : controls.walkNext;
    put($('#walk-next'), next);
    put($('#walk-map-next'), next);
    put($('#route-status'), model.finished ? controls.done : fill(controls.status, {
      number: model.current + 1, stop: stop.name
    }));
  }

  let readGeneration = 0;
  let readingNow = false;
  let readFailed = false;
  function endRead() {
    readingNow = false;
    readGeneration++;
    put($('#read-stop'), controls.read);
  }

  function renderReadStatus() {
    const status = $('#read-status');
    if (readFailed) put(status, controls.readUnavailable);
    else status.textContent = '';
  }

  function stopReading() {
    if (!readingNow) return;
    endRead();
    Lab.stopSpeech();
  }

  function readStop() {
    if (readingNow) {
      stopReading();
      return;
    }
    haltWalk();
    renderStop();
    const key = model.route[model.current];
    const lines = sentences(key, model.current, true).map(line => L(line.words));
    const lang = Lab.lang;
    const generation = ++readGeneration;
    readFailed = false;
    renderReadStatus();
    readingNow = true;
    put($('#read-stop'), controls.stopRead);
    const unavailable = () => {
      if (generation !== readGeneration) return;
      readFailed = true;
      renderReadStatus();
      endRead();
    };
    const next = index => {
      if (generation !== readGeneration) return;
      if (index === lines.length) { endRead(); return; }
      Lab.speak(lines[index], { lang, inner: true, onend: ok => ok ? next(index + 1) : unavailable() });
    };
    next(0);
    // Some browsers provide neither a voice nor a speech end event.
    Lab.whenSpoken().then(unavailable);
  }

  function haltWalk() {
    walkPreview?.disconnect();
    clearTimeout(model.timer);
    model.playing = false;
    model.started = false;
    model.finished = false;
    stopReading();
  }

  function choose(index) {
    haltWalk();
    model.current = index;
    renderStop();
  }

  function editChoice(field, value) {
    haltWalk();
    model.choices[model.route[model.current]][field] = value;
    renderWriting();
  }

  function changeMapStop(key) {
    const other = model.route.indexOf(key);
    if (other >= 0) { choose(other); return; }
    haltWalk();
    if (model.feature === model.route[model.current]) model.feature = key;
    model.route[model.current] = key;
    renderWriting();
  }

  function moveStop(from, to) {
    if (to < 0 || to >= model.route.length) return false;
    haltWalk();
    if (from !== to) {
      const [key] = model.route.splice(from, 1);
      model.route.splice(to, 0, key);
    }
    model.current = to;
    renderWriting();
    return true;
  }

  function advance() {
    walkPreview?.disconnect();
    stopReading();
    if (model.finished) {
      model.finished = false;
      model.current = 0;
    } else if (model.current < model.route.length - 1) {
      model.current++;
    } else {
      model.finished = true;
      model.playing = false;
    }
    renderStop();
    scheduleWalk();
  }

  function scheduleWalk() {
    clearTimeout(model.timer);
    if (model.playing && !document.hidden) {
      model.timer = setTimeout(advance, model.route[model.current] === model.feature ? 6800 : 4100);
    }
  }

  function toggleWalk() {
    walkPreview?.disconnect();
    stopReading();
    if (model.finished || !model.started) model.current = 0;
    model.finished = false;
    model.started = true;
    model.playing = !model.playing;
    renderStop();
    scheduleWalk();
  }

  function attachDrag(handle, index) {
    let pointer = null;
    let startY = 0;
    let destination = -1;
    let dragged = false;
    const clearDrop = () => slotElements.forEach(({ row }) => row.classList.remove('drag-over'));

    handle.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      pointer = event.pointerId;
      startY = event.clientY;
      dragged = false;
      destination = -1;
      handle.setPointerCapture(pointer);
    });
    handle.addEventListener('pointermove', event => {
      if (pointer !== event.pointerId || (!dragged && Math.abs(event.clientY - startY) < 7)) return;
      dragged = true;
      const row = document.elementFromPoint(event.clientX, event.clientY)?.closest('.route-slot');
      destination = slotElements.findIndex(slot => slot.row === row);
      clearDrop();
      if (destination >= 0) row.classList.add('drag-over');
    });
    handle.addEventListener('pointerup', event => {
      if (pointer !== event.pointerId) return;
      pointer = null;
      clearDrop();
      if (dragged && moveStop(index, destination)) slotElements[destination].handle.focus({ preventScroll: true });
    });
    for (const type of ['pointercancel', 'lostpointercapture']) {
      handle.addEventListener(type, () => { pointer = null; clearDrop(); });
    }
    handle.addEventListener('click', event => {
      if (!dragged || event.detail === 0) choose(index);
      dragged = false;
    });
    handle.addEventListener('keydown', event => {
      if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
      event.preventDefault();
      const target = index + (event.key === 'ArrowUp' ? -1 : 1);
      if (moveStop(index, target)) slotElements[target].handle.focus();
    });
  }

  function initWorkshop() {
    keys.forEach(key => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'map-stop';
      const [x, y] = park.spots[key];
      button.style.left = `${x / 7.2}%`;
      button.style.top = `${y / 4.4}%`;
      button.append(document.createElement('span'), document.createElement('span'));
      button.addEventListener('click', () => changeMapStop(key));
      $('#map-stops').append(button);
      mapButtons.push(button);
    });
    for (let index = 0; index < 3; index++) {
      const row = document.createElement('li');
      row.className = 'route-slot';
      row.innerHTML = `<button type="button" class="slot-select"><span class="slot-number">${index + 1}</span><span></span></button>
        <button type="button" class="drag-handle"><span aria-hidden="true">⠿</span></button>`;
      const [select, handle] = row.querySelectorAll('button');
      select.addEventListener('click', () => choose(index));
      attachDrag(handle, index);
      slotElements.push({ row, select, name: select.lastElementChild, handle });
      $('#route-slots').append(row);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'journey-button';
      button.addEventListener('click', () => {
        haltWalk();
        model.feature = model.route[index];
        renderWriting();
      });
      $('#pace-stops').append(button);
      paceButtons.push(button);
    }
    all('[data-lens]').forEach(button => button.addEventListener('click', () => editChoice('lens', button.dataset.lens)));
    all('[data-cue]').forEach(button => button.addEventListener('click', () => editChoice('cue', button.dataset.cue)));
    $('#keep-reflection').addEventListener('change', event => editChoice('reflection', event.target.checked));
    $('#move-up').addEventListener('click', () => moveStop(model.current, model.current - 1));
    $('#move-down').addEventListener('click', () => moveStop(model.current, model.current + 1));
    $('#reset-route').addEventListener('click', restoreRoute);
    $('#walk-play').addEventListener('click', toggleWalk);
    $('#walk-map-play').addEventListener('click', toggleWalk);
    $('#walk-next').addEventListener('click', advance);
    $('#walk-map-next').addEventListener('click', advance);
    $('#read-stop').addEventListener('click', readStop);
    endRead();
    document.addEventListener('visibilitychange', scheduleWalk);
    document.addEventListener('keydown', event => { if (event.key === 'Escape') stopReading(); });
    reducedMotion.addEventListener('change', event => {
      if (event.matches && model.playing) toggleWalk();
    });
    restoreRoute();
    if ('IntersectionObserver' in window && !reducedMotion.matches) {
      walkPreview = new IntersectionObserver(([entry]) => {
        if (entry.intersectionRatio >= .65 && !reducedMotion.matches) toggleWalk();
      }, { threshold: .65 });
      walkPreview.observe($('#park-map'));
    }
  }

  const quiz = [
    {
      q: pair('What gives a travelogue its itinerary?', '怎样在游记里交代游踪？'),
      options: [pair('Selected stops in the order of the walk', '按游览顺序选取的停靠点'), pair('Every object the writer saw', '作者看到的每一样东西'), pair('The names of the places in alphabetical order', '按字母顺序排好的地名'), pair('A list of feelings with no places', '只列感受，不写地点')],
      answer: 0,
      explain: pair('An itinerary connects the places the writer chooses. It gives readers a route to follow.', '游踪把选取的地点按游览顺序串起来，让读者知道一路怎么走。')
    },
    {
      q: pair('Which line moves the viewpoint from near to far?', '哪一句把视角从近处移到远处？'),
      options: [pair('I heard the river and then heard birds.', '我先听见水声，又听见鸟叫。'), pair('I watched a drip on the rail, then looked across to the far bank.', '我看着栏杆上的水珠，再抬眼望向对岸。'), pair('I held the rail with my left hand.', '我用左手扶住栏杆。'), pair('I watched one drip, then another beside it.', '我看着一滴水，又看了看旁边的一滴。')],
      answer: 1,
      explain: pair('The eye starts at the railing and travels across the river.', '先看眼前的栏杆，再把目光移到河对岸。')
    },
    {
      q: pair('Which sentence records an observation?', '哪一句记录的是观察到的细节？'),
      options: [pair('This path made me think of a trip with Grandpa.', '这条小路让我想起和爷爷的一次出游。'), pair('I wished the walk would never end.', '我真希望这段路永远走不完。'), pair('Wind dragged a dry leaf across the step.', '风把一片干叶吹过台阶。'), pair('I began to see why I liked this place.', '我渐渐明白了自己为什么喜欢这里。')],
      answer: 2,
      explain: pair('You could see the leaf move. The other lines express memories, wishes, or thoughts.', '叶子被风吹动是眼睛能看到的。其余句子写回忆、愿望或想法。')
    },
    {
      q: pair('Which reflection comes from seeing a drop hit the river?', '看到水滴落进河里，作者有了哪句感想？'),
      options: [pair('The ticket was cheaper than I expected.', '门票比我想的要便宜。'), pair('I wondered how long the rest of the walk would take.', '我想知道剩下的路还要走多久。'), pair('The bridge was made of wood.', '这座桥是木头做的。'), pair('A single drop made me slow down on a bridge I usually hurry across.', '平时我总匆匆过桥。这回，一滴水让我停了下来。')],
      answer: 3,
      explain: pair('The drop sparks a thought about how the writer usually moves through this place.', '眼前的水滴让作者想起自己平常匆匆走过这里的样子。')
    },
    {
      q: pair('Which opening gives the reader a place cue?', '哪个开头用地点线索带路？'),
      options: [pair('A few minutes later, the air cooled.', '几分钟后，空气凉了下来。'), pair('Past the bridge, I turned toward the reed bank.', '过了小桥，我转向芦苇岸。'), pair('That morning felt longer than usual.', '那个早晨仿佛特别漫长。'), pair('I thought about the cold water again.', '我又想起了冰凉的河水。')],
      answer: 1,
      explain: pair('The bridge and reed bank locate the turn so readers can picture where the writer goes.', '小桥和芦苇岸交代了转弯的位置，读者能想象作者往哪儿走。')
    },
    {
      q: pair('Which revision slows the pace at the bridge?', '怎样修改能让读者在小桥这一站多停留片刻？'),
      options: [pair('Add a line about watching one ripple spread and fade.', '补写一道波纹怎样扩散，又怎样消失。'), pair('Remove the river detail and jump to the last stop.', '删掉河水的细节，直接跳到最后一站。'), pair('List the names of three other bridges.', '列出另外三座桥的名字。'), pair('Replace the scene with “I crossed the bridge.”', '把这一幕改成“我过了桥”。')],
      answer: 0,
      explain: pair('A ripple changing over time gives readers a moment to watch. A quick summary speeds things up.', '读者能跟着看清波纹变化的过程。简短的概述则会加快叙述。')
    },
    {
      q: pair('Your draft jumps from the gate to the lookout. What keeps readers on the trail?', '草稿从公园门口一下跳到观景台。怎样让读者跟得上？'),
      options: [pair('The view was very beautiful.', '景色非常美丽。'), pair('I was happy to go outside.', '我很高兴能出门。'), pair('From the gate, I followed the uphill path to the lookout.', '出了公园大门，我沿着上坡的小路走到观景台。'), pair('This was an interesting experience.', '这是一次有趣的经历。')],
      answer: 2,
      explain: pair('The uphill path links the starting point to the lookout. The reader can trace that leg.', '上坡的小路把起点和观景台连起来，读者能顺着文字走过这一段。')
    },
    {
      q: pair('Your piece focuses on changes in the river’s light. Which stop helps most?', '如果想写河面光线的变化，哪一站最值得选？'),
      options: [pair('The parking lot, where you counted cars', '停车场：数经过的汽车'), pair('A shop, where you read a receipt', '小店：看了一张购物小票'), pair('The gate, where you checked its opening hours', '大门口：看了开放时间'), pair('The lookout, where a cloud’s shadow crossed the water', '观景台：看到云影掠过河面')],
      answer: 3,
      explain: pair('From the lookout, you can see the light change on the river. That makes it a good stop for a piece about light on the water.', '观景台能看到河面上光影的变化。选取的地点要能表现文章想突出的内容。')
    }
  ];

  function readRows(pairs) {
    return pairs.flatMap(words => [[words.en, 'en'], [words.zh, 'zh']]);
  }

  function registerReading() {
    const authored = all('.journey [data-zh], .journey [data-zh-placeholder], .lab-nav [data-zh], .lab-footer [data-zh]').map(el => el.hasAttribute('data-zh')
      ? pair(el.dataset.en ?? el.textContent, el.dataset.zh)
      : pair(el.dataset.enPh ?? el.placeholder, el.dataset.zhPlaceholder));
    const galleryTexts = prints.flatMap(print => [print.name, print.note, print.detail]);
    const routeTexts = keys.flatMap(key => {
      const stop = stops[key];
      const views = [stop.near, stop.far].flatMap(view => [view.observation, view.reflection, ...view.linger]);
      const locations = keys.filter(past => past !== key).map(past => transition(key, 1, past, 'place'));
      const times = timeTransitions.map((_, i) => transition(key, i, null, 'time'));
      const positions = [1, 2, 3].map(number => fill(controls.status, { number, stop: stop.name }));
      const pacing = [2, 3].map(brief => fill(controls.pace, { stop: stop.name, brief, full: brief + 2 }));
      return [stop.name, ...views, ...locations, ...times, ...positions, transition(key, 0, null, 'place'),
        ...pacing, fill(controls.drag, { stop: stop.name }), fill(controls.replace, { stop: stop.name })];
    });
    const fixedControls = Object.values(controls).filter(words => !words.en.includes('{'));
    const { q, done, right, wrong, nextQ, again } = Lab.UI;
    const quizPrompts = quiz.map((_, index) => fill(q, { n: index + 1, t: quiz.length }));
    const quizScores = Array.from({ length: quiz.length + 1 }, (_, score) => fill(done, { s: score, t: quiz.length }));
    Lab.readAll(() => readRows([...authored, ...galleryTexts, ...creditLabels, ...routeTexts, ...fixedControls,
      right, nextQ, again, ...quizPrompts, ...quizScores]));
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(readRows(quiz.flatMap(item => {
        const answer = item.options[item.answer];
        return [item.q, ...item.options, item.explain, pair(wrong.en + answer.en, wrong.zh + answer.zh)];
      })));
    }
  }

  Lab.ready(() => {
    initGallery();
    initWorkshop();
    const studentDraft = $('#student-draft');
    const drafts = { en: '', zh: '' };
    studentDraft.addEventListener('input', () => { drafts[Lab.lang] = studentDraft.value; });
    const footerUnit = $('.lab-footer > p');
    const unit = pair('Textbook unit: Chinese Language Arts, Grade 8 spring, Unit 5 · Learning to write travelogues',
      '对应教材：统编语文八年级下册第五单元 · 学写游记');
    const check = $('#quiz');
    Lab.quiz(check, quiz, { count: quiz.length });
    const quizPrompt = check.querySelector('.qtext');
    const quizFeedback = check.querySelector('.feedback');
    quizPrompt.tabIndex = quizFeedback.tabIndex = -1;
    quizFeedback.setAttribute('aria-describedby', 'quiz-explanation');
    check.querySelector('.explain').id = 'quiz-explanation';
    check.addEventListener('click', event => {
      if (event.target.closest('.opt')) quizFeedback.focus({ preventScroll: true });
      if (event.target.closest('.qnext')) quizPrompt.focus();
    });
    Lab.onLang(() => {
      studentDraft.value = drafts[Lab.lang];
      endRead();
      renderReadStatus();
      showPrint();
      const film = $('#museum-film iframe');
      if (film) film.title = L(controls.film);
      for (const name of ['theme', 'voice']) {
        const button = $(`.lab-nav .lab-${name}`);
        if (button) {
          button.title = L(controls[name]);
          button.setAttribute('aria-label', button.title);
        }
      }
      renderWriting();
      if (footerUnit) put(footerUnit, unit);
    });
    registerReading();
    Lab.readAll(() => readRows([unit]));
  });
})();
