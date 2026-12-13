(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const put = (element, words) => {
    const text = L(words);
    if (element.dataset.dramaText !== text) {
      element.textContent = text;
      element.dataset.dramaText = text;
    }
  };

  const title = pair('When Does Qiao Find Out They Were Invited?', '小乔什么时候知道自己受邀？');
  const site = pair('Genius Classroom', '天才课堂');
  const textbook = pair('Grade 9 Chinese, Book 2, Unit 5 · Reading and staging drama', '统编语文九年级下册第五单元 · 活动·探究：戏剧阅读与排演');
  const sceneNames = [pair('Scene One', '第一场'), pair('Scene Two', '第二场')];
  const direction = pair('Stage direction', '舞台说明');
  const lin = pair('Lin speaks', '小林的台词');
  const qiao = pair('Qiao speaks', '小乔的台词');

  const script = [
    { kind: direction, text: pair('Lin enters with an invitation in hand.', '小林拿着一封请柬上场。'), hold: 2250 },
    { kind: lin, text: pair('“This invitation is for Qiao. I’ll leave it here.”', '“这是给小乔的请柬。我就放这儿吧。”'), hold: 3350 },
    { kind: direction, text: pair('Lin slips the invitation behind the lantern.', '小林把请柬放到灯笼后面。'), hold: 2850 },
    { kind: direction, text: pair('Lin exits. The table, lantern, and invitation stay in place.', '小林下场。桌子、灯笼和请柬都留在原处。'), hold: 2800 },
    { kind: direction, text: pair('Qiao enters and stops just inside the door.', '小乔上场，在门内停下。'), hold: 2450 },
    { kind: qiao, text: pair('“I suppose they forgot me.”', '“他们大概把我忘了吧。”'), hold: 3650 },
    { kind: direction, text: pair('Qiao crosses to the table, finds the invitation, and opens it.', '小乔走到桌边，找到请柬，拆开信封。'), hold: 2950 },
    { kind: qiao, text: pair('“My name! They saved me a seat.”', '“是我的名字！他们给我留了座位。”') }
  ];
  const notes = {
    fresh: pair('The action here follows the printed script.', '这一段动作沿用原剧本的安排。'),
    early: pair('In rehearsal, Qiao arrives before Lin speaks and listens from the door.', '试排时，小乔在小林开口前上场，站在门边听。'),
    stays: pair('Qiao is already at the door when Scene Two begins.', '试排时，第二场开始，小乔已经站在门边了。'),
    front: pair('In rehearsal, Lin leaves the invitation at the door-side edge.', '试排时，小林把请柬放在靠门的桌沿。'),
    frontFind: pair('Qiao can see an envelope from the door. At the table, the name comes into view.', '小乔在门边就能看见信封，到了桌边才看清姓名。'),
    frontOpen: pair('Qiao picks up the envelope from its new spot and opens it.', '小乔从靠门的桌沿拿起信封并拆开。'),
    joke: pair('Qiao already heard who it was for. The line could sound like a joke.', '小乔已经听见请柬是给谁的。这句台词可以说得像在开玩笑。'),
    line: pair('The rehearsal keeps the original dialogue.', '这次试排沿用原来的台词。')
  };
  const knowledge = {
    blocked: pair('Qiao missed Lin’s line. The lantern blocks the view of the envelope.', '小乔没听到小林的台词。灯笼又挡住了信封。'),
    visible: pair('Qiao sees an envelope from the door. The name is still too small to read.', '小乔在门边能看见信封，上面的名字太小，还看不清。'),
    heard: pair('Qiao heard Lin say who the invitation was for.', '小乔听见了小林的话，知道请柬是给自己的。'),
    audience: pair('The audience heard Lin name Qiao and watched Lin place the envelope.', '观众听见小林说出了小乔的名字，也看见了小林把请柬放下。'),
    lin: pair('Lin has left the stage. Lin knows the recipient and the envelope’s location.', '小林已经下场，但知道请柬是给谁的，也知道它放在哪里。')
  };
  const mapLabels = {
    blocked: pair('Qiao · view blocked', '小乔 · 视线被挡住'),
    visible: pair('Qiao · envelope in view', '小乔 · 看得见信封'),
    heard: pair('Qiao · heard Lin earlier', '小乔 · 先前听到了台词'),
    audience: pair('Audience · remembers Scene One', '观众 · 记得第一场的线索'),
    lin: pair('Lin · offstage', '小林 · 已经下场')
  };
  const comparisons = {
    blocked: pair('In both versions, Qiao missed Lin’s line and can’t see the envelope. The audience knows Qiao was invited, and Qiao still feels left out.', '两版中，小乔都没听见小林说话，也没看见信封。观众知道小乔受到了邀请，小乔却以为没人记得自己。'),
    visible: pair('In this rehearsal, Qiao can see the envelope from the door and can read the name after walking to the table.', '这版试排中，小乔在门边能看见信封，走到桌边才能读到收信人的名字。'),
    heard: pair('When Qiao enters early, Qiao hears Lin say who the invitation is for. Qiao can deliver the same line as a joke.', '小乔提前上场，听见小林说请柬是给自己的。同一句台词就可以说得像在开玩笑。'),
    audience: pair('In Scene Two, the audience still remembers that Lin said the invitation was for Qiao.', '观众在第二场仍记得小林说过请柬是给小乔的。'),
    lin: pair('Lin leaves in Scene One in both versions. The envelope stays behind as evidence.', '两版里，小林都在第一场下场。留下的请柬成了第二场的线索。')
  };
  const bookNotes = [
    pair('Open the book to act out Quince’s search for the date.', '翻开道具书，演一演昆斯查日期的动作。'),
    pair('An actor can use an ordinary book as the almanac. Point to the date on a page and say the line.', '演员可以用普通的书当历书。用手指出书里的日期，再念出台词。')
  ];
  const playLabel = pair('Play', '播放');
  const pauseLabel = pair('Pause', '暂停');
  const cueCounter = pair('{n} of {total}', '第 {n} 条，共 {total} 条');
  const voiceLabel = pair('Read-aloud voice', '朗读声音');
  const stageStatus = pair('The stage now follows the printed script.', '舞台已切换为按原剧本排演。');
  const languageLabels = [pair('English', '英语'), pair('Chinese', '中文')];
  const questions = [
    {
      q: pair('Which sentence is a stage direction?', '哪一句是舞台说明？'),
      options: [
        pair('Lin slips the invitation behind the lantern.', '小林把请柬放到灯笼后面。'),
        pair('“This invitation is for Qiao.”', '“这是给小乔的请柬。”'),
        pair('“I suppose they forgot me.”', '“他们大概把我忘了吧。”'),
        pair('“They saved me a seat.”', '“他们给我留了座位。”')
      ],
      answer: 0,
      explain: pair('It describes an action for the actor. The other choices are words spoken by a character.', '这一句写的是演员要做的动作。其他三句是角色说出来的话。')
    },
    {
      q: pair('As printed, who is present when Lin names the invited guest?', '按剧本演，小林说出受邀者的名字时，谁在台上？'),
      options: [
        pair('Lin alone.', '只有小林。'),
        pair('Qiao alone.', '只有小乔。'),
        pair('Lin and Qiao.', '小林和小乔。'),
        pair('The stage is empty.', '台上没有人。')
      ],
      answer: 0,
      explain: pair('Lin speaks, sets down the invitation, and leaves in Scene One. Qiao enters in Scene Two.', '第一场，小林说完台词，放下请柬，随后下场。小乔到第二场才上场。')
    },
    {
      q: pair('Which detail shows the audience that it’s the same invitation in both scenes?', '哪项安排能让观众看出两场戏用的是同一封请柬？'),
      options: [
        pair('The invitation stays where Lin left it.', '请柬留在小林放下它的地方。'),
        pair('The envelope disappears when the light changes.', '灯光一变，信封就消失了。'),
        pair('Qiao brings a second invitation onstage.', '小乔带着另一封请柬上场。'),
        pair('The stage crew moves the invitation without showing it.', '舞台工作人员悄悄把请柬挪走。')
      ],
      answer: 0,
      explain: pair('The position carries across the scene change. That connects the invitation Qiao finds to the one Lin left.', '换场时，请柬的位置没变。小乔找到的正是小林留下的那一封。')
    },
    {
      q: pair('In the printed script, what makes “I suppose they forgot me” an example of dramatic irony?', '按原剧本演，“他们大概把我忘了吧”这句为何带有戏剧反讽？'),
      options: [
        pair('The audience knows about Qiao’s invitation before Qiao does.', '观众比小乔先知道小乔受到了邀请。'),
        pair('Qiao knows who the invitation is for before the audience does.', '小乔比观众先知道请柬是给谁的。'),
        pair('The audience and Qiao learn about the invitation together.', '观众和小乔同时知道有这封请柬。'),
        pair('Everyone onstage can read the address from the door.', '台上的角色都能在门边看清收信人。')
      ],
      answer: 0,
      explain: pair('The audience heard Lin name Qiao. Qiao missed that clue, so the audience understands the mistake.', '观众听见小林说出了小乔的名字。小乔错过了这条线索，观众便听出了这句台词里的误会。')
    },
    {
      q: pair('With a late entrance and the envelope at the door-side edge, what changes for Qiao?', '如果小乔仍在第二场上场，请柬却放在靠门的桌沿，小乔会多知道什么？'),
      options: [
        pair('Qiao can see an envelope before reading the name.', '小乔还没看清姓名，就能先看见信封。'),
        pair('Qiao hears Lin name the invited guest.', '小乔听到小林说出受邀者的名字。'),
        pair('Qiao knows the name as soon as the stage lights change.', '灯光一变，小乔就知道收信人的姓名。'),
        pair('Qiao has already opened the envelope before entering.', '小乔上场前就拆开了信封。')
      ],
      answer: 0,
      explain: pair('The new spot puts the envelope in view. Qiao still arrives too late to hear Lin.', '新位置让小乔能看见信封。小乔还是来得晚，没听见小林的话。')
    },
    {
      q: pair('Which evidence best supports playing Qiao’s line as a joke?', '哪条证据最能支持把小乔的台词说得像在开玩笑？'),
      options: [
        pair('In rehearsal, Qiao is at the door when Lin says the invitation is for Qiao.', '试排时，小林说出收信人是小乔，而小乔就站在门边。'),
        pair('The invitation is made of paper.', '请柬是纸做的。'),
        pair('The table remains in place across both scenes.', '两场戏的桌子都摆在同一个地方。'),
        pair('Lin exits before the lights change.', '小林在灯光变化前下场。')
      ],
      answer: 0,
      explain: pair('Qiao hears Lin say the invitation is for Qiao. An actor can use that knowledge to give the line a playful tone.', '小乔亲耳听见小林说请柬是给自己的。演员可以据此用俏皮的语气说出台词。')
    },
    {
      q: pair('Why do the Folger editors have Quince take out a book?', '福尔杰版的编者为什么写昆斯拿出一本书？'),
      options: [
        pair('An ordinary book can represent the almanac onstage.', '普通的书可以在台上代表历书。'),
        pair('Quince needs to read the cover aloud.', '昆斯需要大声念出书名。'),
        pair('The audience must check the dates themselves.', '观众必须亲手查日期。'),
        pair('The actors are rehearsing a scene in a library.', '演员们正在排练发生在图书馆的一场戏。')
      ],
      answer: 0,
      explain: pair('The story calls for checking a date. The actor’s action and dialogue can make an ordinary prop serve that purpose.', '故事里的角色要查日期。演员通过动作和台词，就能让普通的道具书充当历书。')
    },
    {
      q: pair('What shows that Qiao first learns about the invitation in Scene Two of the printed script?', '哪条证据表明，按原剧本演，小乔到第二场才知道自己受邀？'),
      options: [
        pair('Qiao enters after Lin leaves and first reads the invitation at the table.', '小乔在小林下场后才上场，走到桌边才第一次读到请柬。'),
        pair('Both characters walk across the stage.', '两个人物都从台上走过。'),
        pair('The same actor plays Lin in both stagings.', '两版演出都由同一个演员扮演小林。'),
        pair('The lantern is brighter than the envelope.', '灯笼比信封亮。')
      ],
      answer: 0,
      explain: pair('The entrance explains why Qiao missed the first clue. The discovery shows exactly when Qiao learns the news.', '上场时机解释了小乔为什么错过第一条线索。拆开信封的动作交代了小乔何时得知自己受邀。')
    }
  ];

  const printed = { spot: 'back', entry: 'late' };
  const rehearsal = { spot: 'back', entry: 'early' };
  const spots = { back: [40, 36], front: [62, 49] };
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const stage = $('#stage-frame');
  const floor = $('#stage-floor');
  const envelope = $('#envelope');
  const slider = $('#cues');
  const play = $('#play');
  const actors = { lin: $('#lin'), qiao: $('#qiao') };
  let version = 'script';
  let lens = 'qiao';
  let bookOpen = false;
  let cue = 0;
  let playing = !motion.matches && !Lab.collectAll;
  let visible = false;
  let timer;
  let drag = null;
  let skipClick = false;
  let announcement;

  const activeStaging = () => version === 'script' ? printed : rehearsal;
  const setPressed = (key, value) => $$('button[data-' + key + ']').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset[key] === value));
  });
  function place(element, [x, y]) {
    element.style.setProperty('--x', x);
    element.style.setProperty('--y', y);
  }
  function setActor(actor, position, onstage) {
    place(actor, position);
    actor.dataset.offstage = String(!onstage);
  }
  function renderStage() {
    const { entry, spot } = activeStaging();
    const qiaoOnstage = cue >= (entry === 'early' ? 0 : 4);
    setActor(actors.lin, cue < 3 ? [24, 53] : [8, 59], cue < 3);
    setActor(actors.qiao, cue >= 6 ? [63, 69] : qiaoOnstage ? [83, 57] : [92, 59], qiaoOnstage);
    stage.dataset.night = String(cue >= 4);
    floor.toggleAttribute('data-opening', cue === 0 && playing && !drag);
    envelope.dataset.open = String(cue >= 6);
    if (!drag?.moved) place(envelope, cue < 2 ? [30, 59] : cue >= 6 ? [55, 70] : spots[spot]);
  }
  function rehearsalNote() {
    if (cue <= 1 && rehearsal.entry === 'early') return notes.early;
    if (cue === 2 && rehearsal.spot === 'front') return notes.front;
    if (cue === 4 && rehearsal.entry === 'early') return notes.stays;
    if (cue === 5 && rehearsal.entry === 'early') return notes.joke;
    if (cue === 5 && rehearsal.spot === 'front') return notes.frontFind;
    if (cue === 6 && rehearsal.spot === 'front') return notes.frontOpen;
    return script[cue].kind === direction ? notes.fresh : notes.line;
  }
  function renderCue() {
    const { kind, text } = script[cue];
    const scene = cue >= 4 ? 1 : 0;
    put($('#cue-kind'), kind);
    put($('#cue-copy'), text);
    put($('#stage-scene'), sceneNames[scene]);
    $('#current-cue').dataset.direction = String(kind === direction);
    const note = $('#stage-note');
    note.hidden = version === 'script';
    put(note, rehearsalNote());
    slider.value = cue;
    const progress = Lab.fmt(cueCounter, { n: cue + 1, total: script.length });
    $('#cue-value').textContent = progress;
    slider.setAttribute('aria-valuetext', progress + ' · ' + L(sceneNames[scene]));
    $$('[data-cue]').forEach(button => {
      button.setAttribute('aria-current', Number(button.dataset.cue) === scene * 4 ? 'step' : 'false');
    });
    put(play, playing ? pauseLabel : playLabel);
    renderStage();
  }
  function renderComparison() {
    const idea = staging => {
      if (lens !== 'qiao') return lens;
      if (staging.entry === 'early') return 'heard';
      return staging.spot === 'front' ? 'visible' : 'blocked';
    };
    for (const [name, staging] of [['script', printed], ['rehearsal', rehearsal]]) {
      const card = $('#' + name + '-view');
      const reading = idea(staging);
      card.dataset.map = reading;
      card.dataset.letter = staging.spot;
      put($('#' + name + '-reading'), mapLabels[reading]);
      put($('#' + name + '-evidence'), knowledge[reading]);
    }
    put($('#compare-result'), comparisons[idea(rehearsal)]);
    setPressed('lens', lens);
  }
  function renderChoices() {
    setPressed('version', version);
    setPressed('spot', activeStaging().spot);
    setPressed('entry', activeStaging().entry);
    setPressed('compare-spot', rehearsal.spot);
    setPressed('compare-entry', rehearsal.entry);
    renderComparison();
  }
  function schedule() {
    clearTimeout(timer);
    if (playing && visible && !document.hidden && cue < script.length - 1) {
      timer = setTimeout(() => goTo(cue + 1), script[cue].hold);
    }
  }
  function announce(text) {
    announcement = text;
    put($('#stage-status'), text);
  }
  function goTo(next, manual = false) {
    const changesScene = cue === 3 && next === 4 && playing && !motion.matches;
    if (manual) playing = false;
    if (next !== cue) stage.classList.toggle('scene-change', changesScene);
    cue = next;
    if (cue === script.length - 1) playing = false;
    renderCue();
    if (manual) announce(script[cue].text);
    schedule();
  }
  function revise(key, value, preview) {
    playing = false;
    version = 'rehearsal';
    rehearsal[key] = value;
    renderChoices();
    goTo(preview ?? (key === 'entry' ? (value === 'early' ? 1 : 4) : (cue === 5 ? 5 : 2)));
    announce(rehearsalNote());
  }
  function replay() {
    playing = true;
    goTo(0);
  }
  function renderBook() {
    $('#book').setAttribute('aria-pressed', String(bookOpen));
    put($('#book-note'), bookNotes[Number(bookOpen)]);
  }
  function renderPrinted() {
    $('#printed-pages').replaceChildren(...sceneNames.map((name, index) => {
      const article = document.createElement('article');
      const heading = document.createElement('h3');
      put(heading, name);
      article.append(heading);
      for (const { kind, text } of script.slice(index * 4, index * 4 + 4)) {
        const paragraph = document.createElement('p');
        const label = document.createElement('span');
        put(label, kind);
        paragraph.append(label, document.createTextNode(Lab.lang === 'zh' ? '。' : '. '), document.createTextNode(L(text)));
        article.append(paragraph);
      }
      return article;
    }));
  }

  function pointerPosition(event) {
    const rect = floor.getBoundingClientRect();
    return [(event.clientX - rect.left) / rect.width * 100, (event.clientY - rect.top) / rect.height * 100];
  }
  function nearestSpot([x, y]) {
    const [bx, by] = spots.back;
    const [fx, fy] = spots.front;
    const ratio = floor.clientHeight / floor.clientWidth;
    return Math.hypot(x - bx, (y - by) * ratio) <= Math.hypot(x - fx, (y - fy) * ratio) ? 'back' : 'front';
  }
  envelope.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    playing = false;
    renderCue();
    schedule();
    skipClick = false;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
    envelope.setPointerCapture(event.pointerId);
  });
  envelope.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 7) return;
    drag.moved = true;
    const point = pointerPosition(event).map(value => Math.min(94, Math.max(6, value)));
    floor.dataset.dragging = nearestSpot(point);
    place(envelope, point);
  });
  envelope.addEventListener('pointerup', event => {
    if (!drag || drag.id !== event.pointerId) return;
    const moved = drag.moved;
    drag = null;
    delete floor.dataset.dragging;
    if (moved) {
      skipClick = true;
      revise('spot', nearestSpot(pointerPosition(event)));
    }
  });
  const cancelDrag = () => {
    if (!drag) return;
    drag = null;
    delete floor.dataset.dragging;
    renderStage();
  };
  envelope.addEventListener('pointercancel', cancelDrag);
  envelope.addEventListener('lostpointercapture', cancelDrag);
  envelope.addEventListener('click', event => {
    if (skipClick && event.detail !== 0) { skipClick = false; return; }
    revise('spot', activeStaging().spot === 'back' ? 'front' : 'back');
  });

  play.addEventListener('click', () => {
    if (cue === script.length - 1) return replay();
    playing = !playing;
    renderCue();
    schedule();
  });
  $('#replay').addEventListener('click', replay);
  slider.addEventListener('input', () => goTo(Number(slider.value), true));
  $$('[data-cue]').forEach(button => button.addEventListener('click', () => goTo(Number(button.dataset.cue), true)));
  $$('[data-version]').forEach(button => button.addEventListener('click', () => {
    playing = false;
    version = button.dataset.version;
    renderChoices();
    renderCue();
    schedule();
    announce(version === 'script' ? stageStatus : rehearsalNote());
  }));
  $$('[data-spot]').forEach(button => button.addEventListener('click', () => revise('spot', button.dataset.spot)));
  $$('[data-entry]').forEach(button => button.addEventListener('click', () => revise('entry', button.dataset.entry)));
  $$('[data-lens]').forEach(button => button.addEventListener('click', () => {
    lens = button.dataset.lens;
    renderComparison();
  }));
  $$('[data-compare-entry], [data-compare-spot]').forEach(button => button.addEventListener('click', () => {
    lens = 'qiao';
    if (button.dataset.compareEntry) revise('entry', button.dataset.compareEntry, 5);
    else revise('spot', button.dataset.compareSpot, 5);
  }));
  $('#book').addEventListener('click', () => {
    bookOpen = !bookOpen;
    renderBook();
  });
  $('#read-cue').addEventListener('click', () => {
    playing = false;
    renderCue();
    schedule();
    Lab.speak(L(script[cue].text));
  });
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', event => {
    if (event.matches) {
      playing = false;
      renderCue();
      schedule();
    }
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    }, { threshold: .25 }).observe(stage);
  } else {
    visible = true;
    schedule();
  }

  const stillText = $$('[data-zh],[data-zh-html],[data-nav]', $('.drama')).flatMap(element => {
    const rows = [];
    if (element.hasAttribute('data-zh') || element.hasAttribute('data-zh-html')) {
      const plain = html => {
        const template = document.createElement('template');
        template.innerHTML = html;
        return template.content.textContent.trim();
      };
      const english = element.dataset.enHtml || element.dataset.en || element.textContent;
      rows.push(pair(plain(english), plain(element.dataset.zhHtml || element.dataset.zh)));
    }
    if (element.dataset.nav) rows.push(pair(element.dataset.nav, element.dataset.navZh));
    return rows;
  });
  const cueText = script.flatMap(({ kind, text }) => [kind, text, pair(kind.en + '. ' + text.en, kind.zh + '。' + text.zh)]);
  const quizText = questions.flatMap(q => [
    q.q, ...q.options, q.explain,
    pair(Lab.UI.wrong.en + q.options[q.answer].en, Lab.UI.wrong.zh + q.options[q.answer].zh)
  ]);
  const authored = [
    ...stillText, ...sceneNames, ...cueText, ...Object.values(notes), ...Object.values(knowledge),
    ...Object.values(mapLabels), ...Object.values(comparisons), ...bookNotes, ...languageLabels,
    title, site, textbook, playLabel, pauseLabel, voiceLabel, stageStatus, Lab.UI.theme, Lab.UI.right,
    Lab.UI.nextQ, Lab.UI.again, Lab.UI.prev, Lab.UI.next, Lab.UI.all, pair('EN', '中文')
  ];
  const rows = (items, lang) => items.map(item => [item[lang], lang]);

  Lab.ready(() => {
    const quiz = $('#quiz');
    Lab.quiz(quiz, questions, { count: questions.length });
    const question = $('.qtext', quiz);
    const feedback = $('.feedback', quiz);
    question.tabIndex = feedback.tabIndex = -1;
    feedback.setAttribute('role', 'status');
    $('.explain', quiz).id = 'drama-quiz-explanation';
    feedback.setAttribute('aria-describedby', 'drama-quiz-explanation');
    quiz.addEventListener('click', event => {
      if (event.detail === 0 && event.target.closest('.qnext, .opt')) {
        (event.target.closest('.qnext') ? question : feedback).focus();
      }
    });
    const footer = $('.lab-footer > p');
    const photo = $('.stage-photo img');
    const alt = pair(photo.alt, photo.dataset.altZh);
    // The shared footer can include the next catalog topic before its page is published.
    const nextTopic = Lab.subject?.topics[Lab.subject.topics.indexOf(Lab.topic) + 1];
    if (nextTopic?.soon) $('.lab-footer .next')?.remove();
    const topicLinkLabels = $$('[data-zh]', $('.lab-nav')).concat($$('[data-zh]', $('.lab-footer')))
      .map(element => pair(element.dataset.en || element.textContent, element.dataset.zh));
    Lab.onLang(() => {
      renderCue();
      renderChoices();
      renderBook();
      renderPrinted();
      if (announcement) put($('#stage-status'), announcement);
      if (footer) put(footer, textbook);
      photo.alt = L(alt);
      $('.lab-nav .home')?.setAttribute('aria-label', L(site));
      if (Lab.subject) $('.lab-nav .crumb a')?.setAttribute('aria-label', L(Lab.subject));
      $$('.lab-lang button').forEach((button, index) => {
        button.setAttribute('aria-label', L(languageLabels[index]));
        button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang));
      });
      for (const [button, text] of [['.lab-voice', voiceLabel], ['.lab-theme', Lab.UI.theme]]) {
        const control = $(button);
        if (!control) continue;
        control.setAttribute('aria-label', L(text));
        control.title = L(text);
      }
    });
    const themeButton = $('.lab-theme');
    const colorScheme = matchMedia('(prefers-color-scheme: dark)');
    const updateTheme = () => {
      const theme = document.documentElement.dataset.theme;
      themeButton?.setAttribute('aria-pressed', String(theme ? theme === 'dark' : colorScheme.matches));
    };
    updateTheme();
    window.addEventListener('labtheme', updateTheme);
    colorScheme.addEventListener('change', updateTheme);
    for (const [key, position] of Object.entries(spots)) {
      const mark = $('#' + key + '-mark');
      mark.style.left = position[0] + '%';
      mark.style.top = position[1] + '%';
    }
    const labels = [...authored, ...topicLinkLabels, alt];
    Lab.readAll(() => rows(labels, Lab.lang));
    if (Lab.collectAll) {
      Lab.registerPool(['en', 'zh'].flatMap(lang => rows([...labels, ...quizText], lang)));
    }
  });
})();
