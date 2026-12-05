(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const rows = texts => texts.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  const format = (template, values) => template.replace(/\{(\w+)\}/g, (_, name) => values[name]);

  const chooseFirst = pair('Choose an option, then check it.', '请先选择一项，再核对。');
  const roles = {
    library: pair('Library staff responsible for the entrance', '负责入口管理的图书馆工作人员'),
    agency: pair('The administrative agency authorized to enforce the rule', '依法有权执行该规定的行政机关'),
    review: pair('The authority that handles administrative reconsideration', '有管辖权的行政复议机关'),
    lawmakers: pair('The body with the power to amend the rule', '有权修改该规定的立法机关'),
    commenters: pair('Readers voting in the library’s online comments', '在图书馆留言区投票的读者')
  };
  const situations = [
    {
      title: pair('Keep the entrance clear', '保持入口畅通'),
      story: pair('A visitor reaches the library and finds a cart blocking the signed accessible entrance. Who can check the entrance and arrange to clear the cart now?', '一位读者来到图书馆，发现有无障碍标识的入口被推车堵住了。谁可以马上查看情况并安排移开推车？'),
      choices: ['library', 'lawmakers', 'review'],
      answer: 'library',
      right: pair('Correct. Library staff can arrange to move the cart and keep the entrance clear. That puts the existing rule into practice.', '答对了！图书馆工作人员可以安排移开推车、保持入口畅通。这是在落实已经生效的规定。'),
      retry: pair('Try again. Look for the people who can take care of the entrance right now.', '再试一次。想想谁能马上到现场处理。')
    },
    {
      title: pair('Investigate a possible violation', '调查可能的违法行为'),
      story: pair('Reports of blocked access keep coming in. Who can investigate under the rule and, if there is a legal basis, start the penalty process?', '陆续有人反映入口被堵。谁可以依法调查，并在有法定依据时启动处罚程序？'),
      choices: ['review', 'agency', 'library'],
      answer: 'agency',
      right: pair('Correct. The authorized agency checks the evidence and follows the legal procedure before deciding whether it can impose a penalty.', '答对了！有管辖权的行政机关要核查证据、遵守法定程序，再决定是否可以作出处罚。'),
      retry: pair('Try again. Who has enforcement authority under the rule?', '再试一次。谁依法拥有执法权限？')
    },
    {
      title: pair('Ask for formal review', '依法申请审查'),
      story: pair('Suppose the agency has issued a penalty. The written decision lists administrative reconsideration as a remedy. Who can formally review the penalty through that route?', '假设行政机关已作出处罚，书面决定列明了行政复议这一救济途径。走这条途径，应当向谁申请审查处罚决定？'),
      choices: ['commenters', 'lawmakers', 'review'],
      answer: 'review',
      right: pair('Correct. The library can apply to the named administrative reconsideration authority within the applicable time limit. A people’s court can hear an administrative lawsuit where the law allows it.', '答对了！图书馆可以在法定期限内向决定书载明的复议机关申请行政复议。符合法定条件时，也可依法向人民法院提起行政诉讼。'),
      retry: pair('Try again. Look for the body that can formally review this decision through administrative reconsideration.', '再试一次。找出能通过行政复议正式审查这项决定的机关。')
    }
  ];
  const gap = {
    choices: ['agency', 'lawmakers', 'commenters'],
    answer: 'lawmakers',
    right: pair('Correct. The lawmaking body can study repair cases, hear from people who use accessible entrances and library staff, and consider a clear temporary-service requirement.', '答对了！有立法权的机关可以调查维修案例，听取使用无障碍入口的人和图书馆工作人员的意见，并研究怎样明确临时服务要求。'),
    retry: pair('Try again. A recurring gap calls for a change to the rule that applies to all libraries. Who has the power to consider that change?', '再试一次。这是多家图书馆反复遇到的情况，需要考虑修改共同适用的规定。谁有这项权限？')
  };
  const progressLabel = pair('Situation {n} of {t}', '第 {n} 项，共 {t} 项');
  const compare = [
    {
      label: pair('Both safeguards are missing.', '两项程序保障都缺失。'),
      reason: pair('The library cannot see the grounds for the proposed penalty or present its record. At this point the agency must hold off and complete the required steps.', '图书馆既不了解拟处罚的理由，也无法提交记录。行政机关应当暂缓决定，补做法定程序。')
    },
    {
      label: pair('The chance to respond is missing.', '缺少陈述和申辩的机会。'),
      reason: pair('The library knows the grounds, but its record goes unexamined. The agency must hear the response and recheck the evidence before deciding.', '图书馆已经知道拟处罚的理由，但记录还没有得到复核。行政机关应当先听取陈述和申辩，复核证据，再作出决定。')
    },
    {
      label: pair('Advance notice is missing.', '缺少事先告知。'),
      reason: pair('The library can speak, but it does not know what evidence or legal grounds it needs to address. The agency must give notice before deciding and give the library a chance to respond to it.', '图书馆可以说明情况，却不知道需要针对哪些证据和法律依据作出回应。行政机关应当先告知，再给图书馆回应的机会。')
    },
    {
      label: pair('Both safeguards are in place.', '两项程序保障都已落实。'),
      reason: pair('The library can respond to the grounds for the proposed penalty, and the agency can test the photo against the record. The evidence and law still determine the outcome.', '图书馆可以针对拟处罚的理由作出回应，行政机关也可以对照照片和记录核实情况。处理结果仍取决于证据和法律依据。')
    }
  ];

  const questions = [
    {
      q: pair('Who can change the wording of the public-access rule through the required procedures?', '谁可以依照法定程序修改这项无障碍规定？'),
      options: [roles.lawmakers, roles.library, roles.agency, roles.commenters], answer: 0,
      explain: pair('Changing a rule belongs to the body with lawmaking authority. It can use evidence from several libraries and seek public input before deciding.', '修改规定属于有立法权的机关的职责。决定前可以调查多家图书馆的情况，并征求公众意见。')
    },
    {
      q: pair('Which action is an example of strict law enforcement?', '下列哪项体现了严格执法？'),
      options: [pair('Issue a penalty before looking at the evidence', '还没查看证据就作出处罚'), pair('Verify the facts and follow the required procedure', '核查事实并遵守法定程序'), pair('Ask a court to move the cart', '请法院派人挪走推车'), pair('Vote online on how much to fine the library', '在网上投票决定罚款金额')], answer: 1,
      explain: pair('Strict enforcement means acting according to law, including checking the facts and following the required procedure. How severe the penalty is depends on the law and the facts.', '严格执法要求依法办事，包括查清事实、遵守法定程序。处罚轻重应当有事实和法律依据。')
    },
    {
      q: pair('Which action illustrates fair administration of justice?', '下列哪项体现了公正司法？'),
      options: [pair('A library worker posts the opening hours', '图书馆工作人员公布开放时间'), pair('A lawmaking body seeks public input', '立法机关听取公众意见'), pair('A people’s court reviews the evidence and applies the law in an administrative case', '人民法院在行政案件中审查证据、依法裁判'), pair('An agency checks an entrance', '行政机关检查通道')], answer: 2,
      explain: pair('In this example the court is hearing a case. Lawmaking, enforcement, and day-to-day compliance belong to other actors.', '这个例子里，人民法院正在依法审理案件。征求立法意见、检查通道以及日常落实规定，分别由其他主体负责。')
    },
    {
      q: pair('Which action illustrates respect for the law by all?', '下列哪项体现了全民守法？'),
      options: [pair('A court issues an administrative judgment', '人民法院作出行政判决'), pair('The public votes on a particular fine', '公众投票决定一项具体罚款'), pair('A lawmaking body publishes a draft for comment', '立法机关公布草案并征求意见'), pair('Library staff keep the signed accessible entrance clear every day', '图书馆工作人员每天保持有标识的无障碍入口畅通')], answer: 3,
      explain: pair('Following an access rule in daily work is compliance. It helps visitors use the entrance even when no inspection is taking place.', '在日常工作中落实通行规定就是守法。即使没有检查，读者也能从这个入口通行。')
    },
    {
      q: pair('Why should an agency explain the grounds before making a penalty decision?', '为什么行政机关要在处罚决定作出之前告知理由等事项？'),
      options: [pair('The affected party can understand the case and respond to it', '当事人可以了解情况并有针对性地回应'), pair('The agency can skip checking the evidence', '行政机关可以省去证据核查'), pair('The affected party automatically wins', '当事人自动胜诉'), pair('The proposed penalty takes effect as soon as notice is given', '一经告知，拟处罚就立即生效')], answer: 0,
      explain: pair('Advance notice tells the affected party what issue and evidence to address. Hearing the response helps the agency catch factual errors before making its decision.', '事先告知能让当事人知道需要针对哪些问题和证据作出说明。听取回应也有助于行政机关在决定前发现事实错误。')
    },
    {
      q: pair('The library was told the reasons but the agency refused to hear its response. The library did not waive its right. What should happen?', '图书馆已获知理由，但没有放弃陈述和申辩权。行政机关却拒绝听取回应。此时应当怎样处理？'),
      options: [pair('Decide now because notice was already given', '已经告知，可以立即作出决定'), pair('Hold off on deciding and hear the response', '暂缓作出决定，先听取陈述和申辩'), pair('Increase the penalty because the library objected', '因图书馆提出异议而加重处罚'), pair('Let online commenters make the decision', '让网上留言者作决定')], answer: 1,
      explain: pair('Notice and a chance to respond serve different purposes. Under the Administrative Penalty Law, the agency generally cannot make the decision while it refuses to hear a response.', '告知与听取陈述、申辩是两项不同的程序要求。按《行政处罚法》的规定，在本题情形下，行政机关不得作出处罚决定。')
    },
    {
      q: pair('The written decision lists administrative reconsideration. Which step uses that formal remedy?', '书面处罚决定列明了行政复议。哪一步属于这一正式救济途径？'),
      options: [pair('Post a complaint on the library’s message board', '在图书馆留言区发帖'), pair('Ask a friend to phone the inspection team', '请朋友给检查人员打电话'), pair('Apply to the competent reconsideration authority within the applicable time limit', '在法定期限内向有管辖权的行政复议机关提出申请'), pair('Ask a reader to vote on the penalty', '请一位读者对处罚投票')], answer: 2,
      explain: pair('An informal complaint may draw attention to the problem. Administrative reconsideration uses a designated authority and a formal application process under the law.', '反映情况可以引起有关方面的关注。行政复议则需要依法向有管辖权的机关提出申请。')
    },
    {
      q: pair('What can you learn from Article 4 of China’s Law on the Protection of Minors?', '中国《未成年人保护法》第四条提出了哪项要求？'),
      options: [pair('Only parents’ views may be heard', '只可以听取父母的意见'), pair('The article sets opening hours for public libraries', '该条规定了公共图书馆的开放时间'), pair('Each country uses the same review procedures', '各国使用相同的审查程序'), pair('Minors’ views should be heard when matters involving them are handled', '处理涉及未成年人的事项时，应当听取未成年人的意见')], answer: 3,
      explain: pair('Article 4 includes listening to minors’ views among the requirements for handling matters involving them. The people involved still weigh the evidence and apply the law.', '第四条把听取未成年人的意见列为处理相关事项时应当遵循的要求之一。有关人员仍要结合证据和法律规定处理。')
    },
    {
      q: pair('What does the 1789 National Archives facsimile show?', '美国国家档案馆的这份 1789 年影印件展示了什么？'),
      options: [pair('A congressional resolution proposing twelve amendments', '美国国会提出十二条修正案的决议'), pair('A final list containing only the ten amendments ratified in 1791', '只列出 1791 年获批的十条修正案的最终文本'), pair('A local library’s inspection report', '地方图书馆的执法检查报告'), pair('A court’s decision on an access dispute', '法院对通行争议作出的裁判')], answer: 0,
      explain: pair('The facsimile captures the proposal stage. Ten of those twelve proposed amendments were ratified in 1791 as the Bill of Rights.', '影印件记录的是提出修正案的阶段。十二条提案中有十条于 1791 年获批准，成为《权利法案》。')
    },
    {
      q: pair('Which change best illustrates evidence-informed lawmaking?', '哪种修改规定的做法最能体现科学立法？'),
      options: [pair('Rewrite the rule based on one anonymous comment alone', '只凭一条匿名留言就修改规定'), pair('Study real repair delays and hear from affected visitors and library staff', '调查实际维修情况，听取受到影响的读者和图书馆工作人员的意见'), pair('Leave every library to decide whether its entrance must be clear', '由各图书馆自行决定是否保持入口畅通'), pair('Ask inspectors to decide all future exceptions while writing a penalty', '由检查人员在作出处罚时决定今后所有例外情形')], answer: 1,
      explain: pair('Studying several cases and consulting the people affected helps lawmakers write a workable requirement through the proper process.', '调查多个案例，听取相关人员的意见，有助于有权机关按照法定程序制定切实可行的规定。')
    }
  ];

  const quizCount = 8;
  const quiz = $('#law-quiz');
  const route = $('#route-form');
  const gapForm = $('#gap-form');
  const routeTitle = $('#route-title');
  const next = $('#route-next');
  const finish = $('#route-finish');
  let step = 0;
  let routeResult = '';
  let gapResult = '';

  function setText(element, text) {
    const value = typeof text === 'string' ? text : L(text);
    if (element.dataset.lawValue === value) return;
    element.dataset.lawValue = value;
    element.textContent = value;
  }

  function makeChoices(host, item) {
    host.replaceChildren(...item.choices.map(key => {
      const label = document.createElement('label');
      const input = document.createElement('input');
      const text = document.createElement('span');
      input.type = 'radio';
      input.name = 'role';
      input.value = key;
      text.dataset.lawChoice = key;
      label.append(input, text);
      return label;
    }));
  }

  function showFeedback(element, item, result) {
    element.dataset.result = result;
    setText(element, result === 'choose' ? chooseFirst : item[result] || '');
  }

  function renderRoute() {
    const item = situations[step];
    setText($('#route-progress'), format(L(progressLabel), { n: step + 1, t: situations.length }));
    setText(routeTitle, item.title);
    setText($('#route-story'), item.story);
    showFeedback($('#route-feedback'), item, routeResult);
    next.hidden = routeResult !== 'right' || step === situations.length - 1;
    finish.hidden = routeResult !== 'right' || step !== situations.length - 1;
  }

  function showSituation(index) {
    step = index;
    routeResult = '';
    makeChoices($('#route-options'), situations[step]);
    translateChoices();
    renderRoute();
    routeTitle.focus();
  }

  function checkedResult(form, item) {
    const selected = $('input:checked', form);
    return selected ? (selected.value === item.answer ? 'right' : 'retry') : 'choose';
  }

  function translateChoices() {
    $$('[data-law-choice]').forEach(el => setText(el, roles[el.dataset.lawChoice]));
  }

  function renderComparison() {
    const index = Number($('#case-notice').checked) + 2 * Number($('#case-response').checked);
    const { label, reason } = compare[index];
    setText($('#procedure-result'), label);
    setText($('#procedure-reason'), reason);
    $('#procedure-result').dataset.result = index === 3 ? 'right' : 'retry';
  }

  function audible(text) {
    return Lab.speechNorm(text.replace(/[\p{Extended_Pictographic}️‍▶↺]/gu, ' '));
  }

  function readVisible(root) {
    const selector = 'h1,h2,h3,p,dt,dd,figcaption,a,legend,label span,summary,.qtext,.qtext small,.feedback,.explain,button:not([data-law-read])';
    const lines = $$(selector, root).filter(el => el.getClientRects().length && !el.closest('[aria-hidden=true]'));
    return [...new Set(lines.flatMap(el => {
      const units = Lab.readUnits(el);
      if (units) return units.parts;
      const plain = el.cloneNode(true);
      $$('rt,rp,.py', plain).forEach(node => node.remove());
      return [audible(plain.textContent)].filter(Boolean);
    }))];
  }

  function speakSection(selector) {
    const lines = readVisible($(selector));
    const lang = Lab.lang;
    Lab.stopSpeech();
    let index = 0;
    function readNext() {
      if (lang === Lab.lang && index < lines.length) {
        Lab.speak(lines[index++], { lang, inner: true, onend: ok => { if (ok) readNext(); } });
      }
    }
    readNext();
  }

  function prepareQuiz() {
    const question = $('.qtext', quiz);
    const feedback = $('.feedback', quiz);
    $('.qprog', quiz).setAttribute('aria-hidden', 'true');
    question.setAttribute('tabindex', '-1');
    feedback.setAttribute('role', 'status');
    feedback.setAttribute('aria-atomic', 'true');
    quiz.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (button?.matches('.opt')) {
        feedback.setAttribute('tabindex', '-1');
        feedback.setAttribute('aria-describedby', 'quiz-explanation');
        feedback.focus();
      }
      if (button?.matches('.qnext')) question.focus();
    });
    $('.explain', quiz).id = 'quiz-explanation';
  }

  Lab.ready(() => {
    makeChoices($('#route-options'), situations[step]);
    makeChoices($('#gap-options'), gap);
    route.addEventListener('submit', event => {
      event.preventDefault();
      routeResult = checkedResult(route, situations[step]);
      renderRoute();
    });
    route.addEventListener('change', () => { routeResult = ''; renderRoute(); });
    gapForm.addEventListener('submit', event => {
      event.preventDefault();
      gapResult = checkedResult(gapForm, gap);
      showFeedback($('#gap-feedback'), gap, gapResult);
    });
    gapForm.addEventListener('change', () => { gapResult = ''; showFeedback($('#gap-feedback'), gap, gapResult); });
    next.addEventListener('click', () => showSituation(step + 1));
    $('#route-reset').addEventListener('click', () => showSituation(0));
    $$('.law-switches input').forEach(input => input.addEventListener('change', renderComparison));
    $$('[data-law-read]').forEach(button => button.addEventListener('click', () => speakSection(button.dataset.lawRead)));
    Lab.quiz(quiz, questions, { count: quizCount, pool: questions });
    prepareQuiz();

    const title = pair('How Law Becomes Public Practice', '建设法治中国：从立法到守法');
    const descriptionMeta = $('meta[name=description]');
    const description = pair(descriptionMeta.content, descriptionMeta.dataset.contentZh);
    const altText = $$('img[data-alt-zh]').map(img => [img, pair(img.alt, img.dataset.altZh)]);
    const home = pair('Genius Classroom', '天才课堂');
    const voice = pair('Read-aloud voice', '朗读声音');
    const subject = pair('Civics', '道德与法治');
    const controls = [['.lab-nav .home', home], ['.lab-nav .crumb a', subject], ['.lab-voice', voice], ['.lab-theme', Lab.UI.theme]];

    Lab.onLang(() => {
      document.title = `${L(title)} · ${L(home)}`;
      descriptionMeta.content = L(description);
      altText.forEach(([img, alt]) => { img.alt = L(alt); });
      controls.forEach(([selector, label]) => {
        const control = $(selector);
        if (!control) return;
        control.setAttribute('aria-label', L(label));
        if (control.matches('button')) control.title = L(label);
      });
      $$('.lab-lang button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang)));
      translateChoices();
      renderRoute();
      renderComparison();
      showFeedback($('#gap-feedback'), gap, gapResult);
    });

    const counters = (length, template, valuesFor) => Array.from({ length }, (_, i) => pair(
      format(template.en, valuesFor(i)), format(template.zh, valuesFor(i))
    ));
    const poolTexts = questions.flatMap(({ q, options, answer, explain }) => [q, ...options, explain,
      pair(Lab.UI.wrong.en + options[answer].en, Lab.UI.wrong.zh + options[answer].zh)]);
    Lab.readAll(() => [
      ...Lab.blockTexts($('main')),
      ...rows($$('[data-zh]').map(el => pair(el.dataset.en ?? el.textContent, el.dataset.zh))),
      ...rows([
        chooseFirst, title, home, subject, voice, Lab.UI.theme, ...altText.map(([, alt]) => alt),
        ...Object.values(roles), ...situations.flatMap(item => [item.title, item.story, item.right, item.retry]),
        gap.right, gap.retry, ...compare.flatMap(({ label, reason }) => [label, reason]),
        ...counters(situations.length, progressLabel, i => ({ n: i + 1, t: situations.length })),
        ...counters(quizCount, Lab.UI.q, i => ({ n: i + 1, t: quizCount })),
        ...counters(quizCount + 1, Lab.UI.done, i => ({ s: i, t: quizCount })),
        Lab.UI.right, Lab.UI.nextQ, Lab.UI.again
      ]).map(([text, lang]) => [audible(text), lang])
    ]);
    if (Lab.collectAll && Lab.registerPool) Lab.registerPool(rows(poolTexts).map(([text, lang]) => [audible(text), lang]));
  });
})();
