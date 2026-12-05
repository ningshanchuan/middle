(() => {
  const { $, $$, L } = Lab;
  const t = (en, zh) => ({ en, zh });
  const fill = (copy, values) => Object.fromEntries(Object.entries(copy).map(([lang, text]) =>
    [lang, text.replace(/\{(\w+)\}/g, (_, key) => values[key]?.[lang] ?? values[key])]
  ));
  const skills = [
    t('Explaining a search strategy', '讲清查找资料的方法'),
    t('Checking labels and keeping items in order', '核对标签，把物品有序归位'),
    t('Planning for different readers', '根据读者的不同需要做安排')
  ];
  const roles = [
    t('Librarian', '图书馆员'),
    t('Library technician', '图书馆技术员')
  ];
  const stations = [
    {
      name: t('Help desk', '咨询台'), role: 0, cost: 3, skill: 0,
      scene: t('A reader needs a reliable source about local birds. The librarian opens the catalog.', '一位读者想找一份关于当地鸟类的可靠资料。图书馆员打开了馆藏目录。'),
      observation: t('The librarian added the county name to the catalog search, then showed the reader where to check the author and date.', '图书馆员在目录检索词里加上了县名，再指给读者看作者和出版日期在哪里。'),
      support: t('Showing where to check the author and date is part of explaining how to find and evaluate a source.', '指出在哪里查看作者和日期，是在讲解如何查找和判断资料。'),
      prompts: [
        {
          q: t('Do you use the catalog?', '您会用馆藏目录吗？'),
          a: t('Yes, I use it every day.', '会，我每天都用。')
        },
        {
          q: t('How do you help a reader narrow a search?', '您怎样帮读者缩小检索范围？'),
          a: t('I ask what place or time they’re interested in. For the bird search, adding the county name helped us find a local guide.', '我会先问他们想了解哪个地方或哪段时间。刚才找鸟类资料时，加上县名就找到了当地的鸟类图鉴。'),
          open: true
        }
      ]
    },
    {
      name: t('Returns counter', '还书台'), role: 1, cost: 3, skill: 1,
      scene: t('A book comes back. The technician has a cart ready for items headed to different shelves.', '一本书刚被归还。图书馆技术员准备了一辆推车，把要送往不同书架的书分开摆放。'),
      observation: t('The technician scanned the returned book, checked its shelf label, and set it on the matching part of the cart.', '图书馆技术员扫描了还回来的书，核对书脊标签，再把书放到推车上对应的位置。'),
      support: t('Matching the shelf label to the right part of the cart is a visible example of keeping materials organized.', '把书脊标签和推车上的分区对上，体现了核对和整理馆藏的技能。'),
      prompts: [
        {
          q: t('How do you keep returned books from ending up in the wrong place?', '您怎样避免还回来的书被放错地方？'),
          a: t('I match the shelf label to the cart section. If the label and catalog disagree, I set the book aside and check the record before shelving it.', '我先把书脊标签和推车分区对上。要是标签和目录对不上，我会先把书放到一边，核对记录后再上架。'),
          open: true
        },
        {
          q: t('Do you scan returned books?', '您会扫描还回来的书吗？'),
          a: t('Yes, we scan them when they come back.', '会，书一归还，我们就会扫描。')
        }
      ]
    },
    {
      name: t('Program table', '活动筹备桌'), role: 0, cost: 4, skill: 2,
      scene: t('The librarian is planning a reading activity for visitors of different ages.', '图书馆员正在为不同年龄的读者策划一场阅读活动。'),
      observation: t('The librarian put picture books and short chapter books on separate lists and added a large-print option to the second list.', '图书馆员分别列出绘本和篇幅较短的章节书，还在第二份书单里加了一本大字版图书。'),
      support: t('Offering picture books, short chapter books, and a large-print option shows planning for different reading needs.', '准备绘本、章节书和大字版图书，体现了对不同阅读需求的考虑。'),
      prompts: [
        {
          q: t('Do you plan reading programs?', '您会策划阅读活动吗？'),
          a: t('Yes, this is one of our regular programs.', '会，这是我们的常规活动之一。')
        },
        {
          q: t('How do you choose books that work for different readers?', '您怎样为不同的读者选书？'),
          a: t('I think about the ages and reading preferences of visitors. For this activity, I’m offering picture books, short chapter books, and a large-print choice.', '我会考虑读者的年龄和阅读偏好。比如这场活动，我准备了绘本、篇幅较短的章节书和大字版图书。'),
          open: true
        }
      ]
    }
  ];

  const transfer = [
    {
      q: t('Which sentence is a direct observation?', '哪句话是直接观察？'),
      options: [
        t('The technician matched the IDs on the labels and the log sheet.', '技术员核对了样品标签与记录表上的编号。'),
        t('The technician enjoys paperwork.', '技术员喜欢做记录。'),
        t('The lab has never mixed up any samples.', '这个实验室从来没有弄混过样品。')
      ],
      answer: 0,
      hint: t('Look for an action you could see from the observation area. The visit gives no evidence about preferences or past errors.', '找一个在观察区能亲眼看到的动作。技术员的个人喜好和过去的差错都需要别的证据。'),
      explain: t('You saw the technician check the IDs. You’d need other evidence to know their preferences or the lab’s error history.', '你亲眼看到了核对编号的动作。要了解技术员的喜好或实验室过去是否出过差错，还需要别的证据。')
    },
    {
      q: t('What would you ask when the host says it’s a good time?', '工作人员说现在方便提问。你会问什么？'),
      options: [
        t('Is that a sample label?', '那是样品标签吗？'),
        t('How do you keep samples and their records matched when several arrive together?', '几份样品同时送到时，您怎样确保每份样品都对应正确的记录？'),
        t('Can I try operating the equipment?', '我能试着操作仪器吗？')
      ],
      answer: 1,
      hint: t('Choose a question that invites the technician to explain their method. Stay in the observation area while staff operate equipment.', '选一个能请技术员说清做法的问题。参观时留在观察区，由工作人员操作仪器。'),
      explain: t('Ask how the technician does the task. A concrete example can reveal the checks they use. Stay in the observation area and leave equipment to staff.', '问清技术员是怎么做的，可以从具体例子里了解核对方法。参观时留在指定区域，由工作人员操作仪器。')
    },
    {
      q: t('Which skill is supported by your evidence?', '你的证据最能说明哪项技能？'),
      options: [
        t('Knowing every test the lab runs', '熟悉实验室开展的所有检测'),
        t('Teaching a group of visitors', '给一组参观者讲解'),
        t('Matching labels to records and documenting results', '核对标签与记录，准确登记结果')
      ],
      answer: 2,
      hint: t('Look at the two actions in the scene. The technician checks IDs and writes down a reading.', '看看情境中的两个动作：技术员核对编号，再记下一项读数。'),
      explain: t('The matching and recording show careful recordkeeping. A similar habit helps a library technician match a book label to the right spot.', '核对编号和登记读数体现了认真记录的习惯。图书馆技术员根据书脊标签确认图书的存放位置时，也会用到类似的核对方法。')
    }
  ];
  const questions = [
    {
      q: t('Which question is most likely to get a concrete example of the librarian’s work?', '哪个问题最容易问到关于图书馆员工作的具体例子？'),
      options: [
        t('How did you help a reader find a reliable source today?', '您今天是怎样帮助一位读者找到可靠资料的？'),
        t('Do you work at the desk?', '您在咨询台工作吗？'),
        t('Do you like books?', '您喜欢书吗？'),
        t('Is research your favorite task?', '查找资料是您最喜欢的任务吗？')
      ],
      answer: 0,
      explain: t('Starting with “how” invites the librarian to describe what happened and explain the steps they took.', '用“怎样”来提问，能引导图书馆员讲出当时发生了什么、自己采取了哪些步骤。')
    },
    {
      q: t('Which note records an observation?', '哪条笔记记录的是直接观察？'),
      options: [
        t('The technician must find sorting boring.', '技术员肯定觉得整理图书很无聊。'),
        t('The technician checked the shelf label and put the book on a cart.', '技术员核对了书脊标签，把书放到推车上。'),
        t('The library must be short-staffed.', '图书馆肯定缺人手。'),
        t('No books have ever been misplaced here.', '这里从来没有放错过书。')
      ],
      answer: 1,
      explain: t('You can see someone check a label and move a book. Feelings, staffing levels, and past errors require more evidence.', '核对标签和移动图书是看得见的动作。对心情、人手和过去差错的判断，都需要更多证据。')
    },
    {
      q: t('A technician says they handle interlibrary loans twice a week. You did not see it. How should you label the note?', '技术员说自己每周两次处理馆际互借，也就是向其他图书馆借书。你没有看到这个过程，该怎么标记这条笔记？'),
      options: [
        t('My direct observation', '我的直接观察'),
        t('A fact about every technician’s schedule', '所有技术员的工作安排'),
        t('What the technician reported in the interview', '技术员在访谈中提供的信息'),
        t('My guess about what happens', '我对工作情况的猜测')
      ],
      answer: 2,
      explain: t('Record the source as the interview. You can look for another source if you need to confirm when and how the duty is done.', '把来源注明为访谈。如果要确认这项工作什么时候做、具体怎么做，可以再查找别的资料。')
    },
    {
      q: t('What can you conclude after seeing both workers help readers use the catalog?', '看到两种岗位的工作人员都帮助读者使用目录，你可以得出什么结论？'),
      options: [
        t('Their jobs are identical in every library.', '在所有图书馆里，他们的工作都完全一样。'),
        t('Only librarians need to understand the catalog.', '只有图书馆员需要看懂目录。'),
        t('Job titles tell you every task a person does.', '看岗位名称就能知道一个人的全部工作。'),
        t('Catalog help is one task that can overlap between the roles.', '帮读者使用目录可能是两种岗位共有的任务。')
      ],
      answer: 3,
      explain: t('The example shows one shared task. Compare the profiles and ask about each workplace to see where duties differ.', '这一例子说明两种岗位有一项共同任务。还可以比较岗位介绍，并了解具体工作场所的分工。')
    },
    {
      q: t('Which evidence best supports the skill “keeping materials organized”?', '哪条证据最能说明“有序整理馆藏”这一技能？'),
      options: [
        t('The technician matched shelf labels to specific sections of a cart.', '技术员根据书脊标签，把书放到推车上对应的分区。'),
        t('The cart had four wheels.', '推车有四个轮子。'),
        t('The technician had worked there for two years.', '技术员已经在那里工作两年了。'),
        t('The library was crowded in the afternoon.', '下午图书馆里人很多。')
      ],
      answer: 0,
      explain: t('Matching labels to locations shows a way to keep items in order so the next worker can find them.', '把标签和存放位置一一对应，能让物品井井有条，也让下一位工作人员找得到。')
    },
    {
      q: t('A reader’s name and borrowing history appear on a screen during your visit. What do you do?', '参观时，屏幕上出现了一位读者的姓名和借阅记录。你该怎么做？'),
      options: [
        t('Copy them into your private notes.', '把它们抄到自己的笔记里。'),
        t('Leave those details out and record the general task with permission.', '不记这些私人信息，只在得到允许后记录工作人员做了什么。'),
        t('Photograph the screen and crop it later.', '先拍下屏幕，回去再裁剪照片。'),
        t('Ask the reader which books they borrowed.', '询问这位读者借了哪些书。')
      ],
      answer: 1,
      explain: t('The action is enough for a career log. Your notes can say “checked in a return” without identifying the reader or their books.', '职业体验记录只需要写工作动作，例如“办理了一次还书”，无须透露读者是谁或借了什么书。')
    },
    {
      q: t('Which reflection uses evidence and names a next step?', '哪一条反思既引用了证据，又提出了下一步？'),
      options: [
        t('All library jobs are quiet, so I already know what they’re like.', '图书馆的工作都很安静，所以我已经了解这些岗位了。'),
        t('I liked the visit. There’s nothing more to explore.', '我喜欢这次参观，没有什么需要继续了解的。'),
        t('I liked how the librarian narrowed the search. Next I’ll compare two libraries’ descriptions of reader services.', '我对图书馆员缩小检索范围的方法感兴趣。接下来，我会比较两家图书馆如何介绍读者服务。'),
        t('One shift proves I should choose this career.', '参观一次就证明我应该选这个职业。')
      ],
      answer: 2,
      explain: t('This reflection links an interest to a real action and gives a specific way to learn more.', '这条反思把兴趣和一个具体动作联系起来，还提出了进一步了解岗位的办法。')
    },
    {
      q: t('What is the safest and most useful way to shadow a chemical technician?', '怎样跟岗观察化学实验室技术员，既安全又能学到东西？'),
      options: [
        t('Enter when the door is open and inspect the sample bench.', '门开着就进去，走到样品台旁仔细看。'),
        t('Handle a labeled sample so your notes can be more precise.', '拿起一份有标签的样品，让记录更准确。'),
        t('Record every detail on the log sheet, even if the host asks you to stop.', '即使工作人员说不能记，也抄下记录表上的全部内容。'),
        t('Arrange the visit with your guardian and host, watch from the approved area, and ask about the work when invited.', '请监护人与工作人员一起安排参观，在允许的区域观察，等对方表示方便时再提问。')
      ],
      answer: 3,
      explain: t('The host decides what visitors can safely see and note. You can learn about the job by watching and asking without touching materials or instruments.', '工作人员会说明访客可以安全地在哪里观察、记下哪些内容。通过观察和提问就能了解岗位，无须接触材料或仪器。')
    }
  ];

  const copy = {
    time: t('{n} min left', '还剩 {n} 分钟'),
    observe: t('Observe and record · {n} min', '观察并记录 · {n} 分钟'),
    observed: t('Observation recorded', '已记录观察'),
    fact: t('Observation', '观察'),
    report: t('Interview report', '访谈记录'),
    card: t('{kind} · {station}', '{kind} · {station}'),
    reportOption: t('{question} · {station}', '{question} · {station}'),
    observationAdded: t('Observation added. Notice the action on the new evidence card.', '已添加观察证据。看看新卡片上记下了哪个动作。'),
    openAdded: t('Interview added. Your open question drew out a specific example.', '已添加访谈记录。这个开放式问题问到了一个具体例子。'),
    closedAdded: t('Interview added. A yes-or-no question can confirm a fact. To hear a specific example, ask how the work is done.', '已添加访谈记录。是非题可以用来确认事实。想听到具体例子，可以问对方是怎么做的。'),
    tooLate: t('There isn’t enough time for that action. Check the other stations, work with the cards you have, or restart the visit.', '剩余时间不够。你可以看看其他站点、用已有卡片写记录，或重新参观。'),
    seen: t('You already recorded that observation. Try another station or ask a question.', '已经记下这条观察。可以换一个工作站或提个问题。'),
    asked: t('You already asked that question. Pick a different one.', '这个问题已经问过了。试试另一个问题。'),
    choosePrompt: t('Choose a question to ask.', '先选一个要问的问题。'),
    score: t('{n} of 3 stars earned', '已获得 {n} / 3 颗星'),
    reset: t('New visit started. You have 10 minutes.', '新一轮参观开始。你有 10 分钟。'),
    pickObservation: t('Choose a saved observation', '选择一条已保存的观察'),
    pickReport: t('Leave interview evidence blank', '暂不添加访谈证据'),
    pickSkill: t('Choose a skill', '选择一项技能'),
    needObservation: t('Record at least one observation in the visit, then choose it here.', '先在跟岗模拟中记下一条观察，再回到这里选择。'),
    needSkill: t('Choose the skill that matches the action you saw.', '选出与观察到的动作相符的技能。'),
    reviseSkill: t('Look again at the action on that card. Choose the skill it directly shows.', '再看看这张卡片上的动作，选择它直接体现的技能。'),
    needReflection: t('Write what interested you about the work and why.', '写下工作中哪一点吸引了你，并说明原因。'),
    needNext: t('Name a specific way to learn more about the work.', '写下一个进一步了解这项工作的具体办法。'),
    saved: t('Log assembled. You can revise your choices and notes anytime.', '记录已整理好。你可以随时修改选择和笔记。'),
    edited: t('Draft changed. Check it again to update your record.', '草稿已修改。再检查一次，就能更新记录。'),
    skillEvidence: t('Skill supported by the observation', '观察证据支持的技能'),
    reflection: t('My reflection', '我的反思'),
    next: t('My next step', '我的下一步'),
    transferNext: t('Next step', '下一步'),
    transferRetry: t('Try the lab visit again', '再练一次实验室跟岗'),
    transferFinish: t('Finish the lab visit', '完成实验室跟岗'),
    transferDone: t('You transferred the method: record an action, ask how it’s done, and match it to a skill.', '你把跟岗方法用到了新岗位：记下动作，询问做法，再用证据说明技能。'),
    transferCounter: t('Step {n} of 3', '第 {n} 步 / 共 3 步'),
    stop: t('Stop reading', '停止朗读'),
    speechFailed: t('Read-aloud stopped. Check the language and voice in the toolbar and try again.', '朗读已中断。请检查工具栏里的语言和声音设置，再试一次。'),
    footer: t('Curriculum: Integrated Practice · Career Exploration', '课程关联：综合实践活动 · 职业体验'),
    lessonTitle: t('Learn from a Job Shadow', '职业体验：观察、访谈与反思'),
    crumb: t('Job shadow', '职业体验'),
    allTopics: t('Browse Integrated Practice & Projects', '浏览综合实践活动主题'),
    voice: t('Read-aloud voice', '朗读声音'),
    boardLabel: t('Visit time remaining', '剩余参观时间')
  };

  const totals = { budget: 10, question: 2 };
  const ui = Object.fromEntries([
    'stations', 'role', 'station-title', 'scene', 'observe', 'prompts', 'ask', 'time', 'budget', 'visit-status',
    'score', 'cards', 'empty', 'reset', 'reset-box', 'reset-yes', 'reset-no', 'log-form', 'observation', 'interview',
    'skill', 'reflection', 'next', 'log-status', 'log-result', 'log-title', 'log-entries', 'transfer', 'quiz', 'speech-status'
  ].map(id => [id, $('#cs-' + id)]));
  const visit = { station: 0, prompt: null, time: totals.budget, cards: [], message: null, tone: '' };
  const lab = { round: 0, choice: null };
  let logRecord = null;
  let logFeedback = null;
  let narration = null;
  let renderedStation = -1;

  function button(text, handler, className = 'cs-button') {
    const node = document.createElement('button');
    node.type = 'button';
    node.className = className;
    node.textContent = L(text);
    node.addEventListener('click', handler);
    return node;
  }

  function element(tag, text) {
    const node = document.createElement(tag);
    node.textContent = L(text);
    return node;
  }

  function cardLabel(card) {
    return fill(copy.card, {
      kind: card.kind === 'observation' ? copy.fact : copy.report,
      station: stations[card.station].name
    });
  }

  function interviewLabel(card) {
    const station = stations[card.station];
    return fill(copy.reportOption, { question: station.prompts[card.prompt].q, station: station.name });
  }

  function showStatus(node, message, tone = '') {
    const text = L(message);
    if (node.textContent !== text) node.textContent = text;
    node.dataset.tone = tone;
  }

  function renderScore() {
    const roleCount = new Set(visit.cards.filter(card => card.kind === 'observation')
      .map(card => stations[card.station].role)).size;
    const gotExample = visit.cards.some(card => stations[card.station].prompts[card.prompt]?.open);
    const earned = Number(roleCount === roles.length) + Number(gotExample) + Number(Boolean(logRecord));
    ui.score.textContent = L(fill(copy.score, { n: earned }));
  }

  function renderVisit() {
    const station = stations[visit.station];
    $$('#cs-stations button').forEach((node, i) => {
      node.textContent = L(stations[i].name);
      node.setAttribute('aria-pressed', i === visit.station);
    });
    ui.role.textContent = L(roles[station.role]);
    ui['station-title'].textContent = L(station.name);
    ui.scene.textContent = L(station.scene);
    ui.time.textContent = L(fill(copy.time, { n: visit.time }));
    ui.budget.value = visit.time;
    if (renderedStation !== visit.station) {
      ui.prompts.replaceChildren(...station.prompts.map((_, i) => {
        const label = document.createElement('label');
        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = 'cs-question';
        radio.checked = i === visit.prompt;
        radio.addEventListener('change', () => { visit.prompt = i; });
        label.className = 'cs-radio';
        label.append(radio, document.createElement('span'));
        return label;
      }));
      renderedStation = visit.station;
    }
    $$('#cs-prompts label').forEach((label, i) => {
      $('span', label).textContent = L(station.prompts[i].q);
      $('input', label).checked = i === visit.prompt;
    });
    const seen = visit.cards.some(card => card.station === visit.station && card.kind === 'observation');
    ui.observe.textContent = L(seen ? copy.observed : fill(copy.observe, { n: station.cost }));
    showStatus(ui['visit-status'], visit.message, visit.tone);
    renderScore();
  }

  function renderCards() {
    ui.empty.hidden = visit.cards.length > 0;
    ui.cards.replaceChildren(...visit.cards.map(card => {
      const node = document.createElement('li');
      node.dataset.kind = card.kind;
      node.append(element('strong', cardLabel(card)));
      if (card.kind === 'interview') node.append(element('p', stations[card.station].prompts[card.prompt].q));
      node.append(element('p', card.text));
      return node;
    }));
  }

  function setOptions(select, placeholder, values) {
    const previous = select.value;
    select.replaceChildren(new Option(L(placeholder), ''), ...values.map(([value, text]) => new Option(L(text), value)));
    if (values.some(([value]) => String(value) === previous)) select.value = previous;
  }

  function renderLog() {
    const options = visit.cards.map((card, i) => [
      i, card.kind === 'interview' ? interviewLabel(card) : cardLabel(card), card.kind
    ]);
    setOptions(ui.observation, copy.pickObservation, options.filter(([, , kind]) => kind === 'observation'));
    setOptions(ui.interview, copy.pickReport, options.filter(([, , kind]) => kind === 'interview'));
    setOptions(ui.skill, copy.pickSkill, skills.map((skill, i) => [i, skill]));
    showStatus(ui['log-status'], logFeedback?.message, logFeedback?.tone);
    ui['log-result'].hidden = !logRecord;
    ui['log-entries'].replaceChildren();
    if (!logRecord) return;
    const { observation, report, skill, reflection, next } = logRecord;
    const entries = [
      [cardLabel(observation), observation.text],
      [copy.skillEvidence, skills[skill]],
      [copy.skillEvidence, stations[observation.station].support],
      [copy.reflection, reflection],
      [copy.next, next]
    ];
    if (report) {
      const label = cardLabel(report);
      entries.splice(1, 0, [label, stations[report.station].prompts[report.prompt].q], [label, report.text]);
    }
    entries.forEach(([label, value], i) => {
      if (i === 0 || label !== entries[i - 1][0]) ui['log-entries'].append(element('dt', label));
      ui['log-entries'].append(element('dd', value));
    });
  }

  function record(kind) {
    const station = stations[visit.station];
    const observation = kind === 'observation';
    const prompt = observation ? null : visit.prompt;
    const question = station.prompts[prompt];
    const cost = observation ? station.cost : totals.question;
    const control = observation ? ui.observe : ui.ask;
    control.parentElement.after(ui['visit-status']);
    visit.tone = 'revise';
    if (!observation && !question) {
      visit.message = copy.choosePrompt;
      $('input', ui.prompts).focus();
    } else if (visit.cards.some(card => card.station === visit.station && card.kind === kind && card.prompt === prompt)) {
      visit.message = observation ? copy.seen : copy.asked;
    } else if (visit.time < cost) {
      visit.message = copy.tooLate;
    } else {
      visit.cards.push({ kind, station: visit.station, prompt, text: observation ? station.observation : question.a });
      visit.time -= cost;
      visit.message = observation ? copy.observationAdded : question.open ? copy.openAdded : copy.closedAdded;
      visit.tone = 'good';
      renderCards();
      renderLog();
    }
    renderVisit();
  }

  function clearInvalidField() {
    const field = $('[aria-invalid="true"]', ui['log-form']);
    if (!field) return;
    field.removeAttribute('aria-invalid');
    field.removeAttribute('aria-describedby');
  }

  function checkLog(event) {
    event.preventDefault();
    clearInvalidField();
    const observation = visit.cards[ui.observation.value];
    const report = visit.cards[ui.interview.value];
    const skill = ui.skill.value;
    const reflection = ui.reflection.value.trim();
    const next = ui.next.value.trim();
    const issue = [
      [!observation, copy.needObservation, ui.observation],
      [skill === '', copy.needSkill, ui.skill],
      [observation && Number(skill) !== stations[observation.station].skill, copy.reviseSkill, ui.skill],
      [!reflection, copy.needReflection, ui.reflection],
      [!next, copy.needNext, ui.next]
    ].find(([invalid]) => invalid);
    if (issue) {
      const [, message, field] = issue;
      logFeedback = { message, tone: 'revise' };
      renderLog();
      field.setAttribute('aria-invalid', 'true');
      field.setAttribute('aria-describedby', 'cs-log-status');
      field.focus();
      return;
    }
    logRecord = { observation, report, skill: Number(skill), reflection, next };
    logFeedback = { message: copy.saved, tone: 'good' };
    renderLog();
    renderScore();
    ui['log-title'].focus();
  }

  function renderTransfer() {
    const step = transfer[lab.round];
    if (!step) {
      const done = element('p', copy.transferDone);
      done.tabIndex = -1;
      ui.transfer.replaceChildren(done, button(copy.transferRetry, () => {
        lab.round = 0;
        renderTransfer();
        $('.cs-transfer-question', ui.transfer).focus();
      }));
      return;
    }
    const heading = element('h4', step.q);
    heading.className = 'cs-transfer-question';
    heading.tabIndex = -1;
    const choices = document.createElement('div');
    choices.className = 'cs-options';
    const correct = lab.choice === step.answer;
    const status = element('p', lab.choice === null ? '' : correct ? step.explain : step.hint);
    status.className = 'cs-status';
    status.dataset.tone = correct ? 'good' : 'revise';
    status.tabIndex = -1;
    status.setAttribute('role', 'status');
    step.options.forEach((text, i) => {
      const choice = button(text, () => {
        lab.choice = i;
        renderTransfer();
        (i === step.answer ? $('.cs-status', ui.transfer) : $$('.cs-choice', ui.transfer)[i]).focus();
      }, 'cs-choice');
      choice.setAttribute('aria-pressed', lab.choice === i);
      choices.append(choice);
    });
    ui.transfer.replaceChildren(element('p', fill(copy.transferCounter, { n: lab.round + 1 })), heading, choices, status);
    if (correct) ui.transfer.append(button(lab.round + 1 === transfer.length ? copy.transferFinish : copy.transferNext, () => {
      lab.round++;
      lab.choice = null;
      renderTransfer();
      $('.cs-transfer-question, p[tabindex="-1"]', ui.transfer).focus();
    }));
  }

  const allText = values => values.flatMap(value =>
    ['en', 'zh'].map(lang => [value[lang], lang])
  );
  const quizText = [
    ...questions.flatMap(item => [
      item.q, ...item.options, item.explain,
      fill(t(Lab.UI.wrong.en + '{answer}', Lab.UI.wrong.zh + '{answer}'), { answer: item.options[item.answer] })
    ]),
    Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
    ...Array.from({ length: questions.length }, (_, i) => fill(Lab.UI.q, { n: i + 1, t: questions.length })),
    ...Array.from({ length: questions.length + 1 }, (_, s) => fill(Lab.UI.done, { s, t: questions.length }))
  ];
  const visitText = [
    ...Object.values(copy), ...skills, ...roles,
    ...stations.flatMap((station, i) => [
      station.name, station.scene, station.observation, station.support, fill(copy.observe, { n: station.cost }),
      cardLabel({ kind: 'observation', station: i }), cardLabel({ kind: 'interview', station: i }),
      ...station.prompts.flatMap((question, prompt) => [
        question.q, question.a, interviewLabel({ station: i, prompt })
      ])
    ]),
    ...transfer.flatMap(step => [step.q, ...step.options, step.hint, step.explain]),
    ...Array.from({ length: totals.budget + 1 }, (_, n) => fill(copy.time, { n })),
    ...Array.from({ length: 4 }, (_, n) => fill(copy.score, { n })),
    ...Array.from({ length: transfer.length }, (_, i) => fill(copy.transferCounter, { n: i + 1 }))
  ].filter(text => !text.en.includes('{'));

  const readingTags = 'h1,h2,h3,h4,p,li,dt,dd,figcaption,button,a[href],output,legend,label,select,summary,.cs-tags,.qtext,.feedback,.explain';
  function sectionTexts(root, includeControls = true) {
    const entries = [];
    const read = (text, lang = Lab.lang) => {
      const clean = Lab.speechNorm(text);
      if (clean) entries.push([clean, lang]);
    };
    for (const node of $$(readingTags, root)) {
      if (!node.getClientRects().length) continue;
      if (!node.closest('[data-cs-read]')) {
        if (includeControls && node.matches('button,a[href]')) read(node.textContent);
        continue;
      }
      if (node.parentElement.closest(readingTags)) continue;
      if (node.matches('select')) {
        read(node.selectedOptions[0]?.textContent ?? '');
      } else if (node.matches('.qtext')) {
        for (const child of node.childNodes) read(child.textContent);
      } else {
        const clone = node.cloneNode(true);
        $$('rt,rp', clone).forEach(part => part.remove());
        read(clone.textContent);
      }
    }
    return entries;
  }

  function stopReading() {
    if (!narration) return;
    narration.control.textContent = L(narration.label);
    narration = null;
    Lab.stopSpeech();
  }

  function readSection(control, label) {
    const wasReading = narration?.control === control;
    stopReading();
    showStatus(ui['speech-status'], '');
    if (wasReading) return;
    const session = { control, label };
    const texts = sectionTexts($(control.dataset.csSpeak), false);
    narration = session;
    control.textContent = L(copy.stop);
    control.parentElement.after(ui['speech-status']);
    function next(i) {
      if (narration !== session) return;
      if (i >= texts.length) {
        stopReading();
        return;
      }
      const [text, lang] = texts[i];
      Lab.speak(text, { lang, onend(ok) {
        if (narration !== session) return;
        if (ok) next(i + 1);
        else {
          stopReading();
          showStatus(ui['speech-status'], copy.speechFailed, 'revise');
        }
      } });
    }
    next(0);
  }

  function localizeShared() {
    const footer = $('.lab-footer');
    if (footer) {
      $(':scope > p', footer).textContent = L(copy.footer);
      if (!Lab.topic) {
        let link = $('.cs-topics', footer);
        if (!link) {
          link = document.createElement('a');
          link.className = 'cs-topics';
          footer.prepend(link);
        }
        link.href = '../index.html?lang=' + Lab.lang + '#projects';
        link.textContent = L(copy.allTopics);
      }
    }
    const crumb = $('.lab-nav .crumb');
    if (!Lab.topic && crumb) {
      let title = $('.t', crumb);
      if (!title) {
        title = document.createElement('span');
        title.className = 't';
        crumb.append(title);
      }
      title.textContent = '/ ' + L(copy.crumb);
      title.title = L(copy.lessonTitle);
      document.title = L(copy.lessonTitle) + ' · ' + L(Lab.UI.home);
    }
    const voice = $('.lab-voice');
    if (voice) {
      voice.title = L(copy.voice);
      voice.setAttribute('aria-label', L(copy.voice));
    }
    const theme = $('.lab-theme');
    if (theme) {
      theme.title = L(Lab.UI.theme);
      theme.setAttribute('aria-label', theme.title);
    }
  }

  function markQuiz() {
    const feedback = $('.feedback', ui.quiz);
    feedback.classList.toggle('cs-correct', Boolean($('.opt.right', ui.quiz)) && !$('.opt.wrong', ui.quiz));
    feedback.classList.toggle('cs-incorrect', Boolean($('.opt.wrong', ui.quiz)));
  }

  Lab.ready(() => {
    ui.stations.append(...stations.map((station, i) => button(station.name, () => {
      if (i === visit.station) return;
      visit.station = i;
      visit.prompt = null;
      visit.message = null;
      renderVisit();
    })));
    ui.observe.onclick = () => record('observation');
    ui.ask.onclick = () => record('interview');
    ui.reset.onclick = () => {
      ui['reset-box'].hidden = false;
      ui['reset-no'].focus();
    };
    ui['reset-no'].onclick = () => {
      ui['reset-box'].hidden = true;
      ui.reset.focus();
    };
    ui['reset-yes'].onclick = () => {
      Object.assign(visit, { station: 0, prompt: null, time: totals.budget, cards: [], message: copy.reset, tone: 'good' });
      logFeedback = null;
      logRecord = null;
      ui['log-form'].reset();
      clearInvalidField();
      ui['reset-box'].hidden = true;
      ui.observe.parentElement.after(ui['visit-status']);
      renderVisit();
      renderCards();
      renderLog();
      $('button', ui.stations).focus();
    };
    ui['log-form'].onsubmit = checkLog;
    ui['log-form'].addEventListener('input', ({ target }) => {
      if (target.getAttribute('aria-invalid') === 'true') {
        clearInvalidField();
        logFeedback = null;
        showStatus(ui['log-status'], '');
      }
      if (!logRecord) return;
      logRecord = null;
      logFeedback = { message: copy.edited, tone: '' };
      showStatus(ui['log-status'], copy.edited);
      ui['log-result'].hidden = true;
      renderScore();
    });
    for (const control of $$('[data-cs-speak]')) {
      const label = t(control.textContent, control.dataset.zh);
      control.onclick = () => readSection(control, label);
    }
    Lab.quiz(ui.quiz, questions, { count: questions.length });
    const answerLabel = $('.feedback', ui.quiz);
    answerLabel.tabIndex = -1;
    $('.explain', ui.quiz).id = 'cs-quiz-explanation';
    answerLabel.setAttribute('aria-describedby', 'cs-quiz-explanation');
    $('.qtext', ui.quiz).tabIndex = -1;
    ui.quiz.addEventListener('click', event => {
      const control = event.target.closest('.opt,.qnext');
      if (!control) return;
      markQuiz();
      (control.matches('.opt') ? answerLabel : $('.qtext', ui.quiz)).focus();
    });
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      if (!ui['reset-box'].hidden) ui['reset-no'].click();
      stopReading();
    });

    Lab.onLang(() => {
      stopReading();
      showStatus(ui['speech-status'], '');
      localizeShared();
      $$('[data-cs-alt]').forEach(node => {
        node.dataset.csAltEn ??= node.alt;
        node.alt = L(t(node.dataset.csAltEn, node.dataset.csAlt));
      });
      ui.budget.setAttribute('aria-label', L(copy.boardLabel));
      renderVisit();
      renderCards();
      renderLog();
      renderTransfer();
      markQuiz();
    });
    Lab.readAll(() => [
      ...allText(visitText), ...Lab.blockTexts(document.querySelector('main')), ...sectionTexts(document.querySelector('main')),
      ...$$('main [data-zh],main [data-zh-html],main [data-zh-placeholder],main [data-cs-alt],.cs-skip').flatMap(node => allText([
        t(node.dataset.en ?? node.dataset.enHtml ?? node.dataset.enPh ?? node.dataset.csAltEn,
          node.dataset.zh ?? node.dataset.zhHtml ?? node.dataset.zhPlaceholder ?? node.dataset.csAlt)
      ])),
      ...$$('.lab-nav [data-zh],.lab-footer [data-zh]').flatMap(node =>
        allText([t(node.dataset.en, node.dataset.zh)]))
    ]);
    if (Lab.collectAll) (Lab.registerPool || Lab.readAll)(() => allText(quizText));
  });
})();
