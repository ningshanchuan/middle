(() => {
  const { $, $$, L } = Lab;
  const text = (en, zh) => ({ en, zh });
  const caregiver = text('Parent or caregiver', '家长或照护者');
  const counselor = text('School counselor', '学校心理辅导人员');
  const stories = [
    {
      id: 'locker',
      label: text('In the locker room', '更衣室里的议论'),
      title: text('Kai wants the comments to stop', '小凯想让议论停下来'),
      scene: text('After practice, someone in the locker room jokes about Kai’s body hair. A few people laugh. Kai wants to get changed in peace.', '训练结束后，有人在更衣室拿小凯的体毛开玩笑，旁边几个人也笑了。小凯只想安安静静换好衣服。'),
      clue: text('Kai gets to decide whether to speak up or leave. Body hair is a common change, and Kai can ask for help either way.', '长体毛是青春期常见的变化。要不要当面开口，由小凯自己决定。无论是说出来还是先离开，小凯都可以求助。'),
      actions: [
        [true, text('Say, “Please stop commenting on my body.”', '说：“请别再议论我的身体了。”'), text('A short, clear request names the behavior and the boundary. If it feels unsafe or the comments continue, Kai can leave and get support.', '简短直接地说，可以让对方知道什么行为需要停止。如果觉得不安全，或者对方还在议论，小凯可以先离开，再找人帮忙。')],
        [false, text('Make a joke about the other person’s body.', '也拿对方的身体开个玩笑。'), text('A joke in return can hurt someone else and keep the comments going. Kai can set a boundary or leave without commenting on anyone’s body.', '用玩笑反击也可能伤人，还会让议论继续。小凯可以说清楚自己的边界，也可以先离开。')],
        [true, text('Step out and tell a trusted adult privately.', '先走出去，私下告诉信任的成年人。'), text('Leaving can protect Kai’s privacy and give them space to ask for help. Kai can get support even if they never spoke up in the locker room.', '先离开可以保护隐私，也方便小凯开口求助。即使小凯在更衣室里一句话也没说，也可以请人帮忙。')]
      ],
      routes: [
        [caregiver, text('“Someone made jokes about my body in the locker room. Can you help me figure out what to do if it happens again?”', '“有人在更衣室拿我的身体开玩笑。要是再遇到这种事，你能帮我想想怎么做吗？”'), text('A caregiver can listen, practice a response with Kai, and help contact the school if Kai needs support there.', '家长或照护者可以听小凯说说，陪小凯练习怎么回应。如果小凯在学校需要帮助，也可以帮忙联系学校。')],
        [counselor, text('“Can we talk somewhere private? There were comments about my body in the locker room, and I want them to stop.”', '“我们能单独聊聊吗？有人在更衣室议论我的身体，我想让这件事停下来。”'), text('A counselor can help Kai make a plan for using the locker room safely and explain what the school can do about repeated comments.', '学校心理辅导人员可以和小凯商量怎样安心使用更衣室，也可以说明如果议论一再发生，学校能怎样帮忙。')]
      ]
    },
    {
      id: 'period',
      label: text('A first period', '第一次来月经'),
      title: text('Mei needs a pad', '小梅需要一片卫生巾'),
      scene: text('At school, Mei notices a little blood in her underwear. She thinks her first period has started but doesn’t have a pad with her.', '在学校里，小梅发现内裤上有一点血迹。她想可能是第一次来月经了，可身上没带卫生巾。'),
      clue: text('A first period is an ordinary body change. Mei needs a clean pad, a place to change, and someone to ask if she is unsure.', '第一次来月经是正常的身体变化。小梅现在需要一片干净的卫生巾、一个能更换的地方。如果有疑问，她也需要找到可以请教的人。'),
      actions: [
        [false, text('Wait until the end of the day, without asking for supplies.', '先忍到放学，不开口借卫生巾。'), text('Waiting may lead to leaks and discomfort. Mei can ask privately for a pad now, even if she isn’t sure it’s her first period.', '一直等可能会漏到衣服上，也会不舒服。即使还不能确定是不是第一次来月经，小梅也可以现在就私下问哪里有卫生巾。')],
        [true, text('Ask a trusted adult at school where to get a clean pad.', '问一位信任的校内成年人，哪里能拿到干净的卫生巾。'), text('A school nurse, counselor, or another trusted staff member can help Mei find supplies and a private place to change.', '校医、心理辅导人员或其他信任的学校工作人员，可以帮小梅找到卫生巾和能私下更换的地方。')],
        [true, text('Ask a trusted friend quietly for a spare pad.', '小声问信任的朋友有没有备用卫生巾。'), text('A friend may have a clean spare pad. If there’s no spare, or Mei has questions, she can ask a trusted adult at school for help right away.', '朋友可能有一片干净的备用卫生巾。如果没有，或者小梅还有疑问，可以马上请信任的学校工作人员帮忙。')]
      ],
      routes: [
        [caregiver, text('“I think my first period started. Can you help me pack some pads and show me how to use them?”', '“我好像第一次来月经了。你能帮我准备几片卫生巾，教我怎么用吗？”'), text('A caregiver can show Mei how to use and change a pad, help her pack a small supply pouch, and talk through questions later in private.', '家长或照护者可以教小梅怎样贴卫生巾、怎样更换，帮她准备一个随身小包，还可以找个方便的时候私下回答她的问题。')],
        [counselor, text('“I think my period started and I don’t have a pad. Where can I find one and get changed?”', '“我好像来月经了，没带卫生巾。哪里能拿到一片？我可以去哪里换？”'), text('A counselor can point Mei to supplies or the health office and help her find privacy right now.', '学校心理辅导人员可以告诉小梅哪里有卫生巾，或者带她找到医务室，帮她安排一个能马上更换的地方。')]
      ]
    },
    {
      id: 'growth',
      label: text('Different growth rates', '发育有早有晚'),
      title: text('Ren wonders when they’ll grow', '小任想知道自己什么时候会长高'),
      scene: text('Two of Ren’s friends grew taller over the summer. Ren’s height hasn’t changed much, and a post online promises a product that will “speed up puberty.”', '一个暑假过后，小任的两个朋友都明显长高了，小任的身高却没怎么变。网上还有人推销一种号称能“加快发育”的产品。'),
      clue: text('Friends’ heights tell Ren little about their own growth. A healthcare professional can review Ren’s height records over time and answer questions about development.', '单看朋友的身高，很难判断小任自己的发育情况。医生可以看看小任一段时间里的身高记录，再回答有关发育的问题。'),
      actions: [
        [false, text('Decide something is wrong based on friends’ heights.', '看到朋友长高了，就认定自己的身体出了问题。'), text('Same-age friends can grow at different times. A comparison with friends gives too little information to judge Ren’s development.', '同龄朋友也可能在不同时间长高。只和朋友比身高，无法判断小任的发育情况。')],
        [true, text('Ask a trusted adult to bring the question to a checkup.', '请信任的成年人帮忙，在体检时向医生提问。'), text('A checkup gives Ren a chance to ask privately. A healthcare professional can review Ren’s growth over time and advise them if there’s a concern.', '体检时，小任可以找机会私下问医生。医生能结合小任过去的生长记录一起看，有疑问时也能给出建议。')],
        [false, text('Try the product because the post has a lot of likes.', '这条帖子点赞多，买来试试。'), text('Likes measure attention. A sales post cannot assess growth or tell Ren what is safe to take. Ask a healthcare professional before using a product for growth or puberty.', '点赞多说明关注的人多。卖产品的帖子不能判断发育情况，也不能保证用起来安全。想用促进生长发育的产品，先咨询医生。')]
      ],
      routes: [
        [caregiver, text('“I’ve been wondering about my growth. Could you help me ask a healthcare professional at my next checkup?”', '“我最近有点担心自己长得慢。下次体检时，你能陪我一起问问医生吗？”'), text('A caregiver can help find earlier growth records and arrange or attend a checkup.', '家长或照护者可以帮小任找以前的生长记录，也可以帮忙预约或陪同体检。')],
        [counselor, text('“I keep comparing my height with my friends’. Can you help me find someone who can answer a question about growth?”', '“我总忍不住拿身高和朋友比。你能帮我找一位懂发育问题的人问问吗？”'), text('A counselor can listen and help Ren reach a caregiver, school nurse, or healthcare professional. A healthcare professional can assess growth.', '学校心理辅导人员可以听小任说说，并帮忙联系家长、校医或其他医务人员。发育情况可以由医生来评估。')]
      ]
    }
  ];

  const quiz = [
    {
      q: text('Two friends the same age start their growth spurts at different times. What can you conclude?', '两个同龄朋友开始快速长高的时间不同。可以得出什么结论？'),
      options: [text('A later growth spurt always means illness.', '长得晚就一定是生病了。'), text('People can grow at different times and rates.', '每个人长高的时间和速度都可能不同。'), text('One height measurement explains how each person is growing.', '量一次身高就能判断每个人的生长情况。')],
      answer: 1,
      explain: text('Puberty timing varies. A clinician can look at each person’s own growth over time if there’s a concern.', '青春期的发育节奏因人而异。如果对发育有疑问，医生可以结合每个人一段时间内的生长记录来判断。')
    },
    {
      q: text('Ari’s face gets oilier during puberty. Which everyday habit is helpful?', '小安进入青春期后，脸上更容易出油。哪个日常习惯有帮助？'),
      options: [text('Scrub the skin until it feels tight.', '用力搓脸，洗到皮肤发紧。'), text('Pop each new pimple right away.', '一冒痘就马上挤掉。'), text('Wash the face gently with a mild cleanser.', '用温和的洁面用品轻轻洗脸。')],
      answer: 2,
      explain: text('Gentle washing is easier on the skin. Scrubbing or popping pimples can irritate the skin and make acne worse.', '温和清洁对皮肤的刺激较小。用力搓洗或挤痘痘会刺激皮肤，可能让痘痘更严重。')
    },
    {
      q: text('What is a useful routine when changing a disposable pad?', '更换一次性卫生巾时，怎样做更合适？'),
      options: [text('Wash your hands before and after, and put the wrapped used pad in the trash.', '更换前后都洗手，用过的卫生巾包好后扔进垃圾桶。'), text('Wait for the pad to fill completely before changing it.', '等到一片卫生巾完全浸透再换。'), text('Flush the used pad in the toilet for privacy.', '为了不让别人看见，把用过的卫生巾冲进马桶。')],
      answer: 0,
      explain: text('Wash your hands before and after. Change the pad every few hours or sooner with a heavy flow, and put it in the trash.', '更换前后要洗手。每隔几小时换一片，量多时换得更勤一些。用过的卫生巾要扔进垃圾桶。')
    },
    {
      q: text('Someone has cramps so painful they miss their usual activities. What should they do?', '有人痛经很厉害，已经影响日常活动。该怎么办？'),
      options: [text('Wait for friends to say whether their cramps are as bad.', '先问朋友是不是也这么疼，再决定怎么办。'), text('Tell a trusted adult and contact a healthcare professional.', '告诉信任的成年人，并联系医生。'), text('Treat missing activities as part of every period.', '把不能参加日常活动当成每次来月经都得忍受的事。')],
      answer: 1,
      explain: text('Pain that gets in the way of daily activities deserves medical attention. A trusted adult can help arrange care.', '疼痛已经影响日常活动，就应该咨询医生。信任的成年人可以帮忙安排就医。')
    },
    {
      q: text('Someone keeps commenting on your body, and it feels unsafe to respond. What is a good next step?', '有人一直议论你的身体，你觉得当面回应不安全。接下来怎么做合适？'),
      options: [text('Stay and make a joke about their body.', '留下来，也拿对方的身体开玩笑。'), text('Stay until you can explain why the comments are hurtful.', '留在那里，直到能说清这些话为什么伤人。'), text('Go somewhere safe and tell a trusted adult.', '先去安全的地方，再告诉信任的成年人。')],
      answer: 2,
      explain: text('You can leave and get help, even if you didn’t speak up in the moment.', '你可以先离开，再找人帮忙，即使当时没有开口反对也一样。')
    },
    {
      q: text('A friend tells you privately that they got their first period. How can you support them?', '朋友悄悄告诉你，自己第一次来月经了。你怎样做能帮到对方？'),
      options: [text('Ask if they want help finding a pad, and keep their news private.', '问对方需不需要帮忙找卫生巾，并保护对方的隐私。'), text('Tell the group chat so everyone can offer advice.', '发到群聊里，让大家帮忙出主意。'), text('Ask them to tell everyone when it happened.', '请对方把来月经的时间告诉大家。')],
      answer: 0,
      explain: text('Offer practical help and let the friend decide what to share and with whom.', '可以提供实在的帮助。要说些什么、告诉谁，由朋友自己决定。')
    },
    {
      q: text('If you’re worried about how you’re growing, where can you get the best help?', '如果担心自己的生长发育，该向哪里求助？'),
      options: [text('A product post with thousands of likes.', '一条有几千个点赞的产品推荐。'), text('A healthcare professional reviewing your growth over time.', '请医生看看自己一段时间里的生长记录。'), text('A friend’s guess based on one height comparison.', '把身高和朋友比一次，请朋友猜一猜。')],
      answer: 1,
      explain: text('Growth measurements over time and other health information give a healthcare professional context for your concern.', '医生会把一段时间内的生长数据和其他健康信息结合起来，帮助你了解自己的发育情况。')
    },
    {
      q: text('You ask a friend if you can hug them and they hesitate. What should you do?', '你问朋友能不能抱一下，对方有些犹豫。你该怎么做？'),
      options: [text('Hug them quickly before they decide.', '趁对方还没决定，赶快抱一下。'), text('Keep asking until they agree.', '一直问到对方答应。'), text('Give them space and wait for a clear yes.', '给对方留出空间，得到明确同意后再拥抱。')],
      answer: 2,
      explain: text('A pause can mean someone is unsure. Give them time and respect whatever they decide.', '犹豫可能是因为还没想好。给对方时间，并尊重对方的决定。')
    }
  ];

  const chooseAction = text('Choose an action to see what it might change.', '选一种做法，看看接下来可能会怎样。');
  const chooseAdult = text('Choose an adult to see what the student could say. Try both to compare the help available.', '选一位成年人，看看故事里的人可以怎么开口。也可以两位都试试，比较他们能提供哪些帮助。');
  const finishQuiz = text('See results', '查看结果');
  const progressLabel = count => text(`${count} of ${stories.length} stories practiced`, `已练习 ${count} / ${stories.length} 个情境`);
  const unit = text('China PE and Health · Level 4 growth, puberty care and mental health, building on Level 3 puberty changes', '体育与健康 · 水平四生长发育与青春期保健、心理健康（衔接水平三青春期变化）');
  const voiceLabel = text('Read-aloud voice', '朗读声音');

  const state = stories.map(() => ({ action: null, route: null }));
  let current = 0;
  const storyList = $('#story-list');
  const actionList = $('#action-list');
  const supportList = $('#support-list');
  const quizHost = $('#puberty-quiz');
  const paragraph = (id, value) => { $(id).textContent = L(value); };
  const complete = item => item.action !== null && item.route !== null;

  function makeButtons(container, count, choose) {
    return Array.from({ length: count }, (_, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', () => {
        Lab.stopSpeech();
        choose(i);
        render();
      });
      container.append(button);
      return button;
    });
  }

  const storyButtons = makeButtons(storyList, stories.length, i => { current = i; });
  const actionButtons = makeButtons(actionList, stories[0].actions.length, i => { state[current].action = i; });
  const supportButtons = makeButtons(supportList, stories[0].routes.length, i => { state[current].route = i; });

  function setButtons(buttons, labels, active) {
    buttons.forEach((button, i) => {
      button.textContent = L(labels[i]);
      button.setAttribute('aria-pressed', String(i === active));
    });
  }

  function render() {
    const story = stories[current];
    const { action, route } = state[current];
    const outcome = story.actions[action];
    const support = story.routes[route];
    const practiced = state.filter(complete).length;
    setButtons(storyButtons, stories.map(item => item.label), current);
    setButtons(actionButtons, story.actions.map(item => item[1]), action);
    setButtons(supportButtons, story.routes.map(item => item[0]), route);
    $('#story-panel').dataset.story = story.id;
    paragraph('#story-title', story.title);
    paragraph('#story-text', story.scene);
    paragraph('#story-clue', story.clue);
    paragraph('#action-result', outcome?.[2] || chooseAction);
    $('#action-outcome').dataset.tone = !outcome ? '' : outcome[0] ? 'helpful' : 'rethink';
    $('#support-panel').hidden = !outcome;
    $('#support-prompt').hidden = Boolean(support);
    $('#support-words').hidden = $('#support-reply').hidden = !support;
    paragraph('#support-prompt', chooseAdult);
    paragraph('#support-words', support?.[1]);
    paragraph('#support-reply', support?.[2]);
    const progress = $('#story-progress');
    const label = L(progressLabel(practiced));
    if (progress.textContent !== label) progress.textContent = label;
    $('#story-quiz').hidden = practiced !== stories.length;
  }

  function openStory(index) {
    Lab.stopSpeech();
    current = index;
    render();
    $('#story-title').focus();
  }

  $('#next-story').addEventListener('click', () => {
    const next = (current + 1) % stories.length;
    const indices = stories.map((_, offset) => (next + offset) % stories.length);
    openStory(indices.find(i => i !== current && !complete(state[i])) ?? next);
  });
  $('#reset-stories').addEventListener('click', () => {
    state.forEach(item => { item.action = item.route = null; });
    openStory(0);
  });

  const clean = value => value.replace(/[\p{Extended_Pictographic}️↺▶]/gu, ' ').replace(/\s+/g, ' ').trim();
  const elementText = el => {
    const copy = el.cloneNode(true);
    $$('rt,rp,[aria-hidden="true"]', copy).forEach(node => node.remove());
    return clean(copy.textContent);
  };
  const asRows = values => ['en', 'zh'].flatMap(lang => values.map(value => [clean(value[lang]), lang]));
  function visibleRows(container, selector) {
    return $$(selector, container).filter(el => el.getClientRects().length && !el.closest('[hidden]')).flatMap(el => {
      const blocks = Lab.blockTexts(el);
      return blocks.length ? blocks : [[elementText(el), Lab.lang]];
    }).filter(([line]) => line);
  }

  function read(rows) {
    Lab.stopSpeech();
    Lab.unhalt?.();
    let i = 0;
    function next(ok) {
      if (!ok || i === rows.length) return;
      const [line, lang] = rows[i++];
      Lab.speak(line, { lang, inner: true, onend: next });
    }
    next(true);
  }

  // Lab.quiz owns the randomized question order and preserves the current answer on a language change.
  Lab.quiz(quizHost, quiz, { count: quiz.length });
  const feedback = $('.feedback', quizHost);
  const explanation = $('.explain', quizHost);
  const question = $('.qtext', quizHost);
  const quizNext = $('.qnext', quizHost);
  question.tabIndex = -1;
  feedback.tabIndex = -1;
  feedback.setAttribute('role', 'status');
  explanation.id = 'puberty-explanation';
  feedback.setAttribute('aria-describedby', explanation.id);

  function syncQuizControls() {
    if (feedback.textContent && $('.qtext small', quizHost)?.textContent === Lab.fmt(Lab.UI.q, { n: quiz.length, t: quiz.length })) {
      quizNext.textContent = L(finishQuiz);
    }
  }

  quizHost.addEventListener('click', event => {
    if (event.target.closest('.opt')) {
      Lab.stopSpeech();
      syncQuizControls();
      if (event.detail === 0) feedback.focus();
    } else if (event.target.closest('.qnext')) {
      Lab.stopSpeech();
      question.focus();
    }
  });

  const storyReadOrder = '#story-progress, #story-title, #story-text, #clue-title, #story-clue, #action-title, #action-list button, #action-result, #support-title, #support-list button, .pc-message > *';
  const quizReadOrder = '.qtext small, .qtext, .opt, .feedback, .explain, .qnext';
  $('#read-story').addEventListener('click', () => read(visibleRows($('#practice'), storyReadOrder)));
  $('#read-quiz').addEventListener('click', () => read(visibleRows(quizHost, quizReadOrder)));

  const format = (template, fields) => Object.fromEntries(['en', 'zh'].map(lang => [
    lang, template[lang].replace(/\{(\w+)\}/g, (_, key) => fields[key])
  ]));
  const wrongAnswer = answer => text(Lab.UI.wrong.en + answer.en, Lab.UI.wrong.zh + answer.zh);
  const quizRows = asRows([
    Lab.UI.right, Lab.UI.nextQ, Lab.UI.again, finishQuiz,
    ...quiz.flatMap(({ q, options, answer, explain }, i) => [q, ...options, explain, wrongAnswer(options[answer]),
      format(Lab.UI.q, { n: i + 1, t: quiz.length })]),
    ...Array.from({ length: quiz.length + 1 }, (_, score) => format(Lab.UI.done, { s: score, t: quiz.length }))
  ]);

  Lab.ready(() => {
    // The shared navigation omits upcoming topics. Direct visits still need the lesson title and a way back.
    const subject = Lab.subject;
    const footer = $('.lab-footer > p');
    const upcoming = subject?.all?.find(item => item.id === document.body.dataset.topic);
    if (!Lab.topic && upcoming) {
      Lab.topic = upcoming;
      const crumb = document.createElement('span');
      crumb.className = 't';
      const name = document.createElement('span');
      name.textContent = upcoming.en;
      name.dataset.zh = upcoming.zh;
      crumb.append('/ ', name);
      $('.lab-nav .crumb').append(crumb);

      const links = document.createElement('div');
      links.className = 'pn pc-home-link';
      links.innerHTML = '<a class="card next" href="../index.html#health" data-lab-link><small></small><b></b></a>';
      const label = $('small', links);
      label.textContent = Lab.UI.all.en;
      label.dataset.zh = Lab.UI.all.zh;
      const health = $('b', links);
      health.textContent = subject.en;
      health.dataset.zh = subject.zh;
      footer.before(links);
    }
    footer.textContent = unit.en;
    footer.dataset.zh = unit.zh;

    const staticControls = $$('.pc-skip, .pc-hero a.btn, #support-title, .pc-tools button, .pc-tools a, #read-quiz, .pc-video a.btn, .pc-sources summary');
    Lab.readAll(() => {
      const sources = $('.pc-sources');
      const wasOpen = sources.open;
      sources.open = true;
      try {
        return [...Lab.blockTexts($('.pc-hero')), ...Lab.blockTexts($('#lesson-main')), ...visibleRows(quizHost, quizReadOrder)];
      } finally {
        sources.open = wasOpen;
      }
    });
    Lab.readAll(() => asRows([
      ...staticControls.map(el => text(el.dataset.en || elementText(el), el.dataset.zh)),
      chooseAction, chooseAdult, unit, voiceLabel, Lab.UI.theme, Lab.UI.home, Lab.UI.all, Lab.UI.prev, Lab.UI.next,
      ...$$('[data-nav]').map(section => text(section.dataset.nav, section.dataset.navZh)),
      ...[Lab.subject, Lab.topic, ...adjacentTopics()].filter(Boolean),
      ...Array.from({ length: stories.length + 1 }, (_, i) => progressLabel(i)),
      ...stories.flatMap(({ label, title, scene, clue, actions, routes }) => [
        label, title, scene, clue, ...actions.flatMap(item => item.slice(1)), ...routes.flat()
      ])
    ]));
    Lab.readAll(() => [['EN', 'en'], ['中文', 'zh'], ['拼', 'zh']]);
    Lab.readAll(() => quizRows);
    if (Lab.collectAll && Lab.registerPool) Lab.registerPool(quizRows);

    Lab.onLang(() => {
      storyList.setAttribute('aria-label', Lab.lang === 'zh' ? storyList.dataset.zhLabel : 'Choose a story');
      const voice = $('.lab-voice');
      voice.title = L(voiceLabel);
      voice.setAttribute('aria-label', voice.title);
      const theme = $('.lab-theme');
      theme.title = L(Lab.UI.theme);
      theme.setAttribute('aria-label', theme.title);
      $$('.lab-lang button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang)));
      render();
      syncQuizControls();
    });
  });

  function adjacentTopics() {
    const topics = Lab.subject?.topics || [];
    const index = topics.indexOf(Lab.topic);
    return index < 0 ? [] : [topics[index - 1], topics[index + 1]];
  }
})();
