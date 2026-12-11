(() => {
  'use strict';

  const pair = (en, zh) => ({ en, zh });
  const L = value => Lab.L(value);
  const $ = id => document.getElementById(id);
  const text = (id, value) => { $(id).textContent = L(value); };
  const format = (copy, value) => L(copy).replace('{value}', value);
  const joinCopy = parts => parts.join(Lab.lang === 'zh' ? '' : ' ');
  const stageCaption = stage => joinCopy([L(stage.title) + (Lab.lang === 'zh' ? '。' : '.'), L(stage.body)]);

  const tideStages = [
    { at: .02, title: pair('Water left behind', '低潮 · 水留在低处'),
      body: pair('At low tide, seawater from the last high tide still sits in a dip in the rock.', '低潮时，上一次涨潮带来的海水仍留在岩石凹处。') },
    { at: .14, title: pair('The sea rises', '涨潮 · 海面上升'),
      body: pair('As the tide rises, the sea moves up toward the rock rim.', '涨潮时，海面渐渐接近凹处的岩坎。') },
    { at: .38, title: pair('The sea crosses the rim', '海水漫过岩坎'),
      body: pair('Once the sea rises above the rim, the dip fills and joins the sea.', '海水一漫过岩坎，就灌满凹处。池水与外海连成一片。') },
    { at: .70, title: pair('The sea falls', '退潮 · 海面下降'),
      body: pair('The sea drops back toward the rim. The dip and the open sea are still connected.', '海面向岩坎回落。这时，凹处的水还和外海连在一起。') },
    { at: .93, title: pair('A pool remains', '低潮 · 潮池留下'),
      body: pair('The rock rim holds seawater in the dip. A tidepool remains.', '岩坎把海水留在凹处，形成一方潮池。') }
  ];
  const stops = {
    focus: { title: pair('Introduce the pool', '引出潮池'), stage: 0,
      body: pair('A tidepool forms when the falling tide leaves seawater in a dip in the rock.', '潮水退去时，留在岩石凹处的海水形成潮池。') },
    fill: { title: pair('Show how it fills', '说明怎样进水'), stage: 2,
      body: pair('As the tide rises, the sea moves up the shore. Seawater fills the dip once it covers the rock rim.', '涨潮时，海面沿着岩岸上升。海水漫过岩坎后，灌满岩石凹处。') },
    fall: { title: pair('Show what stays', '说明为什么留水'), stage: 3,
      body: pair('Later, the tide falls below the rim. Water in the dip stays behind because the rock blocks its way back.', '后来，海面退到岩坎以下。岩坎挡住了水的退路，凹处便存下一池水。') },
    close: { title: pair('Return to the pool', '结尾照应潮池'), stage: 4,
      body: pair('The sea has retreated. A pocket of seawater still covers the bottom of the dip.', '潮水退远了。岩石凹处的底部还存着一汪海水。') }
  };
  const modelOrder = ['focus', 'fill', 'fall', 'close'];
  const evidence = {
    rim: { body: pair('A rock rim sits between the dip and the open sea.', '岩坎隔在凹处和外海之间。'),
      note: pair('The rim detail draws attention to the barrier that traps seawater.', '岩坎这条细节，让读者留意挡住海水的那道坎。') },
    cover: { body: pair('At high tide, the sea can cover the rocky shore.', '高潮时，海水可以淹没这片岩岸。'),
      note: pair('The high-tide detail helps readers picture where the seawater comes from.', '高潮这条细节，能帮读者想象凹处的海水从哪儿来。') },
    dip: { body: pair('Water can remain in low spots after the tide retreats.', '潮水退去后，低洼处仍能存住水。'),
      note: pair('The low spots connect the shape of the shore to the water left behind.', '低洼处这条细节，把岩岸的形状和留下的水联系起来。') },
    crabs: { body: pair('Small crabs live in some Florida Keys tidepools.', '佛罗里达群岛的一些潮池里生活着小蟹。'),
      note: pair('The crabs shift attention from how the pool forms to what lives there.', '小蟹这条细节，把关注点从潮池怎样形成转向了池中生物。') },
    moon: { body: pair('The Moon helps cause ocean tides.', '月球是引起海洋潮汐的因素之一。'),
      note: pair('The Moon opens a bigger topic: what makes the sea rise and fall.', '月球这条细节，引出了另一个话题：海水为什么涨落。') }
  };
  const glassStages = [
    { title: pair('Water vapor', '水蒸气'),
      body: pair('Water vapor is invisible. The moving specks stand for water vapor in the air.', '空气中的水蒸气看不见。图中移动的小点表示水蒸气。') },
    { title: pair('Cooling air', '空气降温'),
      body: pair('Ice water chills the glass. The cold glass cools the air next to it.', '冰水使杯壁变冷，冷杯壁又使附近的空气降温。') },
    { title: pair('Liquid droplets', '液态水滴'),
      body: pair('When nearby air cools enough, some water vapor becomes liquid on the outside of the glass.', '杯外的空气冷却到一定程度时，部分水蒸气凝结成附在杯壁上的水滴。') }
  ];
  const revisions = [
    { action: pair('Name the source of the water', '说清水的来源'), lens: 0,
      before: pair('It comes from around the glass.', '它来自杯子周围。'),
      after: pair('Droplets on cold glass come from invisible water vapor in the air.', '冷杯壁上的水珠来自空气中看不见的水蒸气。'),
      clear: pair('The label names water vapor in the air as the source.', '展签说明了水来自空气中的水蒸气。'),
      unclear: pair('“It” leaves the source of the water unclear.', '“它”指代不清，读者看不出水从哪儿来。') },
    { action: pair('Connect cause and effect', '补上因果联系'), lens: 1,
      before: pair('The glass touches the air and then something changes.', '杯子碰到空气，后来有东西变了。'),
      after: pair('Because the glass is cold, it cools the nearby air.', '因为杯壁很冷，附近的空气也随之降温。'),
      clear: pair('The label explains that cold glass cools the nearby air.', '展签讲清了冷杯壁会使附近的空气降温。'),
      unclear: pair('“Then” shows timing. The cooling step is still missing.', '“后来”只交代先后，读者还不知道空气怎样冷却。') },
    { action: pair('Describe the change precisely', '准确写出变化'), lens: 2,
      before: pair('Amazing beads magically appear!', '神奇的水珠突然冒了出来！'),
      after: pair('When the air cools enough, some vapor condenses, or becomes liquid, on the glass.', '空气冷到一定程度时，部分水蒸气凝结，在杯壁上变成液态水滴。'),
      clear: pair('The label names the change and defines condensation in context.', '展签写出了变化，也顺势解释了什么是凝结。'),
      unclear: pair('“Magically” gives the writer’s reaction. A visitor still needs to know what changed.', '“神奇”写的是感受。访客还想知道发生了什么变化。') }
  ];
  const compareCaptions = [
    pair('Limestone shore in the Florida Keys.', '佛罗里达群岛的石灰岩海岸。'),
    pair('Look at the pool near the lower right. As the sea retreats, rock holds water in this shallow dip.', '留意照片右下方的潮池。潮水退去后，岩石把水留在浅凹处。')
  ];
  const mirrorCaptions = [
    pair('Tiny droplets cover the mirror. They scatter light and blur the reflection.', '细小的水滴布满了镜面。水滴使光线散开，倒影变得模糊。'),
    pair('Look along the wipe line. The clear side reflects the light. Tiny droplets still coat the foggy side.', '沿着擦过的边缘看。擦过的一侧映出了灯光，起雾的一侧还覆着细小水滴。'),
    pair('With the droplets wiped away, the overhead light has a crisp reflection.', '擦去水滴后，镜中映出了清晰的灯光。')
  ];
  const copy = {
    pause: pair('Pause tide', '暂停涨落'),
    play: pair('Play tide', '播放涨落过程'),
    next: pair('Next tide stage', '查看下一阶段'),
    progress: pair('{value}% through the cycle', '潮汐过程进度 {value}%'),
    up: pair('Move earlier', '向前移'),
    down: pair('Move later', '向后移'),
    target: pair('Adding to “{value}”', '添加至“{value}”'),
    moved: pair('“{value}” has moved on the panel. Compare the sentences on either side of it.', '“{value}”已经换了位置。读读它前后的句子。'),
    restored: pair('The panel shows the full example again.', '展板已恢复完整示例。'),
    removed: pair('That detail is off the panel. You can add it at any stop.', '这条细节已从展板取下。你可以把它加到任意一站。'),
    explore: pair('Try swapping two stops, or switch the fact on the selected stop.', '试着调换两站的位置，或换掉当前这一站的事实。'),
    fullCaption: pair('Cross section: the sea crosses the rim to fill the dip. The rim holds water after the sea falls.',
      '剖面图：涨潮时，海水越过岩坎，填满凹处。退潮后，岩坎把水留在凹处。'),
    tideSource: pair('Tidepool facts · NOAA Florida Keys National Marine Sanctuary', '潮池资料：NOAA 佛罗里达群岛国家海洋保护区'),
    editTitle: pair('Editor’s desk', '编辑台'),
    visitTitle: pair('Exhibit label', '展签'),
    visit: pair('Open visitor view', '切换到访客视角'),
    edit: pair('Back to editing', '返回编辑'),
    wipe: pair('{value}% of droplets wiped away', '已擦去 {value}% 的水滴'),
    saved: pair('Draft kept in this tab.', '草稿已保存在当前标签页。'),
    sessionOnly: pair('Draft kept while this page stays open.', '此页面保持打开时，草稿会保留。')
  };

  function bindHero(draw, motion, schedule) {
    const range = $('tide-range');
    const play = $('hero-play');
    const caption = $('hero-caption');
    const seaLabel = $('hero-exhibit').querySelector('.sea-callout');
    let phase = .02;
    let stage = -1;
    let running = !motion.matches;
    let waveTime = 0;
    const crossing = WritingScenes.rimCrossing;
    const cuts = [.09, crossing, .60, 1 - crossing];
    range.value = Math.round(phase * 100);

    function paintCaption(force = false) {
      const nextStage = cuts.filter(cut => phase >= cut).length;
      if (!force && nextStage === stage) return;
      stage = nextStage;
      text('hero-stage', tideStages[stage].title);
      text('hero-caption', tideStages[stage].body);
      $('hero-caption-band').dataset.readPara = JSON.stringify([stageCaption(tideStages[stage])]);
      caption.classList.remove('caption-beat');
      if (!motion.matches) requestAnimationFrame(() => caption.classList.add('caption-beat'));
    }
    function paintUI(force = false) {
      paintCaption(force);
      const label = format(copy.progress, range.value);
      $('tide-value').textContent = `${range.value}%`;
      range.setAttribute('aria-valuetext', label);
      text('hero-play', motion.matches ? copy.next : running ? copy.pause : copy.play);
    }
    function pauseTide() {
      running = false;
      paintUI();
    }
    range.addEventListener('focus', pauseTide);
    range.addEventListener('input', () => {
      running = false;
      phase = Number(range.value) / 100;
      paintUI();
      schedule();
    });
    play.addEventListener('click', () => {
      if (motion.matches) {
        phase = tideStages[(stage + 1) % tideStages.length].at;
        range.value = Math.round(phase * 100);
      } else {
        running = !running;
      }
      paintUI();
      schedule();
    });
    $('hero-listen').addEventListener('click', () => {
      pauseTide();
      Lab.speak(stageCaption(tideStages[stage]));
    });
    motion.addEventListener('change', () => {
      if (motion.matches) running = false;
      paintUI(true);
      schedule();
    });
    Lab.onLang(() => paintUI(true));
    return (dt, visible) => {
      if (running && visible) {
        phase = (phase + dt / 15) % 1;
        waveTime += dt;
        const progress = Math.round(phase * 100);
        if (progress !== Number(range.value)) {
          range.value = progress;
          $('tide-value').textContent = `${progress}%`;
          range.setAttribute('aria-valuetext', format(copy.progress, progress));
        }
        paintCaption();
      }
      draw(phase, motion.matches ? 0 : waveTime);
      if (visible) seaLabel.style.setProperty('--sea-label-y', `${WritingScenes.seaPercent(phase)}%`);
      return running && visible;
    };
  }

  function bindTour(draw, motion, schedule) {
    const routeList = $('tour-route');
    const evidenceBank = $('evidence-bank');
    const showCaption = $('tour-show-caption');
    const modelDetails = { fill: 'cover', fall: 'rim' };
    let order = modelOrder.slice();
    let selected = 'fill';
    let details = { ...modelDetails };
    let previewPhase = tideStages[2].at;
    let waveTime = 0;
    let previewTime = 0;
    let drag = null;
    let note = () => L(copy.explore);

    function routeCard(id, i) {
      return `<li class="route-card" data-stop="${id}">
        <button type="button" class="writing-button route-select" data-select="${id}" draggable="true" aria-pressed="${selected === id}" aria-controls="tour-stage tour-caption"><span class="route-number" aria-hidden="true">${i + 1}.</span><span>${L(stops[id].title)}</span></button>
        <button type="button" class="writing-button route-arrow" data-dir="-1" aria-label="${L(copy.up)}" ${i === 0 ? 'disabled' : ''}>↑</button>
        <button type="button" class="writing-button route-arrow" data-dir="1" aria-label="${L(copy.down)}" ${i === order.length - 1 ? 'disabled' : ''}>↓</button>
      </li>`;
    }
    function render() {
      const stage = tideStages[stops[selected].stage];
      text('tour-stage', stage.title);
      text('tour-caption', stage.body);
      $('tour-caption-band').dataset.readPara = JSON.stringify([stageCaption(stage)]);
      if ($('tour-feedback').textContent !== note()) $('tour-feedback').textContent = note();
      $('evidence-target').textContent = format(copy.target, L(stops[selected].title));
      routeList.innerHTML = order.map(routeCard).join('');
      evidenceBank.innerHTML = Object.entries(evidence).map(([key, card]) =>
        `<button type="button" class="writing-button" data-card="${key}" draggable="true" aria-pressed="${details[selected] === key}">${L(card.body)}</button>`).join('');
      const story = order.map(id => `<div class="story-part${selected === id ? ' is-current' : ''}"${selected === id ? ' aria-current="step"' : ''}>
        <p>${L(stops[id].body)}</p>${details[id] ? `<p class="story-detail">${L(evidence[details[id]].body)}</p>` : ''}</div>`).join('');
      $('tour-story').innerHTML = story + (showCaption.checked ? `<div class="story-credit">
        <p>${L(copy.fullCaption)}</p><a href="https://floridakeys.noaa.gov/education/tidepools.html">${L(copy.tideSource)}</a></div>` : '');
      schedule();
    }
    function selectStop(id, dir) {
      selected = id;
      previewTime = 0;
      render();
      const row = routeList.querySelector(`[data-stop="${id}"]`);
      const focus = dir && row.querySelector(`[data-dir="${dir}"]:enabled`);
      (focus || row.querySelector('[data-select]')).focus({ preventScroll: true });
    }
    function moveStop(id, index, dir) {
      const from = order.indexOf(id);
      if (index < 0 || index >= order.length || from === index) return;
      order.splice(from, 1);
      order.splice(index, 0, id);
      note = () => format(copy.moved, L(stops[id].title));
      selectStop(id, dir);
    }
    function addFact(stop, card, toggle = true) {
      selected = stop;
      if (toggle && details[stop] === card) {
        delete details[stop];
        note = () => L(copy.removed);
      } else {
        details[stop] = card;
        note = () => L(evidence[card].note);
      }
      render();
      const target = toggle ? evidenceBank.querySelector(`[data-card="${card}"]`) : routeList.querySelector(`[data-select="${stop}"]`);
      target.focus({ preventScroll: true });
    }
    routeList.addEventListener('click', event => {
      const route = event.target.closest('[data-stop]');
      const button = event.target.closest('button');
      if (!route || !button) return;
      const id = route.dataset.stop;
      if (button.dataset.dir) moveStop(id, order.indexOf(id) + Number(button.dataset.dir), button.dataset.dir);
      else {
        note = () => L(tideStages[stops[id].stage].body);
        selectStop(id);
      }
    });
    evidenceBank.addEventListener('click', event => {
      const card = event.target.closest('[data-card]');
      if (card) addFact(selected, card.dataset.card);
    });
    const clearDropTarget = () => routeList.querySelectorAll('.is-over').forEach(row => row.classList.remove('is-over'));
    $('tour-lab').addEventListener('dragstart', event => {
      const button = event.target.closest('[draggable="true"]');
      if (!button || !event.dataTransfer) return;
      drag = { stop: button.dataset.select, card: button.dataset.card };
      event.dataTransfer.setData('text/plain', button.textContent.trim());
      event.dataTransfer.effectAllowed = drag.stop ? 'move' : 'copy';
    });
    routeList.addEventListener('dragover', event => {
      const row = event.target.closest('[data-stop]');
      if (!drag || !row) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = drag.stop ? 'move' : 'copy';
      clearDropTarget();
      row.classList.add('is-over');
    });
    routeList.addEventListener('dragleave', event => {
      if (!routeList.contains(event.relatedTarget)) clearDropTarget();
    });
    routeList.addEventListener('drop', event => {
      const row = event.target.closest('[data-stop]');
      if (!drag || !row) return;
      event.preventDefault();
      const target = row.dataset.stop;
      const moving = drag;
      drag = null;
      clearDropTarget();
      if (moving.stop) moveStop(moving.stop, order.indexOf(target));
      else addFact(target, moving.card, false);
    });
    $('tour-lab').addEventListener('dragend', () => {
      drag = null;
      clearDropTarget();
    });
    $('tour-model').addEventListener('click', () => {
      order = modelOrder.slice();
      details = { ...modelDetails };
      selected = 'fill';
      previewTime = 0;
      showCaption.checked = true;
      note = () => L(copy.restored);
      render();
    });
    showCaption.addEventListener('change', render);
    Lab.onLang(render);

    return (dt, visible) => {
      const goal = tideStages[stops[selected].stage].at;
      const moving = Math.abs(goal - previewPhase) > .002;
      const animate = !motion.matches && visible;
      previewPhase = moving && animate
        ? previewPhase + (goal - previewPhase) * (1 - Math.exp(-dt * 8)) : goal;
      if (animate && (moving || previewTime < 3)) {
        waveTime += dt;
        previewTime += dt;
      }
      draw(previewPhase, motion.matches ? 0 : waveTime);
      return animate && (moving || previewTime < 3);
    };
  }

  function bindGlass(draw, motion, schedule) {
    const range = $('glass-range');
    const revisionButtons = $('revision-buttons');
    const enabled = revisions.map(() => false);
    let visitor = false;
    let amount = 2;
    let elapsed = 0;

    function paintStage() {
      const stage = glassStages[Number(range.value)];
      text('glass-value', stage.title);
      text('glass-caption', stage.body);
      range.setAttribute('aria-valuetext', L(stage.title));
    }
    function body() {
      return joinCopy(revisions.map((item, i) => L(enabled[i] ? item.after : item.before)));
    }
    function paintRevision() {
      $('editor-view').hidden = visitor;
      $('visitor-view').hidden = !visitor;
      $('view-toggle').setAttribute('aria-pressed', String(visitor));
      text('revision-title', visitor ? copy.visitTitle : copy.editTitle);
      text('view-toggle', visitor ? copy.edit : copy.visit);
      $('revision-label').textContent = body();
      $('visitor-notes').innerHTML = revisions.map((item, i) =>
        `<li>${L(enabled[i] ? item.clear : item.unclear)}</li>`).join('');
      revisionButtons.innerHTML = revisions.map((item, i) =>
        `<button type="button" class="writing-button" data-revision="${i}" aria-pressed="${enabled[i]}">${L(item.action)}</button>`).join('');
    }
    range.addEventListener('input', () => {
      elapsed = 0;
      paintStage();
      schedule();
    });
    revisionButtons.addEventListener('click', event => {
      const button = event.target.closest('[data-revision]');
      if (!button) return;
      const i = Number(button.dataset.revision);
      enabled[i] = !enabled[i];
      range.value = revisions[i].lens;
      elapsed = 0;
      paintStage();
      paintRevision();
      revisionButtons.querySelector(`[data-revision="${i}"]`).focus({ preventScroll: true });
      schedule();
    });
    $('view-toggle').addEventListener('click', () => {
      visitor = !visitor;
      paintRevision();
    });
    $('revision-listen').addEventListener('click', () => Lab.speak(body()));
    Lab.onLang(() => {
      paintStage();
      paintRevision();
    });
    return (dt, visible) => {
      const goal = Number(range.value);
      const inMotion = visible && !motion.matches;
      amount = inMotion && Math.abs(goal - amount) > .01
        ? amount + (goal - amount) * (1 - Math.exp(-dt * 8)) : goal;
      if (inMotion) elapsed = Math.min(elapsed + dt, 4.6);
      draw(amount, motion.matches ? 0 : elapsed);
      return inMotion && elapsed < 4.6;
    };
  }

  function bindFieldAndDraft() {
    let compare = 1;
    const place = $('caption-place');
    const process = $('caption-process');
    const wipe = $('mirror-range');
    const draft = $('original-draft');
    const listen = $('draft-listen');
    const draftKey = 'lab.explanatory-writing.drafts';
    let drafts = {};
    let draftSaved = false;
    try {
      drafts = JSON.parse(sessionStorage.getItem(draftKey)) || {};
      draftSaved = true;
    } catch {}

    const paintCompare = () => {
      text('photo-caption', compareCaptions[compare]);
      place.setAttribute('aria-pressed', String(compare === 0));
      process.setAttribute('aria-pressed', String(compare === 1));
      $('photo-marker').hidden = compare === 0;
    };
    for (const [index, button] of [place, process].entries()) {
      button.addEventListener('click', () => {
        compare = index;
        paintCompare();
      });
    }
    function paintMirror() {
      const value = Number(wipe.value);
      const caption = L(mirrorCaptions[value === 0 ? 0 : value === 100 ? 2 : 1]);
      const captionNode = $('mirror-caption');
      if (captionNode.dataset.caption !== caption) {
        captionNode.dataset.caption = caption;
        captionNode.textContent = caption;
      }
      wipe.closest('figure').style.setProperty('--wipe', `${value}%`);
      $('mirror-value').textContent = `${value}%`;
      wipe.setAttribute('aria-valuetext', format(copy.wipe, value));
    }
    wipe.addEventListener('input', paintMirror);

    function paintDraft() {
      listen.disabled = !draft.value.trim();
      const status = listen.disabled ? '' : L(draftSaved ? copy.saved : copy.sessionOnly);
      if ($('draft-status').textContent !== status) $('draft-status').textContent = status;
    }
    draft.addEventListener('input', () => {
      drafts[Lab.lang] = draft.value;
      try {
        sessionStorage.setItem(draftKey, JSON.stringify(drafts));
        draftSaved = true;
      } catch { draftSaved = false; }
      paintDraft();
    });
    listen.addEventListener('click', () => Lab.speak(draft.value.trim()));
    Lab.onLang(() => {
      paintCompare();
      paintMirror();
      draft.value = drafts[Lab.lang] || '';
      paintDraft();
    });
  }

  function bindPageLabels() {
    const attributes = [['data-zh-alt', 'alt'], ['data-zh-label', 'aria-label']];
    const localized = attributes.flatMap(([source, attribute]) =>
      Array.from(document.querySelectorAll(`[${source}]`), node => ({
        node, attribute, value: pair(node.getAttribute(attribute), node.getAttribute(source))
      })));
    const voice = document.querySelector('.lab-voice');
    const theme = document.querySelector('.lab-theme');
    const languages = document.querySelectorAll('.lab-lang [data-lang]');
    const home = document.querySelector('.lab-nav .home');
    const subject = document.querySelector('.lab-nav .crumb a');
    const duplicateStandard = document.querySelector('.lab-footer > p');
    if (duplicateStandard) duplicateStandard.hidden = true;
    Lab.onLang(() => {
      for (const { node, attribute, value } of localized) node.setAttribute(attribute, L(value));
      languages.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang)));
      home?.setAttribute('aria-label', L(Lab.UI.home));
      if (Lab.subject) subject?.setAttribute('aria-label', L(Lab.subject));
      for (const [button, label] of [[voice, L(pair('Read-aloud voice', '朗读声音'))], [theme, L(Lab.UI.theme)]]) {
        if (!button) continue;
        button.setAttribute('aria-label', label);
        button.title = label;
      }
    });
  }

  function bindQuiz() {
    const host = $('writing-quiz');
    Lab.quiz(host, quiz, { count: quiz.length, pool: quiz });
    const question = host.querySelector('.qtext');
    const feedback = host.querySelector('.feedback');
    const explanation = host.querySelector('.explain');
    question.tabIndex = -1;
    feedback.tabIndex = -1;
    explanation.id = 'writing-quiz-explanation';
    feedback.setAttribute('aria-describedby', explanation.id);
    host.addEventListener('click', event => {
      if (event.target.closest('.opt')) feedback.focus();
      if (event.target.closest('.qnext')) question.focus();
    });
  }

  const quiz = [
    { q: pair('Which sentence turns “How does a tidepool form?” into a focused explanation?', '围绕“潮池怎样形成”，哪一句最适合作为说明中心？'),
      options: [pair('The Moon is an interesting thing to study.', '月球是个有趣的研究对象。'),
        stops.focus.body, pair('There are different things on the shore.', '海岸上有各种各样的东西。')],
      answer: 1, explain: pair('This sentence answers the research question. Each later detail can support that answer.', '这句话直接回答了研究问题。后面的细节都可以围绕这个答案展开。') },
    { q: pair('Which fact best explains how water first enters the dip?', '哪条事实最能说明海水起初怎样进入凹处？'),
      options: [evidence.crabs.body, evidence.moon.body, pair('The rising sea can cross the rock rim.', '上涨的海水能漫过岩坎。')],
      answer: 2, explain: pair('Water crossing the rim explains how the dip fills. The other facts suit different questions.', '海水越过岩坎，解释了凹处怎样进水。另外两条事实适合回答别的问题。') },
    { q: pair('Which order helps a visitor follow the formation of a tidepool?', '按哪种顺序写，访客更容易读懂潮池形成的过程？'),
      options: [pair('Introduce the pool, show it fill, show the sea fall, return to the pool.', '引出潮池，说明海水进入、潮水退去，最后回到潮池。'),
        pair('Show the water left behind, then finish by introducing the topic.', '先写留下来的海水，最后才引出话题。'),
        pair('Jump from the crabs to the Moon, then mention the rock.', '从小螃蟹跳到月球，接着提到岩石。')],
      answer: 0, explain: pair('The opening sets the focus. The middle follows the process in time. The closing returns to the main idea.', '开头点明中心，中间按时间展开过程，结尾回扣说明中心。') },
    { q: pair('Which word best signals why water stays in the dip?', '哪个词最适合引出海水留在凹处的原因？'),
      options: [pair('Later', '后来'), pair('Because', '因为'), pair('For example', '例如')],
      answer: 1, explain: pair('“Because” introduces a reason. Here, the rim keeps water from flowing back out.', '“因为”引出原因。这里的原因是岩坎挡住了水的退路。') },
    { q: pair('Which caption makes the cross section more helpful?', '哪条图注最能帮助读者读懂岩岸剖面图？'),
      options: [pair('A lovely place for a weekend.', '周末的好去处。'), pair('A view of the shore.', '这里是海岸。'),
        pair('This rim holds water in the dip as the sea falls. Diagram based on NOAA tidepool information.', '退潮时，这道岩坎把海水留在凹处。图据 NOAA 潮池资料绘制。')],
      answer: 2, explain: pair('The caption points to a feature, explains its role, and credits the information source.', '图注指出图中的岩坎，说明它的作用，也标明了资料来源。') },
    { q: pair('Which begins an objective, clear cold-glass label for a new visitor?', '给初次参观的访客写冷杯展签，哪句开头清楚又客观？'),
      options: [pair('Drops form on cold glass when water vapor in nearby air becomes liquid.', '附近空气中的水蒸气凝结成液态水，在冷杯壁上形成水滴。'),
        pair('The fabulous glass makes the most amazing drops!', '这个了不起的杯子造出了最神奇的水珠！'),
        pair('It cools that, and there they are.', '它让那个变凉了，然后它们就出现了。')],
      answer: 0, explain: pair('It names the substance that changes and the result. Readers can follow both without guessing.', '这句话点明发生变化的物质，也交代了结果，读者无需猜测指代。') },
    { q: pair('A draft says “The mirror is cool. Then it looks foggy.” Which detail fills the causal gap?', '草稿写道：“镜面很凉，接着就起雾了。”哪条细节补上了缺失的因果关系？'),
      options: [pair('The mirror hangs from the wall.', '镜子挂在墙上。'),
        pair('Air near the mirror cools enough for some water vapor to condense into droplets.', '镜面附近的空气冷却到一定程度，部分水蒸气便凝结成小水滴。'),
        pair('Foggy mirrors look mysterious.', '起雾的镜子看起来很神秘。')],
      answer: 1, explain: pair('This explains the missing step. Cooling allows water vapor to become the droplets that fog the mirror.', '这条细节补上了缺失的步骤。空气降温，水蒸气才凝结成让镜面起雾的水滴。') },
    { q: pair('Which ending gives a foggy-mirror label a sense of closure?', '哪句结尾能让起雾镜面的展签收束得更完整？'),
      options: [pair('People also use mirrors to decorate rooms.', '人们也会用镜子装饰房间。'),
        pair('Water can also fall as rain.', '水也会以雨的形式落下。'),
        pair('That layer of tiny drops is what makes the mirror look foggy.', '正是这一层细小水滴，让镜面显得雾蒙蒙的。')],
      answer: 2, explain: pair('The final sentence returns to the main observation and links it to the process just explained.', '这句结尾回到开头的观察，并把它和刚刚解释的过程联系起来。') }
  ];

  Lab.ready(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const visible = [true, false, false];
    let frameId = 0;
    let previous = null;
    function schedule() {
      if (!frameId) frameId = requestAnimationFrame(frame);
    }
    const scenes = [
      bindHero(WritingScenes.tide($('hero-tide')), motion, schedule),
      bindTour(WritingScenes.tide($('tour-tide')), motion, schedule),
      bindGlass(WritingScenes.glass($('glass-scene')), motion, schedule)
    ];
    function frame(now) {
      frameId = 0;
      const dt = previous === null ? 1 / 60 : Math.min((now - previous) / 1000, .045);
      let animate = false;
      scenes.forEach((scene, index) => {
        animate = scene(dt, visible[index]) || animate;
      });
      previous = animate ? now : null;
      if (animate) schedule();
    }
    const elements = ['hero-tide', 'tour-tide', 'glass-scene'].map($);
    if (window.IntersectionObserver) {
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => { visible[elements.indexOf(entry.target)] = entry.isIntersecting; });
        schedule();
      });
      elements.forEach(element => observer.observe(element));
    } else {
      visible.fill(true);
    }
    motion.addEventListener('change', schedule);
    bindFieldAndDraft();
    bindPageLabels();
    bindQuiz();
    schedule();
  });

  function speechRows(words) {
    return words.map(word => [Lab.speechNorm(word), Lab.lang]);
  }
  Lab.readAll(() => {
    const staticCopy = Array.from(document.querySelectorAll(
      '.writing-hero :is([data-zh],[data-zh-html]), main :is([data-zh],[data-zh-html],[data-zh-placeholder])'
    ), node => {
      const { en, zh, enHtml, zhHtml, enPh, zhPlaceholder } = node.dataset;
      const raw = Lab.lang === 'zh' ? zh ?? zhHtml ?? zhPlaceholder : en ?? enHtml ?? enPh;
      return raw?.replace(/<[^>]+>/g, '');
    });
    const navigation = [...document.querySelectorAll('[data-nav]')].map(node =>
      Lab.lang === 'zh' ? node.dataset.navZh : node.dataset.nav);
    const dynamic = [
      ...Object.values(copy).filter(word => !L(word).includes('{value}')),
      ...tideStages.flatMap(stage => [stage.title, stage.body]),
      ...glassStages.flatMap(stage => [stage.title, stage.body]),
      ...Object.values(stops).flatMap(stop => [stop.title, stop.body]),
      ...Object.values(evidence).flatMap(card => [card.body, card.note]),
      ...revisions.flatMap(item => [item.action, item.before, item.after, item.clear, item.unclear]),
      ...compareCaptions,
      ...mirrorCaptions
    ].map(L);
    const targets = Object.values(stops).map(stop => format(copy.target, L(stop.title)));
    const moved = Object.values(stops).map(stop => format(copy.moved, L(stop.title)));
    const captions = tideStages.map(stageCaption);
    const labels = revisions.reduce((variants, item) => variants.flatMap(parts =>
      [item.before, item.after].map(line => [...parts, L(line)])), [[]]).map(joinCopy);
    const values = Array.from({ length: 101 }, (_, value) =>
      [`${value}%`, format(copy.progress, value), format(copy.wipe, value)]).flat();
    return speechRows([...staticCopy, ...navigation, ...dynamic, ...targets, ...moved, ...captions, ...labels, ...values].filter(Boolean));
  });
  if (Lab.collectAll) {
    const quizCount = quiz.length;
    const fillQuizText = (entry, key, value) => L(entry).replace('{t}', quizCount).replace(key, value);
    Lab.registerPool(() => speechRows([
      ...quiz.flatMap(item => [
        L(item.q), ...item.options.map(L), L(item.explain), L(Lab.UI.wrong) + L(item.options[item.answer])
      ]),
      L(Lab.UI.right), L(Lab.UI.nextQ), L(Lab.UI.again),
      ...quiz.map((_, index) => fillQuizText(Lab.UI.q, '{n}', index + 1)),
      ...Array.from({ length: quizCount + 1 }, (_, score) => fillQuizText(Lab.UI.done, '{s}', score))
    ]));
  }
})();
