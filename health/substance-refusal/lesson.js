(() => {
  const { $, $$, L, UI } = Lab;
  const { pair, plan, cases, questions } = refusalContent;
  const copy = {
    description: pair('Watch a sports-day refusal, explore health risks, and rehearse how to leave and ask for help.', '看小林怎样在运动会上拒绝劝诱，了解健康风险，练习安全离开和求助。'),
    voice: pair('Read-aloud voice', '朗读声音'),
    unit: pair('Healthy choices and refusal skills', '健康行为与生活方式'),
    play: pair('Play', '播放'),
    pause: pair('Pause', '暂停'),
    replay: pair('Replay', '重播'),
    results: pair('See results', '查看成绩')
  };

  function showVariant(nodes, index) {
    nodes.forEach((node, i) => {
      const current = i === index;
      node.classList.toggle('is-current', current);
      node.inert = !current;
      node.setAttribute('aria-hidden', String(!current));
    });
  }

  function bilingual(element, words) {
    element.dataset.en = words.en;
    element.dataset.zh = words.zh;
    element.textContent = L(words);
    return element;
  }

  // Reserve the tallest alternative in each slot, including wrapped text and pinyin.
  function textSlot(host, alternatives) {
    const nodes = alternatives.map(words => bilingual(document.createElement('p'), words));
    host.append(...nodes);
    return index => showVariant(nodes, index);
  }

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const range = $('#route-range');
  const play = $('#route-play');
  const scenes = $$('[data-scene]');
  const stops = $$('#route-map > span');
  const route = $('#route-map');
  const timelineLabels = stops.map(node => pair(node.textContent, node.dataset.zh));
  let step = 0;
  let timer;
  let routeObserver;

  function drawRoute() {
    range.value = step + 1;
    range.setAttribute('aria-valuetext', L(timelineLabels[step]));
    $('#route-value').textContent = (step + 1) + ' / ' + scenes.length;
    route.style.setProperty('--step', step);
    stops.forEach((stop, index) => stop.classList.toggle('is-current', index === step));
    showVariant(scenes, step);
    const label = timer ? copy.pause : step === scenes.length - 1 ? copy.replay : copy.play;
    play.textContent = L(label);
  }

  function stopRoute() {
    clearInterval(timer);
    timer = undefined;
  }

  function playRoute() {
    if (step === scenes.length - 1) step = 0;
    timer = setInterval(() => {
      step += 1;
      if (step === scenes.length - 1) stopRoute();
      drawRoute();
    }, 2600);
    drawRoute();
  }

  range.addEventListener('focus', () => {
    routeObserver?.disconnect();
    if (!timer) return;
    stopRoute();
    drawRoute();
  });
  range.addEventListener('input', () => {
    stopRoute();
    step = Number(range.value) - 1;
    drawRoute();
  });
  play.addEventListener('click', () => {
    routeObserver?.disconnect();
    if (timer) {
      stopRoute();
      drawRoute();
    } else {
      playRoute();
    }
  });
  $('#read-route').addEventListener('click', () => {
    routeObserver?.disconnect();
    stopRoute();
    drawRoute();
    speak([...$$('.sr-offer p'), ...$$('p', scenes[step])]);
  });
  motion.addEventListener('change', () => {
    if (motion.matches) {
      stopRoute();
      drawRoute();
    }
  });

  const exhibitButtons = $$('[data-exhibit-pick]');
  const exhibitScenes = $$('#exhibit-scenes [data-exhibit]');
  const exhibitNotes = $$('#exhibit-explanations [data-exhibit]');
  const lens = $('#claim-lens');
  const clues = $$('.sr-clue');
  function showExhibit(index) {
    exhibitButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    showVariant(exhibitScenes, index);
    showVariant(exhibitNotes, index);
  }
  function showEvidence(enabled) {
    lens.setAttribute('aria-pressed', String(enabled));
    clues.forEach(clue => {
      clue.inert = !enabled;
      clue.classList.toggle('is-current', enabled);
      clue.setAttribute('aria-hidden', String(!enabled));
    });
  }
  exhibitButtons.forEach((button, index) => button.addEventListener('click', () => showExhibit(index)));
  lens.addEventListener('click', () => showEvidence(lens.getAttribute('aria-pressed') === 'false'));
  showEvidence(false);

  const help = $('#help-person');
  const helpLines = $$('[data-help]');
  help.addEventListener('change', () => showVariant(helpLines, Number(help.value)));

  const states = cases.map(item => [...item.model]);
  let active = 0;
  const caseButtons = cases.map((item, index) => {
    const button = bilingual(document.createElement('button'), item.tab);
    button.type = 'button';
    button.setAttribute('aria-controls', 'case-context case-offer case-follow chat-next plan-fields plan-notes');
    button.addEventListener('click', () => {
      Lab.stopSpeech();
      active = index;
      loadChoices();
      renderChat();
    });
    $('#case-choices').append(button);
    return button;
  });
  const caseSlots = ['context', 'offer', 'follow'].map(key => textSlot($('#case-' + key), cases.map(item => item[key])));
  const reply = textSlot($('#chat-reply'), plan[0].choices.map(item => item.label));
  const destination = textSlot($('#chat-destination'), plan[1].choices.map(item => item.label));
  const contact = textSlot($('#chat-contact'), plan[2].choices.map(item => item.label));
  const nextMove = textSlot($('#chat-next'), cases.flatMap(item => item.options.map(option => option.label)));

  const followTitle = pair('After the new message', '收到新消息后');
  const fields = [...plan.map(item => item.label), followTitle].map((title, index) => {
    const field = document.createElement('div');
    const input = document.createElement('select');
    input.id = 'plan-step-' + index;
    const label = bilingual(document.createElement('label'), title);
    label.htmlFor = input.id;
    input.addEventListener('change', () => {
      states[active][index] = Number(input.value);
      renderChat();
    });
    field.append(label, input);
    $('#plan-fields').append(field);

    const note = document.createElement('li');
    const heading = bilingual(document.createElement('h4'), title);
    const stack = document.createElement('div');
    stack.className = 'sr-stack';
    note.append(heading, stack);
    $('#plan-notes').append(note);

    const alternatives = plan[index]?.choices ?? cases.flatMap(item => item.options);
    return { input, writeNote: textSlot(stack, alternatives.map(item => item.note)) };
  });

  function renderChat() {
    const picks = states[active];
    const offset = active * cases[0].options.length;
    caseButtons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === active)));
    caseSlots.forEach(update => update(active));
    reply(picks[0]);
    destination(picks[1]);
    contact(picks[2]);
    nextMove(offset + picks[3]);
    fields.forEach(({ input, writeNote }, index) => {
      input.value = picks[index];
      writeNote(picks[index] + (index === plan.length ? offset : 0));
    });
  }

  function loadChoices() {
    fields.forEach(({ input }, index) => {
      const choices = plan[index]?.choices ?? cases[active].options;
      input.replaceChildren(...choices.map((item, value) => new Option(L(item.short), value)));
    });
  }

  $('#reset-case').addEventListener('click', () => {
    Lab.stopSpeech();
    states[active] = [...cases[active].model];
    renderChat();
  });

  const clean = value => value.replace(/[\p{Extended_Pictographic}️▶↺]/gu, '').trim();
  function plain(element) {
    const clone = element.cloneNode(true);
    $$('rt, rp, .py, [data-noread]', clone).forEach(node => node.remove());
    return clone.textContent.trim();
  }

  function readRows(nodes, visibleOnly = true) {
    return nodes.filter(element => !element.closest('[data-noread]') &&
      (!visibleOnly || (element.getClientRects().length && !element.closest('[inert]')))).flatMap(element => {
      const unit = Lab.readUnits(element);
      return (unit?.parts ?? [clean(plain(element))]).filter(Boolean).map(part => [part, Lab.lang]);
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

  const chatNodes = () => $$('#chat-heading, .sr-chat p');
  const noteNodes = () => $$('#practice-notes-title, #plan-notes h4, #plan-notes p');
  $('#read-chat').addEventListener('click', () => speak(chatNodes()));
  $('#read-plan').addEventListener('click', () => speak(noteNodes()));

  const quiz = $('#refusal-quiz');
  const quizNodes = () => $$('.qtext, .opt, .feedback, .explain, .qnext', quiz);
  const rows = texts => texts.flatMap(words => [[words.en, 'en'], [words.zh, 'zh']]);
  const format = (words, values) => pair(...['en', 'zh'].map(lang =>
    words[lang].replace(/\{(\w+)\}/g, (_, field) => values[field])));

  Lab.ready(() => {
    const footer = $('.lab-footer > p');
    if (!Lab.topic) {
      footer.textContent = copy.unit.en;
      footer.dataset.zh = copy.unit.zh;
    }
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
      drawRoute();
      loadChoices();
      renderChat();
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
      if (Lab.subject) $('.lab-nav .crumb a')?.setAttribute('aria-label', L(Lab.subject));
      const crumb = $('.lab-nav .crumb .t');
      if (crumb) crumb.title = L(Lab.topic);
      $$('.lab-lang button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang)));
      window.LabPinyin?.refresh();
      document.documentElement.classList.remove('sr-initializing');
    });

    Lab.readAll(() => {
      const closed = $$('main details:not([open])');
      closed.forEach(detail => { detail.open = true; });
      try {
        return [...Lab.blockTexts(document), ...readRows([...chatNodes(), ...noteNodes(), ...quizNodes()])];
      } finally {
        closed.forEach(detail => { detail.open = false; });
      }
    });

    Lab.readAll(() => rows([
      ...$$('[data-zh]').filter(el => !el.closest('[data-noread]')).map(el =>
        pair((el.dataset.en ?? plain(el)).trim(), el.dataset.zh)),
      ...$$('[data-zh-plain]').map(el => pair(el.dataset.enHtml.trim(), el.dataset.zhPlain)),
      ...photoAlts.map(([, alt]) => alt),
      ...Object.values(copy),
      ...plan.flatMap(item => item.choices.map(option => option.short)),
      ...cases.flatMap(item => item.options.map(option => option.short))
    ]));

    Lab.registerPool(() => {
      const total = questions.length;
      const alternatives = $$('.sr-scenes p, .sr-clue p, #exhibit-explanations p, #help-line p');
      const clips = rows([
        UI.right, UI.nextQ, UI.again, copy.results,
        ...questions.flatMap(({ q, options, answer, explain: reason }) => [
          q, ...options, reason, pair(UI.wrong.en + options[answer].en, UI.wrong.zh + options[answer].zh)
        ]),
        ...Array.from({ length: total }, (_, i) => format(UI.q, { n: i + 1, t: total })),
        ...Array.from({ length: total + 1 }, (_, s) => format(UI.done, { s, t: total }))
      ]);
      return [
        ...readRows([...alternatives, ...chatNodes(), ...noteNodes()], false),
        ...clips.flatMap(([value, lang]) => [[value, lang], [clean(value), lang]])
      ];
    });

    if (!motion.matches) {
      routeObserver = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        routeObserver.disconnect();
        if (!motion.matches) playRoute();
      }, { threshold: 0.3 });
      routeObserver.observe($('.sr-track'));
    }
  });
})();
