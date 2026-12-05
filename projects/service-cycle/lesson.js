(() => {
  'use strict';

  const { $, $$, L, fmt } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const T = {
    title: pair('Plan, Deliver & Evaluate a Service Project', '社会服务：从真实需求到改进'),
    crumb: pair('Service project', '社会服务项目'),
    select: pair('Choose an option', '请选择'),
    before: pair('Before the trial', '试行前'),
    after: pair('After the change', '试行期间'),
    rate: pair('{rate}% ({found} of {total})', '{rate}%（{total} 件中归还 {found} 件）'),
    trial: pair('Trial project: {name}', '试行方案：{name}'),
    gain: pair('Up {change} percentage points. {goal}', '上升 {change} 个百分点。{goal}'),
    met: pair('The trial met the goal.', '本次试行达到目标。'),
    below: pair('The trial fell short of the goal.', '本次试行尚未达到目标。'),
    missing: pair('Choose a project first.', '请先选择一个服务方案。'),
    checkNeed: pair('Check which need the evidence supports before running the trial.', '运行模拟前，先核对证据支持哪项需要。'),
    openInterviews: pair('Open both interviews before checking the evidence.', '先打开两份访谈，再核对判断。'),
    pickNeed: pair('Choose a need to check.', '请选择一项需要。'),
    retryNeed: pair('Look for a barrier both interviews describe. The return rate shows room to improve, and the interviews point to what to test.', '找一找两份访谈都提到的障碍。归还率显示还有改进空间，访谈则指出可以验证的问题。'),
    week1: pair('Choose a task for week 1.', '请为第一周选择一项任务。'),
    week2: pair('Choose a task for week 2.', '请为第二周选择一项任务。'),
    prepare: pair('In week 1, agree with the partner on roles and what to count before putting the project into use.', '第一周要先和合作方商定分工和记录方法，再实施方案。'),
    deliver: pair('In week 2, put the change into use and track returns under the same rules as before.', '第二周要实施方案，并按与试行前相同的规则记录归还情况。'),
    edit: pair('You’ve edited the plan. The results below still describe the last completed trial.', '你已修改计划。下方结果仍来自上一次完成的试行。'),
    ready: pair('Trial complete. Compare both return rates and read the feedback.', '模拟已完成。请比较两次归还率，并阅读使用者反馈。'),
    reset: pair('This case is ready for a new trial.', '已重置，可以开始新的试行。'),
    evidenceClaim: pair('The return rate rose in this trial.', '这次试行中，归还率有所上升。'),
    overclaim: pair('The change works everywhere.', '这个办法在任何地方都有效。'),
    countClaim: pair('Activity counts prove success.', '只看活动数量就能断定成功。'),
    claimMissing: pair('Choose a claim about the result.', '请选择一条关于试行结果的结论。'),
    revisionMissing: pair('Choose a first change for the next trial.', '请选择下一轮优先改进的一项措施。'),
    claimTooBroad: pair('These two batches tell you what happened here. Other settings could get different results.', '这两批记录只能说明这里发生了什么。换个场地，结果可能不同。'),
    claimWrongMeasure: pair('An output counts what the team did. Use the change in the return rate as evidence about the outcome.', '服务产出记录的是团队做了什么。要判断服务成效，请看归还率的变化。'),
    untested: pair('Add more of the same materials.', '多做一些相同的材料。'),
    privacy: pair('Post a list of people’s names.', '公开张贴人员姓名。'),
    reviseUntested: pair('Look at the participant’s comment. Which change would remove the barrier they described?', '回看使用者的意见。哪个办法能解决对方提到的困难？'),
    revisePrivacy: pair('Share totals and anonymous feedback. Choose a change that responds to the reported barrier.', '分享汇总数据和匿名反馈，再选一个能解决实际困难的办法。'),
    reviseEdit: pair('Check the updated choices to rebuild your reflection.', '请检查更新后的选项，再生成反思记录。'),
    reflectDone: pair('Reflection complete. It’s ready to discuss with the site partner.', '反思记录已完成，可以与场地合作方讨论。'),
    project: pair('Project', '服务方案'),
    observed: pair('What we observed', '观察结果'),
    next: pair('Next trial', '下一轮计划'),
    schoolAgain: pair('Try the school case', '试做校园案例'),
    libraryAgain: pair('Try the library case', '试做图书馆案例'),
    read: pair('Read this section aloud', '朗读本节'),
    readQuiz: pair('Read the current question and feedback aloud', '朗读当前题目和反馈'),
    stop: pair('Stop reading', '停止朗读'),
    std: pair('Curriculum: Integrated Practice · Social Service', '课程衔接：综合实践活动 · 社会服务'),
    catalog: pair('Integrated Practice & Projects', '综合实践活动'),
    overview: pair('Browse lessons', '浏览课程'),
    voice: pair('Read-aloud voice', '朗读声音'),
    theme: pair('Toggle light or dark mode', '切换浅色或深色模式'),
    summary: pair('The share returned rose from {before}% to {after}%. {goal} Compare another batch before drawing a broader conclusion.', '归还率从 {before}% 升至 {after}%。{goal} 再跟踪一批物品，再判断成效能否保持。')
  };

  const preparation = pair('Agree on roles and counts', '商定分工与记录方法');
  const launch = pair('Pilot, count, and invite feedback', '试行、统计并征求意见');
  const weeks = Object.entries({ prep: preparation, launch, skip: pair('Skip tracking and report', '跳过记录，直接汇报') });
  const choices = {
    school: {
      context: pair('Students and families use a school lost-and-found. The office staff are the site partner. They manage the shelf and check claims.', '学生和家长使用学校的失物招领服务。学校办公室工作人员是场地合作方，负责管理物品并核对认领信息。'),
      baseline: 6,
      total: 20,
      target: 60,
      caption: pair('Baseline: 6 of 20 logged items went back to their owners within five open days.', '基线：试行前登记的 20 件物品中，有 6 件在 5 个开放日内归还给失主。'),
      goal: pair('Goal: return at least 12 out of 20 logged items within five open days. Volunteers make and test materials. Office staff keep the anonymous count.', '目标是在 5 个开放日内把登记的 20 件物品中的至少 12 件归还给失主。志愿者制作并试用指引，办公室工作人员负责匿名计数。'),
      interviews: [
        [pair('Student who lost a bottle', '丢了水杯的学生'), pair('“I knew there was a lost-and-found, but I didn’t know where to look for my bottle.”', '“我知道学校有失物招领，但不知道该去哪里找水杯。”')],
        [pair('Office staff member', '学校办公室工作人员'), pair('“Many people ask where the shelf is. Once they find it, they still have to search through coats and bottles in the same bin.”', '“很多人来问招领架在哪儿。到了以后，还得在同一个箱子里翻找外套和水杯。”')]
      ],
      needs: [
        ['space', pair('More storage space', '增加存放空间')],
        ['directions', pair('Clearer directions to the shelf', '提供更清楚的路线指引')],
        ['hours', pair('Longer opening hours', '延长开放时间')],
      ],
      needWhy: pair('Both people describe trouble finding the shelf. The office staff also describe a second barrier: sorting through mixed items.', '两人都提到招领架不好找。工作人员还指出，物品混放也让查找变得困难。'),
      projects: [
        {
          title: pair('Extra reminder', '多做一次提醒'),
          detail: pair('Announce the service without giving directions.', '提醒大家有招领服务，但不说明位置。'),
          result: 8,
          output: pair('Output: Two service reminders announced.', '服务产出：播报了两次失物招领提醒。'),
          feedback: pair('“I heard the announcement. I still didn’t know where to go.”', '“我听到了通知，但还是不知道该去哪儿找。”'),
          revise: pair('Add directions to the shelf.', '补充前往招领架的指引。'),
          next: pair('Add the route to the shelf to the reminder, then ask a first-time user to try it.', '在提醒中写明前往招领架的路线，再请第一次使用服务的人试一试。')
        },
        {
          title: pair('Directions and shelf labels', '路线指引与分类标签'),
          detail: pair('Mark the route and sort items into labelled sections.', '标明路线，并用标签把物品分区摆放。'),
          result: 14,
          output: pair('Output: One route sign posted and three shelf sections labelled.', '服务产出：张贴了一处路线指引，给招领架的三个分区加了标签。'),
          feedback: pair('“I found the bottle section. The bottom shelf was hard to reach.”', '“我找到了水杯区，但最下面一层不太好够到。”'),
          revise: pair('Test a reachable shelf.', '试用方便取放的层架。'),
          next: pair('Ask users and staff to test an easier-to-reach location while keeping the walkway clear.', '请使用者和工作人员试用更容易够到的位置，并保持通道畅通。')
        },
        {
          title: pair('Shelf labels only', '只做分类标签'),
          detail: pair('Sort the items on the existing shelf.', '在原招领架上分类摆放物品。'),
          result: 11,
          output: pair('Output: Three shelf sections labelled.', '服务产出：给招领架的三个分区加了标签。'),
          feedback: pair('“The labels helped once I got there. I had to ask where the shelf was.”', '“到了以后看标签就好找多了，不过我得先问招领架在哪儿。”'),
          revise: pair('Mark the route to the shelf.', '标出前往招领架的路线。'),
          next: pair('Keep the category labels and test a route sign near the entrance.', '保留分类标签，并试着在入口附近加一张路线指引。')
        }
      ]
    },
    library: {
      context: pair('Library visitors sometimes leave belongings behind. The desk staff are the site partner. They store found items and check claims.', '有些读者会把随身物品落在图书馆。服务台工作人员是场地合作方，负责保管失物并核对认领信息。'),
      baseline: 8,
      total: 20,
      target: 70,
      caption: pair('Baseline: 8 of 20 logged items went back to their owners within five open days.', '基线：试行前登记的 20 件物品中，有 8 件在 5 个开放日内归还给失主。'),
      goal: pair('Goal: return at least 14 out of 20 logged items within five open days. Volunteers test directions. Library staff keep the anonymous count.', '目标是在 5 个开放日内把登记的 20 件物品中的至少 14 件归还给失主。志愿者试用指引，图书馆工作人员负责匿名计数。'),
      interviews: [
        [pair('First-time visitor', '第一次来馆的读者'), pair('“A sign said ‘Enquiries’. I didn’t know that was where I could ask about a lost scarf.”', '“牌子上写着‘综合咨询’。我不知道丢了围巾也能到那里问。”')],
        [pair('Library desk staff member', '图书馆服务台工作人员'), pair('“People ask about lost things at the checkout station, but the information desk handles claims.”', '“读者常在借还书的地方问失物，其实要到服务台认领。”')]
      ],
      needs: [
        ['hours', pair('Longer opening hours', '延长开放时间')],
        ['space', pair('A bigger checkout station', '扩大借还书区')],
        ['directions', pair('Clearer directions to the right desk', '更清楚地指引读者到服务台')],
      ],
      needWhy: pair('Both interviews show that visitors need a clearer way to find the information desk for lost items.', '两份访谈都说明，读者需要更清楚的指引，才能找到负责失物招领的服务台。'),
      projects: [
        {
          title: pair('Bigger old sign', '放大原有标志'),
          detail: pair('Enlarge the existing “Enquiries” sign.', '把原来写着“综合咨询”的标志放大。'),
          result: 10,
          output: pair('Output: One larger sign installed.', '服务产出：换了一块更大的标志。'),
          feedback: pair('“I could see the sign. I still didn’t know where to ask for my scarf.”', '“牌子看得见了，但我还是不知道要去哪里问围巾的事。”'),
          revise: pair('Name the service on the sign.', '在标志上写明服务内容。'),
          next: pair('Try a sign that says “Lost something? Ask at the information desk” and check whether first-time visitors understand it.', '试用“丢了东西？请到服务台咨询”的标志，看看初次到访的读者能不能看懂。')
        },
        {
          title: pair('Plain words and arrows', '易读文字配箭头'),
          detail: pair('Say where to ask about lost items and mark the route.', '写明到哪里问失物，并用箭头标出路线。'),
          result: 15,
          output: pair('Output: One plain-language sign and two route arrows installed.', '服务产出：设置了一块易读标志和两处路线箭头。'),
          feedback: pair('“I found the desk from the main door. There was no sign at the side door.”', '“我从正门找到了服务台，但侧门没有指引。”'),
          revise: pair('Test the side entrance.', '从侧门试走一次。'),
          next: pair('Walk the route from the side entrance with first-time visitors and add guidance wherever they get stuck.', '和初次到访的读者一起从侧门走一遍，在容易迷路的地方补充指引。')
        },
        {
          title: pair('Checkout desk prompt', '借还书处口头指引'),
          detail: pair('Ask checkout staff to point people to the information desk.', '请借还书处的工作人员告诉读者怎么去服务台。'),
          result: 12,
          output: pair('Output: One short directions script shared with checkout staff.', '服务产出：给借还书处的工作人员提供了一段简短的路线说明。'),
          feedback: pair('“When the desk was busy, I couldn’t get directions without joining the line.”', '“借还书处忙的时候，我得排队才能问路。”'),
          revise: pair('Put directions by the queue.', '在排队处旁放指引。'),
          next: pair('Add a readable sign next to the queue so people can find the desk independently.', '在排队处旁边试放一块易读的指引牌，让读者不用排队也能自己找到服务台。')
        }
      ]
    }
  };

  const card = (q, options, answer, explain) => ({ q, options, answer, explain });
  const quiz = [
    card(pair('Which evidence best shows that finding the lost-and-found is a real problem?', '哪项证据最能说明失物招领处确实不好找？'), [
      pair('Several users describe getting lost, and staff report the same difficulty.', '几位使用者说找不到路，工作人员也反映了同样的问题。'), pair('A volunteer likes a poster design.', '一位志愿者喜欢某款海报。'), pair('The shelf has three sections.', '招领架分成三个区。'), pair('The team can print ten signs.', '团队能打印十张标志。')
    ], 0, pair('People who use and run the service give direct evidence of a barrier. Their accounts help the team decide what to test.', '使用和管理这项服务的人都指出了实际困难。这些信息能帮团队确定先试什么。')),
    card(pair('Who should help agree on roles and how to count returns before the trial?', '试行前，团队应当和谁商定分工与记录方法？'), [
      pair('A shop that sells markers', '销售记号笔的商家'), pair('The staff who run the lost-and-found', '负责失物招领的工作人员'), pair('The people who print leaflets', '印制宣传单的人'), pair('A friend who never uses the site', '从未使用这个场地的朋友')
    ], 1, pair('The staff manage the service and can help set a safe, consistent way to check and count returns.', '工作人员管理这项服务，能帮助团队用安全、一致的方法核对并记录归还情况。')),
    card(pair('Which number measures a service outcome?', '哪个数字能衡量服务成效？'), [
      pair('Number of volunteers on the team', '团队的志愿者人数'), pair('Number of shelf labels printed', '打印出的分类标签数'), pair('Share of logged items returned within five open days', '登记物品中在 5 个开放日内归还给失主的比例'), pair('Number of meetings held', '召开会议的次数')
    ], 2, pair('A return rate describes a change the service aims to achieve. Labels and meetings describe the work completed.', '归还率反映了服务希望改善的结果。标签数和会议次数反映的是完成了哪些工作。')),
    card(pair('The return rate rose from 30% to 70%. By how much did it rise?', '归还率从 30% 升到 70%，上升了多少？'), [
      pair('30 percentage points', '30 个百分点'), pair('70 percentage points', '70 个百分点'), pair('100 percentage points', '100 个百分点'), pair('40 percentage points', '40 个百分点')
    ], 3, pair('Subtract 30 from 70 to get a gap of 40 percentage points.', '用 70 减去 30，得到 40 个百分点。')),
    card(pair('What makes a before-and-after return-rate comparison more useful?', '怎样做能让试行前后的归还率更有可比性？'), [
      pair('Use the same logging rules and follow each item for five open days.', '用同样的规则登记，每件物品都跟踪 5 个开放日。'), pair('Count coats before and bottles after.', '试行前只数外套，试行后只数水杯。'), pair('Follow the first group for one day and the second for five.', '第一批只跟踪一天，第二批跟踪五天。'), pair('After the change, count only items someone claims.', '改进之后只统计有人认领的物品。')
    ], 0, pair('Keep the inclusion rules and the time window consistent, so changes in counting are less likely to explain the difference.', '保持登记范围和跟踪时间一致，可以减少记录方法不同对结果的影响。')),
    card(pair('Which is a responsible way to ask for feedback?', '哪种做法能负责任地收集反馈？'), [
      pair('Require a name from everyone who responds.', '要求每位反馈者留下姓名。'), pair('Explain the purpose, make it optional, and keep anonymous notes.', '说明用途，由对方自愿参加，只保留匿名记录。'), pair('Record a conversation and post it with the results.', '录下交谈内容，和结果一起发布。'), pair('Ask people to include their phone numbers.', '请对方附上手机号码。')
    ], 1, pair('Voluntary, anonymous feedback helps the team learn about barriers while protecting the people who respond.', '自愿提供的匿名反馈既能帮助团队发现困难，也能保护反馈者的隐私。')),
    card(pair('The library reaches its target, but visitors entering from the side door still get lost. What should the team do next?', '图书馆达到了目标，但从侧门进来的读者还是会迷路。团队下一步该怎么做？'), [
      pair('Declare that all visitors can find the desk now.', '宣布现在所有读者都能找到服务台了。'), pair('Print more signs for the main door.', '给正门多印几张标志。'), pair('Walk the side route with visitors and test directions there.', '和读者从侧门走一遍，在那里试用新的指引。'), pair('Stop asking about route problems.', '以后不再询问路线问题。')
    ], 2, pair('The target tells you about total returns. Feedback helps you find and address a barrier that remains.', '目标反映总体归还情况，反馈能帮你发现并解决仍然存在的困难。')),
    card(pair('Two projects recommend different signs. How could the partner and volunteers decide which to test?', '两个方案推荐的指引不同，合作方和志愿者怎样决定先试哪一个？'), [
      pair('Pick the idea from the person who speaks first.', '选第一个发言的人提出的办法。'), pair('Use whichever sign has the most words.', '选字最多的指引。'), pair('Put up both everywhere and skip the trial.', '到处同时贴上两种指引，跳过试行。'), pair('Compare the evidence and resources together and agree on a small trial.', '一起比较现有证据和可用资源，商定一个小规模试行方案。')
    ], 3, pair('Listening and comparing trade-offs help a group pick a manageable action it can evaluate.', '听取意见并比较利弊，能帮大家选出做得到、也能检验的行动方案。'))
  ];

  function newCase() {
    return { project: '', week1: '', week2: '', open: [false, false], seen: [false, false], need: '', needMessage: '', verified: false, trial: null, claim: '', revision: '', reflection: false, planMessage: '', reflectMessage: '' };
  }

  const cases = { school: newCase(), library: newCase() };
  let current = 'school';
  const state = () => cases[current];
  const model = () => choices[current];
  const otherCase = () => current === 'school' ? 'library' : 'school';
  const put = (id, text) => { $(`#${id}`).textContent = L(text); };
  const rate = (found, total) => 100 * found / total;
  const rateText = (found, total) => fmt(T.rate, { rate: rate(found, total), found, total });
  const goalFor = (data, project) => rate(project.result, data.total) >= data.target ? T.met : T.below;
  const gainText = (data, project) => fmt(T.gain, { change: rate(project.result - data.baseline, data.total), goal: L(goalFor(data, project)) });
  const summaryText = (data, project) => fmt(T.summary, { before: rate(data.baseline, data.total), after: rate(project.result, data.total), goal: L(goalFor(data, project)) });

  function selectOptions(id, options, value) {
    const select = $(`#${id}`);
    select.replaceChildren(...[['', T.select], ...options].map(([key, text]) => new Option(L(text), key)));
    select.value = value;
  }

  function status(id, message, isError = false) {
    const element = $(`#${id}`);
    element.dataset.kind = isError ? 'error' : '';
    const text = message ? L(T[message]) : '';
    if (element.textContent !== text) element.textContent = text;
  }

  function renderCase() {
    const data = model(), st = state();
    $$('[data-case]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.case === current)));
    put('sc-context', data.context);
    put('sc-goal', data.goal);
    put('sc-baseline-number', `${rate(data.baseline, data.total)}%`);
    put('sc-baseline-caption', data.caption);
    $('#sc-interviews').innerHTML = data.interviews.map(([title, quote], i) => `
      <details ${st.open[i] ? 'open' : ''}><summary data-sc-line>${L(title)}</summary><blockquote data-sc-line>${L(quote)}</blockquote></details>`).join('');
    $$('#sc-interviews details').forEach((entry, i) => entry.addEventListener('toggle', () => {
      if (!entry.isConnected) return;
      st.open[i] = entry.open;
      if (entry.open) st.seen[i] = true;
    }));
    $('#sc-projects').innerHTML = data.projects.map((project, i) => `
      <label class="sc-choice"><input type="radio" name="project" value="${i}" required ${st.project === String(i) ? 'checked' : ''}>
      <span><strong data-sc-line>${L(project.title)}</strong><small data-sc-line>${L(project.detail)}</small></span></label>`).join('');
    selectOptions('sc-need', data.needs, st.need);
    selectOptions('sc-week1', weeks, st.week1);
    selectOptions('sc-week2', weeks, st.week2);
    renderStatuses();
    renderTrial();
  }

  function renderStatuses() {
    const st = state();
    if (st.needMessage === 'verified') {
      $('#sc-need-status').dataset.kind = '';
      put('sc-need-status', model().needWhy);
    } else status('sc-need-status', st.needMessage, true);
    status('sc-plan-status', st.planMessage, !['ready', 'edit', 'reset'].includes(st.planMessage));
    status('sc-reflect-status', st.reflectMessage, !['reviseEdit', 'reflectDone'].includes(st.reflectMessage));
  }

  function renderTrial() {
    const data = model(), st = state();
    $('#sc-evaluation').hidden = !st.trial;
    $('#sc-wait').hidden = !!st.trial;
    if (!st.trial) return;
    const project = data.projects[st.trial.project];
    put('sc-trial', fmt(T.trial, { name: L(project.title) }));
    $('#sc-meters').innerHTML = [[T.before, data.baseline], [T.after, project.result]].map(([title, found]) => `
      <div class="sc-meter"><p class="sc-meter-label"><span data-sc-line>${L(title)}</span><strong data-sc-line>${rateText(found, data.total)}</strong></p>
      <div class="sc-track" aria-hidden="true"><div class="sc-fill" style="width:${rate(found, data.total)}%"></div></div></div>`).join('');
    put('sc-change', gainText(data, project));
    put('sc-output', project.output);
    put('sc-feedback', project.feedback);
    selectOptions('sc-claim', Object.entries({ broad: T.overclaim, evidence: T.evidenceClaim, count: T.countClaim }), st.claim);
    selectOptions('sc-revision', Object.entries({ same: T.untested, privacy: T.privacy, supported: project.revise }), st.revision);
    renderReflection();
  }

  function renderReflection() {
    const data = model(), st = state();
    $('#sc-reflection').hidden = !st.reflection;
    if (!st.reflection) return;
    const project = data.projects[st.trial.project];
    $('#sc-reflection-list').innerHTML = [[T.project, project.title], [T.observed, summaryText(data, project)], [T.next, project.next]].map(([title, content]) =>
      `<dt>${L(title)}</dt><dd>${L(content)}</dd>`).join('');
    put('sc-other', current === 'school' ? T.libraryAgain : T.schoolAgain);
  }

  function openCase(name) {
    stopReading();
    rememberInterviews();
    current = name;
    renderCase();
  }

  function rememberInterviews() {
    const st = state();
    $$('#sc-interviews details').forEach((entry, i) => {
      st.open[i] = entry.open;
      st.seen[i] ||= entry.open;
    });
  }

  function run(event) {
    event.preventDefault();
    stopReading();
    const st = state();
    let issue;
    if (!st.verified) issue = ['checkNeed', '#sc-need'];
    else if (st.project === '') issue = ['missing', 'input[name="project"]'];
    else if (!st.week1) issue = ['week1', '#sc-week1'];
    else if (!st.week2) issue = ['week2', '#sc-week2'];
    else if (st.week1 !== 'prep') issue = ['prepare', '#sc-week1'];
    else if (st.week2 !== 'launch') issue = ['deliver', '#sc-week2'];
    if (issue) {
      st.planMessage = issue[0];
      renderStatuses();
      $(issue[1]).focus();
      return;
    }
    if (st.trial?.project !== st.project) {
      Object.assign(st, { trial: { project: st.project }, claim: '', revision: '', reflection: false, reflectMessage: '' });
    }
    st.planMessage = 'ready';
    renderStatuses();
    renderTrial();
    $('#evaluation-heading').focus();
  }

  function checkNeed(event) {
    event.preventDefault();
    stopReading();
    const st = state();
    const unread = $$('#sc-interviews details').find((item, i) => !st.seen[i] && !item.open);
    if (unread) st.needMessage = 'openInterviews';
    else if (!st.need) st.needMessage = 'pickNeed';
    else if (st.need !== 'directions') st.needMessage = 'retryNeed';
    else st.needMessage = 'verified';
    st.verified = st.needMessage === 'verified';
    if (st.verified && st.planMessage === 'checkNeed') st.planMessage = '';
    renderStatuses();
    if (unread) $('summary', unread).focus();
    else if (!st.verified) $('#sc-need').focus();
  }

  function reflect(event) {
    event.preventDefault();
    stopReading();
    const st = state();
    const claimError = { '': 'claimMissing', broad: 'claimTooBroad', count: 'claimWrongMeasure' }[st.claim];
    const revisionError = { '': 'revisionMissing', same: 'reviseUntested', privacy: 'revisePrivacy' }[st.revision];
    st.reflection = !claimError && !revisionError;
    st.reflectMessage = claimError || revisionError || 'reflectDone';
    renderStatuses();
    renderReflection();
    $(claimError ? '#sc-claim' : revisionError ? '#sc-revision' : '#sc-reflection-heading').focus();
  }

  let activeReader = null;
  const speakText = element => {
    const copy = element.cloneNode(true);
    $$('rt,rp,.py,[aria-hidden="true"]', copy).forEach(node => node.remove());
    return Lab.speechNorm(copy.textContent);
  };

  function stopReading() {
    if (!activeReader) return;
    const previous = activeReader;
    activeReader = null;
    previous.setAttribute('aria-pressed', 'false');
    previous.textContent = L(previous.closest('.sc-quiz') ? T.readQuiz : T.read);
    Lab.stopSpeech();
  }

  function readSection(button) {
    const wasReading = activeReader === button;
    stopReading();
    if (wasReading) return;
    const scope = button.closest('[data-sc-scope]');
    const selector = 'p,h1,h2,h3,h4,blockquote,figcaption,dt,dd,legend,summary,option,[data-sc-line],[data-zh],a,button,img,.qtext,.feedback,.explain';
    const lines = $$(selector, scope).filter(element => {
      if (element.matches('[data-sc-read],figcaption') && element.children.length) return false;
      if (element.matches('[data-sc-read]') || element.closest('[hidden],[aria-hidden="true"]')) return false;
      const details = element.closest('details:not([open])');
      return !details || element.matches('summary');
    }).filter(element => {
      if (element.matches('option')) return element.parentElement.getClientRects().length > 0;
      return element.getClientRects().length > 0 && !element.querySelector('[data-sc-line],[data-zh],a,p');
    }).flatMap(element => {
      if (element.matches('img')) return [element.alt];
      if (!element.matches('.qtext')) return [speakText(element)];
      const copy = element.cloneNode(true);
      const label = $('[data-noread]', copy);
      if (!label) return [speakText(copy)];
      label.remove();
      return [speakText(label), speakText(copy)];
    }).filter(Boolean);
    if (!lines.length) return;
    activeReader = button;
    button.setAttribute('aria-pressed', 'true');
    button.textContent = L(T.stop);
    let index = 0;
    const next = ok => {
      if (activeReader !== button) return;
      if (ok === false || index >= lines.length) { stopReading(); return; }
      Lab.speak(lines[index++], { lang: Lab.lang, inner: true, onend: next });
    };
    Lab.unhalt();
    next(true);
  }

  function topicAvailable(subjectId, topicId) {
    return !!window.LAB_CATALOG?.find(subject => subject.id === subjectId)?.topics.find(topic => topic.id === topicId && !topic.soon);
  }

  function localizeShared() {
    document.title = `${L(T.title)} · ${L(Lab.UI.home)}`;
    const nav = $('.lab-nav');
    if (nav) {
      const crumbHost = $('.crumb', nav);
      const crumbTitle = $('.t > span', crumbHost || nav);
      if (crumbTitle) crumbTitle.textContent = L(T.crumb);
      if (crumbHost && !Lab.topic) {
        const current = $('.sc-preview-title', crumbHost) || crumbHost.appendChild(document.createElement('span'));
        current.className = 't sc-preview-title';
        current.textContent = `/ ${L(T.crumb)}`;
      }
      for (const [selector, text] of [['.lab-voice', T.voice], ['.lab-theme', T.theme]]) {
        const button = $(selector, nav);
        if (button) {
          button.title = L(text);
          button.setAttribute('aria-label', L(text));
        }
      }
      $$('.lab-lang button', nav).forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang)));
      const voicePanel = $('.lab-vpanel');
      if (voicePanel) voicePanel.remove();
    }
    const footer = $('.lab-footer');
    if (footer) {
      $('p', footer).textContent = L(T.std);
      if (!$('.pn', footer)) {
        const links = document.createElement('div');
        links.className = 'pn';
        links.innerHTML = `<a class="card prev" href="../index.html#projects" data-lab-link><small data-zh="${T.overview.zh}">${T.overview.en}</small><b data-zh="${T.catalog.zh}">${T.catalog.en}</b></a>`;
        footer.prepend(links);
      }
      $$('.pn > a', footer).forEach(link => {
        const id = link.getAttribute('href').split('?')[0].replace(/\.html$/, '');
        if (id.startsWith('../') || topicAvailable('projects', id)) return;
        const hub = document.createElement('a');
        hub.className = link.className;
        hub.href = '../index.html#projects';
        hub.dataset.labLink = '';
        hub.innerHTML = `<small data-zh="${T.overview.zh}">${T.overview.en}</small><b data-zh="${T.catalog.zh}">${T.catalog.en}</b>`;
        const siblings = $$('.pn > a', footer);
        if (siblings.some(other => other.getAttribute('href').includes('#projects'))) link.remove();
        else link.replaceWith(hub);
      });
      Lab.translate(footer);
    }
    $$('[data-alt-zh]').forEach(image => { image.alt = Lab.lang === 'zh' ? image.dataset.altZh : image.dataset.altEn; });
  }

  const translations = value => {
    if (!value || typeof value !== 'object') return [];
    if ('en' in value && 'zh' in value) return [[value.en, 'en'], [value.zh, 'zh']];
    return Object.values(value).flatMap(translations);
  };

  function registerSpeech() {
    const quizFeedback = [...translations(Lab.UI.right), ...quiz.flatMap(question => ['en', 'zh'].map(lang => [Lab.UI.wrong[lang] + question.options[question.answer][lang], lang]))];
    Lab.readAll(() => {
      const rows = [...translations([T, choices, weeks, Lab.UI.nextQ, Lab.UI.again]).filter(([line]) => !line.includes('{')), ...quizFeedback];
      $$('[data-zh]').forEach(element => rows.push(...translations(pair(element.dataset.en, element.dataset.zh))));
      $$('[data-alt-zh]').forEach(image => rows.push(...translations(pair(image.dataset.altEn, image.dataset.altZh))));
      for (const lang of ['en', 'zh']) {
        const f = (text, values) => Object.entries(values).reduce((line, [key, value]) => line.replace(`{${key}}`, value), text[lang]);
        for (const data of Object.values(choices)) {
          const before = rate(data.baseline, data.total);
          rows.push([`${before}%`, lang], [f(T.rate, { rate: before, found: data.baseline, total: data.total }), lang]);
          for (const project of data.projects) {
            const after = rate(project.result, data.total), goal = goalFor(data, project)[lang];
            rows.push([f(T.trial, { name: project.title[lang] }), lang], [f(T.rate, { rate: after, found: project.result, total: data.total }), lang]);
            rows.push([f(T.gain, { change: after - before, goal }), lang], [f(T.summary, { before, after, goal }), lang]);
          }
        }
        for (let n = 0; n <= quiz.length; n++) {
          if (n) rows.push([f(Lab.UI.q, { n, t: quiz.length }), lang]);
          rows.push([f(Lab.UI.done, { s: n, t: quiz.length }), lang]);
        }
      }
      return rows;
    });
    if (Lab.collectAll && Lab.registerPool) {
      Lab.registerPool([...translations(quiz), ...quizFeedback]);
    }
  }

  function initializeQuiz() {
    const host = $('#sc-quiz-body');
    Lab.quiz(host, quiz, { count: quiz.length, pool: quiz });
    const prompt = $('.qtext', host);
    prompt.tabIndex = -1;
    prompt.setAttribute('role', 'heading');
    prompt.setAttribute('aria-level', '3');
    $('.explain', host).tabIndex = -1;
    $('.feedback', host).setAttribute('role', 'status');
    host.addEventListener('click', event => {
      if (event.target.closest('.opt,.qnext')) stopReading();
      if (event.target.closest('.opt')) $('.explain', host).focus();
      if (event.target.closest('.qnext')) prompt.focus();
    });
  }

  Lab.ready(() => {
    $$('[data-alt-zh]').forEach(image => { image.dataset.altEn = image.alt; });
    $$('[data-case]').forEach(button => button.addEventListener('click', () => openCase(button.dataset.case)));
    $$('[data-sc-topic]').forEach(item => { item.hidden = !topicAvailable(...item.dataset.scTopic.split('/')); });
    $('#sc-need').addEventListener('change', event => {
      const st = state();
      st.need = event.target.value;
      st.verified = false;
      st.needMessage = '';
      renderStatuses();
    });
    $('#sc-needs').addEventListener('submit', checkNeed);
    $('#sc-plan').addEventListener('change', event => {
      const st = state();
      st[event.target.name] = event.target.value;
      st.planMessage = st.trial ? 'edit' : '';
      renderStatuses();
    });
    $('#sc-plan').addEventListener('submit', run);
    $('#sc-reset').addEventListener('click', () => {
      stopReading();
      cases[current] = newCase();
      state().planMessage = 'reset';
      renderCase();
    });
    $('#sc-reflect').addEventListener('change', event => {
      const st = state();
      st[event.target.id === 'sc-claim' ? 'claim' : 'revision'] = event.target.value;
      st.reflectMessage = st.reflection ? 'reviseEdit' : '';
      st.reflection = false;
      renderStatuses();
      renderReflection();
    });
    $('#sc-reflect').addEventListener('submit', reflect);
    $('#sc-other').addEventListener('click', () => {
      openCase(otherCase());
      $(`[data-case="${current}"]`).focus();
    });
    $$('[data-sc-read]').forEach(button => {
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', () => readSection(button));
    });
    document.addEventListener('keydown', event => { if (event.key === 'Escape') stopReading(); });
    initializeQuiz();
    registerSpeech();
    Lab.onLang(() => {
      stopReading();
      rememberInterviews();
      localizeShared();
      renderCase();
    });
  });
})();
