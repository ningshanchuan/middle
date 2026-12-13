(() => {
  'use strict';

  const {mountRiver} = window.CongoRiverArt;

  const Lab = window.Lab;
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const t = (en, zh) => ({en, zh});
  const say = text => Lab.L(text);
  const stage = $('#river-stage');
  const draw = mountRiver($('#river-art'));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clock = $('#journey-time');
  const send = $('#send');
  const clockEnd = Number(clock.max);
  const controls = {
    weather:'input[name="weather"]',
    landing:'#landing-open',
    road:'#road-open',
    chords:'#show-distance'
  };

  const words = {
    pause:t('Pause motion', '暂停动画'),
    resume:t('Resume motion', '继续播放'),
    send:t('Send deliveries', '出发送货'),
    replay:t('Replay deliveries', '重播送货过程'),
    showDeliveries:t('Show delivery result', '查看送货结果'),
    ready:t('Drag the clock to see the canoe load, travel and unload.', '拖动时间滑块，看看木船怎样装货、航行和卸货。'),
    still:t('Motion is off. Scrub the clock to follow the deliveries.', '动画已关闭。拖动时间滑块可以查看送货过程。'),
    open:t('Ready to go', '可以出发'),
    closed:t('Link closed', '连接中断'),
    loading:t('Loading', '装货中'),
    moving:t('On the way', '运输中'),
    unloading:t('Unloading', '卸货中'),
    arrived:t('Delivered', '已送达'),
    riverNote:t('The canoe carries produce around the bend. Loading and unloading add time.', '船载着农产品绕过河湾。装货和卸货都需要时间。'),
    landingNote:t('The river is still here. With the landing closed, this delivery has nowhere to unload.', '河道还在，但码头关闭后，这趟船就没有地方卸货了。'),
    dryNote:t('The shorter, dry road gives the vehicle a quick trip to the market.', '路面干燥时，车辆可以沿着较短的陆路很快到达市场。'),
    wetNote:t('Mud slows the vehicle even though it follows the same road.', '车辆还是走同一条路，但泥泞会拖慢速度。'),
    roadNote:t('This road is closed. Hill Track loses its only connection in the model.', '道路关闭后，模型里的山道村就失去了唯一通往市场的路线。'),
    dryFirst:t('The road delivery arrives first.', '陆路货物先到。'),
    wetFirst:t('The canoe delivery arrives first.', '水路货物先到。'),
    riverOnly:t('Only the canoe route is open.', '目前只有水路可用。'),
    roadOnly:t('Only the road route is open.', '目前只有陆路可用。'),
    bothClosed:t('Both routes are closed.', '两条路线都已中断。'),
    enRoute:t('Deliveries are underway.', '正在送货。'),
    dryArrived:t('The road delivery is here. The canoe trip is still underway.', '陆路货物已到，水路还在送货。'),
    wetArrived:t('The canoe delivery is here. The road trip is still underway.', '水路货物已到，陆路还在送货。'),
    bothDone:t('★ Both deliveries reached the market.', '★ 两批货都已送到市场。'),
    riverDone:t('★ The canoe delivery reached the market.', '★ 水路货物已送到市场。'),
    roadDone:t('★ The road delivery reached the market.', '★ 陆路货物已送到市场。'),
    none:t('Both links are closed. Open either one to send a delivery.', '两条路线都已中断。恢复其中一条，就可以送货。'),
    straight:t('Both villages are 4 km from the market in a straight line.', '两个村庄到市场的直线距离都是 4 千米。'),
    speechUnavailable:t('Audio is unavailable. The route details are shown above.', '暂时无法播放音频。上方可以查看路线详情。'),
    photo:t('Photo details', '照片细节'),
    photoAlt:t('People and produce in long canoes at a muddy riverbank', '长木船停靠在泥岸边，船上有人，也装着农产品'),
    mapAlt:t('A map of the Congo Basin and its branching rivers', '刚果河流域及其支流地图'),
    atlas:t('Map layers', '地图图层'),
    routes:t('Routes', '路线')
  };
  const routeNames = {a:t('A, Riverbend', 'A，河湾村'), b:t('B, Hill Track', 'B，山道村')};
  const lenses = {
    all:t('Zoom in on the cargo or the bank. The original caption describes farmers carrying produce by canoe.', '试着放大货物或河岸。原始图注记载了农民用木船运送农产品的情景。'),
    cargo:t('Look for the green bananas hanging from a motorbike in the front canoe.', '留意前面那条船里，摩托车上挂着的青香蕉。'),
    bank:t('Notice the ends of the canoes against the mud. People can move cargo between the boats and the shore here.', '留意贴着泥岸的船头。人们可以在这里把货物从船上搬到岸上。')
  };

  const state = {
    route:'a', wet:false, landing:true, road:true, chords:false, minutes:0,
    roadTime:30, paused:false, playing:false, lens:'all'
  };
  let stageVisible = true, panelVisible = true;
  let seconds = 0, frame = 0, lastFrame = null, lastMinute = -1;
  let narration = 0;
  const routeSummary = $('#route-note');
  const clockOutput = $('#clock');
  const deliveryStatus = $('#delivered');
  const speechStatus = $('#speech-note');
  const motion = $('#motion');
  const readings = ['a', 'b'].map(id => ({
    time:$(`#time-${id}`), status:$(`#state-${id}`), progress:$(`#progress-${id}`)
  }));
  const routeButtons = all('[data-route]');
  const minuteText = minutes => Lab.lang === 'zh' ? `${minutes} 分钟` : `${minutes} min`;
  const noMotion = () => reduced.matches || state.paused;

  function show(node, text) {
    const value = say(text);
    if (node.dataset.riverText === value) return;
    node.textContent = value;
    node.dataset.riverText = value;
    window.LabPinyin?.annotate(node);
  }

  function routeNote() {
    if (state.route === 'a') return state.landing ? words.riverNote : words.landingNote;
    if (!state.road) return words.roadNote;
    return state.wet ? words.wetNote : words.dryNote;
  }

  function routeOrder() {
    if (state.landing && state.road) return state.wet ? words.wetFirst : words.dryFirst;
    if (state.landing) return words.riverOnly;
    return state.road ? words.roadOnly : words.bothClosed;
  }

  function deliveryMessage(minute) {
    if (!tripEnd()) return words.none;
    if (!minute) return reduced.matches ? words.still : words.ready;
    const riverArrived = state.landing && minute >= 50;
    const roadArrived = state.road && minute >= state.roadTime;
    if (minute >= tripEnd()) return state.landing && state.road ?
      words.bothDone : state.landing ? words.riverDone : words.roadDone;
    if (riverArrived) return words.wetArrived;
    if (roadArrived) return words.dryArrived;
    return words.enRoute;
  }

  function readout() {
    const minute = Math.floor(state.minutes);
    if (minute === lastMinute) return;
    lastMinute = minute;
    clock.value = String(minute);
    clock.setAttribute('aria-valuetext', minuteText(minute));
    clockOutput.textContent = minuteText(minute);
    const roadState = minute >= state.roadTime ? words.arrived : words.moving;
    const riverState = minute >= 50 ? words.arrived :
      minute >= 45 ? words.unloading : minute >= 5 ? words.moving : words.loading;
    readings.forEach(({time, status, progress}, i) => {
      const open = i ? state.road : state.landing;
      const total = i ? state.roadTime : 50;
      time.textContent = open ? minuteText(total) : '—';
      time.setAttribute('aria-hidden', String(!open));
      show(status, !open ? words.closed : !minute ? words.open : i ? roadState : riverState);
      progress.style.transform = `scaleX(${open ? Math.min(minute / total, 1) : 0})`;
    });
    show(deliveryStatus, deliveryMessage(minute));
    show($('#send-label'), noMotion() ? words.showDeliveries : minute ? words.replay : words.send);
  }

  function tripEnd() {
    return Math.max(state.landing ? 50 : 0, state.road ? state.roadTime : 0);
  }

  function refresh() {
    for (const button of routeButtons) button.setAttribute('aria-pressed', String(button.dataset.route === state.route));
    show($('#route-order'), routeOrder());
    show(routeSummary, routeNote());
    show(motion, state.paused ? words.resume : words.pause);
    motion.hidden = reduced.matches;
    send.disabled = !tripEnd();
    $('#distance-tag').hidden = !state.chords;
    $('#route-cards').setAttribute('aria-label', say(words.routes));
    show(speechStatus, speechStatus.dataset.unavailable ? words.speechUnavailable : t('', ''));
    lastMinute = -1;
    readout();
    draw(state, seconds);
  }

  const canAnimate = () => !noMotion() && (stageVisible || (panelVisible && state.playing));

  function step(now) {
    frame = 0;
    if (!canAnimate()) return;
    const delta = lastFrame === null ? 0 : Math.min((now - lastFrame) / 1000, .05);
    lastFrame = now;
    seconds += delta;
    if (state.playing) {
      state.minutes = Math.min(tripEnd(), state.minutes + delta * 10);
      if (state.minutes >= tripEnd()) state.playing = false;
      readout();
    }
    if (stageVisible) draw(state, seconds);
    if (canAnimate()) frame = requestAnimationFrame(step);
  }

  function syncMotion() {
    if (canAnimate() && !frame) {
      lastFrame = null;
      frame = requestAnimationFrame(step);
    }
    if (!canAnimate() && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }

  for (const button of routeButtons) button.addEventListener('click', () => {
    state.route = button.dataset.route;
    refresh();
  });
  for (const [name, selector] of Object.entries(controls)) {
    for (const node of all(selector)) node.addEventListener('change', () => {
      if (name === 'weather') {
        state.wet = node.value === 'wet';
        state.roadTime = state.wet ? 75 : 30;
      } else state[name] = node.checked;
      if (name !== 'chords') state.playing = false;
      refresh();
    });
  }
  send.addEventListener('click', () => {
    state.minutes = noMotion() ? tripEnd() : 0;
    state.playing = !noMotion();
    lastFrame = null;
    refresh();
    syncMotion();
  });
  clock.addEventListener('input', () => {
    state.minutes = Math.max(0, Math.min(clockEnd, Number(clock.value)));
    state.playing = false;
    readout();
    draw(state, seconds);
  });
  motion.addEventListener('click', () => {
    state.paused = !state.paused;
    refresh();
    syncMotion();
  });
  reduced.addEventListener('change', () => {
    if (reduced.matches) state.playing = false;
    refresh();
    syncMotion();
  });
  new ResizeObserver(() => draw(state, seconds)).observe(stage);
  const panel = $('.dispatch-panel');
  const watch = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.target === stage) stageVisible = entry.isIntersecting;
      else panelVisible = entry.isIntersecting;
    }
    syncMotion();
  }, {rootMargin:'80px'});
  watch.observe(stage);
  watch.observe(panel);

  $('#listen').addEventListener('click', () => {
    const request = ++narration;
    const selected = state.route;
    const total = selected === 'a' ? 50 : state.roadTime;
    const open = selected === 'a' ? state.landing : state.road;
    const lang = Lab.lang;
    delete speechStatus.dataset.unavailable;
    show(speechStatus, t('', ''));
    const parts = [routeNames[selected], routeNote(), routeOrder()].map(text => text[lang]);
    if (state.chords) parts.push(words.straight[lang]);
    // The live duration uses the shared browser-voice fallback.
    if (open) parts.push(lang === 'zh' ? `预计用时 ${total} 分钟。` : `Estimated trip time: ${total} minutes.`);
    function speakNext(ok) {
      if (Lab.lang !== lang || request !== narration) return;
      if (!ok) {
        speechStatus.dataset.unavailable = 'true';
        show(speechStatus, words.speechUnavailable);
        return;
      }
      if (parts.length) Lab.speak(parts.shift(), {lang, inner:true, onend:speakNext});
    }
    if (!window.speechSynthesis && !Lab.recordingUrl(parts[0], lang)) {
      speakNext(false);
      return;
    }
    speakNext(true);
  });

  const atlas = $('#atlas-map');
  for (const layer of ['river', 'towns']) {
    const control = $(`#atlas-${layer}`);
    control.addEventListener('change', () => atlas.classList.toggle(`hide-${layer}`, !control.checked));
  }
  const lensButtons = all('[data-lens]');
  function renderLens() {
    $('#photo-view').dataset.lens = state.lens;
    for (const button of lensButtons) button.setAttribute('aria-pressed', String(button.dataset.lens === state.lens));
    show($('#lens-note'), lenses[state.lens]);
  }
  for (const button of lensButtons) button.addEventListener('click', () => {
    state.lens = button.dataset.lens;
    renderLens();
  });

  const quiz = [
    {
      q:t('Where is Kisangani?', '基桑加尼位于哪里？'),
      options:[t('On the Nile in Egypt', '埃及的尼罗河畔'), t('On the Congo River in the Democratic Republic of the Congo', '刚果民主共和国的刚果河畔'), t('On the Niger River in Mali', '马里的尼日尔河畔')],
      answer:1,
      explain:t('Kisangani lies on the Congo River, just north of the equator in Central Africa.', '基桑加尼位于中部非洲，在赤道以北不远的刚果河畔。')
    },
    {
      q:t('What can you see when the river and settlement layers are both on?', '同时打开河流和城镇图层，可以看出什么？'),
      options:[t('Whether both towns sit on the same river', '两座城镇是否位于同一条河边'), t('The time a truck takes between the towns', '卡车往返两座城镇的时间'), t('How many baskets each boat carries', '每条船装了多少筐货')],
      answer:0,
      explain:t('With both layers on, you can see Kisangani and Kinshasa on the Congo River and trace the stretch of river between them.', '同时打开两个图层，就能看到基桑加尼和金沙萨都在刚果河畔，还能沿河找到连接两座城市的河段。')
    },
    {
      q:t('Why can the model villages take different times to reach the market?', '模型中的两个村庄到市场的用时为什么可能不同？'),
      options:[t('One village moves closer after rain', '下雨后有一个村庄离市场更近了'), t('Both follow the dotted straight lines', '两边都沿着表示直线距离的点线走'), t('They follow different routes with different speeds', '两边路线不同，速度也不同')],
      answer:2,
      explain:t('The straight-line distances match. The actual routes bend in different ways and have different travel speeds.', '两村到市场的直线距离相同，但实际走的路线不同，行进速度也不同。')
    },
    {
      q:t('Both links are open. What changes in the model when the road gets muddy?', '两条路线都可用。路面变泥泞后，模型里发生了什么变化？'),
      options:[t('The road trip takes longer, so the canoe arrives first', '陆路用时变长，因此船先到'), t('The road becomes longer and faster', '陆路变长，速度也更快'), t('The canoe takes longer because the road is muddy', '泥路让船也走得更慢')],
      answer:0,
      explain:t('The road stays 5 km long. Its trip grows from 30 to 75 minutes. The canoe still takes 50 minutes.', '陆路仍是 5 千米，用时却从 30 分钟增加到 75 分钟。水路仍需 50 分钟。')
    },
    {
      q:t('Why does closing the landing stop the canoe delivery?', '码头关闭后，为什么船就无法送货了？'),
      options:[t('The river changes where it flows', '河流改道了'), t('The boat loses its link to the market on land', '船上的货无法转运到岸上的市场'), t('The road becomes wider', '道路变宽了')],
      answer:1,
      explain:t('A landing connects water and land. Canoes need a place to unload before the produce can reach the market.', '码头连接水路和陆路。木船得先找地方卸货，农产品才能送到市场。')
    },
    {
      q:t('Which part of the model trip takes 40 minutes?', '模型的水路行程中，哪一段花了 40 分钟？'),
      options:[t('Loading the canoe', '装货'), t('Unloading the canoe', '卸货'), t('Traveling 8 km by canoe', '乘船走 8 千米')],
      answer:2,
      explain:t('Eight kilometers at 12 km/h takes 40 minutes. Loading and unloading each add five minutes.', '按每小时 12 千米走 8 千米，需要 40 分钟。装货和卸货还各用 5 分钟。')
    },
    {
      q:t('What does the 2016 photograph help establish?', '这张 2016 年的照片能帮助我们确认什么？'),
      options:[t('Canoes carried goods on the Congo near Kisangani', '基桑加尼附近的刚果河上曾有木船运货'), t('Every canoe took exactly 50 minutes', '每条船都正好用时 50 分钟'), t('The model villages are real places', '模型中的两个村庄确实存在')],
      answer:0,
      explain:t('The photo and source caption document canoe transport on a particular day. The trip times come from the model.', '照片和原始图注记录了特定一天的木船运输活动。行程用时来自模型。')
    },
    {
      q:t('Which pair describes an advantage and a limit of a river route?', '哪一组说出了水路的一个优势和一个限制？'),
      options:[t('Boats can go anywhere. Every trip takes the same time.', '船哪里都能去。每趟用时都一样。'), t('Boats can link riverside towns. Rapids can interrupt the route.', '船可以连接沿河城镇。急流可能中断航道。'), t('Boats can bypass any landing. They always travel faster than trucks.', '船可以不靠岸。它总比卡车快。')],
      answer:1,
      explain:t('The middle Congo connects riverside settlements. The Boyoma Falls at Kisangani divide navigable stretches.', '刚果河中游连接了沿岸聚落。基桑加尼一带的博约马瀑布隔开了可通航河段。')
    }
  ];

  const quizHost = $('#quiz');
  Lab.quiz(quizHost, quiz, {count:8});
  const quizText = $('.qtext');
  const feedback = $('.feedback');
  const explanation = $('.explain');
  const nextQuestion = $('.qnext');
  quizText.tabIndex = -1;
  feedback.id = 'quiz-feedback';
  explanation.id = 'quiz-explanation';
  nextQuestion.setAttribute('aria-describedby', 'quiz-feedback quiz-explanation');
  function registerCurrentFeedback() {
    feedback.dataset.readPara = JSON.stringify(feedback.textContent ? [feedback.textContent] : []);
  }
  quizHost.addEventListener('click', event => {
    registerCurrentFeedback();
    if (event.target.closest('.opt')) nextQuestion.focus();
    if (event.target === nextQuestion) quizText.focus();
  });
  const bothLanguages = texts => texts.flatMap(({en, zh}) => [[en, 'en'], [zh, 'zh']]);
  const asText = markup => {
    const template = document.createElement('template');
    template.innerHTML = markup;
    return template.content.textContent;
  };
  const staticText = all('.congo-hero, .congo-section').flatMap(section => [
    t(section.dataset.nav, section.dataset.navZh),
    ...[...section.querySelectorAll('[data-zh], [data-zh-html]')].map(node =>
    t(node.dataset.en ?? asText(node.dataset.enHtml ?? node.innerHTML),
      node.dataset.zh ?? asText(node.dataset.zhHtml)))
  ]);
  const uiText = [...staticText, ...Object.values(words), ...Object.values(routeNames), ...Object.values(lenses),
    t('CC BY-SA 2.0', 'CC BY-SA 2.0'), t('CC BY-SA 4.0', 'CC BY-SA 4.0'),
    Lab.UI.right, Lab.UI.nextQ, Lab.UI.again];
  Lab.readAll(() => bothLanguages(uiText));
  Lab.registerPool(() => bothLanguages(quiz.flatMap(q => {
    const answer = q.options[q.answer];
    return [q.q, ...q.options, q.explain, t(Lab.UI.wrong.en + answer.en, Lab.UI.wrong.zh + answer.zh)];
  })));
  // Prepublication pages are listed in the catalog's all array but absent from its live topics.
  let previewCrumb;
  const previewTopic = !Lab.topic && Lab.subject?.all?.find(topic => topic.id === document.body.dataset.topic);
  if (previewTopic && $('.lab-nav .crumb')) {
    const tail = document.createElement('span');
    tail.className = 't';
    previewCrumb = document.createElement('span');
    tail.append('/ ', previewCrumb);
    $('.lab-nav .crumb').append(tail);
  }
  Lab.onLang(() => {
    narration++;
    delete speechStatus.dataset.unavailable;
    if (previewCrumb) {
      show(previewCrumb, previewTopic);
      document.title = `${say(previewTopic)} · ${say(Lab.UI.home)}`;
    }
    $('#atlas-toggles').setAttribute('aria-label', say(words.atlas));
    $('#lens-toggles').setAttribute('aria-label', say(words.photo));
    $('#landing-photo').alt = say(words.photoAlt);
    $('#basin-image').alt = say(words.mapAlt);
    refresh();
    renderLens();
    registerCurrentFeedback();
  });
  syncMotion();
})();
