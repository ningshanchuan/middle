(() => {
  'use strict';

  const B = (en, zh) => ({en, zh});
  const story = {
    arm: {
      title: B('On his arm', '落到手臂上'),
      caption: B('At the old house, a white pigeon drops onto an outstretched arm.', '老屋后院，一只白鸽飞落到伸出的手臂上。'),
      summary: B('The birds used to peer from the box. One morning, one lands on his arm. The other hops down from his shoulder. Their claws prick his skin as they peck corn.', '起初，白鸽从纸箱洞口探头张望。一天早晨，一只飞到他手臂上，另一只也从肩头跳过来。它们啄着玉米，爪子扎得他又痒又疼。'),
      quote: B('“it seemed”', '“似乎”'),
      action: B('He lets the pigeons stay on his arm.', '“我”让白鸽留在手臂上。'),
      comment: B('He takes their approach as a sign of trust.', '“我”把白鸽的靠近看成信赖。'),
      actionClip: B('Action · Lets the birds stay on his arm', '动作 · 没抖掉白鸽'),
      phraseClip: B('Phrase · “it seemed”', '字词 · “似乎”')
    },
    nest: {
      title: B('Inside the nest box', '探看纸箱里的幼鸽'),
      caption: B('Two young pigeons huddle together in the cardboard box.', '两只幼鸽紧紧挨在一起，待在纸箱里。'),
      summary: B('He brings a ladder and looks into the box. He sees bare wings and large beaks. The chicks make him eager to see them grow.', '“我”搬来木梯，看见幼鸽的翅膀光秃秃的，嘴很大。看过以后，他更盼着它们长大。'),
      quote: B('“looked forward even more eagerly”', '“更急切地期盼”'),
      action: B('He brings a ladder to see the young birds.', '“我”搬来木梯看幼鸽。'),
      comment: B('Seeing the chicks makes him more eager to watch them grow.', '看到初生的幼鸽，“我”更盼着它们长大。'),
      actionClip: B('Action · Brings a ladder', '动作 · 搬来木梯'),
      phraseClip: B('Phrase · “looked forward even more eagerly”', '字词 · “更急切地期盼”')
    },
    sky: {
      title: B('Over the river', '飞过河川'),
      caption: B('Four white pigeons wheel over a river near the White Deer Plain in the evening light.', '夕阳下，四只白鸽飞过白鹿原附近的河川。'),
      summary: B('Trees block his view from the lane. He walks up the slope and sees four white pigeons fly above the river and wheat fields.', '村巷里的树遮住了视线。“我”走上原坡，看见四只白鸽飞过河流和麦田。'),
      quote: B('“In that moment, the white pigeons were the whole world to me.”', '“这一刻，世界对我来说就是白鸽”'),
      action: B('He walks up the slope to watch all four pigeons.', '“我”走上原坡，望着四只白鸽飞翔。'),
      comment: B('He watches the birds fly over the fields. He says this is his favorite season at home.', '“我”望着白鸽飞过田野。对他来说，这是家乡最迷人的季节。'),
      actionClip: B('Action · Walks up the slope', '动作 · 走上原坡'),
      phraseClip: B('Phrase · “In that moment”', '字词 · “这一刻”')
    }
  };
  const chronology = ['arm', 'nest', 'sky'];
  const layouts = {
    'arm-nest-sky': B('This order follows the essay. The pigeons feed from his hand before the chicks hatch.', '这个顺序和课文一致。先写白鸽飞到手臂上啄食，后写幼鸽出壳。'),
    'arm-sky-nest': B('The birds come close first. Readers see the grown chicks fly before they see them in the box.', '先写白鸽靠近。读者先看到幼鸽长大后飞翔，再读到它们刚出壳时的样子。'),
    'nest-arm-sky': B('Readers meet the chicks first. They then go back to the adults’ first landing on his arm.', '先写幼鸽。接着回到老鸽第一次飞到“我”手臂上的场景。'),
    'nest-sky-arm': B('Readers see the chicks grow up and fly. The first landing on his arm comes last in this telling.', '读者先看到幼鸽长大并起飞。这次把老鸽初次飞到“我”手臂上的场景放在末尾。'),
    'sky-arm-nest': B('Readers see all four birds fly first. They then learn how the adults came close, before the chicks hatched.', '先写四鸽同飞，再回头写老鸽怎样靠近“我”。之后才写刚出壳的幼鸽。'),
    'sky-nest-arm': B('Readers see all four birds fly first. Each scene then takes them farther back in time.', '先写四鸽同飞，再写刚出壳的幼鸽。最后回到老鸽初次飞到手臂上的场景。')
  };
  const pairs = {
    'arm-nest': {
      note: B('Compare what makes him stay still in the first scene with what makes him climb in the next.', '对照两幕里“我”的举动。一处是忍住不动，一处是搬来木梯。'),
      example: B('He lets the birds stay despite the sting of their claws. He reads their approach as trust. Later he brings a ladder to see the chicks. The words “looked forward even more eagerly” show how much he wants to see them grow.', '白鸽的爪子扎得“我”有点疼，他还是让它们留在手臂上。他把白鸽的靠近看成信赖。后来，他搬来木梯看幼鸽。“更急切地期盼”写出他盼幼鸽长大的心情。')
    },
    'arm-sky': {
      note: B('Compare how he responds to the birds landing on his arm and flying over the fields.', '对照“我”在两幕中的反应。一幕写白鸽落到手臂上，一幕写白鸽飞过田野。'),
      example: B('He lets the pigeons stay on his arm because their approach feels like trust. Later he walks uphill to keep them in sight. “In that moment” shows how completely the birds hold his attention. He watches them fly over the fields he loves.', '“我”让白鸽留在手臂上，把它们的靠近看成信赖。后来，他走上原坡继续望着白鸽。“这一刻”写的是他全神贯注地望着白鸽的时候。鸽子飞过的是他喜爱的田野。')
    },
    'nest-sky': {
      note: B('Compare the close view inside the box with the wide view from the slope.', '对照两幕的远近。先看纸箱里的幼鸽，再看原坡上望见的四只白鸽。'),
      example: B('He climbs to see the chicks’ bare wings. The words “looked forward even more eagerly” show he wants to see them grow. Later he walks uphill to watch all four birds fly over the fields he loves.', '“我”登上木梯，看见幼鸽光秃秃的翅膀。“更急切地期盼”写出了他盼幼鸽长大的心情。后来，他走上原坡，看四只白鸽飞过自己喜爱的田野。')
    }
  };
  const copy = {
    action: B('What happens', '发生的事'),
    reflection: B('How he sees it', '“我”的理解'),
    pinnedBoth: B('You pinned the action and the phrase.', '已标记动作和字词。'),
    pinnedAction: B('You pinned the action.', '已标记动作。'),
    pinnedPhrase: B('You pinned the phrase.', '已标记字词。'),
    empty: B('No clue pinned for this scene yet.', '这幕还没有标记线索。'),
    openExample: B('Show a sample note', '展开批注示例'),
    closeExample: B('Hide the sample note', '收起批注示例'),
    pause: B('Pause motion', '暂停动画'),
    resume: B('Resume motion', '继续动画'),
    pausePlayback: B('Pause playback', '暂停播放'),
    resumePlayback: B('Resume playback', '继续播放'),
    reset: B('The scene order and pins have been reset. Your drafts are still here.', '场景顺序和标记已重置。草稿仍保留。'),
    photoWide: B('Athens, Greece, April 2022. The shutter was open for 1/500 second. One frame can show feather markings. It gives little evidence about how the bird behaves around people.', '2022年4月，摄于希腊雅典。曝光时间为1/500秒。这一瞬间能看清羽毛的斑纹。要了解它怎样和人相处，还得继续观察。'),
    photoClose: B('The white neck feathers have small brown marks. Chen describes the grown chicks’ feathers as entirely white.', '照片中的白色颈羽夹着点点褐斑。陈忠实写的是长成后浑身雪白的幼鸽。'),
    photoAlt: B('A white pigeon in profile with an orange eye and small brown marks on its neck.', '白鸽侧脸。眼睛呈橙色，白色颈羽间散着小褐斑。')
  };

  const question = (q, options, answer, explain) => ({q, options, answer, explain});
  const quiz = [
    question(B('Which detail describes an action the narrator takes?', '哪一项写的是叙述者的动作？'), [
      B('He thinks the birds may trust him.', '他觉得白鸽可能信赖他。'),
      B('He brings a ladder to look inside the box.', '他搬来木梯看纸箱里的幼鸽。'),
      B('He feels eager to see the chicks grow.', '他急切地盼着幼鸽长大。')
    ], 1, B('Bringing the ladder is an action readers can picture. The other choices tell what he thinks or feels.', '搬来木梯是读者能想象出来的动作。另两项写的是“我”的想法或感受。')),
    question(B('Why does the narrator say “it seemed” in the feeding scene?', '喂食这幕里，“我”为什么用了“似乎”？'), [
      B('He is unsure whether there was any corn.', '他拿不准手里有没有玉米。'),
      B('He cannot tell where the birds landed.', '他看不清白鸽落在了哪里。'),
      B('Their approach feels like the trust he has waited for has finally arrived.', '白鸽飞过来，他觉得像是终于等到了盼望已久的信赖。')
    ], 2, B('The birds land on his arm. “It seemed” shows how he felt about their approach: like trust he had long hoped for.', '白鸽飞落到手臂上。“似乎”写出“我”对这次靠近的感受：像是盼望已久的信赖终于到来。')),
    question(B('How are the three events ordered in the essay?', '课文按什么顺序写这三件事？'), [
      B('Feeding on his arm, seeing the chicks, watching all four fly.', '手上喂食、探看幼鸽、望四鸽同飞。'),
      B('Watching all four fly, seeing the chicks, feeding on his arm.', '望四鸽同飞、探看幼鸽、手上喂食。'),
      B('Seeing the chicks, feeding on his arm, watching all four fly.', '探看幼鸽、手上喂食、望四鸽同飞。')
    ], 0, B('The essay follows the events in time order. The adult birds approach before the chicks hatch and grow.', '课文按事情发生的先后写。老鸽先飞到手臂上，幼鸽随后出壳、长大。')),
    question(B('How does seeing the chicks affect the narrator?', '初见幼鸽后，“我”的心情有什么变化？'), [
      B('He loses interest because of their bare wings.', '他因为幼鸽的翅膀光秃秃的而失去兴趣。'),
      B('He becomes more eager to see them grow.', '他更急切地盼着幼鸽长大。'),
      B('He assumes they are ready to fly.', '他以为幼鸽已经可以起飞了。')
    ], 1, B('The bare wings and large beaks surprise him. After seeing the chicks, he looks forward to their growth.', '光秃秃的翅膀和大嘴让“我”吃惊。看到幼鸽后，他更期待它们成长。')),
    question(B('Why does the final scene mention the river and wheat fields?', '结尾为什么写到河流和麦田？'), [
      B('To show where he found the nest box.', '交代他在哪里找到纸箱。'),
      B('To describe why the pigeons came to his hand for corn.', '说明鸽子为什么飞到他手上啄食。'),
      B('To show the birds flying over a place he loves.', '写出白鸽飞翔在他所喜爱的家乡上空。')
    ], 2, B('The four pigeons fly across a landscape that the narrator already loves. The ending describes them together.', '这片河川和田野本来就是“我”喜爱的地方。结尾写四只白鸽在这片景色上空飞翔。')),
    question(B('Which pair of details best supports a note about his changing attention?', '哪一组细节最能说明“我”关注的事有了变化？'), [
      B('He lets the birds stay on his arm. Later he goes uphill to watch their flight.', '他让白鸽留在手臂上，后来走上原坡看它们飞。'),
      B('The text mentions claws and later describes the color of the evening light.', '文中写了鸽爪，还写了晚霞的颜色。'),
      B('A box and some corn appear in the old yard.', '老屋后院有一只纸箱和一些玉米。')
    ], 0, B('Both actions show what he chooses to do. He first welcomes close contact. Later he watches the birds fly over home.', '两处动作都写出了“我”的选择。起初，他愿意让白鸽靠近。后来，他望着白鸽飞过家园。')),
    question(B('What changes if the river flight opens a retelling?', '如果复述时先写白鸽飞过河川，会有什么变化？'), [
      B('The adult pigeons actually land on his arm later in time.', '老鸽在现实中飞落到手臂上的时间变晚了。'),
      B('Readers see all four birds before learning about the first feeding on his arm.', '读者先看到四鸽同飞，后来才读到白鸽初次飞到手臂上啄食。'),
      B('The narrator has to tell the story in the third person.', '叙述者得改用第三人称说这件事。')
    ], 1, B('The order of telling changes which event the reader learns first.', '讲述顺序变了，读者最先知道的事也变了。'))
  ];

  const $ = id => document.getElementById(id);
  const duration = 6000;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const state = {
    order: [...chronology],
    scene: 'sky',
    comparison: ['arm', 'sky'],
    pinned: new Set(),
    paused: false,
    playing: false,
    inView: true,
    timer: 0,
    deadline: 0,
    remaining: duration,
    closePhoto: false
  };
  const sceneCards = new Map();

  function readLabel(el, pair) {
    el.lang = Lab.lang === 'zh' ? 'zh-Hans' : 'en';
    el.dataset.readPara = JSON.stringify(Lab.paragraphClips(Lab.L(pair), Lab.lang));
  }

  function showText(el, pair, readable = false) {
    const text = Lab.L(pair);
    // ruby annotations may already be there when only the play state changes
    if (el.dataset.displayText !== text || !el.hasChildNodes()) {
      el.textContent = text;
      el.dataset.displayText = text;
    }
    if (readable) readLabel(el, pair);
  }

  function restartMotion() {
    for (const animation of $('scene-art').getAnimations({subtree: true})) {
      if (animation instanceof CSSAnimation) animation.currentTime = 0;
    }
  }

  function renderOrder() {
    const holder = $('scene-order');
    state.order.forEach((id, index) => {
      const {item, button, number, name} = sceneCards.get(id);
      if (holder.children[index] !== item) holder.insertBefore(item, holder.children[index] || null);
      number.textContent = index + 1;
      showText(name, story[id].title);
      readLabel(button, story[id].title);
      if (id === state.scene) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    const index = state.order.indexOf(state.scene);
    $('earlier').setAttribute('aria-disabled', index === 0);
    $('later').setAttribute('aria-disabled', index === state.order.length - 1);
    showText($('order-note'), layouts[state.order.join('-')], true);
  }

  function renderScene() {
    const scene = story[state.scene];
    $('scene-art').dataset.scene = state.scene;
    showText($('scene-caption'), scene.caption, true);
    showText($('passage-title'), scene.title, true);
    showText($('passage-summary'), scene.summary, true);
    showText($('passage-quote'), scene.quote, true);
    renderOrder();
    renderClips();
  }

  function renderClips() {
    const scene = story[state.scene];
    for (const kind of ['action', 'phrase']) {
      const button = $('clip-' + kind);
      const pinned = state.pinned.has(state.scene + '-' + kind);
      button.setAttribute('aria-pressed', pinned);
      button.firstElementChild.textContent = pinned ? '✓' : '+';
      const label = scene[kind + 'Clip'];
      showText(button.lastElementChild, label);
      readLabel(button, label);
    }
    const count = $('clip-count');
    const label = $('count-label');
    const prefix = Lab.lang === 'zh' ? label.dataset.zh : label.dataset.en || label.textContent;
    count.lang = Lab.lang === 'zh' ? 'zh-Hans' : 'en';
    count.dataset.readPara = JSON.stringify([`${prefix} ${state.pinned.size}`]);
    if (count.value !== String(state.pinned.size)) count.value = state.pinned.size;
  }

  function renderComparison() {
    for (const [i, side] of ['left', 'right'].entries()) {
      const id = state.comparison[i];
      const scene = story[id];
      $(side + '-art').setAttribute('href', '#art-' + id);
      const select = $(side + '-scene');
      for (const option of select.options) option.text = Lab.L(story[option.value].title);
      select.value = id;
      showText($(side + '-action'), scene.action, true);
      showText($(side + '-reflection'), scene.comment, true);
      showText($(side + '-quote'), scene.quote, true);
      const action = state.pinned.has(id + '-action');
      const phrase = state.pinned.has(id + '-phrase');
      const text = action && phrase ? copy.pinnedBoth : action ? copy.pinnedAction : phrase ? copy.pinnedPhrase : copy.empty;
      showText($(side + '-pins'), text, true);
      $(side + '-action').classList.toggle('has-pin', action);
      $(side + '-quote').classList.toggle('has-pin', phrase);
    }
    const pair = pairs[chronology.filter(id => state.comparison.includes(id)).join('-')];
    showText($('pair-note'), pair.note, true);
    showText($('worked-note'), pair.example, true);
    const open = !$('worked-note').hidden;
    $('example').setAttribute('aria-expanded', open);
    showText($('example'), open ? copy.closeExample : copy.openExample, true);
  }

  function renderMotion() {
    const button = $('motion');
    button.hidden = reducedMotion.matches && !state.playing;
    const label = state.playing
      ? (state.paused ? copy.resumePlayback : copy.pausePlayback)
      : (state.paused ? copy.resume : copy.pause);
    showText(button, label, true);
    $('scene-art').classList.toggle('is-paused', state.paused || !state.inView || document.hidden);
  }

  function stopPlayback() {
    clearTimeout(state.timer);
    state.timer = 0;
    state.playing = false;
    state.remaining = duration;
    renderMotion();
  }

  function nextScene() {
    return state.order[(state.order.indexOf(state.scene) + 1) % state.order.length];
  }

  function scheduleNext() {
    state.deadline = performance.now() + state.remaining;
    state.timer = setTimeout(() => {
      state.timer = 0;
      if (state.scene === state.order.at(-1)) {
        stopPlayback();
        return;
      }
      state.scene = nextScene();
      renderScene();
      state.remaining = duration;
      syncPlayback();
    }, state.remaining);
  }

  function syncPlayback() {
    const active = state.playing && !state.paused && state.inView && !document.hidden;
    if (active && !state.timer) scheduleNext();
    if (!active && state.timer) {
      clearTimeout(state.timer);
      state.timer = 0;
      state.remaining = Math.max(0, state.deadline - performance.now());
    }
    renderMotion();
  }

  function showScene(id) {
    stopPlayback();
    state.scene = id;
    renderScene();
    $('reset-note').hidden = true;
  }

  function moveScene(id, index) {
    const previous = state.order.indexOf(id);
    if (index < 0 || index >= state.order.length || previous === index) return;
    state.order.splice(previous, 1);
    state.order.splice(index, 0, id);
    showScene(id);
  }

  function setPhoto() {
    $('photo-window').classList.toggle('is-close', state.closePhoto);
    $('photo-full').setAttribute('aria-pressed', !state.closePhoto);
    $('photo-close').setAttribute('aria-pressed', state.closePhoto);
    $('pigeon-photo').alt = Lab.L(copy.photoAlt);
    showText($('photo-detail'), state.closePhoto ? copy.photoClose : copy.photoWide, true);
  }

  function photoFailed() {
    const hadFocus = $('photo-controls').contains(document.activeElement);
    $('pigeon-photo').hidden = true;
    $('photo-error').hidden = false;
    $('photo-controls').hidden = true;
    $('photo-detail').hidden = true;
    state.closePhoto = false;
    setPhoto();
    if (hadFocus) $('photo-error').focus();
  }

  function setupTimeline() {
    const holder = $('scene-order');
    let drag = null;
    let ignoreClick = null;
    const clearDrag = () => {
      if (!drag) return;
      const {button, id, pointer, moved, target} = drag;
      drag = null;
      if (moved) ignoreClick = button;
      sceneCards.get(id).item.classList.remove('is-dragged');
      target?.classList.remove('drop-target');
      if (button.hasPointerCapture(pointer)) button.releasePointerCapture(pointer);
    };
    for (const id of chronology) {
      const item = document.createElement('li');
      item.dataset.sceneId = id;
      item.innerHTML = `<button type="button" class="pigeon-scene-button">
        <svg class="pigeon-still" viewBox="200 40 600 338" aria-hidden="true" focusable="false"><use href="#art-${id}"/></svg>
        <span class="pigeon-slot-number" aria-hidden="true"></span><span></span>
      </button>`;
      const button = item.firstElementChild;
      const [, number, name] = button.children;
      sceneCards.set(id, {item, button, number, name});
      button.addEventListener('click', event => {
        if (!event.detail || ignoreClick !== button) showScene(id);
      });
      button.addEventListener('pointerdown', event => {
        if (drag || !event.isPrimary || event.button !== 0) return;
        ignoreClick = null;
        drag = {button, id, pointer: event.pointerId, x: event.clientX, y: event.clientY, moved: false, target: null};
        button.setPointerCapture(event.pointerId);
      });
    }
    const targetAt = event => {
      const item = document.elementFromPoint(event.clientX, event.clientY)?.closest('#scene-order li');
      return item?.dataset.sceneId !== drag.id ? item : null;
    };
    holder.addEventListener('pointermove', event => {
      if (!drag || event.pointerId !== drag.pointer) return;
      if (!drag.moved) {
        const dx = Math.abs(event.clientX - drag.x);
        const dy = Math.abs(event.clientY - drag.y);
        if (Math.hypot(dx, dy) < 10) return;
        drag.moved = true;
        sceneCards.get(drag.id).item.classList.add('is-dragged');
      }
      drag.target?.classList.remove('drop-target');
      drag.target = targetAt(event);
      drag.target?.classList.add('drop-target');
    });
    holder.addEventListener('pointerup', event => {
      if (!drag || event.pointerId !== drag.pointer) return;
      const {id, button} = drag;
      const target = drag.moved && targetAt(event);
      if (!button.contains(document.elementFromPoint(event.clientX, event.clientY))) ignoreClick = button;
      clearDrag();
      if (target) {
        moveScene(id, state.order.indexOf(target.dataset.sceneId));
        button.focus({preventScroll: true});
      }
    });
    for (const type of ['pointercancel', 'lostpointercapture']) {
      holder.addEventListener(type, event => {
        if (drag?.pointer === event.pointerId) clearDrag();
      });
    }
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !drag) return;
      ignoreClick = drag.button;
      clearDrag();
    });
    $('earlier').addEventListener('click', () => moveScene(state.scene, state.order.indexOf(state.scene) - 1));
    $('later').addEventListener('click', () => moveScene(state.scene, state.order.indexOf(state.scene) + 1));
  }

  function setupEvidence() {
    for (const kind of ['action', 'phrase']) {
      const button = document.createElement('button');
      button.type = 'button';
      button.id = 'clip-' + kind;
      button.innerHTML = '<span aria-hidden="true" class="clip-icon"></span><span></span>';
      $('clip-buttons').append(button);
      button.addEventListener('click', () => {
        const token = state.scene + '-' + kind;
        if (state.pinned.has(token)) state.pinned.delete(token);
        else state.pinned.add(token);
        renderClips();
        renderComparison();
      });
    }
    for (const [i, side] of ['left', 'right'].entries()) {
      const select = $(side + '-scene');
      for (const id of chronology) select.add(new Option('', id));
      $(side + '-note').innerHTML = '<dl><dt></dt><dd></dd><dt></dt><dd></dd></dl><p class="pigeon-note-quote"></p><p class="pinned-evidence"></p>';
      const note = $(side + '-note');
      const [actionHead, action, reflectionHead, reflection] = note.firstElementChild.children;
      actionHead.dataset.heading = 'action';
      reflectionHead.dataset.heading = 'reflection';
      action.id = side + '-action';
      reflection.id = side + '-reflection';
      note.children[1].id = side + '-quote';
      note.lastElementChild.id = side + '-pins';
      select.addEventListener('change', () => {
        if (state.comparison[1 - i] === select.value) state.comparison[1 - i] = state.comparison[i];
        state.comparison[i] = select.value;
        renderComparison();
      });
    }
    $('swap').addEventListener('click', () => {
      state.comparison.reverse();
      renderComparison();
    });
    $('compare-reset').addEventListener('click', () => {
      state.comparison = ['arm', 'sky'];
      renderComparison();
    });
    $('example').addEventListener('click', () => {
      $('worked-note').hidden = !$('worked-note').hidden;
      renderComparison();
    });
  }

  function setupPlayback() {
    $('next-scene').addEventListener('click', () => showScene(nextScene()));
    const replay = () => {
      stopPlayback();
      state.scene = state.order[0];
      state.paused = false;
      state.playing = true;
      renderScene();
      restartMotion();
      $('reset-note').hidden = true;
      syncPlayback();
    };
    $('replay').addEventListener('click', replay);
    $('play-order').addEventListener('click', event => {
      $('scenes').scrollIntoView({behavior: 'instant'});
      replay();
      if (!event.detail) $('motion').focus({preventScroll: true});
    });
    $('motion').addEventListener('click', () => {
      state.paused = !state.paused;
      syncPlayback();
    });
    $('reset').addEventListener('click', () => {
      state.order = [...chronology];
      state.comparison = ['arm', 'sky'];
      state.pinned.clear();
      state.paused = false;
      state.closePhoto = false;
      $('worked-note').hidden = true;
      showScene('sky');
      restartMotion();
      renderComparison();
      setPhoto();
      $('reset-note').hidden = false;
    });
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        state.inView = entry.isIntersecting;
        syncPlayback();
      });
      observer.observe($('scene-art').closest('figure'));
    }
    document.addEventListener('visibilitychange', syncPlayback);
    reducedMotion.addEventListener('change', renderMotion);
  }

  function registerReading() {
    const bilingualLabel = el => B(el.dataset.en ?? el.textContent, el.dataset.zh);
    const staticLabels = [...document.querySelectorAll('.pigeon-header [data-zh], .pigeon-main [data-zh]')];
    const labels = staticLabels.map(bilingualLabel);
    const next = $('next-scene').firstElementChild;
    const nextLabel = bilingualLabel(next);
    const lessonText = [
      ...labels,
      ...Object.values(story).flatMap(scene => Object.values(scene)),
      ...Object.values(layouts),
      ...Object.values(pairs).flatMap(pair => Object.values(pair)),
      ...Object.values(copy)
    ];
    Lab.readAll(() => readingClips(lessonText));
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(readingClips(quiz.flatMap(item => [item.q, ...item.options, item.explain])));
    }
    Lab.onLang(() => {
      staticLabels.forEach((el, i) => readLabel(el, labels[i]));
      readLabel($('next-scene'), nextLabel);
    });
  }

  function readingClips(items) {
    return items.flatMap(pair => ['en', 'zh'].flatMap(lang =>
      Lab.paragraphClips(pair[lang], lang).map(text => [text, lang])
    ));
  }

  function setupQuiz() {
    const box = $('quizbox');
    Lab.quiz(box, quiz);
    const feedback = box.querySelector('.feedback');
    const title = box.querySelector('.qtext');
    const next = box.querySelector('.qnext');
    feedback.setAttribute('role', 'status');
    feedback.tabIndex = -1;
    title.tabIndex = -1;
    // Match the shared quiz's labels and register every possible answer in its feedback.
    const wrong = B('❌ Not quite. Answer: ', '❌ 不对，正确答案：');
    Lab.readAll(() => readingClips([
      B('✅ Correct!', '✅ 答对了！'), B('Next question ▶', '下一题 ▶'), B('Play again ↺', '再来一轮 ↺'),
      ...quiz.map(item => {
        const correct = item.options[item.answer];
        return B(wrong.en + correct.en, wrong.zh + correct.zh);
      })
    ]));
    const updateReading = () => {
      for (const element of [feedback, next]) {
        element.lang = Lab.lang === 'zh' ? 'zh-Hans' : 'en';
        element.dataset.readPara = JSON.stringify(Lab.paragraphClips(element.textContent, Lab.lang));
      }
      // The score changes with each run. Read it on demand through the browser's voice.
      const result = title.querySelector(':scope > span[data-noread]');
      title.toggleAttribute('data-read-live', Boolean(result));
      if (result) {
        title.lang = Lab.lang === 'zh' ? 'zh-Hans' : 'en';
        title.dataset.readPara = JSON.stringify([result.textContent]);
      } else {
        title.removeAttribute('data-read-para');
      }
    };
    box.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      updateReading();
      if (!event.detail) (button === next ? title : feedback).focus();
    });
    Lab.onLang(updateReading);
  }

  // This script is deferred. lab.js may already have built the shared navigation.
  Lab.ready(() => {
    registerReading();
    setupTimeline();
    setupEvidence();
    setupPlayback();
    const photo = $('pigeon-photo');
    photo.addEventListener('error', photoFailed);
    if (photo.complete && !photo.naturalWidth) photoFailed();
    $('photo-full').addEventListener('click', () => { state.closePhoto = false; setPhoto(); });
    $('photo-close').addEventListener('click', () => { state.closePhoto = true; setPhoto(); });

    Lab.onLang(() => {
      for (const link of document.querySelectorAll('.lab-nav .home, .lab-nav .crumb a')) {
        const label = link.querySelector('[data-zh]');
        if (label) link.setAttribute('aria-label', Lab.L(B(label.dataset.en ?? label.textContent, label.dataset.zh)));
      }
      for (const heading of document.querySelectorAll('[data-heading]')) {
        showText(heading, copy[heading.dataset.heading], true);
      }
      showText($('reset-note'), copy.reset, true);
      renderScene();
      renderComparison();
      renderMotion();
      setPhoto();
    });
    setupQuiz();
  });
})();
