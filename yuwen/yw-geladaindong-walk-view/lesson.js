(() => {
  'use strict';
  const B = (en, zh) => ({ en, zh });
  const { $, $$, L } = Lab;
  const days = [B('Day 1', '第一天'), B('Day 2', '第二天')];
  const dates = [B('Early March 1987 · Day 1', '1987 年 3 月上旬 · 第一天'), B('Early March 1987 · Day 2', '1987 年 3 月上旬 · 第二天')];
  const stops = [
    {
      day: 0, scene: 'summit', lens: 'wide',
      title: B('On the gravel mound', '在砾石堆上'),
      short: B('Gravel mound', '砾石堆'),
      reference: B('The view from the gravel mound', '从砾石堆上张望处'),
      anchor: B('Looking in all directions from the gravel mound', '从砾石堆上四面张望'),
      summary: B('Ma Lihua stands on a mound of small stones. Below, three people carry long pieces of ice.', '马丽华站在砾石堆上。冰谷里，三个人扛着长长的冰凌。'),
      clue: B('“From the gravel mound” tells us where she stands.', '“从砾石堆上”交代了她站在哪里。'),
      wide: {
        label: B('Summit and ice valley', '雪峰和冰谷'),
        detail: B('From the mound, the people look small against the wide valley. Find them below the pale summit.', '冰谷里的人影显得很小。沿着浅色的雪峰往下看，就能找到他们。')
      },
      close: {
        label: B('Stones in the foreground', '近处的砾石'),
        detail: B('Look at the stones near the bottom. Switch to Wide view to see the people against the valley.', '看画面下方的砾石。切回全景，可以看见冰谷里的人影。')
      }
    },
    {
      day: 0, scene: 'wall', lens: 'close',
      title: B('Approaching the ice wall', '沿冰河走近冰山'),
      short: B('Ice wall', '冰壁'),
      reference: B('The approach along the frozen river', '沿冰河接近冰山处'),
      anchor: B('Slowly approaching the ice along the frozen river', '慢慢沿冰河接近冰山'),
      summary: B('Ma descends from the mound and follows the frozen river. She compares the patterned ice wall to a screen.', '马丽华走下砾石堆，沿冰河接近冰山。带着花纹的冰壁让她想起屏风。'),
      clue: B('“Along the frozen river” gives her line of approach.', '“沿冰河”交代了她走近冰山的路线。'),
      wide: {
        label: B('The wall beside the valley', '冰谷旁的冰壁'),
        detail: B('The ice wall rises on the right. A wider view shows where it stands beside the valley.', '右边高耸的是冰壁。全景交代了冰壁和冰谷的位置。')
      },
      close: {
        label: B('Patterns on the ice wall', '冰壁上的花纹'),
        detail: B('Look at the lines across the wall. Moving closer lets Ma describe the patterns.', '看冰壁上横过的纹路。走近以后，马丽华能细看这些花纹。')
      }
    },
    {
      day: 0, scene: 'hollow', lens: 'close',
      title: B('Below the ice', '蜷卧在冰山脚下'),
      short: B('Below the ice', '冰山脚下'),
      reference: B('The passage on cracks and folds', '端详裂纹和皱褶处'),
      anchor: B('Studying cracks that cross the ice', '端详着冰山上纵横的裂纹'),
      summary: B('While backing up to photograph the ice, Ma slips and falls. From a low position, she later studies cracks and folds in the ice.', '后退拍冰山时，马丽华滑倒了。后来，她从低处端详冰上的裂纹和皱褶。'),
      clue: B('After her fall, she lies at the base of the ice. The passage on cracks returns to this low viewpoint.', '摔倒后，她躺在冰山脚下。描写裂纹时，课文又写到她蜷卧在下方。'),
      wide: {
        label: B('Looking out from low down', '从低处往外望'),
        detail: B('The ice frames a small opening. The drawing suggests what a low viewpoint can hide.', '冰壁围着一处开口。这幅画示意从低处看时，视线会受到遮挡。')
      },
      close: {
        label: B('Cracks above the observer', '观察者上方的裂纹'),
        detail: B('Follow the curved lines above the opening. Ma studies cracks and wavy folds from below.', '顺着洞口上方找弯曲的纹路。马丽华从低处细看裂纹和波状皱褶。')
      }
    },
    {
      day: 1, scene: 'bank', lens: 'close', dotted: true,
      title: B('On the gravel bank', '在砾石滩上找化石'),
      short: B('Gravel bank', '砾石滩'),
      reference: B('The passage beginning “The next day”', '以“第二天”开头处'),
      anchor: B('The next day', '第二天'),
      summary: B('Ma crosses the frozen river again. She half lies on the gravel bank and looks for fossils.', '马丽华再次穿过冰河。她半卧在砾石滩上寻找化石。'),
      clue: B('“The next day” starts the second visit. She looks for fossils half lying on the bank.', '“第二天”提示游览重新开始。她半卧在砾石滩上找化石。'),
      wide: {
        label: B('The river crossing', '再次经过的冰河'),
        detail: B('Look across the ice from the bank. Ma crosses the river before searching the stones.', '从砾石滩往外看，可以看见冰河。马丽华过河后才寻找化石。')
      },
      close: {
        label: B('Gravel at eye level', '眼前的砾石'),
        detail: B('The stones fill the lower view. Ma reports finding no fossils during her search here.', '近处的砾石占满画面下方。马丽华写到，她在这里没有找到化石。')
      }
    },
    {
      day: 1, scene: 'water', lens: 'close', dotted: true,
      title: B('Water under the ice', '冰下的流水声'),
      short: B('Ice and water', '冰与流水'),
      reference: B('The water sounds after noon', '过午听到流水声处'),
      anchor: B('The sound of water beneath solid ice', '坚冰之下的流水之声'),
      summary: B('After noon, Ma returns to a mound in the frozen river. She hears flowing water beneath the ice.', '过午，马丽华回到冰河中间的砾石堆。她听见坚冰下的流水声。'),
      clue: B('The mound in the river tells us where Ma was when she heard the water.', '河中的砾石堆交代了马丽华听到水声时的位置。'),
      wide: {
        label: B('The ice in afternoon light', '午后阳光下的冰河'),
        detail: B('The afternoon sun is strong. Ma sees water spreading across the softened ice.', '过午的阳光很强。马丽华看见有水漫过疏松的冰面。')
      },
      close: {
        label: B('Water at the ice edge', '冰面边缘的水'),
        detail: B('The thin white lines show surface water. At this stop, Ma hears water flowing beneath the ice.', '细白线示意冰面上的水。马丽华在这里听见了冰下的水声。')
      }
    }
  ];

  const labels = {
    pin: B('Pin passage', '标记本段'),
    unpin: B('Remove pin', '取消标记'),
    pinned: B('Pinned passage', '已标记本段'),
    replay: B('▶ Replay route', '▶ 重播路线'),
    pause: B('Ⅱ Pause route', 'Ⅱ 暂停路线'),
    resume: B('▶ Resume route', '▶ 继续播放'),
    empty: B('Pin a passage from this day to start its note.', '标记这一天的一段课文，开始写笔记。'),
    note: B('Observation note', '观察笔记'),
    picker: B('Pinned passages for this day', '当天标记的段落'),
    prompt: B('Ma sees or hears…', '马丽华看见或听见……'),
    read: B('Read this note', '朗读本段提示'),
    stopRead: B('Stop reading', '停止朗读'),
    noAudio: B('Audio is unavailable. You can read the note above.', '暂时无法播放音频。可阅读上方的文字。'),
    resetDone: B('Route and pins reset. Drafts are kept while this page is open.', '路线和标记已重置。关闭页面前，草稿会保留。'),
    standard: B('Chinese Language Arts, Grade 8 spring, Unit 5 · Georgia 8.T.SS.1', '统编语文八年级下册第五单元 · 佐治亚州 8.T.SS.1')
  };
  const relatedLabel = B('Keep reading', '接着读');

  const sources = [
    {
      title: B('Ma Lihua’s account', '马丽华的游记'),
      text: B('Ma hears water beneath the ice after noon. Her account tells us what she heard at that stop.', '过午，马丽华听见冰下的水声。游记记录了她当时在砾石堆上的听闻。')
    },
    {
      title: B('A later visit to the headwaters', '后来的一次长江源采访'),
      text: B('The 2025 report describes a train trip to Tuotuo River station. This visit gives background on the region around the glacier.', '2025 年刊发的报道写到记者乘火车抵达沱沱河站。这篇报道补充了冰川周围地区的情况。')
    }
  ];

  const quiz = [
    {
      q: B('Which clue starts the second visit?', '哪一处提示读者，第二次游览开始了？'),
      options: [B('East of Geladaindong', '各拉丹冬以东'), B('The next day', '第二天'), B('From the gravel mound', '从砾石堆上'), B('After noon', '过午')],
      answer: 1,
      explain: B('“The next day” marks the second visit. The first visit ends before it.', '“第二天”这个时间标记把前后两天的游览分开。')
    },
    {
      q: B('How does the view change as Ma leaves the mound and approaches the ice wall?', '作者从砾石堆走近冰壁时，写景有什么变化？'),
      options: [B('Ice patterns give way to a weather report.', '写完冰壁花纹，接着介绍天气。'), B('The view from the tent becomes a view from an airplane.', '从帐篷里看，换成从飞机上看。'), B('The river disappears when the group reaches camp.', '摄制组走到营地，冰河便消失了。'), B('Ma walks toward the ice wall and begins to describe its patterns.', '作者走近冰壁，开始描写冰上的花纹。')],
      answer: 3,
      explain: B('The mound gives Ma a wide view. Walking toward the ice makes its surface details easier to describe.', '在砾石堆上，能把冰谷收在眼底。走近冰山，冰壁上的花纹就看得更清楚。')
    },
    {
      q: B('Which detail best shows what Ma can observe after her fall?', '哪个细节最能说明摔倒后马丽华还能观察到什么？'),
      options: [B('Cracks in the ice close to where she lies', '她蜷卧处附近冰山上的裂纹'), B('The whole route her companions take beyond the ice wall', '同伴翻过冰墙后走的整条路线'), B('The view from the top of the ice wall', '从冰墙顶端望见的景色'), B('The location of the railway station', '火车站的位置')],
      answer: 0,
      explain: B('Ma remains near the base. The account dwells on cracks and folds she can examine from there.', '马丽华留在冰山脚下，接下来写了她在那里能细看的裂纹和皱褶。')
    },
    {
      q: B('How should the itinerary show the path from mound to ice wall?', '路线图怎样标注从砾石堆到冰壁的这一段？'),
      options: [B('Draw an arrow due east.', '画一个正东的箭头。'), B('Label it as a one-kilometer walk.', '标注步行一千米。'), B('Label it “along the frozen river.”', '标注“沿冰河”。'), B('Mark the wall north of the mound.', '把冰壁标在砾石堆正北方。')],
      answer: 2,
      explain: B('The approach passage says she follows the river toward the ice. It gives no compass direction or distance.', '走近冰山的段落写她沿冰河前行，没有交代具体方位或距离。')
    },
    {
      q: B('What can the October 2008 photo establish?', '2008 年 10 月的照片能说明什么？'),
      options: [B('The exact spot where Ma heard flowing water', '马丽华听到流水声的确切地点'), B('The route Ma took on the second day', '马丽华第二天走过的路线'), B('Which cracks she studied in 1987', '她在 1987 年细看过哪些裂纹'), B('How a Tanggula glacier looked from the photographer’s viewpoint', '摄影者当时从一个角度拍到的唐古拉山冰川景象')],
      answer: 3,
      explain: B('The photo records a later viewpoint. Locate Ma’s observations using her own account.', '照片记录的是后来拍摄的画面。马丽华的观察位置要从她的游记中找。')
    },
    {
      q: B('How should a field note record Ma’s thought about tree rings?', '观察笔记该怎样记下马丽华对年轮的联想？'),
      options: [B('She counted the ice’s age from its rings.', '她数出年轮，算出了冰山的年龄。'), B('She saw wavy folds and wondered whether they marked time.', '她看到波状皱褶，想到这些纹路会不会记录时间。'), B('She found tree fossils inside the ice.', '她在冰里找到了树木化石。'), B('She learned the age of the ice from the later report.', '她从后来的报道里得知了冰山的年龄。')],
      answer: 1,
      explain: B('Ma sees folds in the ice. They make her think of tree rings.', '马丽华看到冰上的皱褶，由此想到树的年轮。')
    }
  ];

  let current = 0;
  let lens = stops[0].lens;
  let source = 0;
  let timer = null;
  let paused = false;
  let scrubStart = null;
  let reading = null;
  let audioFailed = false;
  let resetMessage = false;
  const pins = new Set();
  const drafts = stops.map(() => '');
  const noteCards = [];
  const routeButtons = [];
  const text = (selector, pair) => { $(selector).textContent = L(pair); };
  const element = (tag, className) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    return node;
  };

  function makeRoute() {
    days.forEach((_, day) => {
      const group = element('div', 'route-day');
      const heading = element('h3');
      heading.id = `route-day-${day}`;
      const list = element('ol', 'route-stops');
      list.setAttribute('aria-labelledby', heading.id);
      stops.forEach((stop, index) => {
        if (stop.day !== day) return;
        const item = element('li', stop.dotted ? 'dotted' : '');
        const button = element('button', 'route-stop');
        const icon = element('span', 'stop-icon');
        const title = element('span');
        icon.setAttribute('aria-hidden', 'true');
      icon.setAttribute('data-read-live', '');
        button.type = 'button';
        button.append(icon, title);
        button.addEventListener('click', () => visit(index));
        item.append(button);
        list.append(item);
        routeButtons[index] = { button, icon, title };
      });
      group.append(heading, list);
      $('#route-days').append(group);
    });
  }

  function makeNotes() {
    days.forEach((_, day) => {
      const card = element('article', 'dated-note');
      const date = element('h3');
      const picker = element('div', 'note-picker');
      const snippet = element('div', 'note-draft');
      const passage = element('p');
      const anchor = element('p', 'note-anchor');
      const position = element('p', 'note-position');
      const label = element('label');
      const draft = element('textarea');
      const empty = element('p');
      let selected;
      date.id = `note-date-${day}`;
      draft.id = `draft-day-${day}`;
      label.id = `note-label-${day}`;
      draft.setAttribute('aria-labelledby', `${label.id} ${date.id}`);
      draft.rows = 2;
      draft.maxLength = 500;
      label.htmlFor = draft.id;
      draft.addEventListener('input', () => { if (selected != null) drafts[selected] = draft.value; });
      picker.setAttribute('role', 'group');
      const choices = stops.flatMap((stop, index) => {
        if (stop.day !== day) return [];
        const button = element('button', 'walk-button');
        button.type = 'button';
        button.addEventListener('click', () => render(index));
        picker.append(button);
        return [{ button, index }];
      });
      snippet.append(passage, anchor, position, label, draft);
      card.append(date, empty, picker, snippet);
      $('#dated-notes').append(card);
      function render(preferred) {
        const available = choices.filter(({ index }) => pins.has(index));
        if (preferred != null && pins.has(preferred)) selected = preferred;
        if (!pins.has(selected)) selected = available[0]?.index;
        date.textContent = L(dates[day]);
        empty.textContent = L(labels.empty);
        picker.hidden = available.length < 2;
        picker.setAttribute('aria-label', `${L(days[day])} · ${L(labels.picker)}`);
        choices.forEach(({ button, index }) => {
          button.hidden = !pins.has(index);
          button.setAttribute('aria-pressed', String(index === selected));
          button.textContent = L(stops[index].short);
        });
        empty.hidden = selected != null;
        snippet.hidden = selected == null;
        if (selected == null) return;
        const stop = stops[selected];
        passage.textContent = L(stop.reference);
        anchor.textContent = L(stop.anchor);
        position.textContent = L(stop.clue);
        label.textContent = L(labels.note);
        draft.placeholder = L(labels.prompt);
        if (draft.value !== drafts[selected]) draft.value = drafts[selected];
      }
      noteCards.push(render);
    });
  }

  function positionName(stop, pinned) {
    return `${L(stop.short)} · ${L(days[stop.day])}${pinned ? ` · ${L(labels.pinned)}` : ''}`;
  }

  function renderStop() {
    const stop = stops[current];
    const view = stop[lens];
    const scrub = $('#day-scrub');
    $$('#glacier-stage, #route-picture').forEach(stage => {
      stage.dataset.scene = stop.scene;
      stage.dataset.view = lens;
    });
    text('#view-label', view.label);
    text('#view-detail', view.detail);
    text('#stop-day', days[stop.day]);
    $$('#view-count, #route-count').forEach(counter => { counter.value = `${current + 1} / ${stops.length}`; });
    text('#stop-title', stop.title);
    text('#stop-summary', stop.summary);
    text('#stop-ref', stop.reference);
    text('#stop-anchor', stop.anchor);
    text('#stop-cue', stop.clue);
    text('#route-stop', stop.title);
    text('#route-anchor', stop.anchor);
    text('#route-ref', stop.reference);
    text('#route-detail', view.detail);
    $$('.lens-group button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lens === lens)));
    text('#advance', current === stops.length - 1 ? B('First view ↺', '回到第一处 ↺') : B('Next view →', '往前一处 →'));
    scrub.value = current;
    scrub.setAttribute('aria-valuetext', positionName(stop, pins.has(current)));
    routeButtons.forEach(({ button }, index) => {
      if (index === current) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    renderPin();
  }

  function renderPin() {
    const pinned = pins.has(current);
    $$('#pin-view, #route-pin').forEach(button => {
      button.setAttribute('aria-pressed', String(pinned));
      button.textContent = L(pinned ? labels.unpin : labels.pin);
    });
  }

  function renderPins(preferred) {
    routeButtons.forEach(({ button, icon, title }, index) => {
      const stop = stops[index];
      const pinned = pins.has(index);
      button.toggleAttribute('data-pinned', pinned);
      button.setAttribute('aria-label', positionName(stop, pinned));
      icon.textContent = pinned ? '✓' : index + 1;
      title.textContent = L(stop.short);
    });
    noteCards.forEach((render, day) => render(stops[preferred]?.day === day ? preferred : undefined));
    $('#day-scrub').setAttribute('aria-valuetext', positionName(stops[current], pins.has(current)));
    renderPin();
  }

  function select(index) {
    stopReading();
    current = index;
    lens = stops[index].lens;
    renderStop();
  }

  function transport() {
    text('#play-walk', timer != null ? labels.pause : paused ? labels.resume : labels.replay);
  }

  function stopTour(resume = false) {
    window.clearTimeout(timer);
    timer = null;
    paused = resume;
    transport();
  }

  function visit(index) {
    setResetStatus(false);
    stopTour();
    select(index);
  }

  function setResetStatus(show) {
    resetMessage = show;
    $('#route-status').textContent = show ? L(labels.resetDone) : '';
  }

  function renderReading() {
    text('#read-view', reading ? labels.stopRead : labels.read);
    $('#audio-status').textContent = audioFailed ? L(labels.noAudio) : '';
  }

  function stopReading() {
    const active = reading;
    reading = null;
    audioFailed = false;
    if (active) Lab.stopSpeech();
    renderReading();
  }

  function readNote() {
    stopTour();
    if (reading) {
      stopReading();
      return;
    }
    const { anchor, summary, clue } = stops[current];
    const lang = Lab.lang;
    const lines = [anchor, summary, clue].map(L);
    const session = reading = {};
    audioFailed = false;
    renderReading();
    function read(index) {
      if (index === lines.length) {
        stopReading();
        return;
      }
      Lab.speak(lines[index], { lang, onend: ok => {
        if (reading === session && ok) read(index + 1);
      } });
    }
    read(0);
    Lab.whenSpoken().then(() => {
      if (reading !== session) return;
      reading = null;
      audioFailed = !Lab.voices(lang).length;
      renderReading();
    });
  }

  function queueNext() {
    timer = window.setTimeout(() => {
      if (current === stops.length - 1) {
        stopTour();
        return;
      }
      select(current + 1);
      queueNext();
    }, 4500);
    transport();
  }

  function renderSource() {
    const card = sources[source];
    text('#source-title', card.title);
    text('#source-text', card.text);
    $$('[data-source]').forEach(button => button.setAttribute('aria-pressed', String(+button.dataset.source === source)));
  }

  function registerReading() {
    const authored = $$('.glacier [data-zh]:not(.sr-only)').filter(el => !el.closest('[data-read-live]')).map(el => B(el.dataset.en ?? el.textContent, el.dataset.zh));
    const scenes = stops.flatMap(stop => [stop.title, stop.short, stop.reference, stop.anchor, stop.summary, stop.clue,
      stop.wide.label, stop.wide.detail, stop.close.label, stop.close.detail]);
    const rows = pairs => pairs.flatMap(pair => [[pair.en, 'en'], [pair.zh, 'zh']]);
    const { pinned, picker, ...visibleLabels } = labels;
    const fixed = [...authored, ...scenes, ...days, ...dates, ...Object.values(visibleLabels), ...sources.flatMap(Object.values),
      B('First view ↺', '回到第一处 ↺'), Lab.UI.right, Lab.UI.nextQ, Lab.UI.again];
    const bank = quiz.flatMap(item => {
      const answer = item.options[item.answer];
      return [item.q, ...item.options, item.explain, B(Lab.UI.wrong.en + answer.en, Lab.UI.wrong.zh + answer.zh)];
    });
    Lab.readAll(() => rows([...fixed, ...bank]));
    if (window.Lab && Lab.collectAll && Lab.registerPool) Lab.registerPool(rows(bank));
  }

  Lab.ready(() => {
    makeRoute();
    makeNotes();
    $$('.lens-group button').forEach(button => button.addEventListener('click', () => {
      stopTour();
      lens = button.dataset.lens;
      renderStop();
    }));
    $('#advance').addEventListener('click', () => visit((current + 1) % stops.length));
    $$('#pin-view, #route-pin').forEach(button => button.addEventListener('click', () => {
      setResetStatus(false);
      stopTour();
      if (pins.has(current)) pins.delete(current);
      else pins.add(current);
      renderPins(current);
    }));
    $('#read-view').addEventListener('click', readNote);
    const scrub = $('#day-scrub');
    scrub.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      scrubStart = { pointerId: event.pointerId, current, lens, resume: paused || timer != null };
      stopTour(scrubStart.resume);
    });
    window.addEventListener('pointerup', event => {
      if (event.pointerId === scrubStart?.pointerId) scrubStart = null;
    });
    function cancelScrub(event) {
      if (!scrubStart || (event.pointerId != null && event.pointerId !== scrubStart.pointerId)) return;
      ({ current, lens } = scrubStart);
      stopTour(scrubStart.resume);
      renderStop();
      scrubStart = null;
    }
    window.addEventListener('pointercancel', cancelScrub);
    window.addEventListener('blur', cancelScrub);
    scrub.addEventListener('input', () => {
      if (+scrub.value !== current) visit(+scrub.value);
    });
    $('#play-walk').addEventListener('click', () => {
      setResetStatus(false);
      if (timer != null) {
        stopTour(true);
        return;
      }
      if (!paused) select(0);
      paused = false;
      queueNext();
    });
    $('#reset-walk').addEventListener('click', () => {
      pins.clear();
      visit(0);
      renderPins();
      setResetStatus(true);
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && timer != null) stopTour(true);
    });
    $$('[data-source]').forEach(button => button.addEventListener('click', () => {
      source = +button.dataset.source;
      renderSource();
    }));
    const photo = $('#tanggula-image');
    function photoFallback() {
      photo.hidden = true;
      $('#photo-fallback').hidden = false;
    }
    photo.addEventListener('error', photoFallback);
    if (photo.complete && !photo.naturalWidth) photoFallback();

    const check = $('#quiz');
    Lab.quiz(check, quiz, { count: quiz.length });
    const question = $('.qtext', check);
    const feedback = $('.feedback', check);
    function markLiveScore() {
      question.querySelectorAll('[data-noread]').forEach(node => {
        node.setAttribute('data-read-live', '');
        node.removeAttribute('data-noread');
      });
      question.toggleAttribute('data-read-live', !!question.querySelector('span[data-read-live]'));
    }
    question.tabIndex = feedback.tabIndex = -1;
    $('.explain', check).id = 'quiz-explanation';
    feedback.setAttribute('aria-describedby', 'quiz-explanation');
    check.addEventListener('click', event => {
      if (event.target.closest('.opt')) feedback.focus({ preventScroll: true });
      if (event.target.closest('.qnext')) {
        markLiveScore();
        question.focus();
      }
    });

    Lab.onLang(() => {
      reading = null;
      renderReading();
      days.forEach((day, index) => text(`#route-day-${index}`, day));
      renderStop();
      renderPins();
      renderSource();
      transport();
      setResetStatus(resetMessage);
      markLiveScore();
      text('.lab-footer > p', labels.standard);
      $('.related-links').setAttribute('aria-label', L(relatedLabel));
    });
    registerReading();
  });
})();
