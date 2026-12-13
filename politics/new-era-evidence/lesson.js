(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const t = (en, zh) => ({ en, zh });
  const L = Lab.L;
  const nasa = 'https://science.nasa.gov/earth/earth-observatory/world-of-change/shanghai/';
  const report = 'https://wb.beijing.gov.cn/home/zwxx/djgz/202210/t20221027_2846141.html';
  const rail = 'https://www.stats.gov.cn/sj/sjjd/202409/t20240909_1956313.html';
  const areas = [
    { name: t('Economic development', '经济建设'), clue: t('What gets produced, built, or traded?', '生产了什么？建设了什么？商品怎样流通？') },
    { name: t('Political development', '政治建设'), clue: t('How do people take part in public decisions?', '人们怎样参与公共决策？') },
    { name: t('Cultural development', '文化建设'), clue: t('How are traditions and creative work passed on?', '传统和创作成果怎样传承？') },
    { name: t('Social development', '社会建设'), clue: t('How do people access education and other public services?', '人们怎样获得教育等公共服务？') },
    { name: t('Ecological conservation', '生态文明建设'), clue: t('How are land, water, and habitats changing or being protected?', '土地、水域和生物栖息地怎样变化，怎样得到保护？') },
  ];
  const cards = [
    {
      title: t('Draft-law feedback', '为法律草案提建议'),
      type: t('Public report · Shanghai · 2025', '公开报道 · 上海 · 2025 年'),
      detail: t('In 2025, Shanghai’s Changning District reported how residents gave feedback on draft laws through the Hongqiao grassroots legislative contact point. The 20th Party Congress report discusses consultative democracy and participation at the grassroots level in its section on whole-process people’s democracy.', '上海市长宁区 2025 年的报道介绍了居民通过虹桥街道基层立法联系点为法律草案提出意见的实例。党的二十大报告在论述全过程人民民主时，分别介绍了协商民主和基层民主。'),
      links: [
        [t('Changning District · Hongqiao legislative contact point', '长宁区 · 虹桥街道基层立法联系点'), 'https://www.shanghai.gov.cn/nw15343/20250724/5bd6285ed0c44e7182285cea65aaef5c.html'],
        [t('20th Party Congress report · Section VI', '党的二十大报告 · 第六部分'), report],
      ],
      area: 1,
      explanation: t('The case shows how people can give input on a draft law. A consultation collects views. The authorized legislature decides whether to adopt them and votes on legislation.', '这个案例展示了群众怎样参与立法意见征集。联系点收集意见，是否采纳以及是否通过法律，由有权立法的机关决定。'),
    },
    {
      title: t('Education census', '人口普查中的教育数据'),
      type: t('Census data · Mainland China and active-duty military · 2010 and 2020', '人口普查数据 · 中国大陆及现役军人 · 2010 年和 2020 年'),
      detail: t('For every 100,000 people counted, 8,930 had junior college-level education or higher in 2010, compared with 15,467 in 2020. This includes students still enrolled, people who left before graduating, and graduates.', '普查人口中，每 10 万人里具有大专及以上文化程度的，2010 年有 8,930 人，2020 年有 15,467 人。统计包括在校生、肄业生和毕业生。'),
      links: [[t('National Bureau of Statistics · Census communiqué No. 6', '国家统计局 · 第七次全国人口普查公报（第六号）'), 'https://www.stats.gov.cn/sj/zxfb/202302/t20230203_1901086.html?xxgkhide=1']],
      area: 3,
      explanation: t('The figures track how much schooling people have had across the population. To compare access or teaching quality by region, you would need other measures.', '这组数据反映人口受教育程度的变化。要比较各地的入学机会或教学质量，还需要其他指标。'),
    },
    {
      title: t('High-speed rail', '高速铁路'),
      type: t('Transport statistics · China · End of 2023', '交通统计 · 中国 · 2023 年末'),
      detail: t('China’s National Bureau of Statistics reported about 45,000 kilometers of high-speed railway in operation at the end of 2023.', '国家统计局公布，2023 年末，全国高速铁路营业里程约为 4.5 万公里。'),
      links: [[t('National Bureau of Statistics · Transport figures', '国家统计局 · 交通数据'), rail]],
      area: 0,
      explanation: t('Rail length measures the size of the transport network, which helps people and goods move. To judge who can use the network, look for station locations and fares.', '营业里程反映交通网络的规模，铁路可以承载人员出行和货物流动。要判断哪些人方便乘车，还要看站点分布和票价。'),
    },
    {
      title: t('Shanghai land cover', '上海的土地覆盖变化'),
      type: t('Satellite images · Shanghai · 1984 and 2019', '卫星影像 · 上海 · 1984 年和 2019 年'),
      detail: t('NASA Earth Observatory’s Landsat series shows a larger gray-white built-up footprint in Shanghai in 2019 than in 1984. Compare how far the gray-white areas extend along the Huangpu River in the two images.', 'NASA 地球观测站公布的 Landsat 影像显示，2019 年上海灰白色的建成区范围比 1984 年更大。比较两幅图中黄浦江沿岸灰白色区域的范围。'),
      links: [
        [t('Compare the two images', '对比两张卫星影像'), '#imagery'],
        [t('NASA Earth Observatory · Full Landsat series', 'NASA 地球观测站 · Landsat 完整影像序列'), nasa],
      ],
      area: 4,
      explanation: t('The card shows where land cover changed. That is a starting point for environmental questions. To assess habitat quality, add evidence such as field surveys of plants and animals.', '这张卡显示了哪些地方的土地覆盖发生了变化，可以作为研究生态环境的起点。要评估栖息地质量，可以补充动植物实地调查等证据。'),
    },
    {
      title: t('Spring Festival', '春节习俗'),
      type: t('Heritage decision · UNESCO · 2024', '非遗名录决定 · 联合国教科文组织 · 2024 年'),
      detail: t('In 2024, UNESCO inscribed China’s Spring Festival social practices on the Representative List of the Intangible Cultural Heritage of Humanity. Its listing describes family reunions and community celebrations.', '2024 年，联合国教科文组织将“春节——中国人庆祝传统新年的社会实践”列入人类非物质文化遗产代表作名录。名录介绍了家庭团聚、社区庆祝活动等习俗。'),
      links: [[t('UNESCO · Spring Festival listing', '联合国教科文组织 · 春节名录条目'), 'https://ich.unesco.org/en/RL/spring-festival-social-practices-of-the-chinese-people-in-celebration-of-the-traditional-new-year-02126']],
      area: 2,
      explanation: t('The decision documents the formal recognition of living traditions. How particular communities celebrate would be a separate question for local sources.', '这份决定记录了仍在传承的习俗获得正式认可。要了解各地怎样过春节，可以继续查阅当地的资料。'),
    },
  ];

  const copy = {
    description: t('Build a five-area evidence dashboard, compare Landsat images of Shanghai, and test what a graph of China’s high-speed railway network can tell you.', '搭建五位一体证据看板，对比上海的 Landsat 卫星影像，并判断高铁数据能够说明什么。'),
    civics: t('Civics in China', '道德与法治'),
    crumb: t('China’s New Era', '进入新时代'),
    voice: t('Read-aloud voice', '朗读声音'),
    empty: t('Waiting for evidence', '待归类'),
    filed: t('Filed', '已归类'),
    open: t('Choose an area for this source.', '为这张资料卡选择一个方面。'),
    retry: t('Try another area. Ask yourself:', '再试一个方面。想一想：'),
    accepted: t('Card filed.', '归类正确。'),
    reset: t('Dashboard reset. Choose an area for the first card.', '看板已清空。请为第一张资料卡选择一个方面。'),
    complete: t('All five areas have evidence. Try changing the graph scale below.', '五个方面都收录了证据。接下来，试试切换下方图表的刻度。'),
    count: t('{n} of 5 cards filed', '已归类 {n} / 5 张'),
    correct: t('That fits the evidence.', '这个判断有证据支持。'),
    revise: t('Check the evidence again.', '再看看证据。'),
  };

  const scaleData = {
    full: { ticks: [0, 12.5, 25, 37.5, 50], note: t('Full scale, 0 to 50,000 km. The dots differ by about 3,000 km.', '完整刻度从 0 到 5 万公里。两点相差约 3,000 公里。') },
    close: { ticks: [42, 44, 46, 48, 50], note: t('Zoomed scale, 42,000 to 50,000 km. The dots look farther apart. The difference is still about 3,000 km.', '局部刻度从 4.2 万到 5 万公里。两点看起来离得更远，但仍相差约 3,000 公里。') },
  };
  const graphQuestions = {
    caption: {
      answer: 1,
      options: [t('Rail length nearly doubled in 2024.', '2024 年，高铁营业里程几乎翻了一番。'), t('China’s high-speed rail network grew by about 3,000 km from the end of 2023 to the end of 2024.', '从 2023 年末到 2024 年末，中国高铁营业里程增加约 3,000 公里。'), t('China added about 48,000 km of high-speed rail in 2024.', '2024 年，中国新增约 4.8 万公里高铁。')],
      explain: t('Subtract the earlier total from the later one: 48,000 − 45,000 = 3,000 km, using the rounded figures.', '用公布的约数相减：48,000 − 45,000 = 3,000 公里。'),
    },
    reason: {
      answer: 0,
      options: [t('Both scales show the same dates, units, and totals.', '两种刻度的日期、单位和总里程相同。'), t('The more spread-out dots show faster growth.', '两点距离更大，说明增长更快。'), t('A scale that starts above zero shows only new track.', '刻度不从零开始，就只表示新增里程。')],
      explain: t('Changing the axis changes how far apart the dots look. The measured increase comes from the two totals.', '调整横轴只会改变两点看起来相隔多远。实际增加的里程由两个总量的差决定。'),
    },
    limit: {
      answer: 2,
      options: [t('The network was longer at the end of 2024 than at the end of 2023.', '2024 年末的高铁营业里程比 2023 年末长。'), t('About 45,000 km were in operation at the end of 2023.', '2023 年末，高铁营业里程约为 4.5 万公里。'), t('Every county gained an affordable rail connection.', '每个县都新增了居民能负担得起的高铁服务。')],
      explain: t('The graph gives national totals. Check local routes, station access, and fares to test the claim about every county.', '图表给出的是全国总量。要核实每个县的情况，需要查询当地线路、到站便利程度和票价。'),
    },
  };
  const imageNotes = {
    '1984': t('April 23, 1984 · Much of the gray-white built-up area is concentrated west of the Huangpu River.', '1984 年 4 月 23 日 · 灰白色的建成区主要集中在黄浦江西侧。'),
    '2019': t('July 29, 2019 · The gray-white footprint covers more land on both sides of the Huangpu River.', '2019 年 7 月 29 日 · 黄浦江两岸更大范围呈现灰白色，建成区有所扩大。'),
  };

  const questions = [
    {
      q: t('Which meeting does the CPC use to mark the start of the new era?', '中国共产党以哪次会议为新时代的起点？'),
      options: [t('The 18th Party Congress in 2012', '2012 年党的十八大'), t('The 19th Party Congress in 2017', '2017 年党的十九大'), t('The 20th Party Congress in 2022', '2022 年党的二十大')],
      answer: 0,
      explain: t('The CPC dates the new era from the 18th Congress in 2012. The 19th Congress report explicitly described this historical stage in 2017.', '中国共产党把党的十八大以来的时期称为新时代。2017 年党的十九大报告明确提出了这一历史方位。'),
    },
    {
      q: t('According to the textbook, what is the main social contradiction in the new era?', '按照教材，新时代我国社会主要矛盾是什么？'),
      options: [t('A gap between train schedules and bus schedules', '列车时刻与公交时刻之间的差异'), t('A conflict between conservation and all economic activity', '生态保护与一切经济活动之间的冲突'), t('The gap between people’s growing needs for a better life and uneven, inadequate development', '人民日益增长的美好生活需要和不平衡不充分的发展之间的矛盾')],
      answer: 2,
      explain: t('The textbook identifies a broad tension between rising needs and development that is uneven or falls short. Unequal access to transport is one example you could examine.', '教材讲的是发展水平与人民生活需要之间的整体矛盾。各地交通条件不同，就是一个可以进一步调查的例子。'),
    },
    {
      q: t('What role does the textbook give Xi Jinping Thought on Socialism with Chinese Characteristics for a New Era?', '教材怎样阐述习近平新时代中国特色社会主义思想的地位？'),
      options: [t('A system for classifying satellite images', '一套卫星图像分类方法'), t('Long-term guidance for the Party and state', '党和国家必须长期坚持的指导思想'), t('A statistical measure of living standards', '一项衡量生活水平的统计指标')],
      answer: 1,
      explain: t('The unit presents it as guiding thought. A census or a transport series supplies measurements for specific questions.', '教材把它作为指导思想。人口普查和交通统计则能为具体问题提供数据。'),
    },
    {
      q: t('Which list matches the Five-Sphere Integrated Plan?', '哪一项完整列出了“五位一体”总体布局的五个方面？'),
      options: [t('Population, education, income, land, and transport', '人口、教育、收入、土地、交通'), t('Economic, political, cultural, social, and ecological development', '经济建设、政治建设、文化建设、社会建设、生态文明建设'), t('Industry, agriculture, trade, finance, and tourism', '工业、农业、贸易、金融、旅游')],
      answer: 1,
      explain: t('The plan spans the economy, politics, culture, society, and ecological conservation. The length of the high-speed rail network is one piece of data about economic development.', '总体布局涵盖经济、政治、文化、社会和生态文明。高铁营业里程说明高铁网有多长，是经济建设方面的一项数据。'),
    },
    {
      q: t('What does the Hongqiao legislative outreach case illustrate?', '虹桥街道基层立法联系点的案例说明了什么？'),
      options: [t('The office adopts every resident’s suggestion.', '联系点采纳每一条居民建议。'), t('The office passes national laws by itself.', '联系点自行通过国家法律。'), t('Residents can give feedback on draft laws through a local contact point.', '居民可以通过基层立法联系点对法律草案提出意见。')],
      answer: 2,
      explain: t('The office gathers and passes on views. The authorized legislature decides which proposals to adopt and whether to pass the law.', '联系点负责收集和转达意见。有权立法的机关决定采纳哪些意见，以及是否通过法律。'),
    },
    {
      q: t('What changes when the rail graph is zoomed in?', '放大高铁图表的局部刻度后，什么发生了变化？'),
      options: [t('The apparent distance between the two dots', '两点在图上看起来相隔的距离'), t('The number of kilometers added', '实际增加的公里数'), t('The years covered by the data', '数据所对应的年份')],
      answer: 0,
      explain: t('The same two values still differ by about 3,000 km. A narrower axis makes that difference take up more of the graph.', '两个数值仍相差约 3,000 公里。横轴的范围缩小了，这段差值在图上就占了更大的比例。'),
    },
    {
      q: t('Which observation is best supported by the two Landsat images?', '哪项观察最符合两张 Landsat 图像所显示的内容？'),
      options: [t('Water quality improved across Shanghai.', '上海各处的水质都改善了。'), t('Shanghai’s built-up area looks larger in 2019 than in 1984.', '2019 年上海的建成区看起来比 1984 年更大。'), t('All visible growth happened after 2012.', '图中可见的扩张都发生在 2012 年以后。')],
      answer: 1,
      explain: t('The images show land cover at two dates. Water quality needs measurements, and dating growth within the interval needs images from intervening years.', '两张图像显示两个日期的土地覆盖情况。判断水质要有监测数据，确定扩张的时间要看中间年份的图像。'),
    },
    {
      q: t('Which evidence best tests whether people in rural counties can get to and use high-speed trains more easily?', '哪种证据最能说明农村地区的居民乘坐高铁是否更方便了？'),
      options: [t('The listing of Spring Festival practices by UNESCO', '联合国教科文组织的春节习俗列入名录决定'), t('Two national rail totals alone', '仅看两个年份的全国高铁总里程'), t('Before-and-after comparisons of county routes, travel times, and fares', '比较各县前后的线路、出行时间和票价')],
      answer: 2,
      explain: t('County-level evidence can show which places people can reach, how long trips take, and what they cost. Those details are missing from a national total.', '县域数据能显示居民能到哪些地方、出行要多久、要花多少钱。全国总里程无法提供这些细节。'),
    },
  ];

  function make(tag, content = '') {
    const node = document.createElement(tag);
    node.textContent = content;
    return node;
  }

  function setText(node, content) {
    if (node.textContent !== content) node.textContent = content;
  }

  function button(parent, handler) {
    const control = make('button');
    control.type = 'button';
    control.addEventListener('click', handler);
    parent.append(control);
    return control;
  }

  function readParts(node) {
    const units = Lab.readUnits(node);
    return units?.parts ?? [node.textContent.trim()].filter(Boolean);
  }

  function read(nodes) {
    Lab.stopSpeech();
    Lab.unhalt();
    const lang = Lab.lang;
    const parts = nodes.flatMap(readParts);
    let index = 0;
    function next(ok) {
      if (ok && index < parts.length) Lab.speak(parts[index++], { lang, inner: true, onend: next });
    }
    next(true);
  }

  const filed = new Set();
  let current = 0;
  let areaChoice = null;
  let wasReset = false;
  const progress = $('#board-status');
  const sourceType = $('#source-type');
  const sourceTitle = $('#source-title');
  const sourceDetail = $('#source-detail');
  const sourceLinks = $('#source-links');
  const sourceFeedback = $('#source-feedback');
  const areaPicker = $('#area-picker');
  const nextSource = $('#next-source');
  const continueGraph = $('#continue-graph');
  const cardLabel = (card, done) => done ? L(card.title) + ' · ' + L(copy.filed) : L(card.title);
  const progressLabel = n => n === cards.length ? L(copy.complete) : Lab.fmt(copy.count, { n });
  const resultLabel = (card, passed) => passed
    ? L(copy.accepted) + ' ' + L(card.explanation)
    : L(copy.retry) + ' ' + L(areas[card.area].clue);

  function showCard(index) {
    Lab.stopSpeech();
    current = index;
    areaChoice = filed.has(index) ? cards[index].area : null;
    wasReset = false;
    renderBoard();
  }
  const cardButtons = cards.map((_, index) => button($('#source-cards'), () => showCard(index)));
  const areaButtons = areas.map((_, index) => button(areaPicker, () => {
    Lab.stopSpeech();
    areaChoice = index;
    wasReset = false;
    if (cards[current].area === index) filed.add(current);
    renderBoard();
    if (filed.has(current)) (nextSource.hidden ? continueGraph : nextSource).focus();
  }));
  const slots = areas.map(() => {
    const item = make('li');
    item.append(make('strong'), make('span'));
    $('#board-slots').append(item);
    return item;
  });

  function renderBoard() {
    const card = cards[current];
    const passed = areaChoice === card.area;
    setText(sourceType, L(card.type));
    setText(sourceTitle, L(card.title));
    setText(sourceDetail, L(card.detail));
    const linkState = current + ':' + Lab.lang;
    if (sourceLinks.dataset.rendered !== linkState) {
      sourceLinks.replaceChildren(...card.links.map(([label, href]) => {
        const a = make('a', L(label));
        a.href = href;
        return a;
      }));
      sourceLinks.dataset.rendered = linkState;
    }
    cardButtons.forEach((control, index) => {
      setText(control, cardLabel(cards[index], filed.has(index)));
      control.setAttribute('aria-pressed', String(index === current));
    });
    areaButtons.forEach((control, index) => {
      setText(control, L(areas[index].name));
      control.setAttribute('aria-pressed', String(index === areaChoice));
    });
    slots.forEach((slot, index) => {
      const match = cards.findIndex(candidate => candidate.area === index);
      const filled = filed.has(match);
      slot.dataset.filled = String(filled);
      setText(slot.firstElementChild, L(areas[index].name));
      setText(slot.lastElementChild, filled ? L(cards[match].title) : L(copy.empty));
    });
    setText(progress, progressLabel(filed.size));
    areaPicker.hidden = passed;
    nextSource.hidden = !passed || filed.size === cards.length;
    continueGraph.hidden = !passed || filed.size !== cards.length;
    sourceFeedback.dataset.state = areaChoice !== null && !passed ? 'retry' : 'ready';
    setText(sourceFeedback, wasReset ? L(copy.reset)
      : areaChoice === null ? L(copy.open) : resultLabel(card, passed));
  }

  $('#reset-board').addEventListener('click', () => {
    Lab.stopSpeech();
    filed.clear();
    current = 0;
    areaChoice = null;
    wasReset = true;
    renderBoard();
    cardButtons[0].focus();
  });
  nextSource.addEventListener('click', () => {
    const next = cards.findIndex((_, index) => !filed.has(index));
    showCard(next);
    cardButtons[next].focus();
  });
  $('#read-source').addEventListener('click', () => read([sourceType, sourceTitle, sourceDetail, ...sourceLinks.children, sourceFeedback]));

  let scale = 'full';
  const scaleButtons = $$('[data-scale]');
  const dots = $$('.era-dot');
  const ticks = $('#graph-ticks');
  const scaleNote = $('#scale-note');
  function renderScale() {
    const data = scaleData[scale];
    const first = data.ticks[0];
    const last = data.ticks.at(-1);
    const position = value => ((value - first) / (last - first) * 100) + '%';
    [45, 48].forEach((value, index) => dots[index].style.setProperty('--dot', position(value)));
    ticks.replaceChildren(...data.ticks.map(value => {
      const tick = make('span', value);
      tick.className = 'era-tick';
      tick.style.setProperty('--tick', position(value));
      return tick;
    }));
    scaleButtons.forEach(control => control.setAttribute('aria-pressed', String(control.dataset.scale === scale)));
    setText(scaleNote, L(data.note));
  }
  scaleButtons.forEach(control => control.addEventListener('click', () => {
    scale = control.dataset.scale;
    renderScale();
  }));

  const graphFeedback = (question, correct) => L(correct ? copy.correct : copy.revise) + ' ' + L(question.explain);
  const graphChecks = $$('[data-graph-question]').map(group => {
    const question = graphQuestions[group.dataset.graphQuestion];
    const feedback = $('.era-feedback', group);
    let selected = null;
    const choices = question.options.map((_, index) => button($('.era-answers', group), () => {
      selected = index;
      render();
    }));
    function render() {
      choices.forEach((control, index) => {
        setText(control, L(question.options[index]));
        control.setAttribute('aria-pressed', String(selected === index));
      });
      const correct = selected === question.answer;
      feedback.dataset.state = correct ? 'ready' : 'retry';
      setText(feedback, selected === null ? '' : graphFeedback(question, correct));
    }
    return render;
  });

  let date = '1984';
  const dateButtons = $$('[data-date]');
  const photos = $$('img[data-alt-zh]');
  photos.forEach(photo => { photo.dataset.altEn = photo.alt; });
  function renderImage() {
    dateButtons.forEach(control => {
      const active = control.dataset.date === date;
      control.setAttribute('aria-pressed', String(active));
      $('#image-' + control.dataset.date).hidden = !active;
    });
    setText($('#image-note'), L(imageNotes[date]));
  }
  dateButtons.forEach(control => control.addEventListener('click', () => {
    date = control.dataset.date;
    renderImage();
  }));

  const quiz = $('#era-quiz');
  Lab.quiz(quiz, questions, { count: questions.length, pool: questions });
  const questionText = $('.qtext', quiz);
  const options = $('.opts', quiz);
  const feedback = $('.feedback', quiz);
  const explanation = $('.explain', quiz);
  const nextQuestion = $('.qnext', quiz);
  questionText.id = 'era-question';
  questionText.tabIndex = -1;
  feedback.id = 'era-answer';
  feedback.setAttribute('role', 'status');
  explanation.id = 'era-explanation';
  options.setAttribute('role', 'group');
  options.setAttribute('aria-labelledby', questionText.id);
  nextQuestion.setAttribute('aria-describedby', 'era-answer era-explanation');

  function colorQuizFeedback() {
    feedback.style.color = feedback.textContent === L(Lab.UI.right) ? 'var(--era-accent)' : 'var(--era-warm)';
  }

  quiz.addEventListener('click', event => {
    if (event.target.closest('.opt')) {
      Lab.stopSpeech();
      colorQuizFeedback();
      nextQuestion.focus();
    }
    if (event.target.closest('.qnext')) {
      Lab.stopSpeech();
      questionText.focus();
    }
  });
  $('#read-quiz').addEventListener('click', () => {
    if (feedback.textContent) {
      read([feedback, explanation]);
      return;
    }
    const answers = $$('.opt', options);
    read(answers.length ? [questionText, ...answers] : [questionText.firstElementChild]);
  });

  Lab.ready(() => {
    const footer = $('.lab-footer');
    footer.replaceChildren($('#era-footer').content.cloneNode(true));
    const crumb = $('.lab-nav .crumb');
    if (!$('.t', crumb)) {
      const label = make('span', copy.crumb.en);
      label.dataset.zh = copy.crumb.zh;
      const currentTopic = make('span', '/ ');
      currentTopic.className = 't';
      currentTopic.setAttribute('aria-current', 'page');
      currentTopic.append(label);
      crumb.append(currentTopic);
    }
    const subject = $('a span', crumb);
    subject.dataset.en = copy.civics.en;
    subject.dataset.zh = copy.civics.zh;
    const voice = $('.lab-voice');
    voice.addEventListener('click', () => ($('.lab-vpanel select, .lab-vpanel input') || voice).focus());
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && $('.lab-vpanel')) {
        Lab.voicePanel();
        voice.focus();
      }
    });
    Lab.translate(footer);
    Lab.translate($('.lab-nav'));
  });

  Lab.onLang(() => {
    if ($('.lab-vpanel')) {
      Lab.voicePanel();
      Lab.voicePanel();
    }
    photos.forEach(photo => { photo.alt = L(t(photo.dataset.altEn, photo.dataset.altZh)); });
    $('meta[name="description"]').content = L(copy.description);
    for (const [selector, label] of [
      ['.lab-nav .home', Lab.UI.home],
      ['.lab-nav .crumb a', copy.civics],
      ['.lab-nav .lab-voice', copy.voice],
      ['.lab-nav .lab-theme', Lab.UI.theme],
    ]) {
      const control = $(selector);
      if (!control) continue;
      control.title = L(label);
      control.setAttribute('aria-label', L(label));
    }
    $$('.lab-lang button').forEach(control => control.setAttribute('aria-pressed', String(control.dataset.lang === Lab.lang)));
    renderBoard();
    renderScale();
    renderImage();
    graphChecks.forEach(render => render());
    colorQuizFeedback();
  });

  function textRows(strings) {
    return strings.flatMap(value => readParts(make('p', value)).map(part => [part, Lab.lang]));
  }

  Lab.readAll(() => {
    const staticText = $$('.era-page [data-zh], .era-page img[data-alt-zh], .era-page .pl-link')
      .flatMap(node => node.tagName === 'IMG' ? [node.alt] : readParts(node));
    const dashboardText = [
      ...areas.flatMap(area => [L(area.name), L(area.clue)]),
      ...cards.flatMap(card => [
        L(card.type), L(card.detail), cardLabel(card, false), cardLabel(card, true),
        ...card.links.map(([label]) => L(label)), resultLabel(card, false), resultLabel(card, true),
      ]),
      ...Array.from({ length: cards.length + 1 }, (_, n) => progressLabel(n)),
      ...[copy.empty, copy.open, copy.reset, copy.voice, Lab.UI.theme].map(L),
    ];
    const graphText = [
      ...Object.values(scaleData).flatMap(data => [L(data.note), ...data.ticks.map(String)]),
      ...Object.values(graphQuestions).flatMap(question => [
        ...question.options.map(L), graphFeedback(question, true), graphFeedback(question, false),
      ]),
      ...Object.values(imageNotes).map(L),
      '2023', '2024',
    ];
    return [...Lab.blockTexts(), ...textRows([...staticText, ...dashboardText, ...graphText])];
  });

  const quizRows = () => textRows([
    ...questions.flatMap(question => [
      L(question.q), ...question.options.map(L), L(question.explain),
      L(Lab.UI.wrong) + L(question.options[question.answer]),
    ]),
    ...Array.from({ length: questions.length }, (_, index) => Lab.fmt(Lab.UI.q, { n: index + 1, t: questions.length })),
    ...Array.from({ length: questions.length + 1 }, (_, score) => Lab.fmt(Lab.UI.done, { s: score, t: questions.length })),
    ...[Lab.UI.right, Lab.UI.nextQ, Lab.UI.again].map(L),
  ]);
  if (Lab.collectAll && Lab.registerPool) Lab.registerPool(quizRows);
  else Lab.readAll(quizRows);
})();
