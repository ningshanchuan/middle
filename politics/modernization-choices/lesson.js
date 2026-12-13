(() => {
  'use strict';

  const { $, $$, L, fmt } = Lab;
  const text = (en, zh) => ({ en, zh });
  const budget = 100;

  const priorities = [
    {
      name: text('Connect outlying villages', '改善偏远村庄的出行'),
      story: text('Residents of outlying villages report long trips to reach jobs and services in town.', '偏远村庄的居民反映，去县城上班、办事要花很长时间。'),
      project: 'bus',
    },
    {
      name: text('Buy less electricity from the grid', '减少从电网购电'),
      story: text('The county wants public buildings to meet some of their electricity needs with power they generate on site.', '县里希望公共建筑能就地发电，满足一部分用电需求。'),
      project: 'solar',
    },
  ];

  const projects = [
    {
      id: 'bus', cost: 45,
      name: text('Village bus route', '村镇公交线路'),
      reach: text('Helps residents along the route reach jobs, shops, and public services.', '方便沿线居民到县城上班、购物和办事。'),
      limit: text('Villages off the route still face long walks to a stop.', '没有公交经过的村庄，居民到站仍要走很远。'),
      results: [text('4,000 passenger trips in the year', '该年公交客流量为 4,000 人次'), text('6,500 passenger trips in the year', '该年公交客流量为 6,500 人次')],
    },
    {
      id: 'learn', cost: 30,
      name: text('After-school learning hubs', '课后学习点'),
      reach: text('Offers study space and tutoring to students near two library branches.', '在两处分馆为附近的学生提供自习场地和辅导。'),
      limit: text('Students farther away still need a way to get there.', '住得较远的学生仍需解决出行问题。'),
      results: [text('120 students served in the year', '该年为 120 名学生提供服务'), text('240 students served in the year', '该年为 240 名学生提供服务')],
    },
    {
      id: 'solar', cost: 45,
      name: text('Solar on public roofs', '公共建筑屋顶光伏'),
      reach: text('Generates electricity at county buildings that have suitable roofs.', '在屋顶条件合适的公共建筑上装设光伏板，就地发电。'),
      limit: text('The first year is for installation. To estimate how much grid power the project replaces, check how much solar power the buildings use as it is generated.', '第一年用于安装。要估算能少买多少电，还要看发电时这些建筑用掉了多少光伏电量。'),
      results: [text('0 megawatt-hours generated in the year', '该年发电量为 0 兆瓦时'), text('100 megawatt-hours generated in the year', '该年发电量为 100 兆瓦时')],
    },
    {
      id: 'care', cost: 25,
      name: text('Home visits for older adults', '老年人上门服务'),
      reach: text('Provides check-ins and help with errands for older residents who live alone.', '为独居老人提供定期探访和代办日常事务等服务。'),
      limit: text('In this model, the service starts in the county seat and expands to nearby villages.', '模型设定服务先在县城开展，再扩展到附近村庄。'),
      results: [text('800 home visits in the year', '该年上门服务 800 次'), text('1,400 home visits in the year', '该年上门服务 1,400 次')],
    },
  ];

  const years = [text('Year 1', '第 1 年'), text('Year 5', '第 5 年')];
  const plans = { a: text('Plan A', '方案 A'), b: text('Plan B', '方案 B') };
  const copy = {
    description: text('Explore China’s two-step modernization goals and weigh public choices in a fictional county budget.', '了解中国式现代化的两步走战略，在虚构的县域预算中权衡公共选择。'),
    voice: text('Read-aloud voice', '朗读声音'),
    price: text('{cost} credits', '{cost} 个预算单位'),
    total: text('{cost} of 100 credits spent. {left} remaining.', '已用 {cost} 个预算单位，共 100 个。还剩 {left} 个。'),
    fund: text('Fund project', '纳入方案'),
    funded: text('Remove from plan', '从方案中移除'),
    above: text('Over budget', '超出剩余预算'),
    shortfall: text('Needs {extra} more credits.', '还差 {extra} 个预算单位。'),
    initial: text('Choose a project to start your plan.', '先选一项，开始制定方案。'),
    added: text('{name} added.', '已纳入：{name}。'),
    removed: text('{name} removed.', '已移除：{name}。'),
    unavailable: text('{name} costs {cost} credits. Remove a funded project to free up credits.', '“{name}”需要 {cost} 个预算单位。先移除已选项目，腾出预算。'),
    draftCleared: text('Current choices cleared. Saved plans are still available below.', '已清空当前选择。已保存的方案可在下方查看。'),
    needProject: text('Fund at least one project before saving.', '请至少选择一个项目，再保存方案。'),
    saved: text('{name} saved. See the comparison below.', '已保存{name}，请在下方查看。'),
    empty: text('Save a plan to see it here.', '保存方案后，可在这里查看。'),
    matches: text('Includes the project that directly addresses its priority.', '包含直接回应本轮优先目标的项目。'),
    misses: text('Leaves out the project that directly addresses its priority.', '未包含直接回应本轮优先目标的项目。'),
  };

  function element(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value) node.textContent = value;
    return node;
  }

  function setText(node, value) {
    if (node.dataset.currentText === value) return;
    node.dataset.currentText = value;
    node.textContent = value;
  }

  const priorityControl = $('#priority');
  const yearControl = $('#year');
  const message = $('#budget-message');
  const selected = new Set();
  const saved = { a: null, b: null };
  let status = { phrase: copy.initial };

  const currentPriority = () => Number(priorityControl.value);
  const currentYear = () => Number(yearControl.value);
  const total = list => projects.reduce((sum, project) => sum + (list.has(project.id) ? project.cost : 0), 0);
  const totalText = cost => fmt(copy.total, { cost, left: budget - cost });
  const shortfallText = extra => fmt(copy.shortfall, { extra });

  function renderStatus() {
    setText(message, fmt(status.phrase, {
      ...status.values,
      name: L(status.name),
    }));
    message.classList.toggle('mod-status-warn', Boolean(status.warning));
  }

  function setStatus(phrase, { name, values, warning } = {}) {
    status = { phrase, name, values, warning };
    renderStatus();
  }

  priorities.forEach((priority, index) => {
    const option = element('option', '', L(priority.name));
    option.value = index;
    priorityControl.append(option);
  });

  const projectCards = projects.map(project => {
    const card = element('article', `card mod-project mod-project-${project.id}`);
    const head = element('div', 'mod-project-head');
    const heading = element('h4');
    heading.id = `mod-name-${project.id}`;
    const cost = element('p', 'mod-cost');
    head.append(heading, cost);
    const reach = element('p');
    const limit = element('p', 'mod-limit');
    const result = element('p', 'mod-result');
    const shortfall = element('p', 'mod-shortfall');
    shortfall.id = `mod-shortfall-${project.id}`;
    shortfall.hidden = true;
    const toggle = element('button', 'btn mod-toggle');
    toggle.type = 'button';
    toggle.id = `mod-fund-${project.id}`;
    toggle.setAttribute('aria-labelledby', `${toggle.id} ${heading.id}`);
    toggle.addEventListener('click', () => {
      if (selected.has(project.id)) {
        selected.delete(project.id);
        setStatus(copy.removed, { name: project.name });
      } else if (total(selected) + project.cost <= budget) {
        selected.add(project.id);
        setStatus(copy.added, { name: project.name });
      } else {
        setStatus(copy.unavailable, { name: project.name, values: { cost: project.cost }, warning: true });
      }
      renderBudget();
    });
    card.setAttribute('aria-labelledby', heading.id);
    card.append(head, reach, limit, result, toggle, shortfall);
    $('#projects').append(card);
    return { project, card, heading, cost, reach, limit, result, toggle, shortfall };
  });

  function renderBudget() {
    const cost = total(selected);
    $('#spent').value = cost;
    setText($('#budget-total'), totalText(cost));
    for (const { project, card, heading, cost: price, reach, limit, result, toggle, shortfall } of projectCards) {
      const funded = selected.has(project.id);
      const extra = cost + project.cost - budget;
      const over = !funded && extra > 0;
      card.classList.toggle('mod-funded', funded);
      setText(heading, L(project.name));
      setText(price, fmt(copy.price, { cost: project.cost }));
      setText(reach, L(project.reach));
      setText(limit, L(project.limit));
      setText(result, L(project.results[currentYear()]));
      setText(toggle, L(funded ? copy.funded : over ? copy.above : copy.fund));
      toggle.setAttribute('aria-pressed', String(funded));
      shortfall.hidden = !over;
      setText(shortfall, over ? shortfallText(extra) : '');
      if (over) toggle.setAttribute('aria-describedby', shortfall.id);
      else toggle.removeAttribute('aria-describedby');
    }
  }

  function renderPriority() {
    setText($('#priority-story'), L(priorities[currentPriority()].story));
  }

  function renderComparison() {
    const comparison = $('#comparison');
    comparison.replaceChildren();
    for (const [key, name] of Object.entries(plans)) {
      const card = element('article', 'card mod-snapshot');
      const heading = element('h4', '', L(name));
      heading.id = `mod-plan-${key}`;
      card.setAttribute('aria-labelledby', heading.id);
      card.append(heading);
      const plan = saved[key];
      if (plan) {
        const priority = priorities[plan.priority];
        const matches = plan.projects.has(priority.project);
        const outcomes = element('dl', 'mod-plan-results');
        for (const project of projects.filter(entry => plan.projects.has(entry.id))) {
          outcomes.append(element('dt', '', L(project.name)), element('dd', '', L(project.results[currentYear()])));
        }
        card.append(element('p', 'mod-plan-priority', L(priority.name)), element('p', '', totalText(total(plan.projects))),
          element('p', '', L(matches ? copy.matches : copy.misses)), element('p', 'mod-kicker', L(years[currentYear()])), outcomes);
      } else {
        card.append(element('p', '', L(copy.empty)));
      }
      comparison.append(card);
    }
  }

  function renderYear() {
    const year = L(years[currentYear()]);
    setText($('#year-name'), year);
    yearControl.setAttribute('aria-valuetext', year);
    renderBudget();
    renderComparison();
  }

  priorityControl.addEventListener('change', renderPriority);
  yearControl.addEventListener('input', renderYear);
  $('#clear-draft').addEventListener('click', () => {
    selected.clear();
    renderBudget();
    setStatus(copy.draftCleared);
  });
  for (const [key, name] of Object.entries(plans)) {
    $(`#save-${key}`).addEventListener('click', () => {
      if (!selected.size) {
        setStatus(copy.needProject, { warning: true });
        return;
      }
      saved[key] = { priority: currentPriority(), projects: new Set(selected) };
      renderComparison();
      setStatus(copy.saved, { name });
    });
  }

  function read(nodes) {
    const units = nodes.flatMap(node => {
      if (!node || node.hidden) return [];
      if (node.matches('img')) return [node.alt];
      const shared = Lab.readUnits(node);
      if (shared) return shared.parts;
      const value = node.textContent.trim();
      return value ? [value] : [];
    });
    Lab.stopSpeech();
    let index = 0;
    const next = completed => {
      if (completed !== false && index < units.length) {
        Lab.speak(units[index++], { lang: Lab.lang, inner: index > 1, onend: next });
      }
    };
    next();
  }

  $$('[data-read-section]').forEach(button => {
    button.addEventListener('click', () => {
      const section = document.getElementById(button.dataset.readSection);
      read($$('[data-zh]:not(button), img[data-zh-alt]', section));
    });
  });

  $('#read-budget').addEventListener('click', () => read([
    priorityControl.selectedOptions[0], $('#priority-story'), $('#budget-total'), $('#year-name'),
    ...projectCards.flatMap(({ heading, cost, reach, limit, result, toggle, shortfall }) => [heading, cost, reach, limit, result, toggle, shortfall]),
    message, ...$$('#comparison h4, #comparison p, #comparison dt, #comparison dd'),
  ]));

  const questions = [
    {
      q: text('What goal does the 2022 report set for 2035?', '党的二十大报告提出，到 2035 年要实现什么目标？'),
      options: [text('Achieve basic socialist modernization', '基本实现社会主义现代化'), text('Complete the mid-century goal of building a great modern socialist country', '完成本世纪中叶建成社会主义现代化强国的目标'), text('Make all cities the same size', '让所有城市达到同样规模')],
      answer: 0,
      explain: text('The first step runs from 2020 to 2035. The second runs from 2035 to the middle of the century.', '第一步从 2020 年到 2035 年，目标是基本实现社会主义现代化。第二步从 2035 年到本世纪中叶。'),
    },
    {
      q: text('Which is one of the five features of Chinese modernization identified in the report?', '下列哪一项是报告概括的中国式现代化的五个中国特色之一？'),
      options: [text('Living in harmony with nature', '人与自然和谐共生'), text('Giving every county the same industries', '每个县发展同样的产业'), text('Replacing all bus trips with car trips', '用小汽车出行取代所有公交出行')],
      answer: 0,
      explain: text('The report treats harmony between people and nature as one of the five features. For example, a county can set a goal to cut carbon dioxide emissions when it plans transportation projects.', '报告将人与自然和谐共生列为中国式现代化的五个中国特色之一。例如，县里做交通规划时，可以把减少二氧化碳排放列为目标。'),
    },
    {
      q: text('Which measurement best tests whether the new elder service is reaching people across the county?', '要检验上门服务能否覆盖全县各地的独居老人，哪项指标最合适？'),
      options: [text('The number of public buildings in town', '县城公共建筑的数量'), text('The total cost of the program', '项目的总成本'), text('The share of older adults living alone who received a visit in each area', '各地区独居老人中接受过上门服务的比例')],
      answer: 2,
      explain: text('A rate for each area shows who is being reached and where gaps remain. A countywide total can hide those gaps.', '按地区统计服务覆盖比例，可以发现哪里覆盖较好，哪里仍有不足。全县的服务总量可能掩盖地区差异。'),
    },
    {
      q: text('After funding learning hubs and home visits, the county has 45 credits left. It will choose one of two remaining projects, a bus route or rooftop solar. Each costs 45 credits. What is the opportunity cost of choosing the bus?', '县里为课后学习点和上门服务拨款后，还剩 45 个预算单位。县里将在公交和屋顶光伏中选一项，两项各需 45 个预算单位。选择公交的机会成本是什么？'),
      options: [text('The benefits the county would have received from rooftop solar', '原本可以从屋顶光伏获得的收益'), text('All 100 budget credits', '全部 100 个预算单位'), text('The passenger trips provided by the bus', '公交线路带来的乘车人次')],
      answer: 0,
      explain: text('With the other two projects already funded, choosing the bus uses the remaining 45 credits. The opportunity cost is what the county would have gained from the feasible solar project.', '另外两项已经确定拨款，选择公交就会用完剩下的 45 个预算单位。机会成本是原本可以从屋顶光伏获得的好处。'),
    },
    {
      q: text('Can the county fund the bus route, the learning hubs, and elder visits with its 100 credits?', '用 100 个预算单位，能同时支持公交线路、课后学习点和老年人上门服务吗？'),
      options: [text('Yes. The three projects cost exactly 100 credits.', '能，三项合计正好需要 100 个预算单位。'), text('Yes. There will be 10 credits left.', '能，还剩 10 个预算单位。'), text('No. The three projects cost more than 100 credits.', '不能，三项合计超过 100 个预算单位。')],
      answer: 0,
      explain: text('The bus costs 45, learning hubs cost 30, and elder visits cost 25. Together they use all 100 credits.', '公交线路需要 45 个，课后学习点需要 30 个，上门服务需要 25 个，合计正好 100 个预算单位。'),
    },
    {
      q: text('In the model, which group gets the most direct benefit from the village bus project?', '在这个模型中，哪一群人最直接受益于村镇公交项目？'),
      options: [text('Every resident of the county equally', '全县居民，受益程度相同'), text('Residents of villages along the new route', '新线路沿线村庄的居民'), text('Public buildings with suitable roofs', '屋顶条件合适的公共建筑')],
      answer: 1,
      explain: text('A route serves the places it reaches. Residents outside the route may still have a long walk to a stop.', '公交线路直接服务沿线地区。不在沿线的居民，到站仍可能要走很远。'),
    },
    {
      q: text('Which claim can the Shanghai Landsat images directly support?', '比较上海的两幅 Landsat 影像，可以直接支持哪一项判断？'),
      options: [text('Every neighborhood has good access to services.', '每个社区都能便捷地获得公共服务。'), text('Fares became more affordable over time.', '后来居民更负担得起车费了。'), text('The visible built-up area spread farther outward.', '影像中的城市建成区向外扩展了。')],
      answer: 2,
      explain: text('Landsat images show how far built-up areas extend. Service access and affordability need other evidence, such as routes, fares, and household data.', 'Landsat 影像能显示建成区的范围。判断公共服务的可达性和费用是否负担得起，还要查线路、票价和家庭情况等资料。'),
    },
    {
      q: text('Rooftop solar generates no electricity in Year 1. What should the county consider before judging the project?', '屋顶光伏项目第 1 年的发电量为零。评价项目之前，县里应该考虑什么？'),
      options: [text('How many villages have a bus stop in Year 1', '第 1 年有多少村庄设了公交站'), text('The installation schedule and output in later years', '安装进度和以后几年的发电量'), text('Whether the project used all 100 credits', '项目是否用完了 100 个预算单位')],
      answer: 1,
      explain: text('The first year is for installation. Later output helps the county assess how much electricity the project provides after it is running.', '第一年用于安装。项目投入运行后，要看以后几年的发电量，才能评估它提供了多少电。'),
    },
    {
      q: text('How could the county check whether rooftop solar meets its long-term priority?', '县里怎样检验屋顶光伏项目是否实现了长期目标？'),
      options: [text('Check how much electricity buildings buy from the grid before and after installation, accounting for changes in their use.', '比较安装前后公共建筑从电网购电的电量，同时考虑用电需求变化。'), text('Count only the number of panels on the first day.', '只统计安装第一天有多少块光伏板。'), text('Check how many bus trips occurred in Year 1.', '统计第 1 年的公交乘车人次。')],
      answer: 0,
      explain: text('Measuring grid purchases over time tests the stated goal. Accounting for changes in building use helps distinguish solar’s effect from a change in demand.', '长期跟踪购电量可以检验目标是否实现。考虑建筑用电需求的变化，能帮助判断购电量的变化有多少与光伏发电有关。'),
    },
  ];

  const quiz = $('#modernization-quiz');
  Lab.quiz(quiz, questions, { count: questions.length });
  const question = $('.qtext', quiz);
  const feedback = $('.feedback', quiz);
  const explanation = $('.explain', quiz);
  const nextQuestion = $('.qnext', quiz);
  question.tabIndex = -1;
  question.id = 'mod-current-question';
  feedback.id = 'mod-quiz-feedback';
  explanation.id = 'mod-quiz-explanation';
  feedback.setAttribute('role', 'status');
  $('.opts', quiz).setAttribute('role', 'group');
  $('.opts', quiz).setAttribute('aria-labelledby', question.id);
  nextQuestion.setAttribute('aria-describedby', `${feedback.id} ${explanation.id}`);
  quiz.addEventListener('click', event => {
    if (event.target.closest('.opt')) {
      Lab.stopSpeech();
      nextQuestion.focus();
    }
    if (event.target.closest('.qnext')) {
      Lab.stopSpeech();
      question.focus();
    }
  });
  $('#read-quiz').addEventListener('click', () => {
    const score = $('span[data-noread]', question);
    const counter = $('small[data-noread]', question);
    read(feedback.textContent ? [feedback, explanation] : score ? [score] : [counter, question, ...$$('.opt', quiz)]);
  });

  const lessonHeading = $('.mod-hero h1');
  const lessonName = text(lessonHeading.dataset.en ?? lessonHeading.textContent, lessonHeading.dataset.zh);
  Lab.ready(() => {
    const footer = $('.lab-footer');
    footer.replaceChildren($('#mod-footer').content.cloneNode(true));
    Lab.translate(footer);
    const breadcrumb = $('.lab-nav .crumb');
    if (breadcrumb && !$('.t', breadcrumb)) {
      const label = element('span', '', lessonName.en);
      label.dataset.zh = lessonName.zh;
      const current = element('span', 't', '/ ');
      current.append(label);
      breadcrumb.append(current);
      Lab.translate(current);
    }
    breadcrumb?.querySelector('.t')?.setAttribute('aria-current', 'page');
  });

  const images = $$('.modernization [data-zh-alt]').map(image => ({ image, alt: text(image.alt, image.dataset.zhAlt) }));
  Lab.onLang(() => {
    images.forEach(({ image, alt }) => { image.alt = L(alt); });
    $('meta[name="description"]').content = L(copy.description);
    document.title = `${L(lessonName)} · ${L(Lab.UI.home)}`;
    for (const [selector, label] of [
      ['.lab-nav .home', Lab.UI.home], ['.lab-nav .crumb a', Lab.subject],
      ['.lab-voice', copy.voice], ['.lab-theme', Lab.UI.theme],
    ]) {
      const control = $(selector);
      if (!control || !label) continue;
      control.title = L(label);
      control.setAttribute('aria-label', L(label));
    }
    $$('.lab-lang button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang)));
    priorities.forEach((priority, index) => { priorityControl.options[index].textContent = L(priority.name); });
    renderPriority();
    renderYear();
    renderStatus();
  });

  const units = values => values.flatMap(value => {
    const spoken = Lab.readUnits(element('p', '', value));
    return (spoken?.parts ?? [value]).map(part => [part, Lab.lang]);
  });

  Lab.readAll(() => {
    const totalsFor = entries => entries.reduce((totals, project) => new Set([
      ...totals, ...Array.from(totals, cost => cost + project.cost).filter(cost => cost <= budget),
    ]), new Set([0]));
    const shortfalls = new Set(projects.flatMap(project => {
      const draftTotals = totalsFor(projects.filter(other => other !== project));
      return Array.from(draftTotals, cost => cost + project.cost - budget).filter(extra => extra > 0);
    }));
    return units([
      ...$$('.mod-skip, .lab-nav [data-zh], .mod-hero [data-zh], .mod-main [data-zh], .lab-footer [data-zh]')
        .flatMap(node => Lab.readUnits(node)?.parts ?? [node.textContent.trim()]),
      ...images.map(({ alt }) => L(alt)),
      ...[...years, ...Object.values(plans), copy.initial, copy.fund, copy.funded, copy.above, copy.empty,
        copy.matches, copy.misses, copy.draftCleared, copy.needProject, copy.voice, Lab.UI.theme].map(L),
      ...priorities.flatMap(priority => [L(priority.name), L(priority.story)]),
      ...projects.flatMap(project => [L(project.name), L(project.reach), L(project.limit), ...project.results.map(L),
        fmt(copy.price, { cost: project.cost }),
        ...[copy.added, copy.removed, copy.unavailable].map(phrase => fmt(phrase, { name: L(project.name), cost: project.cost })),
      ]),
      ...Array.from(totalsFor(projects), totalText),
      ...Array.from(shortfalls, shortfallText),
      ...Object.values(plans).map(name => fmt(copy.saved, { name: L(name) })),
    ]);
  });

  const quizPool = () => units([
    ...questions.flatMap(entry => [L(entry.q), ...entry.options.map(L), L(entry.explain), L(Lab.UI.wrong) + L(entry.options[entry.answer])]),
    ...questions.map((_, index) => fmt(Lab.UI.q, { n: index + 1, t: questions.length })),
    ...Array.from({ length: questions.length + 1 }, (_, score) => fmt(Lab.UI.done, { s: score, t: questions.length })),
    ...[Lab.UI.right, Lab.UI.nextQ, Lab.UI.again].map(L),
  ]);
  if (Lab.collectAll && Lab.registerPool) Lab.registerPool(quizPool);
  else Lab.readAll(quizPool);
})();
