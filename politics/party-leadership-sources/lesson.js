(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const party = pair('Party body or meeting', '党的组织或会议');
  const state = pair('State organ', '国家机关');
  const primary = pair('Primary source summary', '一手史料要点');
  const retrospective = pair('Later historical account', '后来的党史记述');
  const timeline = [
    {
      year: '1921', type: party, kind: retrospective,
      title: pair('The first CPC National Congress', '中国共产党第一次全国代表大会'),
      excerpt: pair('The congress opened on July 23 in Shanghai. Delegates held the final session on a boat in Jiaxing.', '大会于 7 月 23 日在上海开幕。代表们在嘉兴南湖的一艘船上举行了最后一次会议。'),
      note: pair('The meeting marked the founding of the CPC. July 1 is the official founding anniversary.', '这次大会标志着中国共产党的成立。7 月 1 日是党的成立纪念日。'),
      reference: 'https://www.ndrc.gov.cn/fggz/fgjh/djzc/202103/t20210324_1273303.html'
    },
    {
      year: '1949', type: state, kind: primary,
      title: pair('The founding of the PRC', '中华人民共和国成立'),
      excerpt: pair('On October 1 at Tiananmen, Mao Zedong read the announcement establishing the Central People’s Government.', '10 月 1 日，毛泽东在天安门宣读中华人民共和国中央人民政府成立公告。'),
      note: pair('The announcement records the founding of the People’s Republic of China. The Party was founded in 1921.', '公告记录了中华人民共和国的成立。中国共产党成立于 1921 年。'),
      reference: 'https://www.saac.gov.cn/daj/gqzt/content/06/06_09.html'
    },
    {
      year: '1978', type: party, kind: retrospective,
      title: pair('Reform and opening up', '改革开放'),
      excerpt: pair('In December, the 11th CPC Central Committee held its Third Plenary Session, a meeting of the full committee.', '12 月，中共十一届中央委员会召开第三次全体会议。这是中央委员会的全体会议。'),
      note: pair('The committee decided to shift the focus of the Party’s work to socialist modernization. This was a turning point toward reform and opening up.', '全会决定把全党工作重点转移到社会主义现代化建设上来。这是走向改革开放的重要转折点。'),
      reference: 'https://www.ndrc.gov.cn/fggz/fgjh/djzc/202104/t20210429_1278631.html'
    },
    {
      year: '2018', type: state, kind: primary,
      title: pair('A change to Article 1', '宪法第一条的增写'),
      excerpt: pair('The National People’s Congress passed a constitutional amendment on March 11.', '3 月 11 日，全国人民代表大会通过宪法修正案。'),
      note: pair('The adoption line names the body and date. The new provision describes CPC leadership as the defining feature of socialism with Chinese characteristics.', '修正案开头写明了通过的日期和会议。第一条增写了“中国共产党领导是中国特色社会主义最本质的特征”。'),
      reference: 'https://www.cac.gov.cn/2018-03/11/c_1122521245.htm'
    },
    {
      year: '2021', type: party, kind: primary,
      title: pair('Speech on the CPC’s 100th anniversary', '建党百年讲话'),
      excerpt: pair('On July 1, CPC Central Committee General Secretary Xi Jinping delivered the centenary speech.', '7 月 1 日，中共中央总书记习近平在庆祝中国共产党成立 100 周年大会上发表讲话。'),
      note: pair('A centenary marks 100 years. The speech sets out the great founding spirit. General secretary is a Party office.', '百年纪念是纪念一百周年。讲话阐述了伟大建党精神。总书记是党内职务。'),
      reference: 'https://www.beijing.gov.cn/ywdt/zyldhd/202107/t20210701_2426610.html'
    },
    {
      year: '2022', type: party, kind: primary,
      title: pair('A report to the 20th CPC National Congress', '向党的二十大作报告'),
      excerpt: pair('On October 16, Xi Jinping presented the report on behalf of the 19th CPC Central Committee.', '10 月 16 日，习近平代表十九届中央委员会向党的二十大作报告。'),
      note: pair('The report sets goals for well-being and access to public services. Check other records to evaluate the results.', '报告提出增进民生福祉，增强公共服务的可及性。评估成效还需要查阅其他记录。'),
      reference: 'https://wb.beijing.gov.cn/home/zwxx/djgz/202210/t20221027_2846141.html'
    }
  ];

  const evidence = {
    report: pair('A · Congress report', '甲 · 二十大报告'),
    notice: pair('B · Library notice', '乙 · 图书馆公告'),
    log: pair('C · Visit log', '丙 · 到馆记录'),
    none: pair('Insufficient evidence', '现有证据不足')
  };
  const claims = [
    {
      label: pair('Report goal', '报告提出的目标'),
      text: pair('The report calls for fairer access to basic public services.', '二十大报告提出增强基本公共服务的均衡性和可及性。'),
      source: 'report',
      note: pair('Section IX of the report states the goal. To see what changed, you would need records from the services themselves.', '报告第九部分提出了这一目标。要核实服务有什么变化，还要查阅各地的服务记录。')
    },
    {
      label: pair('Local hours', '本馆开放时间'),
      text: pair('This library planned to stay open until 8 p.m. on two evenings a week.', '这家图书馆计划每周有两个晚上开放到 8 点。'),
      source: 'notice',
      note: pair('The notice gives a four-week schedule for one library. It describes a plan.', '公告写明这家图书馆四周的试行安排，记录的是计划。')
    },
    {
      label: pair('Thursday visits', '周四进馆人次'),
      text: pair('The library counted 22 entries on Thursday from 6 to 8 p.m.', '周四晚 6 点到 8 点，图书馆记录了 22 人次进馆。'),
      source: 'log',
      note: pair('The log shows the 22 recorded visits. It covers a specific day and time.', '到馆记录写明了 22 人次，并注明了日期和时段。')
    },
    {
      label: pair('Nationwide hours', '全国开放时间'),
      text: pair('The report requires every library in China to close at 8 p.m.', '二十大报告规定全国图书馆都要开放到晚上 8 点。'),
      source: 'none',
      note: pair('The report gives a broad goal for public services. The 8 p.m. closing time comes from one local notice.', '报告提出公共服务的总体目标。晚上 8 点是这家图书馆在公告中公布的试行安排。')
    },
    {
      label: pair('More young visitors', '青少年是否来得更多'),
      text: pair('The trial caused more young people to visit.', '延时开放让更多青少年到馆。'),
      source: 'none',
      note: pair('The log combines all ages. To test the claim, compare youth visits before and during the trial on similar days.', '记录没有按年龄分组。要检验说法，可以比较试行前后同类日期的青少年到馆人数。')
    }
  ];

  const questions = [
    {
      q: pair('Which sequence puts all three events in the right order?', '下面哪一项按时间先后排列正确？'),
      options: [
        pair('PRC founded → CPC founded → centenary speech', '中华人民共和国成立 → 中国共产党成立 → 建党百年讲话'),
        pair('CPC founded → PRC founded → centenary speech', '中国共产党成立 → 中华人民共和国成立 → 建党百年讲话'),
        pair('CPC founded → centenary speech → PRC founded', '中国共产党成立 → 建党百年讲话 → 中华人民共和国成立'),
        pair('Centenary speech → CPC founded → PRC founded', '建党百年讲话 → 中国共产党成立 → 中华人民共和国成立')
      ],
      answer: 1,
      explain: pair('The Party was founded in 1921. The People’s Republic of China was founded in 1949. The centenary speech followed in 2021.', '中国共产党成立于 1921 年，中华人民共和国成立于 1949 年，建党百年讲话发表于 2021 年。')
    },
    {
      q: pair('Which institution passed the PRC constitutional amendment in 2018?', '哪个机构通过了 2018 年的《中华人民共和国宪法修正案》？'),
      options: [
        pair('State Council', '国务院'), pair('CPC National Congress', '中国共产党全国代表大会'),
        pair('CPC Central Committee', '中国共产党中央委员会'), pair('National People’s Congress', '全国人民代表大会')
      ],
      answer: 3,
      explain: pair('The 13th National People’s Congress passed the amendment at its first session. The CPC National Congress is a Party meeting with a similar name.', '第十三届全国人大第一次会议通过了这份修正案。名称相近的中国共产党全国代表大会是党的会议。')
    },
    {
      q: pair('According to Article 58, who exercises the state’s legislative power?', '根据宪法第五十八条，谁行使国家立法权？'),
      options: [
        pair('The National People’s Congress and its Standing Committee', '全国人民代表大会和全国人民代表大会常务委员会'),
        pair('The two national congresses together', '党的全国代表大会和全国人民代表大会共同立法'),
        pair('The CPC Central Committee', '中国共产党中央委员会'),
        pair('The Supreme People’s Court', '最高人民法院')
      ],
      answer: 0,
      explain: pair('Article 58 specifically names the National People’s Congress and its Standing Committee. Article 1 addresses the role of CPC leadership.', '宪法第五十八条明确规定，全国人大和全国人大常委会行使国家立法权。宪法第一条规定了中国共产党领导的地位。')
    },
    {
      q: pair('How does the CPC describe its founding mission in the textbook?', '教材怎样概括中国共产党的初心和使命？'),
      options: [
        pair('Hold a national congress every year', '每年召开一次党的全国代表大会'),
        pair('Improve only one type of public service', '只改善某一类公共服务'),
        pair('Seek happiness for the Chinese people and rejuvenation for the Chinese nation', '为中国人民谋幸福、为中华民族谋复兴'),
        pair('Pass an amendment to the Constitution every five years', '每五年通过一次宪法修正案')
      ],
      answer: 2,
      explain: pair('The phrase gives two connected aims: the well-being of the Chinese people and the rejuvenation of the Chinese nation.', '这一表述包含两个紧密相连的目标：为中国人民谋幸福、为中华民族谋复兴。')
    },
    {
      q: pair('Where would you check the centenary speech’s wording for the great founding spirit?', '要核对建党百年讲话中对伟大建党精神的表述，最好查阅哪份材料？'),
      options: [
        pair('The library’s visit log', '图书馆到馆记录'),
        pair('The published text of the 2021 centenary speech', '2021 年建党百年讲话全文'),
        pair('The diagram of a 2022 report', '2022 年二十大报告的思维导图'),
        pair('A photograph of the Shanghai site taken in 2025', '2025 年拍摄的上海会址照片')
      ],
      answer: 1,
      explain: pair('The published speech records the wording delivered at the centenary, including the founding spirit’s four parts.', '讲话全文记录了庆祝大会上的表述，列出了伟大建党精神的四组内容。')
    },
    {
      q: pair('Which phrase names the CPC’s fundamental political standpoint in the textbook?', '教材用哪个词语概括中国共产党的根本政治立场？'),
      options: [
        pair('Opening hours', '开放时间'), pair('Legislative power', '国家立法权'),
        pair('The people’s standpoint', '人民立场'), pair('Reform and opening up', '改革开放')
      ],
      answer: 2,
      explain: pair('The textbook calls it the people’s standpoint. It describes serving the people wholeheartedly as the Party’s fundamental purpose.', '人民立场是党的根本政治立场，全心全意为人民服务是党的根本宗旨。')
    },
    {
      q: pair('What can the 2022 Congress report establish about public services?', '关于公共服务，二十大报告能直接说明什么？'),
      options: [
        pair('The report made more young people visit one library', '报告使某家图书馆的青少年到馆人数增加'),
        pair('All libraries in China adopted the same hours', '全国图书馆采用了统一的开放时间'),
        pair('Every local service improved by the same amount', '各地公共服务都取得了同样程度的改善'),
        pair('The Congress report stated a goal of fairer access', '报告提出增强基本公共服务的均衡性和可及性')
      ],
      answer: 3,
      explain: pair('The report supports a claim about the goal it stated. Local notices, records, and comparisons would help test specific claims about what happened afterward.', '报告能证明它提出过这个目标。要核实后来具体发生了什么，可以再查地方公告、记录和对比数据。')
    },
    {
      q: pair('What can the photograph and its caption together tell you?', '结合照片和图注，可以知道什么？'),
      options: [
        pair('What the site’s exterior looked like in 2025', '会址外部在 2025 年的样子'),
        pair('Which delegates spoke inside in 1921', '1921 年有哪些代表在会场发言'),
        pair('What delegates decided at the meeting', '代表在会上作出了什么决定'),
        pair('What the building looked like on the opening day in 1921', '会址建筑在 1921 年大会开幕当天的样子')
      ],
      answer: 0,
      explain: pair('The camera shows the exterior. The caption gives the place and date. For the 1921 meeting, look for sources from or about that time.', '照片展示了会址的外观，图注说明了地点和拍摄时间。要了解 1921 年的会议，可以查找当时留下或后来研究那次会议的资料。')
    }
  ];
  const copy = {
    footer: pair('Grade 9 civics, Unit 1 · Upholding the Party’s overall leadership', '九年级上册《道德与法治》第一单元 · 坚持党的全面领导'),
    title: pair('Party Leadership in China: Reading the Sources', '坚持党的全面领导：党史与制度文本'),
    voice: pair('Read-aloud voice', '朗读声音'),
    reference: pair('Open the source', '查看史料出处'),
    read: pair('Read this card aloud', '朗读史料卡'),
    stop: pair('Stop reading', '停止朗读'),
    photoValue: pair('Jiaxing photo: {percent}%', '嘉兴照片占比：{percent}%')
  };

  function localize(element, phrase) {
    element.dataset.en = phrase.en;
    element.dataset.zh = phrase.zh;
    element.textContent = L(phrase);
    return element;
  }

  function textElement(tag, phrase, className) {
    const element = localize(document.createElement(tag), phrase);
    if (className) element.className = className;
    return element;
  }

  function showView(views, index) {
    views.forEach((view, i) => { view.inert = i !== index; });
  }

  function connectSwitches(host, panels) {
    const switches = $$('[data-pick]', host);
    const views = $$('[data-view]', panels);
    for (const control of switches) {
      control.addEventListener('click', () => {
        switches.forEach(button => button.setAttribute('aria-pressed', String(button === control)));
        showView(views, Number(control.dataset.pick));
      });
    }
  }

  const photo = $('#photo-stage');
  const photoRange = $('#photo-range');
  const photoValue = $('#photo-value');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let photoFrame = 0;

  function showPhoto(value) {
    photo.style.setProperty('--split', (100 - value) + '%');
    photoRange.value = value;
    photoRange.setAttribute('aria-valuetext', Lab.fmt(copy.photoValue, { percent: value }));
    photoValue.textContent = value + '%';
  }

  function stopPhoto() {
    cancelAnimationFrame(photoFrame);
    photoFrame = 0;
  }

  function playPhoto() {
    const initial = Number(photoRange.value);
    let started;
    const frame = time => {
      started ??= time;
      const portion = Math.min(1, (time - started) / 1850);
      const eased = 1 - (1 - portion) ** 3;
      const value = Math.round(initial + (100 - initial) * eased);
      if (String(value) !== photoRange.value) showPhoto(value);
      photoFrame = portion < 1 ? requestAnimationFrame(frame) : 0;
    };
    photoFrame = requestAnimationFrame(frame);
  }

  const firstView = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    firstView.disconnect();
    if (!reducedMotion.matches) playPhoto();
  }, { threshold: .35 });
  firstView.observe(photo);

  function takePhotoControl() {
    firstView.disconnect();
    stopPhoto();
  }

  photoRange.addEventListener('focus', takePhotoControl);
  photoRange.addEventListener('pointerdown', takePhotoControl);
  photoRange.addEventListener('input', () => {
    takePhotoControl();
    showPhoto(Number(photoRange.value));
  });
  reducedMotion.addEventListener('change', event => { if (event.matches) takePhotoControl(); });

  const dates = $('#timeline-years');
  const shelf = $('#source-cards');
  const timelineRange = $('#timeline-range');
  const timelineValue = $('#timeline-value');
  const readButton = $('#source-read');
  let current = 0;
  let reading = false;
  let speechRun = 0;

  const cards = timeline.map((entry, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'sources-year';
    button.dataset.kind = entry.type === party ? 'party' : 'state';
    const year = document.createElement('strong');
    year.textContent = entry.year;
    button.append(year, textElement('span', entry.title), textElement('small', entry.type));
    button.addEventListener('click', () => openSource(index));
    const item = document.createElement('li');
    item.append(button);
    dates.append(item);

    const view = document.createElement('div');
    view.dataset.view = '';
    const sourceType = textElement('p', entry.kind, 'sources-kicker');
    const title = textElement('h4', entry.title);
    const excerpt = textElement('p', entry.excerpt, 'sources-adoption');
    const note = textElement('p', entry.note);
    const reference = textElement('a', copy.reference);
    reference.href = entry.reference;
    reference.target = '_blank';
    reference.rel = 'noopener noreferrer';
    view.append(sourceType, title, excerpt, note, reference);
    shelf.append(view);
    return { button, view, read: [sourceType, title, excerpt, note] };
  });

  function stopReading() {
    if (!reading) return;
    speechRun++;
    reading = false;
    readButton.textContent = L(copy.read);
    Lab.stopSpeech();
  }

  function openSource(index) {
    if (index !== current) stopReading();
    current = index;
    const entry = timeline[index];
    timelineRange.value = index;
    timelineValue.textContent = entry.year;
    timelineRange.setAttribute('aria-valuetext', entry.year + ' · ' + L(entry.title));
    cards.forEach(({ button, view }, i) => {
      button.setAttribute('aria-current', String(i === index));
      view.inert = i !== index;
    });
  }

  timelineRange.addEventListener('input', () => openSource(Number(timelineRange.value)));
  $('#source-next').addEventListener('click', () => openSource((current + 1) % timeline.length));
  readButton.addEventListener('click', () => {
    if (reading) {
      stopReading();
      return;
    }
    const run = ++speechRun;
    const lang = Lab.lang;
    const parts = cards[current].read.flatMap(element => Lab.readUnits(element)?.parts || []);
    reading = true;
    readButton.textContent = L(copy.stop);
    const play = index => {
      if (speechRun !== run) return;
      if (index === parts.length) {
        reading = false;
        readButton.textContent = L(copy.read);
        return;
      }
      Lab.speak(parts[index], { lang, inner: true, onend: completed => {
        if (speechRun !== run) return;
        if (completed) play(index + 1);
        else stopReading();
      } });
    };
    play(0);
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') stopReading(); });

  connectSwitches($('#constitution-exhibit'), $('#constitution-panels'));
  connectSwitches($('#archive-exhibit'), $('#archive-panels'));

  const chart = $('.sources-chart');
  const chartObserver = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      chart.classList.add('is-viewed');
      chartObserver.disconnect();
    }
  }, { threshold: .25 });
  chartObserver.observe(chart);

  const claimPicker = $('#claim-select');
  const claimPanels = $('#claim-panels');
  const sourceDocuments = $$('[data-document]');
  const claimViews = claims.map(({ label, text, source, note }, i) => {
    const option = textElement('option', label);
    option.value = i;
    claimPicker.append(option);
    const view = document.createElement('div');
    view.dataset.view = '';
    view.append(textElement('p', text, 'sources-adoption'),
      textElement('h4', evidence[source]), textElement('p', note));
    claimPanels.append(view);
    return view;
  });

  function traceClaim() {
    const index = Number(claimPicker.value);
    showView(claimViews, index);
    sourceDocuments.forEach(document => {
      document.toggleAttribute('data-linked', document.dataset.document === claims[index].source);
    });
  }

  claimPicker.value = '2';
  claimPicker.addEventListener('change', traceClaim);
  traceClaim();

  const quiz = $('#source-quiz');
  Lab.quiz(quiz, questions, { count: questions.length, pool: questions });
  const question = $('.qtext', quiz);
  const quizFeedback = $('.feedback', quiz);
  const explanation = $('.explain', quiz);
  const quizNext = $('.qnext', quiz);
  question.id = 'quiz-question';
  question.tabIndex = -1;
  quizFeedback.id = 'quiz-feedback';
  quizFeedback.setAttribute('role', 'status');
  explanation.id = 'quiz-explanation';
  quizNext.setAttribute('aria-describedby', explanation.id);
  $('.opts', quiz).setAttribute('role', 'group');
  $('.opts', quiz).setAttribute('aria-labelledby', question.id);
  quiz.addEventListener('click', event => {
    if (event.target.closest('.opt')) quizNext.focus();
    if (event.target === quizNext) question.focus();
  });

  const crumb = $('.lab-nav .crumb');
  const currentCrumb = crumb && ($('.t', crumb) || crumb.appendChild(document.createElement('span')));
  if (currentCrumb) {
    currentCrumb.className = 't';
    currentCrumb.setAttribute('aria-current', 'page');
  }

  const bilingualAttributes = [
    ...$$('[data-alt-zh]').map(element => ({ element, attribute: 'alt', text: pair(element.alt, element.dataset.altZh) })),
    ...$$('[data-label-zh]').map(element => ({
      element, attribute: 'aria-label', text: pair(element.getAttribute('aria-label'), element.dataset.labelZh)
    }))
  ];

  Lab.onLang(() => {
    stopReading();
    readButton.textContent = L(copy.read);
    bilingualAttributes.forEach(({ element, attribute, text }) => element.setAttribute(attribute, L(text)));
    if (currentCrumb) currentCrumb.textContent = '/ ' + L(copy.title);
    document.title = L(copy.title) + ' · ' + L(Lab.UI.home);
    $('.lab-nav .home').setAttribute('aria-label', L(Lab.UI.home));
    $('.lab-footer > p').textContent = L(copy.footer);
    for (const [element, label] of [[$('.lab-theme'), L(Lab.UI.theme)], [$('.lab-voice'), L(copy.voice)]]) {
      element.title = label;
      element.setAttribute('aria-label', label);
    }
    openSource(current);
    showPhoto(Number(photoRange.value));
  });

  // Lay out the initial ruby annotations together with the bilingual exhibits.
  window.LabPinyin?.refresh();

  const langs = ['en', 'zh'];
  const lines = phrases => langs.flatMap(lang => phrases.map(phrase => [phrase[lang], lang]));
  const fill = (text, lang, values) => Object.entries(values)
    .reduce((result, [token, value]) => result.replace('{' + token + '}', value), text[lang]);

  // Collect both languages, including the inactive cards and closed disclosures.
  Lab.readAll(() => {
    const translations = $$('[data-zh]').filter(element => !element.closest('[data-noread]'))
      .map(element => pair(element.dataset.en, element.dataset.zh));
    return [
      ...lines([...translations, ...bilingualAttributes.map(({ text }) => text), copy.title, copy.footer, copy.voice, copy.stop]),
      ...langs.flatMap(lang => [
        ...timeline.map(({ year, title }) => [year + ' · ' + title[lang], lang]),
        ...timeline.map(({ year }) => [year, lang]),
        ['18', lang], ['22', lang]
      ])
    ];
  });

  Lab.registerPool([
    ...lines(questions.flatMap(item => [item.q, ...item.options, item.explain])),
    ...lines([Lab.UI.right, Lab.UI.nextQ, Lab.UI.again]),
    ...langs.flatMap(lang => [
      ...questions.map((item, i) => [fill(Lab.UI.q, lang, { n: i + 1, t: questions.length }), lang]),
      ...questions.map(item => [Lab.UI.wrong[lang] + item.options[item.answer][lang], lang]),
      ...Array.from({ length: questions.length + 1 }, (_, score) =>
        [fill(Lab.UI.done, lang, { s: score, t: questions.length }), lang])
    ])
  ]);
})();
