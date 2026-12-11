(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const T = (en, zh) => ({ en, zh });
  const kinds = ['quote', 'thought', 'life'];
  const symbols = { quote: '●', thought: '◆', life: '■' };

  const mouseLine = T('“Now you see that even a Mouse can help a Lion.”', '“现在你明白了吧，连老鼠也能帮上狮子。”');
  const lionLine = T('“But he was generous and finally let the Mouse go.”', '“可是狮子很宽厚，最后还是放了老鼠。”');
  const scenes = {
    mouse: T('At the end, the mouse frees the lion and reminds him what a mouse can do.', '结尾，老鼠救出狮子，提醒他小小的老鼠也能帮上忙。'),
    lion: T('Earlier, the lion laughs at the idea that a tiny mouse might help him someday.', '故事开头，狮子听说小老鼠日后要报答他，忍不住笑了。')
  };
  const cards = {
    quote: [
      {
        id: 'mouse', title: T('The mouse speaks', '老鼠开口'), line: mouseLine,
        body: T(
          'In The Lion and the Mouse, the mouse says, ' + mouseLine.en,
          '《狮子和老鼠》中，老鼠说：' + mouseLine.zh
        )
      },
      {
        id: 'lion', title: T('The lion lets go', '狮子放手'), line: lionLine,
        body: T(
          'In The Lion and the Mouse, the narrator writes, ' + lionLine.en,
          '《狮子和老鼠》中有这样一句话：' + lionLine.zh
        )
      }
    ],
    thought: [
      {
        id: 'skill', quote: 'mouse', title: T('A small skill', '小本事，大作用'),
        body: T(
          'I used to think the strongest person would always be the most useful. The word “even” made me notice what tiny teeth could do that strong paws couldn’t.',
          '我原以为力气大的人最能帮上忙。“连……也能”让我留意到，老鼠的牙齿虽小，却能咬断狮子挣不开的绳子。'
        )
      },
      {
        id: 'see', quote: 'mouse', title: T('A second look', '重新认识别人'),
        body: T(
          '“Now you see” sent me back to the lion’s laugh. The rescue shows how badly he judged the mouse. I thought about people I’ve overlooked.',
          '“现在你明白了吧”让我想起狮子先前的嘲笑。老鼠救出狮子，说明他小看了她。这让我想到自己曾经看轻的人。'
        )
      },
      {
        id: 'give', quote: 'lion', title: T('Help freely given', '帮忙可以不图回报'),
        body: T(
          'The lion’s choice made me think about kindness. He lets the mouse go even though he doubts she can help him.',
          '狮子的做法让我想到，帮忙可以不图回报。他觉得老鼠帮不了自己，却还是放了她。'
        )
      }
    ],
    life: [
      {
        id: 'bridge', thought: 'skill', title: T('The paper bridge', '一座纸桥'),
        body: T(
          'Once, our paper bridge sagged. My friend folded a ridge into the paper, and the bridge held. One small fold fixed the whole problem.',
          '有一次，我们搭的纸桥中间向下弯。朋友把薄纸折出一道棱，桥就撑住了。原来，一道小折痕也能解决大问题。'
        )
      },
      {
        id: 'sketch', thought: 'see', title: T('A teammate’s sketch', '伙伴的一张草图'),
        body: T(
          'I once assumed a quiet teammate had no ideas. Then her sketch showed us a simpler way to build our model. I started asking what she thought.',
          '我曾以为一位不爱说话的伙伴没什么主意。她画了一张草图，我们做模型一下子就有了头绪。后来，我会主动问她的想法。'
        )
      },
      {
        id: 'pencil', thought: 'give', title: T('A spare pencil', '多出来的一支铅笔'),
        body: T(
          'Once, the person next to me needed a pencil. I had an extra one, so I shared it. I never expected anything back.',
          '有一次，坐在我旁边的人正好缺一支铅笔。我手头多一支，就借给了对方。我也没想过要对方回报。'
        )
      }
    ]
  };

  const feedback = {
    ready: T('The quote, thought, and experience all point to the same idea.', '引文、感想和经历都围绕同一个意思。'),
    thought: {
      mouse: T('This line comes from the rescue. Try a thought about the mouse’s skill or the lion’s first impression.', '这句话出现在老鼠救出狮子之后。试着写老鼠的本事，或写狮子起初怎样看待老鼠。'),
      lion: T('This line shows the lion letting the mouse go. Try a thought about why he does it.', '这句话写狮子放走老鼠。试着想想他为什么这样做。')
    },
    life: {
      skill: T('Try a moment when a small skill helped solve a big problem.', '试试写一个靠小本事解决大问题的经历。'),
      see: T('Try a moment when you changed your mind about someone.', '试试写一件让你改变对某个人看法的小事。'),
      give: T('Try a moment when someone helped without expecting anything back.', '试试写一次不求回报的帮助。')
    },
    placed: T('The paragraph now uses this card.', '段落已换成这张卡片。'),
    drop: T('Drop the card inside the paragraph, or select it here.', '可以把卡片拖入段落，也可以在这里直接点选。')
  };

  const audio = {
    listen: T('Listen to paragraph', '朗读段落'),
    stop: T('Stop reading', '停止朗读'),
    unavailable: T('Read-aloud is unavailable here. Try the voice settings in the top bar.', '此处暂时无法朗读。可以试试顶部的朗读声音设置。')
  };

  const stages = [
    {
      title: T('First draft', '初稿'),
      line: T('I was moved by the story.', '读完这个故事，我很感动。'),
      note: T('The feeling is there. The reader still needs a specific moment from the story.', '有感受了。再加一处具体的情节，让读者知道你是读到哪里有了这种感受。')
    },
    {
      title: T('Find a detail', '找细节'),
      line: T('It moved me when the lion let the mouse go.', '狮子放走老鼠时，我很感动。'),
      note: T('Now the reader knows which moment mattered.', '这次写清了哪一幕打动了你。')
    },
    {
      title: T('Explain the link', '说缘由'),
      line: T(
        'It moved me when the lion let the mouse go. He doubted she could help him. He still chose to let her go. That made me think about helping without expecting a favor back.',
        '狮子放走老鼠时，我很感动。明明觉得老鼠帮不了自己，他还是放了她。这让我想到，帮忙可以不图回报。'
      ),
      note: T('The added detail explains why the lion’s choice moved the reader.', '补上的细节，让读者明白狮子的选择为什么让人感动。')
    }
  ];

  const quiz = [
    {
      q: T('Which sentence is a plot summary?', '哪一句是在概述情节？'),
      options: [
        T('The mouse chews a rope and frees the lion.', '老鼠咬断绳子，救了狮子。'),
        T('The rescue made me notice a skill I had overlooked.', '这一幕让我留意到一种被我忽视的本事。'),
        T('I started to question what makes someone strong.', '我开始重新思考，什么才算强大。'),
        T('The ending reminded me how first impressions can change.', '故事的结尾让我想到，第一印象是会变的。')
      ],
      answer: 0,
      explain: T('A plot summary tells what happened. The other sentences describe thoughts prompted by the story.', '情节概述交代发生了什么。其他句子写的是读故事时产生的想法。')
    },
    {
      q: T('Which detail best supports the idea that a small skill can solve a big problem?', '哪个细节最能说明“小本事也能解决大问题”？'),
      options: [
        T('The lion sleeps with his head on his paws.', '狮子头枕着爪子睡觉。'),
        T('The mouse runs over the lion’s nose.', '老鼠从狮子鼻尖跑过。'),
        T('The lion roars from inside the net.', '狮子在网里大声吼叫。'),
        T('The mouse chews through the rope that holds the lion.', '老鼠咬断了困住狮子的绳子。')
      ],
      answer: 3,
      explain: T('The mouse’s little teeth do what the lion’s strength cannot. That action supports the thought directly.', '狮子力气虽大，却挣不开网。老鼠的小牙齿咬断了绳子，直接支撑了这个感想。')
    },
    {
      q: T('How does “Now you see” support a thought about first impressions?', '“现在你明白了吧”怎样引出关于第一印象的感想？'),
      options: [
        T('The mouse is repeating the promise she made earlier.', '老鼠在重复先前许下的诺言。'),
        T('The mouse reminds the lion that he once doubted her ability to help.', '老鼠提醒狮子，他曾经以为她帮不上忙。'),
        T('The mouse is pointing out how strong the lion is.', '老鼠在夸狮子的力气大。'),
        T('The mouse is asking the lion to free her.', '老鼠在请求狮子放了她。')
      ],
      answer: 1,
      explain: T('The lion doubts the mouse at first. After she frees him, her words bring his earlier reaction to mind.', '狮子起初觉得老鼠帮不上忙。老鼠救了他，又用这句话让人想起他先前的反应。')
    },
    {
      q: T('Which personal moment fits a response about changing a first impression?', '哪段经历最适合写进一段关于改变第一印象的读后感？'),
      options: [
        T('I had an extra pencil, so I lent it to someone.', '我多带了一支铅笔，就借给了别人。'),
        T('I read the fable again on the bus.', '我在公共汽车上又读了一遍这则寓言。'),
        T('I overlooked a quiet partner until her sketch solved our problem.', '我起初没留意一位安静的伙伴，后来她的草图解决了我们的难题。'),
        T('I drew a lion on the cover of my notebook.', '我在笔记本封面画了一只狮子。')
      ],
      answer: 2,
      explain: T('The sketch changes how the speaker sees the partner. That echoes the lion’s change of mind.', '草图让叙述者重新认识了伙伴。这和狮子改变对老鼠的看法相呼应。')
    },
    {
      q: T('You swap the rescue quote for the line where the lion lets the mouse go. What should you check first?', '把引文换成狮子放走老鼠的那一句，应先检查什么？'),
      options: [
        T('Whether the thought still fits the new line.', '感想是否仍然和新引文相符。'),
        T('Whether to make the personal example longer.', '要不要把个人经历写得更长。'),
        T('Whether to retell the ending in more detail.', '要不要更详细地复述故事结尾。'),
        T('Whether to move the quote to the last sentence.', '要不要把引文移到段末。')
      ],
      answer: 0,
      explain: T('A new quote brings new evidence. Check the link to your thought before changing the example.', '换了引文，就换了依据。先检查感想能否由这句话引出，再看经历是否也要调整。')
    },
    {
      q: T('Which revision makes “I was moved” most specific?', '哪一句最能把“我很感动”写具体？'),
      options: [
        T('I was very, very moved.', '我真的非常非常感动。'),
        T('The fable made me feel many things.', '这则寓言让我有很多感受。'),
        T('First they met, and then they met again.', '他们先见了一面，后来又遇见了。'),
        T('The lion lets the mouse go. What moved me was that he expected nothing in return.', '狮子没指望老鼠报答，却还是放了她。这一点打动了我。')
      ],
      answer: 3,
      explain: T('This revision names the lion’s choice and explains why it matters to the reader.', '这处修改点出了狮子的选择，也交代了它为什么让读者感动。')
    },
    {
      q: T('Two readers respond to the same line with different thoughts. What can make both responses convincing?', '两位读者对同一句话有不同的感想。怎样能让两种感想都有说服力？'),
      options: [
        T('They both repeat the same moral word for word.', '两个人都一字不差地照抄寓意。'),
        T('Each explains which words or actions support their own thought.', '两个人都说清哪些词语或动作支撑各自的感想。'),
        T('Each retells every event before sharing a thought.', '两个人都先把每件事复述一遍。'),
        T('They use the same example from their lives.', '两个人都用同一件生活小事。')
      ],
      answer: 1,
      explain: T('One line can invite different readings. Each needs evidence and an explanation of the link.', '同一句话可以有不同的读法。每种读法都要找准依据，并说清依据与感想的联系。')
    },
    {
      q: T('You restate a line from a story in your own words. How should you present it?', '你用自己的话转述了故事里的一句原文。写在读后感里时，该怎么处理？'),
      options: [
        T('Put it in quotation marks and call it the original.', '加上引号，说这是原文。'),
        T('Change the story’s title to match your new wording.', '改掉故事的篇名，使它配合你的说法。'),
        T('Name the story and leave quotation marks off your restatement.', '交代篇名，转述的内容不加引号。'),
        T('Leave out the story’s title because the words are yours.', '句子是自己写的，所以不用交代篇名。')
      ],
      answer: 2,
      explain: T('Use quotation marks for exact words from the version you read. Credit the story when paraphrasing, too.', '直接引用所读版本的原话时用引号。用自己的话转述时，也要交代出自哪篇作品。')
    }
  ];

  const example = { quote: cards.quote[0], thought: cards.thought[0], life: cards.life[0] };
  let draft = { ...example };
  let heroLine = 'mouse';
  let activeKind = 'quote';
  let activeReading = 'skill';
  let activeStage = stages.length - 1;
  let drag = null;
  let reading = null;
  let dropNote = null;
  const paragraph = $('#rw-paper-paragraph');
  const message = $('#rw-feedback');
  const dropStatus = $('#rw-drop-note');
  const listen = $('#rw-listen');
  const cardTray = $('#rw-cards');
  const range = $('#rw-range');
  const stageValues = stages.map((_, index) => `${index + 1} / ${stages.length}`);
  const slots = Object.fromEntries(kinds.map(kind => [kind, paragraph.querySelector(`[data-slot="${kind}"]`)]));
  kinds.forEach(kind => { slots[kind].dataset.kind = kind; });

  function showText(element, value) {
    if (element.dataset.rwText === value) return;
    element.textContent = value;
    element.dataset.rwText = value;
  }

  function withReadParts(element, parts) {
    element.dataset.readPara = JSON.stringify(parts);
  }

  function renderHero(animate = false) {
    const line = cards.quote.find(card => card.id === heroLine).line;
    const old = $('#rw-hero-line');
    // A fresh span restarts the brief ink sweep only when the reader picks a line.
    const text = animate ? old.cloneNode(false) : old;
    if (animate) {
      old.replaceWith(text);
      delete text.dataset.rwText;
    }
    showText(text, Lab.L(line));
    showText($('#rw-hero-context'), Lab.L(scenes[heroLine]));
    $('.rw-art').dataset.focus = heroLine;
    $$('[data-hero-line]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.heroLine === heroLine));
    });
  }

  function renderReading() {
    const thought = cards.thought.find(card => card.id === activeReading);
    const life = cards.life.find(card => card.thought === activeReading);
    $('#rw-models').dataset.reading = activeReading;
    $$('[data-reading][aria-controls]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.reading === activeReading));
    });
    showText($('#rw-reading-thought'), Lab.L(thought.body));
    showText($('#rw-reading-life'), Lab.L(life.body));
    withReadParts($('#rw-compare-quote'), [Lab.L(mouseLine)]);
  }

  function renderPaper(changed) {
    const pieces = kinds.map(kind => {
      const text = Lab.L(draft[kind].body);
      const slot = slots[kind];
      if (slot.dataset.rwText !== text) {
        const symbol = document.createElement('span');
        symbol.className = 'rw-symbol';
        symbol.setAttribute('aria-hidden', 'true');
        symbol.textContent = symbols[kind];
        slot.replaceChildren(symbol, text);
        slot.dataset.rwText = text;
      }
      if (kind === changed) {
        slot.classList.remove('rw-arrive');
        requestAnimationFrame(() => slot.classList.add('rw-arrive'));
      }
      return text;
    });
    withReadParts(paragraph, pieces);
    const reviewThought = draft.thought.quote !== draft.quote.id;
    const reviewLife = draft.life.thought !== draft.thought.id;
    slots.thought.toggleAttribute('data-attention', reviewThought);
    slots.life.toggleAttribute('data-attention', reviewLife);
    const notes = [];
    if (reviewThought) notes.push(Lab.L(feedback.thought[draft.quote.id]));
    if (reviewLife) notes.push(Lab.L(feedback.life[draft.thought.id]));
    if (!notes.length) notes.push(Lab.L(feedback.ready));
    message.toggleAttribute('data-connected', !reviewThought && !reviewLife);
    showText(message, notes.join(Lab.lang === 'zh' ? '' : ' '));
    withReadParts(message, notes);
  }

  function updateSelection() {
    cardTray.querySelectorAll('button[data-card]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.card === draft[activeKind].id));
    });
  }

  function stopReading() {
    if (!reading) return;
    reading = null;
    showText(listen, Lab.L(audio.listen));
    Lab.stopSpeech();
  }

  function setDropNote(note) {
    dropNote = note;
    showText(dropStatus, Lab.L(note));
  }

  function place(kind, card) {
    setDropNote(feedback.placed);
    if (draft[kind] === card) return;
    stopReading();
    draft[kind] = card;
    renderPaper(kind);
    updateSelection();
  }

  function isOverParagraph({ clientX, clientY }) {
    return paragraph.contains(document.elementFromPoint(clientX, clientY));
  }

  function updateDragTarget() {
    const over = isOverParagraph(drag.point);
    slots[drag.kind].toggleAttribute('data-over', over);
    paragraph.toggleAttribute('data-drop-ready', over);
  }

  function scrollWhileDragging() {
    drag.frame = 0;
    const y = drag.point.clientY;
    const delta = y < 95 ? -9 : y > innerHeight - 65 ? 9 : 0;
    const page = document.scrollingElement;
    const previous = page.scrollTop;
    page.scrollTop += delta;
    updateDragTarget();
    if (page.scrollTop !== previous) drag.frame = requestAnimationFrame(scrollWhileDragging);
  }

  function moveDrag(event) {
    if (!drag || event.pointerId !== drag.pointer) return;
    drag.point = event;
    const half = drag.ghost.offsetWidth / 2 + 4;
    drag.ghost.style.left = Math.min(innerWidth - half, Math.max(half, event.clientX)) + 'px';
    drag.ghost.style.top = Math.max(drag.ghost.offsetHeight + 12, event.clientY) + 'px';
    updateDragTarget();
    if (!drag.frame) drag.frame = requestAnimationFrame(scrollWhileDragging);
  }

  function clearDrag() {
    if (!drag) return;
    cancelAnimationFrame(drag.frame);
    slots[drag.kind].removeAttribute('data-over');
    paragraph.removeAttribute('data-drop-ready');
    drag.ghost.remove();
    drag = null;
  }

  function beginDrag(event, kind, card) {
    if (event.button !== 0 || drag) return;
    const grip = event.currentTarget;
    grip.setPointerCapture(event.pointerId);
    const ghost = document.createElement('div');
    ghost.className = 'rw-ghost';
    ghost.dataset.kind = kind;
    ghost.setAttribute('aria-hidden', 'true');
    ghost.textContent = symbols[kind] + ' ' + Lab.L(card.title);
    $('#workshop').append(ghost);
    drag = { pointer: event.pointerId, kind, card, ghost, frame: 0 };
    moveDrag(event);
  }

  function endDrag(event) {
    if (!drag || event.pointerId !== drag.pointer) return;
    const { kind, card } = drag;
    const released = event.type === 'pointerup';
    const validDrop = released && isOverParagraph(event);
    clearDrag();
    if (validDrop) place(kind, card);
    else if (released) setDropNote(feedback.drop);
  }

  function renderCards() {
    clearDrag();
    $$('[data-kind][aria-controls="rw-cards"]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.kind === activeKind));
    });
    const kind = activeKind;
    const choices = cards[kind].map(card => {
      const choice = document.createElement('div');
      choice.className = 'rw-choice';
      choice.dataset.kind = kind;
      choice.innerHTML = '<button type="button" class="rw-pick"><strong class="rw-choice-title"><span></span><span class="rw-current" aria-hidden="true">✓</span></strong><span class="rw-choice-text"></span></button><span class="rw-handle" aria-hidden="true">⠿</span>';
      const button = choice.firstElementChild;
      const title = Lab.L(card.title);
      const text = Lab.L(card.line || card.body);
      button.dataset.card = card.id;
      button.querySelector('.rw-choice-title span').textContent = title;
      button.querySelector('.rw-choice-text').textContent = text;
      withReadParts(button, [title, text]);
      button.addEventListener('click', () => place(kind, card));
      const grip = choice.lastElementChild;
      grip.addEventListener('pointerdown', event => beginDrag(event, kind, card));
      grip.addEventListener('pointermove', moveDrag);
      for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) grip.addEventListener(event, endDrag);
      return choice;
    });
    cardTray.replaceChildren(...choices);
    updateSelection();
  }

  function setStage(index) {
    activeStage = index;
    range.value = String(index);
    const stage = stages[index];
    range.setAttribute('aria-valuetext', Lab.L(stage.title));
    showText($('#rw-stage-value'), stageValues[index]);
    showText($('#rw-stage-name'), Lab.L(stage.title));
    showText($('#rw-stage-line'), Lab.L(stage.line));
    showText($('#rw-stage-note'), Lab.L(stage.note));
    $$('[data-stage]').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.stage) === index)));
  }

  function listenToParagraph() {
    if (reading) {
      stopReading();
      return;
    }
    const session = reading = {};
    showText($('#rw-audio-status'), '');
    showText(listen, Lab.L(audio.stop));
    const lang = Lab.lang;
    const parts = kinds.map(kind => draft[kind].body[lang]);
    let index = 0;
    function next(ok = true) {
      if (reading !== session) return;
      if (!ok || index === parts.length) {
        reading = null;
        showText(listen, Lab.L(audio.listen));
        if (!ok) showText($('#rw-audio-status'), Lab.L(audio.unavailable));
        return;
      }
      if (!Lab.speak(parts[index++], { lang, inner: true, onend: next })) next(false);
    }
    next();
  }

  const rows = pairs => pairs.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  // The site collector visits one visible card tray and one revision step at a time.
  // Keep the actual display/listen clips available for every combination.
  const htmlText = html => {
    const template = document.createElement('template');
    template.innerHTML = html;
    return template.content.textContent;
  };
  const localLabels = $$('[data-rw-label]').map(element => [element, T(element.getAttribute('aria-label'), element.dataset.rwLabel)]);
  const staticCopy = $$('.rw-hero [data-zh], .rw-section [data-zh], [data-zh-html]').map(element =>
    element.hasAttribute('data-zh-html')
      ? T(htmlText(element.innerHTML), htmlText(element.dataset.zhHtml))
      : T(element.textContent, element.dataset.zh)
  );
  const lessonCopy = [
    ...staticCopy, ...localLabels.map(([, label]) => label),
    ...Object.values(cards).flatMap(group => group.flatMap(card => [card.title, card.body, ...(card.line ? [card.line] : [])])),
    ...stages.flatMap(stage => Object.values(stage)),
    ...Object.values(scenes), ...Object.values(audio), ...Object.values(feedback.thought), ...Object.values(feedback.life),
    feedback.ready, feedback.drop, feedback.placed, ...stageValues.map(value => T(value, value)),
    ...$$('[data-nav]').map(section => T(section.dataset.nav, section.dataset.navZh))
  ];
  const textbook = T('Textbook unit: Chinese Grade 8, Volume 2, Unit 3 · Writing a Reading Response', '对应教材：统编语文八年级下册第三单元·学写读后感');
  const voiceSettings = T('Read-aloud voice', '朗读声音');
  lessonCopy.push(textbook, voiceSettings, Lab.UI.theme);
  Lab.readAll(() => rows(lessonCopy));
  if (Lab.collectAll) {
    const { right, wrong, nextQ, again, q, done } = Lab.UI;
    const fill = (pair, values) => T(...['en', 'zh'].map(lang => pair[lang].replace(/\{([nst])\}/g, (_, key) => values[key])));
    Lab.registerPool(rows([
      right, nextQ, again,
      ...quiz.flatMap(item => {
        const answer = item.options[item.answer];
        return [item.q, ...item.options, item.explain, T(wrong.en + answer.en, wrong.zh + answer.zh)];
      }),
      ...quiz.map((_, index) => fill(q, { n: index + 1, t: quiz.length })),
      ...Array.from({ length: quiz.length + 1 }, (_, score) => fill(done, { s: score, t: quiz.length }))
    ]));
  }

  $$('[data-hero-line]').forEach(button => button.addEventListener('click', () => {
    if (heroLine === button.dataset.heroLine) return;
    heroLine = button.dataset.heroLine;
    renderHero(true);
  }));
  $('#rw-begin').addEventListener('click', () => {
    place('quote', cards.quote.find(card => card.id === heroLine));
    activeKind = 'quote';
    renderCards();
  });
  $$('[aria-controls="rw-cards"]').forEach(button => button.addEventListener('click', () => {
    if (activeKind === button.dataset.kind) return;
    activeKind = button.dataset.kind;
    setDropNote(null);
    renderCards();
  }));
  $('#rw-reset').addEventListener('click', () => {
    stopReading();
    draft = { ...example };
    setDropNote(null);
    renderPaper();
    updateSelection();
  });
  listen.addEventListener('click', listenToParagraph);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      stopReading();
      clearDrag();
    }
  });
  $$('[data-reading][aria-controls]').forEach(button => button.addEventListener('click', () => {
    activeReading = button.dataset.reading;
    renderReading();
  }));
  range.addEventListener('input', () => setStage(Number(range.value)));
  $$('[data-stage]').forEach(button => button.addEventListener('click', () => setStage(Number(button.dataset.stage))));

  Lab.onLang(() => {
    stopReading();
    localLabels.forEach(([element, label]) => element.setAttribute('aria-label', Lab.L(label)));
    const voice = $('.lab-voice');
    const theme = $('.lab-theme');
    for (const [control, label] of [[voice, voiceSettings], [theme, Lab.UI.theme]]) {
      if (!control) continue;
      control.title = Lab.L(label);
      control.setAttribute('aria-label', Lab.L(label));
    }
    $$('.lab-lang button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang)));
    renderHero();
    renderPaper();
    renderCards();
    renderReading();
    setStage(activeStage);
    setDropNote(dropNote);
    showText(listen, Lab.L(audio.listen));
    const status = $('#rw-audio-status');
    if (status.textContent) showText(status, Lab.L(audio.unavailable));
    const footer = $('.lab-footer > p');
    if (footer) showText(footer, Lab.L(textbook));
  });
  const quizHost = $('#rw-quiz');
  Lab.quiz(quizHost, quiz, { count: quiz.length });
  const question = quizHost.querySelector('.qtext');
  const explanation = quizHost.querySelector('.explain');
  const result = quizHost.querySelector('.feedback');
  question.tabIndex = explanation.tabIndex = -1;
  result.setAttribute('role', 'status');
  quizHost.addEventListener('click', event => {
    if (event.target.closest('.opt')) explanation.focus({ preventScroll: true });
    if (event.target.closest('.qnext')) question.focus();
  });
})();
