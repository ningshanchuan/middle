(() => {
  const pair = (en, zh) => ({ en, zh });
  const shots = [
    {
      name: pair('Wide shot', '远景'),
      position: pair('High on the walkway', '高处过道'),
      heading: pair('Wide shot · high angle', '远景 · 俯拍'),
      caption: pair('From above, see Mira, the potting bench, the pinwheel and the open vent together.', '从高处往下看，米拉、栽培台、风车和打开的通风窗都在画面里。'),
      outside: pair('Even this wide frame leaves out the greenhouse entrance.', '即使是这个远景，也没有把温室入口拍进去。'),
      purpose: pair('Use this view to establish the setting and show how close the pinwheel is to the open vent.', '用这个镜头交代场景，也让观众看出风车就在打开的通风窗附近。')
    },
    {
      name: pair('Medium shot', '中景'),
      position: pair('Level with Mira', '米拉身旁，平视'),
      heading: pair('Medium shot · level angle', '中景 · 平拍'),
      caption: pair('Mira holds a watering can and looks up toward the right edge of the frame.', '米拉拿着浇水壶，抬头望向画面右侧的上方。'),
      outside: pair('The pinwheel and open vent are outside this frame.', '风车和打开的通风窗都在画外。'),
      purpose: pair('Viewers can see Mira looking off-screen and may wonder what she sees.', '观众看得出米拉在朝画外看，可能会想知道她在看什么。')
    },
    {
      name: pair('Close-up', '特写'),
      position: pair('From Mira’s viewpoint', '从米拉的视点看'),
      heading: pair('Close-up · low angle, Mira’s view', '特写 · 仰拍，米拉的主观视点'),
      caption: pair('From Mira’s position, we look up at the paper pinwheel. Curved lines suggest its spin and the ribbon’s movement.', '从米拉的视点向上看，纸风车就在眼前。弧线表现出风车的转动和丝带的飘动。'),
      outside: pair('Mira and most of the greenhouse are outside this frame.', '米拉和温室的大部分空间都在画外。'),
      purpose: pair('Put the pinwheel close-up right after Mira looks up to show what she sees.', '把风车特写接在米拉抬头的镜头后，观众就能看出她在看风车。')
    }
  ];

  const gaze = {
    linked: pair('“Mira looks up, and the very next shot shows the pinwheel. I read that close-up as what she sees.”', '“米拉一抬头，紧接着就是风车特写。我觉得那就是她看到的画面。”'),
    separated: pair('“Mira looks up before I see the pinwheel close-up. The wide shot in between gives me time to look around the greenhouse myself.”', '“米拉先抬头，后来才出现风车特写。中间插入的远景让我先有时间看看温室里有什么。”'),
    reversed: pair('“I notice the spinning pinwheel before Mira looks up. Now her glance feels like a reaction to something I already know about.”', '“米拉抬头前，我已经注意到转动的风车。她这一抬头，像是在对我已经看到的东西作出反应。”')
  };
  const room = {
    early: pair('“I noticed how close the pinwheel was to the open vent. When the close-up drew my attention to the ribbon, I guessed that a breeze might be moving it.”', '“我先看出风车离打开的通风窗很近。之后特写把我的注意力引向丝带，我猜可能有风从窗外吹了进来。”'),
    late: pair('“At first I focused on the pinwheel and ribbon. The later wide shot made their position under the open vent clearer, so I wondered if a breeze came through it.”', '“我起初只留意风车和丝带。后来的远景让我看清风车就在打开的通风窗下方，我就想，会不会有风从那里吹进来？”')
  };

  const questions = [
    {
      q: pair('Which shot best shows where the pinwheel is in relation to the vent?', '哪个镜头最能交代风车与通风窗的位置关系？'),
      options: [pair('The wide shot of the greenhouse', '温室的远景'), pair('The close-up of the ribbon', '丝带的特写'), pair('The medium shot of Mira', '米拉的中景'), pair('A close-up of the watering can', '浇水壶的特写')],
      answer: 0, explain: pair('The wide shot shows both objects in the same frame and gives a sense of how close they are.', '远景把风车和通风窗放进同一个画面，可以看出它们离得有多近。')
    },
    {
      q: pair('You film Mira from about the waist up so we can see her face and how she holds the can. What shot size is that?', '你拍下米拉从腰部到头顶的画面，让观众看到她的表情和拿壶的动作。这是什么景别？'),
      options: [pair('Wide shot', '远景'), pair('Medium shot', '中景'), pair('Close-up', '特写'), pair('High angle', '俯拍')],
      answer: 1, explain: pair('Framing someone roughly from the waist up is a common medium shot. The angle tells us which way the camera looks.', '把人从腰部拍到头顶，是常见的人物中景。角度说的是摄像机朝哪个方向拍。')
    },
    {
      q: pair('The camera is above a group of workers and points down. What angle is that?', '摄像机位于一群工人上方，镜头朝下。这是什么拍摄角度？'),
      options: [pair('A low angle', '仰拍'), pair('A level angle', '平拍'), pair('A high angle', '俯拍'), pair('A close-up', '特写')],
      answer: 2, explain: pair('A high angle looks down at the subject. The workers can appear large or small depending on the framing.', '俯拍是从上往下拍主体。工人在画面里占多大，要看景别。')
    },
    {
      q: pair('Which pair most clearly makes the close-up read as Mira’s point of view?', '哪组连续镜头最能让观众把特写理解为米拉眼中的景象？'),
      options: [pair('Wide view of the greenhouse, then wide view of another room', '先拍温室远景，再拍另一个房间的远景'), pair('Pinwheel close-up from the vent, then Mira’s reaction', '先从通风窗的位置拍风车特写，再拍米拉的反应'), pair('Mira looking up, then a shot of her from the same camera', '先拍米拉抬头，再用同一机位拍她'), pair('Mira looking up, then the pinwheel from where she is standing', '先拍米拉抬头，再从她站的位置拍风车')],
      answer: 3, explain: pair('First we see who is looking. Then a cut to what is visible from her position shows what she sees.', '先让观众看清是谁在看，再切到她所在位置能看到的东西，就交代了她看见什么。')
    },
    {
      q: pair('Mira looks toward the pinwheel, which is beyond the right edge of the current shot. Where is it in this shot?', '米拉望向风车，但风车在当前画面右边缘之外。在这个镜头里，风车在哪里？'),
      options: [pair('In off-screen space', '在画外空间'), pair('In the foreground', '在画面的前景'), pair('In the background of the frame', '在画面的背景'), pair('At the center of the frame', '在画面的中央')],
      answer: 0, explain: pair('Off-screen space is the part of the scene beyond the frame. Mira’s gaze can point us toward it.', '画外空间是画框之外的区域。米拉的目光可以把观众的注意力引向那里。')
    },
    {
      q: pair('Which statement describes evidence you can see in the Westinghouse aisle frame?', '哪句话描述的是西屋工厂过道画面中能直接看到的证据？'),
      options: [pair('The workers are in a hurry.', '工人们都很着急。'), pair('The workers are waiting for lunch.', '工人们正在等着吃午饭。'), pair('The rails run between rows of machines.', '轨道从两排机器之间穿过。'), pair('The room is too noisy to talk.', '车间太吵，没法说话。')],
      answer: 2, explain: pair('You can point to the rails and machines in the frame. Haste, lunch plans and noise would need more evidence.', '你可以直接在画面上指出轨道和机器。要知道工人是否着急、是否在等午饭，或车间有多吵，还需要更多证据。')
    },
    {
      q: pair('You want viewers to follow Mira’s glance before the pinwheel fills the frame. Where should the eye-level shot of Mira go?', '你想先让观众顺着米拉的视线看，再让风车占满画面。平拍米拉的镜头应该放在哪里？'),
      options: [pair('After the pinwheel close-up', '风车特写之后'), pair('Right before the pinwheel close-up', '紧接在风车特写之前'), pair('At the end, after a second look at the pinwheel', '再次拍完风车之后，放在最后'), pair('Leave it out and show the pinwheel twice', '去掉这个镜头，把风车拍两遍')],
      answer: 1, explain: pair('Her glance makes us ask what she sees. The close-up can then answer the question.', '她的目光先让我们猜她在看什么，接上的特写再给出答案。')
    },
    {
      q: pair('The ribbon flutters and a vent is open nearby. What can you reasonably say?', '丝带在飘，附近的通风窗开着。根据这些线索，可以怎样判断？'),
      options: [pair('Mira definitely opened the vent.', '米拉一定打开了通风窗。'), pair('Someone must have pushed the pinwheel.', '一定有人拨动了风车。'), pair('The close-up shows who opened the vent.', '特写交代了谁打开通风窗。'), pair('A breeze through the vent could explain the motion.', '窗外吹进来的风可能使风车转动。')],
      answer: 3, explain: pair('The open vent and moving ribbon support the breeze idea. Finding out what caused the motion would take more evidence.', '打开的通风窗和飘动的丝带支持这个推测。要确认风车转动的原因，还需要更多证据。')
    }
  ];

  const startOrder = [0, 2, 1];
  const order = startOrder.slice();
  const indexText = [pair('Shot 1 of 3', '第 1 个镜头，共 3 个'), pair('Shot 2 of 3', '第 2 个镜头，共 3 个'), pair('Shot 3 of 3', '第 3 个镜头，共 3 个')];
  const editStatus = {
    initial: pair('Select any shot to preview or move it.', '选中任意镜头，可以预览或调换它的位置。'),
    earlierLimit: pair('This is the first shot.', '这已经是第一个镜头了。'),
    laterLimit: pair('This is the last shot.', '这已经是最后一个镜头了。'),
    reset: pair('The starting order is restored.', '已恢复初始顺序。'),
    compared: pair('Two possible readings are shown below.', '下方显示两种可能的解读。'),
    hidden: pair('The audience readings are hidden.', '已收起观众的解读。')
  };
  const title = pair('The Language of Film Shots · Genius Classroom', '影视语言：景别、机位与镜头叙事 · 天才课堂');
  const testCut = pair('Compare viewer readings', '比较两种解读');
  const hideReadings = pair('Hide audience readings', '收起观众解读');
  const curriculum = pair('Film and media arts', '影视与数字媒体艺术');
  const navVoice = pair('Read-aloud voice settings', '朗读设置');
  const $ = Lab.$;
  const $$ = Lab.$$;
  const cameraButtons = $$('[data-camera]');
  const slots = $$('[data-slot]');
  const scrub = $('#film-scrub');
  const audience = $('#film-audience');
  const test = $('#film-test');
  const quiz = $('#film-quiz');
  let camera = 0;
  let step = 0;
  let status = editStatus.initial;

  const positionLabel = shot => pair(`${shot.position.en} · ${shot.name.en}`, `${shot.position.zh} · ${shot.name.zh}`);
  const slotLabel = (shot, i) => pair(`${i + 1}. ${shot.name.en}`, `${i + 1}．${shot.name.zh}`);
  const movedLabel = (shot, i) => pair(`${shot.name.en} moved to slot ${i + 1}.`, `已将${shot.name.zh}移至第 ${i + 1} 个位置。`);

  function setText(el, value) {
    const text = Lab.L(value);
    if (el.dataset.value === text) return;
    el.dataset.value = text;
    el.textContent = text;
  }

  function updateCamera() {
    const shot = shots[camera];
    cameraButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === camera)));
    drawFilmFrame($('#film-camera-image'), camera);
    setText($('#film-camera-caption'), shot.caption);
    setText($('#film-shot-heading'), shot.heading);
    setText($('#film-shot-outside'), shot.outside);
    setText($('#film-shot-purpose'), shot.purpose);
  }

  function updateCut() {
    slots.forEach((button, i) => {
      setText(button, slotLabel(shots[order[i]], i));
      button.setAttribute('aria-pressed', String(i === step));
    });
    drawFilmFrame($('#film-edit-image'), order[step]);
    setText($('#film-preview-caption'), shots[order[step]].caption);
    setText($('#film-scrub-value'), indexText[step]);
    scrub.value = step + 1;
    scrub.setAttribute('aria-valuetext', Lab.L(slotLabel(shots[order[step]], step)));
    $('#film-earlier').setAttribute('aria-disabled', String(step === 0));
    $('#film-later').setAttribute('aria-disabled', String(step === order.length - 1));
    setText($('#film-edit-status'), status);
    setText(test, audience.hidden ? testCut : hideReadings);
    test.setAttribute('aria-expanded', String(!audience.hidden));
    if (audience.hidden) return;
    const glance = order.indexOf(1);
    const detail = order.indexOf(2);
    setText($('#film-viewer-one'), glance + 1 === detail ? gaze.linked : glance < detail ? gaze.separated : gaze.reversed);
    setText($('#film-viewer-two'), order.indexOf(0) < detail ? room.early : room.late);
  }

  function selectStep(index) {
    step = index;
    status = indexText[index];
    updateCut();
  }

  function moveStep(offset) {
    const target = step + offset;
    if (target < 0 || target >= order.length) {
      status = offset < 0 ? editStatus.earlierLimit : editStatus.laterLimit;
    } else {
      [order[step], order[target]] = [order[target], order[step]];
      step = target;
      status = movedLabel(shots[order[step]], step);
    }
    updateCut();
  }

  cameraButtons.forEach((button, i) => button.addEventListener('click', () => {
    if (camera !== i) Lab.stopSpeech();
    camera = i;
    updateCamera();
  }));

  $('#film-listen').addEventListener('click', () => {
    if (Lab.speaking()) { Lab.stopSpeech(); return; }
    const units = ['#film-shot-heading', '#film-camera-caption', '#film-shot-outside', '#film-shot-purpose']
      .flatMap(selector => Lab.readUnits($(selector))?.parts || []);
    let i = 0;
    const next = ok => {
      if (ok !== false && i < units.length) Lab.speak(units[i++], { lang: Lab.lang, inner: true, onend: next });
    };
    next(true);
  });

  slots.forEach((button, i) => button.addEventListener('click', () => selectStep(i)));
  scrub.addEventListener('input', () => selectStep(scrub.valueAsNumber - 1));
  $('#film-earlier').addEventListener('click', () => moveStep(-1));
  $('#film-later').addEventListener('click', () => moveStep(1));
  $('#film-reset').addEventListener('click', () => {
    order.splice(0, order.length, ...startOrder);
    step = 0;
    status = editStatus.reset;
    updateCut();
  });
  test.addEventListener('click', () => {
    audience.hidden = !audience.hidden;
    status = audience.hidden ? editStatus.hidden : editStatus.compared;
    updateCut();
    if (!audience.hidden) audience.focus();
  });

  const staticLesson = $('#film-main').cloneNode(true);
  const englishAlt = new Map($$('[data-alt-zh]').map(img => [img, img.alt]));
  drawFilmFrame($('#film-hero-image'), 0);

  // The shared quiz keeps its randomized order and current answer across language switches.
  Lab.quiz(quiz, questions, { count: questions.length, pool: questions });
  const quizQuestion = $('.qtext', quiz);
  const feedback = $('.feedback', quiz);
  const nextQuestion = $('.qnext', quiz);
  quizQuestion.tabIndex = -1;
  quizQuestion.setAttribute('role', 'heading');
  quizQuestion.setAttribute('aria-level', '3');
  feedback.setAttribute('role', 'status');
  quiz.addEventListener('click', event => {
    if (event.target.matches('.opt')) nextQuestion.focus();
    if (event.target === nextQuestion) quizQuestion.focus();
  });

  Lab.onLang(lang => {
    document.title = Lab.L(title);
    for (const [img, alt] of englishAlt) img.alt = lang === 'zh' ? img.dataset.altZh : alt;
    cameraButtons.forEach((button, i) => setText(button, positionLabel(shots[i])));
    const footer = $('.lab-footer p');
    if (footer) setText(footer, curriculum);
    const home = $('.lab-nav .home');
    if (home) home.setAttribute('aria-label', Lab.L(Lab.UI.home));
    const voice = $('.lab-voice');
    if (voice) {
      voice.title = Lab.L(navVoice);
      voice.setAttribute('aria-label', voice.title);
    }
    const theme = $('.lab-theme');
    if (theme) {
      theme.title = Lab.L(Lab.UI.theme);
      theme.setAttribute('aria-label', theme.title);
    }
    $$('.lab-lang [data-lang]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.lang === lang));
    });
    updateCamera();
    updateCut();
  });

  // Buttons, counters and disabled/hidden states are outside the shared paragraph reader.
  // Register them as well as all content of the storyboard, including every audience reading.
  const bilingualRows = values => values.flatMap(value => [['en', value.en], ['zh', value.zh]].map(([lang, text]) => [text, lang]));
  const dynamicCopy = [
    title, curriculum, navVoice, Lab.UI.theme, testCut, hideReadings,
    pair('Full screen', '全屏'), pair('Exit full screen', '退出全屏'),
    ...indexText, ...Object.values(editStatus), ...Object.values(gaze), ...Object.values(room),
    ...shots.flatMap(shot => [shot.heading, shot.caption, shot.outside, shot.purpose, positionLabel(shot),
      ...indexText.flatMap((_, i) => [slotLabel(shot, i), movedLabel(shot, i)])]),
    ...[...englishAlt].map(([img, alt]) => pair(alt, img.dataset.altZh))
  ];
  const fill = (message, lang, values) => Object.entries(values).reduce((text, [key, value]) => text.replace(`{${key}}`, value), message[lang]);
  const quizCopy = () => [
    ...bilingualRows([Lab.UI.right, Lab.UI.nextQ, Lab.UI.again, ...questions.flatMap(q => [q.q, ...q.options, q.explain])]),
    ...['en', 'zh'].flatMap(lang => [
      ...questions.map(q => [Lab.UI.wrong[lang] + q.options[q.answer][lang], lang]),
      ...questions.map((_, i) => [fill(Lab.UI.q, lang, { n: i + 1, t: questions.length }), lang]),
      ...Array.from({ length: questions.length + 1 }, (_, s) => [fill(Lab.UI.done, lang, { s, t: questions.length }), lang])
    ])
  ];
  Lab.readAll(() => {
    const rows = [...bilingualRows(dynamicCopy), ...quizCopy()];
    const copy = staticLesson.cloneNode(true);
    copy.removeAttribute('id');
    copy.style.cssText = 'position:absolute;left:-10000px;top:0;width:800px';
    $$('[hidden]', copy).forEach(el => { el.hidden = false; });
    // Off-screen collection only needs text. Avoid loading the image assets a second time.
    $$('img,canvas', copy).forEach(el => el.remove());
    document.body.append(copy);
    try {
      for (const lang of ['en', 'zh']) {
        const read = root => {
          $$('[data-zh]', root).forEach(el => { el.textContent = lang === 'zh' ? el.dataset.zh : el.dataset.en; });
          $$('[data-zh-html]', root).forEach(el => { el.innerHTML = lang === 'zh' ? el.dataset.zhHtml : el.dataset.enHtml; });
          rows.push(...Lab.blockTexts(root));
          $$('[data-zh], [data-zh-html]', root).forEach(el => rows.push([el.textContent.trim(), lang]));
        };
        read(copy);
        // Shared navigation and footer text is excluded by Lab.blockTexts, so record their labels directly.
        for (const el of $$('.lab-nav [data-zh], .lab-footer [data-zh], .film-skip')) {
          rows.push([lang === 'zh' ? el.dataset.zh : el.dataset.en, lang]);
        }
      }
    } finally { copy.remove(); }
    return [...new Map(rows.filter(([value]) => value).map(row => [row.join('|'), row])).values()];
  });
  if (window.Lab && Lab.collectAll && Lab.registerPool) Lab.registerPool(quizCopy);
})();
