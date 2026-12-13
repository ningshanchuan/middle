(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const pair = (en, zh) => ({ en, zh });
  const L = text => Lab.L(text);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  const copy = {
    heading: pair('Heading', '标题'),
    icon: pair('Picture', '配图'),
    action: pair('Action strip', '行动提示条'),
    when: pair('When', '什么时候'),
    move: pair('What to do', '做什么'),
    drag: pair('Drag', '拖动'),
    up: pair('Move up', '上移'),
    down: pair('Move down', '下移'),
    source: pair('CDC guidance on brief activity breaks', '美国疾控中心的短时活动指南'),
    untested: pair('Try this draft with the reader. Then change one thing and try again.', '先把这版给读者看。再改一处，试一次。'),
    updated: pair('The poster has changed. Show the reader this draft.', '海报改过了。把这一版给读者看看。'),
    tested: pair('Response to the current draft', '这版海报的反馈'),
    revised: pair('Response after your revision', '修改后的反馈'),
    dragHelp: pair('Drag up or down. You can also use the arrow keys or buttons.', '上下拖动把手，也可以用方向键或箭头按钮。'),
    stopReading: pair('Stop reading', '停止朗读'),
    audioUnavailable: pair('Read-aloud audio is unavailable. The words are still on screen.', '暂时无法朗读。你还可以在屏幕上读到这些文字。'),
    voice: pair('Read-aloud voice and speed', '朗读语音与速度')
  };

  const audiences = {
    study: {
      name: pair('Study nook', '自习角'),
      reader: pair('Maya · Student in a study nook', '小雅 · 在自习角学习'),
      brief: pair('Maya glances at posters between study blocks. She reads comfortably in either language.', '小雅在两段学习之间扫一眼海报。中英文她都读得懂。'),
      welcome: pair('“I’ve just finished a study block. I have a moment before I start again.”', '“我刚学完一小段，再开始之前还有点空。”')
    },
    library: {
      name: pair('Quiet library', '安静的阅览室'),
      reader: pair('Ning · Reader at a library desk', '小宁 · 在阅览室看书'),
      brief: pair('Ning prefers to read Chinese. There’s just enough room to move at the seat.', '小宁读中文更顺手。座位周围空间不大，只够坐着活动。'),
      welcome: pair('“I’ve finished a section. I can move a little right here without disturbing anyone.”', '“我看完一节了。坐在这里活动一下，就不会打扰别人。”')
    }
  };

  const headings = {
    study: pair('Study break', '学习间隙'),
    quiet: pair('A quiet movement break', '安静地活动一下'),
    short: pair('A moment to move', '留点时间动一动')
  };
  const visuals = {
    orbit: pair('Shoulder rolls', '绕肩'),
    reach: pair('Arms reaching up', '伸伸手臂'),
    clock: pair('A clock', '时钟')
  };
  const times = {
    study: pair('After a study block', '学完一小段后'),
    reading: pair('After a section of reading', '读完一节后'),
    sometime: pair('Sometime today', '今天找个时间')
  };
  const actions = {
    general: pair('Take an activity break.', '休息一下，活动活动。'),
    shoulders: pair('Try a few gentle shoulder rolls at your seat.', '坐在座位上，轻轻绕几下肩膀。'),
    reach: pair('If there’s room, gently reach up with your arms.', '空间够的话，轻轻向上伸伸手臂。')
  };
  const languages = {
    page: pair('Match the lesson', '跟随课程语言'),
    en: pair('English', '英文'),
    zh: pair('Chinese', '中文'),
    both: pair('Both languages', '中英双语')
  };
  const inks = {
    dark: pair('Very strong contrast', '很强的对比'),
    soft: pair('Softer contrast', '较柔和的对比')
  };
  const positions = [
    pair('Both strips low', '两张都在下方'),
    pair('Poster A strip up', '海报 A 的提示条在上方'),
    pair('Both strips up', '两张都在上方')
  ];
  const responses = {
    language: pair('“I can see the strip, but I’d understand the words faster in Chinese.”', '“我看到提示条了。要是有中文，我就能更快看懂。”'),
    order: pair('“I noticed the top of the poster first. I missed the instruction farther down.”', '“我先看了海报上方，漏掉了下面的行动提示。”'),
    ink: pair('“I can read this. Stronger contrast would help me spot it in the glare.”', '“我能看清。要是明暗差别更大，反光时我也能更快找到。”'),
    studyTime: pair('“I’d remember to move when I finish a block of studying.”', '“要是写‘学完一小段后’，我就容易想起来活动一下。”'),
    libraryTime: pair('“I’m reading here. Finishing a section would remind me to take a break.”', '“我在这儿看书。读完一节时提醒我活动一下，正合适。”'),
    general: pair('“I see that it’s time to move. Give me one small move to try.”', '“我知道该活动了。能给我举一个简单的动作吗？”'),
    space: pair('“I know when to move. I’d like a move I can do at this narrow seat.”', '“我知道什么时候做了。不过座位窄，有没有坐着就能做的动作？”'),
    picture: pair('“I can read what to do. A picture of that move would help me recognize it faster.”', '“文字我看懂了。要是图也画这个动作，我就能更快认出来。”'),
    studyShoulders: pair('“I’ll roll my shoulders gently at my seat after this block. I can spot the steps quickly.”', '“学完这一段，我就坐着轻轻绕几下肩膀。这个提示一眼就能看明白。”'),
    studyReach: pair('“When I finish this block, I’ll check for room and reach up gently.”', '“学完这一段，我先看看空间够不够，再轻轻向上伸伸手臂。”'),
    libraryShoulders: pair('“After this section, I can roll my shoulders gently right here. I know when and what to try.”', '“读完这一节，我就在座位上轻轻绕几下肩膀。时间和动作都说清楚了。”')
  };
  const archiveDetails = {
    headline: {
      name: pair('Headline', '标题'),
      note: pair('A large number and a stopwatch draw your eyes to the headline first.', '大号数字加上秒表图案，让人先看到标题。')
    },
    settings: {
      name: pair('Places to move', '可以在哪里动'),
      note: pair('The pictures show five settings. Look for home, school, preschool, health care, and community spaces.', '配图展示了五种场景：家里、学校、幼儿园、医疗机构和社区。')
    },
    source: {
      name: pair('Source note', '资料来源'),
      note: pair('The small print names the publisher and the sources for the numbers in the graphic.', '底部的小字列出了发布机构和图中数据的来源。')
    }
  };

  const startOrder = ['heading', 'icon', 'action'];
  const makeDraft = audience => ({
    order: [...startOrder],
    heading: audience === 'study' ? 'study' : 'quiet',
    icon: 'orbit', when: audience === 'study' ? 'study' : 'reading',
    move: 'general', language: 'page', ink: 'dark',
    first: null, latest: null, note: ''
  });
  const drafts = { study: makeDraft('study'), library: makeDraft('library') };
  let active = 'study';
  const draft = () => drafts[active];
  const proof = $('proof');
  const orderHosts = [...document.querySelectorAll('[data-demo]')];
  const timerIds = [];
  let autoReveal;
  let voiceRun = 0;
  let voiceButton = null;

  function placePieces(host, order, animate = true) {
    const children = [...host.children];
    if (children.every((child, i) => child.dataset.piece === order[i])) return;
    const slide = animate && !motion.matches && typeof host.animate === 'function';
    const previous = slide ? children.map(child => child.getBoundingClientRect().top) : [];
    children.forEach(child => child.getAnimations?.().forEach(animation => animation.cancel()));
    const nodes = Object.fromEntries(children.map(child => [child.dataset.piece, child]));
    host.append(...order.map(key => nodes[key]));
    if (slide) {
      const next = children.map(child => child.getBoundingClientRect().top);
      children.forEach((child, i) => {
        const delta = previous[i] - next[i];
        if (Math.abs(delta) > 1) {
          child.animate([{ transform: `translateY(${delta}px)` }, { transform: 'translateY(0)' }],
            { duration: 470, easing: 'cubic-bezier(.2,.75,.23,1)' });
        }
      });
    }
  }

  function showReveal(value, animate = true) {
    $('reveal').value = value;
    $('reveal').setAttribute('aria-valuetext', L(positions[value]));
    $('reveal-value').textContent = L(positions[value]);
    orderHosts.forEach((host, i) => {
      const front = value > i;
      host.dataset.front = String(front);
      placePieces(host, front ? ['action', 'heading', 'icon'] : startOrder, animate);
    });
  }

  function stopReveal() {
    autoReveal?.disconnect();
    timerIds.splice(0).forEach(clearTimeout);
  }

  function replay() {
    stopReveal();
    if (motion.matches) {
      showReveal(Number($('reveal').value) === 1 ? 0 : 1, false);
      return;
    }
    showReveal(0, false);
    timerIds.push(setTimeout(() => showReveal(1), 360));
  }

  const voiceControls = [
    { button: $('hear-poster'), status: $('poster-audio-status') },
    { button: $('hear-reader'), status: $('reader-audio-status') }
  ];
  for (const control of voiceControls) {
    control.idleText = pair(control.button.dataset.en ?? control.button.textContent, control.button.dataset.zh);
    control.button.removeAttribute('data-zh');
  }
  function renderVoice() {
    for (const { button, status, idleText } of voiceControls) {
      button.textContent = L(button === voiceButton ? copy.stopReading : idleText);
      if (voiceButton) status.textContent = '';
    }
  }
  function stopVoice() {
    voiceRun++;
    Lab.stopSpeech();
    voiceButton = null;
    renderVoice();
    for (const { status } of voiceControls) status.textContent = '';
  }

  function speakRows(button, rows) {
    const wasPlaying = voiceButton === button;
    stopVoice();
    if (wasPlaying) return;
    Lab.unhalt();
    voiceButton = button;
    renderVoice();
    const run = voiceRun;
    let index = 0;
    const finish = ok => {
      voiceButton = null;
      renderVoice();
      if (ok !== false) return;
      queueMicrotask(() => {
        if (run === voiceRun && !Lab.speechHalted()) {
          voiceControls.find(control => control.button === button).status.textContent = L(copy.audioUnavailable);
        }
      });
    };
    const next = ok => {
      if (run !== voiceRun) return;
      if (ok === false || index >= rows.length) {
        finish(ok);
        return;
      }
      const [text, lang] = rows[index++];
      Lab.speak(text, { lang, onend: next, inner: true });
    };
    next();
    Lab.whenSpoken().then(() => {
      if (run === voiceRun && voiceButton === button) finish(false);
    });
  }

  function posterLanguages() {
    const choice = draft().language;
    if (choice === 'both') return [Lab.lang, Lab.lang === 'en' ? 'zh' : 'en'];
    return [choice === 'page' ? Lab.lang : choice];
  }

  function posterWords() {
    const d = draft();
    return {
      heading: [headings[d.heading]],
      icon: [visuals[d.icon]],
      action: [times[d.when], actions[d.move]]
    };
  }

  function showPosterText(el, text, langs) {
    el.replaceChildren(...langs.map((lang, i) => {
      const line = document.createElement('span');
      line.className = i ? 'pline proof-alt' : 'pline';
      line.lang = lang === 'zh' ? 'zh-CN' : 'en';
      line.textContent = text[lang];
      return line;
    }));
  }

  function renderProof(animate = true) {
    const d = draft();
    const langs = posterLanguages();
    const words = posterWords();
    proof.dataset.audience = active;
    proof.dataset.ink = d.ink;
    $('proof-art').dataset.art = d.icon;
    showPosterText(proof.querySelector('.proof-heading'), words.heading[0], langs);
    showPosterText($('proof-caption'), words.icon[0], langs);
    showPosterText($('proof-when'), words.action[0], langs);
    showPosterText($('proof-move'), words.action[1], langs);
    showPosterText($('proof-source'), copy.source, langs);
    placePieces($('proof-pieces'), d.order, animate);
  }

  function responseKey() {
    const d = draft();
    if (active === 'library' && !posterLanguages().includes('zh')) return 'language';
    if (d.order[0] !== 'action') return 'order';
    if (d.ink === 'soft') return 'ink';
    if (active === 'study' && d.when !== 'study') return 'studyTime';
    if (active === 'library' && d.when !== 'reading') return 'libraryTime';
    if (d.move === 'general') return 'general';
    if (active === 'library' && d.move === 'reach') return 'space';
    if (d.icon !== (d.move === 'shoulders' ? 'orbit' : 'reach')) return 'picture';
    if (active === 'library') return 'libraryShoulders';
    return d.move === 'shoulders' ? 'studyShoulders' : 'studyReach';
  }

  function fingerprint() {
    const { order, heading, icon, when, move, ink } = draft();
    return [order.join('-'), heading, icon, when, move, ink, [...posterLanguages()].sort().join('-')].join('|');
  }

  function renderReader() {
    const d = draft();
    const reader = audiences[active];
    const latest = d.latest;
    $('reader-name').textContent = L(reader.reader);
    $('reader-quote').textContent = L(latest ? responses[latest.key] : reader.welcome);
    $('reader-status').textContent = L(latest ? (
      latest.version !== fingerprint() ? copy.updated : latest.version === d.first.version ? copy.tested : copy.revised
    ) : copy.untested);
    document.querySelector('.reader-scene').dataset.audience = active;
    $('revision-grid').hidden = !d.first;
    $('reader-first').textContent = d.first ? L(responses[d.first.key]) : '';
    $('revision-note').value = d.note;
  }

  function testDraft() {
    const d = draft();
    const attempt = { key: responseKey(), version: fingerprint() };
    d.first ??= attempt;
    d.latest = attempt;
    renderReader();
  }

  const menus = { heading: headings, icon: visuals, when: times, move: actions, language: languages, ink: inks };
  const pieces = $('pieces');
  const printBed = proof.closest('.print-bed');
  const workbench = pieces.closest('.workbench');
  function keepFocusVisible() {
    const field = document.activeElement;
    if (!workbench.contains(field)) return;
    const preview = printBed.getBoundingClientRect();
    const control = field.getBoundingClientRect();
    const stacked = control.left < preview.right && control.right > preview.left;
    const top = stacked && getComputedStyle(printBed).position === 'sticky'
      ? Math.max(66, preview.bottom + 8) : 66;
    if (control.top < top || control.bottom > window.innerHeight) {
      field.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
  }
  const proofResize = new ResizeObserver(() => {
    printBed.parentElement.style.setProperty('--proof-height', `${printBed.offsetHeight}px`);
    keepFocusVisible();
  });
  proofResize.observe(printBed);
  workbench.addEventListener('focusin', () => requestAnimationFrame(keepFocusVisible));
  pieces.innerHTML = startOrder.map(key => {
    const fields = key === 'action' ? ['when', 'move'] : [key];
    return `<div class="piece-row" data-piece="${key}">
      <button type="button" class="wm-button grip" data-step="drag" aria-keyshortcuts="ArrowUp ArrowDown"><span aria-hidden="true">⠿</span></button>
      <div class="piece-fields">${fields.map(field =>
        `<label for="choice-${field}" data-field="${field}"></label><select id="choice-${field}" data-choice="${field}"></select>`
      ).join('')}</div>
      <button type="button" class="wm-button" data-step="up"><span aria-hidden="true">↑</span></button>
      <button type="button" class="wm-button" data-step="down"><span aria-hidden="true">↓</span></button>
    </div>`;
  }).join('');
  $('audience-choices').innerHTML = Object.keys(audiences).map(key =>
    `<button class="wm-button" type="button" data-choose-audience="${key}"></button>`
  ).join('');

  const choices = [...document.querySelectorAll('[data-choice]')];
  const labels = [...document.querySelectorAll('[data-label-zh],[data-alt-zh]')].map(el => {
    const attr = el.hasAttribute('data-alt-zh') ? 'alt' : 'aria-label';
    return { el, attr, text: pair(el.getAttribute(attr), el.dataset.altZh ?? el.dataset.labelZh) };
  });
  const buttonLabel = (step, key) => pair(`${copy[step].en} · ${copy[key].en}`, `${copy[step].zh}：${copy[key].zh}`);
  const moved = (key, i) => pair(`${copy[key].en} moved to position ${i + 1}.`, `${copy[key].zh}已移到第 ${i + 1} 位。`);

  function renderBench({ translate = false, animate = false } = {}) {
    const d = draft();
    for (const select of choices) {
      const key = select.dataset.choice;
      if (translate) {
        select.replaceChildren(...Object.entries(menus[key]).map(([value, label]) => new Option(L(label), value)));
      }
      select.value = d[key];
    }
    for (const button of $('audience-choices').children) {
      const key = button.dataset.chooseAudience;
      if (translate) button.textContent = L(audiences[key].name);
      button.setAttribute('aria-pressed', String(active === key));
    }
    $('audience-brief').textContent = L(audiences[active].brief);
    placePieces(pieces, d.order, animate);
    for (const row of pieces.children) {
      const key = row.dataset.piece;
      const index = d.order.indexOf(key);
      for (const button of row.querySelectorAll('[data-step]')) {
        const step = button.dataset.step;
        if (translate) {
          const text = L(buttonLabel(step, key));
          button.setAttribute('aria-label', text);
          button.title = text;
        }
        if (step !== 'drag') button.setAttribute('aria-disabled', String(step === 'up' ? index === 0 : index === 2));
      }
    }
    if (translate) pieces.querySelectorAll('[data-field]').forEach(label => {
      label.textContent = L(copy[label.dataset.field]);
    });
  }

  function movePiece(key, to, focus) {
    const order = draft().order;
    const from = order.indexOf(key);
    if (to < 0 || to >= order.length || from === to) return;
    order.splice(from, 1);
    order.splice(to, 0, key);
    stopVoice();
    renderBench({ animate: true });
    renderProof();
    renderReader();
    $('move-status').textContent = L(moved(key, to));
    focus?.focus({ preventScroll: true });
  }

  function setDragPreview(target) {
    const order = draft().order;
    const key = drag.row.dataset.piece;
    const index = order.indexOf(target?.dataset.piece);
    const preview = order.filter(piece => piece !== key);
    preview.splice(index < 0 ? order.indexOf(key) : index, 0, key);
    placePieces($('proof-pieces'), preview);
    for (const row of pieces.children) {
      row.classList.toggle('drop-target', row === target && row !== drag.row);
    }
  }

  let drag = null;
  function dragTarget(event) {
    const bounds = pieces.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top - 14 || event.clientY > bounds.bottom + 14) return null;
    const rows = [...pieces.children];
    return rows.find(row => event.clientY <= row.getBoundingClientRect().bottom) ?? rows.at(-1);
  }

  pieces.addEventListener('pointerdown', event => {
    const handle = event.target.closest('.grip');
    if (!handle || !event.isPrimary || event.button !== 0) return;
    const row = handle.closest('.piece-row');
    drag = { row, handle, pointerId: event.pointerId, target: row };
    handle.setPointerCapture(event.pointerId);
    row.classList.add('is-dragging');
  });
  pieces.addEventListener('pointermove', event => {
    if (drag?.pointerId !== event.pointerId) return;
    const target = dragTarget(event);
    if (target === drag.target) return;
    drag.target = target;
    setDragPreview(target);
  });
  function endDrag(event) {
    if (drag?.pointerId !== event.pointerId) return;
    const { row, handle } = drag;
    const target = event.type === 'pointerup' ? dragTarget(event) : null;
    drag = null;
    [...pieces.children].forEach(piece => piece.classList.remove('is-dragging', 'drop-target'));
    if (target) movePiece(row.dataset.piece, draft().order.indexOf(target.dataset.piece), handle);
    placePieces($('proof-pieces'), draft().order);
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) pieces.addEventListener(type, endDrag);

  pieces.addEventListener('click', event => {
    const button = event.target.closest('[data-step]');
    if (!button || button.getAttribute('aria-disabled') === 'true') return;
    if (button.dataset.step === 'drag') {
      if (event.detail === 0) $('move-status').textContent = L(copy.dragHelp);
      return;
    }
    const key = button.closest('.piece-row').dataset.piece;
    movePiece(key, draft().order.indexOf(key) + (button.dataset.step === 'up' ? -1 : 1), button);
  });
  pieces.addEventListener('keydown', event => {
    const handle = event.target.closest('.grip');
    if (!handle || !['ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    const key = handle.closest('.piece-row').dataset.piece;
    movePiece(key, draft().order.indexOf(key) + (event.key === 'ArrowUp' ? -1 : 1), handle);
  });
  for (const select of choices) select.addEventListener('change', () => {
    draft()[select.dataset.choice] = select.value;
    stopVoice();
    renderProof();
    renderReader();
  });
  $('audience-choices').addEventListener('click', event => {
    const button = event.target.closest('[data-choose-audience]');
    if (!button || button.dataset.chooseAudience === active) return;
    active = button.dataset.chooseAudience;
    stopVoice();
    renderBench();
    renderProof(false);
    renderReader();
  });
  $('reveal').addEventListener('pointerdown', stopReveal);
  $('reveal').addEventListener('keydown', event => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'].includes(event.key)) stopReveal();
  });
  $('reveal').addEventListener('input', event => {
    stopReveal();
    showReveal(Number(event.target.value));
  });
  $('replay').addEventListener('click', replay);
  motion.addEventListener('change', () => {
    stopReveal();
    if (motion.matches) showReveal(1, false);
  });
  $('try-poster').addEventListener('click', () => { stopVoice(); testDraft(); });
  $('revision-note').addEventListener('input', event => { draft().note = event.target.value; });
  $('hear-reader').addEventListener('click', () => {
    const attempt = draft().latest;
    const words = attempt ? responses[attempt.key] : audiences[active].welcome;
    speakRows($('hear-reader'), [[L(words), Lab.lang]]);
  });
  $('hear-poster').addEventListener('click', () => {
    const words = posterWords();
    const langs = posterLanguages();
    const orderedWords = draft().order.flatMap(key => words[key]).concat(copy.source);
    speakRows($('hear-poster'), orderedWords.flatMap(line => langs.map(lang => [line[lang], lang])));
  });

  const archiveImage = $('archive-image');
  const archiveChoices = $('archive-choices');
  archiveChoices.innerHTML = Object.keys(archiveDetails).map(key =>
    `<button class="wm-button" type="button" data-detail="${key}"></button>`
  ).join('');
  function renderArchive() {
    const activeDetail = archiveImage.dataset.detail;
    for (const button of archiveChoices.children) {
      const key = button.dataset.detail;
      button.textContent = L(archiveDetails[key].name);
      button.setAttribute('aria-pressed', String(key === activeDetail));
    }
    $('archive-detail').textContent = L(archiveDetails[activeDetail].note);
  }
  archiveChoices.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.dataset.detail === archiveImage.dataset.detail) return;
    archiveImage.dataset.detail = button.dataset.detail;
    renderArchive();
  });

  const question = (q, options, explain) => ({ q, options, answer: 0, explain });
  const quiz = [
    question(pair('A library poster invites a quick movement break. Who is its primary audience?', '一张阅览室海报建议短暂活动一下。它的主要受众是谁？'), [
      pair('People reading at the library', '在阅览室看书的人'), pair('Everyone who has ever seen a poster', '所有看过海报的人'),
      pair('Only the person who printed it', '只有打印海报的人')
    ], pair('The audience is the group the message is designed to reach.', '受众就是这条提示主要想传达给的人。')),
    question(pair('Which line gives a reader one clear action?', '哪句话给出了一个明确的动作？'), [
      pair('After this section, try a few gentle shoulder rolls at your seat.', '读完这一节后，坐在座位上轻轻绕几下肩膀。'),
      pair('Improve your physical wellness soon.', '尽快提高身体健康水平。'),
      pair('Remember that movement is a big topic.', '记住，身体活动是个大话题。')
    ], pair('This line gives a cue, a specific move, and a place to try it.', '这句话说清了什么时候做、做什么、在哪里做。')),
    question(pair('Which change helps a hurried reader find the action first?', '哪种改法能让匆匆一瞥的读者先看到行动提示？'), [
      pair('Move the action to the top and give it space.', '把行动提示移到最上面，四周留一点空。'),
      pair('Add a large decoration above the action.', '在行动提示上方加一块大装饰。'),
      pair('Put the action inside the source note.', '把行动提示藏在资料来源里。')
    ], pair('Putting the instruction near the top with space around it makes it easier to find.', '把行动提示放在上方，四周留些空，就更容易找到。')),
    question(pair('The poster suggests gentle shoulder rolls. Which image supports the action most directly?', '海报建议轻轻绕肩。哪幅图最直接地支持这个提示？'), [
      pair('Shoulders with curved motion marks', '带弧形运动线的肩膀图'),
      pair('A clock on a wall', '墙上的时钟'), pair('A running shoe', '一只跑鞋')
    ], pair('When words and pictures point to the same move, readers get a useful second cue.', '文字和图案表达同一个动作，读者就多了一条线索。')),
    question(pair('Readers miss pale letters in bright light. Which edit addresses that problem?', '在强光下，读者常漏看浅色的字。改哪里最有效？'), [
      pair('Use dark lettering on a light panel.', '在浅色底上用深色字。'),
      pair('Add a pale border around the pale letters.', '在浅色字周围加一个浅色边框。'),
      pair('Move the source to a new line.', '把资料来源另起一行。')
    ], pair('Dark letters on a light panel increase contrast and make the shapes easier to see.', '浅底配深色字，明暗差别更大，字形也更容易看清。')),
    question(pair('Which source best supports the idea of short movement breaks during school?', '想核实学校可以安排短时活动休息，哪个来源最合适？'), [
      pair('CDC guidance on classroom physical activity', '美国疾控中心关于课堂身体活动的指南'),
      pair('An ad for sports drinks', '一则运动饮料广告'), pair('An unsigned slogan on a gym bag', '运动包上一句没署名的标语')
    ], pair('The CDC guidance directly discusses short activity breaks during the school day.', '这份指南直接讲到在校期间的短时活动休息。')),
    question(pair('A reader says, “I know when, but I don’t know what to do.” What should you revise first?', '读者说：“我知道什么时候做，但不知道做什么。”先改哪里？'), [
      pair('Name one specific move.', '写出一个具体的动作。'),
      pair('Add a second time to try it.', '再加一个活动时间。'), pair('Change the heading color.', '换一个标题颜色。')
    ], pair('Keep the cue that worked. Clarify the part the reader could not use.', '保留已经说清楚的时间，再把读者没看懂的动作写清楚。')),
    question(pair('You revised a message for a second audience. How can you tell whether the change helped?', '你为另一组读者修改了提示。怎样知道这次修改有没有帮助？'), [
      pair('Ask a reader to explain the next step in their own words.', '请一位读者用自己的话说说下一步怎么做。'),
      pair('Count how many colors the new poster uses.', '数一数新版用了几种颜色。'),
      pair('Check that the revision took less than a minute.', '看看修改是不是不到一分钟就做完了。')
    ], pair('A reader’s explanation shows which parts they understood and which parts still need work.', '听读者复述，就能发现哪些地方说清楚了，哪些还得改。'))
  ];
  const quizHost = $('wellness-quiz');
  Lab.quiz(quizHost, quiz, { count: quiz.length });
  const quizPrompt = quizHost.querySelector('.qtext');
  const quizNext = quizHost.querySelector('.qnext');
  quizPrompt.tabIndex = -1;
  const quizStatus = document.createElement('div');
  quizStatus.setAttribute('role', 'status');
  const quizFeedback = quizHost.querySelector('.feedback');
  quizFeedback.before(quizStatus);
  quizStatus.append(quizFeedback, quizHost.querySelector('.explain'));
  quizHost.addEventListener('click', event => {
    if (event.target.closest('.opt')?.disabled) quizNext.focus({ preventScroll: true });
    if (event.target === quizNext) quizPrompt.focus();
  });

  const speechRows = texts => texts.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  const staticText = [...document.querySelectorAll('main [data-zh]')].map(el =>
    pair((el.dataset.en ?? el.textContent).trim(), el.dataset.zh.trim()));
  const placeholders = [...document.querySelectorAll('[data-zh-placeholder]')].map(el =>
    pair(el.dataset.enPh ?? el.placeholder, el.dataset.zhPlaceholder));
  const sectionNames = [...document.querySelectorAll('main [data-nav]')].map(el => pair(el.dataset.nav, el.dataset.navZh));
  const combinedText = [...document.querySelectorAll('.media-credit:not([data-zh]), .wm-details li')].map(el => {
    const words = lang => [...el.childNodes].map(node =>
      node.nodeType === Node.ELEMENT_NODE ? (node.dataset[lang] ?? node.textContent) : node.textContent
    ).join('').replace(/\s+/g, ' ').trim();
    return pair(words('en'), words('zh'));
  });
  Lab.readAll(() => speechRows([
    ...staticText, ...sectionNames, ...combinedText, ...placeholders, ...labels.map(({ text }) => text),
    ...Object.values(copy), ...Object.values(audiences).flatMap(Object.values),
    ...Object.values(menus).flatMap(Object.values), ...Object.values(responses), ...Object.values(archiveDetails).flatMap(Object.values),
    ...voiceControls.map(({ idleText }) => idleText),
    ...startOrder.flatMap(key => ['drag', 'up', 'down'].map(step => buttonLabel(step, key))),
    Lab.UI.right, Lab.UI.nextQ, Lab.UI.again, Lab.UI.theme
  ]));
  if (Lab.collectAll) {
    Lab.registerPool(speechRows(quiz.flatMap(({ q, options, answer, explain }) => [
      q, ...options, explain, pair(Lab.UI.wrong.en + options[answer].en, Lab.UI.wrong.zh + options[answer].zh)
    ])));
  }

  Lab.onLang(() => {
    stopVoice();
    for (const { el, attr, text } of labels) el.setAttribute(attr, L(text));
    for (const [selector, label] of [['.lab-voice', copy.voice], ['.lab-theme', Lab.UI.theme]]) {
      const button = document.querySelector(selector);
      if (button) {
        button.title = L(label);
        button.setAttribute('aria-label', L(label));
      }
    }
    const footerStandard = document.querySelector('.lab-footer > p');
    if (footerStandard) footerStandard.hidden = true;
    renderBench({ translate: true });
    renderProof(false);
    renderReader();
    renderArchive();
    showReveal(Number($('reveal').value), false);
  });
  if (motion.matches) showReveal(1, false);
  else {
    autoReveal = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      replay();
    });
    autoReveal.observe(document.querySelector('.wall-posters'));
  }
})();
