(() => {
  'use strict';
  const $ = Lab.$;
  const all = Lab.$$;
  const bi = (en, zh) => ({ en, zh });
  const set = (selector, value) => { $(selector).textContent = Lab.L(value); };
  const press = (attribute, key) => {
    all(`button[data-${attribute}]`).forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset[attribute] === key));
    });
  };

  const actors = {
    mei: { name: bi('Mei', '小梅'), action: bi('Mei raises the star.', '小梅举起纸星。') },
    lin: { name: bi('Lin', '小琳'), action: bi('Lin raises the star.', '小琳举起纸星。') }
  };
  const scriptLines = key => {
    const { en: name, zh: nameZh } = actors[key].name;
    return {
      draft: bi('When Mei met Lin, <mark>she</mark> raised a paper star.', '小梅见到小琳时，<mark>她</mark>举起了一颗纸星。'),
      name: bi(`When Mei met Lin, <mark>${name}</mark> raised a paper star.`, `小梅见到小琳时，<mark>${nameZh}</mark>举起了一颗纸星。`),
      join: key === 'mei'
        ? bi('<mark>Mei</mark> met Lin and raised a paper star.', '<mark>小梅</mark>见到小琳，举起了一颗纸星。')
        : bi('<mark>Lin</mark> met Mei and raised a paper star.', '<mark>小琳</mark>见到小梅，举起了一颗纸星。')
    };
  };
  const nextLine = bi('<mark>It</mark> caught the light.', '<mark>纸星</mark>映着灯光。');
  const scriptNotes = {
    draft: bi('The line stays the same for both performances. Either name can fit “she.”', '两种演法用的是同一句台词。she 可以指小梅，也可以指小琳。'),
    name: bi('The name shows exactly who raises the star.', '写出名字，读者就知道是谁举起了纸星。'),
    join: bi('One subject now carries both actions, meeting and raising.', '把“见到”和“举起”连起来，让两个动作共用一个主语。')
  };
  const nextNote = bi('The next sentence uses “it” to pick up “a paper star.”', '第二句的 it 承接上一句的 a paper star，指的是纸星。');
  const stageText = {
    pause: bi('Pause preview', '暂停演示'),
    play: bi('Replay both', '重播两种演法'),
    add: bi('Add the next sentence', '加上下一句'),
    hide: bi('Hide the next sentence', '收起下一句'),
    badge: bi('she', 'she · 她'),
    drag: bi('Drag “she” to either actor, or select an actor. The line of script stays the same.', '把 she 拖向任意一位演员，或直接选择演员。台词还是同一句。'),
    revise: bi('Select either actor to see how the script names them.', '选一位演员，看看台词怎样写清是谁举起了纸星。'),
    move: bi('Pronoun “she.” Press to switch actors or use the arrow keys.', '代词 she（她）。按下可切换演员，也可用左右方向键。'),
    change: bi('Name in the script. Press to switch actors or use the arrow keys.', '台词中的姓名。按下可切换演员，也可用左右方向键。')
  };
  const stageState = { actor: 'mei', script: 'draft', extended: false, playing: false };
  const stage = $('#scene');
  const wire = $('.pr-wire', stage);
  const token = $('#pronoun-token');
  const play = $('#stage-play');
  const extend = $('#stage-extend');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let previewTimers = [];
  let drag;
  let suppressClick = false;
  const stageEntry = new IntersectionObserver(([item]) => {
    if (!item.isIntersecting) return;
    stageEntry.disconnect();
    if (!motion.matches) preview();
  }, { threshold: .25 });

  function bilingualLine(english, translation, pair) {
    $(english).innerHTML = pair.en;
    $(translation).innerHTML = pair.zh;
    $(translation).hidden = Lab.lang !== 'zh';
  }

  function drawWire(point) {
    const box = stage.getBoundingClientRect();
    const tab = token.getBoundingClientRect();
    const target = $(`.pr-actor[data-actor="${stageState.actor}"]`).getBoundingClientRect();
    const x0 = tab.left + tab.width / 2 - box.left;
    const y0 = tab.bottom - box.top;
    const x1 = point ? point.x - box.left : target.left + target.width / 2 - box.left;
    const y1 = point ? point.y - box.top : target.top - box.top + 8;
    const bend = Math.max(14, (y1 - y0) * .62);
    $('#wire-path').setAttribute('d', `M ${x0} ${y0} C ${x0} ${y0 + bend}, ${x1} ${y1 - bend}, ${x1} ${y1}`);
  }

  function renderStage() {
    const { actor, script, extended, playing } = stageState;
    const isDraft = script === 'draft';
    stage.dataset.actor = actor;
    stage.dataset.playing = String(playing);
    stage.dataset.shining = String(extended);
    token.dataset.revised = wire.dataset.revised = String(!isDraft);
    const reading = $('#stage-reading');
    reading.setAttribute('aria-live', playing ? 'off' : 'polite');
    const action = $('#stage-action');
    const actionText = Lab.L(actors[actor].action);
    if (action.textContent !== actionText) action.textContent = actionText;
    press('actor', actor);
    press('script', script);
    token.textContent = Lab.L(isDraft ? stageText.badge : actors[actor].name);
    token.setAttribute('aria-label', Lab.L(isDraft ? stageText.move : stageText.change));
    set('#stage-hint', isDraft ? stageText.drag : stageText.revise);
    set('#stage-play', playing ? stageText.pause : stageText.play);
    set('#stage-extend', extended ? stageText.hide : stageText.add);
    extend.setAttribute('aria-expanded', String(extended));
    extend.setAttribute('aria-controls', 'stage-continuation');
    bilingualLine('#stage-line', '#stage-translation', scriptLines(actor)[script]);
    bilingualLine('#stage-next', '#stage-next-translation', nextLine);
    $('#stage-continuation').hidden = !extended;
    const note = $('#script-note');
    const noteText = Lab.L(scriptNote(extended, script));
    if (note.textContent !== noteText) note.textContent = noteText;
    drawWire(drag?.point);
  }

  function stopPreview() {
    stageEntry.disconnect();
    previewTimers.forEach(clearTimeout);
    previewTimers = [];
    stageState.playing = false;
  }

  function preview() {
    stopPreview();
    Object.assign(stageState, { actor: 'mei', playing: true });
    renderStage();
    previewTimers = [
      setTimeout(() => { stageState.actor = 'lin'; renderStage(); }, 2300),
      setTimeout(() => { stopPreview(); renderStage(); }, 4600)
    ];
  }

  function chooseActor(actor) {
    stopPreview();
    stageState.actor = actor;
    renderStage();
  }

  function actorUnder(event) {
    const bounds = stage.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top + 66 || event.clientY > bounds.bottom) return null;
    return event.clientX < bounds.left + bounds.width / 2 ? 'mei' : 'lin';
  }

  function clearDrag() {
    drag = undefined;
    delete stage.dataset.hoverActor;
    all('.pr-actor', stage).forEach(button => { delete button.dataset.preview; });
  }

  token.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || stageState.script !== 'draft') return;
    stopPreview();
    renderStage();
    suppressClick = false;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    token.setPointerCapture(event.pointerId);
  });
  token.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    if (!drag.point && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 7) return;
    drag.point = { x: event.clientX, y: event.clientY };
    const target = actorUnder(event);
    if (target) stage.dataset.hoverActor = target;
    else delete stage.dataset.hoverActor;
    all('.pr-actor', stage).forEach(button => { button.dataset.preview = String(button.dataset.actor === target); });
    drawWire(drag.point);
  });
  token.addEventListener('pointerup', event => {
    if (drag?.id !== event.pointerId) return;
    suppressClick = Boolean(drag.point);
    const target = suppressClick ? actorUnder(event) : null;
    clearDrag();
    if (target) chooseActor(target);
    else drawWire();
  });
  for (const eventName of ['lostpointercapture', 'pointercancel']) {
    token.addEventListener(eventName, event => {
      if (drag?.id !== event.pointerId) return;
      clearDrag();
      drawWire();
    });
  }
  token.addEventListener('click', event => {
    if (event.detail && suppressClick) {
      suppressClick = false;
      return;
    }
    chooseActor(stageState.actor === 'mei' ? 'lin' : 'mei');
  });
  token.addEventListener('keydown', event => {
    if (event.key === 'Escape' && drag) {
      const pointerId = drag.id;
      clearDrag();
      suppressClick = true;
      if (token.hasPointerCapture(pointerId)) token.releasePointerCapture(pointerId);
      drawWire();
      return;
    }
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    chooseActor(event.key === 'ArrowLeft' ? 'mei' : 'lin');
  });
  all('.pr-actor', stage).forEach(button => button.addEventListener('click', () => chooseActor(button.dataset.actor)));
  all('[data-script]').forEach(button => button.addEventListener('click', () => {
    stopPreview();
    stageState.script = button.dataset.script;
    renderStage();
  }));
  play.addEventListener('click', () => {
    if (stageState.playing) { stopPreview(); renderStage(); }
    else preview();
  });
  extend.addEventListener('click', () => {
    stopPreview();
    stageState.extended = !stageState.extended;
    renderStage();
  });
  motion.addEventListener('change', () => { if (motion.matches) { stopPreview(); renderStage(); } });
  new ResizeObserver(() => drawWire(drag?.point)).observe(stage);
  stageEntry.observe(stage);

  function scriptNote(extended, script) {
    const note = scriptNotes[script];
    return extended ? bi(`${note.en} ${nextNote.en}`, `${note.zh} ${nextNote.zh}`) : note;
  }

  const deskContext = bi('The door closed and the lights dimmed.', '门关上了，灯光也暗了下来。');
  const deskOptions = {
    this: {
      line: bi('<mark>This</mark> was the signal to start.', '<mark>这</mark>就是开始的信号。'),
      note: bi('Two things happen. “This” could point to either event or to both together.', '这里发生了两件事。this 可能指其中一件，也可能指两件事一起发生。')
    },
    closing: {
      line: bi('<mark>The closing door</mark> was the signal to start.', '<mark>关门</mark>就是开始的信号。'),
      note: bi('The closing door is the cue. The lights can still dim.', '开场信号是关门。灯光也可以同时变暗。')
    },
    lights: {
      line: bi('<mark>The dimming lights</mark> were the signal to start.', '<mark>灯光变暗</mark>就是开始的信号。'),
      note: bi('The lights dimming is the cue. The plural noun “lights” takes “were.”', '开场信号是灯光变暗。主语 lights 是复数，所以用 were。')
    }
  };
  let deskChoice = 'this';
  const deskArt = $('#desk-art');
  const deskEntry = new IntersectionObserver(([item]) => {
    if (!item.isIntersecting) return;
    deskEntry.disconnect();
    deskArt.dataset.event = deskChoice;
  }, { threshold: .35 });
  if (motion.matches) deskArt.dataset.event = deskChoice;
  else deskEntry.observe(deskArt);
  motion.addEventListener('change', () => {
    if (motion.matches) deskArt.dataset.event = deskChoice;
  });
  function renderDesk() {
    const option = deskOptions[deskChoice];
    press('desk', deskChoice);
    bilingualLine('#desk-context', '#desk-context-translation', deskContext);
    bilingualLine('#desk-rewrite', '#desk-rewrite-translation', option.line);
    set('#desk-note', option.note);
  }
  all('[data-desk]').forEach(button => button.addEventListener('click', () => {
    deskChoice = button.dataset.desk;
    deskEntry.disconnect();
    deskArt.dataset.event = deskChoice;
    renderDesk();
  }));

  const photoAlt = bi('Three Apollo 11 astronauts in white spacesuits sit in front of an image of the Moon.',
    '三位阿波罗11号航天员身穿白色航天服，坐在月球图像前。');
  const crew = {
    armstrong: bi('Left. Neil Armstrong commanded the mission and walked on the Moon.', '左侧是任务指令长尼尔·阿姆斯特朗。他登上了月球表面。'),
    collins: bi('Center. Michael Collins piloted Columbia in lunar orbit.', '中间是迈克尔·柯林斯。他驾驶哥伦比亚号指令舱绕月飞行。'),
    aldrin: bi('Right. Buzz Aldrin was the lunar module pilot and walked on the Moon.', '右侧是登月舱驾驶员巴兹·奥尔德林。他登上了月球表面。')
  };
  const captions = {
    draft: {
      line: bi('Neil Armstrong, Michael Collins, and Buzz Aldrin flew to the Moon. <mark>He</mark> stayed in lunar orbit.',
        '尼尔·阿姆斯特朗、迈克尔·柯林斯和巴兹·奥尔德林飞往月球。<mark>他</mark>留在了月球轨道上。'),
      note: bi('“He” could mean any of the three people named.', '前一句提到三个人，he 可以指其中任何一位。')
    },
    name: {
      line: bi('Neil Armstrong, Michael Collins, and Buzz Aldrin flew to the Moon. <mark>Collins</mark> stayed in lunar orbit.',
        '尼尔·阿姆斯特朗、迈克尔·柯林斯和巴兹·奥尔德林飞往月球。<mark>柯林斯</mark>留在了月球轨道上。'),
      note: bi('Naming Collins tells a visitor exactly who stayed in orbit.', '补上柯林斯的姓，读者就知道是谁留在了轨道上。')
    },
    focus: {
      line: bi('<mark>Michael Collins</mark> stayed in lunar orbit. <mark>He</mark> piloted the command module Columbia.',
        '<mark>迈克尔·柯林斯</mark>留在月球轨道上。<mark>他</mark>驾驶哥伦比亚号指令舱。'),
      note: bi('The first sentence sets up Collins. “He” carries the same person into the next sentence.', '第一句先介绍柯林斯。下一句的 he 接着说的还是他。')
    }
  };
  let crewChoice = 'collins';
  let captionChoice = 'draft';
  function renderCrew() {
    $('#apollo-image').dataset.person = crewChoice;
    $('#apollo-image img').alt = Lab.L(photoAlt);
    press('person', crewChoice);
    set('#apollo-person', crew[crewChoice]);
  }
  function renderCaption() {
    const option = captions[captionChoice];
    press('caption', captionChoice);
    bilingualLine('#apollo-label', '#apollo-translation', option.line);
    set('#apollo-note', option.note);
  }
  all('button[data-person]').forEach(button => button.addEventListener('click', () => {
    crewChoice = button.dataset.person;
    renderCrew();
  }));
  all('[data-caption]').forEach(button => button.addEventListener('click', () => {
    if (captionChoice !== button.dataset.caption) clearCaptionAudio();
    captionChoice = button.dataset.caption;
    if (captionChoice !== 'draft') { crewChoice = 'collins'; renderCrew(); }
    renderCaption();
  }));
  const plain = text => text.replace(/<[^>]*>/g, '');
  const captionAudio = {
    start: bi('Starting English audio…', '正在准备英文朗读……'),
    finished: bi('English reading finished.', '英文朗读结束。'),
    stopped: bi('Audio stopped. You can try again.', '朗读已停止，可以再试一次。'),
    unavailable: bi('Audio is unavailable here. You can still read the label above.', '这里暂时无法播放音频。可以阅读上方的展签。')
  };
  let audioRequest = null;
  const audioStatus = $('#caption-audio-status');
  function showCaptionAudio(message) {
    audioStatus.hidden = !message;
    audioStatus.textContent = Lab.L(message);
  }
  function clearCaptionAudio() {
    if (audioRequest) {
      audioRequest = null;
      Lab.stopSpeech();
    }
    showCaptionAudio(null);
  }
  $('#caption-speak').addEventListener('click', () => {
    const request = audioRequest = {};
    showCaptionAudio(captionAudio.start);
    const finishReading = message => {
      if (audioRequest !== request) return;
      audioRequest = null;
      showCaptionAudio(message);
    };
    Lab.speak(plain(captions[captionChoice].line.en), {
      lang: 'en',
      onend: ok => finishReading(ok ? captionAudio.finished : captionAudio.stopped)
    });
    Lab.whenSpoken().then(() => finishReading(captionAudio.unavailable));
  });

  const filmTitle = bi('The Flight of Apollo 11, a NASA film', 'NASA 纪录片《阿波罗11号的飞行》');
  $('#mission-film').addEventListener('toggle', event => {
    const slot = $('#film-slot');
    if (!event.currentTarget.open) { slot.replaceChildren(); return; }
    const player = document.createElement('iframe');
    player.src = 'https://www.youtube-nocookie.com/embed/qUe5IpDBcsM';
    player.title = Lab.L(filmTitle);
    player.allowFullscreen = true;
    player.allow = 'encrypted-media; picture-in-picture';
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    slot.replaceChildren(player);
  });

  const question = (q, options, explain) => ({ q, options, explain, answer: 0 });
  const quizExample = (english, chinese, prompt, promptZh) => bi(
    `<span lang="en">“${english}”</span> ${prompt}`,
    `<span lang="en">“${english}”</span> <span class="pr-quiz-gloss">${chinese}</span> ${promptZh}`
  );
  const questions = [
    question(
      quizExample('The paper star swayed. It caught the light.', '纸星晃了晃，映着灯光。',
        'What is the antecedent of “it”?', 'it 的先行词是什么？'),
      [bi('The paper star', 'The paper star（纸星）'), bi('The light', 'The light（灯光）'), bi('The action of catching the light', '映着灯光这个动作')],
      bi('The paper star is the thing that caught the light. Its name appears in the first sentence.', '映着灯光的是纸星。第一句已经写出它的名字。')
    ),
    question(
      quizExample('Nina called Rosa when she arrived.', '妮娜给罗莎打了电话，当时她刚到。',
        'Why is “she” unclear?', 'she 的指向为什么不清楚？'),
      [bi('Either Nina or Rosa could have arrived.', '到达的人可能是妮娜，也可能是罗莎。'), bi('“She” must refer to both people.', 'she 必须同时指两个人。'), bi('“She” always refers to the first name.', 'she 总是指第一个人名。')],
      bi('Both names fit “she.” The order of the names alone does not tell us who arrived.', '两个人名都可以和 she 搭配。仅凭名字的先后顺序，无法确定谁到了。')
    ),
    question(
      quizExample('The lanterns fell. It broke.', '几盏灯掉了下来。它摔坏了。',
        'What should you change if all the lanterns broke?', '如果灯全都摔坏了，该改哪里？'),
      [bi('Change “it” to “they” for plural agreement.', '把 it 改成 they，与复数名词一致。'), bi('Change “lanterns” to “lantern.”', '把 lanterns 改成单数 lantern。'), bi('Move the second sentence to the front.', '把第二句移到前面。')],
      bi('“Lanterns” names more than one object. Use “they” to refer to them as a group.', 'lanterns 指多盏灯。用 they 可以指这些灯。')
    ),
    question(
      quizExample('The bell rang and the doors opened. This startled Sam.', '铃响了，门开了。这让山姆吓了一跳。',
        'The bell startled Sam. What replaces “this”?', '山姆是被铃声吓到的。this 可以换成什么？'),
      [bi('The sound of the bell', 'The sound of the bell（铃声）'), bi('The opening doors', 'The opening doors（门打开了）'), bi('It', 'It（这件事）')],
      bi('The phrase names the exact sound. Readers have two possible events in the first sentence.', '这个短语点明了声音。第一句提到了两件可能让山姆吃惊的事。')
    ),
    question(
      quizExample('Lena waved to Ama because she saw a kite.', '莱娜朝阿玛挥手，因为她看见了一只风筝。',
        'Which version makes it clear that Lena saw the kite?', '哪种改法明确说出是莱娜看见了风筝？'),
      [
        bi('Lena saw a kite and waved to Ama.', 'Lena saw a kite and waved to Ama.（莱娜看见风筝，向阿玛挥手。）'),
        bi('Ama saw a kite, and Lena waved to her.', 'Ama saw a kite, and Lena waved to her.（阿玛看见风筝，莱娜朝她挥手。）'),
        bi('Lena waved to Ama when she saw a kite.', 'Lena waved to Ama when she saw a kite.（莱娜向阿玛挥手，当时她看到了风筝。）')
      ],
      bi('Lena is the one subject for both “saw” and “waved.”', 'saw 和 waved 共用一个主语 Lena。')
    ),
    question(
      bi('In which label can you tell who “he” refers to from the first sentence?', '哪组展签能根据第一句确定第二句的 he 指谁？'),
      [
        bi('Collins stayed in lunar orbit. He piloted Columbia.', 'Collins stayed in lunar orbit. He piloted Columbia.（柯林斯留在月球轨道上。他驾驶哥伦比亚号。）'),
        bi('Armstrong and Collins trained together. He piloted Columbia.', 'Armstrong and Collins trained together. He piloted Columbia.（阿姆斯特朗和柯林斯一起训练。他驾驶哥伦比亚号。）'),
        bi('All three astronauts trained. He piloted Columbia.', 'All three astronauts trained. He piloted Columbia.（三位航天员都参加了训练。他驾驶哥伦比亚号。）')
      ],
      bi('Collins is the only person named in the first label. “He” carries him into the second sentence.', '第一组展签只写了柯林斯一人。第二句的 he 承接上文，指的就是柯林斯。')
    ),
    question(
      quizExample('The guide set the lamp beside the radio. It had a crack.', '向导把灯放在收音机旁边。它有一道裂缝。',
        'What is the best editing move?', '怎样修改最合适？'),
      [bi('Name the object with the crack.', '写出有裂缝的物品名称。'), bi('Use the closest noun every time.', '每次都选离代词最近的名词。'), bi('Change “it” to “they.”', '把 it 换成 they。')],
      bi('Both objects could have a crack and both fit “it.” Find out which one the writer means.', '两件物品都可能有裂缝，也都能用 it。改写前，先确认作者说的是哪件物品。')
    ),
    question(
      quizExample('A cart rolled past. It rattled on the bricks.', '一辆小推车经过。它在砖路上嘎嘎作响。',
        'Why keep “it”?', '为什么可以保留 it？'),
      [bi('“It” clearly refers to the cart and links the sentences.', 'it 明确指小推车，还能让两句话衔接起来。'), bi('A pronoun at the start of a sentence is always clear.', '放在句首的代词指向一定清楚。'), bi('“It” refers to the bricks.', 'it 指砖块。')],
      bi('The cart is the thing that rattles. The pronoun makes the second sentence flow from the first.', '发出响声的是小推车。代词让第二句自然承接第一句。')
    )
  ];
  const finish = bi('You earned a star for finishing.', '完成练习，获得一颗星。');
  const footerStandard = bi('Georgia Grade 7 ELA · Chinese language arts transfer for Grades 8–9',
    '佐治亚州七年级英语语言艺术 · 统编语文八年级《语言要连贯》、九年级《修改润色》的英语应用');
  const voiceControl = bi('Read-aloud settings', '朗读设置');
  const languageNames = { en: bi('English', '英语'), zh: bi('Chinese', '中文') };
  const quiz = $('#pronoun-quiz');
  Lab.quiz(quiz, questions, { count: questions.length });
  const quizHeading = $('.qtext', quiz);
  const quizNext = $('.qnext', quiz);
  const quizFeedback = $('.feedback', quiz);
  quizHeading.tabIndex = -1;
  quizFeedback.setAttribute('role', 'status');
  quizFeedback.tabIndex = -1;
  const quizClip = text => text.replace(/^(?:✅|❌|🎉)\s*/u, '');
  function registerCurrentFeedback() {
    const feedback = quizClip(quizFeedback.textContent);
    if (feedback) quizFeedback.dataset.readPara = JSON.stringify([feedback]);
    else delete quizFeedback.dataset.readPara;
  }
  function showStar() {
    const result = $('.qtext > span[data-noread]', quiz);
    if (!result) return;
    result.removeAttribute('data-noread');
    const star = document.createElement('span');
    star.className = 'pr-quiz-finish';
    star.innerHTML = '<span aria-hidden="true">★</span> ';
    star.append(Lab.L(finish));
    quizHeading.append(star);
  }
  quiz.addEventListener('click', event => {
    registerCurrentFeedback();
    if (event.target.closest('.opt')) quizFeedback.focus({ preventScroll: event.detail !== 0 });
    if (event.target === quizNext) { showStar(); quizHeading.focus(); }
  });
  Lab.onLang(() => {
    renderStage();
    renderDesk();
    renderCrew();
    renderCaption();
    clearCaptionAudio();
    const standard = $('.lab-footer > p');
    if (standard) standard.textContent = Lab.L(footerStandard);
    for (const [selector, label] of [['.lab-voice', voiceControl], ['.lab-theme', Lab.UI.theme]]) {
      const button = $(selector);
      if (button) {
        button.title = Lab.L(label);
        button.setAttribute('aria-label', button.title);
      }
    }
    const player = $('#film-slot iframe');
    if (player) player.title = Lab.L(filmTitle);
    all('.lab-lang button').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang));
      button.setAttribute('aria-label', Lab.L(languageNames[button.dataset.lang]));
    });
    $('.lab-nav .home')?.setAttribute('aria-label', Lab.L(Lab.UI.home));
    if (Lab.subject) $('.lab-nav .crumb a')?.setAttribute('aria-label', Lab.L(Lab.subject));
    registerCurrentFeedback();
    showStar();
  });

  const readPair = (value, lang = Lab.lang) => [Lab.speechNorm(plain(value[lang])), lang];
  const readExample = value => [
    readPair(value, 'en'),
    ...(Lab.lang === 'zh' ? [readPair(value, 'zh')] : [])
  ];
  Lab.readAll(() => {
    const labels = all('.pr-section [data-zh], .pr-section [data-zh-html], .pronoun-hero [data-zh], .pronoun-hero [data-zh-html], main [data-nav], .lab-nav [data-zh], .lab-footer [data-zh]')
      .map(node => readPair(bi(node.dataset.en ?? node.dataset.enHtml ?? node.dataset.nav ?? node.textContent,
        node.dataset.zh ?? node.dataset.zhHtml ?? node.dataset.navZh)));
    const dynamic = [
      ...Object.values(stageText), ...Object.values(actors).flatMap(actor => [actor.name, actor.action]),
      ...Object.values(deskOptions).map(option => option.note), ...Object.values(crew),
      ...Object.values(captions).map(option => option.note), ...Object.values(captionAudio),
      ...Object.values(languageNames), photoAlt, filmTitle, finish, footerStandard, voiceControl, Lab.UI.theme
    ].map(value => readPair(value));
    const narration = Object.keys(scriptNotes).flatMap(script => [
      readPair(scriptNote(false, script)), readPair(scriptNote(true, script))
    ]);
    const examples = [
      ...Object.keys(actors).flatMap(key => Object.values(scriptLines(key))), nextLine, deskContext,
      ...Object.values(deskOptions).map(option => option.line), ...Object.values(captions).map(option => option.line)
    ].flatMap(readExample);
    const practice = all('.pr-map > p[lang]').filter(node => !node.classList.contains('pr-zh-only') || Lab.lang === 'zh')
      .map(node => [Lab.speechNorm(node.innerHTML.replace(/<rt>.*?<\/rt>/g, '')), node.lang.slice(0, 2)]);
    return [...labels, ...dynamic, ...narration, ...examples, ...practice,
      ...Lab.blockTexts($('.pronoun-hero')), ...Lab.blockTexts($('main'))];
  });

  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(() => {
      const quizTexts = questions.flatMap(item => [
        readPair(item.q), ...item.options.map(option => readPair(option)), readPair(item.explain),
        [quizClip(Lab.L(Lab.UI.wrong) + Lab.L(item.options[item.answer])), Lab.lang]
      ]);
      const counters = questions.map((_, i) => [Lab.fmt(Lab.UI.q, { n: i + 1, t: questions.length }), Lab.lang]);
      const results = Array.from({ length: questions.length + 1 }, (_, score) => {
        const result = quizClip(Lab.fmt(Lab.UI.done, { s: score, t: questions.length }));
        return [`${result} ${Lab.L(finish)}`, Lab.lang];
      });
      return [...quizTexts, ...counters, ...results, [quizClip(Lab.L(Lab.UI.right)), Lab.lang],
        ...[Lab.UI.nextQ, Lab.UI.again].map(value => readPair(value))];
    });
  }
})();
