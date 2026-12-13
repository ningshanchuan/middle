(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const rows = texts => texts.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  const format = (template, values) => template.replace(/\{(\w+)\}/g, (_, name) => values[name]);

  const roles = {
    library: pair('Library staff responsible for the entrance', '负责入口管理的图书馆工作人员'),
    agency: pair('The administrative agency authorized to enforce the rule', '依法有权执行该规定的行政机关'),
    review: pair('The authority that handles administrative reconsideration', '有管辖权的行政复议机关'),
    lawmakers: pair('The body with the power to amend the rule', '有权修改该规定的立法机关'),
    commenters: pair('Readers voting in the library’s online comments', '在图书馆留言区投票的读者')
  };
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
      explain: pair('In this case, the people’s court reviews the evidence and applies the law. The lawmaking body seeks public input, the agency checks the entrance, and library staff keep it clear.', '本例中，人民法院审查证据、依法裁判。立法机关征求意见，主管部门检查通道，图书馆工作人员平时负责保持通道畅通。')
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
      explain: pair('The library has not waived its right to respond. Under the Administrative Penalty Law, the agency must hear the library’s response before it can issue a penalty in this case.', '图书馆没有放弃陈述和申辩权。按《行政处罚法》，在本题情形下，行政机关要先听取图书馆的陈述和申辩，才能作出处罚决定。')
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
      explain: pair('Lawmakers can compare access problems at several libraries during repairs and hear from readers and staff. That helps them write a rule libraries can follow during repairs, using the required legal process.', '立法机关可以调查多家图书馆在维修期间遇到的通行问题，听取读者和馆员的意见，再按法定程序制定维修期间能实行的规定。')
    }
  ];

  const quizCount = 8;
  const quiz = $('#law-quiz');
  const entrance = $('#entrance');
  const cart = $('#cart-position');
  const cartValue = $('#cart-value');
  const replay = $('#replay-entrance');
  const entranceStatus = $('#entrance-status');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let entranceFrame = 0;
  let entranceState;

  function localized(element) {
    return L(pair(element.dataset.en ?? element.textContent, element.dataset.zh));
  }

  function showLayer(container, index) {
    [...container.children].forEach((element, i) => {
      if (i === index) element.removeAttribute('aria-hidden');
      else if (!element.hasAttribute('aria-hidden')) element.setAttribute('aria-hidden', 'true');
    });
  }

  function describeCart() {
    const percentage = `${cart.value}%`;
    const description = localized(entranceStatus.children[entranceState]);
    cart.setAttribute('aria-valuetext', Lab.lang === 'zh' ? `${percentage}，${description}` : `${percentage}, ${description}`);
    if (cartValue.value !== percentage) cartValue.value = percentage;
  }

  function placeCart(value) {
    const position = value / 100;
    const nextValue = String(Math.round(value));
    const nextState = Number(nextValue >= 65);
    const visitor = Math.max(0, (position - .65) / .35);
    entrance.style.setProperty('--cart-shift', `${position * 34}%`);
    entrance.style.setProperty('--visitor-shift', `${visitor * -118}%`);
    if (entranceState !== nextState) {
      entranceState = nextState;
      entrance.dataset.clear = String(Boolean(entranceState));
      showLayer(entranceStatus, entranceState);
    }
    if (cart.value !== nextValue) cart.value = nextValue;
    describeCart();
  }

  function stopEntrance() {
    cancelAnimationFrame(entranceFrame);
    entranceFrame = 0;
  }

  function playEntrance() {
    stopEntrance();
    if (reduceMotion.matches) {
      placeCart(100);
      return;
    }
    placeCart(0);
    const start = performance.now();
    function advance(now) {
      const elapsed = Math.max(0, now - start - 650);
      const progress = Math.min(elapsed / 1750, 1);
      const eased = progress ** 2 * (3 - 2 * progress);
      placeCart(eased * 100);
      entranceFrame = progress < 1 ? requestAnimationFrame(advance) : 0;
    }
    entranceFrame = requestAnimationFrame(advance);
  }

  function setupEntrance() {
    let observer;
    const stopAutoplay = () => {
      observer?.disconnect();
      stopEntrance();
    };
    placeCart(reduceMotion.matches ? 100 : 0);
    if (!reduceMotion.matches && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          observer.disconnect();
          playEntrance();
        }
      });
      observer.observe($('.law-scene', entrance));
    } else {
      playEntrance();
    }
    cart.addEventListener('pointerdown', stopAutoplay);
    cart.addEventListener('keydown', stopAutoplay);
    cart.addEventListener('input', () => {
      stopAutoplay();
      placeCart(Number(cart.value));
    });
    replay.addEventListener('click', () => {
      stopAutoplay();
      playEntrance();
    });
    reduceMotion.addEventListener('change', () => {
      stopAutoplay();
      if (reduceMotion.matches) placeCart(100);
    });
  }

  function renderScrubber(input, scenes, labels, current = 'step') {
    const index = Number(input.value) - 1;
    showLayer(scenes, index);
    [...labels.children].forEach((element, i) => {
      if (i === index) element.setAttribute('aria-current', current);
      else element.removeAttribute('aria-current');
    });
    const name = localized(labels.children[index]);
    input.setAttribute('aria-valuetext', `${input.value}/${input.max} · ${name}`);
  }

  function renderComparison() {
    const notice = $('#case-notice').checked;
    const response = $('#case-response').checked;
    $('#evidence-log').dataset.submitted = String(response);
    showLayer($('#procedure-feedback'), Number(notice) + 2 * Number(response));
  }

  function renderRepair() {
    const input = $('#repair-position');
    renderScrubber(input, $('#repair-scenes'), $('#repair-labels'), 'true');
    $$('.law-repair-branches > div').forEach((element, i) => {
      if (i === Number(input.value) - 1) element.setAttribute('aria-current', 'true');
      else element.removeAttribute('aria-current');
    });
  }

  function setupZoom(input) {
    const source = input.closest('.law-source');
    const output = $('output', input.parentElement);
    const render = () => {
      source.style.setProperty('--document-zoom', Number(input.value) / 100);
      output.value = `${input.value}%`;
      input.setAttribute('aria-valuetext', output.value);
    };
    input.addEventListener('input', render);
    render();
  }

  function audible(text) {
    return Lab.speechNorm(text.replace(/[\p{Extended_Pictographic}️‍▶↺]/gu, ' '));
  }

  function readVisible(root) {
    const selector = 'h1,h2,h3,h4,p,li,dt,dd,figcaption,a,legend,label,summary,.law-real > span,.law-range-ends span,.law-scene-sign,.law-repair-map span,.law-stamp span,.qtext,.qtext small,.feedback,.explain,button:not([data-law-read])';
    const lines = $$(selector, root).filter(el => el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden' && !el.closest('[aria-hidden=true],[data-noread]'));
    return [...new Set(lines.flatMap(el => {
      const units = Lab.readUnits(el);
      if (units) return units.parts;
      const plain = el.cloneNode(true);
      $$('rt,rp,.py,[data-noread],[aria-hidden=true]', plain).forEach(node => node.remove());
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
    setupEntrance();
    const route = $('#case-position');
    const routeMap = $('#case-route');
    const renderRoute = () => renderScrubber(route, $('#case-scenes'), routeMap);
    route.addEventListener('input', renderRoute);
    $('#repair-position').addEventListener('input', renderRepair);
    $$('.law-switches input').forEach(input => input.addEventListener('change', renderComparison));
    $$('.law-zoom input').forEach(setupZoom);
    $$('[data-law-read]').forEach(button => button.addEventListener('click', () => speakSection(button.dataset.lawRead)));
    Lab.quiz(quiz, questions, { count: quizCount, pool: questions });
    prepareQuiz();

    const title = pair('How Law Becomes Public Practice', '建设法治中国：从立法到守法');
    const descriptionMeta = $('#law-description');
    const description = pair(descriptionMeta.content, descriptionMeta.dataset.contentZh);
    const altText = $$('img[data-alt-zh]').map(img => [img, pair(img.alt, img.dataset.altZh)]);
    const home = pair('Genius Classroom', '天才课堂');
    const voice = pair('Read-aloud voice', '朗读声音');
    const subject = pair('Civics', '道德与法治');
    const map = pair('Case map', '案例流程图');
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
      routeMap.setAttribute('aria-label', L(map));
      describeCart();
      renderRoute();
      renderRepair();
      renderComparison();
    });

    const counters = (length, template, valuesFor) => Array.from({ length }, (_, i) => pair(
      format(template.en, valuesFor(i)), format(template.zh, valuesFor(i))
    ));
    const poolTexts = questions.flatMap(({ q, options, answer, explain }) => [q, ...options, explain,
      pair(Lab.UI.wrong.en + options[answer].en, Lab.UI.wrong.zh + options[answer].zh)]);
    Lab.readAll(() => [
      ...Lab.blockTexts($('main')),
      ...rows($$('main :is([data-zh], [data-zh-html])').filter(el => !el.closest('[data-noread]'))
        .map(el => pair(el.dataset.en ?? el.dataset.enHtml ?? el.textContent, el.dataset.zh ?? el.dataset.zhHtml))),
      ...rows([
        title, home, subject, voice, map, Lab.UI.theme, ...altText.map(([, alt]) => alt),
        ...counters(quizCount, Lab.UI.q, i => ({ n: i + 1, t: quizCount })),
        ...counters(quizCount + 1, Lab.UI.done, i => ({ s: i, t: quizCount })),
        Lab.UI.right, Lab.UI.nextQ, Lab.UI.again
      ])
    ].map(([value, lang]) => [audible(value), lang]));
    if (Lab.collectAll && Lab.registerPool) Lab.registerPool(rows(poolTexts).map(([value, lang]) => [audible(value), lang]));
  });
})();
