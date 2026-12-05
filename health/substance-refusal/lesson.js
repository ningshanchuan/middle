(() => {
  const { $, $$, L, UI } = Lab;
  const { pair, plan, cases, questions } = refusalContent;
  const copy = {
    description: pair('Practice how to refuse a vape, alcohol, or an unknown supplement, get to safety, and ask for help.', '练习怎样拒绝电子烟、酒和来历不明的运动补剂，安全离开并求助。'),
    voice: pair('Read-aloud voice', '朗读声音'),
    unit: pair('Healthy choices and refusal skills', '健康行为与生活方式'),
    missing: pair('Choose an answer in each group to test your plan.', '每组选一项，再检验计划。'),
    reset: pair('Choices cleared for this chat.', '已清除本情境的选项。'),
    solid: pair('Your plan covers a clear refusal, a safe place, and adult support. Check what the new message is asking you to do.', '你的计划包括明确拒绝、去安全的地方和找大人帮忙。再看看新消息想让你做什么。'),
    revise: pair('You can adjust your starting choices above. Use the notes to check what your plan covers, then choose how to respond to the new message.', '上面的选择随时可以改。先看提示，检查计划有没有遗漏，再决定怎样应对新消息。'),
    flagReady: pair('Covered', '已考虑'),
    flagRevise: pair('Revise', '可改进'),
    next: pair('Choose a response to the new message.', '请选一种应对新消息的做法。'),
    complete: pair('This plan holds up. Try another chat to practice with a different kind of pressure.', '这份计划经得住考验。可以换个情境，练习应对另一种劝诱。'),
    finish: pair('All three chats complete. See how you do in the quiz below.', '三个情境都练完了。试试下面的测验吧。'),
    stillRevise: pair('That response helps. Revisit any steps above marked “Revise” to finish this chat.', '这一项做得合适。再看看上面标有“可改进”的步骤，完善这次的计划。'),
    retry: pair('Try a different response to the new message.', '再选一种做法，看看怎样应对新消息更安全。'),
    results: pair('See results', '查看成绩')
  };
  const progressCopy = n => pair(`${n} of ${cases.length} chats complete`, `已完成 ${n} 个情境，共 ${cases.length} 个`);
  const newState = () => ({ picks: plan.map(() => null), tested: false, follow: null, message: null });
  const states = cases.map(newState);
  let active = 0;

  function write(el, words) {
    const value = L(words);
    if (el.dataset.copy !== value) {
      el.textContent = value;
      el.dataset.copy = value;
    }
  }

  function choices(group, count, onPick) {
    return Array.from({ length: count }, (_, index) => {
      const label = document.createElement('label');
      label.className = 'sr-option';
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = group;
      input.value = index;
      input.addEventListener('change', () => onPick(index));
      const words = document.createElement('span');
      label.append(input, words);
      return { label, input, words };
    });
  }

  function selectCase(index) {
    Lab.stopSpeech();
    active = index;
    render();
    $('#case-title').focus();
  }

  const caseButtons = cases.map((item, index) => {
    const button = document.createElement('button');
    button.className = 'sr-case';
    button.type = 'button';
    button.setAttribute('aria-controls', 'chat-messages plan-panel plan-review');
    button.addEventListener('click', () => selectCase(index));
    $('#case-choices').append(button);
    return button;
  });

  const planFields = plan.map((group, index) => {
    const field = document.createElement('fieldset');
    const title = document.createElement('legend');
    const options = choices(group.id, group.choices.length, pick => {
      const state = states[active];
      state.picks[index] = pick;
      state.message = null;
      render();
    });
    field.append(title, ...options.map(option => option.label));
    $('#plan-fields').append(field);

    const check = document.createElement('li');
    check.className = 'sr-check';
    const name = document.createElement('h4');
    const flag = document.createElement('span');
    flag.className = 'sr-check-flag';
    const note = document.createElement('p');
    check.append(flag, name, note);
    $('#plan-checks').append(check);
    return { title, options, check, name, flag, note };
  });

  const followOptions = choices('follow', cases[0].options.length, pick => {
    states[active].follow = pick;
    render();
  });
  $('#follow-options').append(...followOptions.map(option => option.label));

  function planReady(state) {
    return plan.every((group, index) => group.choices[state.picks[index]]?.safe);
  }

  function caseReady(state, index) {
    return state.tested && planReady(state) && cases[index].options[state.follow]?.safe;
  }

  function renderOptions(elements, options, current) {
    elements.forEach(({ input, words }, i) => {
      input.checked = i === current;
      write(words, options[i].label);
    });
  }

  function render() {
    const current = cases[active];
    const state = states[active];
    const readyCount = states.filter(caseReady).length;
    caseButtons.forEach((button, index) => {
      write(button, cases[index].tab);
      button.setAttribute('aria-pressed', String(index === active));
      button.dataset.done = String(Boolean(caseReady(states[index], index)));
    });
    write($('#case-progress'), progressCopy(readyCount));
    write($('#case-title'), current.title);
    write($('#case-context'), current.context);
    write($('#case-offer'), current.offer);
    write($('#chat-reply'), plan[0].choices[state.picks[0]]?.label);
    $('#reply-bubble').hidden = state.picks[0] === null;
    write($('#case-follow'), current.follow);
    write($('#plan-message'), state.message);

    planFields.forEach(({ title, options, check, name, flag, note }, index) => {
      const group = plan[index];
      const picked = group.choices[state.picks[index]];
      write(title, group.label);
      renderOptions(options, group.choices, state.picks[index]);
      check.dataset.tone = picked?.safe ? 'good' : 'revisit';
      write(name, group.label);
      write(flag, picked?.safe ? copy.flagReady : copy.flagRevise);
      write(note, picked?.note);
    });

    $('#plan-review').hidden = !state.tested;
    write($('#review-summary'), planReady(state) ? copy.solid : copy.revise);
    write($('#follow-question'), current.question);
    renderOptions(followOptions, current.options, state.follow);
    const response = current.options[state.follow];
    const outcome = !response ? copy.next : !response.safe ? copy.retry :
      !planReady(state) ? copy.stillRevise : readyCount === cases.length ? copy.finish : copy.complete;
    const feedback = $('#follow-feedback');
    write(feedback, response ? pair(`${response.note.en} ${outcome.en}`, `${response.note.zh}${outcome.zh}`) : outcome);
    feedback.dataset.tone = state.follow === null ? '' : caseReady(state, active) ? 'good' : 'revisit';
    $('#to-quiz').hidden = readyCount !== cases.length;
  }

  $('#test-plan').addEventListener('click', () => {
    Lab.stopSpeech();
    const state = states[active];
    const missing = state.picks.indexOf(null);
    if (missing !== -1) {
      state.message = copy.missing;
      render();
      planFields[missing].options[0].input.focus();
      return;
    }
    state.tested = true;
    state.message = null;
    render();
    $('#review-title').focus();
  });

  $('#reset-case').addEventListener('click', () => {
    Lab.stopSpeech();
    states[active] = newState();
    states[active].message = copy.reset;
    render();
    planFields[0].options[0].input.focus();
  });

  $('#next-case').addEventListener('click', () => {
    const nextIncomplete = states.findIndex((state, index) => index !== active && !caseReady(state, index));
    selectCase(nextIncomplete === -1 ? (active + 1) % cases.length : nextIncomplete);
  });

  const clean = text => text.replace(/[\p{Extended_Pictographic}️▶↺]/gu, '').trim();
  function plain(el) {
    const clone = el.cloneNode(true);
    $$('rt, rp, .py', clone).forEach(node => node.remove());
    return clone.textContent.trim();
  }
  function readRows(nodes) {
    return nodes.filter(el => el.getClientRects().length).flatMap(el => {
      const unit = Lab.readUnits(el);
      return (unit?.parts ?? [clean(plain(el))]).filter(Boolean).map(part => [part, Lab.lang]);
    });
  }
  function speak(nodes) {
    const lines = readRows(nodes);
    Lab.stopSpeech();
    let index = 0;
    const advance = ok => {
      if (ok === false || index === lines.length) return;
      const [line, lang] = lines[index++];
      Lab.speak(line, { lang, inner: true, onend: advance });
    };
    advance(true);
  }
  const chatNodes = () => $$('#case-title, #chat-messages p, #follow-message p');
  const planNodes = () => $$('#case-progress, #plan-title, #plan-fields legend, #plan-fields label, #plan-message');
  const reviewNodes = () => $$('#review-title, #review-summary, #follow-message p, #plan-checks h4, .sr-check-flag, #plan-checks p, #follow-question, #follow-options label, #follow-feedback');
  $('#read-chat').addEventListener('click', () => speak(chatNodes()));
  $('#read-plan').addEventListener('click', () => speak(planNodes()));
  $('#read-review').addEventListener('click', () => speak(reviewNodes()));

  const quiz = $('#refusal-quiz');
  const quizNodes = () => $$('.qtext small, .qtext, .opt, .feedback, .explain, .qnext', quiz);
  const rows = texts => texts.filter(Boolean).flatMap(words => [[words.en, 'en'], [words.zh, 'zh']]);
  const format = (text, values) => pair(...['en', 'zh'].map(lang => text[lang].replace(/\{(\w+)\}/g, (_, field) => values[field])));

  Lab.ready(() => {
    const topic = Lab.subject?.all.find(item => item.id === document.body.dataset.topic);
    const footerNote = $('.lab-footer > p');
    if (!Lab.topic && topic) {
      // A direct preview still uses the lesson's identity while the catalog entry is pending.
      Lab.topic = topic;
      const crumb = document.createElement('span');
      crumb.className = 't';
      const title = document.createElement('span');
      title.dataset.zh = topic.zh;
      title.textContent = topic.en;
      crumb.append('/ ', title);
      $('.lab-nav .crumb').append(crumb);
      const back = document.createElement('a');
      back.href = '../index.html#health';
      back.className = 'sr-text-link';
      back.setAttribute('data-lab-link', '');
      back.dataset.zh = '浏览健康主题';
      back.textContent = 'Browse health topics';
      footerNote.before(back);
    }
    footerNote.textContent = copy.unit.en;
    footerNote.dataset.zh = copy.unit.zh;

    const photoAlts = $$('img[data-zh-alt]').map(img => [img, pair(img.alt, img.dataset.zhAlt)]);
    Lab.quiz(quiz, questions, { count: questions.length });
    const question = $('.qtext', quiz);
    const feedback = $('.feedback', quiz);
    const explain = $('.explain', quiz);
    const next = $('.qnext', quiz);
    question.tabIndex = -1;
    feedback.tabIndex = -1;
    explain.id = 'refusal-quiz-explanation';
    feedback.setAttribute('aria-describedby', explain.id);

    function syncQuiz() {
      feedback.dataset.tone = $('.opt.wrong', quiz) ? 'revisit' : 'good';
      if (feedback.textContent && $('small', question)?.textContent === Lab.fmt(UI.q, { n: questions.length, t: questions.length })) {
        next.textContent = L(copy.results);
      }
    }
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt')) {
        Lab.stopSpeech();
        syncQuiz();
        feedback.focus();
      } else if (event.target.closest('.qnext')) {
        Lab.stopSpeech();
        syncQuiz();
        question.focus();
      }
    });
    $('#read-quiz').addEventListener('click', () => speak(quizNodes()));

    Lab.onLang(() => {
      render();
      syncQuiz();
      $('meta[name="description"]').content = L(copy.description);
      photoAlts.forEach(([img, alt]) => { img.alt = L(alt); });
      const voice = $('.lab-voice');
      const theme = $('.lab-theme');
      voice.title = L(copy.voice);
      voice.setAttribute('aria-label', voice.title);
      theme.title = L(UI.theme);
      theme.setAttribute('aria-label', theme.title);
      $('.lab-nav .home').setAttribute('aria-label', L(UI.home));
      $('.lab-nav .crumb a')?.setAttribute('aria-label', L(Lab.subject));
      const crumb = $('.lab-nav .crumb .t');
      if (crumb) crumb.title = L(Lab.topic);
      $$('.lab-lang button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang)));
    });

    Lab.readAll(() => {
      const collapsed = $$('main details:not([open])');
      collapsed.forEach(detail => { detail.open = true; });
      try {
        return [...Lab.blockTexts(document), ...readRows([...chatNodes(), ...planNodes(), ...reviewNodes(), ...quizNodes()])];
      } finally {
        collapsed.forEach(detail => { detail.open = false; });
      }
    });
    Lab.readAll(() => rows([
      ...$$('[data-zh]').map(el => pair((el.dataset.en ?? plain(el)).trim(), el.dataset.zh)),
      ...photoAlts.map(([, alt]) => alt), copy.voice, UI.theme, pair('EN', '中文'), pair('', '拼'),
      ...Object.values(copy),
      ...Array.from({ length: cases.length + 1 }, (_, n) => progressCopy(n)),
      ...plan.flatMap(group => [group.label, ...group.choices.flatMap(option => [option.label, option.note])]),
      ...cases.flatMap(({ tab, title, context, offer, follow, question: prompt, options }) =>
        [tab, title, context, offer, follow, prompt, ...options.flatMap(option => {
          const outcomes = option.safe ? [copy.stillRevise, copy.complete, copy.finish] : [copy.retry];
          return [option.label, option.note, ...outcomes.map(outcome => pair(`${option.note.en} ${outcome.en}`, `${option.note.zh}${outcome.zh}`))];
        })])
    ]));

    if (Lab.collectAll && Lab.registerPool) {
      const total = questions.length;
      const clips = rows([
        UI.right, UI.nextQ, UI.again, copy.results,
        ...questions.flatMap(({ q, options, answer, explain: rationale }) => [
          q, ...options, rationale, pair(UI.wrong.en + options[answer].en, UI.wrong.zh + options[answer].zh)
        ]),
        ...Array.from({ length: total }, (_, i) => format(UI.q, { n: i + 1, t: total })),
        ...Array.from({ length: total + 1 }, (_, s) => format(UI.done, { s, t: total }))
      ]);
      Lab.registerPool(clips.flatMap(([text, lang]) => [[text, lang], [clean(text), lang]]));
    }
  });
})();
