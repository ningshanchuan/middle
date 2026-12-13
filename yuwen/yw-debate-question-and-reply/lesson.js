(() => {
  'use strict';

  const pair = (en, zh) => ({ en, zh });
  const spoken = [];
  const B = (en, zh) => {
    const text = pair(en, zh);
    spoken.push(text);
    return text;
  };

  const cases = [
    {
      proposition: B('Proposal · Reserve the back table for quiet reading after 4 p.m. on weekdays.',
        '辩题：工作日下午四点后，把后桌留给安静阅读的人。'),
      claims: [
        B('After 4 p.m. on weekdays, the back table should be for quiet reading.',
          '工作日下午四点后，后桌应该留给安静阅读的人。'),
        B('Pairs should be allowed to read softly there when the front table is full.',
          '前桌坐满时，应该允许两个人在后桌小声朗读。'),
      ],
      openingNotes: [
        B('The proposal names one table and a time.', '这项提议明确了哪张桌子、哪个时段。'),
        B('Kai proposes an exception for a full front table.', '小凯提出一个例外：前桌坐满的时候。'),
      ],
      questions: [
        {
          text: B('You want one quiet table after four. Where could pairs read aloud?',
            '你想在四点后留一张安静阅读桌。两个人可以去哪里朗读？'),
          note: B('Kai keeps the limit of one table and asks about pairs.', '小凯保留了“一张桌”的范围，追问两人可以去哪里朗读。'),
          redirect: B('The example asks about Lin’s plan. It refers to “one quiet table after four.”',
            '质询针对小林的方案，提到了“四点后一张安静阅读桌”。'),
          replies: [
            { text: B('Pairs can read aloud at the front table if it has room. On Thursday, it had four free seats.',
                '前桌有空位时，两个人可以去那里朗读。周四的记录里，前桌有四个空位。'),
              note: B('The reply names a place and says when it works. Thursday gives one example.',
                '回应说清了去哪里、什么情况下能去。周四的记录提供了一个例子。') },
            { text: B('The back table has plenty of light.', '后桌的光线很充足。'),
              note: B('The reply describes the back table. Where pairs can read is still open.',
                '这句说的是后桌的光线。两个人去哪儿朗读还没有交代。') },
          ],
        },
        {
          text: B('You’d make an exception when the front is full. When were all six seats taken?',
            '你建议前桌坐满时破例。六个座位什么时候都有人？'),
          note: B('Lin asks when the front table was full. The seating log can confirm that time.',
            '小林问前桌什么时候坐满过。这可以用座位记录来核实。'),
          redirect: B('This question refers to “when the front table is full” in Kai’s claim.',
            '这条质询问的是小凯观点里的“前桌坐满时”。'),
          replies: [
            { text: B('On Tuesday at 4:15 p.m., all six front seats were taken.', '周二下午四点一刻，前桌六个座位都有人。'),
              note: B('The reply gives the requested time and the count from the front table.',
                '回应给出了所问的时间和前桌座位的记录。') },
            { text: B('Four people can sit at the back table.', '后桌能坐四个人。'),
              note: B('The reply gives a seat count for the back table. The question is about the front table.',
                '回应给了后桌的座位数。质询问的是前桌。') },
          ],
        },
      ],
      logTitle: B('Front table seat log', '前桌座位记录'),
      log: [
        B('Tuesday, 4:15 p.m. · 6 of 6 seats taken.', '周二下午四点一刻 · 六个座位都有人。'),
        B('Thursday, 4:15 p.m. · 2 of 6 seats taken.', '周四下午四点一刻 · 六个座位中有两个人。'),
      ],
    },
    {
      proposition: B('Proposal · Reserve the two window desks for individual reading during Saturday story time.',
        '辩题：周六故事会期间，把两张窗边桌留给独自阅读的人。'),
      claims: [
        B('From ten to eleven on Saturday, save the two window desks for individual readers.',
          '周六十点到十一点，两张窗边桌应该留给独自阅读的人。'),
        B('Let pairs talk quietly at those desks if the group room is booked.',
          '小组室已被预订时，可以让两个人在窗边桌轻声讨论。'),
      ],
      openingNotes: [
        B('Lin limits the proposal to story time and two desks.', '小林把提议限定在故事会期间和两张窗边桌。'),
        B('Kai gives a condition for sharing the desks.', '小凯说明了什么情况下可以共用窗边桌。'),
      ],
      questions: [
        {
          text: B('You’d save the window desks for readers. Where can pairs talk if the group room is booked?',
            '你想把窗边桌留给读者。如果小组室已被预订，两个人可以去哪里讨论？'),
          note: B('Kai repeats the desk rule and asks for another place.', '小凯先复述窗边桌的规则，再问还有哪个地方可用。'),
          redirect: B('“Save the window desks for readers” refers to Lin’s claim.',
            '“把窗边桌留给读者”指的是小林的观点。'),
          replies: [
            { text: B('Pairs can talk quietly at the east table when it has room. At ten, two seats were free.',
                '东侧桌有空位时，两个人可以去那里轻声讨论。十点的记录里有两个空位。'),
              note: B('The reply offers a place under a clear condition. The seat count covers ten o’clock.',
                '回应提出了一个有条件的去处。空位数只代表十点的情况。') },
            { text: B('Story time runs from ten to eleven.', '故事会从十点开到十一点。'),
              note: B('The reply gives the time. The question asks where pairs can talk.',
                '回应给出了时间。质询问的是两个人可以去哪里讨论。') },
          ],
        },
        {
          text: B('Your exception starts when the group room is booked. What hours does the booking sheet show?',
            '你建议小组室被预订时破例。预订表上写的是几点到几点？'),
          note: B('Lin asks for the two times on the booking sheet.', '小林请对方说出预订表上的起止时间。'),
          redirect: B('“When the group room is booked” comes from Kai’s claim.',
            '“小组室被预订时”是小凯观点里提出的条件。'),
          replies: [
            { text: B('The group room is booked from ten to ten thirty this Saturday.', '这周六，小组室在十点到十点半已被预订。'),
              note: B('The reply gives both ends of the booking. It covers half of story time.',
                '回应给出了预订的起止时间。这段时间占故事会的一半。') },
            { text: B('The group room has six chairs.', '小组室有六把椅子。'),
              note: B('The reply gives the room’s capacity. The booking hours are still missing.',
                '回应说的是小组室能坐几个人。预订的起止时间还没有交代。') },
          ],
        },
      ],
      logTitle: B('Saturday booking and seat notes', '周六的预订和座位记录'),
      log: [
        B('Group room · Booked 10:00–10:30 a.m. Available 10:30–11:00 a.m.',
          '小组室 · 上午十点到十点半已被预订。十点半到十一点可用。'),
        B('East table · 2 seats free at 10:00 a.m.', '东侧桌 · 上午十点有两个空位。'),
      ],
    },
  ];

  const photo = [
    {
      title: B('Lamps on long shared tables', '长桌上排着台灯'),
      detail: B('Lamps run down the middle of the long tables. There are seats on both sides.',
        '台灯沿着长桌中央排成一列，两边都有座位。'),
      limit: B('The picture shows the arrangement. To check a quiet rule, look for a sign or library policy.',
        '照片记录了桌灯的摆法。要核实阅览室的安静规则，可以查告示或馆规。'),
    },
    {
      title: B('Painted clouds above the readers', '读者上方的云彩画'),
      detail: B('Clouds are painted inside large frames on the ceiling.',
        '天花板上有几个大画框，里面画着云彩。'),
      limit: B('A still photo gives no record of sound. To compare noise, observe the room at set times.',
        '照片没有录下声音。要比较声音大小，可以在规定的时刻到场观察。'),
    },
  ];
  const imageAlt = B('Long tables and lamps below the painted ceiling of the Rose Main Reading Room',
    '玫瑰主阅览室的彩绘天花板下排着长桌和台灯');

  const claimLabels = [B('Lin’s claim', '小林的观点'), B('Kai’s claim', '小凯的观点')];
  const questionLabels = [B('Kai asks Lin', '小凯问小林'), B('Lin asks Kai', '小林问小凯')];
  const turnLabels = [
    [B('Lin · opening', '小林 · 开场'), B('Kai · opening', '小凯 · 开场')],
    questionLabels,
    [B('Lin replies', '小林回应'), B('Kai replies', '小凯回应')],
  ];
  const targetOpen = B('This question is waiting for a claim card.', '这条质询还没有放到观点卡下面。');
  const unplaced = B('No claim selected', '尚未选定观点');
  const resetNotice = B('The opening exchange has been restored.', '已恢复本段对话的开场设置。');
  const playLabels = {
    play: B('Play', '播放'),
    pause: B('Pause', '暂停'),
  };
  const videoLabels = {
    load: B('Load video here', '在本页加载视频'),
    close: B('Close video', '关闭视频'),
    title: B('11. Cross Examination · Kentucky Debate', '第11讲：辩论中的质询（肯塔基大学辩论队）'),
  };

  const Q = (q, options, answer, explain) => ({
    q: pair(...q), options: options.map(option => pair(...option)), answer, explain: pair(...explain),
  });
  const quiz = [
    Q(['Which proposal sets a clear limit on place and time?', '哪项提议明确限定了地点和时间？'],
      [['Give readers more room.', '给读者多留些地方。'], ['Make libraries quieter.', '让图书馆安静一些。'], ['Reserve the back table after 4 p.m. on weekdays.', '工作日下午四点后，把后桌留出来。']],
      2, ['The proposal names one table and a specific part of the week.', '这项提议明确了哪张桌子和每周的使用时段。']),
    Q(['Lin proposes one quiet table after four. Which restatement keeps that scope?', '小林提议四点后留一张安静阅读桌。哪句复述保留了这个范围？'],
      [['Lin wants a single table kept quiet after four.', '小林想在四点后留一张安静阅读桌。'], ['Lin wants a silent library all day.', '小林想让图书馆一整天都保持安静。'], ['Lin wants every table reserved after four.', '小林想在四点后把每张桌子都留出来。']],
      0, ['“Single table” and “after four” keep the two limits.', '“一张桌”和“四点后”保留了原来的两个限制。']),
    Q(['Kai says the front table sometimes fills up. Which question asks for evidence?', '小凯说前桌有时坐满。哪个问题在追问证据？'],
      [['Do you like the front table?', '你喜欢前桌吗？'], ['When does the log show all six seats taken?', '记录显示六个座位什么时候都有人？'], ['Does the table need a new lamp?', '那张桌需要换灯吗？']],
      1, ['A time and a seat count let listeners check whether the table was full.', '记录里的时间和人数能帮助听众核实前桌是否坐满。']),
    Q(['A question asks where pairs can read aloud. Which reply answers it directly?', '质询问两个人可以去哪里朗读。哪句直接回答了这个问题？'],
      [['The back table is bright.', '后桌光线好。'], ['The library closes at six.', '图书馆六点闭馆。'], ['They can read at the front table when it has room.', '前桌有空位时，他们可以去那里朗读。']],
      2, ['This gives a place and the condition for using it.', '这句话说清了去哪里，以及什么情况下可以去。']),
    Q(['The front table was full at 4:15 on Tuesday. What does that entry support?', '周二下午四点一刻，前桌坐满了。这条记录支持哪个结论？'],
      [['The table was full at that time.', '前桌在那个时刻坐满了。'], ['The table fills up every weekday.', '前桌每个工作日都坐满。'], ['Every person there read aloud.', '当时那里每个人都在朗读。']],
      0, ['One count supports a claim about that observation. More days would show how often it happens.', '一次计数只说明当时的情况。多记几天才能知道这种情况有多常见。']),
    Q(['Which exception gives a clear condition for using the back table?', '哪条例外明确了什么情况下可以用后桌朗读？'],
      [['Pairs can use it whenever they like.', '两个人想用就能用。'], ['Pairs can read quietly there when the front table is full.', '前桌坐满时，两个人可以在那里小声朗读。'], ['Sometimes people can sit there.', '有时候大家可以坐在那里。']],
      1, ['Listeners can check whether all front seats are taken.', '大家可以核实前桌座位是否都有人。']),
    Q(['What can the Rose Main Reading Room photo support on its own?', '单凭玫瑰主阅览室的照片，可以支持哪种说法？'],
      [['It was quiet all afternoon.', '阅览室整个下午都很安静。'], ['Readers were allowed to whisper.', '读者可以小声说话。'], ['Some long tables had rows of lamps.', '有些长桌上排着一列台灯。']],
      2, ['The lamps are visible. A quiet rule would need another source.', '照片上能看到台灯。安静规则需要用其他资料核实。']),
    Q(['What should a closing include after a question raises a useful exception?', '质询提出了有道理的例外。结辩时应该说清什么？'],
      [['The final proposal and when the exception applies.', '最后的主张，以及什么情况下适用例外。'], ['A new topic for the debate.', '另提一个辩题。'], ['A judgment about the other speaker’s personality.', '对另一位发言人性格的评价。']],
      0, ['A closing states the position you now support, including any condition the exchange clarified.',
        '结辩要说清你最后支持的主张，也要说清经过质询后明确的条件。']),
  ];

  Lab.ready(() => {
    const byId = id => document.getElementById('dq-' + id);
    const controls = name => Array.from(document.querySelectorAll('button[data-' + name + ']'));
    const caseButtons = controls('case');
    const turnButtons = controls('turn');
    const questionButtons = controls('question');
    const claimButtons = controls('claim');
    const replyButtons = controls('reply');
    const photoButtons = controls('view');
    const trackCards = [...document.querySelectorAll('.dq-chain > div')];
    const homeLink = document.querySelector('.lab-nav .home');
    const subjectLink = document.querySelector('.lab-nav .crumb a');
    document.querySelector('.lab-footer > p')?.remove();
    // Direct previews can open a lesson before its catalog card is released.
    let previewCrumb;
    if (!Lab.topic && Lab.subject?.soon) {
      Lab.topic = Lab.subject.soon.find(topic => topic.id === document.body.dataset.topic);
      const crumb = document.querySelector('.lab-nav .crumb');
      if (Lab.topic && crumb) {
        previewCrumb = document.createElement('span');
        previewCrumb.className = 't';
        crumb.append(previewCrumb);
      }
    }
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const freshEdit = () => ({ question: 0, targets: [0, null], replies: [0, 0] });
    const edits = cases.map(freshEdit);
    let caseIndex = 0;
    let turn = 0;
    let photoIndex = 0;
    let playing = false;
    let stageVisible = true;
    let timer;
    let draggedQuestion = null;
    let videoFrame = null;

    const current = () => cases[caseIndex];
    const currentEdits = () => edits[caseIndex];
    const question = () => current().questions[currentEdits().question];
    const reply = () => question().replies[currentEdits().replies[currentEdits().question]];
    const targetClaim = () => currentEdits().targets[currentEdits().question];
    const targetExplanation = () => {
      const target = targetClaim();
      if (target === null) return targetOpen;
      return target === currentEdits().question ? question().note : question().redirect;
    };
    const set = (id, value) => {
      const node = byId(id);
      const text = Lab.L(value);
      if (node.dataset.dqText === text) return;
      node.textContent = text;
      node.dataset.dqText = text;
    };
    const pressed = (buttons, active) => buttons.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === active));
    });
    const turnText = () => {
      const chosen = currentEdits().question;
      if (turn < 2) return {
        speaker: turn, title: turnLabels[0][turn], line: current().claims[turn], note: current().openingNotes[turn],
      };
      if (turn === 2) return {
        speaker: 1 - chosen, title: turnLabels[1][chosen], line: question().text,
        note: targetExplanation(),
      };
      return { speaker: chosen, title: turnLabels[2][chosen], line: reply().text, note: reply().note };
    };

    function renderStage() {
      const line = turnText();
      byId('stage').dataset.speaker = line.speaker;
      set('speaker', line.title);
      set('line', line.line);
      set('line-note', line.note);
      set('play', playing ? playLabels.pause : playLabels.play);
      pressed(turnButtons, turn);
      const shownClaim = turn === targetClaim();
      trackCards.forEach((card, index) => card.toggleAttribute('data-current', index === 0 ? shownClaim : turn === index + 1));
    }

    function announce(...parts) {
      set('announcement', parts.map(Lab.L).join(' '));
    }

    function renderWorkbench(report = false) {
      const record = current();
      const state = currentEdits();
      const chosen = state.question;
      const target = targetClaim();
      const answer = state.replies[chosen];
      const targetFits = target === chosen;
      const answerFits = answer === 0;
      const targetNote = targetExplanation();
      set('proposition', record.proposition);
      set('log-title', record.logTitle);
      record.log.forEach((entry, i) => set('log-' + i, entry));
      record.claims.forEach((claim, i) => {
        set('claim-label-' + i, claimLabels[i]);
        set('claim-' + i, claim);
      });
      record.questions.forEach((item, i) => {
        set('question-label-' + i, questionLabels[i]);
        set('question-' + i, item.text);
      });
      question().replies.forEach((item, i) => set('reply-' + i, item.text));
      pressed(caseButtons, caseIndex);
      pressed(questionButtons, chosen);
      pressed(claimButtons, target);
      pressed(replyButtons, answer);
      byId('swap').setAttribute('aria-pressed', String(answer === 1));
      byId('result').dataset.target = targetFits;
      byId('result').dataset.answer = answerFits;
      set('track-claim-label', target === null ? unplaced : claimLabels[target]);
      set('track-claim', target === null ? '' : record.claims[target]);
      set('track-question', question().text);
      set('track-reply', reply().text);
      set('target-note', targetNote);
      set('reply-note', reply().note);
      byId('target-note').toggleAttribute('data-linked', targetFits);
      byId('reply-note').toggleAttribute('data-linked', answerFits);
      renderStage();
      if (report) announce(targetNote, reply().note);
    }

    function stop() {
      clearTimeout(timer);
      playing = false;
    }

    const turnDuration = () => {
      const line = Lab.L(turnText().line);
      const readingTime = Lab.lang === 'zh' ? line.length * 145 : line.split(/\s+/).length * 350;
      return Math.max(3100, readingTime + 650);
    };
    function scheduleTurn() {
      clearTimeout(timer);
      if (!playing || !stageVisible || document.hidden) return;
      timer = setTimeout(() => {
        if (!playing) return;
        turn += 1;
        if (turn === 3) stop();
        renderStage();
        if (playing) scheduleTurn();
      }, turnDuration());
    }

    function start(fromBeginning) {
      Lab.stopSpeech();
      stop();
      if (fromBeginning || turn === 3) turn = 0;
      playing = true;
      renderStage();
      announce(turnText().title, turnText().line);
      scheduleTurn();
    }

    function goTo(nextTurn, report = true) {
      Lab.stopSpeech();
      stop();
      turn = nextTurn;
      renderStage();
      if (report) announce(turnText().title, turnText().line);
    }

    function clearDrag() {
      draggedQuestion = null;
      claimButtons.forEach(button => button.removeAttribute('data-drop-hover'));
    }

    function openCase(index, notice = cases[index].proposition) {
      clearDrag();
      caseIndex = index;
      goTo(0, false);
      renderWorkbench();
      announce(notice);
    }

    function attach(questionIndex, claimIndex) {
      goTo(2, false);
      const state = currentEdits();
      state.question = questionIndex;
      state.targets[questionIndex] = claimIndex;
      renderWorkbench(true);
    }

    function chooseReply(index, fromStage = false) {
      goTo(3, false);
      const state = currentEdits();
      state.replies[state.question] = index;
      renderWorkbench(!fromStage);
      if (fromStage) announce(reply().text, reply().note);
    }

    function renderPhoto() {
      const detail = photo[photoIndex];
      byId('photo').dataset.view = photoIndex;
      byId('room-image').alt = Lab.L(imageAlt);
      set('photo-title', detail.title);
      set('photo-detail', detail.detail);
      set('photo-limit', detail.limit);
      pressed(photoButtons, photoIndex);
    }

    function renderVideo() {
      set('video-load', videoFrame ? videoLabels.close : videoLabels.load);
      byId('video-load').setAttribute('aria-expanded', String(Boolean(videoFrame)));
      if (videoFrame) videoFrame.title = Lab.L(videoLabels.title);
    }

    turnButtons.forEach((button, i) => button.addEventListener('click', () => goTo(i)));
    caseButtons.forEach((button, i) => button.addEventListener('click', () => openCase(i)));
    questionButtons.forEach((button, i) => {
      button.addEventListener('click', () => {
        goTo(2, false);
        currentEdits().question = i;
        renderWorkbench(true);
      });
      button.addEventListener('dragstart', event => {
        clearDrag();
        draggedQuestion = i;
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', Lab.L(current().questions[i].text));
      });
      button.addEventListener('dragend', clearDrag);
    });
    claimButtons.forEach((button, i) => {
      button.addEventListener('click', () => attach(currentEdits().question, i));
      button.addEventListener('dragover', event => {
        if (draggedQuestion === null) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        button.setAttribute('data-drop-hover', '');
      });
      button.addEventListener('dragleave', () => button.removeAttribute('data-drop-hover'));
      button.addEventListener('drop', event => {
        if (draggedQuestion === null) return;
        event.preventDefault();
        attach(draggedQuestion, i);
        clearDrag();
      });
    });
    replyButtons.forEach((button, i) => button.addEventListener('click', () => chooseReply(i)));
    byId('swap').addEventListener('click', () => chooseReply(1 - currentEdits().replies[currentEdits().question], true));
    byId('reset').addEventListener('click', () => {
      edits[caseIndex] = freshEdit();
      openCase(caseIndex, resetNotice);
    });
    byId('open-case').addEventListener('click', () => {
      openCase(1);
      caseButtons[1].focus({ preventScroll: true });
    });
    byId('play').addEventListener('click', () => {
      if (playing) {
        stop();
        renderStage();
      } else {
        start(false);
      }
    });
    byId('replay').addEventListener('click', () => start(true));
    byId('bench-replay').addEventListener('click', () => {
      start(true);
      byId('play').focus({ preventScroll: true });
    });
    byId('listen').addEventListener('click', () => {
      stop();
      renderStage();
      Lab.speak(Lab.L(turnText().line));
    });
    reduceMotion.addEventListener('change', event => {
      if (event.matches && playing) {
        stop();
        renderStage();
      }
    });
    const observer = new IntersectionObserver(([entry]) => {
      stageVisible = entry.isIntersecting;
      scheduleTurn();
    });
    observer.observe(byId('stage'));
    document.addEventListener('visibilitychange', scheduleTurn);
    photoButtons.forEach((button, i) => button.addEventListener('click', () => {
      photoIndex = i;
      renderPhoto();
      announce(photo[i].title, photo[i].detail);
    }));
    const roomImage = byId('room-image');
    const markImageUnavailable = () => {
      byId('photo').setAttribute('data-unavailable', '');
      roomImage.hidden = true;
      byId('photo-fallback').hidden = false;
    };
    roomImage.addEventListener('error', markImageUnavailable);
    if (roomImage.complete && !roomImage.naturalWidth) markImageUnavailable();
    byId('video-load').addEventListener('click', () => {
      const player = byId('video-player');
      if (videoFrame) {
        videoFrame.remove();
        videoFrame = null;
      } else {
        videoFrame = document.createElement('iframe');
        videoFrame.src = 'https://www.youtube-nocookie.com/embed/K5kjbc3iW7s';
        videoFrame.referrerPolicy = 'strict-origin-when-cross-origin';
        videoFrame.allowFullscreen = true;
        player.append(videoFrame);
      }
      player.hidden = !videoFrame;
      renderVideo();
    });

    function readings(texts) {
      return texts.flatMap(text => [['en', text.en], ['zh', text.zh]]
        .flatMap(([lang, value]) => Lab.paragraphClips(value, lang).map(part => [part, lang])));
    }

    const staticText = [...document.querySelectorAll('.dq-hero [data-zh], .dq-main [data-zh]')]
      .filter(node => !node.classList.contains('dq-sr'))
      .map(node => pair(node.dataset.en ?? node.textContent, node.dataset.zh));
    staticText.push(pair(byId('draft').dataset.enPh ?? byId('draft').placeholder, byId('draft').dataset.zhPlaceholder),
      pair('CC BY-SA 4.0', 'CC BY-SA 4.0'), Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
      pair(Lab.UI.wrong.en.trimEnd(), Lab.UI.wrong.zh.trimEnd()));
    document.querySelectorAll('.dq-hero [data-zh-html], .dq-main [data-zh-html]').forEach(node => {
      const chinese = document.createElement('span');
      chinese.innerHTML = node.dataset.zhHtml;
      chinese.querySelectorAll('rt').forEach(rt => rt.remove());
      staticText.push(pair(node.dataset.enHtml ?? node.textContent, chinese.textContent));
    });
    Lab.readAll(() => readings(spoken.concat(staticText)));
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(readings(quiz.flatMap(item => [item.q, ...item.options, item.explain])));
    }
    const quizPanel = byId('quiz');
    Lab.quiz(quizPanel, quiz, { count: quiz.length });
    const quizQuestion = quizPanel.querySelector('.qtext');
    const quizFeedback = quizPanel.querySelector('.feedback');
    const quizExplanation = quizPanel.querySelector('.explain');
    const quizNext = quizPanel.querySelector('.qnext');
    quizQuestion.tabIndex = -1;
    quizFeedback.id = 'dq-quiz-feedback';
    quizExplanation.id = 'dq-quiz-explanation';
    quizFeedback.setAttribute('role', 'status');
    quizNext.setAttribute('aria-describedby', `${quizFeedback.id} ${quizExplanation.id}`);
    function syncQuizReading() {
      const text = quizFeedback.textContent;
      const prefix = Lab.L(Lab.UI.wrong);
      // Speak the feedback and the answer separately so the answer clip can be reused.
      const parts = text.startsWith(prefix) ? [prefix.trimEnd(), text.slice(prefix.length)] : text ? [text] : [];
      quizFeedback.dataset.readPara = JSON.stringify(parts);
    }
    quizPanel.addEventListener('click', event => {
      syncQuizReading();
      if (event.detail !== 0) return;
      if (event.target.matches('.opt')) quizNext.focus({ preventScroll: true });
      if (event.target === quizNext) quizQuestion.focus();
    });

    Lab.onLang(() => {
      homeLink?.setAttribute('aria-label', Lab.L(Lab.UI.home));
      subjectLink?.setAttribute('aria-label', Lab.L(Lab.subject));
      if (previewCrumb) {
        previewCrumb.textContent = '/ ' + Lab.L(Lab.topic);
        document.title = Lab.L(Lab.topic) + ' · ' + Lab.L(Lab.UI.home);
      }
      renderWorkbench();
      renderPhoto();
      renderVideo();
      syncQuizReading();
      set('announcement', '');
      set('rehearse-log-title', cases[1].logTitle);
      cases[1].log.forEach((entry, i) => set('rehearse-log-' + i, entry));
      if (playing) scheduleTurn();
    });
    if (!reduceMotion.matches && !Lab.collectAll && !location.hash) {
      playing = true;
      renderStage();
      scheduleTurn();
    }
  });
})();
