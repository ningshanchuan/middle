(() => {
  'use strict';

  const B = (en, zh) => ({ en, zh });
  const L = Lab.L;
  const $ = Lab.$;
  const lanes = [
    { name: B('News', '消息'), definition: B('Look for what happened or what the writer learned.', '留意发生了什么，或写信人得知了什么。') },
    { name: B('Advice', '劝告'), definition: B('Look for what the writer urges the reader to do or consider.', '留意写信人希望对方怎样做、怎样想。') },
    { name: B('Reassurance', '安慰'), definition: B('Look for words that ease worry or give the reader confidence.', '留意哪些话能减轻担忧，或给对方信心。') }
  ];
  const letters = [
    {
      date: B('October 2, 1954', '1954年10月2日'),
      title: B('A reply to a worried son', '给心情低落的儿子回信'),
      occasion: B('Fu Cong had written about feeling low. His father replies after receiving a new letter.', '傅聪先前在信里说自己心情低落。傅雷收到新的一封信后回信。'),
      anchor: B('“Cong, my dear child”', '“聪，亲爱的孩子”'),
      comparison: B('Fu Lei invites his son to speak openly before offering advice about setbacks.', '傅雷先让儿子放心倾诉，再谈怎样面对挫折。'),
      gloss: B('The words “my dear child” make the greeting sound affectionate.', '“亲爱的孩子”是亲切的称呼。'),
      path: [B('Fu Cong wrote about feeling low.', '傅聪来信说自己心情低落。'), B('Warm greeting', '亲切地称呼儿子'), B('Advice about setbacks', '劝儿子面对挫折')],
      strips: [
        {
          title: B('A letter arrives', '收到来信'), lane: 0,
          text: B('Fu Lei says he received the sixth letter, sent on the evening of September 22.', '傅雷说，他收到了9月22日晚发出的第六封信。'),
          tone: B('Fu Lei sounds pleased. Mentioning the sixth letter shows he remembers the order.', '傅雷收到信很高兴。提到“第六封”，说明他记得来信的顺序。'),
          views: { 1: B('The date tells when Fu Cong mailed the letter.', '这个日期交代了傅聪寄信的时间。'), 2: B('By acknowledging the letter, Fu Lei lets his son know it reached him.', '傅雷告诉儿子，来信已收到。') },
          place: B('After the greeting, where Fu Lei acknowledges the sixth letter.', '称呼之后，写收到第六封信的地方。')
        },
        {
          title: B('Sharing a worry', '让儿子放心倾诉'), lane: 2,
          text: B('Fu Lei tells his son he can share his troubles with his parents.', '傅雷让儿子有烦心事就告诉父母。'),
          tone: B('The warm greeting comes first. Then Fu Lei’s questions invite his son to talk.', '开头的称呼很亲切。傅雷接连发问，让儿子知道可以向父母诉苦。'),
          views: { 0: B('An earlier letter had told Fu Lei about his son’s worries.', '傅聪先前来信说过自己的烦心事。'), 1: B('Fu Lei encourages his son to talk to his parents when he needs help.', '傅雷劝儿子遇到难处就跟父母说。') },
          place: B('The greeting and the questions about whom his son can turn to.', '开头的称呼和接着问儿子可以向谁诉苦的地方。')
        },
        {
          title: B('Sun and rain', '阳光和雨水'), lane: 1,
          text: B('Too much sun or rain can harm crops. Fu Lei uses this example to discuss emotional balance.', '阳光太强、雨水太猛，都会伤害庄稼。傅雷借此说明情绪需要保持平衡。'),
          tone: B('Here Fu Lei sounds reflective. He uses a familiar example to explain his advice.', '傅雷在这里耐心讲道理。他用常见的现象解释自己的劝告。'),
          views: { 0: B('The sun and rain are examples from farming.', '烈日和大雨是种庄稼的例子。'), 2: B('Fu Lei explains that feelings naturally rise and fall.', '傅雷说，人的心情有起有落很平常。') },
          place: B('The paragraph with the comparison to strong sun and heavy rain.', '拿烈日和大雨作比的那一段。')
        }
      ]
    },
    {
      date: B('January 26, 1955', '1955年1月26日'),
      title: B('A reply after a successful performance', '得知儿子演出成功后回信'),
      occasion: B('Fu Cong had written about a successful performance. His father replies with delight.', '傅聪在信中说起演出成功。傅雷读了来信，很高兴。'),
      anchor: B('“humility toward art”', '“对艺术的谦卑”'),
      comparison: B('Fu Lei celebrates the performance. He praises his son for staying clear-headed after applause.', '傅雷为演出成功高兴，也称赞儿子受到夸奖后仍能保持清醒。'),
      gloss: B('Here “humility” means staying open to learning after success.', '“谦卑”在这里指有了成绩，仍愿意虚心学艺。'),
      path: [B('Fu Cong reported a successful performance.', '傅聪来信说演出成功。'), B('Praise for his humility', '称赞儿子虚心'), B('Advice about success', '劝儿子有了成绩也要清醒')],
      strips: [
        {
          title: B('News at New Year', '新年收到来信'), lane: 0,
          text: B('The parents had been waiting for a letter around New Year, as if waiting for a gift.', '父母盼着新年收到来信，就像等一份礼物。'),
          tone: B('Comparing the letter with a gift shows how eagerly the parents were waiting.', '傅雷把来信比作礼物，写出了父母盼信的心情。'),
          views: { 1: B('Fu Lei describes how they waited for the letter.', '傅雷在这里说的是父母怎样盼信。'), 2: B('The gift comparison shows how much the letter means to his parents.', '傅雷把信比作礼物，让儿子知道父母多看重他的来信。') },
          place: B('Near the start, where Fu Lei compares waiting for the letter to waiting for a gift.', '信的前面，把盼来信比作等礼物的地方。')
        },
        {
          title: B('Praise after applause', '掌声之后的称赞'), lane: 2,
          text: B('Fu Lei praises Fu Cong for staying humble even as others applaud him.', '傅雷称赞傅聪在众人的掌声中依然虚心学艺。'),
          tone: B('The praise is specific. Fu Lei values how his son responded to applause.', '傅雷称赞得很具体。他看重儿子怎样面对掌声。'),
          views: { 0: B('Fu Cong received applause and compliments after the performance.', '傅聪演出后得到掌声和称赞。'), 1: B('By praising his son’s humility, Fu Lei encourages him to keep learning.', '傅雷称赞儿子虚心，也在勉励他继续学艺。') },
          place: B('The paragraph about applause, compliments and humility toward art.', '写到掌声、夸奖和“对艺术的谦卑”的那一段。')
        },
        {
          title: B('Strength after success', '成功后保持清醒'), lane: 1,
          text: B('Fu Lei treats keeping a clear head after success as a sign of strength.', '傅雷把成功后仍能保持清醒看作坚强的表现。'),
          tone: B('Fu Lei sounds encouraging. He gives his son a standard he can keep using.', '傅雷的语气带着鼓励。他指出，以后有了成绩也要保持清醒。'),
          views: { 0: B('The earlier success gives Fu Lei an example to talk about.', '先前的成功给了傅雷一个说理的例子。'), 2: B('Fu Lei takes his son’s clear judgment as a reason to feel at ease.', '看到儿子有了成绩还能保持清醒，傅雷觉得放心。') },
          place: B('After the praise, where Fu Lei explains what strength means after a victory.', '称赞之后，谈一个人怎样面对胜利才算坚强的地方。')
        }
      ]
    }
  ];

  const copy = {
    envelopeGroup: B('Dated envelopes', '按日期选信'),
    stripGroup: B('Passages in letter order', '按原信顺序排列的纸条'),
    laneGroup: B('Ways to read the passage', '从不同角度读这段话'),
    open: B('Open', '已打开'),
    closed: B('Open letter', '打开信件'),
    file: B('File selected passage', '存入所选段落'),
    replace: B('Replace this letter’s passage', '更换这封信的段落'),
    filed: B('First passage filed. Open the other letter to add evidence.', '已存入第一段。打开另一封信可以补充证据。'),
    revised: B('Both letters are now in your note.', '札记已收录两封信的证据。'),
    noNote: B('File a passage to start your note.', '先存入一处证据，再开始写札记。'),
    saved: B('Passage filed', '已存入札记'),
    reset: B('Desk and note reset.', '已重置读信桌和札记。'),
    replay: B('Opening replayed.', '已重新展开十月的信。'),
    noVoice: B('Audio is unavailable on this device.', '此设备暂时无法播放朗读。'),
    photo: B('The stone façade of Warsaw’s National Philharmonic Hall', '华沙国家爱乐音乐厅的石砌外墙')
  };
  const quiz = [
    { q: B('Who wrote the two letters, and to whom?', '这两封信是谁写给谁的？'),
      options: [B('Fu Cong wrote to his father.', '傅聪写给父亲。'), B('Fu Lei wrote to his son Fu Cong.', '傅雷写给儿子傅聪。'), B('A concert judge wrote to Fu Lei.', '一位比赛评委写给傅雷。')], answer: 1,
      explain: B('Fu Lei is the sender. Fu Cong, who was studying piano in Poland, is the recipient.', '写信人是傅雷。收信人是当时在波兰学钢琴的傅聪。') },
    { q: B('What prompted the October reply?', '傅雷为什么写十月的回信？'),
      options: [B('Fu Cong had written about feeling low.', '傅聪在来信中说自己心情低落。'), B('Fu Cong had just won the Chopin Competition.', '傅聪刚在肖邦钢琴比赛中获奖。'), B('Fu Lei wanted to announce a book.', '傅雷想告诉儿子一本书要出版。')], answer: 0,
      explain: B('Fu Lei answers a worry his son raised earlier and invites him to speak openly.', '傅雷回应了儿子先前说的烦心事，并让他放心倾诉。') },
    { q: B('Which detail mainly tells the reader what happened?', '哪句话主要交代发生的事？'),
      options: [B('Seek emotional balance.', '尽量保持情绪平衡。'), B('Keep a clear head after success.', '成功后保持清醒。'), B('The sixth letter was sent on September 22.', '第六封信是9月22日发出的。')], answer: 2,
      explain: B('The mailing date reports an event. The other two details guide the reader’s choices.', '寄信日期交代了一件事。另两条是给儿子的劝告。') },
    { q: B('How does the October letter’s tone shift?', '十月的信里，傅雷的语气有怎样的变化？'),
      options: [B('He starts with comfort and moves into reflective advice.', '他先亲切安慰，再耐心讲道理。'), B('He starts with anger and ends by blaming his son.', '他先表示生气，最后责备儿子。'), B('He praises a performance and then lists contest results.', '他先称赞演出，再列出比赛成绩。')], answer: 0,
      explain: B('The greeting and invitation are warm. The example of sun and rain helps explain his advice.', '开头的称呼和劝慰很亲切。后来傅雷用烈日和大雨的例子来说理。') },
    { q: B('What does Fu Lei praise in the January letter?', '一月的信中，傅雷具体称赞傅聪什么？'),
      options: [B('The number of letters he sent.', '他寄出的信多。'), B('His humility amid applause.', '他在掌声中依然虚心。'), B('His prize at the March competition.', '他在三月比赛中获奖。')], answer: 1,
      explain: B('Fu Lei values how Fu Cong responds to praise. The competition recording comes from a later date.', '傅雷看重的是傅聪怎样面对赞美。比赛录音的时间比这封信晚。') },
    { q: B('Which note best helps a reader find the original passage again?', '哪条札记最方便读者回到原书查找？'),
      options: [B('The part where his father gives advice.', '父亲讲道理的地方。'), B('A passage about weather somewhere in the book.', '书里有一段写天气。'), B('Wanjuan edition, October 2, 1954, the sun-and-rain paragraph.', '万卷出版公司版，1954年10月2日，拿烈日和大雨作比的那一段。')], answer: 2,
      explain: B('The edition, letter date and passage clue identify a place you can return to.', '记下版本、写信日期和段落线索，就能回到这段文字。') },
    { q: B('Which revision uses evidence from both letters?', '哪条修订后的札记用到了两封信的证据？'),
      options: [B('October invites his son to speak. January praises how he took applause.', '十月，父亲让儿子放心诉苦。一月，父亲称赞他面对掌声的态度。'), B('Both letters talk about the same performance.', '两封信谈的是同一场演出。'), B('His son must have followed every piece of advice.', '儿子一定听从了每一条劝告。')], answer: 0,
      explain: B('The invitation and the response to applause come from different dates and explain different tones.', '劝儿子倾诉和称赞他面对掌声的态度，分别来自两封信，可以解释各自的语气。') },
    { q: B('What can the 1955 recording help establish?', '1955年的比赛录音可以提供哪方面的证据？'),
      options: [B('Exactly how Fu Cong felt after reading the letter.', '傅聪读信后的确切感受。'), B('How Fu Cong played this piece in the second round.', '傅聪在第二轮比赛中怎样演奏这首曲子。'), B('Which phrases Fu Lei used to praise his son in January.', '傅雷在一月的信里用了哪些话来称赞儿子。')], answer: 1,
      explain: B('The recording captures a later performance. The letter supplies evidence of Fu Lei’s wording.', '录音保留了后来的演奏。要查傅雷用了哪些词，应回到书信。') }
  ];

  const start = (saved = [null, null]) => ({ date: 0, strip: [1, 1], placement: [{}, {}], compare: false, saved });
  let state = start();
  let opening;
  let drag;
  let deskMessage;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const text = (selector, value) => { $(selector).textContent = L(value); };
  function node(tag, value, className) {
    const el = document.createElement(tag);
    if (value) el.textContent = L(value);
    if (className) el.className = className;
    return el;
  }
  function setLabel(selector, label) { $(selector).setAttribute('aria-label', L(label)); }
  function pressing(button, pressed) { button.setAttribute('aria-pressed', String(pressed)); }
  function current() { return letters[state.date].strips[state.strip[state.date]]; }
  function activeLane(strip = current()) { return state.placement[state.date][state.strip[state.date]] ?? strip.lane; }
  function showOpening() {
    opening?.cancel();
    const paper = $('#unfolded-letter');
    if (!reducedMotion.matches && paper.animate) {
      opening = paper.animate([
        { transform: 'translateY(12px) scale(.98) rotate(-1deg)' },
        { transform: 'none' }
      ], { duration: 640, easing: 'cubic-bezier(.18,.77,.32,1)' });
    }
  }
  reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) opening?.cancel(); });

  const envelopes = letters.map((_, i) => {
    const button = node('button', null, 'envelope');
    button.type = 'button';
    button.setAttribute('aria-controls', 'unfolded-letter bench');
    button.append(node('span', null, 'env-date'), node('span', null, 'env-quote'), node('span', null, 'env-state'));
    button.addEventListener('click', () => {
      clearDrag();
      deskMessage = null;
      state.date = i;
      render();
      showOpening();
    });
    $('#envelopes').append(button);
    return button;
  });

  const strips = letters[0].strips.map((_, i) => {
    const button = node('button', null, 'strip-button');
    button.type = 'button';
    button.draggable = true;
    button.setAttribute('aria-controls', 'evidence');
    button.addEventListener('click', () => {
      state.strip[state.date] = i;
      renderExploration();
      renderNote();
    });
    button.addEventListener('dragstart', event => {
      drag = { date: state.date, strip: i };
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', L(letters[state.date].strips[i].title));
    });
    button.addEventListener('dragend', clearDrag);
    $('#strips').append(button);
    return button;
  });

  const laneButtons = lanes.map((_, i) => {
    const button = node('button');
    button.type = 'button';
    button.setAttribute('aria-controls', 'evidence');
    button.addEventListener('click', () => place(state.strip[state.date], i));
    button.addEventListener('dragover', event => {
      if (drag?.date !== state.date) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
      button.classList.add('drop-target');
    });
    button.addEventListener('dragleave', () => button.classList.remove('drop-target'));
    button.addEventListener('drop', event => {
      if (drag?.date !== state.date) return;
      event.preventDefault();
      const { strip } = drag;
      clearDrag();
      place(strip, i);
    });
    $('#lanes').append(button);
    return button;
  });

  function clearDrag() {
    drag = null;
    laneButtons.forEach(button => button.classList.remove('drop-target'));
  }

  function place(strip, lane) {
    state.strip[state.date] = strip;
    state.placement[state.date][strip] = lane;
    renderExploration();
    renderNote();
  }

  function renderLetter() {
    const letter = letters[state.date];
    envelopes.forEach((button, i) => {
      pressing(button, state.date === i);
      button.children[0].textContent = L(letters[i].date);
      button.children[1].textContent = L(letters[i].anchor);
      button.children[2].textContent = L(state.date === i ? copy.open : copy.closed);
      button.setAttribute('aria-label', `${L(letters[i].date)} · ${L(letters[i].anchor)}`);
    });
    text('#letter-date', letter.date);
    text('#letter-title', letter.title);
    text('#occasion', letter.occasion);
    $('#letter-anchor').replaceChildren(node('blockquote', letter.anchor), node('p', letter.gloss));
  }

  function renderComparison() {
    const host = $('#comparison');
    host.hidden = !state.compare;
    $('#compare').setAttribute('aria-expanded', String(state.compare));
    if (!state.compare) return;
    host.replaceChildren(...letters.map(letter => {
      const card = node('article');
      card.append(node('h3', letter.date), node('blockquote', letter.anchor, 'comparison-quote'), node('p', letter.comparison));
      return card;
    }));
  }

  function renderExploration() {
    const selected = current();
    const idx = state.strip[state.date];
    const lane = activeLane(selected);
    strips.forEach((button, i) => {
      const title = L(letters[state.date].strips[i].title);
      button.textContent = title;
      button.setAttribute('aria-label', title);
      pressing(button, i === idx);
    });
    laneButtons.forEach((button, i) => {
      button.textContent = L(lanes[i].name);
      button.setAttribute('aria-label', L(lanes[i].name));
      pressing(button, lane === i);
    });
    const marker = $('#lane-marker');
    marker.style.setProperty('--lane', lane);
    text('#strip-title', selected.title);
    text('#strip-text', selected.text);
    text('#lane-feedback', lanes[lane].name);
    text('#lane-definition', lanes[lane].definition);
    text('#tone-evidence', selected.views[lane] ?? selected.tone);
    text('#source-location', selected.place);
  }

  function renderNote() {
    text('#note-candidate', current().title);
    const savedHere = state.saved[state.date];
    const count = state.saved.filter(index => index != null).length;
    const alreadyFiled = savedHere === state.strip[state.date];
    text('#file-note', alreadyFiled ? copy.saved : savedHere == null ? copy.file : copy.replace);
    $('#file-note').setAttribute('aria-disabled', String(alreadyFiled));
    text('#note-status', [copy.noNote, copy.filed, copy.revised][count]);
    $('#note-evidence').replaceChildren(...state.saved.flatMap((index, date) => {
      if (index == null) return [];
      const saved = letters[date].strips[index];
      const item = node('div', null, 'saved-evidence');
      item.append(node('p', letters[date].date, 'note-label'), node('p', saved.place, 'note-ref'), node('p', saved.tone));
      return [item];
    }));
  }

  function render() {
    setLabel('#envelopes', copy.envelopeGroup);
    setLabel('#strips', copy.stripGroup);
    setLabel('#lanes', copy.laneGroup);
    $('.venue-photo img').alt = L(copy.photo);
    $('#desk-status').textContent = deskMessage ? L(deskMessage) : '';
    text('#read-status', copy.noVoice);
    $('#tone-paths').replaceChildren(...letters.map(letter => {
      const row = node('div', null, 'tone-path');
      row.append(node('h4', letter.date));
      const steps = node('ol');
      steps.append(...letter.path.map(step => node('li', step)));
      row.append(steps);
      return row;
    }));
    renderLetter();
    renderComparison();
    renderExploration();
    renderNote();
  }

  $('#compare').addEventListener('click', () => {
    state.compare = !state.compare;
    renderComparison();
  });
  $('#replay').addEventListener('click', () => {
    clearDrag();
    state = start(state.saved);
    deskMessage = copy.replay;
    render();
    showOpening();
  });
  $('#reset').addEventListener('click', () => {
    clearDrag();
    Lab.stopSpeech();
    state = start();
    deskMessage = copy.reset;
    $('#note-text').value = '';
    $('#read-status').hidden = true;
    render();
    showOpening();
  });
  $('#file-note').addEventListener('click', () => {
    if (state.saved[state.date] === state.strip[state.date]) return;
    state.saved[state.date] = state.strip[state.date];
    renderNote();
  });
  $('#to-note').addEventListener('click', () => $('#note-heading').focus({ preventScroll: true }));
  $('#review-note').addEventListener('click', () => envelopes[state.date].focus({ preventScroll: true }));
  $('#read-note').addEventListener('click', () => {
    const lang = Lab.lang;
    const status = $('#read-status');
    status.hidden = true;
    const saved = state.saved.flatMap((index, date) => {
      if (index == null) return [];
      const strip = letters[date].strips[index];
      return [letters[date].date, strip.place, strip.tone].map(L);
    });
    const own = $('#note-text').value.trim();
    const parts = [...saved, ...Lab.paragraphClips(own, lang).filter(Boolean)];
    if (!parts.length) parts.push(L(copy.noNote));
    const next = index => {
      if (index >= parts.length) return;
      Lab.speak(parts[index], { lang, inner: true, onend: ok => { if (ok) next(index + 1); } });
    };
    next(0);
    if (!window.speechSynthesis && !Lab.speaking()) status.hidden = false;
  });

  const audioRows = values => values.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  const readTexts = [
    ...Object.values(copy), ...lanes.flatMap(lane => [lane.name, lane.definition]),
    ...letters.flatMap(({ date, title, occasion, anchor, comparison, gloss, path, strips }) => [
      date, title, occasion, anchor, comparison, gloss, ...path,
      ...strips.flatMap(strip => [strip.title, strip.text, strip.tone, strip.place, ...Object.values(strip.views)])
    ]),
    ...Array.from(document.querySelectorAll('.letters-hero [data-zh], .letters-main [data-zh], .letters-main [data-zh-placeholder]'), el =>
      el.tagName === 'TEXTAREA'
        ? B(el.dataset.enPh ?? el.placeholder, el.dataset.zhPlaceholder)
        : B((el.dataset.en ?? el.textContent).replace(/\s*↗$/, ''), el.dataset.zh.replace(/\s*↗$/, ''))),
    B('CC BY-SA 3.0 PL', 'CC BY-SA 3.0 PL')
  ];
  Lab.readAll(() => audioRows(readTexts));
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    const rounds = quiz.flatMap(({ q, options, explain, answer }) => [q, ...options, explain,
      B(`Not quite. Answer: ${options[answer].en}`, `不对，正确答案：${options[answer].zh}`)]);
    Lab.registerPool(audioRows([...rounds, B('Correct!', '答对了！'), B('Next question ▶', '下一题 ▶'), B('Play again ↺', '再来一轮 ↺')]));
  }
  Lab.quiz($('#quiz'), quiz, { count: quiz.length });
  const quizHost = $('#quiz');
  $('.feedback', quizHost).classList.add('explain');
  $('.feedback', quizHost).setAttribute('role', 'status');
  $('.qtext', quizHost).tabIndex = -1;
  quizHost.addEventListener('click', event => {
    if (event.target.closest('.qnext')) $('.qtext', quizHost).focus();
    if (event.target.closest('.opt')) $('.qnext', quizHost).focus();
  });
  Lab.onLang(render);
  Lab.ready(showOpening);
})();
