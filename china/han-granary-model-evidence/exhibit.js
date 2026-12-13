(() => {
  const { $, $$, L } = Lab;
  const b = (en, zh) => ({en, zh});
  const words = {
    photo: b('Front view. Select a label to trace a detail in gold.', '正面照。选一个标记，金线会标出这个细节。'),
    outline: b('This outline follows the front photograph.', '描线图依照正面照片绘制。'),
    overhead: b('The museum records a diameter of 21 centimeters. The smaller circles are approximate.', '馆方记录的直径是 21 厘米。图中小圆的大小是示意的。'),
    missing: b('The outline shows the main features while the photograph is unavailable.', '照片暂时无法显示。描线图标出了主要部位。'),
    fit: b('Each view is enlarged to show its details.', '两张图各自放大，便于看清细节。'),
    same: b('The displayed heights follow the measurements in the museum records.', '两件陶模型按馆藏记录中的高度同比例显示。'),
    compare: b('Compare the granary’s round body with the watchtower’s open balconies.', '比一比陶仓的圆筒形仓身和望楼外伸的平台。'),
    pin: b('Pin to the label', '贴到展签上'),
    remove: b('Remove pin', '取下展签'),
    empty: b('Pick a detail and pin it to make a label.', '先选一处细节，再把它贴到展签上。'),
    pause: b('Pause', '暂停'),
    resume: b('Resume', '继续播放'),
    start: b('The sack starts on the ground outside.', '粮袋从仓外的地面出发。'),
    ramp: b('The sack climbs the ramp toward the door.', '粮袋沿坡道向仓门移动。'),
    flat: b('The sack crosses level ground to the door.', '粮袋沿平地移到仓门前。'),
    raisedDoor: b('The ramp ends at the door, level with the raised floor.', '坡道的顶端接到仓门，与仓底齐平。'),
    groundDoor: b('The door and the ground are at the same level.', '仓门底部与地面齐平。'),
    crossing: b('The sack passes through the door toward the grain bin.', '粮袋穿过仓门，移向储粮箱。'),
    inside: b('The sack reaches the grain bin inside.', '粮袋到了仓内的储粮箱旁。'),
    ground: b('Ground', '地面'),
    door: b('Door', '仓门'),
    store: b('Inside', '仓内')
  };
  const clue = (name, seen, use, limit) => ({name, seen, use, limit});
  const clues = {
    granary: [
      clue(b('Top rim', '仓顶圆口'),
        b('A round rim rises above the roof. A narrow dark area lies inside it.', '屋顶上有一圈凸起的圆边。边内可见一道暗处。'),
        b('The rim may mark an opening for putting in grain.', '这个圆口可能代表进粮口。'),
        b('This view leaves the lid and the way people loaded grain uncertain.', '这张照片无法确定有没有盖子，也看不出进粮的方法。')),
      clue(b('Roof edge', '伸出的屋檐'),
        b('Fine tile lines run down the glazed roof. The eave extends past the wall.', '釉面上可见细细的瓦纹。屋檐伸出了仓壁。'),
        b('A wide eave could send rainwater past the wall.', '宽檐可能让雨水落在仓壁外侧。'),
        b('The potter shaped these tile lines in clay. The full-size roof material is unknown.', '陶工用陶土做出瓦纹。真实仓顶用什么材料，还有待查证。')),
      clue(b('Feet', '仓底短脚'),
        b('Two short feet are visible below the round body, with a gap between them.', '圆筒形仓身下方可见两只短脚，中间留有空隙。'),
        b('A raised floor may have kept grain farther from damp ground.', '架高仓底，可能让粮食离潮湿的地面远一些。'),
        b('The photo shows the gap on the model. We need other evidence for the real floor height.', '照片能看出模型的空隙。要知道真实仓底有多高，还需要别的证据。'))
    ],
    watchtower: [
      clue(b('Upper balcony', '上层平台'),
        b('Clay figures stand on a platform outside an upper opening.', '上层开口外有一处平台，台上有陶人像。'),
        b('A platform high up could give people a wider view of the area.', '高处的平台可能便于人们看清周围。'),
        b('The figures show positions on the model. The workers’ duties need other evidence.', '陶人像显示了站立的位置。要了解楼上人员的职责，还需要别的证据。')),
      clue(b('Wall opening', '楼壁开口'),
        b('A rectangular opening meets the middle balcony.', '楼壁上有一个长方形开口，开口通向中间的平台。'),
        b('An opening here could let someone step onto the balcony.', '人可能经这个开口走到平台上。'),
        b('The opening gives no clear view of the route between floors.', '从这个开口看不清楼层之间怎样通行。')),
      clue(b('Court entrance', '院墙入口'),
        b('A rectangular opening reaches the bottom of the front court wall.', '前院的墙上有一处开口，一直开到墙脚。'),
        b('People may have passed through this entrance to reach the court.', '人们可能经这个入口进入前院。'),
        b('The opening suggests a route. The photo cannot tell us what people carried.', '这个开口提示了通行路线。照片看不出人们带了什么。'))
    ]
  };

  const exhibit = $('#artifact-figure');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const objectButtons = $$('button[data-object]', exhibit);
  const detailButtons = $$('button[data-clue]', exhibit);
  const layerButtons = $$('button[data-layer]', exhibit);
  const scaleButtons = $$('button[data-scale]', exhibit);
  const pinButton = $('#pin-clue');
  const objects = Object.keys(clues);
  const objectNames = Object.fromEntries(objects.map(object => {
    const heading = $(`#${object}-record h3`);
    return [object, b(heading.dataset.en ?? heading.textContent, heading.dataset.zh)];
  }));
  const selection = {granary: 1, watchtower: 1};
  let pinned = null;
  $$('[data-trace]', exhibit).forEach(trace => trace.setAttribute('pathLength', '1'));

  function clips(value) {
    const text = L(value);
    return Lab.readMax && Lab.paragraphClips && text.length > Lab.readMax(Lab.lang)
      ? Lab.paragraphClips(text, Lab.lang) : [text];
  }
  function readable(el, value) {
    const parts = JSON.stringify(clips(value));
    if (el.dataset.readPara !== parts) el.dataset.readPara = parts;
  }
  function put(el, value) {
    if (typeof el === 'string') el = $(el);
    const text = L(value);
    if ((Lab.mixText ? Lab.mixText(el) : el.textContent) !== text) el.textContent = text;
    if (el.matches('button') && el.getAttribute('aria-label') !== text) el.setAttribute('aria-label', text);
    readable(el, value);
  }
  function pressed(button, active) {
    const value = String(active);
    if (button.getAttribute('aria-pressed') !== value) button.setAttribute('aria-pressed', value);
  }
  function renderLabels() {
    $('#inference-card').hidden = !pinned;
    $('#pinned-source').hidden = !pinned;
    const detail = pinned && clues[pinned.object][pinned.index];
    put('#catalogue-label', detail ? detail.seen : words.empty);
    if (detail) {
      put('#pinned-source', objectNames[pinned.object]);
      put('#function-label', detail.use);
      put('#limit-label', detail.limit);
    }
  }
  function renderExhibit(animate = false) {
    const {view, layer, scale} = exhibit.dataset;
    const comparing = view === 'both';
    const visibleObjects = comparing ? objects : [view];
    const detail = !comparing && clues[view][selection[view]];
    const detailGroup = $('#clue-buttons');
    detailGroup.hidden = comparing;
    if (!comparing) {
      const plate = $(`#${view}-artifact .artifact-plate`);
      if (detailGroup.parentElement !== plate) plate.append(detailGroup);
    }
    $('#scale-buttons').hidden = !comparing;
    $('#clue-title').hidden = comparing;
    $('#clue-observation').hidden = comparing;
    $('#comparison-note').hidden = !comparing;
    objectButtons.forEach(button => pressed(button, button.dataset.object === view));
    layerButtons.forEach(button => {
      const mode = button.dataset.layer;
      button.hidden = mode === 'overhead' && view !== 'granary';
      pressed(button, mode === layer);
    });
    scaleButtons.forEach(button => pressed(button, button.dataset.scale === scale));
    objects.forEach(object => {
      const artifact = $(`#${object}-artifact`);
      artifact.hidden = !visibleObjects.includes(object);
      $(`#${object}-record`).hidden = artifact.hidden;
      const plate = $('.artifact-plate', artifact);
      const img = $('img', plate);
      img.alt = L(b(img.dataset.altEn, img.dataset.altZh));
      img.setAttribute('aria-hidden', String(layer !== 'photo' || plate.classList.contains('photo-missing')));
      $$('[data-trace]', artifact).forEach(trace => {
        const current = Number(trace.dataset.trace) === selection[object];
        trace.classList.toggle('is-current', current);
        if (animate && current && object === view && !reduced.matches) {
          trace.getAnimations().forEach(animation => animation.cancel());
          trace.animate([{strokeDashoffset: 1}, {strokeDashoffset: 0}], {duration: 950, easing: 'ease-out'});
        }
      });
    });
    let caption = comparing ? words[scale] : words.photo;
    if (layer === 'outline' && !comparing) caption = words.outline;
    if (layer === 'overhead') caption = words.overhead;
    if (layer === 'photo' && visibleObjects.some(object => $(`#${object}-artifact .photo-missing`))) {
      caption = words.missing;
    }
    put('#view-caption', caption);
    if (comparing) {
      put('#comparison-note', words.compare);
    } else {
      detailButtons.forEach((button, index) => {
        put(button, clues[view][index].name);
        pressed(button, index === selection[view]);
      });
      put('#clue-title', detail.name);
      put('#clue-observation', detail.seen);
    }
    const selectedIsPinned = !!pinned && pinned.object === view && pinned.index === selection[view];
    pinButton.hidden = comparing;
    pressed(pinButton, selectedIsPinned);
    put(pinButton, selectedIsPinned ? words.remove : words.pin);
    renderLabels();
  }

  [objectButtons, layerButtons, scaleButtons].flat().forEach(button => {
    button.addEventListener('click', () => {
      const {object, layer, scale} = button.dataset;
      if (object) {
        exhibit.dataset.view = object;
        if (object !== 'granary' && exhibit.dataset.layer === 'overhead') exhibit.dataset.layer = 'photo';
      }
      if (layer) {
        exhibit.dataset.layer = layer;
        if (layer === 'overhead' && selection.granary === 2) selection.granary = 1;
      }
      if (scale) exhibit.dataset.scale = scale;
      renderExhibit(true);
    });
  });
  detailButtons.forEach(button => button.addEventListener('click', () => {
    const index = Number(button.dataset.clue);
    if (index === 2 && exhibit.dataset.layer === 'overhead') exhibit.dataset.layer = 'photo';
    selection[exhibit.dataset.view] = index;
    renderExhibit(true);
  }));
  pinButton.addEventListener('click', () => {
    const object = exhibit.dataset.view;
    const index = selection[object];
    pinned = pinned?.object === object && pinned.index === index ? null : {object, index};
    renderExhibit();
  });
  $('#reset-exhibit').addEventListener('click', () => {
    Object.assign(exhibit.dataset, {view: 'granary', layer: 'photo', scale: 'fit'});
    Object.assign(selection, {granary: 1, watchtower: 1});
    pinned = null;
    renderExhibit(true);
  });
  $$('.artifact-plate img').forEach(img => {
    const missing = () => {
      img.parentElement.classList.add('photo-missing');
      if (document.readyState !== 'loading') renderExhibit();
    };
    img.addEventListener('error', missing);
    if (img.complete && !img.naturalWidth) img.parentElement.classList.add('photo-missing');
  });

  const route = $('#route');
  const stage = $('.route-stage', route);
  const drawing = $('.route-drawing', stage);
  const sack = $('#route-sack');
  const slider = $('#sack-route');
  const position = $('#route-position');
  const gap = $('#clearance-value');
  const routeStatus = $('#route-status');
  const profileLine = $('#profile-line');
  const profileCursor = $('#profile-cursor');
  const stopButtons = $$('[data-stop]', route);
  const floorButtons = $$('[data-floor]', route);
  const pauseButton = $('#pause-route');
  const doorStep = 53;
  const duration = 4200;
  const startX = 103, rampX = 142, doorX = 276, endX = 421;
  const lift = 46, floorMeters = 0.60;
  const rampStep = doorStep * (rampX - startX) / (doorX - startX);
  let raised = true, progress = 0, elapsed = 0, frame = 0, paused = false, interacted = false;
  let drag = null;
  let drawnFloor = null;

  function liveNumber(el, shown, spoken) {
    if (el.textContent !== shown) el.textContent = shown;
    const parts = JSON.stringify([spoken]);
    if (el.dataset.readPara !== parts) el.dataset.readPara = parts;
  }
  function renderFloor() {
    drawnFloor = raised;
    $('#route-building').setAttribute('transform', `translate(0 ${raised ? 0 : lift})`);
    $$('#route-feet, #route-gap, #route-ramp').forEach(part => {
      part.style.display = raised ? '' : 'none';
    });
    $('#route-path').setAttribute('d', raised
      ? `M${startX} 282H${rampX}L${doorX} ${282 - lift}H${endX}`
      : `M${startX} 282H${endX}`);
    profileLine.setAttribute('d', raised ? `M0 47H${rampStep}L${doorStep} 9H100` : 'M0 47H100');
    floorButtons.forEach(button => pressed(button, (button.dataset.floor === 'raised') === raised));
  }
  function renderRoute() {
    if (drawnFloor !== raised) renderFloor();
    const x = progress <= doorStep
      ? startX + (doorX - startX) * progress / doorStep
      : doorX + (endX - doorX) * (progress - doorStep) / (100 - doorStep);
    const rise = raised ? Math.min(1, Math.max(0, (x - rampX) / (doorX - rampX))) : 0;
    const y = 282 - lift * rise - 11;
    sack.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
    profileCursor.setAttribute('d', `M${progress.toFixed(2)} ${(47 - 38 * rise).toFixed(2)}h0`);
    const percent = Math.round(progress);
    const at = progress === 0 ? 'start' : progress === 100 ? 'inside'
      : progress === doorStep ? (raised ? 'raisedDoor' : 'groundDoor')
      : progress > doorStep ? 'crossing' : rise > 0 ? 'ramp' : 'flat';
    const stop = percent === 0 ? words.ground : percent === doorStep ? words.door
      : percent === 100 ? words.store : words[at];
    if (Number(slider.value) !== percent) slider.value = percent;
    const where = L(stop);
    const valueText = Lab.lang === 'zh'
      ? `${where.endsWith('。') ? where : where + '，'}百分之${percent}`
      : `${where.endsWith('.') ? where : where + ','} ${percent} percent`;
    if (slider.getAttribute('aria-valuetext') !== valueText) slider.setAttribute('aria-valuetext', valueText);
    liveNumber(position, `${percent}%`, Lab.lang === 'zh' ? `百分之${percent}` : `${percent} percent`);
    if (routeStatus.dataset.state !== at || routeStatus.lang !== Lab.lang) {
      routeStatus.dataset.state = at;
      routeStatus.lang = Lab.lang;
      put(routeStatus, words[at]);
    }
    stopButtons.forEach(button => pressed(button, Number(button.dataset.stop) === progress));
    const disabled = String(!frame && !paused);
    if (pauseButton.getAttribute('aria-disabled') !== disabled) pauseButton.setAttribute('aria-disabled', disabled);
    const pauseText = paused ? words.resume : words.pause;
    if (pauseButton.getAttribute('aria-label') !== L(pauseText)) put(pauseButton, pauseText);
  }
  function renderUnits() {
    for (const [el, meters] of [[gap, raised ? floorMeters : 0], [$('#profile-rise'), floorMeters], [$('#profile-zero'), 0]]) {
      const number = meters ? meters.toFixed(2) : '0';
      liveNumber(el, L(b(`${number} m`, `${number} 米`)), L(b(`${number} meters`, `${number} 米`)));
    }
  }
  function stopRoute(hold = false) {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    paused = hold;
  }
  function playRoute(restart) {
    stopRoute();
    if (restart) elapsed = progress = 0;
    let last = null;
    const tick = now => {
      if (last !== null) elapsed = Math.min(duration, elapsed + now - last);
      last = now;
      const fraction = elapsed / duration;
      progress = reduced.matches
        ? Math.max(progress, fraction === 1 ? 100 : fraction >= doorStep / 100 ? doorStep : 0)
        : 100 * fraction;
      frame = fraction < 1 ? requestAnimationFrame(tick) : 0;
      renderRoute();
    };
    frame = requestAnimationFrame(tick);
    renderRoute();
  }
  function seek(value) {
    interacted = true;
    stopRoute();
    progress = value;
    elapsed = duration * value / 100;
    renderRoute();
  }
  function beginDrag(event) {
    if (!event.isPrimary || event.button !== 0 || drag) return;
    const target = event.currentTarget;
    drag = {id: event.pointerId, target, progress, elapsed, paused, playing: Boolean(frame), interacted};
    stopRoute();
    if (target === stage) {
      event.preventDefault();
      stage.setPointerCapture(event.pointerId);
      moveSack(event);
    }
  }
  function moveSack(event) {
    if (drag?.id !== event.pointerId || drag.target !== stage) return;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(drawing.getScreenCTM().inverse());
    const value = point.x <= doorX ? doorStep * (point.x - startX) / (doorX - startX)
      : doorStep + (100 - doorStep) * (point.x - doorX) / (endX - doorX);
    seek(Math.round(Math.max(0, Math.min(100, value))));
  }
  function endDrag(event, cancel) {
    if (drag?.id !== event.pointerId) return;
    if (!cancel) moveSack(event);
    const before = drag;
    drag = null;
    if (!cancel) return;
    progress = before.progress;
    elapsed = before.elapsed;
    paused = before.paused;
    interacted = before.interacted;
    if (before.playing) playRoute(false);
    else renderRoute();
  }
  [slider, stage].forEach(target => target.addEventListener('pointerdown', beginDrag));
  window.addEventListener('pointermove', moveSack);
  window.addEventListener('pointerup', event => endDrag(event, false));
  window.addEventListener('pointercancel', event => endDrag(event, true));
  window.addEventListener('lostpointercapture', event => {
    if (event.target === drag?.target) endDrag(event, true);
  });
  slider.addEventListener('input', () => seek(Number(slider.value)));
  stopButtons.forEach(button => button.addEventListener('click', () => seek(Number(button.dataset.stop))));
  floorButtons.forEach(button => button.addEventListener('click', () => {
    interacted = true;
    raised = button.dataset.floor === 'raised';
    renderRoute();
    renderUnits();
  }));
  $('#replay-route').addEventListener('click', () => {
    interacted = true;
    playRoute(true);
  });
  pauseButton.addEventListener('click', () => {
    if (!frame && !paused) return;
    if (paused) playRoute(false);
    else {
      stopRoute(true);
      renderRoute();
    }
  });
  $('#reset-route').addEventListener('click', () => {
    raised = true;
    seek(0);
    renderUnits();
  });
  const watchRoute = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      if (!interacted && !drag && !reduced.matches) playRoute(true);
      watchRoute.disconnect();
    }
  }, {threshold: .3});
  watchRoute.observe(stage);
  reduced.addEventListener('change', () => {
    if (frame) stopRoute(true);
    $$('[data-trace]', exhibit).forEach(trace => trace.getAnimations().forEach(animation => animation.cancel()));
    renderRoute();
  });

  const question = (q, options, answer, explain) => ({q, options, answer, explain});
  const quiz = [
    question(b('What kind of object is the clay granary?', '这件陶仓属于哪一类文物？'),
      [b('A burial model', '随葬模型'), b('A full-size granary', '真实大小的粮仓'), b('A farming tool', '农具')], 0,
      b('The clay granary is a small building made as a burial object.', '陶仓是随葬的小型建筑模型。')),
    question(b('Which statement describes a feature you can see on the granary?', '哪一项描述了陶仓上看得见的细节？'),
      [b('Grain was loaded once a day.', '每天进粮一次。'), b('People climbed steps inside.', '人们从仓内的台阶上去。'), b('Short feet sit beneath the round body.', '圆筒形仓身下有短脚。')], 2,
      b('The photograph shows the feet. It leaves the loading routine and interior route uncertain.', '照片上可见短脚。进粮次数和仓内的路线还有待查证。')),
    question(b('What is one reasonable inference from the short feet?', '从仓底的短脚可以作出哪一种合理的推断？'),
      [b('Raising the floor may keep it clear of damp ground.', '架高仓底可能让它离开潮湿的地面。'), b('The building was exactly 0.60 meters above ground.', '真实的仓底离地正好 0.60 米。'), b('Only millet was stored inside.', '里面只存放小米。')], 0,
      b('The feet may have kept the floor dry. The photo gives no full-size measurements.', '短脚可能让仓底保持干燥。实际离地高度还需要别的证据。')),
    question(b('What detail is visible on the watchtower?', '望楼照片中可以看到哪一处细节？'),
      [b('A round, closed wall with short feet', '带短脚的圆筒形仓壁'), b('Figures on an upper balcony', '上层平台上的陶人像'), b('A sloping ramp for grain sacks', '运粮袋用的坡道')], 1,
      b('The watchtower model has figures on an upper balcony. The ramp appears in the teaching drawing.', '望楼模型的上层平台上有陶人像。坡道出现在教学示意图中。')),
    question(b('What does the measurement of 30.8 centimeters describe?', '30.8 厘米量的是什么？'),
      [b('The height of the full-size granary', '真实粮仓的高度'), b('The depth of the grain inside', '仓内谷物的深度'), b('The height of the clay granary in the collection', '馆藏陶仓的高度')], 2,
      b('The museum measured the clay object. Estimating building height also requires a known scale or other evidence.', '馆方测量的是陶仓。要估算真实建筑的高度，还需要知道比例或找到别的证据。')),
    question(b('Which feature did the designer add to the teaching model?', '哪一部分是教学示意图里加进去的？'),
      [b('The recorded height of the artifact', '馆方记录的文物高度'), b('The ramp leading to the door', '通向仓门的坡道'), b('The short feet in the photograph', '照片中看得见的短脚')], 1,
      b('The drawing shows a ramp as one way to reach a raised door.', '示意图用坡道连接地面和架高的仓门。')),
    question(b('Which evidence would best help estimate the size of a Han granary?', '哪一类证据最有助于估算汉代粮仓的大小？'),
      [b('Measurements of a granary foundation from the period', '同一时期的粮仓遗址地基尺寸'), b('The color of the clay glaze', '陶器釉面的颜色'), b('The height of the watchtower model', '陶望楼模型的高度')], 0,
      b('A measured foundation gives evidence about the size of a full-size building.', '实测的地基尺寸能为判断真实建筑的大小提供线索。'))
  ];

  $$('.granary-sr').forEach(el => el.setAttribute('data-noread', ''));
  const staticNodes = $$('header.granary-hero [data-zh], .granary-lesson [data-zh]:not([data-noread])');
  const staticText = staticNodes.map(el => b(el.dataset.en ?? el.textContent, el.dataset.zh));
  const dynamicText = [...Object.values(words), ...Object.values(clues).flatMap(items =>
    items.flatMap(detail => Object.values(detail)))];
  const rows = texts => texts.flatMap(value => clips(value).map(text => [text, Lab.lang]));
  const wrong = b('Not quite. Answer:', '不对，正确答案：');
  const nextQuestion = b('Next question', '下一题');
  const correct = b('Correct!', '答对了！');
  const again = b('Play again', '再来一轮');
  Lab.readAll(() => rows([...staticText, ...dynamicText, wrong, correct, nextQuestion, again]));
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(() => rows(quiz.flatMap(item => [item.q, ...item.options, item.explain])));
  }

  Lab.ready(() => {
    const host = $('#granary-quiz');
    Lab.quiz(host, quiz, {count: quiz.length, pool: quiz});
    const unfinishedLink = $('.lab-footer a.next[href^="census-mobility-categories.html"]');
    if (unfinishedLink) unfinishedLink.hidden = true;
    const prompt = $('.qtext', host);
    const feedback = $('.feedback', host);
    const explanation = $('.explain', host);
    const next = $('.qnext', host);
    const counter = document.createElement('p');
    counter.className = 'granary-quiz-counter';
    counter.setAttribute('data-read-live', '');
    prompt.before(counter);
    prompt.tabIndex = explanation.tabIndex = -1;
    feedback.setAttribute('role', 'status');
    const readQuiz = () => {
      const result = Lab.mixText ? Lab.mixText(feedback) : feedback.textContent;
      const wrongPrefix = L(Lab.UI.wrong);
      if (result.startsWith(wrongPrefix)) {
        feedback.dataset.readPara = JSON.stringify([...clips(wrong), ...clips(result.slice(wrongPrefix.length))]);
      } else if (result) readable(feedback, correct);
      else delete feedback.dataset.readPara;
      const summary = $('[data-noread]', prompt);
      const done = !$('.opt', host);
      readable(next, done ? again : nextQuestion);
      counter.hidden = done;
      prompt.toggleAttribute('data-read-live', done);
      if (done && summary) {
        summary.removeAttribute('data-noread');
        readable(prompt, summary.textContent.replace(/^🎉\s*/, ''));
      } else if (summary) {
        put(counter, summary.textContent);
        summary.remove();
        delete prompt.dataset.readPara;
      }
    };
    host.addEventListener('click', event => {
      readQuiz();
      if (event.target.closest('.opt')) explanation.focus();
      if (event.target === next) prompt.focus();
    });
    Lab.onLang(() => {
      staticNodes.forEach((el, i) => {
        const value = staticText[i];
        readable(el, value);
        if (el.matches('button')) el.setAttribute('aria-label', L(value));
      });
      renderExhibit();
      renderRoute();
      renderUnits();
      readQuiz();
    });
    renderExhibit(true);
  });
})();
