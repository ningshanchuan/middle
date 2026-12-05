(function () {
  'use strict';

  const pair = (en, zh) => ({ en, zh });
  const choice = (label, outcome, scores) => ({ label, outcome, scores });
  const measures = [
    pair('Order', '秩序'),
    pair('Fairness', '公平'),
    pair('Trust', '信任')
  ];
  const scenes = [
    {
      tab: pair('Queue', '借阅队伍'),
      title: pair('A line across the aisle', '队伍堵住了过道'),
      story: pair('It is Saturday afternoon. Visitors line up to check out books, but the end of the queue blocks the aisle. Two people walk up to the desk from different sides.', '周六下午，借书的人排起了长队，队尾堵住了过道。两位读者从不同方向走向服务台。'),
      options: [
        choice(pair('Serve whoever reaches the desk first.', '谁先挤到服务台，就先给谁办理。'), pair('People crowd the desk. Visitors who already waited cannot tell whose turn it is, and the aisle stays blocked.', '服务台前更拥挤了。已经排了队的读者不知道该轮到谁，过道也还是堵着。'), [0, 0, 0]),
        choice(pair('Mark a single line beside the aisle and keep the walkway clear.', '在过道旁标出一条队伍，留出通行空间。'), pair('New arrivals know where to wait. Staff can serve people in order, and visitors can get past the queue.', '新来的读者知道从哪里排队。工作人员能按顺序办理，其他读者也能从队伍旁通过。'), [2, 2, 2]),
        choice(pair('Put out a “Please wait your turn” sign at the desk.', '在服务台摆出“请按顺序等候”的提示牌。'), pair('The sign sets an expectation, but an arriving visitor still cannot see where the line begins or where to walk.', '提示牌说明了要排队，但新来的读者还是看不出该在哪里排队、从哪里通行。'), [1, 1, 1])
      ]
    },
    {
      tab: pair('Study spaces', '阅读区'),
      title: pair('One room, two kinds of work', '同一个大厅，两种学习需要'),
      story: pair('At one table, a visitor is reading. At the next, a group is discussing a project. The library has a small room that could be used separately.', '一张桌旁有人在读书，隔壁桌的一组读者正在讨论项目。馆里还有一间可以单独使用的小房间。'),
      options: [
        choice(pair('Require silence everywhere.', '全馆一律禁止交谈。'), pair('Readers get quiet, but visitors who need to work together or talk with someone helping them have nowhere to go.', '阅读环境安静了，但需要合作或与协助者交流的读者找不到合适的地方。'), [2, 0, 1]),
        choice(pair('Allow conversations anywhere as long as visitors speak softly.', '只要声音轻，就可以在任何地方交谈。'), pair('Groups can talk, but soft conversations from several tables still carry across the hall. Readers have no reliable quiet spot.', '小组可以交流，但几桌人同时低声交谈，声音还是会传遍大厅。想安静读书的人找不到合适的位置。'), [0, 1, 1]),
        choice(pair('Mark a quiet area and set aside the small room for conversation.', '划出安静阅读区，把小房间留作讨论区。'), pair('Readers and groups both have a space. Staff can politely point visitors to the area that suits what they are doing.', '独自阅读和小组讨论各有去处。工作人员可以礼貌地把读者引导到适合他们的区域。'), [2, 2, 2])
      ]
    },
    {
      tab: pair('Access', '无障碍通行'),
      title: pair('The step-free route', '留出无台阶通道'),
      story: pair('A wheelchair user reaches the only step-free route to the desk. A display cart is parked in the middle of it. Staff have space for the cart against a nearby wall.', '一位使用轮椅的读者来到通往服务台的唯一一条无台阶通道。展示车停在通道中间，附近的墙边有地方可以停放。'),
      options: [
        choice(pair('Move the cart, mark the route and keep it clear.', '移开展示车，标出无台阶通道并保持畅通。'), pair('Visitors can reach the desk on their own. The display is still easy to find, and people know where to leave space.', '读者可以自主到达服务台，展示车也仍然容易找到。通道标识提醒大家留出空间。'), [2, 2, 2]),
        choice(pair('Move the cart whenever a visitor asks.', '有读者提出需要时，再移开展示车。'), pair('The first visitor gets through. The next person still has to find staff and wait for the route to be cleared.', '眼前这位读者能过去，但下一位读者还得先找工作人员，再等通道腾出来。'), [1, 1, 1]),
        choice(pair('Ask anyone who cannot pass to wait by the entrance for service.', '请不能通行的读者在门口等候办理。'), pair('The barrier stays. Visitors waiting by the door cannot reach the desk or browse nearby shelves on their own.', '通道依然被挡着。在门口等候的读者没法自己到服务台，也无法浏览附近书架上的书。'), [0, 0, 0])
      ]
    },
    {
      tab: pair('Lost wallet', '失物'),
      title: pair('A wallet on a chair', '椅子上落了一个钱包'),
      story: pair('A visitor finds a wallet on a chair after a crowd has left. The library has a lost-and-found procedure.', '一群读者离开后，有人在椅子上发现了一个钱包。图书馆有处理失物的流程。'),
      options: [
        choice(pair('Post a photo of the wallet’s contents online.', '拍下钱包里的物品并发到网上。'), pair('The post could expose personal details and give someone else enough information to claim the wallet. Staff still have no record of where it was found.', '照片可能泄露个人信息，让别人冒领。工作人员也没有失物发现地点的记录。'), [0, 0, 0]),
        choice(pair('Leave it on the chair in case the owner comes back.', '把钱包留在椅子上，等失主回来找。'), pair('The owner might return, but meanwhile anyone can take the wallet. Staff cannot tell the owner whether it was found.', '失主也许会回来，但在这之前谁都能拿走钱包。失主来询问时，工作人员也无法确认是否有人捡到。'), [1, 0, 1]),
        choice(pair('Tell staff where and when it was found, then follow the lost-and-found procedure.', '告诉工作人员发现的时间和地点，再按失物招领流程处理。'), pair('Staff can log the facts, protect personal information and check a claim before returning the wallet.', '工作人员可以记录事实、保护个人信息，并在归还钱包前核实认领情况。'), [2, 2, 2])
      ]
    },
    {
      tab: pair('Dispute', '争执'),
      title: pair('Two people claim the next turn', '两位读者都说该轮到自己'),
      story: pair('Two visitors disagree about who was waiting first. You saw where they were standing, but missed the moment they arrived. A staff member is nearby.', '两位读者对谁先排队有分歧。你看见了他们站的位置，却没看见他们是什么时候来的。附近有工作人员。'),
      options: [
        choice(pair('Tell staff what you saw and what you missed. Let staff hear both visitors.', '向工作人员说明你看见了什么、没看见什么，请工作人员听取双方的说法。'), pair('Staff can check the facts and apply the same procedure to both visitors. If the situation feels unsafe, step away and get help.', '工作人员可以核实情况，按同一流程对待双方。如果现场让你感到不安全，先离开争执，再寻求帮助。'), [2, 2, 2]),
        choice(pair('Let the louder visitor go first so the argument ends.', '让声音更大的读者先办理，好尽快结束争执。'), pair('The queue may move again briefly, but letting volume decide who goes first makes the rule harder to trust.', '队伍也许暂时能继续往前走，但靠嗓门决定先后，会让大家更难信任排队规则。'), [1, 0, 0]),
        choice(pair('Tell staff you know who arrived first.', '告诉工作人员，你知道谁先到。'), pair('You are presenting a guess as a fact. That can lead staff to make an unfair decision and make it harder for others to trust your account.', '你把猜测当成了事实。这可能让工作人员作出不公平的决定，也会让别人更难相信你的说法。'), [0, 0, 0])
      ]
    }
  ];

  const question = (q, options, answer, explain) => ({ q, options, answer, explain });
  const quiz = [
    question(pair('Why does the library mark a checkout line away from the aisle?', '为什么图书馆把排队区标在过道旁边？'), [
      pair('To make more visitors use the desk at once.', '让更多读者同时到服务台办理。'),
      pair('To help people wait in order while others can pass.', '让读者有序等候，同时方便其他人通行。'),
      pair('To let staff serve their friends first.', '方便工作人员先给熟人办理。'),
      pair('To keep visitors near the door.', '让读者都待在门口。')
    ], 1, pair('A good queue makes turns predictable and keeps an aisle open for other visitors.', '好的排队规则既让读者知道先后顺序，又为其他读者留出通道。')),
    question(pair('Which example is a library rule for a particular place?', '哪一项属于图书馆这个场所的具体规定？'), [
      pair('Asking someone before helping them.', '帮助别人之前先征求对方的意见。'),
      pair('A national law on returning lost property.', '国家关于返还遗失物的法律。'),
      pair('Telling the truth when asked what happened.', '有人询问时如实说明经过。'),
      pair('A posted instruction to take calls in the lobby.', '图书馆告示要求在大厅接打电话。')
    ], 3, pair('The library sets that instruction for its own space. Asking before helping and telling the truth are examples of courtesy and integrity.', '图书馆可以为本馆空间作出这样的规定。先询问再帮忙体现礼貌，如实说明情况体现诚信。')),
    question(pair('What is the strongest reason to revise a rule?', '哪一种情况最能说明规则需要完善？'), [
      pair('A sign is hard to see, so several visitors miss the accessible route.', '标识不醒目，几位读者没找到无障碍通道。'),
      pair('Someone likes the color of the old sign.', '有人喜欢旧标识的颜色。'),
      pair('A visitor wants to skip the line.', '一位读者想插队。'),
      pair('A visitor saw a different sign at another branch.', '有读者在另一家分馆见到了不同的标识。')
    ], 0, pair('A specific, repeated barrier gives staff a reason to review the procedure. Ask the visitors what made the route hard to find.', '反复出现的具体障碍是改进规则的依据。可以问问受影响的读者，是什么让通道难以找到。')),
    question(pair('How could visitors help improve an unclear queue rule?', '读者怎样帮助改进不清楚的排队规则？'), [
      pair('Ask everyone to ignore the posted sign.', '请大家都不理会现有标识。'),
      pair('Move library furniture without asking.', '不打招呼就搬动馆内家具。'),
      pair('Show staff where people get confused and propose a trial change.', '告诉工作人员哪里容易让人弄混，并建议试行改进办法。'),
      pair('Give priority to whoever makes the most complaints.', '谁抱怨最多，就让谁优先。')
    ], 2, pair('Staff can use a specific observation to test a change. They can then check whether the new rule makes turns clearer and keeps the aisle open.', '具体的观察能帮助工作人员试行改进办法，再检查新规则能否让排队顺序更清楚、过道更畅通。')),
    question(pair('You find a wallet in the library. Which action shows integrity and protects privacy?', '你在图书馆捡到钱包。怎样做既体现诚信，又能保护失主的隐私？'), [
      pair('Ask other visitors to look through it for an address.', '请其他读者翻找钱包里的地址。'),
      pair('Tell staff where you found it and follow their lost-and-found procedure.', '如实告诉工作人员在哪里捡到，再按失物招领流程处理。'),
      pair('Share a photo of the owner’s cards in a public group chat.', '把钱包里的证件照片发到公开群聊。'),
      pair('Keep it until someone offers a reward.', '先把钱包留着，等有人悬赏。')
    ], 1, pair('Reporting the facts helps staff record the find and verify the owner. Keeping personal information private also makes false claims harder.', '如实报告有助于工作人员记录失物、核实失主身份。保护个人信息也能减少冒领的机会。')),
    question(pair('You only saw two visitors standing near a queue. What could you report as a fact?', '你只看见两位读者站在队伍旁。你可以把哪一项作为事实告诉工作人员？'), [
      pair('“One visitor was definitely trying to cut in.”', '“其中一位肯定想插队。”'),
      pair('“The person who spoke first must have arrived first.”', '“先说话的人一定先到。”'),
      pair('“Both visitors knew they were breaking a rule.”', '“两个人都知道自己违反了规则。”'),
      pair('“I saw them by the line. I did not see who arrived first.”', '“我看到他们站在队伍旁，但没看到谁先到。”')
    ], 3, pair('This account identifies what you saw and the limit of your evidence. Staff can hear both people before making a decision.', '这个说法交代了你亲眼所见，也说明了你不知道的部分。工作人员可以听取双方的说法再作判断。')),
    question(pair('Someone in the dispute threatens you. What should you do first?', '争执中有人威胁你，你应当先怎么做？'), [
      pair('Step away to a staffed area and ask for help.', '离开争执现场，到有工作人员的地方求助。'),
      pair('Stand between the people to stop the argument.', '站到争执双方中间，阻止他们争吵。'),
      pair('Get closer so you can gather more evidence.', '靠近一点，多收集一些证据。'),
      pair('Raise your voice so everyone listens to you.', '提高声音，让所有人听你的。')
    ], 0, pair('Getting to safety comes first. Staff or a trusted adult can help with the next step.', '先保证自身安全。工作人员或可信赖的成年人可以帮助你处理接下来的情况。')),
    question(pair('Which example comes from China’s national law?', '哪一项是中国国家法律中的规定？'), [
      pair('The library puts the discussion room next to the foyer.', '图书馆把讨论室设在门厅旁。'),
      pair('A visitor asks politely before offering help.', '一位读者在帮忙前先礼貌地询问。'),
      pair('Libraries are to be open to minors free of charge under Article 44 of the Law on the Protection of Minors.', '《未成年人保护法》第四十四条规定，图书馆应当对未成年人免费开放。'),
      pair('A library places its lost-and-found box at the help desk.', '一家图书馆把失物招领箱放在服务台。')
    ], 2, pair('Article 44 is part of a national law in China. Where a library puts a room or a box is a local decision.', '第四十四条属于中国的国家法律。讨论室或失物招领箱放在哪里，则由图书馆具体安排。')),
    question(pair('Visitors keep missing the quiet-area sign even after polite reminders. What is the best next step?', '礼貌提醒后，还是有读者没注意到安静阅读区的标识。接下来怎么做最合适？'), [
      pair('Ask staff how to submit a suggestion and explain where people miss the sign.', '询问怎样向图书馆提交建议，并说明读者在哪里容易错过标识。'),
      pair('Keep reminding each new visitor and assume the sign is clear.', '继续提醒每位新来的读者，认定标识已经很清楚。'),
      pair('Tell staff that every visitor saw the sign and chose to ignore it.', '告诉工作人员，每位读者都看到了标识，却故意不理会。'),
      pair('Print a new sign and put it up without asking.', '自己印一张新标识，不经同意就贴上去。')
    ], 0, pair('A reminder can help one person. A suggestion through the library’s process gives staff evidence they can use to improve the sign for everyone.', '礼貌提醒能帮助眼前的读者。按图书馆的流程提出建议，并说明观察到的情况，工作人员就有依据为大家改进标识。'))
  ];

  const words = {
    chosen: pair('Choice saved', '已选择'),
    open: pair('Pending', '待选择'),
    prompt: pair('Choose a response to see what happens.', '选一种做法，看看接下来会发生什么。'),
    points: pair('This choice adds {0} to order, {1} to fairness and {2} to trust.', '这项选择为秩序加 {0} 分、公平加 {1} 分、信任加 {2} 分。'),
    next: pair('Next scene', '下一场景'),
    unfinished: pair('Go to an unfinished scene', '前往未完成的场景'),
    compare: pair('See the comparison', '查看方案对比'),
    progress: pair('{n} of 5 scenes complete.', '已完成 {n} 个场景，共 5 个。'),
    saved: pair('Your first plan is ready to compare. Revisit a scene and try a different choice.', '初次方案已经完成。返回任一场景，换一种做法，再比较两套方案。'),
    revised: pair('Your current plan differs from your first plan. Compare the scores below.', '当前方案与初次方案不同。请比较下面的分数。'),
    current: pair('Current plan · {n} / 10', '当前方案 · {n} / 10 分'),
    first: pair('First plan · {n} / 10', '初次方案 · {n} / 10 分'),
    voice: pair('Read-aloud voice', '朗读声音'),
    title: pair('Rules, Integrity & Lawful Action', '维护社会秩序：规则、道德与法治素养'),
    photoAlt: pair('Students gather around a guide in the Library of Congress.', '学生们围在美国国会图书馆的导览员身边。'),
    description: pair('Run a busy library. Test rules for the queue, quiet spaces and access, then decide how to respond to a lost wallet and a dispute.', '经营一座繁忙的图书馆。试行排队、安静阅读和无障碍通行规则，再处理失物和争执。')
  };
  const format = (message, values) => {
    const fill = text => text.replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match);
    return pair(fill(message.en), fill(message.zh));
  };
  const amounts = Array.from({ length: 11 }, (_, n) => n);

  Lab.ready(() => {
    const $ = Lab.$;
    const make = (tag, parent, className) => {
      const node = document.createElement(tag);
      if (className) node.className = className;
      parent.append(node);
      return node;
    };
    const renderedWords = new WeakMap();
    function write(node, text) {
      const value = Lab.L(text);
      if (renderedWords.get(node) === value) return;
      node.textContent = value;
      renderedWords.set(node, value);
    }
    const args = scores => Object.fromEntries(scores.entries());
    const sceneButtonHost = $('#scene-buttons');
    const optionsHost = $('#scene-options');
    const sceneTitle = $('#scene-title');
    const next = $('#next-scene');
    const quizHost = $('#conduct-quiz');
    let active = 0;
    let picks = Array(scenes.length).fill(null);
    let firstPlan = null;

    function open(index, moveFocus) {
      if (active !== index) Lab.stopSpeech();
      active = index;
      render();
      if (moveFocus) sceneTitle.focus();
    }
    const sceneButtons = scenes.map((scene, index) => {
      const button = make('button', sceneButtonHost);
      button.type = 'button';
      button.addEventListener('click', () => open(index, false));
      return { button, label: make('span', button), status: make('small', button) };
    });
    const optionButtons = scenes[0].options.map((_, index) => {
      const button = make('button', optionsHost);
      button.type = 'button';
      button.addEventListener('click', () => {
        if (picks[active] === index) return;
        Lab.stopSpeech();
        picks[active] = index;
        if (!firstPlan && picks.every(value => value !== null)) firstPlan = picks.slice();
        render();
      });
      return button;
    });
    const metricCards = measures.map(measure => {
      const card = make('div', $('#plan-metrics'), 'conduct-metric');
      const heading = make('h4', card);
      const track = make('div', card, 'conduct-track');
      track.setAttribute('aria-hidden', 'true');
      const fill = make('span', track);
      const current = make('p', card);
      const previous = make('p', card);
      return { measure, heading, fill, current, previous };
    });
    function totals(plan) {
      return plan.reduce((scores, selection, index) => {
        if (selection === null) return scores;
        return scores.map((value, i) => value + scenes[index].options[selection].scores[i]);
      }, [0, 0, 0]);
    }
    function render() {
      const scene = scenes[active];
      const selected = scene.options[picks[active]];
      const missing = picks.indexOf(null);
      write(sceneTitle, scene.title);
      write($('#scene-story'), scene.story);
      sceneButtons.forEach(({ button, label, status }, i) => {
        const complete = picks[i] !== null;
        button.setAttribute('aria-pressed', String(active === i));
        button.dataset.complete = String(complete);
        write(label, scenes[i].tab);
        write(status, complete ? words.chosen : words.open);
      });
      optionButtons.forEach((button, i) => {
        button.setAttribute('aria-pressed', String(picks[active] === i));
        write(button, scene.options[i].label);
      });
      write($('#scene-outcome'), selected ? selected.outcome : words.prompt);
      const points = $('#scene-points');
      points.hidden = !selected;
      if (selected) write(points, format(words.points, args(selected.scores)));
      next.hidden = !selected;
      write(next, active < scenes.length - 1 ? words.next : missing >= 0 ? words.unfinished : words.compare);
      const progress = !firstPlan ? format(words.progress, { n: picks.filter(value => value !== null).length })
        : picks.some((choice, i) => firstPlan[i] !== choice) ? words.revised : words.saved;
      write($('#plan-progress'), progress);
      const current = totals(picks);
      const previous = firstPlan && totals(firstPlan);
      metricCards.forEach((card, i) => {
        write(card.heading, card.measure);
        write(card.current, format(words.current, { n: current[i] }));
        card.fill.style.width = current[i] * 10 + '%';
        card.previous.hidden = !previous;
        if (previous) write(card.previous, format(words.first, { n: previous[i] }));
      });
    }
    next.addEventListener('click', () => {
      if (active < scenes.length - 1) open(active + 1, true);
      else if (picks.includes(null)) open(picks.indexOf(null), true);
      else $('#report-title').focus();
    });
    $('#reset-plan').addEventListener('click', () => {
      Lab.stopSpeech();
      picks = Array(scenes.length).fill(null);
      firstPlan = null;
      open(0, true);
    });

    const readParts = node => Lab.readUnits(node)?.parts || [node.textContent.trim()];
    function read(elements) {
      Lab.stopSpeech();
      const clips = elements.filter(node => node && !node.hidden && node.textContent.trim()).flatMap(readParts);
      const lang = Lab.lang;
      function advance(ok) {
        if (ok === false || Lab.lang !== lang || !clips.length) return;
        Lab.speak(clips.shift(), { lang, inner: true, onend: advance });
      }
      advance(true);
    }
    $('#read-scene').addEventListener('click', () => {
      read([sceneTitle, $('#scene-story'), ...optionButtons, $('#scene-outcome'), $('#scene-points'), $('#plan-progress'),
        ...metricCards.flatMap(card => [card.heading, card.current, card.previous])]);
    });

    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const questionNode = $('.qtext', quizHost);
    const feedbackNode = $('.feedback', quizHost);
    const explanation = $('.explain', quizHost);
    const nextQuestion = $('.qnext', quizHost);
    questionNode.tabIndex = -1;
    questionNode.id = 'quiz-question';
    $('.opts', quizHost).setAttribute('role', 'group');
    $('.opts', quizHost).setAttribute('aria-labelledby', questionNode.id);
    feedbackNode.setAttribute('role', 'status');
    feedbackNode.id = 'quiz-feedback';
    explanation.id = 'quiz-explanation';
    nextQuestion.setAttribute('aria-describedby', `${feedbackNode.id} ${explanation.id}`);
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) {
        Lab.stopSpeech();
        nextQuestion.focus();
      }
      if (event.target === nextQuestion) {
        Lab.stopSpeech();
        questionNode.focus();
      }
    });
    $('#read-quiz').addEventListener('click', () => {
      read([$('small', questionNode), questionNode, ...Lab.$$('.opt', quizHost), feedbackNode, explanation]);
    });

    const footer = $('.lab-footer');
    $('p', footer).innerHTML = '<span data-zh="统编版《道德与法治》八年级上册第二单元《维护社会秩序》">China Grade 8 Civics · Unit 2 · Maintaining Social Order</span>';
    // The catalog omits upcoming topics from shared previous/next navigation.
    if (!$('.pn', footer)) {
      footer.insertAdjacentHTML('afterbegin', '<div class="pn conduct-index"><a class="card" href="../index.html#politics" data-lab-link><small data-zh="全部主题">All topics</small><b data-zh="道德与法治">Civics</b></a></div>');
      Lab.translate(footer);
    }
    const nav = $('.lab-nav');
    const home = $('.home', nav);
    const subject = $('.crumb a', nav);
    const crumb = $('.crumb', nav);
    if (crumb && !$('.t', crumb)) {
      crumb.insertAdjacentHTML('beforeend', '<span class="t">/ <span id="conduct-crumb-title"></span></span>');
    }
    const crumbTitle = $('#conduct-crumb-title', nav);
    Lab.onLang(() => {
      render();
      $('.conduct-photo img').alt = Lab.L(words.photoAlt);
      $('meta[name="description"]').content = Lab.L(words.description);
      document.title = Lab.L(words.title) + ' · ' + Lab.L(Lab.UI.home);
      if (crumbTitle) write(crumbTitle, words.title);
      home.setAttribute('aria-label', Lab.L(Lab.UI.home));
      if (subject) subject.setAttribute('aria-label', Lab.L(Lab.subject));
      for (const [selector, label] of [['.lab-voice', words.voice], ['.lab-theme', Lab.UI.theme]]) {
        const button = $(selector, nav);
        button.title = Lab.L(label);
        button.setAttribute('aria-label', Lab.L(label));
      }
      Lab.$$('.lab-lang button', nav).forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang));
      });
      $('.lab-vpanel')?.remove();
    });

    // Include the live results that the crawler cannot reach by stepping through one run.
    const toRows = texts => texts.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
    const quizContent = quiz.flatMap(item => [item.q, ...item.options, item.explain]);
    const quizFeedback = quiz.map(item => pair(
      Lab.UI.wrong.en + item.options[item.answer].en, Lab.UI.wrong.zh + item.options[item.answer].zh
    ));
    const spokenFeedback = () => {
      const node = document.createElement('div');
      return toRows([Lab.UI.right, ...quizFeedback]).flatMap(([text, lang]) => {
        node.textContent = text;
        return readParts(node).map(part => [part, lang]);
      });
    };
    const quizStatus = [
      Lab.UI.right, Lab.UI.nextQ, Lab.UI.again, ...quizFeedback,
      ...quiz.map((_, i) => format(Lab.UI.q, { n: i + 1, t: quiz.length })),
      ...Array.from({ length: quiz.length + 1 }, (_, s) => format(Lab.UI.done, { s, t: quiz.length }))
    ];
    const simulationContent = [
      ...scenes.flatMap(scene => [scene.tab, scene.title, scene.story,
        ...scene.options.flatMap(option => [option.label, option.outcome, format(words.points, args(option.scores))])]),
      ...measures, words.chosen, words.open, words.prompt, words.next, words.unfinished, words.compare, words.saved, words.revised,
      ...amounts.slice(0, scenes.length + 1).map(n => format(words.progress, { n })),
      ...amounts.flatMap(n => [format(words.current, { n }), format(words.first, { n })])
    ];
    Lab.readAll(() => {
      const staticRows = Lab.$$('[data-zh]').map(node => pair(node.dataset.en ?? node.textContent, node.dataset.zh));
      const caption = Lab.readUnits($('.conduct-photo figcaption'));
      return [
        ...toRows([...staticRows, ...simulationContent, ...quizStatus, words.title, words.photoAlt, words.voice, Lab.UI.theme]),
        ...spokenFeedback(),
        ...(caption ? caption.parts.map(text => [text, caption.lang]) : [])
      ];
    });
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(() => [...toRows([...quizContent, ...quizStatus]), ...spokenFeedback()]);
    }
  });
})();
