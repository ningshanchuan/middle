(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({en, zh});
  const title = pair('Audit AI Before a School Uses It', '智慧社会：审核人工智能方案');

  const copy = {
    front: pair('Front entrances', '正门入口'),
    side: pair('Side entrances', '侧门入口'),
    overall: pair('All entrances', '全部入口'),
    correctCount: (right, total) => pair(`${right} of ${total} correct`, `${total} 项中判对 ${right} 项`),
    errors: (errors, total) => pair(`${errors} of ${total} wrong`, `${total} 项中判错 ${errors} 项`),
    prediction: pair('Model prediction', '模型预测'),
    site: pair('Verified on site', '现场核查'),
    predictsRamp: pair('Ramp detected', '检测到坡道'),
    predictsNoRamp: pair('Flagged as possibly missing a ramp', '可能没有坡道，已标记'),
    right: pair('Prediction matched the site check.', '预测与现场核查一致。'),
    falseFlag: pair('False alarm. The model flagged an entrance where a ramp exists.', '误报：这里有坡道，模型却把它标记为可能没有坡道。'),
    missedFlag: pair('Missed barrier. The model reported a ramp that wasn’t there.', '漏报：这里没有坡道，模型却判断有坡道。'),
    hasRamp: pair('A ramp is present.', '有坡道。'),
    noRamp: pair('The entrance has no ramp.', '入口没有坡道。'),
    patternOther: pair('Compare the two error counts. The front entrances have no errors, while the side entrances have three.', '比较两组的错误数量。正门入口没有错误，侧门入口有三个错误。'),
    patternSide: pair('Yes. The model made errors at three of four side entrances. The 75% overall accuracy hides that it judged only one of four side entrances correctly.', '答对了。模型在四个侧门入口中判断错了三个。如果只看总体正确率 75%，就会忽略侧门入口的正确率只有四分之一。'),
    caption: {
      keep: pair('The older image shows a ramp. Today’s site check shows that its gate is locked.', '旧照片能证明那里有坡道。今天的现场核查发现，坡道尽头的门锁着。'),
      revise: pair('That matches today’s site check. Give the verified alternative and the date it was checked.', '这和今天的现场核查一致。请给出核实过的备选路线，并标明核查日期。'),
      guess: pair('The ramp still exists. Mark the current closure and show the route visitors can use.', '坡道还在。地图应标明目前无法通行，并给出访客可以走的路线。')
    },
    reviewCount: (checked, total, missed) => pair(`Review ${checked} of ${total} entrances. The rule misses ${missed} of the model’s errors.`, `共 ${total} 个入口，人工复核 ${checked} 个。有 ${missed} 处模型错误未送检。`),
    review: {
      flags: pair('One entrance has no ramp, but the model reported one. That entrance never reaches a reviewer under this rule.', '模型把一个没有坡道的入口判成了有坡道。在这条规则下，这个入口不会送人工复核。'),
      side: pair('This catches all the errors in this test if reviewers check the site evidence. Front entrances can still fail on a new test.', '只要复核人员查阅现场证据，这条规则就能发现本次测试的全部错误。遇到新的正门样本时，模型仍可能出错。'),
      all: pair('This gives a person a chance to check every prediction. It takes more time, and route claims still need a current site check.', '这样每个预测都有人检查，所需时间也更多。要公布路线能否通行，仍要核对最新现场情况。')
    },
    deployment: {
      pilot: {
        flags: pair('For an internal pilot, widen the review rule first. Checking flags alone leaves a false ramp prediction unchecked. Compare the pilot with the manual workflow before publishing any route guidance.', '内部试用前，先扩大复核范围。只查被标记的入口，会漏掉一条“有坡道”的误判。公布路线信息前，再比较内部试用和纯人工方案。'),
        checked: pair('Try AI drafts privately with reviewers who can check the evidence. Compare errors and staff time with the manual workflow. Publish route guidance only after people verify it on site.', '可以先在内部试写草稿，由复核人员查证。再和纯人工方案比较错误数量和所需人力。路线信息经过现场核实后才能发布。')
      },
      limit: pair('Use AI for draft photo captions if a person can verify each one. Turn off AI route claims and ramp flags. Use site records to write the public route guidance.', '如果有人能逐条核对照片说明，可以让人工智能起草。停止使用模型给出的坡道标记和通行判断，公开路线信息由人工根据现场记录编写。'),
      defer: pair('Use the manually verified map while the team improves the data and plans a fresh test. Revisit the decision when there is enough time for review and better evidence on side entrances.', '先用人工核实过的地图，同时补充训练数据，并准备新的独立测试。等有足够人力复核、也有更充分的侧门测试证据时，再决定是否启用。')
    },
    videoError: pair('The player could not load the video. The YouTube link and the publisher’s video collection are below.', '播放器未能加载视频。可使用下方的 YouTube 链接或发布方的官方视频目录。'),
    footer: pair('Curriculum: AI and Smart Society, China’s Information Technology standards for grades 7–9.', '课程对应：义务教育信息科技第四学段（7–9 年级）“人工智能与智慧社会”。'),
    voice: pair('Read-aloud voice', '朗读声音')
  };

  const entrances = [
    ['front', 1, true, true, pair('Library', '图书馆')],
    ['front', 2, true, true, pair('Main office', '校务办公室')],
    ['front', 3, true, true, pair('Gym', '体育馆')],
    ['front', 4, true, true, pair('Arts building', '艺术楼')],
    ['front', 5, true, true, pair('Assembly hall', '礼堂')],
    ['front', 6, true, true, pair('Learning center', '学习中心')],
    ['front', 7, false, false, pair('Workshop', '工坊')],
    ['front', 8, false, false, pair('Garden room', '园艺活动室')],
    ['side', 1, true, false, pair('North entrance', '北侧入口')],
    ['side', 2, false, true, pair('Service wing', '后勤楼')],
    ['side', 3, true, false, pair('Courtyard', '内院')],
    ['side', 4, false, false, pair('Music wing', '音乐楼')]
  ].map(([group, number, actual, predicted, name]) => ({
    group, actual, predicted, name,
    code: group === 'front' ? pair(`F${number}`, `正 ${number}`) : pair(`S${number}`, `侧 ${number}`)
  }));

  const groupCases = {
    overall: entrances,
    front: entrances.filter(item => item.group === 'front'),
    side: entrances.filter(item => item.group === 'side')
  };
  const reviewRules = {
    flags: item => !item.predicted,
    side: item => item.group === 'side' || !item.predicted,
    all: () => true
  };
  const isError = item => item.actual !== item.predicted;
  const groups = ['front', 'side'];

  const quiz = [
    {
      q: pair('Which photos belong in a held-out test set?', '哪些照片适合放进独立测试集？'),
      options: [pair('New examples with independently checked labels', '模型没用过、标注经过独立核实的照片'), pair('The exact photos used to train the model', '训练模型时已经用过的照片'), pair('Only photos the model labeled correctly', '模型已经标对的照片'), pair('Only photos of the easiest entrance', '最容易识别的那个入口的照片')],
      answer: 0,
      explain: pair('The test estimates performance on new examples. Compare each prediction with a label checked independently of the model.', '独立测试用来估计模型在新样本上的表现。要把预测和经过人工独立核实的结果作比较。')
    },
    {
      q: pair('The model got 9 of 12 right, including 8 of 8 front entrances. What did it score on the side entrances?', '模型在 12 个入口中判断正确 9 个，其中 8 个正门入口全对。侧门入口答对了几个？'),
      options: [pair('One of four', '四个中答对一个'), pair('Three of four', '四个中答对三个'), pair('Two of four', '四个中答对两个'), pair('Four of four', '四个全部答对')],
      answer: 0,
      explain: pair('Subtract the 8 correct front entrances from the 9 correct overall. That leaves 1 correct out of 4 side entrances. The 75% overall score hides this gap.', '总共判对 9 个，减去判对的 8 个正门入口，只剩 1 个侧门入口。总正确率 75% 掩盖了这个差距。')
    },
    {
      q: pair('Which training-data change could help with the side-entrance errors?', '怎样调整训练数据，可能减少侧门入口的识别错误？'),
      options: [pair('Add varied side-entrance photos with checked labels for ramps and no ramps', '补充不同条件下的侧门照片，并核实有无坡道的标注'), pair('Copy the same front-entrance photos many times', '把同一批正门照片复制很多次'), pair('Label every side entrance as having a ramp', '把每个侧门入口都标成有坡道'), pair('Remove side entrances from the test results', '从测试结果中删掉侧门入口')],
      answer: 0,
      explain: pair('Add side-entrance photos taken at different angles and in different light. Check whether each photo shows a ramp. Use new test examples to see whether the model is more accurate.', '可补充不同角度和光线下的侧门照片，再核实每张照片有没有坡道。用新的独立样本检验模型是否判得更准。')
    },
    {
      q: pair('An AI caption says the north ramp is open today. Which is the best evidence?', '人工智能写道“北侧坡道今天开放”。哪条证据最能核实这句话？'),
      options: [pair('Today’s site check of the route and gate', '今天对路线和门的现场核查记录'), pair('An older photo that shows the ramp but misses the gate', '能看到坡道却没拍到门的旧照片'), pair('Another AI tool repeating the caption', '另一个人工智能工具给出的相同说明'), pair('A high overall score on detecting ramps', '坡道检测的总正确率很高')],
      answer: 0,
      explain: pair('Conditions can change. The current site check covers the route and gate that determine whether visitors can get through today.', '现场情况会变。今天的核查检查了整段路线和门，才能判断访客今天能不能走过去。')
    },
    {
      q: pair('Why did checking only flagged entrances miss an error?', '为什么只核查被标记的入口，还是会漏过错误？'),
      options: [pair('The model reported a ramp at one entrance that had none, so it never flagged that entrance.', '模型把一个没有坡道的入口判断为有坡道，因此没有标记它。'), pair('Every flag meant that a ramp had been detected.', '每个标记都表示检测到了坡道。'), pair('All front-entrance predictions were wrong.', '所有正门入口的预测都错了。'), pair('The test did not include any side entrances.', '测试中没有侧门入口。')],
      answer: 0,
      explain: pair('A missing-ramp flag catches the reviewer’s attention only when the model predicts no ramp. Incorrectly reporting a ramp can send visitors to the wrong place.', '只有模型判断可能没有坡道，入口才会被标记。把无坡道误判为有坡道，可能会把访客引到走不通的地方。')
    },
    {
      q: pair('Which photo is the best choice for this privacy-conscious audit?', '考虑隐私保护，哪张照片最适合用于这次审核？'),
      options: [pair('An approved photo of the entrance with no faces or readable IDs', '一张经许可拍摄的入口照片，画面中没有人脸或能辨认的证件'), pair('A hallway photo showing students’ faces and badges', '一张能看清学生面孔和胸牌的走廊照片'), pair('An entrance photo linked to visitors’ full names', '一张附有访客全名的入口照片'), pair('A photo of a student’s private record next to the door', '一张拍到了门边学生个人档案的照片')],
      answer: 0,
      explain: pair('The audit needs a view of the entrance. Faces, names and readable IDs expose personal information without helping verify the ramp.', '审核需要看清入口。人脸、姓名和能辨认的证件会暴露个人信息，对核查坡道没有帮助。')
    },
    {
      q: pair('What is a good public fallback while the AI is being evaluated?', '评估人工智能工具期间，给公众提供哪种备选方案比较合适？'),
      options: [pair('A map with routes and dates verified by people on site', '使用标明核查日期、路线经过人工现场核实的地图'), pair('A map that shows only unverified AI captions', '使用只显示未经核实的人工智能说明的地图'), pair('A map that treats every ramp as open all day', '使用默认所有坡道全天开放的地图'), pair('A map that hides routes whenever the model is uncertain', '每当模型无法确定时就隐藏路线')],
      answer: 0,
      explain: pair('A map based on current site checks stays useful while the AI is tested. Give visitors a way to report a change or get updated guidance.', '用最新的现场核查记录制作地图，评估工具时访客也有可靠的信息可查。还应提供反馈变化或获取最新信息的渠道。')
    },
    {
      q: pair('What should the team check before expanding a small internal AI pilot?', '要扩大内部小范围试用，团队还应该检查什么？'),
      options: [pair('New test results for each entrance type, review capacity and whether the AI saves useful work', '各类入口的新测试结果、人工复核能力，以及工具是否真能节省工作量'), pair('Only whether the AI writes in a confident tone', '只看人工智能写得够不够肯定'), pair('Only whether it correctly names the library', '只看它能不能写对图书馆的名字'), pair('Only the earliest overall score', '只看最早一次测试的总分')],
      answer: 0,
      explain: pair('Count the errors separately for front and side entrances in the new tests. Check how many entrances staff can review and how much time the model saves overall. Use those results to decide whether to expand the pilot, limit it, or keep checking entrances by hand.', '分别看新测试中正门和侧门出了多少错。再看工作人员能复核多少入口，以及用了模型总共能省多少工时，据此决定扩大试用、缩小范围，还是继续用人工方案。')
    }
  ];

  const state = {entrance: 0, pattern: null, caption: null, review: 'flags', deployment: null, videoError: false};

  function entranceTitle(item) {
    return pair(`${item.code.en} · ${item.name.en}`, `${item.code.zh} · ${item.name.zh}`);
  }

  function entranceCopy(item) {
    return [entranceTitle(item), copy.prediction, item.predicted ? copy.predictsRamp : copy.predictsNoRamp,
      copy.site, item.actual ? copy.hasRamp : copy.noRamp, resultCopy(item)];
  }

  function resultCopy(item) {
    if (!isError(item)) return copy.right;
    return item.actual ? copy.falseFlag : copy.missedFlag;
  }

  function correctRate(key) {
    const items = groupCases[key];
    return Math.round(items.filter(item => !isError(item)).length / items.length * 100);
  }

  function statCopy(key) {
    const items = groupCases[key];
    const errors = items.filter(isError).length;
    const score = copy.correctCount(items.length - errors, items.length);
    const rate = correctRate(key);
    return [copy[key], key === 'overall' ? pair(`${rate}%`, `${rate}%`) : score,
      key === 'overall' ? score : copy.errors(errors, items.length)];
  }

  function reviewCopy(rule) {
    const review = reviewRules[rule];
    const checked = entrances.filter(review).length;
    const missed = entrances.filter(item => !review(item) && isError(item)).length;
    return [copy.reviewCount(checked, entrances.length, missed), copy.review[rule]];
  }

  function setFeedback(id, message, kind = '') {
    const target = $(id);
    target.textContent = L(message);
    target.dataset.kind = kind;
  }

  function paintRecord() {
    const item = entrances[state.entrance];
    const [name, model, prediction, site, finding, result] = entranceCopy(item).map(L);
    $('#audit-record').innerHTML = `<h4>${name}</h4><dl><div><dt>${model}</dt><dd>${prediction}</dd></div><div><dt>${site}</dt><dd>${finding}</dd></div></dl><p><strong>${result}</strong></p>`;
    $$('[data-audit-entrance]').forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === state.entrance));
    });
  }

  function markPressed(attribute, selected) {
    $$(`[${attribute}]`).forEach(button => {
      button.setAttribute('aria-pressed', String(button.getAttribute(attribute) === selected));
    });
  }

  function paintPattern() {
    markPressed('data-audit-pattern', state.pattern);
    const correct = state.pattern === 'side';
    setFeedback('#audit-pattern', state.pattern && (correct ? copy.patternSide : copy.patternOther), correct ? 'good' : 'caution');
  }

  function paintCaption() {
    $('#audit-map-entry').hidden = state.caption !== 'revise';
    setFeedback('#audit-caption-status', copy.caption[state.caption], state.caption === 'revise' ? 'good' : 'caution');
  }

  function paintReview() {
    const [count, detail] = reviewCopy(state.review).map(L);
    $('#audit-review').innerHTML = `<p>${count}</p><p>${detail}</p>`;
  }

  function paintDeployment() {
    markPressed('data-audit-deploy', state.deployment);
    const selected = copy.deployment[state.deployment];
    const pilot = state.deployment === 'pilot';
    setFeedback('#audit-deployment', pilot ? selected[state.review === 'flags' ? 'flags' : 'checked'] : selected,
      pilot && state.review === 'flags' ? 'caution' : '');
  }

  function updateLanguage() {
    $$('[data-audit-zh-label], [data-audit-zh-alt], [data-audit-zh-href]').forEach(node => {
      for (const attr of ['label', 'alt', 'href']) {
        const key = attr === 'label' ? 'aria-label' : attr;
        const zh = node.getAttribute('data-audit-zh-' + attr);
        if (!zh) continue;
        const saved = 'data-audit-en-' + attr;
        if (!node.hasAttribute(saved)) node.setAttribute(saved, node.getAttribute(key));
        node.setAttribute(key, Lab.lang === 'zh' ? zh : node.getAttribute(saved));
      }
    });
    for (const [selector, label] of [['.lab-voice', copy.voice], ['.lab-theme', Lab.UI.theme]]) {
      const button = $(selector);
      if (!button) continue;
      button.title = L(label);
      button.setAttribute('aria-label', L(label));
    }
    $('.lab-vpanel')?.remove();
    const footer = $('.lab-footer > p');
    if (footer) footer.textContent = L(copy.footer);
    if (!Lab.topic) document.title = `${L(title)} · ${L(Lab.UI.home)}`;
    $('#audit-results').innerHTML = ['overall', ...groups].map(key => {
      const [label, score, detail] = statCopy(key).map(L);
      return `<article class="audit-stat"><h4>${label}</h4><b>${score}</b><p>${detail}</p><span class="audit-stat-bar" aria-hidden="true" style="--audit-correct:${correctRate(key)}%"></span></article>`;
    }).join('');
    $$('.audit-group h4').forEach((heading, i) => { heading.textContent = L(copy[groups[i]]); });
    $$('[data-audit-entrance]').forEach((button, i) => {
      button.textContent = L(entrances[i].code);
      button.setAttribute('aria-label', L(entranceTitle(entrances[i])));
    });
    paintRecord();
    paintPattern();
    paintCaption();
    paintReview();
    paintDeployment();
    setFeedback('#audit-video-status', state.videoError && copy.videoError, 'caution');
  }

  function setupNavigation() {
    const crumb = $('.lab-nav .crumb');
    if (Lab.topic) {
      $('.t', crumb)?.setAttribute('aria-current', 'page');
      return;
    }
    if (!crumb || !Lab.subject) return;
    const current = document.createElement('span');
    current.className = 't';
    current.setAttribute('aria-current', 'page');
    const caption = document.createElement('span');
    caption.dataset.zh = title.zh;
    caption.textContent = title.en;
    current.append('/ ', caption);
    crumb.append(current);
    const footer = $('.lab-footer');
    if (!footer) return;
    const group = document.createElement('div');
    group.className = 'pn';
    const all = document.createElement('a');
    all.className = 'card all';
    all.href = '../index.html#cs';
    all.dataset.labLink = '';
    all.innerHTML = '<small data-zh="全部主题">All topics</small><b data-zh="计算机科学">Computer Science</b>';
    group.append(all);
    footer.prepend(group);
  }

  function buildEntrances() {
    $('#audit-entrances').innerHTML = groups.map(group => `<div class="audit-group" role="group" aria-labelledby="audit-group-${group}">
      <h4 id="audit-group-${group}"></h4><div class="audit-entrance-grid">
        ${entrances.map((item, i) => item.group === group ? `<button type="button" class="audit-action" data-audit-entrance="${i}" aria-controls="audit-record"></button>` : '').join('')}
      </div></div>`).join('');
    $$('[data-audit-entrance]').forEach(button => button.addEventListener('click', () => {
      Lab.stopSpeech();
      state.entrance = Number(button.dataset.auditEntrance);
      paintRecord();
    }));
  }

  function readTexts(rows) {
    Lab.stopSpeech();
    let position = 0;
    const next = () => {
      const text = rows[position++];
      if (text) Lab.speak(text, {lang: Lab.lang, inner: true, onend: next});
    };
    next();
  }

  function cleanText(node) {
    if (!node) return '';
    const clone = node.cloneNode(true);
    $$('rt,rp,.py,[aria-hidden="true"]', clone).forEach(child => child.remove());
    return clone.textContent.trim();
  }

  function registerReadAloud() {
    const staticRows = $$('.audit-hero [data-zh], .audit-hero [data-zh-html], main [data-zh], .audit-skip').map(node => {
      if (node.dataset.zhHtml == null) return pair(cleanText(node), node.dataset.zh);
      const translation = document.createElement('span');
      translation.innerHTML = node.dataset.zhHtml;
      return pair(cleanText(node), cleanText(translation));
    });
    $$('[data-audit-zh-alt], [data-audit-zh-label]').forEach(node => {
      const attr = node.hasAttribute('data-audit-zh-alt') ? 'alt' : 'label';
      staticRows.push(pair(node.getAttribute(attr === 'label' ? 'aria-label' : attr), node.getAttribute('data-audit-zh-' + attr)));
    });
    $$('[data-nav]').forEach(section => staticRows.push(pair(section.dataset.nav, section.dataset.navZh)));
    const rows = items => items.flatMap(item => ['en', 'zh'].map(lang => [item[lang], lang]));
    const auditRows = rows([
      ...staticRows, title, copy.footer, copy.voice, Lab.UI.theme, Lab.UI.home, Lab.UI.all, pair('Computer Science', '计算机科学'),
      ...Object.keys(groupCases).flatMap(statCopy),
      ...entrances.flatMap(item => [item.code, ...entranceCopy(item)]),
      copy.patternOther, copy.patternSide, ...Object.values(copy.caption),
      ...Object.keys(reviewRules).flatMap(reviewCopy), ...Object.values(copy.deployment.pilot),
      copy.deployment.limit, copy.deployment.defer, copy.videoError
    ]);
    Lab.readAll(() => [...auditRows, ...(Lab.blockTexts?.(document.body) || [])]);

    const quizRows = rows([
      Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
      ...quiz.flatMap((item, index) => [
        item.q, ...item.options, item.explain,
        pair(Lab.UI.wrong.en + item.options[item.answer].en, Lab.UI.wrong.zh + item.options[item.answer].zh),
        ...['q', 'done'].map(key => replaceQuizCount(key, index + 1))
      ]),
      replaceQuizCount('done', 0)
    ]);
    if (Lab.collectAll && Lab.registerPool) Lab.registerPool(quizRows);
    else Lab.readAll(() => quizRows);
  }

  function replaceQuizCount(key, number) {
    const format = text => text.replace('{t}', quiz.length).replace('{n}', number).replace('{s}', number);
    return pair(format(Lab.UI[key].en), format(Lab.UI[key].zh));
  }

  function setupQuiz() {
    const host = $('#audit-quiz');
    Lab.quiz(host, quiz, {count: quiz.length});
    const question = $('.qtext', host);
    const feedback = $('.feedback', host);
    const explanation = $('.explain', host);
    const next = $('.qnext', host);
    question.tabIndex = -1;
    feedback.setAttribute('aria-live', 'polite');
    feedback.setAttribute('aria-atomic', 'true');
    explanation.setAttribute('aria-live', 'polite');
    host.addEventListener('click', event => {
      if (event.target.closest('.opt')) {
        Lab.stopSpeech();
        styleQuiz();
        next.focus();
      } else if (event.target.closest('.qnext')) {
        Lab.stopSpeech();
        delete feedback.dataset.auditResult;
        question.focus();
      }
    });
    $('#audit-quiz-listen').addEventListener('click', () => {
      if (!$('.opt', host)) return readTexts([cleanText(question), cleanText(next)]);
      const counter = cleanText($('small', question));
      const prompt = Lab.readUnits(question)?.parts ?? [];
      readTexts([counter, ...prompt, ...$$('.opt', host).map(cleanText), cleanText(feedback), cleanText(explanation), next.offsetHeight ? cleanText(next) : ''].filter(Boolean));
    });
    function styleQuiz() {
      if (cleanText(feedback)) feedback.dataset.auditResult = cleanText(feedback) === L(Lab.UI.right) ? 'right' : 'wrong';
    }
    Lab.onLang(styleQuiz);
  }

  registerReadAloud();
  Lab.ready(() => {
    setupNavigation();
    buildEntrances();
    setupQuiz();
    Lab.onLang(updateLanguage);
    $$('[data-audit-pattern]').forEach(button => button.addEventListener('click', () => {
      state.pattern = button.dataset.auditPattern;
      paintPattern();
    }));
    $$('input[name="caption"]').forEach(input => input.addEventListener('change', () => {
      state.caption = input.value;
      paintCaption();
    }));
    $$('input[name="review"]').forEach(input => input.addEventListener('change', () => {
      Lab.stopSpeech();
      state.review = input.value;
      paintReview();
      paintDeployment();
    }));
    $$('[data-audit-deploy]').forEach(button => button.addEventListener('click', () => {
      state.deployment = button.dataset.auditDeploy;
      paintDeployment();
    }));
    $$('[data-audit-listen]').forEach(button => button.addEventListener('click', () => {
      const selectors = button.getAttribute('data-audit-listen');
      if (selectors.includes('.audit-evidence')) $('#audit-evidence').open = true;
      const blocks = selectors.split(',').flatMap(selector => $$('h4,p,dt,dd', $(selector)));
      if (selectors.includes('#audit-results')) {
        const metrics = ['overall', ...groups].flatMap(statCopy).map(L);
        readTexts([...metrics, ...entranceCopy(entrances[state.entrance]).map(L)]);
      } else {
        readTexts(blocks.map(cleanText));
      }
    }));
    const video = $('#audit-video');
    const videoDetails = $('#audit-video-details');
    videoDetails.addEventListener('toggle', () => {
      if (videoDetails.open && !video.hasAttribute('src')) video.src = video.dataset.src;
      if (!videoDetails.open) video.pause();
    });
    video.addEventListener('error', () => {
      state.videoError = true;
      setFeedback('#audit-video-status', copy.videoError, 'caution');
    });
    video.addEventListener('loadeddata', () => {
      state.videoError = false;
      setFeedback('#audit-video-status');
    });
  });
})();
