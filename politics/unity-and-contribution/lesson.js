Lab.ready(() => {
  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const words = {
    credit: pair('Read the source notes', '查看资料说明'),
    progress: pair('{n} of 3 exhibits ready', '已完成 {n} 个展位，共 3 个'),
    ready: pair('Label approved', '展签已选好'),
    chooseLabel: pair('Which label fits the evidence?', '哪份展签有资料支持？'),
    nextExhibit: pair('Go to the next unfinished exhibit', '查看下一个未完成的展位'),
    viewExhibit: pair('View all three labels', '查看三份展签'),
    missing: pair('Choose one option in each group before testing your plan.', '请在每组各选一项，再检验方案。'),
    revised: pair('Your plan addresses {n} of the 2 concerns.', '两项意见中，你的方案回应了 {n} 项。'),
    retest: pair('Revise either choice and test again to compare the results.', '改变任意一组选项，再检验一次，比较结果。'),
    cleared: pair('Choices cleared.', '已清空选择。'),
    followUp: pair('Before printing, ask residents to find a room and a performance time. Ask performers to check their label.', '印刷前，可以请居民试着找到活动室和一场演出的时间，再请表演者核对展签。'),
    stop: pair('Stop reading', '停止朗读'),
    voice: pair('Read-aloud settings', '朗读设置'),
    language: pair('Lesson language', '课程语言'),
    pinyinOn: pair('Show pinyin for difficult characters', '显示难字拼音'),
    pinyinOff: pair('Hide pinyin for difficult characters', '隐藏难字拼音'),
    unit: pair('Textbook unit: Grade 9, fall · Unit 4, Realizing the Chinese Dream Together', '对应教材：九年级上册第四单元《共圆中国梦》')
  };

  const exhibits = [
    {
      title: pair('A timeline of institutions', '制度沿革时间线'),
      source: pair('PRC Constitution and Hong Kong and Macao government records', '中华人民共和国宪法及港澳特别行政区政府资料'),
      clue: pair('1982: The PRC adopted its current Constitution. Article 31 allows special administrative regions. 1997: The Hong Kong SAR was established. 1999: The Macao SAR was established.', '1982 年：中华人民共和国通过现行宪法，第三十一条规定国家在必要时得设立特别行政区。1997 年：香港特别行政区成立。1999 年：澳门特别行政区成立。'),
      target: 'source-history',
      answer: 1,
      options: [
        pair('According to government records, the Macao SAR began in 1997 and the Hong Kong SAR followed in 1999.', '据政府资料，澳门特别行政区于 1997 年成立，香港特别行政区随后于 1999 年成立。'),
        pair('Article 31 of the 1982 Constitution provides for special administrative regions. The Hong Kong and Macao government records date their establishment to 1997 and 1999, respectively.', '1982 年通过的宪法第三十一条规定了设立特别行政区的依据。港澳政府资料显示，香港和澳门特别行政区分别成立于 1997 年和 1999 年。'),
        pair('Article 31 of the Constitution established both special administrative regions in 1982.', '宪法第三十一条于 1982 年同时设立了香港和澳门特别行政区。')
      ],
      feedback: [
        pair('Check the dates in the source card. Hong Kong came first, in 1997. Try another label.', '再核对资料中的年份。最先成立的是香港特别行政区，年份是 1997 年。换一份展签试试。'),
        pair('Label approved. It credits the Constitution for the legal basis and government records for both dates.', '展签已选好。法律依据来自宪法，成立年份来自港澳政府资料，各有出处。'),
        pair('Article 31 makes it possible to create a special administrative region. Look at the later dates to see when each region was established.', '第三十一条提供设立特别行政区的法律依据。再看后面两个年份，找出两个特别行政区分别何时成立。')
      ]
    },
    {
      title: pair('A dance on film', '镜头里的农乐舞'),
      source: pair('UNESCO film credit · © Yanbian Culture & Art, 2008', '联合国教科文组织影片版权标注：Yanbian Culture & Art，2008 年'),
      clue: pair('The film records a farmers’ dance performed by members of China’s Korean ethnic group. Some steps imitate farm work. UNESCO added the tradition to its heritage list in 2009.', '影片记录了中国朝鲜族农乐舞，有些舞步模仿农事活动。联合国教科文组织于 2009 年将这项传统列入人类非物质文化遗产代表作名录。'),
      target: 'source-dance',
      answer: 0,
      options: [
        pair('The 2008 film published by UNESCO credits Yanbian Culture & Art. It shows a farmers’ dance with steps inspired by farm work.', '联合国教科文组织发布的这部 2008 年影片署名 Yanbian Culture & Art。片中的朝鲜族农乐舞有些舞步取材于农事活动。'),
        pair('UNESCO’s film proves that every Korean community performs the dance the same way.', '联合国教科文组织发布的影片证明，所有朝鲜族社区的农乐舞跳法都一样。'),
        pair('UNESCO invented the farmers’ dance when it listed the practice in 2009.', '联合国教科文组织在 2009 年将农乐舞列入名录时创造了这项传统。')
      ],
      feedback: [
        pair('Label approved. It credits the film and describes what the camera shows.', '展签已选好。它写清了影片的出处，也准确描述了镜头里的舞步。'),
        pair('A film shows a particular performance. You’d need evidence from other communities to explain how the dance varies. Try again.', '影片记录的是一次具体的表演。要了解各地的差异，还需要其他社区的资料。再试一次。'),
        pair('Look at when the film was made. UNESCO recognized a tradition that people already practiced. Try again.', '看看影片的摄制年份。列入名录之前，人们就已经在传承这项传统。再试一次。')
      ]
    },
    {
      title: pair('A public goal and a local role', '公共目标与社区行动'),
      source: pair('The 20th CPC National Congress report (2022) and a published mind map', '中国共产党第二十次全国代表大会报告（2022 年）及公开发布的思维导图'),
      clue: pair('The report describes the Party’s goal of advancing national rejuvenation. A group of youth volunteers in this lesson proposes a local cultural event. Their project is fictional.', '报告提出全面推进中华民族伟大复兴。课程中的青年志愿者提出举办一场社区文化活动，这是一个模拟项目。'),
      target: 'source-goals',
      answer: 2,
      options: [
        pair('The 2022 report is a survey of what residents want at the open house.', '这份 2022 年的报告调查了居民希望在开放日看到什么。'),
        pair('The 2022 mind map shows that the youth group ran a successful open house.', '这份 2022 年的思维导图说明志愿者已经成功举办了开放日。'),
        pair('The 2022 Party Congress report describes a national goal. The fictional open house is an example of how youth volunteers could take part in community life.', '2022 年的二十大报告阐述了国家层面的目标。模拟开放日则举例说明青少年志愿者可以怎样参与社区生活。')
      ],
      feedback: [
        pair('This report gives the Party’s policy goals. Residents’ views would need their own evidence, such as interviews.', '报告说明的是党的政策目标。要了解居民的意见，需要访谈等能反映居民想法的资料。'),
        pair('A summary of national goals cannot tell you what happened in a local project. The open house is a practice scenario.', '国家层面的目标摘要不能说明一个社区项目的结果。开放日是本课的练习情境。'),
        pair('Label approved. It credits the report for the goal and identifies the open house as a fictional example of civic participation.', '展签已选好。它交代了目标的出处，也说明社区开放日是一个模拟项目，用来练习如何参与公共生活。')
      ]
    }
  ];

  const revisions = [
    {
      name: 'signs',
      title: pair('Directions and times', '路线和时间'),
      options: [
        pair('Use short Chinese and English directions with arrows, and post the schedule in both languages.', '用简短的中英文和箭头做指路牌，演出时间表也用中英文张贴。'),
        pair('Print the same English text in larger type.', '把原来的英文说明放大字号后印出来。')
      ],
      response: [
        pair('Ms. Chen’s grandmother could follow the Chinese directions and check the performance times herself.', '陈女士的祖母可以自己看中文指路牌，也能用中文时间表查询演出时间。'),
        pair('Larger print may help with reading, but Ms. Chen’s grandmother still needs information in Chinese.', '大字能让文字更容易看清，但陈女士的祖母还是需要中文信息。')
      ],
      answer: 0
    },
    {
      name: 'labels',
      title: pair('Who should write the exhibit label?', '展签由谁来写'),
      options: [
        pair('Use one general description for every performing group.', '给每个表演团体都用同一份通用介绍。'),
        pair('Invite performers to write or review their label. Name their group and credit any words they contribute.', '邀请表演者撰写或审阅展签。标明他们的团体名称，引用他们的话时注明出处。')
      ],
      response: [
        pair('The groups still have no say in their own labels. One description might hide differences between versions.', '表演团体仍然不能参与自己展签的撰写。只用一份介绍，可能会忽略不同版本之间的差异。'),
        pair('The performers have a say in how their work is described. Readers can tell whose version they are learning about.', '表演者可以参与介绍自己的作品，读者也能知道展签介绍的是哪个团体的版本。')
      ],
      answer: 1
    }
  ];

  const questions = [
    {
      q: pair('In this textbook unit, what does national reunification primarily concern?', '在本单元中，“祖国统一”主要关乎什么？'),
      options: [pair('Sovereignty and territorial integrity', '国家主权和领土完整'), pair('The schedule of community events', '社区活动的时间安排'), pair('Whether all groups share the same customs', '各民族的习俗是否相同')],
      answer: 0,
      explain: pair('National reunification concerns sovereignty and territorial integrity. Ethnic solidarity concerns relations among ethnic groups.', '祖国统一关乎国家主权和领土完整。民族团结关注各民族之间的关系。')
    },
    {
      q: pair('Which action best fits the textbook idea of building a shared sense of belonging to the Chinese nation?', '哪种做法最符合教材中“铸牢中华民族共同体意识”的要求？'),
      options: [pair('Keep different groups from meeting.', '让不同民族的人尽量不见面。'), pair('Share public spaces, work together, and respect each other’s languages and customs.', '共享公共空间，一起合作，也尊重彼此的语言和习俗。'), pair('Ask everyone to replace their traditions with one shared custom.', '让大家用同一种习俗取代各自的传统。')],
      answer: 1,
      explain: pair('The textbook links shared belonging with exchange and cooperation across groups. Article 4 also protects the freedom to use and develop each group’s own language.', '教材把共同认同与各民族交往、交流、交融联系起来。宪法第四条也保障各民族使用和发展自己语言文字的自由。')
    },
    {
      q: pair('Where is “one country, two systems” applied under the two Basic Laws discussed here?', '本课提到的两部基本法在哪些地方落实了“一国两制”？'),
      options: [pair('All provinces in mainland China', '中国大陆各省'), pair('Macao and Taiwan', '澳门和台湾'), pair('Hong Kong and Macao', '香港和澳门')],
      answer: 2,
      explain: pair('Hong Kong and Macao are PRC special administrative regions with their own Basic Laws. Taiwan has its own elected government.', '香港和澳门是中华人民共和国的特别行政区，各自有一部基本法。台湾目前由自己的民选政府治理。')
    },
    {
      q: pair('Which order matches the historical records?', '哪一个顺序与历史资料相符？'),
      options: [pair('1982 Constitution, Hong Kong SAR, Macao SAR', '1982 年宪法、香港特别行政区、澳门特别行政区'), pair('1982 Constitution, Macao SAR, Hong Kong SAR', '1982 年宪法、澳门特别行政区、香港特别行政区'), pair('Hong Kong SAR, 1982 Constitution, Macao SAR', '香港特别行政区、1982 年宪法、澳门特别行政区')],
      answer: 0,
      explain: pair('The Constitution was adopted in 1982. Hong Kong became a special administrative region in 1997 and Macao in 1999.', '现行宪法于 1982 年通过。香港特别行政区于 1997 年成立，澳门特别行政区于 1999 年成立。')
    },
    {
      q: pair('Which caption gives the clearest credit for the farmers’ dance film?', '哪一条说明最清楚地标明了农乐舞影片的出处？'),
      options: [pair('Found online', '网上找到的影片'), pair('© Yanbian Culture & Art, 2008. Published by UNESCO.', 'Yanbian Culture & Art 版权所有，2008 年。联合国教科文组织发布。'), pair('A traditional dance from long ago', '一种流传已久的传统舞蹈')],
      answer: 1,
      explain: pair('The caption names the credited organization, date, and publisher. With those details, readers can identify and find the source.', '这条说明写清了版权方、年份和发布方，读者可以根据这些信息辨认并查找资料。')
    },
    {
      q: pair('What can you conclude after watching one documentary of the farmers’ dance?', '看过一部农乐舞纪录片后，能得出什么结论？'),
      options: [pair('Every community performs it exactly this way.', '每个社区的跳法都一模一样。'), pair('The publisher created the dance.', '影片发布方创造了农乐舞。'), pair('You can describe the movements and sounds the film records.', '可以描述影片记录的动作和声音。')],
      answer: 2,
      explain: pair('The film records the steps and sounds of one performance. Compare it with other performances or ask dancers how their versions differ.', '影片记录了一次表演的舞步和声音。要了解不同版本，可以对照其他表演，也可以问问表演者他们是怎么跳的。')
    },
    {
      q: pair('What can the 2022 Party Congress report be used as evidence for?', '2022 年的二十大报告可以用来说明什么？'),
      options: [pair('The policy goals the Party announced', '中国共产党在报告中提出的目标'), pair('What every resident wants from the fictional event', '模拟活动中每位居民的愿望'), pair('How many people found their room using the new signs', '有多少人按新指示牌找到了活动室')],
      answer: 0,
      explain: pair('The report states policy goals. You would need resident feedback or observations to evaluate a local project.', '报告阐明政策目标。评估一个社区项目，还需要居民反馈或现场观察。')
    },
    {
      q: pair('What is the best way to test the new signs before the open house?', '在开放日之前，怎样检验新指示牌的效果？'),
      options: [pair('Count how many colors the signs use.', '数一数指示牌用了多少种颜色。'), pair('Ask residents to find a room and read a performance time using the signs.', '请居民根据指示牌找到活动室，并读出一场演出的时间。'), pair('Ask only the people who already know the building.', '只请熟悉活动中心的人试用。')],
      answer: 1,
      explain: pair('Ask residents to try the signs and see whether they can find a room and check a performance time. Invite people with different language needs.', '请居民试用指路牌，看看他们能不能找到活动室、查到演出时间。邀请有不同语言需求的居民参与。')
    },
    {
      q: pair('The volunteers want to describe a performing group’s version of a dance. Who should review the wording?', '志愿者要介绍某个团体表演的农乐舞版本，应该请谁审阅展签？'),
      options: [pair('The printer who sets the page size', '安排印刷尺寸的人'), pair('Someone who has never seen the performance', '没看过这场表演的人'), pair('Performers from that group', '这个团体的表演者')],
      answer: 2,
      explain: pair('Members of the group can explain what they actually do and check how their version is represented.', '团体成员能说明他们具体怎么表演，也能核对展签是否准确介绍了他们的版本。')
    },
    {
      q: pair('How does this textbook unit describe the Chinese Dream?', '本单元怎样概括“中国梦”？'),
      options: [pair('A prosperous and strong country, national renewal, and people’s well-being', '国家富强、民族振兴、人民幸福'), pair('A specific plan for one community open house', '某一次社区开放日的具体方案'), pair('A name for the Basic Laws of Hong Kong and Macao', '香港和澳门两部基本法的统称')],
      answer: 0,
      explain: pair('The textbook describes the renewal of the Chinese nation as a national goal. The fictional open house gives an example of taking part in local civic life.', '教材把实现中华民族伟大复兴作为国家层面的目标。模拟开放日举例说明了怎样参与身边的公共生活。')
    }
  ];

  const show = (node, string) => { if (node.textContent !== string) node.textContent = string; };
  const build = (tag, string) => {
    const node = document.createElement(tag);
    node.textContent = string;
    return node;
  };
  const button = (text, action) => {
    const node = build('button', text);
    node.type = 'button';
    node.onclick = action;
    return node;
  };

  const exhibitTitle = $('#card-title');
  const exhibitPrompt = $('#card-prompt');
  const progress = $('#exhibit-progress');
  const completion = $('#exhibit-complete');
  const next = $('#exhibit-next');
  const exhibitState = exhibits.map(() => null);
  let active = 0;
  let choices = [];
  const exhibitButtons = exhibits.map((_, i) => {
    const control = button('', () => openExhibit(i));
    const mark = build('span', '✓');
    mark.setAttribute('aria-hidden', 'true');
    control.append(build('span', ''), mark);
    return control;
  });
  $('#exhibit-picker').append(...exhibitButtons);

  function correct(i) { return exhibitState[i] === exhibits[i].answer; }

  function openExhibit(i) {
    active = i;
    renderExhibit();
    exhibitTitle.focus();
  }

  function renderExhibit() {
    const exhibit = exhibits[active];
    show(exhibitTitle, L(exhibit.title));
    show(exhibitPrompt, L(words.chooseLabel));
    const detailLink = build('a', L(words.credit));
    detailLink.href = `#${exhibit.target}`;
    $('#card-source').replaceChildren(build('p', L(exhibit.source)), build('p', L(exhibit.clue)), detailLink);
    choices = exhibit.options.map((option, k) => button(L(option), () => {
      if (correct(active)) return;
      exhibitState[active] = k;
      renderExhibitStatus();
    }));
    $('#card-choices').replaceChildren(...choices);
    renderExhibitStatus();
  }

  function renderExhibitStatus() {
    const exhibit = exhibits[active];
    const selected = exhibitState[active];
    const solved = correct(active);
    const count = exhibits.filter((_, i) => correct(i)).length;
    show(progress, Lab.fmt(words.progress, { n: count }));
    $('#exhibit-meter').value = count;
    exhibitButtons.forEach((control, i) => {
      const label = L(exhibits[i].title);
      show(control.firstElementChild, label);
      control.setAttribute('aria-pressed', String(i === active));
      control.lastElementChild.hidden = !correct(i);
      control.setAttribute('aria-label', correct(i) ? `${label}. ${L(words.ready)}` : label);
    });
    choices.forEach((control, i) => {
      control.setAttribute('aria-pressed', String(i === selected));
      if (solved) control.setAttribute('aria-disabled', 'true');
      else control.removeAttribute('aria-disabled');
      control.dataset.correct = String(solved && i === selected);
    });
    const feedback = $('#card-feedback');
    show(feedback, selected === null ? '' : L(exhibit.feedback[selected]));
    feedback.dataset.outcome = solved ? 'correct' : selected === null ? '' : 'retry';
    next.hidden = !solved;
    show(next, L(count === exhibits.length ? words.viewExhibit : words.nextExhibit));
    completion.hidden = count !== exhibits.length;
    if (!completion.hidden) {
      $('#final-labels').replaceChildren(...exhibits.map(item => {
        const row = build('li', '');
        row.append(build('h4', L(item.title)), build('p', L(item.options[item.answer])));
        return row;
      }));
    }
  }

  next.onclick = () => {
    for (let offset = 1; offset < exhibits.length; offset++) {
      const i = (active + offset) % exhibits.length;
      if (!correct(i)) return openExhibit(i);
    }
    $('#complete-title').focus();
  };
  $('#exhibit-reset').onclick = () => {
    exhibitState.fill(null);
    openExhibit(0);
  };

  const form = $('#project-form');
  const results = $('#project-results');
  let submitted = null;
  let cleared = false;

  function renderProjectOptions() {
    const previous = new FormData(form);
    $('#project-options').replaceChildren(...revisions.map(({ name, title, options }) => {
      const field = build('fieldset', '');
      field.append(build('legend', L(title)));
      options.forEach((option, i) => {
        const label = build('label', '');
        label.className = 'unity-choice';
        const input = document.createElement('input');
        input.type = 'radio';
        input.name = name;
        input.value = i;
        input.checked = previous.get(name) === input.value;
        label.append(input, build('span', L(option)));
        field.append(label);
      });
      return field;
    }));
  }

  function renderProjectResults() {
    results.replaceChildren();
    if (cleared) {
      results.append(build('p', L(words.cleared)));
      return;
    }
    if (!submitted) return;
    if (submitted.includes(null)) {
      results.append(build('p', L(words.missing)));
      return;
    }
    const count = revisions.filter(({ answer }, i) => answer === Number(submitted[i])).length;
    const comments = build('ul', '');
    revisions.forEach(({ response, answer }, i) => {
      const line = build('li', L(response[submitted[i]]));
      line.dataset.outcome = answer === Number(submitted[i]) ? 'correct' : 'retry';
      comments.append(line);
    });
    results.append(build('p', Lab.fmt(words.revised, { n: count })), comments,
      build('p', L(count === revisions.length ? words.followUp : words.retest)));
  }

  form.onsubmit = event => {
    event.preventDefault();
    cleared = false;
    const values = new FormData(form);
    submitted = revisions.map(({ name }) => values.get(name));
    renderProjectResults();
    const missing = submitted.indexOf(null);
    if (missing >= 0) $(`input[name="${revisions[missing].name}"]`, form).focus();
  };
  form.addEventListener('change', () => {
    cleared = false;
    submitted = null;
    renderProjectResults();
  });
  form.addEventListener('reset', () => {
    cleared = true;
    submitted = null;
    renderProjectResults();
  });

  const quiz = $('#unity-quiz');
  const roundSize = 8;
  Lab.quiz(quiz, questions, { count: roundSize, pool: questions });
  const quizQuestion = $('.qtext', quiz);
  const quizFeedback = $('.feedback', quiz);
  const quizNext = $('.qnext', quiz);
  const quizOptions = $('.opts', quiz);
  quizQuestion.tabIndex = -1;
  quizQuestion.id = 'unity-quiz-question';
  quizOptions.setAttribute('role', 'group');
  quizOptions.setAttribute('aria-labelledby', quizQuestion.id);
  quizFeedback.setAttribute('role', 'status');
  const quizExplanation = $('.explain', quiz);
  quizExplanation.setAttribute('aria-live', 'polite');
  new MutationObserver(() => {
    quizFeedback.dataset.outcome = $('.opt.wrong', quizOptions) ? 'retry' : 'correct';
  }).observe(quizFeedback, { childList: true });
  quiz.addEventListener('click', event => {
    if (event.target.closest('.opt') && quizNext.getClientRects().length) quizNext.focus();
    if (event.target === quizNext) quizQuestion.focus();
  });

  const footer = $('.lab-footer');
  const footerUnit = $('p', footer);
  const crumb = $('.lab-nav .crumb');
  // The hub omits catalog entries marked as upcoming, even when opened directly.
  Lab.topic ??= Lab.subject?.all?.find(topic => topic.id === document.body.dataset.topic) ?? null;
  if (!$('.pn', footer)) footer.prepend($('#unity-footer-links').content.cloneNode(true));
  if (crumb && !$('.t', crumb) && Lab.topic) {
    const current = build('span', '/ ');
    current.className = 't';
    current.setAttribute('aria-current', 'page');
    const label = build('span', Lab.topic.en);
    label.dataset.zh = Lab.topic.zh;
    current.append(label);
    crumb.append(current);
  }
  const crumbSubject = crumb?.querySelector('a span');
  if (crumbSubject) crumbSubject.dataset.en = 'Civics';

  const readButtons = $$('[data-listen]');
  const staticPairs = $$('[data-zh], [data-zh-html]').map(node => pair(
    node.dataset.en ?? node.dataset.enHtml ?? node.textContent, node.dataset.zh ?? node.dataset.zhHtml
  ));
  const photo = $('.unity-hero-photo img');
  const photoAlt = pair(photo.alt, photo.dataset.altZh);
  let reading = null;

  function updateReadButtons() {
    readButtons.forEach(control => {
      show(control, reading?.control === control ? L(words.stop) : L(pair(control.dataset.en, control.dataset.zh)));
      control.setAttribute('aria-pressed', String(reading?.control === control));
    });
  }

  function stopReading() {
    reading = null;
    Lab.stopSpeech();
    updateReadButtons();
  }

  function sectionText(section) {
    const nodes = $$('h1,h2,h3,h4,p,li,figcaption,a,button,legend,label,.qtext,.feedback,.explain', section);
    return nodes.filter(node => node.getClientRects().length && !node.matches('[data-listen]') &&
      !node.parentElement.closest('p,figcaption,button,label') &&
      !node.matches('li:has(h4), li:has(a)')).flatMap(node => {
      const indicator = node.matches('.qtext') ? node.querySelector('[data-noread]') : null;
      const stateText = indicator ? [[indicator.textContent.trim(), Lab.lang]] : [];
      const units = Lab.readUnits(node);
      if (units) return [...stateText, ...units.parts.map(part => [part, units.lang])];
      if (indicator) return stateText;
      const clone = node.cloneNode(true);
      $$('rt,rp,[aria-hidden="true"]', clone).forEach(extra => extra.remove());
      const value = clone.textContent.trim();
      return value ? [[value, Lab.lang]] : [];
    });
  }

  const readScope = control => control.closest('section,.unity-hero,.unity-curriculum');
  readButtons.forEach(control => control.onclick = () => {
    const wasReading = reading?.control === control;
    stopReading();
    if (wasReading) return;
    const queue = sectionText(readScope(control));
    const state = { control, index: 0 };
    reading = state;
    updateReadButtons();
    const advance = ok => {
      if (reading !== state) return;
      const row = queue[state.index++];
      if (ok === false || !row) { stopReading(); return; }
      Lab.speak(row[0], { lang: row[1], inner: true, onend: advance });
    };
    advance(true);
  });
  $('main').addEventListener('click', event => {
    if (reading && event.target.closest('a,button,input,label') && !event.target.closest('[data-listen]')) {
      stopReading();
    }
  }, true);

  const voice = $('.lab-voice');
  const theme = $('.lab-theme');
  const language = $('.lab-lang');
  const description = $('meta[name="description"]');
  const descriptions = pair(description.content, description.dataset.contentZh);
  const labelControl = (control, label) => {
    control.setAttribute('aria-label', L(label));
    control.title = L(label);
  };

  function syncNav() {
    labelControl(voice, words.voice);
    labelControl(theme, Lab.UI.theme);
    labelControl($('.lab-nav .home'), Lab.UI.home);
    const subjectLink = crumb?.querySelector('a');
    if (subjectLink && Lab.subject) labelControl(subjectLink, Lab.subject);
    const pinyin = $('.lab-py');
    if (pinyin) labelControl(pinyin, pinyin.getAttribute('aria-pressed') === 'true' ? words.pinyinOff : words.pinyinOn);
  }

  function syncVoicePanel() {
    const panel = $('.lab-vpanel');
    voice.setAttribute('aria-expanded', String(Boolean(panel)));
    if (panel) {
      panel.id = 'unity-voice-panel';
      voice.setAttribute('aria-controls', panel.id);
    } else {
      voice.removeAttribute('aria-controls');
    }
  }

  new MutationObserver(syncVoicePanel).observe(document.body, { childList: true });
  new MutationObserver(syncNav).observe($('.lab-nav'), { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });
  voice.addEventListener('click', event => {
    stopReading();
    if (event.detail === 0) $('.lab-vpanel :is(select,input,button)')?.focus();
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (reading) stopReading();
    if ($('.lab-vpanel')) { Lab.voicePanel(); voice.focus(); }
  });

  language.setAttribute('role', 'group');
  Lab.onLang(() => {
    stopReading();
    photo.alt = L(photoAlt);
    description.content = L(descriptions);
    show(footerUnit, L(words.unit));
    if (Lab.topic) document.title = `${L(Lab.topic)} · ${L(Lab.UI.home)}`;
    language.setAttribute('aria-label', L(words.language));
    $$('.lab-lang button').forEach(control => control.setAttribute('aria-pressed', String(control.dataset.lang === Lab.lang)));
    Lab.translate(footer);
    if (crumb) Lab.translate(crumb);
    syncNav();
    syncVoicePanel();
    if ($('.lab-vpanel')) { Lab.voicePanel(); Lab.voicePanel(); }
    renderExhibit();
    renderProjectOptions();
    renderProjectResults();
  });

  $('.unity-workbench').hidden = form.hidden = quiz.hidden = false;
  readButtons.forEach(control => { control.hidden = false; });

  const quizText = [
    Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
    ...questions.flatMap(q => [q.q, ...q.options, q.explain,
      pair(Lab.UI.wrong.en + q.options[q.answer].en, Lab.UI.wrong.zh + q.options[q.answer].zh)]),
    ...Array.from({ length: roundSize }, (_, i) => pair(
      Lab.UI.q.en.replace('{n}', i + 1).replace('{t}', roundSize),
      Lab.UI.q.zh.replace('{n}', i + 1).replace('{t}', roundSize)
    )),
    ...Array.from({ length: roundSize + 1 }, (_, score) => pair(
      Lab.UI.done.en.replace('{s}', score).replace('{t}', roundSize),
      Lab.UI.done.zh.replace('{s}', score).replace('{t}', roundSize)
    ))
  ];
  const rows = pairs => pairs.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  const counts = (pattern, max) => Array.from({ length: max + 1 }, (_, count) =>
    pair(pattern.en.replace('{n}', count), pattern.zh.replace('{n}', count)));
  Lab.readAll(() => [
    ...rows([
      ...staticPairs, photoAlt, ...Object.values(words), Lab.UI.theme,
      ...counts(words.progress, exhibits.length), ...counts(words.revised, revisions.length),
      ...exhibits.flatMap(exhibit => [exhibit.title, exhibit.source, exhibit.clue, ...exhibit.options, ...exhibit.feedback]),
      ...revisions.flatMap(revision => [revision.title, ...revision.options, ...revision.response]),
      ...quizText
    ]),
    ...Lab.blockTexts(document.body),
    ...readButtons.flatMap(control => sectionText(readScope(control)))
  ]);
  if (window.Lab && Lab.collectAll && Lab.registerPool) Lab.registerPool(rows(quizText));
});
