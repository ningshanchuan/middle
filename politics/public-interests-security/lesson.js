(() => {
  'use strict';
  const { $, $$, L, fmt } = Lab;
  const text = (en, zh) => ({ en, zh });
  const labels = {
    scope: text('Scale of impact', '影响范围'),
    domain: text('Area of safety or security', '涉及的安全领域'),
    evidence: text('Evidence', '核实依据'),
    action: text('Proportionate response', '应对是否恰当'),
    role: text('Role clarity', '责任分工'),
  };
  const scope = [
    text('Personal interest', '个人利益'),
    text('Local public interest', '地方公共利益'),
    text('National interest', '国家利益'),
  ];
  const domains = [
    text('Public safety', '公共安全'),
    text('Grain security', '粮食安全'),
    text('Ecological security', '生态安全'),
    text('Online safety and privacy', '网络安全与个人信息保护'),
    text('National defense', '国防'),
  ];
  const cases = [
    {
      short: text('Flooded road', '道路积水'),
      title: text('Is the flooded road open?', '积水路段恢复通行了吗？'),
      story: text('After heavy rain, a road along the river in a town in China has been closed. A cropped screenshot appears in a neighborhood chat.',
        '一场暴雨后，中国某镇的一段沿河道路因积水封闭。社区群里出现了一张裁剪过的截图。'),
      message: text('“The riverside road is open again. Pass this on.”', '“沿河路恢复通行了，快转发。”'),
      clue: text('The screenshot gives no date or source. You can reach your destination without using that road.',
        '截图上没有日期，也看不出是谁发布的。你可以绕开这段路，到达目的地。'),
      choices: {
        scope,
        domain: [domains[0], domains[2], domains[4]],
        evidence: [
          text('A repost of the same screenshot', '同一张截图的转发'),
          text('A current local road notice', '当地最新的道路通行公告'),
          text('A forecast for another town', '另一个镇的天气预报'),
        ],
        action: [
          text('Avoid the flooded road', '避开积水路段，走安全路线'),
          text('Share the screenshot immediately', '立刻转发截图'),
          text('Walk up to test the water', '走过去试试水有多深'),
        ],
        role: [
          text('People in the group chat', '群聊里的网友'),
          text('A national grain office', '国家粮食主管部门'),
          text('Local transport authorities', '当地交通管理部门'),
        ],
      },
      answer: { scope: 1, domain: 0, evidence: 1, action: 0, role: 2 },
      why: {
        scope: text('The closure affects people using one town’s roads.', '封路影响的是本镇这段道路的使用者。'),
        domain: text('Floodwater puts people using the road at risk.', '积水威胁道路使用者的人身安全。'),
        evidence: text('Look for the issuing authority, the exact road section, and the time of the latest update.', '核对发布单位、具体路段和最新更新时间。'),
        action: text('Stay out of floodwater and respect barricades. Follow current local emergency instructions.', '不要进入积水，也不要绕过路障。按当地最新的应急指引行动。'),
        role: text('Local transport authorities manage the closure and announce when this road can reopen.', '当地交通管理部门负责这段路的通行管理，并发布恢复通行的信息。'),
      },
    },
    {
      short: text('Grain deliveries', '粮食运输'),
      title: text('How widespread are the disruptions to grain deliveries?', '粮食运输受影响的范围有多大？'),
      story: text('Storms interrupt major grain deliveries in several provinces. The national grain authority issues a bulletin on the supply risk.',
        '暴雨使多个省份的主要粮食运输受到影响。国家粮食主管部门发布了保供通报。'),
      message: text('The bulletin lists affected provinces, names temporary routes, and says when the next update is due.',
        '通报列出了受影响的省份、临时运输路线和下一次更新时间。'),
      clue: text('One shop is already out of rice. You want to know how the wider delivery network is doing.',
        '一家商店的大米已经卖完了。你想了解整个运输网络的情况。'),
      choices: {
        scope,
        domain: [domains[2], domains[3], domains[1]],
        evidence: [
          text('The current supply bulletin', '最新的粮食保供通报'),
          text('A photo of one empty shelf', '一张空货架的照片'),
          text('A countdown in a shopping ad', '购物广告里的倒计时'),
        ],
        action: [
          text('Buy as much rice as possible', '尽可能多买大米'),
          text('Claim rice ran out nationwide', '宣称全国各地的大米都卖完了'),
          text('Buy what you need', '按需购买'),
        ],
        role: [
          text('Grain and reserve authorities', '粮食和储备主管部门'),
          text('A shop’s customers', '一家商店的顾客'),
          text('The weather bureau acting alone', '由气象部门单独负责'),
        ],
      },
      answer: { scope: 2, domain: 2, evidence: 0, action: 2, role: 0 },
      why: {
        scope: text('Major grain routes in several provinces are affected. The bulletin is about keeping grain available nationwide, which is a national interest.', '多个省份的主要粮食运输路线受影响。保供通报说明，维持全国粮食供应是这件事涉及的国家利益。'),
        domain: text('Grain security includes keeping staple grains available when deliveries are disrupted.', '粮食安全包括在运输受阻时仍能保障口粮供应。'),
        evidence: text('A current bulletin covers multiple places. One empty shelf only shows that one shop ran out.', '最新通报涵盖多地情况。一家店的空货架只能说明这家店暂时缺货。'),
        action: text('Ordinary purchases and current updates match what the bulletin says. The bulletin gives no reason for households to stockpile.', '根据通报按需购买、关注进展即可。通报没有显示家庭需要囤积粮食。'),
        role: text('Grain and reserve authorities coordinate with local governments and suppliers. Customers can follow updates and buy what they need.', '粮食和储备主管部门会同地方政府和供应企业做好保供。顾客可以关注通报、按需购买。'),
      },
    },
    {
      short: text('Wetland report', '湿地异常'),
      title: text('What happened at the wetland?', '湿地发生了什么？'),
      story: text('Visitors see several dead fish along one stretch of a town’s public wetland. A post blames a nearby business.',
        '游客在镇上一处公共湿地的局部水域发现了几条死鱼。网上有人指责附近一家企业。'),
      message: text('The local ecology and environment bureau says it is testing the water. The cause is still unknown.',
        '当地生态环境部门通报，正在检测水质，原因尚未查明。'),
      clue: text('You can see the affected area from a public path. There are no test results yet.',
        '站在公共步道上可以看到异常水域。目前还没有检测结果。'),
      choices: {
        scope,
        domain: [domains[4], domains[2], domains[1]],
        evidence: [
          text('The most popular comment', '点赞最多的评论'),
          text('The bureau’s test results', '生态环境部门的检测结果'),
          text('A photo from a different wetland', '另一处湿地的照片'),
        ],
        action: [
          text('Name the business as responsible', '公开认定这家企业应负责'),
          text('Go into the water to collect a fish', '下水捞一条鱼来检查'),
          text('Stay clear and await updates', '避开异常水域，等候通报'),
        ],
        role: [
          text('The local ecology bureau', '当地生态环境部门'),
          text('The visitors’ chat group', '游客的聊天群'),
          text('The local library', '当地公共图书馆'),
        ],
      },
      answer: { scope: 1, domain: 1, evidence: 1, action: 2, role: 0 },
      why: {
        scope: text('The evidence shows an issue at one local public wetland. Its wider impact is unknown.', '证据显示一处地方公共湿地出现异常，影响是否扩大还不清楚。'),
        domain: text('The condition of the water and wildlife is an ecological concern.', '水质和野生动物的状况都关系到生态环境。'),
        evidence: text('A report from the team testing this site can help establish the cause. A popular post cannot establish who is responsible.', '负责现场检测的部门发布的结果可以帮助查明原因。帖子再热门，也不能证明谁应当负责。'),
        action: text('Keep away from the affected area, follow official notices, and wait for verified findings before sharing any claim about the cause.', '远离异常水域，遵守现场指引。等原因得到核实后，再转发相关结论。'),
        role: text('The local ecology and environment bureau is coordinating the investigation in this case.', '这个案例中，由当地生态环境部门协调调查。'),
      },
    },
    {
      short: text('Chat message', '群聊消息'),
      title: text('A link asks for your library password', '一条链接要求输入图书馆账号密码'),
      story: text('A message forwarded to you says your personal library account will be suspended. You were not expecting a notice.',
        '有人转来一条消息，说你的个人图书馆账号将被停用。你此前没有收到相关通知。'),
      message: text('“Keep your account active. Follow this link and enter your password today.”', '“如需保留账号，请今天点链接输入密码。”'),
      clue: text('The message is the only evidence you have. You already know the address of the library’s official site.',
        '你目前只看到这一条消息。你知道图书馆官网的地址。'),
      choices: {
        scope,
        domain: [domains[1], domains[0], domains[3]],
        evidence: [
          text('The library’s known official site', '你已经知道的图书馆官网'),
          text('The page linked in the message', '消息里链接的页面'),
          text('An account using the library logo', '使用图书馆标志的账号'),
        ],
        action: [
          text('Open the link to see what happens', '点开链接看看'),
          text('Avoid the link and get help', '不点链接，请可信的成年人帮忙'),
          text('Forward the link to more people', '把链接转给更多人'),
        ],
        role: [
          text('The weather bureau', '气象部门'),
          text('The library’s account support', '图书馆的账号服务人员'),
          text('Anyone who forwarded the link', '转发过链接的人'),
        ],
      },
      answer: { scope: 0, domain: 2, evidence: 0, action: 1, role: 1 },
      why: {
        scope: text('The message makes a claim about one personal account. It gives you no evidence of a wider outage.', '消息只提到一个个人账号，没有证据表明图书馆的账号系统普遍出现问题。'),
        domain: text('This case involves a password and protection of personal information online.', '这个案例涉及账号密码和网上个人信息保护。'),
        evidence: text('Open the known official site yourself, or use contact information you already know is genuine.', '自行打开已知的官网，或通过你已经确认可靠的联系方式核实。'),
        action: text('Keep your password private. Avoid the link and ask a trusted adult to help verify or report the message.', '保护好密码，不点可疑链接。请可信的成年人帮忙核实或举报这条消息。'),
        role: text('The library’s account support can check the account. A trusted adult can help reach them through a known channel.', '图书馆的账号服务人员可以核查账号。可信的成年人可以帮你通过可靠渠道联系他们。'),
      },
    },
  ];

  const questions = [
    {
      q: text('One shop runs out of rice for an afternoon. What can you conclude?', '一家商店的大米一个下午都缺货。有什么结论可以成立？'),
      options: [
        text('This shop was out of rice for a time', '这家店暂时没有大米可卖'),
        text('All nearby towns ran out of rice', '周边各镇的大米都卖完了'),
        text('The national grain reserves ran out', '国家粮食储备已耗尽'),
        text('All deliveries stopped nationwide', '全国的粮食运输都已停止'),
      ],
      answer: 0,
      explain: text('The observation is about that shop. Compare timely information from several places before making a wider claim.',
        '观察只涉及这一家店。要判断更大范围的情况，需要核对多地的最新信息。'),
    },
    {
      q: text('What is the stated purpose of China’s holistic approach to national security?', '总体国家安全观以什么为宗旨？'),
      options: [text('Economic security', '经济安全'), text('Political security', '政治安全'),
        text('People’s security', '人民安全'), text('Cultural security', '文化安全')],
      answer: 2,
      explain: text('People’s security is the purpose. Political security is at the core, and economic security is the foundation.',
        '总体国家安全观以人民安全为宗旨，以政治安全为根本，以经济安全为基础。'),
    },
    {
      q: text('Water testing finds pollution affecting fish in a public wetland. Which area is most directly involved?', '水质检测发现公共湿地受到污染，鱼类受到影响。最直接涉及哪个领域？'),
      options: [text('Military security', '军事安全'), text('Ecological security', '生态安全'),
        text('Cultural security', '文化安全'), text('Grain security', '粮食安全')],
      answer: 1,
      explain: text('Water quality and wildlife are ecological concerns. The scale and severity of the effects help determine how widely people or places are affected.',
        '水质和野生动物的状况属于生态问题。还要结合影响的范围和程度，判断哪些人或地区受到影响。'),
    },
    {
      q: text('Which is a central purpose of China’s national defense under its National Defense Law?', '按照中国《国防法》，下列哪一项属于国防的主要目的？'),
      options: [
        text('Deciding how long the local library stays open', '决定地方图书馆的开放时间'),
        text('Setting the price of rice in each store', '给每家商店的大米定价'),
        text('Issuing ordinary local weather forecasts', '发布日常天气预报'),
        text('Protecting sovereignty, unity, and territorial integrity', '保卫国家主权、统一和领土完整'),
      ],
      answer: 3,
      explain: text('The law sets out defense purposes such as protecting sovereignty and territorial integrity. Public services like everyday forecasts are handled by other institutions.',
        '《国防法》明确了保卫国家主权、领土完整等国防目的。日常天气预报等公共服务由相应的机构负责。'),
    },
    {
      q: text('An undated screenshot says a flooded road has reopened. What is the best next step?', '一张没有日期的截图说积水路段已经开放。接下来怎么做合适？'),
      options: [
        text('Check the current local notice for that road', '核对当地针对该路段发布的最新通知'),
        text('Trust the post if it has enough likes', '点赞多就相信'),
        text('Go to the flooded stretch to test it', '到积水路段试着走过去'),
        text('Forward the screenshot as an update', '把截图当最新消息转发'),
      ],
      answer: 0,
      explain: text('Check the issuing authority, location, and time, and follow current directions. Stay clear of flooded roads and respect barricades.',
        '核对发布单位、地点和时间，并按最新指引行动。远离积水道路，不要绕过路障。'),
    },
    {
      q: text('An unexpected message asks for a password. Which action protects your account?', '一条意外收到的消息索要密码。哪种做法能保护账号？'),
      options: [
        text('Give the password if the message shows a familiar logo', '看到熟悉的标志就提供密码'),
        text('Ask the sender to recommend another link', '让发消息的人再提供一条链接'),
        text('Check through an official site you already know', '通过你已知的官网核实'),
        text('Share the message so other people can try it', '把消息转发给别人试一试'),
      ],
      answer: 2,
      explain: text('Verify through a known official channel. Keep passwords private and ask a trusted adult for help if you are unsure.',
        '通过已知可靠的官方渠道核实。不要泄露密码，不确定时请可信的成年人帮忙。'),
    },
    {
      q: text('A grain warehouse is full, but the usual road to town is closed. What would help grain reach the town?', '粮库里有粮，但通往城镇的常用路线中断了。哪项措施有助于把粮食运到城镇？'),
      options: [
        text('Add more grain to the same warehouse', '往同一个粮库再多存一些粮'),
        text('Use an open alternate route', '改用畅通的备用路线'),
        text('Post a picture of the warehouse', '发布一张粮库的照片'),
        text('Leave every delivery waiting at the warehouse', '让所有送粮车辆继续在粮库等候'),
      ],
      answer: 1,
      explain: text('An open alternate route addresses the immediate transport problem. Grain reserves help when more supply is needed.',
        '畅通的备用路线能解决眼前的运输问题。粮食储备在需要增加供应时可以发挥作用。'),
    },
    {
      q: text('An official Beijing page shows the date and theme of a national security campaign. What can it verify?', '北京政府网页列出了国家安全教育宣传活动的日期和主题。它能核实什么？'),
      options: [
        text('Whether a riverside road is open now', '沿河路现在是否通行'),
        text('The current grain supply in every province', '各省当前的粮食供应情况'),
        text('The cause of pollution at another town’s wetland', '另一个镇的湿地污染原因'),
        text('Who published the campaign materials and when', '宣传资料是谁在什么时候发布的'),
      ],
      answer: 3,
      explain: text('This Beijing page confirms details about this particular campaign. Check a current source responsible for the specific situation you are investigating.',
        '这份网页能核实北京这次宣传活动的信息。核实具体情况时，应找主管机构发布的最新信息。'),
    },
  ];

  const copy = {
    placeholder: text('Choose an answer', '请选择'),
    open: text('To check', '待核对'),
    submitted: text('{score} / 5 points', '得分 {score} / 5'),
    tally: text('{done} of 4 cases checked', '已核对 {done} / 4 个案例'),
    rubric: text('{score} / {max} points', '得分 {score} / {max}'),
    missing: text('Choose an answer in each field before checking.', '请完成所有选择，再核对答案。'),
    changed: text('Choices changed. Check them again to update your score.', '选项已修改。请重新核对，更新得分。'),
    reset: text('All cases have been reset.', '所有案例已重置。'),
    reviewed: text('Your case score is {score} out of 5', '本案例得分：{score} / 5'),
    correct: text('{criterion} · Correct', '{criterion} · 正确'),
    revise: text('{criterion} · Try again', '{criterion} · 请再想一想'),
    better: text('A good choice is {choice}.', '合适的选项是“{choice}”。'),
    voice: text('Read-aloud voice', '朗读声音'),
    subject: text('Civics', '道德与法治'),
    description: text('Sort four civic cases, check sources, and connect everyday choices to China’s approach to national security.',
      '研判四个公共生活案例，练习核实来源，理解日常选择与总体国家安全观之间的联系。'),
  };

  const fields = Object.keys(labels);
  const caseList = $('#case-list');
  const form = $('#case-form');
  const title = $('#case-title');
  const story = $('#case-story');
  const message = $('#case-message');
  const clue = $('#case-clue');
  const tally = $('#case-tally');
  const scores = $('#case-scores');
  const status = $('#case-status');
  const results = $('#case-results');
  const resultTitle = $('#results-title');
  const resultList = $('#result-list');
  const nextCase = $('#next-case');
  const toFramework = $('#to-framework');
  const quiz = $('#security-quiz');
  const selects = Object.fromEntries(fields.map(field => [field, form.elements.namedItem(field)]));
  const make = (tag, value) => Object.assign(document.createElement(tag), { textContent: value || '' });
  const fresh = () => cases.map(() => ({ values: {}, checked: false }));
  let state = fresh();
  let active = 0;
  let notice = null;
  let nextIndex = -1;

  const caseButtons = cases.map((_, index) => {
    const item = make('li');
    const button = make('button');
    const name = make('strong');
    const badge = make('small');
    button.type = 'button';
    button.className = 'btn';
    button.setAttribute('aria-controls', 'active-case');
    button.append(name, badge);
    button.addEventListener('click', () => openCase(index));
    item.append(button);
    caseList.append(item);
    return { button, name, badge };
  });

  function setNotice(value) {
    notice = value;
    status.textContent = L(value);
  }

  function isRight(index, field) {
    return state[index].values[field] === cases[index].answer[field];
  }

  function renderScores() {
    const checked = state.reduce((count, item) => count + Number(item.checked), 0);
    tally.textContent = fmt(copy.tally, { done: checked });
    caseButtons.forEach(({ button, name, badge }, index) => {
      const points = fields.filter(field => isRight(index, field)).length;
      button.setAttribute('aria-current', String(index === active));
      name.textContent = L(cases[index].short);
      badge.textContent = state[index].checked ? fmt(copy.submitted, { score: points }) : L(copy.open);
    });
    scores.replaceChildren(...fields.map(field => {
      const score = state.filter((item, index) => item.checked && isRight(index, field)).length;
      const row = make('div');
      row.append(make('dt', L(labels[field])), make('dd', fmt(copy.rubric, { score, max: cases.length })));
      return row;
    }));
  }

  function resultItem(file, field, correct) {
    const item = make('li');
    const heading = make('p');
    heading.append(make('strong', fmt(correct ? copy.correct : copy.revise, { criterion: L(labels[field]) })));
    item.classList.toggle('revise', !correct);
    item.append(heading, ' ');
    if (!correct) {
      const choice = L(file.choices[field][file.answer[field]]);
      item.append(make('p', fmt(copy.better, { choice })), ' ');
    }
    item.append(make('p', L(file.why[field])));
    return item;
  }

  function renderResults() {
    results.hidden = !state[active].checked;
    if (results.hidden) return;
    const file = cases[active];
    const points = fields.filter(field => isRight(active, field)).length;
    resultTitle.textContent = fmt(copy.reviewed, { score: points });
    resultList.replaceChildren(...fields.map(field => resultItem(file, field, isRight(active, field))));
    nextIndex = -1;
    for (let offset = 1; offset < cases.length; offset++) {
      const index = (active + offset) % cases.length;
      if (!state[index].checked) {
        nextIndex = index;
        break;
      }
    }
    nextCase.hidden = nextIndex === -1;
    toFramework.hidden = !nextCase.hidden;
  }

  function renderCase() {
    const file = cases[active];
    const { values } = state[active];
    title.textContent = L(file.title);
    story.textContent = L(file.story);
    message.textContent = L(file.message);
    clue.textContent = L(file.clue);
    for (const field of fields) {
      const select = selects[field];
      const empty = new Option(L(copy.placeholder), '');
      select.replaceChildren(empty, ...file.choices[field].map((option, i) => new Option(L(option), String(i))));
      select.value = values[field] ?? '';
      markMissing(select, notice === copy.missing && select.value === '');
    }
    setNotice(notice);
    renderScores();
    renderResults();
  }

  function openCase(index) {
    Lab.stopSpeech();
    active = index;
    notice = null;
    renderCase();
    title.focus();
  }

  function markMissing(select, invalid) {
    if (invalid) {
      select.setAttribute('aria-invalid', 'true');
      select.setAttribute('aria-describedby', 'case-status');
    } else {
      select.removeAttribute('aria-invalid');
      select.removeAttribute('aria-describedby');
    }
  }

  form.addEventListener('change', ({ target }) => {
    const item = state[active];
    item.values[target.name] = target.value === '' ? undefined : Number(target.value);
    markMissing(target, notice === copy.missing && target.value === '');
    if (notice === copy.missing && fields.every(field => selects[field].value !== '')) setNotice(null);
    if (item.checked) {
      item.checked = false;
      setNotice(copy.changed);
      renderScores();
      renderResults();
    }
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    const missing = fields.filter(field => selects[field].value === '');
    if (missing.length) {
      missing.forEach(field => markMissing(selects[field], true));
      setNotice(copy.missing);
      selects[missing[0]].focus();
      return;
    }
    const item = state[active];
    for (const field of fields) item.values[field] = Number(selects[field].value);
    item.checked = true;
    setNotice(null);
    renderScores();
    renderResults();
    resultTitle.focus();
  });

  $('#reset-cases').addEventListener('click', () => {
    state = fresh();
    openCase(0);
    setNotice(copy.reset);
  });
  nextCase.addEventListener('click', () => openCase(nextIndex));

  function readParts(element) {
    const units = Lab.readUnits(element);
    if (units) return units.parts;
    const clone = element.cloneNode(true);
    $$('rt, rp', clone).forEach(pinyin => pinyin.remove());
    return [clone.textContent];
  }

  function read(elements) {
    Lab.stopSpeech();
    const lang = Lab.lang;
    const parts = elements.flatMap(readParts);
    const play = index => {
      if (index < parts.length && lang === Lab.lang) {
        Lab.speak(parts[index], { lang, inner: true, onend: completed => { if (completed) play(index + 1); } });
      }
    };
    play(0);
  }
  $('#read-case').addEventListener('click', () => read([title, story, message, clue]));
  $('#read-results').addEventListener('click', () => read([resultTitle, ...$$('li p', resultList)]));

  Lab.quiz(quiz, questions, { count: questions.length, pool: questions });
  const qtext = $('.qtext', quiz);
  const feedback = $('.feedback', quiz);
  const explanation = $('.explain', quiz);
  const quizNext = $('.qnext', quiz);
  qtext.tabIndex = -1;
  qtext.id = 'security-question';
  feedback.id = 'security-answer';
  explanation.id = 'security-explanation';
  feedback.setAttribute('role', 'status');
  const options = $('.opts', quiz);
  options.setAttribute('role', 'group');
  options.setAttribute('aria-labelledby', qtext.id);
  quizNext.setAttribute('aria-describedby', `${feedback.id} ${explanation.id}`);

  function refreshQuizFeedback() {
    feedback.style.color = feedback.textContent === L(Lab.UI.right)
      ? 'var(--security-success)' : 'var(--security-revise)';
  }
  quiz.addEventListener('click', event => {
    if (event.target.closest('.opt')) {
      Lab.stopSpeech();
      refreshQuizFeedback();
      quizNext.focus();
    }
    if (event.target.closest('.qnext')) {
      Lab.stopSpeech();
      qtext.focus();
    }
  });
  $('#read-quiz').addEventListener('click', () => {
    const completion = $('span[data-noread]', qtext);
    read(feedback.textContent ? [feedback, explanation] : [completion || qtext, ...$$('.opt', quiz)]);
  });

  Lab.ready(() => {
    const footer = $('.lab-footer');
    footer.replaceChildren($('#security-footer-links').content.cloneNode(true));
    const subject = $('.lab-nav .crumb a span');
    subject.dataset.en = copy.subject.en;
    subject.dataset.zh = copy.subject.zh;
    Lab.translate(footer);
    Lab.translate($('.lab-nav'));
  });

  Lab.onLang(() => {
    const photo = $('.security-hero-photo img');
    if (!photo.dataset.altEn) photo.dataset.altEn = photo.alt;
    photo.alt = L(text(photo.dataset.altEn, photo.dataset.altZh));
    $('meta[name="description"]').content = L(copy.description);
    for (const [selector, label] of [
      ['.lab-nav .home', Lab.UI.home],
      ['.lab-nav .crumb a', copy.subject],
      ['.lab-nav .lab-voice', copy.voice],
      ['.lab-nav .lab-theme', Lab.UI.theme],
    ]) {
      const control = $(selector);
      if (!control) continue;
      control.title = L(label);
      control.setAttribute('aria-label', L(label));
    }
    $$('.lab-lang button').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang));
    });
    renderCase();
    refreshQuizFeedback();
  });

  Lab.readAll(() => {
    const staticUnits = $$(
      '.security-skip, .lab-nav [data-zh], .security-hero [data-zh], .security-hero img, main [data-zh], .lab-footer [data-zh]',
    ).flatMap(node => node.tagName === 'IMG' ? [node.alt] : readParts(node));
    const caseUnits = cases.flatMap(file => [
      ...[file.short, file.title, file.story, file.message, file.clue].map(L),
      ...fields.flatMap(field => [
        ...file.choices[field].map(L),
        ...[true, false].flatMap(correct => {
          const item = resultItem(file, field, correct);
          return [item, ...item.children].flatMap(readParts);
        }),
      ]),
    ]);
    const rubricUnits = fields.map(field => L(labels[field]));
    const scores = Array.from({ length: fields.length + 1 }, (_, score) => [
      fmt(copy.reviewed, { score }),
      fmt(copy.submitted, { score }),
    ]).flat();
    const tallies = Array.from({ length: cases.length + 1 }, (_, done) => [
      fmt(copy.tally, { done }),
      fmt(copy.rubric, { score: done, max: cases.length }),
    ]).flat();
    return [...staticUnits, ...caseUnits, ...rubricUnits, ...scores, ...tallies,
      ...[copy.placeholder, copy.open, copy.missing, copy.changed, copy.reset, copy.voice, Lab.UI.theme].map(L),
    ].map(value => [value, Lab.lang]);
  });

  const quizUnits = () => [
    ...questions.flatMap(question => [
      L(question.q), ...question.options.map(L), L(question.explain),
      L(Lab.UI.wrong) + L(question.options[question.answer]),
    ]),
    ...Array.from({ length: questions.length }, (_, i) =>
      fmt(Lab.UI.q, { n: i + 1, t: questions.length })),
    ...Array.from({ length: questions.length + 1 }, (_, s) =>
      fmt(Lab.UI.done, { s, t: questions.length })),
    ...[Lab.UI.right, Lab.UI.nextQ, Lab.UI.again].map(L),
  ].flatMap(value => readParts(make('p', value)).map(part => [part, Lab.lang]));
  if (Lab.collectAll && Lab.registerPool) Lab.registerPool(quizUnits);
  else Lab.readAll(quizUnits);
})();
