(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const years = ['1921', '1949', '1978', '2018', '2021', '2022'];
  const labels = {
    party: pair('Party body or meeting', '党的组织或会议'),
    state: pair('State organ', '国家机关')
  };
  const references = {
    founding: 'https://www.ndrc.gov.cn/fggz/fgjh/djzc/202103/t20210324_1273303.html',
    announcement: 'https://www.saac.gov.cn/daj/gqzt/content/06/06_09.html',
    reform: 'https://www.ndrc.gov.cn/fggz/fgjh/djzc/202104/t20210429_1278631.html',
    amendment: 'https://www.cac.gov.cn/2018-03/11/c_1122521245.htm',
    centenary: 'https://www.beijing.gov.cn/ywdt/zyldhd/202107/t20210701_2426610.html',
    report: 'https://wb.beijing.gov.cn/home/zwxx/djgz/202210/t20221027_2846141.html'
  };
  const primary = pair('Summary of a primary document', '原始文件要点');
  const retrospective = pair('Later historical account', '后来的党史记述');
  const timeline = [
    {
      title: pair('An amendment to Article 1', '宪法第一条的增写'),
      kind: primary,
      before: pair('The ', ''),
      actor: pair('National People’s Congress', '全国人民代表大会'),
      after: pair(' passes an amendment. Article 1 now identifies CPC leadership as the defining feature of socialism with Chinese characteristics.', '通过宪法修正案，将“中国共产党领导是中国特色社会主义最本质的特征”写入第一条。'),
      year: '2018',
      type: 'state',
      reference: references.amendment,
      note: pair('The National People’s Congress passed the amendment on March 11, 2018. You can check this in the adoption line at the top of the amendment.', '2018 年 3 月 11 日，全国人大通过宪法修正案。修正案正文开头注明了通过的日期和会议。')
    },
    {
      title: pair('A first Party congress', '党的第一次全国代表大会'),
      kind: retrospective,
      before: pair('The ', ''),
      actor: pair('First National Congress of the Communist Party of China', '中国共产党第一次全国代表大会'),
      after: pair(' begins in Shanghai and concludes on a boat on South Lake in Jiaxing. The meeting marks the founding of the CPC.', '在上海开幕，最后转移到嘉兴南湖的一艘船上举行。这次大会标志着中国共产党的成立。'),
      year: '1921',
      type: 'party',
      reference: references.founding,
      note: pair('The First CPC National Congress opened on July 23, 1921. July 1 is the Party’s official founding anniversary. The congress was a Party meeting.', '中共一大于 1921 年 7 月 23 日开幕。7 月 1 日是党的成立纪念日。中共一大是党的会议。')
    },
    {
      title: pair('A report to a Party congress', '向党的二十大作报告'),
      kind: primary,
      before: pair('Xi Jinping delivers a report to the ', '习近平代表十九届中央委员会向'),
      actor: pair('20th CPC National Congress', '中国共产党第二十次全国代表大会'),
      after: pair(' on behalf of the 19th CPC Central Committee. The report includes goals for improving people’s well-being and access to public services.', '作报告。报告提出增进民生福祉，增强公共服务的均衡性和可及性。'),
      year: '2022',
      type: 'party',
      reference: references.report,
      note: pair('The report was delivered on October 16, 2022, to a Party congress. It records the goals presented to that congress. Evaluating results requires other evidence.', '2022 年 10 月 16 日，习近平向党的二十大作报告。报告记录了会上提出的目标。要评估成效，还需要其他证据。')
    },
    {
      title: pair('An announcement at the founding ceremony', '开国大典上的公告'),
      kind: primary,
      before: pair('At Tiananmen in Beijing, Mao Zedong reads the founding announcement of the ', '在北京天安门，毛泽东宣读'),
      actor: pair('Central People’s Government', '中华人民共和国中央人民政府'),
      after: pair(' of the People’s Republic of China.', '的成立公告。'),
      year: '1949',
      type: 'state',
      reference: references.announcement,
      note: pair('The founding ceremony took place on October 1, 1949. The announcement concerns the new state government. The CPC had already been founded in 1921.', '开国大典于 1949 年 10 月 1 日举行。公告宣布的是国家的中央人民政府成立。中国共产党在 1921 年已经成立。')
    },
    {
      title: pair('A centenary speech', '建党百年讲话'),
      kind: primary,
      before: pair('At a ceremony marking 100 years since the Party’s founding, Xi Jinping, general secretary of the ', '在庆祝中国共产党成立 100 周年大会上，'),
      actor: pair('CPC Central Committee', '中国共产党中央委员会'),
      after: pair(', describes what the speech calls the great founding spirit of the Party.', '总书记习近平阐述了伟大建党精神。'),
      year: '2021',
      type: 'party',
      reference: references.centenary,
      note: pair('The centenary ceremony was held on July 1, 2021. The CPC Central Committee is a Party body, and the general secretary is a Party office.', '庆祝大会于 2021 年 7 月 1 日举行。中共中央委员会是党的组织，总书记是党内职务。')
    },
    {
      title: pair('A turn toward reform and opening up', '走向改革开放'),
      kind: retrospective,
      before: pair('The third full meeting of the ', ''),
      actor: pair('11th CPC Central Committee', '中国共产党第十一届中央委员会'),
      after: pair(' decides to shift the focus of the Party’s work to socialist modernization. The meeting marks a turning point toward reform and opening up.', '第三次全体会议决定把全党工作重点转移到社会主义现代化建设上来。这次会议是走向改革开放的重要转折点。'),
      year: '1978',
      type: 'party',
      reference: references.reform,
      note: pair('The Third Plenary Session of the 11th CPC Central Committee took place in December 1978. It was a Party committee meeting.', '党的十一届三中全会于 1978 年 12 月召开，是党的中央委员会全体会议。')
    }
  ];

  const evidenceOptions = {
    '': pair('Choose a source', '请选择'),
    report: pair('A · Congress report', '甲 · 二十大报告'),
    notice: pair('B · Library notice', '乙 · 图书馆公告'),
    log: pair('C · Visit log', '丙 · 到馆记录'),
    none: pair('Insufficient evidence', '证据不足')
  };
  const claims = [
    {
      text: pair('The report calls for fairer access to basic public services.', '二十大报告提出增强基本公共服务的均衡性和可及性。'),
      answer: 'report',
      note: pair('Section IX of the report directly states that goal.', '报告第九部分直接提出了这一目标。')
    },
    {
      text: pair('This library planned to stay open until 8 p.m. on two evenings a week.', '这家图书馆计划每周有两个晚上开放到 8 点。'),
      answer: 'notice',
      note: pair('The notice gives the planned hours. The schedule applies to one library for four weeks.', '公告写明了计划开放的时间，适用范围是这一家图书馆，试行期为四周。')
    },
    {
      text: pair('The library counted 22 entries on Thursday from 6 to 8 p.m.', '图书馆在周四晚 6 点到 8 点记录了 22 人次进馆。'),
      answer: 'log',
      note: pair('The visit log shows 22 entries for that time. Entries count visits, which may include the same person more than once.', '到馆记录写明该时段有 22 人次。人次按进馆次数计算，同一人可能计入多次。')
    },
    {
      text: pair('The report requires every library in China to close at 8 p.m.', '二十大报告规定全国所有图书馆都要开放到晚上 8 点。'),
      answer: 'none',
      note: pair('The report gives a broad goal for public services. The 8 p.m. time appears only in the notice for one library.', '报告提出的是公共服务的总体目标。晚上 8 点只出现在这一家图书馆的公告中。')
    },
    {
      text: pair('The trial caused more young people to visit.', '延时开放让更多青少年到馆。'),
      answer: 'none',
      note: pair('You would need age-group counts before and during the trial to check for an increase. To test what caused any change, look for other factors, such as a new evening event.', '需要比较试行前后各年龄段的到馆数据，才能判断青少年到馆人数是否增加。要判断变化的原因，还可以查有没有新增晚间活动等其他因素。')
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
    timelineScore: pair('{points} of {total} points · {checked} of {cards} cards checked', '得分 {points} / {total} · 已核对 {checked} / {cards} 张'),
    timelineResult: pair('Year {year} · Institution {type}', '年份{year} · 机构{type}'),
    right: pair('correct', '正确'),
    revise: pair('needs revision', '需修改'),
    cardScore: pair('{points} of 2 points', '得分 {points} / 2'),
    missingYear: pair('Choose a year before checking.', '请先选择事件年份。'),
    missingType: pair('Choose an institution label before checking.', '请先选择机构类别。'),
    timelineReset: pair('Timeline reset. Start with any card.', '时间轴已重置，可以从任意一张卡片开始。'),
    timelineEdited: pair('Choice updated. Check this card again.', '已修改选择，请重新核对这张卡片。'),
    nextCard: pair('Next card', '下一张卡片'),
    returnCard: pair('Return to the first unfinished card', '返回第一张未完成的卡片'),
    openYear: pair('Awaiting a match', '待匹配'),
    missingClaim: pair('Choose an answer for each claim before checking.', '请为每项说法选择一个答案，再核对。'),
    evidenceScore: pair('{points} of {total} claims matched', '匹配正确 {points} / {total} 项'),
    evidenceRight: pair('Correct match.', '匹配正确。'),
    evidenceRevise: pair('Best answer: {answer}', '正确选项：{answer}'),
    evidenceReset: pair('Evidence choices cleared.', '证据题的选择已清空。'),
    evidenceEdited: pair('Choice updated. Check the evidence again.', '已修改选择，请重新核对证据。'),
    footer: pair('Grade 9 civics, Unit 1 · Upholding the Party’s overall leadership', '九年级上册《道德与法治》第一单元 · 坚持党的全面领导'),
    title: pair('Party Leadership in China: Reading the Sources', '坚持党的全面领导：党史与制度文本'),
    voice: pair('Read-aloud voice', '朗读声音'),
    read: pair('Read this card aloud', '朗读这张卡片'),
    stop: pair('Stop reading', '停止朗读')
  };

  const index = $('#source-cards');
  const timelineForm = $('#timeline-form');
  const timelineNotice = $('#timeline-notice');
  const timelineResult = $('#timeline-result');
  const sourceTitle = $('#source-title');
  const sourceKind = $('#source-kind');
  const sourceExcerpt = $('.sources-excerpt');
  const sourceLink = $('#source-reference');
  const nextCard = $('#source-next');
  const finishTimeline = $('#source-finish');
  const readButton = $('[data-listen="source"]');
  const evidenceForm = $('#evidence-form');
  const evidenceNotice = $('#evidence-notice');
  const evidenceScore = $('#evidence-score');
  const quiz = $('#source-quiz');
  let active = 0;
  let timelineMessage = null;
  let evidenceMessage = null;
  let evidenceChecked = false;
  let reading = false;
  let speechRun = 0;
  const timelineState = timeline.map(() => ({ year: '', institution: '', checked: false }));

  const placements = years.map(year => {
    const i = timeline.findIndex(card => card.year === year);
    const item = document.createElement('li');
    const date = document.createElement('span');
    const name = document.createElement('span');
    date.textContent = year;
    item.append(date, document.createTextNode(' '), name);
    $('#matched-sources').append(item);
    return { i, item, name };
  });

  function setNotice(element, message) {
    element.hidden = !message;
    element.textContent = L(message);
  }

  function scoreCard(card, state) {
    return Number(card.year === state.year) + Number(card.type === state.institution);
  }

  function nextCardIndex() {
    if (active < timeline.length - 1) return active + 1;
    return timeline.findIndex((card, i) => {
      const state = timelineState[i];
      return i !== active && (!state.checked || scoreCard(card, state) < 2);
    });
  }

  const cardButtons = timeline.map((card, indexNumber) => {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'sources-card-button';
    button.dataset.i = indexNumber;
    const title = document.createElement('span');
    const result = document.createElement('span');
    result.className = 'sources-card-score';
    button.append(title, result);
    button.addEventListener('click', () => openCard(indexNumber));
    item.append(button);
    index.append(item);
    return { button, title, result };
  });

  for (const year of years) {
    const label = document.createElement('label');
    label.className = 'sources-choice';
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'year';
    input.value = year;
    const text = document.createElement('span');
    text.textContent = year;
    label.append(input, text);
    $('#source-years').append(label);
  }

  const evidenceRows = claims.map((claim, i) => {
    const row = document.createElement('div');
    row.className = 'sources-claim';
    const label = document.createElement('label');
    const select = document.createElement('select');
    select.id = label.htmlFor = 'claim-' + (i + 1);
    const result = document.createElement('div');
    result.id = select.id + '-feedback';
    result.className = 'sources-mark';
    const verdict = document.createElement('p');
    verdict.className = 'sources-verdict';
    const note = document.createElement('p');
    const options = Object.keys(evidenceOptions).map(value => new Option('', value));
    select.append(...options);
    result.append(verdict, note);
    row.append(label, select, result);
    $('#evidence-claims').append(row);
    return { label, select, result, verdict, note, options };
  });

  function renderCard() {
    const card = timeline[active];
    const state = timelineState[active];
    sourceKind.textContent = L(card.kind);
    sourceTitle.textContent = L(card.title);
    $('#source-before').textContent = L(card.before);
    $('#source-actor').textContent = L(card.actor);
    $('#source-after').textContent = L(card.after);
    for (const input of $$('input', timelineForm)) input.checked = input.value === state[input.name];
    sourceLink.href = card.reference;
    const atLastCard = active === timeline.length - 1;
    nextCard.hidden = nextCardIndex() < 0;
    nextCard.textContent = L(atLastCard ? copy.returnCard : copy.nextCard);
    finishTimeline.hidden = !atLastCard;
    timelineResult.hidden = !state.checked;
    if (state.checked) {
      const year = state.year === card.year;
      const type = state.institution === card.type;
      timelineResult.dataset.correct = String(year && type);
      $('#timeline-result-score').textContent = Lab.fmt(copy.timelineResult, {
        year: L(year ? copy.right : copy.revise), type: L(type ? copy.right : copy.revise)
      });
      $('#timeline-result-note').textContent = L(card.note);
    }
    setNotice(timelineNotice, timelineMessage);
  }

  function renderTimelineScore() {
    let points = 0;
    let checked = 0;
    cardButtons.forEach(({ button, title, result }, i) => {
      button.setAttribute('aria-current', String(i === active));
      title.textContent = L(timeline[i].title);
      const state = timelineState[i];
      result.hidden = !state.checked;
      if (state.checked) {
        const score = scoreCard(timeline[i], state);
        points += score;
        checked++;
        result.textContent = score + '/2';
        result.setAttribute('aria-label', Lab.fmt(copy.cardScore, { points: score }));
      }
    });
    $('#timeline-score').textContent = Lab.fmt(copy.timelineScore, {
      points, total: timeline.length * 2, checked, cards: timeline.length
    });
    for (const { i, item, name } of placements) {
      const state = timelineState[i];
      const matched = state.checked && scoreCard(timeline[i], state) === 2;
      item.classList.toggle('matched', matched);
      const text = L(matched ? timeline[i].title : copy.openYear);
      if (name.textContent !== text) name.textContent = text;
    }
  }

  function stopReading() {
    if (!reading) return;
    speechRun++;
    reading = false;
    readButton.textContent = L(copy.read);
    Lab.stopSpeech();
  }

  function openCard(i) {
    stopReading();
    active = i;
    timelineMessage = null;
    renderCard();
    renderTimelineScore();
    sourceTitle.focus();
  }

  nextCard.addEventListener('click', () => {
    const next = nextCardIndex();
    if (next >= 0) openCard(next);
  });
  $('#timeline-reset').addEventListener('click', () => {
    timelineState.forEach(state => Object.assign(state, { year: '', institution: '', checked: false }));
    openCard(0);
    timelineMessage = copy.timelineReset;
    setNotice(timelineNotice, timelineMessage);
  });
  timelineForm.addEventListener('change', event => {
    const state = timelineState[active];
    state[event.target.name] = event.target.value;
    timelineMessage = state.checked || timelineMessage === copy.timelineEdited ? copy.timelineEdited : null;
    state.checked = false;
    renderCard();
    renderTimelineScore();
  });
  timelineForm.addEventListener('submit', event => {
    event.preventDefault();
    const state = timelineState[active];
    const missing = !state.year ? 'year' : !state.institution ? 'institution' : '';
    if (missing) {
      timelineMessage = missing === 'year' ? copy.missingYear : copy.missingType;
      setNotice(timelineNotice, timelineMessage);
      $(`input[name="${missing}"]`, timelineForm).focus();
      return;
    }
    state.checked = true;
    timelineMessage = null;
    renderCard();
    renderTimelineScore();
  });

  readButton.addEventListener('click', () => {
    if (reading) {
      stopReading();
      return;
    }
    const run = ++speechRun;
    const lang = Lab.lang;
    const parts = [sourceKind, sourceTitle, sourceExcerpt].flatMap(el => Lab.readUnits(el)?.parts || []);
    reading = true;
    readButton.textContent = L(copy.stop);
    const play = index => {
      if (speechRun !== run) return;
      if (index === parts.length) {
        stopReading();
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
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') stopReading();
  });

  function renderEvidence() {
    let points = 0;
    evidenceRows.forEach(({ label, select, result, verdict, note, options }, i) => {
      const claim = claims[i];
      label.textContent = L(claim.text);
      options.forEach(option => { option.text = L(evidenceOptions[option.value]); });
      result.hidden = !evidenceChecked;
      if (!evidenceChecked) {
        select.removeAttribute('aria-describedby');
        return;
      }
      const correct = select.value === claim.answer;
      points += Number(correct);
      result.dataset.correct = String(correct);
      select.setAttribute('aria-describedby', result.id);
      verdict.textContent = correct ? L(copy.evidenceRight)
        : Lab.fmt(copy.evidenceRevise, { answer: L(evidenceOptions[claim.answer]) });
      note.textContent = L(claim.note);
    });
    setNotice(evidenceNotice, evidenceMessage);
    evidenceScore.hidden = !evidenceChecked;
    evidenceScore.textContent = Lab.fmt(copy.evidenceScore, { points, total: claims.length });
  }

  evidenceForm.addEventListener('change', () => {
    evidenceMessage = evidenceChecked || evidenceMessage === copy.evidenceEdited ? copy.evidenceEdited : null;
    evidenceChecked = false;
    renderEvidence();
  });
  evidenceForm.addEventListener('submit', event => {
    event.preventDefault();
    const missing = evidenceRows.find(({ select }) => !select.value);
    if (missing) {
      evidenceMessage = copy.missingClaim;
      setNotice(evidenceNotice, evidenceMessage);
      missing.select.focus();
      return;
    }
    evidenceMessage = null;
    evidenceChecked = true;
    renderEvidence();
  });
  $('#evidence-reset').addEventListener('click', () => {
    evidenceForm.reset();
    evidenceMessage = copy.evidenceReset;
    evidenceChecked = false;
    renderEvidence();
    evidenceRows[0].select.focus();
  });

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
  quizNext.setAttribute('aria-describedby', 'quiz-explanation');
  $('.opts', quiz).setAttribute('role', 'group');
  $('.opts', quiz).setAttribute('aria-labelledby', question.id);
  quiz.addEventListener('click', event => {
    if (event.target.closest('.opt')) quizNext.focus();
    if (event.target === quizNext) question.focus();
  });

  const crumb = $('.lab-nav .crumb');
  const currentCrumb = $('.t', crumb) || document.createElement('span');
  currentCrumb.className = 't';
  currentCrumb.setAttribute('aria-current', 'page');
  if (!currentCrumb.isConnected) crumb.append(currentCrumb);

  Lab.onLang(lang => {
    stopReading();
    readButton.textContent = L(copy.read);
    const photo = $('.sources-photo img');
    photo.alt = lang === 'zh' ? photo.dataset.altZh : photo.dataset.altEn;
    currentCrumb.textContent = '/ ' + L(copy.title);
    document.title = L(copy.title) + ' · ' + L(Lab.UI.home);
    $('.lab-nav .home').setAttribute('aria-label', L(Lab.UI.home));
    $('.lab-footer > p').textContent = L(copy.footer);
    for (const [element, label] of [[$('.lab-theme'), L(Lab.UI.theme)], [$('.lab-voice'), L(copy.voice)]]) {
      element.title = label;
      element.setAttribute('aria-label', label);
    }
    renderCard();
    renderTimelineScore();
    renderEvidence();
    // Shared pinyin also watches the page as it changes. Annotate this synchronous render for collection.
    window.LabPinyin?.annotate(document.body);
  });

  const langs = ['en', 'zh'];
  const lines = phrases => langs.flatMap(lang => phrases.map(text => [text[lang], lang]));
  const fill = (text, lang, values) => Object.entries(values)
    .reduce((result, [token, value]) => result.replace('{' + token + '}', value), text[lang]);

  // Also collect controls, closed disclosures, all the activity states and the spoken card sequence.
  Lab.readAll(() => {
    const staticRows = $$('[data-zh]')
      .flatMap(el => [[el.dataset.en, 'en'], [el.dataset.zh, 'zh']]);
    const templates = [copy.timelineScore, copy.timelineResult, copy.cardScore, copy.evidenceScore, copy.evidenceRevise];
    const phrases = Object.values(copy).filter(text => !templates.includes(text));
    const cards = timeline.flatMap(card => [card.kind, card.title, card.note,
      pair(card.before.en + card.actor.en + card.after.en, card.before.zh + card.actor.zh + card.after.zh)]);
    const claimTexts = claims.flatMap(claim => [claim.text, claim.note]);
    return [
      ...staticRows, ...lines([...phrases, ...cards, ...claimTexts, ...Object.values(evidenceOptions), ...Object.values(labels)]),
      ...langs.flatMap(lang => [
        ...years.map(year => [year, lang]),
        ...timeline.flatMap(card => [copy.openYear, card.title].map(title => [card.year + ' ' + title[lang], lang])),
        ...Array.from({ length: timeline.length + 1 }, (_, checked) =>
          Array.from({ length: checked * 2 + 1 }, (_, points) =>
            [fill(copy.timelineScore, lang, { points, total: timeline.length * 2, checked, cards: timeline.length }), lang]
          )
        ).flat(),
        ...[copy.right, copy.revise].flatMap(year => [copy.right, copy.revise].map(type =>
          [fill(copy.timelineResult, lang, { year: year[lang], type: type[lang] }), lang])),
        ...[0, 1, 2].flatMap(points => [[points + '/2', lang], [fill(copy.cardScore, lang, { points }), lang]]),
        ...Array.from({ length: claims.length + 1 }, (_, points) =>
          [fill(copy.evidenceScore, lang, { points, total: claims.length }), lang]),
        ...Object.values(evidenceOptions).slice(1).map(answer => [fill(copy.evidenceRevise, lang, { answer: answer[lang] }), lang])
      ])
    ];
  });
  if (Lab.collectAll && Lab.registerPool) {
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
  }
})();
