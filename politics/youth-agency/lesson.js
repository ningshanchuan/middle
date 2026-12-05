(() => {
  const { t, lan, yu, scenes, quiz } = window.youthAgency;
  const $ = (selector, root = document) => root.querySelector(selector);
  const L = Lab.L;
  const ui = {
    moments: t('Chat moments', '群聊片段'),
    clues: t('Check the clues', '查看线索'),
    reply: t('Choose Lan’s reply', '替小岚选一句回复'),
    replay: t('Replay the outcome', '回看结果'),
    perspective: t('Point of view', '回放视角'),
    listen: t('Read this moment aloud', '朗读这一段群聊'),
    tryAgain: t('Choose a different reply to compare outcomes.', '换一句回复，就能比较两次的结果。'),
    revise: t('Try another reply', '换一句回复'),
    first: t('First reply', '第一次回复'),
    current: t('Current reply', '这一次的回复'),
    change: t('What changed', '带来的变化'),
    next: t('Next moment', '看下一段'),
    finish: t('Try the quiz', '试试小测验'),
    reset: t('Chat reset. You can choose a new reply.', '群聊已重置，可以重新选择回复。'),
    results: t('See results', '查看结果'),
    standard: t('Revised Grade 7 civics · Spring, Unit 1: Making the Most of Adolescence', '统编《道德与法治》七年级下册 · 第一单元 珍惜青春时光'),
    review: t('Puberty and emotions', '青春期与情绪'),
    practice: t('Everyday puberty care', '青春期的日常照护'),
    groundwork: t('Review the basics', '回顾基础知识'),
    health: t('Health practice', '健康练习'),
    voice: t('Read-aloud voice', '朗读声音'),
    language: t('Language', '语言')
  };

  const stepHost = $('#agency-steps');
  const sceneHost = $('#agency-scene');
  const status = $('#agency-status');
  const quizHost = $('#agency-quiz');
  const quizCount = quiz.length;
  const attempts = scenes.map(() => ({ first: null, current: null, open: false, view: 'lan' }));
  let active = 0;
  let notice = null;

  function outcome(choice, view, label) {
    return `<article class="agency-outcome">
      <h4 data-chat-text>${L(label)}</h4>
      <blockquote data-chat-text>${L(choice.reply)}</blockquote>
      <p class="agency-thought" data-chat-text>${L(choice[view])}</p>
      <p class="agency-eyebrow" data-chat-text>${L(ui.change)}</p>
      <p data-chat-text>${L(choice.effect)}</p>
    </article>`;
  }

  function showScene() {
    const scene = scenes[active];
    const { first, current, open, view } = attempts[active];
    const preceding = active > 0 ? scenes[active - 1].replies[attempts[active - 1].current]?.next : null;
    stepHost.setAttribute('aria-label', L(ui.moments));
    stepHost.innerHTML = scenes.map((item, index) => `<button type="button" class="agency-step"
      data-step="${index}" aria-current="${index === active ? 'step' : 'false'}">
      <span class="agency-step-number" aria-hidden="true">${index + 1}</span><span data-chat-text>${L(item.name)}</span>
    </button>`).join('');
    const compared = first !== current;
    sceneHost.innerHTML = `
      <div class="agency-scene-head">
        <h3 id="agency-moment-title" tabindex="-1" data-chat-text>${L(scene.title)}</h3>
        <button class="agency-button" type="button" data-read-area="#agency-chat" data-speak>${L(ui.listen)}</button>
      </div>
      <div class="agency-scene-grid">
        <div class="agency-conversation">
          ${preceding ? `<p class="agency-context" data-chat-text>${L(preceding)}</p>` : ''}
          ${scene.messages.map(([name, message]) => `<div class="agency-message ${name === yu ? 'yu' : 'jia'}">
            <p class="agency-person" data-chat-text>${L(name)}</p><p data-chat-text>${L(message)}</p>
          </div>`).join('')}
          <details class="agency-clues" ${open ? 'open' : ''}>
            <summary data-chat-text>${L(ui.clues)}</summary>
            <dl>${scene.clues.map(([term, clue]) => `<div><dt data-chat-text>${L(term)}</dt><dd data-chat-text>${L(clue)}</dd></div>`).join('')}</dl>
          </details>
        </div>
        <div class="agency-choices" role="group" aria-labelledby="agency-reply-heading">
          <h4 id="agency-reply-heading" data-chat-text>${L(ui.reply)}</h4>
          ${scene.replies.map((choice, index) => `<button class="agency-reply" type="button" data-i="${index}"
            data-chat-text aria-pressed="${index === current}" aria-controls="agency-replay">${L(choice.reply)}</button>`).join('')}
        </div>
      </div>
      <div class="agency-replay" id="agency-replay" ${current === null ? 'hidden' : ''}>
        ${current === null ? '' : `
          <div class="agency-scene-head">
            <h4 id="agency-replay-title" tabindex="-1" data-chat-text>${L(ui.replay)}</h4>
            <div class="agency-perspectives" role="group" aria-label="${L(ui.perspective)}">
              <button class="agency-button" type="button" data-view="lan" data-chat-text aria-pressed="${view === 'lan'}">${L(lan)}</button>
              <button class="agency-button" type="button" data-view="yu" data-chat-text aria-pressed="${view === 'yu'}">${L(yu)}</button>
            </div>
          </div>
          <div class="agency-outcomes">
            ${compared ? outcome(scene.replies[first], view, ui.first) : ''}
            ${outcome(scene.replies[current], view, ui.current)}
          </div>
          <div class="agency-replay-actions">
            ${compared ? '' : `<p data-chat-text>${L(ui.tryAgain)}</p>`}
            <button class="agency-button" type="button" data-revise data-chat-text>${L(ui.revise)}</button>
            ${active < scenes.length - 1 ? `<button class="agency-button primary" type="button" data-next data-chat-text>${L(ui.next)}</button>` :
              `<a class="agency-button primary" href="#quiz" data-chat-text>${L(ui.finish)}</a>`}
          </div>`}
      </div>`;
    status.textContent = L(notice);
  }

  function moveTo(index) {
    Lab.stopSpeech();
    attempts[active].open = $('.agency-clues', sceneHost).open;
    active = index;
    notice = null;
    showScene();
    $('#agency-moment-title').focus();
  }

  stepHost.addEventListener('click', event => {
    const step = event.target.closest('[data-step]');
    if (step) moveTo(Number(step.dataset.step));
  });

  sceneHost.addEventListener('click', event => {
    const action = event.target.closest('[data-i], [data-view], [data-next], [data-revise]');
    if (!action) return;
    const state = attempts[active];
    state.open = $('.agency-clues', sceneHost).open;
    if (action.hasAttribute('data-next')) {
      moveTo(active + 1);
      return;
    }
    if (action.hasAttribute('data-revise')) {
      Lab.stopSpeech();
      $('.agency-reply[aria-pressed="true"]', sceneHost).focus();
      return;
    }
    Lab.stopSpeech();
    if (action.hasAttribute('data-i')) {
      state.current = Number(action.dataset.i);
      state.first ??= state.current;
      notice = scenes[active].replies[state.current][state.view];
      showScene();
      $('#agency-replay-title').focus();
      return;
    }
    state.view = action.dataset.view;
    notice = scenes[active].replies[state.current][state.view];
    showScene();
    $(`[data-view="${state.view}"]`, sceneHost).focus({ preventScroll: true });
  });

  $('#agency-reset').addEventListener('click', () => {
    Lab.stopSpeech();
    attempts.forEach(state => Object.assign(state, { first: null, current: null, open: false, view: 'lan' }));
    active = 0;
    notice = ui.reset;
    showScene();
    $('#agency-moment-title').focus();
  });

  const quizCounter = n => t(...['en', 'zh'].map(lang => Lab.UI.q[lang].replace('{n}', n).replace('{t}', quizCount)));
  const quizScore = n => t(...['en', 'zh'].map(lang => Lab.UI.done[lang].replace('{s}', n).replace('{t}', quizCount)));
  const wrongAnswer = choice => t(Lab.UI.wrong.en + choice.en, Lab.UI.wrong.zh + choice.zh);
  Lab.quiz(quizHost, quiz, { count: quizCount, pool: quiz });
  let itemNumber = 1;
  function alignQuiz() {
    const question = $('.qtext', quizHost);
    const next = $('.qnext', quizHost);
    question.tabIndex = -1;
    const feedback = $('.feedback', quizHost);
    const explanation = $('.explain', quizHost);
    feedback.id = 'agency-quiz-feedback';
    feedback.setAttribute('role', 'status');
    explanation.id = 'agency-quiz-explanation';
    next.setAttribute('aria-describedby', `${feedback.id} ${explanation.id}`);
    if (itemNumber === quizCount && $('.opt', quizHost)) next.textContent = L(ui.results);
  }
  quizHost.addEventListener('click', event => {
    const choice = event.target.closest('.opt');
    const next = event.target.closest('.qnext');
    if (!choice && !next) return;
    Lab.stopSpeech();
    if (next) itemNumber = itemNumber > quizCount ? 1 : itemNumber + 1;
    alignQuiz();
    (choice ? $('.qnext', quizHost) : $('.qtext', quizHost)).focus();
  });

  // The catalog omits coming-soon topics from shared title, breadcrumb and footer rendering.
  const topic = Lab.topic || Lab.subject?.all.find(item => item.id === document.body.dataset.topic);
  const crumb = $('.lab-nav .crumb');
  if (crumb && topic && !$('.t', crumb)) {
    const suffix = document.createElement('span');
    suffix.className = 't';
    const title = document.createElement('span');
    title.dataset.zh = topic.zh;
    title.textContent = topic.en;
    suffix.append('/ ', title);
    crumb.append(suffix);
  }
  const footer = $('.lab-footer');
  const footerStandard = $(':scope > p', footer);
  footerStandard.textContent = ui.standard.en;
  footerStandard.dataset.zh = ui.standard.zh;
  if (!$('.pn', footer)) {
    const related = [
      ['prev', 'youth-emotions.html', ui.groundwork, ui.review],
      ['next', '../health/puberty-care.html', ui.health, ui.practice]
    ];
    footer.insertAdjacentHTML('afterbegin', `<div class="pn">${related.map(([side, href, heading, label]) =>
      `<a class="card ${side}" href="${href}" data-lab-link><small data-zh="${heading.zh}">${heading.en}</small><b data-zh="${label.zh}">${label.en}</b></a>`
    ).join('')}</div>`);
  }
  Lab.translate(document);

  const staticPairs = Array.from(document.querySelectorAll('[data-zh], [data-alt-zh]'), element =>
    element instanceof HTMLImageElement ? t(element.alt, element.dataset.altZh) :
      t(element.dataset.en ?? element.textContent, element.dataset.zh));

  function rows(value) {
    if (!value || typeof value !== 'object') return [];
    if (typeof value.en === 'string' && typeof value.zh === 'string') return [[value.en.trim(), 'en'], [value.zh.trim(), 'zh']];
    return Object.values(value).flatMap(rows);
  }
  const quizInterface = [Lab.UI.right, Lab.UI.nextQ, Lab.UI.again, ui.results,
    ...Array.from({ length: quizCount }, (_, index) => quizCounter(index + 1)),
    ...Array.from({ length: quizCount + 1 }, (_, index) => quizScore(index))];
  Lab.readAll(() => rows([staticPairs, scenes, ui, lan, yu, Lab.UI.theme, quizInterface]));
  Lab.readAll(() => [...Lab.blockTexts(), ['EN', 'en'], ['中文', 'zh'], ['拼', 'zh']]);
  if (Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(rows([quiz, ...quiz.map(item => wrongAnswer(item.options[item.answer]))]));
  }

  function spokenText(element) {
    if (element instanceof HTMLImageElement) return [element.alt];
    if (element.matches('.qtext')) {
      if (itemNumber > quizCount) return [element.textContent.trim()];
      return [$('small', element).textContent.trim(), ...(Lab.readUnits(element)?.parts ?? [])];
    }
    const text = element.dataset[Lab.lang];
    if (text) return [text.trim()];
    const copy = element.cloneNode(true);
    copy.querySelectorAll('rt, rp, [aria-hidden="true"]').forEach(node => node.remove());
    return [copy.textContent.trim()];
  }

  document.addEventListener('click', event => {
    const control = event.target.closest('[data-read-area]');
    if (!control) return;
    const area = $(control.dataset.readArea);
    const targets = area.querySelectorAll('[data-zh], [data-alt-zh], [data-chat-text], .qtext, .opt, .feedback, .explain, .qnext');
    const queue = Array.from(targets).filter(target => target.getClientRects().length && !target.matches('[data-speak]')).flatMap(spokenText).filter(Boolean);
    const lang = Lab.lang;
    Lab.stopSpeech();
    let index = 0;
    const next = ok => {
      if (ok !== false && index < queue.length) {
        const text = queue[index++];
        Lab.speak(text, { lang, inner: index < queue.length, onend: next });
      }
    };
    next();
  });

  Lab.onLang(() => {
    if (topic) document.title = `${L(topic)} · ${L(Lab.UI.home)}`;
    const clues = $('.agency-clues', sceneHost);
    if (clues) attempts[active].open = clues.open;
    document.querySelectorAll('[data-alt-zh]').forEach(img => {
      img.dataset.altEn ??= img.alt;
      img.alt = Lab.lang === 'zh' ? img.dataset.altZh : img.dataset.altEn;
    });
    $('.lab-lang').setAttribute('role', 'group');
    $('.lab-lang').setAttribute('aria-label', L(ui.language));
    $('.lab-nav .home').setAttribute('aria-label', L(Lab.UI.home));
    if (Lab.subject) $('.lab-nav .crumb a')?.setAttribute('aria-label', L(Lab.subject));
    document.querySelectorAll('.lab-lang button').forEach(button => {
      button.lang = button.dataset.lang === 'zh' ? 'zh-CN' : 'en';
      button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang));
    });
    [[ui.voice, '.lab-voice'], [Lab.UI.theme, '.lab-theme']].forEach(([label, selector]) => {
      const button = $(selector);
      button.title = L(label);
      button.setAttribute('aria-label', L(label));
    });
    showScene();
    alignQuiz();
  });
})();
