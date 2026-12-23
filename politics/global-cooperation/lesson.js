(() => {
  'use strict';

  const { $, $$, L, fmt } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const copy = {
    placeholder: pair('Choose a category', '请选择类别'),
    sorted: pair('Correct. {reason}', '分对了。{reason}'),
    misSorted: pair('Try again. {reason}', '再想一想。{reason}'),
    sortCount: pair('Correctly sorted: {n} of 6.', '已分对 {n} 张，共 6 张。'),
    sortDone: pair('All six cards are sorted. Use the same three categories in your draft.', '六张卡都分对了。起草协议时也按这三类来选条款。'),
    cap: pair('Can pledge up to {n} credits', '最多出资 {n} 个单位'),
    overCap: pair('Our pledge exceeds what we can pay this round.', '这笔出资超过了本轮能承担的上限。'),
    funds: pair('Pledged: {pledged} credits. First-year cost: {cost} credits.', '承诺出资 {pledged} 个单位。第一年需要 {cost} 个单位。'),
    coverage: pair('Planned first-year service: {towns} towns and {villages} remote villages.', '第一年计划改善 {towns} 个城镇、{villages} 个偏远村庄的供水。'),
    ready: pair('Test your draft when you’re ready.', '选好条款后，就可以检验草案。'),
    changed: pair('Draft changed. Test it again for updated responses.', '草案已修改。请重新检验，查看各方的新意见。'),
    newRound: pair('Test the previous draft under the new budget, or adjust it first.', '可以用新预算检验上一轮草案，也可以先修改再检验。'),
    reset: pair('The talks have restarted. You can sort the proposals and test a new draft.', '谈判已重新开始。可以重新给提案分类，并检验新的草案。'),
    revise: pair('Revise the draft. Check the concerns below, then test again.', '请修改草案。看看下面有哪些问题，改好后再检验。'),
    shortfall: pair('The draft is short by {amount}. Increase affordable pledges or reduce first-year costs.', '资金还差 {amount}。可以在各方承受范围内增加出资，或降低第一年的费用。'),
    accepted: pair('All four delegations accept, and the pledges cover the cost.', '四方都同意，承诺的资金也足够。'),
    support: pair('{name} accepts. {reason}', '{name}同意。{reason}'),
    concern: pair('{name} requests a change. {reason}', '{name}要求修改。{reason}'),
    compare: pair('Compare the two accepted drafts', '比较两轮通过的草案'),
    comparison: pair('Round {round} promised service to {n} communities and would leave {reserve} of its pledged credits unspent in year one.', '第 {round} 轮承诺改善 {n} 个社区的供水，第一年还会剩下 {reserve} 个已承诺的资金单位。'),
    takeaway: pair('What changed in funding, access, and reporting? Use the updated budget and each delegation’s needs to explain why.', '出资、服务范围和报告方式有哪些变化？结合新的预算和各方需要，说说为什么。'),
    readRound: pair('Read this round', '朗读当前轮次'),
    readQuiz: pair('Read the question or feedback', '朗读当前题目或反馈'),
    stop: pair('Stop reading', '停止朗读'),
    voice: pair('Read-aloud settings', '朗读设置'),
    civics: pair('Civics', '道德与法治'),
    breadcrumb: pair('Global cooperation', '国际合作'),
    grade: pair('Grade 9 spring civics, Units 1–2 (earlier edition)', '统编《道德与法治》九年级下册第一、二单元（旧版）'),
    description: pair('Negotiate a clean-water agreement in a bilingual middle-school civics lab. Compare costs, access and public reporting.', '在中英双语道德与法治课程中模拟饮水协议谈判，比较费用、服务范围和公开报告。')
  };

  const rounds = [
    {
      title: pair('Round 1 · Pool the resources', '第一轮：凑齐资金'),
      brief: pair('All four delegations, from the headwaters to the delta, must agree, and their pledges must cover the cost. Amounts are in fictional credits.', '从河源到三角洲，四国的代表团都要同意，出资也要够用，草案才能通过。金额以模拟资金单位计算。'),
      caps: [3, 3, 4, 2]
    },
    {
      title: pair('Round 2 · An emergency budget cut', '第二轮：预算临时缩减'),
      brief: pair('A flood forces Plain Country to spend on bridge repairs. Its pledge limit falls from 4 to 2 credits. Review your previous draft and revise any clauses that no longer fit the budget.', '一场洪水迫使平原国拨款修桥，出资上限从 4 个单位降到 2 个单位。检查上一轮草案，修改不符合新预算的条款。'),
      caps: [3, 3, 2, 2]
    }
  ];

  const delegations = [
    {
      name: pair('Headwater Country', '河源国'),
      need: pair('We can help fund the work if our contribution stays within our limit.', '只要出资不超过上限，我们就能参加。'),
      accepts: pair('Our contribution is affordable.', '这笔出资在我们能承担的范围内。'),
      agrees: () => true
    },
    {
      name: pair('Tributary Country', '支流国'),
      need: pair('Everyone should see separate results for towns and villages at least once a quarter.', '至少每季度公开一次结果，城镇和村庄的数据要分开列出。'),
      accepts: pair('Quarterly results let people compare how towns and villages are doing.', '季度报告把两类地区分开，便于比较供水改善情况。'),
      rejects: pair('Report by place at least every quarter so that village results stay visible.', '请至少每季度按地区公布结果，让大家看得到村庄的情况。'),
      agrees: draft => draft.reporting.local
    },
    {
      name: pair('Plain Country', '平原国'),
      need: pair('At least three towns need service in year one.', '第一年要改善至少三个城镇的供水。'),
      accepts: pair('At least three towns get service in the first year.', '第一年至少有三个城镇能改善供水。'),
      rejects: pair('Include at least three towns in the first year.', '请在第一年安排至少三个城镇。'),
      agrees: draft => draft.access.towns >= 3
    },
    {
      name: pair('Delta Country', '三角洲国'),
      need: pair('At least two remote villages need service in year one.', '第一年要改善至少两个偏远村庄的供水。'),
      accepts: pair('At least two remote villages get service in the first year.', '第一年至少有两个偏远村庄能改善供水。'),
      rejects: pair('Include at least two remote villages in the first year.', '请在第一年安排至少两个偏远村庄。'),
      agrees: draft => draft.access.villages >= 2
    }
  ];

  const clauses = {
    finance: {
      label: pair('Financing', '出资'),
      choices: [
        { name: pair('Equal pledges', '各方等额出资'), shares: [2, 2, 2, 2] },
        { name: pair('Larger shared fund', '筹集较多资金'), shares: [3, 3, 4, 2] },
        { name: pair('Lower Plain Country’s share', '调低平原国出资'), shares: [3, 3, 2, 2], round: 1 }
      ]
    },
    access: {
      label: pair('Access', '供水范围'),
      choices: [
        { name: pair('Towns first', '城镇优先'), cost: 4, towns: 4, villages: 0 },
        { name: pair('Towns and villages now', '城镇和村庄同步改善'), cost: 8, towns: 4, villages: 4 },
        { name: pair('Build in phases', '分期改善'), cost: 6, towns: 3, villages: 2 },
        { name: pair('Prioritize remote villages', '偏远村庄优先'), cost: 6, towns: 2, villages: 4 }
      ]
    },
    reporting: {
      label: pair('Reporting', '进展报告'),
      choices: [
        { name: pair('Annual basin-wide total', '每年公布全流域汇总'), cost: 1, local: false },
        { name: pair('Quarterly basin-wide total', '每季度公布全流域汇总'), cost: 2, local: false },
        { name: pair('Quarterly results by place', '每季度按地区公布'), cost: 3, local: true }
      ]
    }
  };

  const sortCards = [
    { text: pair('Pay for the project from a shared fund.', '设立共同基金支付工程费用。'), key: 'finance', reason: pair('A shared fund pays for the work.', '共同基金解决工程的钱从哪里来。') },
    { text: pair('Connect remote villages in the first phase.', '第一期就接通偏远村庄的供水。'), key: 'access', reason: pair('This picks which places get service first.', '这句话决定哪些地方先获得服务。') },
    { text: pair('Publish the service figures every quarter.', '每季度公开供水服务数据。'), key: 'reporting', reason: pair('This sets when the figures are published.', '这句话规定多久公开一次数据。') },
    { text: pair('Lower the pledge for the country hit by a flood.', '调低受灾国的出资额。'), key: 'finance', reason: pair('This changes who pays how much.', '这句话调整各方要出多少钱。') },
    { text: pair('Include at least three towns in year one.', '第一年至少覆盖三个城镇。'), key: 'access', reason: pair('This promises service to a group of places.', '这句话明确哪些地方能获得服务。') },
    { text: pair('Show town and village figures separately.', '分别公布城镇和村庄的数据。'), key: 'reporting', reason: pair('This sets how the results are presented.', '这句话规定怎样公布结果。') }
  ];

  const formats = {
    finance: pair('Credits: Headwater {a}, Tributary {b}, Plain {c}, Delta {d}.', '出资单位：河源国 {a}，支流国 {b}，平原国 {c}，三角洲国 {d}。'),
    access: pair('{towns} towns and {villages} remote villages in year one. Costs {cost} credits.', '第一年覆盖 {towns} 个城镇、{villages} 个偏远村庄。费用为 {cost} 个单位。'),
    reporting: pair('Reporting costs {amount} in year one.', '第一年的报告费用为 {amount}。')
  };
  const credits = count => L(pair(`${count} ${count === 1 ? 'credit' : 'credits'}`, `${count} 个单位`));
  function detail(key, choice) {
    if (key === 'finance') {
      const [a, b, c, d] = choice.shares;
      return fmt(formats.finance, { a, b, c, d });
    }
    if (key === 'reporting') return fmt(formats.reporting, { amount: credits(choice.cost) });
    return fmt(formats.access, choice);
  }

  const shortfallText = amount => fmt(copy.shortfall, { amount: credits(amount) });

  function element(tag, className, parent) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    parent.append(node);
    return node;
  }

  const delegateViews = delegations.map(() => {
    const card = element('article', 'coop-delegate', $('#delegations'));
    return { title: element('h4', '', card), cap: element('p', 'coop-cap', card), need: element('p', '', card) };
  });
  const sortViews = sortCards.map((card, index) => {
    const wrap = element('div', 'coop-sort-option', $('#proposal-cards'));
    const label = element('label', '', wrap);
    const select = element('select', '', wrap);
    const feedback = element('p', 'coop-sort-feedback', wrap);
    select.id = label.htmlFor = `proposal-${index + 1}`;
    feedback.id = `${select.id}-feedback`;
    select.setAttribute('aria-describedby', feedback.id);
    select.setAttribute('aria-controls', feedback.id);
    feedback.setAttribute('aria-live', 'polite');
    feedback.hidden = true;
    const options = Object.keys(clauses).map(key => [key, clauses[key].label]);
    const entries = [['', copy.placeholder], ...options].map(([key, title]) => {
      const option = element('option', '', select);
      option.value = key;
      return [option, title];
    });
    select.addEventListener('change', renderSort);
    return { card, label, select, feedback, entries };
  });
  const clauseViews = Object.entries(clauses).map(([key, group]) => {
    const wrap = element('div', 'coop-clause', $('#clauses'));
    const label = element('label', '', wrap);
    const select = element('select', '', wrap);
    const description = element('p', '', wrap);
    select.id = label.htmlFor = `clause-${key}`;
    description.id = `${select.id}-detail`;
    select.setAttribute('aria-describedby', description.id);
    const options = group.choices.map(() => element('option', '', select));
    select.addEventListener('change', () => {
      stopReading();
      tested = false;
      message = copy.changed;
      renderDraft();
    });
    return { key, group, label, select, description, options };
  });

  const comparisons = $('#comparison');
  const compareHeading = element('h4', '', comparisons);
  const compareLines = [element('p', '', comparisons), element('p', '', comparisons)];
  const compareHint = element('p', '', comparisons);
  const roundControl = $('#next-round');
  const decision = $('#decision');
  const status = $('#draft-status');
  const responses = $('#responses');
  const responseLines = [...delegations, null].map(() => element('li', '', responses));
  let round = 0;
  let firstDeal = null;
  let tested = false;
  let message = copy.ready;

  function renderSort() {
    let right = 0;
    sortViews.forEach(({ card, select, feedback }) => {
      const correct = select.value === card.key;
      right += Number(correct);
      feedback.hidden = select.value === '';
      feedback.dataset.state = correct ? 'correct' : 'retry';
      const text = select.value ? fmt(correct ? copy.sorted : copy.misSorted, { reason: L(card.reason) }) : '';
      if (feedback.textContent !== text) feedback.textContent = text;
    });
    $('#sort-status').textContent = right === sortCards.length ? L(copy.sortDone) : fmt(copy.sortCount, { n: right });
  }

  function evaluate(draft, currentRound) {
    const pledged = draft.finance.shares.reduce((sum, share) => sum + share, 0);
    const cost = draft.access.cost + draft.reporting.cost;
    const votes = delegations.map((delegation, index) => {
      if (draft.finance.shares[index] > rounds[currentRound].caps[index]) return { accept: false, reason: copy.overCap };
      const accept = delegation.agrees(draft);
      return { accept, reason: accept ? delegation.accepts : delegation.rejects };
    });
    const { towns, villages } = draft.access;
    return { pledged, cost, towns, villages, votes, accepted: pledged >= cost && votes.every(vote => vote.accept) };
  }

  function currentDraft() {
    return Object.fromEntries(clauseViews.map(({ key, group, select }) => [key, group.choices[select.selectedIndex]]));
  }

  const voteText = (vote, index) => fmt(vote.accept ? copy.support : copy.concern, {
    name: L(delegations[index].name), reason: L(vote.reason)
  });
  const comparisonText = (result, index) => fmt(copy.comparison, {
    round: index + 1, n: result.towns + result.villages, reserve: result.pledged - result.cost
  });

  function renderDraft() {
    const draft = currentDraft();
    const result = evaluate(draft, round);
    clauseViews.forEach(({ key, description }) => { description.textContent = detail(key, draft[key]); });
    $('#funds').textContent = fmt(copy.funds, result);
    $('#coverage').textContent = fmt(copy.coverage, result);
    decision.dataset.state = tested ? (result.accepted ? 'accepted' : 'revise') : 'draft';
    status.textContent = L(tested ? (result.accepted ? copy.accepted : copy.revise) : message);
    responses.hidden = !tested;
    result.votes.forEach((vote, index) => { responseLines[index].textContent = voteText(vote, index); });
    const shortfall = responseLines[delegations.length];
    shortfall.hidden = result.pledged >= result.cost;
    shortfall.textContent = shortfall.hidden ? '' : shortfallText(result.cost - result.pledged);
    roundControl.hidden = !(round === 0 && tested && result.accepted);
    comparisons.hidden = !(round === 1 && tested && result.accepted);
    if (!comparisons.hidden) {
      compareHeading.textContent = L(copy.compare);
      [firstDeal, result].forEach((deal, index) => { compareLines[index].textContent = comparisonText(deal, index); });
      compareHint.textContent = L(copy.takeaway);
    }
  }

  function renderRound() {
    const current = rounds[round];
    $('#round-title').textContent = L(current.title);
    $('#round-brief').textContent = L(current.brief);
    delegateViews.forEach(({ title, cap, need }, index) => {
      title.textContent = L(delegations[index].name);
      cap.textContent = fmt(copy.cap, { n: current.caps[index] });
      need.textContent = L(delegations[index].need);
    });
    clauseViews.forEach(({ group, options }) => options.forEach((option, index) => {
      option.hidden = option.disabled = (group.choices[index].round ?? 0) > round;
    }));
    renderDraft();
  }

  $('#test-draft').addEventListener('click', () => {
    stopReading();
    tested = true;
    renderDraft();
    status.focus();
  });
  roundControl.addEventListener('click', () => {
    stopReading();
    firstDeal = evaluate(currentDraft(), round);
    round = 1;
    tested = false;
    message = copy.newRound;
    renderRound();
    $('#round-title').focus();
  });
  $('#reset-talks').addEventListener('click', () => {
    stopReading();
    round = 0;
    firstDeal = null;
    tested = false;
    message = copy.reset;
    sortViews.forEach(({ select }) => { select.selectedIndex = 0; });
    clauseViews.forEach(({ select }) => { select.selectedIndex = 0; });
    renderSort();
    renderRound();
    $('#round-title').focus();
  });

  const question = (q, answer, distractors, explain) => ({ q, options: [answer, ...distractors], answer: 0, explain });
  const questions = [
    question(pair('Which example shows interdependence across national borders?', '哪一个例子体现了国家之间的相互依存？'),
      pair('Upstream water use changes the supply in a downstream country.', '上游国家取水影响下游国家的供水。'),
      [pair('Two cities happen to share the same name.', '两座城市碰巧同名。'), pair('A country changes the color of its postage stamps.', '一个国家更换邮票的颜色。'), pair('A town picks the date for a local festival.', '一个小镇决定本地节庆的日期。')],
      pair('The countries share one water system, so an action on one side of the border can change conditions on the other side.', '各国共用同一条水系，一国境内的行动可能改变另一国的用水条件。')),
    question(pair('A delegation says, “Build in towns first.” Which need could explain that position?', '一个代表团提出“先在城镇建设”。哪项需要可能是这一立场背后的原因？'),
      pair('Residents need a more reliable water supply soon.', '居民急需更可靠的供水。'),
      [pair('The work must begin in towns.', '工程必须从城镇开始。'), pair('The delegation wants the clause written first.', '代表团想把这一条款写在最前面。'), pair('The first phase needs a new name.', '第一期工程需要换个名称。')],
      pair('The call to start in towns is the proposed method. Reliable water is the underlying need and could be met in several ways.', '从城镇开始是提出的做法。获得可靠的供水才是背后的需要，实现它可能有多种办法。')),
    question(pair('Which claim can you check directly in Article 10 of the UN Charter?', '下列哪项说法可以直接查阅《联合国宪章》第十条来核实？'),
      pair('The General Assembly may discuss matters within the Charter and make recommendations under its rules.', '联合国大会可以讨论宪章范围内的问题，并按宪章规定提出建议。'),
      [pair('The General Assembly runs local water utilities.', '联合国大会运营各地的供水企业。'), pair('Every Assembly decision requires all members to agree.', '大会的所有决定都需要全体会员国一致同意。'), pair('The General Assembly sets the price of drinking water in each country.', '联合国大会规定各国的饮水价格。')],
      pair('Article 10 covers discussion and recommendations. For voting thresholds, look at Article 18.', '第十条规定大会可以讨论问题、提出建议。表决需要多少票，应查阅第十八条。')),
    question(pair('Which pairing gives a realistic role in a cross-border water agreement?', '在跨境饮水协议中，哪一组主体与职责搭配合理？'),
      pair('Local water agencies check whether the promised service is working.', '地方水务机构检查约定的供水服务有没有落实。'),
      [pair('A resident signs the agreement on behalf of all governments.', '一名居民代表所有政府签署协议。'), pair('One supplier determines every country’s voting rules.', '一家供水企业决定各国的表决规则。'), pair('The UN General Assembly installs and repairs every local pipe.', '联合国大会安装和维修各地的每一根水管。')],
      pair('Governments can agree on commitments. Local water agencies can implement and monitor service, and residents can report conditions on the ground.', '各国政府可以商定承诺。地方水务机构可以落实和监测供水，居民也能反映实际情况。')),
    question(pair('“Publish quarterly figures separately for towns and villages” is mainly which kind of clause?', '“每季度分别公布城镇和村庄的数据”主要属于哪类条款？'),
      pair('Reporting', '进展报告'),
      [pair('Financing', '出资'), pair('Access', '供水范围'), pair('Membership', '成员资格')],
      pair('This clause sets when and how information is published. It helps readers see whether villages are being reached.', '这项条款规定何时、怎样公布信息，方便大家查看供水服务是否覆盖到了村庄。')),
    question(pair('The first-year plan costs 11 credits. The four countries can pledge at most 10 in total. What is a sound next move?', '第一年的计划需要 11 个资金单位，四国合计最多能出 10 个。下一步怎样做比较合理？'),
      pair('Phase the work so first-year costs fit the budget and the plan still meets shared needs.', '把工程分期，使第一年的费用符合预算，同时满足各方的共同需要。'),
      [pair('Treat the pledges as 11 credits because everyone wants the plan to work.', '大家都希望计划成功，所以把承诺出资按 11 个单位计算。'), pair('Record a balanced budget and keep every first-year expense.', '把预算写成平衡的，第一年的各项支出全部保留。'), pair('Ask an over-budget country to promise more without discussing how it could pay.', '不讨论资金从哪里来，直接要求超出上限的一方多出钱。')],
      pair('A feasible agreement fits actual resources and still meets its minimum access and reporting needs. Phasing can preserve both.', '可行的协议要符合实际财力，又要满足供水范围和进展报告的基本要求。分期可以兼顾这两点。')),
    question(pair('Which evidence best shows whether residents gained safely managed drinking water service?', '哪项证据最能说明居民是否获得了安全管理的饮用水服务？'),
      pair('The share of residents meeting the same safe-service standard before and after the project, broken down by area.', '按地区比较项目实施前后达到同一安全服务标准的居民比例。'),
      [pair('The number of times delegates met.', '代表团开会的次数。'), pair('The number of pages in the agreement.', '协议的页数。'), pair('The number of pipes purchased, regardless of how they work.', '购入的水管数量，不管使用效果如何。')],
      pair('Check whether the share of residents whose water service meets the standard went up. Separate figures for towns and villages show which places saw improvements.', '看达标居民的比例有没有上升，就知道供水是否改善。把城镇和村庄分开统计，还能看出哪些地方有改善。')),
    question(pair('Why might the four river countries require everyone to agree in this simulation?', '在模拟中，四个国家为什么可能采用一致同意的规则？'),
      pair('Each country must carry out part of the deal, so the rule gives each a chance to raise an unmet need.', '每个国家都要履行一部分承诺，这项规则使各方都能提出尚未得到解决的需要。'),
      [pair('It guarantees that the agreement will work in practice.', '它保证协议在现实中一定能奏效。'), pair('It makes a cost estimate unnecessary.', '有了它就不用估算费用。'), pair('It is the required rule for every United Nations decision.', '联合国所有决定都必须采用这项规则。')],
      pair('Each country can say what it still needs before agreeing to the draft. After approval, agencies still need to fund the work, carry it out, and check progress.', '每个国家都可以在同意之前说清自己有哪些需要还没得到满足。协议通过后，有关机构还要筹资、落实并监督进展。'))
  ];

  const quiz = $('#knowledge-check');
  Lab.quiz(quiz, questions, { count: questions.length, pool: questions });
  const currentQuestion = $('.qtext', quiz);
  const answerButtons = $('.opts', quiz);
  const quizFeedback = $('.feedback', quiz);
  const quizExplain = $('.explain', quiz);
  const quizNext = $('.qnext', quiz);
  currentQuestion.id = 'question-text';
  currentQuestion.tabIndex = -1;
  answerButtons.setAttribute('role', 'group');
  answerButtons.setAttribute('aria-labelledby', currentQuestion.id);
  quizFeedback.id = 'question-feedback';
  quizFeedback.setAttribute('role', 'status');
  quizExplain.id = 'question-explanation';
  quizNext.setAttribute('aria-describedby', `${quizFeedback.id} ${quizExplain.id}`);
  quiz.addEventListener('click', event => {
    if (event.target.closest('.opt')) { stopReading(); quizNext.focus(); }
    if (event.target.closest('.qnext')) { stopReading(); currentQuestion.focus(); }
  });

  const readRound = $('#read-negotiation');
  const readQuiz = $('#read-quiz');
  let reading = null;
  const textOf = node => {
    const clean = node.cloneNode(true);
    $$('rt,rp,.py,[aria-hidden="true"]', clean).forEach(part => part.remove());
    return clean.textContent.trim().replace(/\s+/g, ' ');
  };
  const speechParts = value => Lab.readUnits?.(Object.assign(document.createElement('p'), { textContent: value }))?.parts ?? [value];

  function setReadLabels() {
    readRound.textContent = L(reading?.button === readRound ? copy.stop : copy.readRound);
    readQuiz.textContent = L(reading?.button === readQuiz ? copy.stop : copy.readQuiz);
  }

  function stopReading() {
    reading = null;
    Lab.stopSpeech();
    setReadLabels();
  }

  function read(button, nodes) {
    if (reading?.button === button) { stopReading(); return; }
    stopReading();
    const sequence = { button, lang: Lab.lang, parts: nodes.flatMap(node => speechParts(textOf(node)).filter(Boolean).map(text => ({ text, live: !!node.closest('[data-read-live]') }))) };
    reading = sequence;
    setReadLabels();
    function next(played) {
      if (reading !== sequence) return;
      const line = sequence.parts.shift();
      if (!played || !line) { reading = null; setReadLabels(); return; }
      (line.live ? speakLiveValue : Lab.speak)(line.text, { lang: sequence.lang, inner: true, onend: next });
    }
    next(true);
  }

  readRound.addEventListener('click', event => read(readRound, [
    $('#round-title'), $('#round-brief'), ...$$('#delegations :is(h4,p)'),
    ...clauseViews.flatMap(({ label, select, description }) => [label, select.selectedOptions[0], description]),
    $('#funds'), $('#coverage'), status, ...responseLines.filter(node => !responses.hidden && !node.hidden),
    ...(!comparisons.hidden ? [compareHeading, ...compareLines, compareHint] : [])
  ]));
  readQuiz.addEventListener('click', () => {
    const score = $('span[data-noread]', currentQuestion);
    const counter = $('small[data-noread]', currentQuestion);
    const questionText = currentQuestion.cloneNode(true);
    $('small', questionText)?.remove();
    read(readQuiz, quizFeedback.textContent ? [quizFeedback, quizExplain] : score ? [score] : [counter, questionText, ...$$('.opt', quiz)]);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && reading) stopReading();
  });

  Lab.ready(() => {
    const footer = $('.lab-footer');
    const grade = $('p', footer);
    grade.textContent = copy.grade.en;
    grade.dataset.zh = copy.grade.zh;
    Lab.topic ??= Lab.subject?.all?.find(topic => topic.id === document.body.dataset.topic) ?? null;
    if (!$('.pn', footer)) footer.prepend($('#coop-footer-links').content.cloneNode(true));
    const breadcrumb = $('.lab-nav .crumb');
    if (breadcrumb) {
      const subjectLabel = $('a span', breadcrumb);
      subjectLabel.dataset.en = copy.civics.en;
      subjectLabel.dataset.zh = copy.civics.zh;
      let current = $('.t', breadcrumb);
      if (!current) {
        current = element('span', 't', breadcrumb);
        current.append('/ ');
      }
      const title = $('span', current) ?? element('span', '', current);
      title.dataset.en = copy.breadcrumb.en;
      title.dataset.zh = copy.breadcrumb.zh;
      current.setAttribute('aria-current', 'page');
      Lab.translate(breadcrumb);
    }
    Lab.translate(footer);
  });

  const photo = $('.coop-cover img');
  const photoAlt = pair(photo.alt, photo.dataset.zhAlt);
  Lab.onLang(() => {
    stopReading();
    photo.alt = L(photoAlt);
    $('meta[name="description"]').content = L(copy.description);
    if (Lab.topic) document.title = `${L(Lab.topic)} · ${L(Lab.UI.home)}`;
    $('.lab-nav .home')?.setAttribute('aria-label', L(Lab.UI.home));
    $('.lab-nav .crumb a')?.setAttribute('aria-label', L(copy.civics));
    const voice = $('.lab-voice');
    const theme = $('.lab-theme');
    if (voice) { voice.title = L(copy.voice); voice.setAttribute('aria-label', L(copy.voice)); }
    if (theme) { theme.title = L(Lab.UI.theme); theme.setAttribute('aria-label', L(Lab.UI.theme)); }
    $$('.lab-lang button').forEach(button => { button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang)); });
    sortViews.forEach(({ card, label, entries }) => {
      label.textContent = L(card.text);
      entries.forEach(([option, title]) => { option.textContent = L(title); });
    });
    clauseViews.forEach(({ label, group, options }) => {
      label.textContent = L(group.label);
      options.forEach((option, index) => { option.textContent = L(group.choices[index].name); });
    });
    renderSort();
    renderRound();
  });

  const readingRows = values => values.filter(Boolean).flatMap(value => speechParts(value).map(part => [part, Lab.lang]));

  Lab.readAll(() => {
    const trialResults = rounds.flatMap((_, index) => clauses.finance.choices.filter(finance => (finance.round ?? 0) <= index).flatMap(finance =>
      clauses.access.choices.flatMap(access => clauses.reporting.choices.map(reporting => ({
        index, result: evaluate({ finance, access, reporting }, index)
      })))
    ));
    const scenarioText = trialResults.flatMap(({ index, result }) => [
      fmt(copy.coverage, result), ...result.votes.map(voteText),
      result.pledged < result.cost ? shortfallText(result.cost - result.pledged) : '',
      result.accepted ? comparisonText(result, index) : ''
    ]);
    return readingRows([...new Set([
      ...$$('.cooperation [data-zh], .cooperation .lab-lang button').map(textOf), L(photoAlt), L(copy.voice), L(Lab.UI.theme),
      ...[copy.placeholder, copy.sortDone, copy.ready, copy.changed, copy.newRound, copy.reset, copy.revise, copy.accepted,
        copy.compare, copy.takeaway, copy.stop, copy.readRound, copy.readQuiz].map(L),
      ...rounds.flatMap(item => [L(item.title), L(item.brief), ...item.caps.map(n => fmt(copy.cap, { n }))]),
      ...delegations.flatMap(item => [L(item.name), L(item.need)]),
      ...sortCards.flatMap(card => [L(card.text), ...[copy.sorted, copy.misSorted].map(template => fmt(template, { reason: L(card.reason) }))]),
      ...sortCards.map((_, n) => fmt(copy.sortCount, { n })),
      ...Object.entries(clauses).flatMap(([key, group]) => [L(group.label), ...group.choices.flatMap(choice => [L(choice.name), detail(key, choice)])]),
      ...scenarioText
    ])]);
  });

  const quizPool = () => readingRows([
    ...questions.flatMap(item => [L(item.q), ...item.options.map(L), L(item.explain), L(Lab.UI.wrong) + L(item.options[item.answer])]),
    ...questions.map((_, index) => fmt(Lab.UI.q, { n: index + 1, t: questions.length })),
    ...Array.from({ length: questions.length + 1 }, (_, s) => fmt(Lab.UI.done, { s, t: questions.length })),
    ...[Lab.UI.right, Lab.UI.nextQ, Lab.UI.again].map(L)
  ]);
  if (Lab.collectAll && Lab.registerPool) Lab.registerPool(quizPool);
  else Lab.readAll(quizPool);
})();

// Live values use the browser voice and never enter the recording inventory.
function speakLiveValue(text, options = {}) {
  if (Lab.collectAll || window.__cap) { options.onend?.(true); return null; }
  const synth = window.speechSynthesis;
  if (!synth || !window.SpeechSynthesisUtterance) { options.onend?.(false); return null; }
  Lab.stopSpeech();
  const utterance = new SpeechSynthesisUtterance(text);
  const lang = options.lang || Lab.lang;
  const voice = Lab.voiceFor?.(lang);
  utterance.lang = voice?.lang || (lang === 'zh' ? 'zh-CN' : 'en-US');
  if (voice) utterance.voice = voice;
  utterance.rate = (options.rate || .95) * (Lab.speakRate?.() || 1);
  utterance.onend = () => options.onend?.(true);
  utterance.onerror = () => options.onend?.(false);
  const speak = window.SpeechSynthesis?.prototype.speak || synth.speak;
  speak.call(synth, utterance);
  return utterance;
}
