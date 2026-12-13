(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const bi = (en, zh) => ({ en, zh });
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let speechRequest = 0;
  const videoTitle = bi('Conserving a George Catlin Painting', '修复乔治·卡特林的画作');
  const footerStandard = bi('Georgia Grade 7 ELA · 7.L.GC.2.c', '佐治亚州七年级英语语言艺术 · 7.L.GC.2.c');
  const voiceControl = bi('Read-aloud settings', '朗读设置');
  const replayLabels = {
    replay: bi('Replay spotlight', '重放聚光灯演示'),
    switch: bi('Switch focus', '切换焦点')
  };
  const actionMessages = {
    listening: bi('Reading the English text…', '正在朗读英文…'),
    unavailable: bi('Audio is unavailable. The English text is still on screen.', '暂时无法播放音频。屏幕上仍有英文原文。'),
    inserted: bi('Sample inserted. Use Undo insertion to restore your draft.', '已填入示例。选择“撤销填入”可找回草稿。'),
    restored: bi('Draft restored.', '已恢复草稿。')
  };
  const focusExamples = {
    actor: {
      voice: bi('Active voice', '主动语态'),
      subject: 'The conservators',
      ending: 'cleaned the portrait.',
      zh: '修复师清洁了这幅肖像。'
    },
    receiver: {
      voice: bi('Passive voice', '被动语态'),
      subject: 'The portrait',
      ending: 'was cleaned by the conservators.',
      zh: '这幅肖像是由修复师清洁的。'
    }
  };

  const actor = 'the conservators';
  const receivers = {
    one: { en: 'the portrait', zh: '这幅肖像', be: { past: 'was', present: 'is', future: 'will be' } },
    several: { en: 'the portraits', zh: '这些肖像', be: { past: 'were', present: 'are', future: 'will be' } }
  };
  const times = {
    past: { active: 'cleaned', zh: '清洁了', named: '是由修复师清洁的', unnamed: '被清洁了' },
    present: { active: 'clean', zh: '平时会清洁', named: '平时由修复师清洁', unnamed: '平时会接受清洁' },
    future: { active: 'will clean', zh: '将清洁', named: '将由修复师清洁', unnamed: '将接受清洁' }
  };
  const tileRoles = {
    receiver: bi('Receiver', '承受者'),
    be: bi('Helping verb', '助动词'),
    participle: bi('Past participle', '过去分词'),
    agent: bi('By-phrase', 'by 短语')
  };
  const arrangeOrder = ['receiver', 'be', 'participle', 'agent'];
  const capitalize = line => line.charAt(0).toUpperCase() + line.slice(1);
  const benchExample = (time, number) => {
    const receiver = receivers[number];
    const action = times[time];
    return {
      active: capitalize(actor) + ' ' + action.active + ' ' + receiver.en + '.',
      zh: '修复师' + action.zh + receiver.zh + '。',
      passiveZh: includeAgent => receiver.zh + action[includeAgent ? 'named' : 'unnamed'] + '。',
      tiles: { receiver: receiver.en, be: receiver.be[time], participle: 'cleaned', agent: 'by ' + actor }
    };
  };

  const benchNotes = {
    open: bi('Compare your order with the model above. The helping verb and the participle make one verb phrase.',
      '对照上面的示范词序。助动词和过去分词合在一起，组成动词短语。'),
    named: bi('The by-phrase names the conservators. The verb still places the action at the same time.',
      'by 短语交代动作由修复师完成。换语态后，动作发生的时间没变。'),
    unnamed: bi('The time stays the same. The sentence leaves the agent unnamed.',
      '动作的时间没有变。句子只省略了完成清洁的人。')
  };

  const exhibits = {
    team: {
      subject: 'Conservators',
      ending: ' treated this portrait. They cleaned its surface.',
      zh: '修复师处理了这幅肖像。他们清洁了画作表面。',
      draft: 'The portrait was treated by conservators. They cleaned its surface.',
      instruction: bi('Start the first sentence with the conservators. Keep the second sentence in active voice, too.',
        '让修复师作第一句的主语。第二句也保留主动语态。'),
      note: bi('Both sentences use active voice. “They” refers to the conservators in the first sentence.',
        '两句都用主动语态。第二句的 They 指第一句里的修复师。')
    },
    art: {
      subject: 'This portrait',
      ending: ' was treated. The headscarf looks lighter after treatment.',
      zh: '这幅肖像接受了修复。修复后，头巾看起来更浅了。',
      draft: 'Conservators treated this portrait. The headscarf looks lighter after treatment.',
      instruction: bi('Start with the portrait in passive voice. Keep the detail about the headscarf in the next sentence.',
        '用肖像作主语，把第一句改成被动句。第二句保留头巾的细节。'),
      note: bi('The passive opening puts the portrait first. The next sentence describes the lighter headscarf.',
        '第一句用被动语态，从肖像说起。第二句写头巾颜色变浅了。')
    }
  };

  function markPressed(items, key, value) {
    items.forEach(button => button.setAttribute('aria-pressed', String(button.dataset[key] === value)));
  }
  function translateLine(node, value) {
    node.textContent = value;
    node.hidden = Lab.lang !== 'zh';
  }
  function setLine(node, highlighted, ending, opening = '') {
    const emphasis = document.createElement('strong');
    emphasis.textContent = highlighted;
    node.replaceChildren(opening, emphasis, ending);
  }
  function showStatus(node, message) {
    node.dataset.message = message;
    node.hidden = !message;
    node.textContent = L(actionMessages[message]);
  }
  function speakEnglish(line, status) {
    if (!window.speechSynthesis && !Lab.recordingUrl(line, 'en')) {
      showStatus(status, 'unavailable');
      return;
    }
    const request = ++speechRequest;
    $$('.action-status[data-message="listening"]').forEach(node => showStatus(node, ''));
    showStatus(status, 'listening');
    Lab.speak(line, { lang: 'en', onend: ok => {
      if (request === speechRequest && status.dataset.message === 'listening') showStatus(status, ok ? '' : 'unavailable');
    } });
  }
  function onFirstView(node, action) {
    if (!('IntersectionObserver' in window)) {
      action();
      return;
    }
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      action();
    }, { threshold: 0.18 });
    observer.observe(node);
  }

  function setupSpotlight() {
    const stage = $('#spotlight');
    const choices = $$('[data-focus-choice]', stage);
    const replay = $('#spot-replay');
    const line = $('#spot-line');
    const speechStatus = $('#spot-speech-status');
    let focus = 'actor';
    let sweep;
    let interacted = false;

    function render() {
      const example = focusExamples[focus];
      stage.dataset.focus = focus;
      markPressed(choices, 'focusChoice', focus);
      $('#spot-voice').textContent = L(example.voice);
      setLine(line, example.subject, ' ' + example.ending);
      translateLine($('#spot-translation'), example.zh);
    }
    function aim(value) {
      clearTimeout(sweep);
      const changed = focus !== value;
      focus = value;
      render();
      if (changed && !reducedMotion.matches) {
        $('strong', line).animate([{ opacity: .6, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }],
          { duration: 440, easing: 'cubic-bezier(.2,.75,.3,1)' });
      }
    }
    function play() {
      if (reducedMotion.matches) {
        aim(focus === 'actor' ? 'receiver' : 'actor');
        return;
      }
      aim('actor');
      sweep = setTimeout(() => aim('receiver'), 1950);
    }

    stage.addEventListener('click', () => { interacted = true; }, { once: true, capture: true });
    choices.forEach(button => button.addEventListener('click', () => aim(button.dataset.focusChoice)));
    replay.addEventListener('click', play);
    $('#spot-listen').addEventListener('click', () => {
      clearTimeout(sweep);
      speakEnglish(line.textContent, speechStatus);
    });
    function labelReplay() {
      replay.textContent = L(reducedMotion.matches ? replayLabels.switch : replayLabels.replay);
    }
    reducedMotion.addEventListener('change', () => {
      clearTimeout(sweep);
      labelReplay();
    });
    Lab.onLang(() => {
      render();
      labelReplay();
      showStatus(speechStatus, speechStatus.dataset.message === 'unavailable' ? 'unavailable' : '');
    });
    onFirstView(stage, () => {
      if (!interacted && !reducedMotion.matches) play();
    });
  }

  function setupWorkbench() {
    const tray = $('#tiles');
    const by = $('#bench-by');
    const timeButtons = $$('[data-time]');
    const numberButtons = $$('[data-number]');
    const tileButtons = {};
    let time = 'past';
    let number = 'one';
    let order = [...arrangeOrder];
    let selected = null;
    let gesture = null;

    const visibleOrder = () => order.filter(key => by.checked || key !== 'agent');

    for (const key of arrangeOrder) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.tile = key;
      button.className = 'sentence-tile';
      if (key === 'agent' || key === 'receiver') button.classList.add(key === 'agent' ? 'is-agent' : 'is-receiver');
      button.innerHTML = '<b lang="en"></b><small></small>';
      tileButtons[key] = button;
    }

    function render() {
      const example = benchExample(time, number);
      const showing = visibleOrder();
      const arranged = showing.every((key, index) => key === arrangeOrder[index]);
      const note = arranged ? (by.checked ? benchNotes.named : benchNotes.unnamed) : benchNotes.open;
      markPressed(timeButtons, 'time', time);
      markPressed(numberButtons, 'number', number);
      const { tiles } = example;
      setLine($('#bench-source'), tiles.receiver, '.', example.active.slice(0, -tiles.receiver.length - 1));
      translateLine($('#bench-translation'), example.zh);
      const modelEnding = ` ${tiles.be} ${tiles.participle}${by.checked ? ' ' + tiles.agent : ''}.`;
      setLine($('#bench-model'), capitalize(tiles.receiver), modelEnding);
      translateLine($('#bench-model-zh'), example.passiveZh(by.checked));
      $('#bench-preview').textContent = capitalize(showing.map(key => example.tiles[key]).join(' ')) + '.';
      translateLine($('#bench-preview-zh'), arranged ? example.passiveZh(by.checked) : '');
      $('#bench-preview-zh').hidden = !arranged || Lab.lang !== 'zh';
      $('#bench-note').textContent = L(note);
      const activeTile = document.activeElement?.dataset.tile;
      if (showing.join() !== [...tray.children].map(button => button.dataset.tile).join()) {
        const oldPositions = new Map();
        if (!reducedMotion.matches) {
          [...tray.children].forEach(button => oldPositions.set(button, button.getBoundingClientRect()));
        }
        tray.replaceChildren(...showing.map(key => tileButtons[key]));
        if (showing.includes(activeTile)) tileButtons[activeTile].focus({ preventScroll: true });
        for (const button of tray.children) {
          const old = oldPositions.get(button);
          if (!old) continue;
          const next = button.getBoundingClientRect();
          if (old.x === next.x && old.y === next.y) continue;
          button.getAnimations().forEach(animation => animation.cancel());
          button.animate([
            { transform: `translate(${old.x - next.x}px, ${old.y - next.y}px)` },
            { transform: 'none' }
          ], { duration: 260, easing: 'cubic-bezier(.2,.75,.3,1)' });
        }
      }
      showing.forEach(key => {
        const button = tileButtons[key];
        $('b', button).textContent = example.tiles[key];
        $('small', button).textContent = L(tileRoles[key]);
        button.setAttribute('aria-pressed', String(key === selected));
      });
    }
    function move(source, target, swap) {
      const from = order.indexOf(source);
      const to = order.indexOf(target);
      if (swap) [order[from], order[to]] = [order[to], order[from]];
      else {
        order.splice(from, 1);
        order.splice(to, 0, source);
      }
      selected = null;
      render();
    }

    timeButtons.forEach(button => button.addEventListener('click', () => { time = button.dataset.time; render(); }));
    numberButtons.forEach(button => button.addEventListener('click', () => { number = button.dataset.number; render(); }));
    by.addEventListener('change', () => { selected = null; render(); });
    $('#bench-arrange').addEventListener('click', () => {
      order = [...arrangeOrder];
      selected = null;
      render();
    });
    function selectTile(key) {
      if (selected && selected !== key) move(selected, key, true);
      else {
        selected = selected === key ? null : key;
        render();
      }
    }
    tray.addEventListener('click', event => {
      const key = event.target.closest('[data-tile]')?.dataset.tile;
      // Pointer gestures finish on pointerup. Keyboard and virtual clicks have no click count.
      if (key && event.detail === 0) selectTile(key);
    });
    tray.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !selected) return;
      selected = null;
      render();
    });

    const tileAt = event => document.elementFromPoint(event.clientX, event.clientY)?.closest('#tiles [data-tile]');
    tray.addEventListener('pointerdown', event => {
      const button = event.target.closest('[data-tile]');
      if (!button || !event.isPrimary || event.button !== 0) return;
      gesture = { button, id: event.pointerId, x: event.clientX, y: event.clientY, moving: false };
    });
    window.addEventListener('pointermove', event => {
      if (!gesture || event.pointerId !== gesture.id) return;
      if (!gesture.moving && Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) < 7) return;
      if (!gesture.moving) {
        gesture.moving = true;
        gesture.button.setPointerCapture(event.pointerId);
        gesture.button.classList.add('dragging');
      }
      const target = tileAt(event);
      $$('.drop-over', tray).forEach(button => button.classList.remove('drop-over'));
      if (target && target !== gesture.button) target.classList.add('drop-over');
    });
    function endGesture(event) {
      if (!gesture || event.pointerId !== gesture.id) return;
      const { button, moving } = gesture;
      gesture = null;
      button.classList.remove('dragging');
      $$('.drop-over', tray).forEach(tile => tile.classList.remove('drop-over'));
      if (event.type !== 'pointerup') return;
      const target = tileAt(event);
      if (moving && target && target !== button) move(button.dataset.tile, target.dataset.tile, false);
      if (!moving && target === button) selectTile(button.dataset.tile);
    }
    // Window listeners also clear a mouse gesture that ends outside the tray.
    window.addEventListener('pointerup', endGesture);
    window.addEventListener('pointercancel', endGesture);
    const transform = $('#bench-transform');
    onFirstView(transform, () => {
      if (!reducedMotion.matches) transform.classList.add('tracing');
    });
    Lab.onLang(render);
  }

  const comparisonValue = value => bi(`${value}% after`, `修复后画面 ${value}%`);

  function setupComparison() {
    const pictures = $('#comparison-image');
    const reveal = $('#comparison-reveal');
    const output = $('#comparison-value');
    function render() {
      const value = reveal.valueAsNumber;
      pictures.style.setProperty('--reveal', `${value}%`);
      pictures.toggleAttribute('data-endpoint', value === 0 || value === 100);
      output.value = L(comparisonValue(value));
      reveal.setAttribute('aria-valuetext', output.value);
    }
    reveal.addEventListener('input', render);
    Lab.onLang(render);
  }

  function setupEditor() {
    let focus = 'team';
    const choices = $$('[data-label-choice]');
    const draft = $('#editor-draft');
    const copy = $('#editor-copy');
    const undo = $('#editor-undo');
    const listen = $('#editor-listen');
    const status = $('#editor-status');
    const drafts = Object.fromEntries(Object.entries(exhibits).map(([key, example]) => [key, { text: example.draft, beforeCopy: null }]));

    function render() {
      const example = exhibits[focus];
      markPressed(choices, 'labelChoice', focus);
      setLine($('#editor-model'), example.subject, example.ending);
      translateLine($('#editor-translation'), example.zh);
      $('#editor-note').textContent = L(example.note);
      $('#editor-instructions').textContent = L(example.instruction);
    }
    function updateActions() {
      const example = exhibits[focus];
      copy.disabled = draft.value === example.subject + example.ending;
      undo.disabled = drafts[focus].beforeCopy === null;
      listen.disabled = !draft.value.trim();
    }
    draft.value = drafts[focus].text;
    updateActions();
    choices.forEach(button => button.addEventListener('click', () => {
      if (focus === button.dataset.labelChoice) return;
      focus = button.dataset.labelChoice;
      draft.value = drafts[focus].text;
      updateActions();
      showStatus(status, '');
      render();
    }));
    copy.addEventListener('click', () => {
      const example = exhibits[focus];
      drafts[focus].beforeCopy = draft.value;
      draft.value = drafts[focus].text = example.subject + example.ending;
      updateActions();
      draft.focus();
      showStatus(status, 'inserted');
    });
    undo.addEventListener('click', () => {
      draft.value = drafts[focus].text = drafts[focus].beforeCopy;
      drafts[focus].beforeCopy = null;
      updateActions();
      draft.focus();
      showStatus(status, 'restored');
    });
    draft.addEventListener('input', () => {
      drafts[focus].text = draft.value;
      updateActions();
      showStatus(status, '');
    });
    listen.addEventListener('click', () => {
      speakEnglish(draft.value.trim(), status);
    });
    const film = $('#conservation-film');
    film.addEventListener('toggle', () => {
      if (!film.open) {
        $('iframe', film)?.remove();
        return;
      }
      const frame = document.createElement('iframe');
      frame.src = 'https://www.youtube-nocookie.com/embed/zBhDi1daFXU?rel=0&cc_load_policy=1&cc_lang_pref=en';
      frame.title = L(videoTitle);
      frame.allow = 'encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      $('#conservation-player').append(frame);
    });
    Lab.onLang(() => {
      render();
      const message = status.dataset.message;
      showStatus(status, message && message !== 'listening' ? message : '');
      const frame = $('iframe', film);
      if (frame) frame.title = L(videoTitle);
    });
  }

  const questions = [
    {
      q: bi('In “The portrait was cleaned by the conservators,” who is the agent?',
        '在 “The portrait was cleaned by the conservators.” 中，谁是动作的发出者？'),
      options: [bi('The conservators', '修复师（the conservators）'), bi('The portrait', '肖像（the portrait）'), bi('The visitors', '观众（the visitors）')],
      answer: 0,
      explain: bi('The conservators did the cleaning. The portrait receives the action and is the subject.',
        '清洁工作由修复师完成。肖像承受这个动作，是句子的主语。')
    },
    {
      q: bi('Which sentence uses passive voice?', '哪句用了被动语态？'),
      options: [bi('The portraits were dusty.', 'The portraits were dusty.（肖像上有灰尘。）'),
        bi('The portraits were cleaned.', 'The portraits were cleaned.（肖像被清洁了。）'),
        bi('The conservators were cleaning.', 'The conservators were cleaning.（修复师当时正在清洁。）')],
      answer: 1,
      explain: bi('“Were cleaned” uses be plus a past participle. The portraits receive the action.',
        'were cleaned 是 be 动词加过去分词。肖像是清洁动作的承受者。')
    },
    {
      q: bi('Find the helping verb and the past participle in “The label was written.”',
        '找出 “The label was written.” 中的助动词和过去分词。'),
      options: [bi('label + was', 'label + was'), bi('the + label', 'the + label'), bi('was + written', 'was + written')],
      answer: 2,
      explain: bi('“Was” is the helping verb. “Written” is the past participle of “write.”',
        'was 是助动词。written 是 write 的过去分词。')
    },
    {
      q: bi('Put “The team will inspect the frames” in passive voice and keep its time.',
        '把 “The team will inspect the frames.” 改成被动句，保持原来的时间。'),
      options: [bi('The frames will be inspected by the team.', 'The frames will be inspected by the team.（画框将由团队检查。）'),
        bi('The frames were inspected by the team.', 'The frames were inspected by the team.（画框已经由团队检查。）'),
        bi('The frames will inspect the team.', 'The frames will inspect the team.（画框将检查团队。）')],
      answer: 0,
      explain: bi('Keep “will” for the future. Use “be inspected” so the frames receive the action.',
        '保留表示将来的 will。用 be inspected 表明画框是检查动作的承受者。')
    },
    {
      q: bi('How does deleting “by the conservators” change “The portrait was cleaned by the conservators”?',
        '删掉 “The portrait was cleaned by the conservators.” 中的 by the conservators，有什么变化？'),
      options: [bi('The sentence moves the cleaning to the present.', '句子改成现在时。'),
        bi('The sentence stops naming who cleaned the portrait.', '句子省去了清洁者的身份。'),
        bi('The sentence becomes active.', '句子变成主动语态。')],
      answer: 1,
      explain: bi('“Was cleaned” stays in the past and passive. The by-phrase supplies the agent’s identity.',
        'was cleaned 仍是过去时和被动语态。by 短语交代的是清洁者的身份。')
    },
    {
      q: bi('You are writing a label about changes to the painting. Which opening sentence uses the painting as the subject?',
        '要写一张介绍画作变化的展签，哪个开头以画作为主语？'),
      options: [bi('The team cleaned the painting.', 'The team cleaned the painting.（团队清洁了画作。）'),
        bi('The team studied the varnish.', 'The team studied the varnish.（团队研究了清漆。）'),
        bi('The painting was cleaned.', 'The painting was cleaned.（画作被清洁了。）')],
      answer: 2,
      explain: bi('The passive sentence begins with “the painting.” A second sentence could describe a visible change.',
        '这个被动句用 the painting 作主语。下一句可以描述观众看得见的变化。')
    },
    {
      q: bi('“The team inspected the frame. The portrait was cleaned by the team.” Revise the second sentence to stay active.',
        '读 “The team inspected the frame. The portrait was cleaned by the team.” 修改第二句，使两句都用主动语态。'),
      options: [bi('The team cleaned the portrait.', 'The team cleaned the portrait.（团队清洁了肖像。）'),
        bi('The portrait was cleaned.', 'The portrait was cleaned.（肖像被清洁了。）'),
        bi('The team cleans the portrait.', 'The team cleans the portrait.（团队现在清洁肖像。）')],
      answer: 0,
      explain: bi('“The team cleaned” puts the agent in subject position and keeps the past tense.',
        'The team cleaned 保留过去时，并让施事 the team 作主语。')
    },
    {
      q: bi('Change “The conservators cleaned the portraits” to passive voice. Which verb phrase fits?',
        '把 “The conservators cleaned the portraits.” 改成被动句，哪个动词短语合适？'),
      options: [bi('was cleaned', 'was cleaned'), bi('are cleaned', 'are cleaned'), bi('were cleaned', 'were cleaned')],
      answer: 2,
      explain: bi('“Were” matches the past tense and the plural subject “the portraits.” “Cleaned” stays the same.',
        '主语 the portraits 是复数，时间是过去，所以用 were。过去分词仍然是 cleaned。')
    }
  ];

  Lab.ready(() => {
    setupSpotlight();
    setupWorkbench();
    setupComparison();
    setupEditor();
    setupQuiz();
    Lab.onLang(() => {
      const footer = $('.lab-footer > p');
      if (footer) footer.textContent = L(footerStandard);
      for (const [selector, label] of [['.lab-voice', voiceControl], ['.lab-theme', Lab.UI.theme]]) {
        const button = $(selector);
        button.title = L(label);
        button.setAttribute('aria-label', button.title);
      }
      $$('.lab-lang button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang)));
    });
  });

  const completion = bi('You earned a star for finishing.', '完成练习，获得一颗星。');
  function setupQuiz() {
    const quiz = $('#voice-quiz');
    Lab.quiz(quiz, questions, { count: questions.length, pool: questions });
    const question = $('.qtext', quiz);
    const feedback = $('.feedback', quiz);
    const next = $('.qnext', quiz);
    question.tabIndex = -1;
    feedback.setAttribute('role', 'status');
    const decorate = () => {
      const score = $('.qtext > span[data-noread]', quiz);
      if (!score) return;
      score.removeAttribute('data-noread');
      const star = document.createElement('span');
      star.className = 'quiz-finish';
      star.innerHTML = '<span aria-hidden="true">★</span> ';
      star.append(L(completion));
      question.append(document.createElement('br'), ' ', star);
    };
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt')) next.focus({ preventScroll: event.detail !== 0 });
      if (event.target === next) {
        decorate();
        question.focus();
      }
    });
    Lab.onLang(decorate);
  }

  const localized = value => [Lab.speechNorm(L(value)), Lab.lang];
  const english = value => [Lab.speechNorm(value), 'en'];
  const mandarin = value => Lab.lang === 'zh' ? [[Lab.speechNorm(value), 'zh']] : [];

  Lab.readAll(() => {
    // Include captions, controls and the explanations inside closed details.
    const lessonText = $$('main [data-zh], main [data-zh-html], main [lang="en"], main [lang="zh-Hans"]').flatMap(node => {
      if (node.matches('textarea') || (node.lang === 'zh-Hans' && Lab.lang !== 'zh')) return [];
      if (node.matches('[data-zh], [data-zh-html]')) {
        const row = { en: node.dataset.en ?? node.dataset.enHtml ?? node.textContent, zh: node.dataset.zh ?? node.dataset.zhHtml };
        return [localized(row)];
      }
      const copy = node.cloneNode(true);
      copy.querySelectorAll('rt,rp').forEach(rubyText => rubyText.remove());
      return copy.textContent.trim() ? [[Lab.speechNorm(copy.textContent), node.lang.startsWith('zh') ? 'zh' : 'en']] : [];
    });
    return [...lessonText, ...Lab.blockTexts($('main')), localized(videoTitle), localized(footerStandard), localized(voiceControl), localized(Lab.UI.theme),
      ...$$('.lab-nav [data-zh], .lab-footer [data-zh], main [data-nav]').map(node =>
        localized(node.dataset.nav ? bi(node.dataset.nav, node.dataset.navZh) : bi(node.dataset.en, node.dataset.zh)))];
  });

  function ordersOf(keys) {
    return keys.length === 0 ? [[]] : keys.flatMap(key =>
      ordersOf(keys.filter(other => other !== key)).map(rest => [key, ...rest]));
  }

  Lab.registerPool(() => {
    const examples = Object.values(focusExamples).flatMap(example => [
      localized(example.voice), english(example.subject + ' ' + example.ending), ...mandarin(example.zh)
    ]);
    const bench = Object.keys(times).flatMap(time => Object.keys(receivers).flatMap(number => {
      const { active, zh, passiveZh, tiles } = benchExample(time, number);
      return [
        english(active), ...mandarin(zh), ...mandarin(passiveZh(true)), ...mandarin(passiveZh(false)),
        ...Object.values(tiles).map(english),
        ...[arrangeOrder, arrangeOrder.slice(0, -1)].flatMap(keys => ordersOf(keys).map(order =>
          english(capitalize(order.map(key => tiles[key]).join(' ')) + '.')))
      ];
    }));
    const labels = Object.values(exhibits).flatMap(example => [
      english(example.subject + example.ending), english(example.draft), ...mandarin(example.zh),
      localized(example.note), localized(example.instruction)
    ]);
    const quizUI = questions.flatMap(question => [
      localized(question.q), ...question.options.map(localized), localized(question.explain),
      localized(bi(Lab.UI.wrong.en + question.options[question.answer].en,
        Lab.UI.wrong.zh + question.options[question.answer].zh))
    ]);
    const quizCounters = questions.map((_, i) => [Lab.fmt(Lab.UI.q, { n: i + 1, t: questions.length }), Lab.lang]);
    const quizResults = Array.from({ length: questions.length + 1 }, (_, score) => {
      const result = Lab.fmt(Lab.UI.done, { s: score, t: questions.length }).replace(/^🎉 /u, '');
      return [`${result} ${L(completion)}`, Lab.lang];
    });
    return [
      ...examples, ...bench, ...labels, ...quizUI,
      ...Object.values(tileRoles).map(localized), ...Object.values(benchNotes).map(localized),
      ...Object.values(replayLabels).map(localized), ...Object.values(actionMessages).map(localized),
      ...Array.from({ length: 21 }, (_, index) => localized(comparisonValue(index * 5))),
      ...quizCounters, ...quizResults, localized(completion),
      ...[Lab.UI.right, Lab.UI.nextQ, Lab.UI.again].map(localized)
    ];
  });
})();

