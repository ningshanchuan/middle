(() => {
  'use strict';

  const { $, $$ } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const text = (selector, value) => { $(selector).textContent = Lab.L(value); };
  const marks = {
    bare: { left: '', right: '', name: pair('No mark', '不加标点') },
    comma: { left: ',', right: ',', name: pair('Comma', '逗号') },
    paren: { left: '(', right: ')', name: pair('Parenthesis', '括号') },
    dash: { left: '—', right: '—', name: pair('Dash', '破折号') }
  };
  const passes = {
    star: {
      clause: 'who have star passes',
      name: pair('star passes', '星星票'),
      bare: pair('A star pass is the condition for entry.', '持星星票是入场条件。'),
      comma: pair('The detail claims everyone has a star pass. Two visitors actually have moon passes.', '补充说明声称人人都有星星票，可有两位拿的是月亮票。')
    },
    moon: {
      clause: 'who have moon passes',
      name: pair('moon passes', '月亮票'),
      bare: pair('A moon pass is the condition for entry.', '持月亮票是入场条件。'),
      comma: pair('The detail claims everyone has a moon pass. Two visitors actually have star passes.', '补充说明声称人人都有月亮票，可有两位拿的是星星票。')
    },
    ticket: {
      clause: 'who have museum tickets',
      name: pair('museum tickets', '入馆票'),
      bare: pair('A museum ticket is required. All four visitors have one.', '入场要有入馆票。四位游客都有票。'),
      comma: pair('Having a museum ticket is an extra fact about this group.', '这里补充的是整组游客都有入馆票。')
    }
  };
  const crowdCount = {
    two: pair('Two visitors may enter', '两位游客可以入场'),
    all: pair('All four visitors may enter', '四位游客都可以入场')
  };
  const copy = {
    title: pair('One Pair of Commas Changes the Crowd', '一对逗号改变入场名单'),
    visitors: pair('Visitors', '游客'),
    included: pair('May enter', '可以入场'),
    excluded: pair('Outside this group', '不在入场范围内'),
    choices: pair('Punctuation around the detail', '细节两边的标点'),
    photo: pair('A whale model hangs above visitors in the Smithsonian’s Sant Ocean Hall.', '在史密森学会桑特海洋展厅，游客的头顶悬挂着一座鲸鱼模型。'),
    lift: pair('Lift the detail', '提起细节'),
    lower: pair('Put the detail back', '放回细节'),
    hearNotice: pair('Hear the notice', '听英文告示'),
    hearStudio: pair('Hear the label', '听英文展签'),
    stop: pair('Stop audio', '停止朗读'),
    replay: pair('Replay', '重播'),
    step: pair('Step demo', '切换演示画面'),
    before: pair('Before the detail', '细节前'),
    after: pair('After the detail', '细节后'),
    fullscreen: pair('Full screen', '全屏'),
    exitFullscreen: pair('Exit full screen', '退出全屏'),
    voiceUnavailable: pair('English browser audio is unavailable here. You can read the sentence aloud.', '这里暂时无法播放浏览器英文语音。可以自己读一遍。'),
    voiceSettings: pair('Read-aloud voice', '朗读声音'),
    curriculum: pair(
      'Georgia Grade 7 Advanced ELA · Unit 4 Generations · K-12.L.GC.1.49 and 7.L.GC.2.a · Chinese language arts transfer, grades 7–9',
      '佐治亚州七年级进阶英语 · 第四单元“世代” · K-12.L.GC.1.49、7.L.GC.2.a · 语文第四学段标点与语义迁移'
    )
  };
  const studioClause = 'which hangs overhead';
  const studioMain = 'The whale model is life-size.';
  const studioPlacements = {
    comma: '这座鲸鱼模型，悬在展厅上方，和真鲸一样大。',
    paren: '这座鲸鱼模型（悬在展厅上方）和真鲸一样大。',
    dash: '这座鲸鱼模型——悬在展厅上方——和真鲸一样大。'
  };
  const liftedZh = '这座鲸鱼模型和真鲸一样大。';
  const studioTone = {
    comma: pair('The commas give the detail a gentle break on each side.', '一对逗号把细节轻轻隔开，读起来仍和主句很连贯。'),
    paren: pair('Parentheses tuck the detail into a quiet aside.', '括号把细节放进一句轻声说的旁白里。'),
    dash: pair('The dashes pull attention toward the detail.', '一对破折号让中间的细节更醒目。'),
    lifted: pair('The sentence still names the same whale model and gives its size.', '剩下的主句仍然指同一座鲸鱼模型，也仍然交代了它的大小。')
  };
  const editLines = [
    {
      title: pair('Who can pick up a kit', '谁能领取速写包'),
      start: 'The visitors',
      detail: pair('who have star passes', '持有星星票'),
      end: 'can collect a sketch kit.'
    },
    {
      title: pair('A detail about the kits', '关于速写包的细节'),
      start: 'The sketch kits',
      detail: pair('which are free', '速写包免费'),
      end: 'sit by the exit.'
    }
  ];
  const editNotes = {
    mixed: [
      pair('The marks around the pass detail are uneven. Readers may hesitate over who can collect a kit.', '票种细节两边的标点没配对，谁能领包读起来不清楚。'),
      pair('The marks around the price detail are uneven. Give the detail matching edges.', '价格细节两边的标点没配对。给它配成一对，读者才容易看清从哪儿插入、到哪儿结束。')
    ],
    bare: [
      pair('The notice invites the two star-pass holders.', '告示请两位持星星票的游客领取速写包。'),
      pair('The sign tells you where the free kits are. It leaves open whether there are other kits.', '告示只交代免费速写包的位置。它没有说明是否还有其他速写包。')
    ],
    paired: [
      pair('The notice invites everyone and says they all have star passes.', '告示请所有游客领包，还说他们都有星星票。'),
      pair('The price detail applies to all the kits.', '“免费”是对所有速写包的补充说明。')
    ]
  };
  const editGloss = [
    ['持星星票的游客可以领取速写包。', '游客都可以领包。插入的细节说他们都持有星星票。', '游客可以领包。票种细节两边的标点仍在编辑。'],
    ['免费的速写包放在出口旁。', '速写包放在出口旁，全部免费。', '速写包放在出口旁。价格细节两边的标点仍在编辑。']
  ];
  const passReady = pair('Please have your pass ready.', '请提前准备好票。');
  const startDraft = () => [['comma', 'comma'], ['bare', 'bare']];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let pass = 'star';
  let comma = false;
  let tone = 'comma';
  let lifted = false;
  let draft = startDraft();
  let demo = 0;
  let speakingButton = null;
  let speechTarget = null;
  let activeUtterance = null;
  const audioUnavailable = { notice: false, studio: false };

  // A dash hugs the clause on both sides. An opening parenthesis needs a
  // space before it. Other right-hand marks stay attached to the detail.
  function parts(start, detail, end, left, right) {
    return [
      start + (left === 'paren' ? ' ' : ''), marks[left].left,
      left === 'paren' || left === 'dash' ? '' : ' ', detail,
      marks[right].right, (right === 'dash' ? '' : ' ') + end
    ];
  }

  function sentenceFragment([start, left, gap, detail, right, end]) {
    const fragment = document.createDocumentFragment();
    const begin = document.createElement('span');
    const focus = document.createElement('mark');
    const tail = document.createElement('span');
    const punctuation = value => {
      const node = document.createElement('b');
      node.className = 'pd-mark';
      node.textContent = value;
      return node;
    };
    begin.textContent = start;
    focus.textContent = detail;
    tail.textContent = end;
    if (left) begin.append(punctuation(left));
    if (right) tail.prepend(punctuation(right));
    fragment.append(begin, gap, focus, tail);
    return fragment;
  }

  const noticeParts = (key, paired) => {
    const mark = paired ? 'comma' : 'bare';
    return parts('The visitors', passes[key].clause, 'may enter.', mark, mark);
  };
  const noticeGloss = (key, paired) => {
    const name = passes[key].name.zh;
    return paired ? `这些游客都可以入场。他们都持有${name}。` : `持${name}的游客可以入场。`;
  };
  const studioParts = style => parts('The whale model', studioClause, 'is life-size.', style, style);
  const editParts = ({ start, detail, end }, [left, right]) => parts(start, detail.en, end, left, right);

  function renderNotice() {
    const everyone = comma || pass === 'ticket';
    $('#pd-notice').replaceChildren(sentenceFragment(noticeParts(pass, comma)));
    $('#pd-notice-gloss').textContent = noticeGloss(pass, comma);
    text('#pd-count strong', everyone ? crowdCount.all : crowdCount.two);
    text('#pd-effect', passes[pass][comma ? 'comma' : 'bare']);
    text('#pd-notice-audio', audioUnavailable.notice ? copy.voiceUnavailable : '');
    $('#pd-gallery').toggleAttribute('data-paired', comma);
    $$('.pd-guest').forEach(guest => {
      const called = everyone || guest.dataset.pass === pass;
      guest.toggleAttribute('data-called', called);
      $('.pd-entry-status', guest).textContent = Lab.L(called ? copy.included : copy.excluded);
    });
    $$('[data-comma]').forEach(button => button.setAttribute('aria-pressed', String((button.dataset.comma === 'yes') === comma)));
    $$('[data-detail]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.detail === pass)));
  }

  function cancelDemo() {
    clearTimeout(demo);
    demo = 0;
  }

  function playDemo() {
    cancelDemo();
    stopAudio();
    audioUnavailable.notice = false;
    pass = 'star';
    comma = motion.matches ? !comma : false;
    renderNotice();
    if (!motion.matches) {
      demo = setTimeout(() => {
        demo = 0;
        comma = true;
        renderNotice();
      }, 1550);
    }
  }

  function renderStudio() {
    const line = $('#pd-studio-line');
    const phraseZh = lifted ? liftedZh : studioPlacements[tone];
    if (lifted) line.textContent = studioMain;
    else line.replaceChildren(sentenceFragment(studioParts(tone)));
    $('#pd-studio-gloss').textContent = phraseZh;
    $('#pd-lifted').hidden = !lifted;
    $('#pd-lift').setAttribute('aria-expanded', String(lifted));
    text('#pd-lift-label', lifted ? copy.lower : copy.lift);
    text('#pd-tone', studioTone[lifted ? 'lifted' : tone]);
    text('#pd-studio-audio', audioUnavailable.studio ? copy.voiceUnavailable : '');
    $$('[data-style]').forEach(button => button.setAttribute('aria-pressed', String(!lifted && button.dataset.style === tone)));
  }

  function buildEditing() {
    editLines.forEach((line, index) => {
      const host = $(index === 0 ? '#pd-edit-a' : '#pd-edit-b');
      host.innerHTML = '<p class="pd-kicker"></p><div class="pd-slot-text"><span lang="en"></span><p class="pd-gloss" lang="zh-Hans" hidden></p></div><div class="pd-slots"><label><span></span><select></select></label><label><span></span><select></select></label></div>';
      $('[lang="en"]', host).textContent = line.detail.en;
      $('.pd-gloss', host).textContent = line.detail.zh;
      $$('select', host).forEach((select, side) => {
        select.dataset.line = index;
        select.dataset.side = side;
        select.addEventListener('change', () => {
          draft[index][side] = select.value;
          renderDraft();
        });
      });
    });
  }

  const slotName = (line, side) => {
    const edge = side === 0 ? copy.before : copy.after;
    return pair(`${edge.en} · ${line.title.en}`, `${edge.zh} · ${line.title.zh}`);
  };

  function localizeEditing() {
    $$('.pd-edit-row .pd-kicker').forEach((label, index) => { label.textContent = Lab.L(editLines[index].title); });
    $$('.pd-slots select').forEach(select => {
      const index = Number(select.dataset.line);
      const side = Number(select.dataset.side);
      const edge = side === 0 ? 'left' : 'right';
      select.previousElementSibling.textContent = Lab.L(side === 0 ? copy.before : copy.after);
      select.setAttribute('aria-label', Lab.L(slotName(editLines[index], side)));
      select.replaceChildren(...Object.entries(marks).map(([value, mark]) =>
        new Option(Lab.L(mark.name) + (mark[edge] ? `  ${mark[edge]}` : ''), value, false, draft[index][side] === value)));
    });
  }

  function readParagraph(selector, sentences, separator) {
    const node = $(selector);
    node.textContent = sentences.join(separator);
    node.dataset.readPara = JSON.stringify(sentences.map(sentence => Lab.speechNorm(sentence)));
  }

  function renderDraft() {
    const paragraph = editLines.map((line, index) => editParts(line, draft[index]));
    readParagraph('#pd-live-copy', [...paragraph.map(parts => parts.join('')), passReady.en], ' ');
    $('#pd-live-copy').replaceChildren(sentenceFragment(paragraph[0]), ' ', sentenceFragment(paragraph[1]), ' ', passReady.en);
    const kinds = draft.map(([left, right]) => left !== right ? 'mixed' : left === 'bare' ? 'bare' : 'paired');
    const glossIndex = { bare: 0, paired: 1, mixed: 2 };
    readParagraph('#pd-draft-gloss', [...kinds.map((kind, index) => editGloss[index][glossIndex[kind]]), passReady.zh], '');
    text('#pd-result-a', editNotes[kinds[0]][0]);
    text('#pd-result-b', editNotes[kinds[1]][1]);
    $$('.pd-slots select').forEach(select => { select.value = draft[select.dataset.line][select.dataset.side]; });
  }

  function audioLabel(button) {
    return speakingButton === button ? copy.stop : button.dataset.listen === 'notice' ? copy.hearNotice : copy.hearStudio;
  }

  function clearAudio() {
    if (speechTarget) {
      speechTarget.classList.remove('pd-voicing');
      $$('.pd-voicing', speechTarget).forEach(node => node.classList.remove('pd-voicing'));
    }
    const button = speakingButton;
    speakingButton = null;
    speechTarget = null;
    activeUtterance = null;
    if (button) $('.pd-listen-text', button).textContent = Lab.L(audioLabel(button));
  }

  function stopAudio() {
    if (!speakingButton) return;
    clearAudio();
    Lab.stopSpeech();
  }

  function listen(button) {
    const same = speakingButton === button;
    stopAudio();
    if (same) return;
    cancelDemo();
    Lab.stopSpeech();
    const isNotice = button.dataset.listen === 'notice';
    const target = isNotice ? $('#pd-notice') : $('#pd-studio-line');
    const key = button.dataset.listen;
    const status = `#pd-${key}-audio`;
    audioUnavailable[key] = false;
    text(status, '');
    const fallback = () => {
      clearAudio();
      audioUnavailable[key] = true;
      text(status, copy.voiceUnavailable);
    };
    if (!punctuationSpeak || !window.SpeechSynthesisUtterance) return fallback();
    const utterance = new SpeechSynthesisUtterance(target.textContent);
    utterance.lang = 'en-US';
    utterance.rate = Lab.speakRate();
    const voice = Lab.voiceFor('en');
    if (voice) utterance.voice = voice;
    const phrase = $('mark', target);
    const breakAt = phrase ? utterance.text.indexOf(phrase.textContent) : -1;
    const panes = [...target.children];
    utterance.onstart = () => {
      if (activeUtterance === utterance) target.classList.add('pd-voicing');
    };
    utterance.onboundary = event => {
      if (activeUtterance !== utterance || !phrase) return;
      target.classList.remove('pd-voicing');
      const part = event.charIndex < breakAt ? 0 : event.charIndex < breakAt + phrase.textContent.length ? 1 : 2;
      panes.forEach((node, index) => node.classList.toggle('pd-voicing', index === part));
    };
    utterance.onend = () => { if (activeUtterance === utterance) clearAudio(); };
    utterance.onerror = event => {
      if (activeUtterance !== utterance) return;
      if (['interrupted', 'canceled'].includes(event.error)) clearAudio();
      else fallback();
    };
    speakingButton = button;
    speechTarget = target;
    activeUtterance = utterance;
    $('.pd-listen-text', button).textContent = Lab.L(audioLabel(button));
    try { punctuationSpeak(utterance); } catch { fallback(); }
  }

  function paintWhale() {
    const canvas = $('#pd-whale');
    const ctx = canvas.getContext('2d');
    if (!ctx || !window.Path2D) return;
    const fill = (path, color) => { ctx.fillStyle = color; ctx.fill(new Path2D(path)); };
    const stroke = (path, color, width) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.stroke(new Path2D(path));
    };
    ctx.scale(canvas.width / 900, canvas.height / 400);
    ctx.save();
    ctx.globalAlpha = .42;
    for (let x = 75; x <= 875; x += 125) {
      stroke(`M 450 8 L ${x} 118 L ${x} 326`, '#88baaa4a', 1.6);
    }
    for (const y of [110, 133, 157, 312]) stroke(`M 0 ${y} H 900`, '#88baaa44', 1);
    const stars = [[117, 65], [168, 152], [239, 81], [338, 36], [374, 154], [447, 90], [530, 60], [595, 122],
      [664, 38], [710, 112], [742, 62], [795, 115], [813, 43], [189, 239], [61, 203], [715, 245], [559, 203], [671, 285]];
    stars.forEach(([x, y], index) => {
      ctx.beginPath();
      ctx.arc(x, y, index % 3 === 0 ? 2.5 : 1.4, 0, Math.PI * 2);
      ctx.fillStyle = '#e1e7ae';
      ctx.fill();
    });
    ctx.restore();
    stroke('M 269 0 L 287 192 M 507 0 L 494 169 M 678 0 L 658 156', '#afcfc48d', 1.7);
    const whale = 'M 110 237 C 133 217 165 213 210 218 C 268 223 292 193 348 174 C 442 132 542 178 600 167 C 655 156 691 138 724 105 C 746 69 777 66 801 64 C 790 81 773 98 775 112 C 810 104 834 118 855 130 C 831 136 802 139 765 136 C 722 151 712 179 656 197 C 580 227 515 244 427 251 C 383 256 348 284 290 294 C 223 307 147 286 114 273 C 94 267 94 250 110 237 Z';
    const upper = ctx.createLinearGradient(290, 116, 350, 302);
    upper.addColorStop(0, '#9ecbb8');
    upper.addColorStop(.49, '#4e8684');
    upper.addColorStop(1, '#254751');
    ctx.shadowColor = '#071e2b99';
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 13;
    fill(whale, upper);
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    const belly = ctx.createLinearGradient(0, 211, 0, 294);
    belly.addColorStop(0, '#81aaa1');
    belly.addColorStop(1, '#d6d9aa');
    fill('M 111 256 C 182 273 261 284 331 242 C 300 279 260 298 198 287 C 151 281 124 272 111 268 Q 100 263 111 256 Z', belly);
    fill('M 369 226 C 397 226 442 221 471 216 C 459 243 421 279 359 295 Q 333 299 345 283 C 358 274 365 248 369 226 Z', '#356a6c');
    stroke('M 370 228 C 401 225 435 224 468 217 M 142 257 C 219 276 274 268 312 244', '#244752', 2.6);
    stroke('M 122 239 Q 167 219 220 224 C 317 217 351 160 459 162 C 523 163 570 180 621 166 Q 694 149 731 109', '#c1debf9c', 2.5);
    fill('M 214 244 a6 5 0 1 1 -12 0 a6 5 0 1 1 12 0 Z', '#132b31');
    fill('M 209 242 a1.8 1.8 0 1 1 -3.6 0 a1.8 1.8 0 0 1 3.6 0 Z', '#edefc6');
    for (const [x, y, r] of [[116, 242, 3], [126, 238, 4], [139, 233, 3], [150, 231, 3], [163, 228, 2.5], [182, 228, 2], [199, 234, 2.7]]) {
      ctx.beginPath();
      ctx.ellipse(x, y, r * 1.55, r, -.2, 0, Math.PI * 2);
      ctx.fillStyle = '#c6d9b1b0';
      ctx.fill();
    }
    stroke('M 77 328 C 223 310 371 314 499 328 S 775 349 877 318 M 100 345 C 263 331 380 339 460 347 S 740 371 840 347', '#b0d7c538', 1.8);
  }

  const quizItem = (question, options, answer, explanation) => ({
    q: pair(...question), options: options.map(option => pair(...option)), answer, explain: pair(...explanation)
  });
  const questions = [
    quizItem(['“The visitors who have star passes may enter.” Who may enter?', '读例句 The visitors who have star passes may enter. 哪些游客可以入场？'],
      [['Only visitors with star passes', '只叫到持星星票的游客'], ['Everyone in the gallery', '展厅里的所有人'], ['Only visitors with moon passes', '只叫到持月亮票的游客']], 0,
      ['The clause identifies which visitors are included. It sets a condition for entry.', '从句限定了说的是哪些游客，也就是说明了入场条件。']),
    quizItem(['“The visitors, who have museum tickets, may enter.” What does the clause add?', '读 The visitors, who have museum tickets, may enter. 从句补充了什么？'],
      [['Only some of the visitors may enter.', '只有一部分游客能进。'], ['The visitors being discussed all have tickets.', '这里说的这组游客都有入馆票。'], ['Their tickets will be sold inside.', '进去以后才卖票。']], 1,
      ['The commas set off a detail that applies to the whole group already named.', '逗号里的补充说明适用于前面已经确定的整组游客。']),
    quizItem(['There are red and blue lockers. The sign is for red lockers. Which wording fits?', '柜子有红有蓝。告示只说红色的柜子。哪句合适？'],
      [['The lockers (which are red) need new labels.', 'The lockers (which are red) need new labels.（用括号）'],
        ['The lockers, which are red, need new labels.', 'The lockers, which are red, need new labels.（用一对逗号）'],
        ['The lockers that are red need new labels.', 'The lockers that are red need new labels.（从句两边不加标点）']], 2,
      ['“That are red” identifies which lockers need labels. Keep the clause joined to “lockers.”', 'that are red 限定哪些柜子需要换标签。这个从句和 lockers 连在一起。']),
    quizItem(['“Our guide, who knows the hall well led the tour.” The detail is extra. What needs adding?', '读 Our guide, who knows the hall well led the tour. 这里是补充细节。还需要加什么？'],
      [['A comma after “well”', 'well 后面的逗号'], ['A comma after “led”', 'led 后面的逗号'], ['A dash after “tour”', 'tour 后面的破折号']], 0,
      ['The comma after “guide” opens the extra clause. Add one after “well” to close it.', 'guide 后的逗号已经标出补充从句的起点。在 well 后补上一个逗号，标出终点。']),
    quizItem(['In a caption, you want a detail to feel like a quiet aside. Which marks usually fit?', '图注里的一条补充说明想写得像一句轻声旁白。哪种标点通常最合适？'],
      [['A pair of dashes', '一对破折号'], ['A pair of parentheses', '一对括号'], ['A question mark', '一个问号']], 1,
      ['Parentheses often tuck a detail into the background. Dashes tend to draw more attention.', '括号常让细节退到背景里。破折号通常更醒目。']),
    quizItem(['“Mina’s sketch—which took all day—won a prize.” What stays true if you remove the detail?', '读 Mina’s sketch—which took all day—won a prize. 去掉破折号中的细节，仍然能读出什么？'],
      [['The prize took all day to make.', '奖品花了一整天才做好。'], ['Mina entered several sketches.', '米娜提交了好几幅速写。'], ['Mina’s sketch won a prize.', '米娜的速写得了奖。']], 2,
      ['The dashes hold an extra fact about the sketch. The main statement is that it won.', '破折号里补充说明画这幅速写花了一整天。主句仍然说明它得了奖。']),
    quizItem(['Only star-pass holders get kits. All kits are free. Which pair of edits matches that intent?', '只有持星星票的人能领包。所有速写包都免费。哪种改法符合这个意思？'],
      [['No marks around the pass clause. Paired commas around the free-kit clause.', '票种从句两边不用标点，免费说明两边各加逗号。'],
        ['Paired commas around both clauses.', '两个从句都用一对逗号隔开。'],
        ['Paired commas around the pass clause. No marks around the free-kit clause.', '票种从句两边各加逗号，免费说明两边不用标点。']], 0,
      ['The pass clause selects who gets a kit. The price clause gives a fact about all the kits.', '票种从句限定谁能领包。“免费”则补充说明所有速写包的价格。']),
    quizItem(['Everyone here has a ticket. “Visitors who have tickets can enter.” What job does the clause do?', '这里人人都有票。读 Visitors who have tickets can enter. 这个从句起什么作用？'],
      [['It singles out people with no tickets.', '它挑出没有票的人。'], ['It sets a condition everyone happens to meet.', '它设定了一个条件，而眼前人人都符合。'], ['It gives an aside about a known group.', '它是对已经确定的一组人的旁白。']], 1,
      ['The clause identifies who qualifies. The whole crowd qualifies in this particular scene.', '从句说明谁符合入场条件。在这个场景里，所有人恰好都符合。'])
  ];

  function registerText() {
    const normalize = value => {
      const template = document.createElement('template');
      template.innerHTML = value;
      return Lab.speechNorm(template.content.textContent);
    };
    const clips = values => values.map(value => [normalize(Lab.L(value)), Lab.lang]);
    const englishClip = line => [normalize(line), 'en'];
    Lab.readAll(() => {
      const staticText = $$('.pd-hero [data-zh], .pd-hero [data-zh-html], .pd-section [data-zh], .pd-section [data-zh-html], .lab-nav [data-zh], .lab-footer [data-zh]')
        .map(node => pair(node.dataset.en ?? node.dataset.enHtml, node.dataset.zh ?? node.dataset.zhHtml));
      const staticExamples = $$('.pd-reading p[lang="en"], .pd-explain-grid :is(p,strong)[lang="en"], .pd-deeper p[lang="en"]')
        .map(node => englishClip(node.textContent));
      const variants = Object.keys(passes).flatMap(key => [false, true].flatMap(paired => [
        englishClip(noticeParts(key, paired).join('')), ...(Lab.lang === 'zh' ? [[noticeGloss(key, paired), 'zh']] : [])
      ]));
      const samples = [
        studioMain, studioClause, ...['comma', 'paren', 'dash'].map(style => studioParts(style).join('')),
        ...editLines.map(line => line.detail.en), passReady.en
      ].map(englishClip);
      // The editor reads one sentence at a time. Collect each possible line
      // without duplicating every combination of lines in the paragraph.
      const markPairs = Object.keys(marks).flatMap(left => Object.keys(marks).map(right => [left, right]));
      const draftClips = editLines.flatMap(line => markPairs.map(marks => englishClip(editParts(line, marks).join(''))));
      const glosses = Lab.lang === 'zh' ? [
        ...Object.values(studioPlacements), liftedZh, '悬在展厅上方', ...editLines.map(line => line.detail.zh),
        ...$$('.pd-reading .pd-gloss, .pd-explain-grid .pd-gloss, .pd-deeper .pd-gloss').map(node =>
          normalize(node.innerHTML.replace(/<rt>.*?<\/rt>/g, ''))),
        ...editGloss.flat(), passReady.zh
      ].map(line => [line, 'zh']) : [];
      return [
        ...clips([...staticText, ...Object.values(copy), ...Object.values(crowdCount), ...Object.values(studioTone),
          ...Object.values(passes).flatMap(item => [item.bare, item.comma]),
          ...Object.values(editNotes).flat(), ...editLines.flatMap(line => [line.title, slotName(line, 0), slotName(line, 1)]),
          ...Object.values(marks).map(mark => mark.name), Lab.UI.theme]),
        ...staticExamples, ...variants, ...samples, ...glosses, ...draftClips,
        [Lab.speechNorm(Lab.L(copy.curriculum)), Lab.lang],
        ...Lab.blockTexts($('.pd-hero')), ...Lab.blockTexts($('main'))
      ];
    });
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(() => {
        const quizText = questions.flatMap(item => [item.q, ...item.options, item.explain]);
        const feedback = questions.map(item => [normalize(Lab.L(Lab.UI.wrong) + Lab.L(item.options[item.answer])), Lab.lang]);
        const counts = questions.map((_, index) => Lab.fmt(Lab.UI.q, { n: index + 1, t: questions.length }));
        const results = Array.from({ length: questions.length + 1 }, (_, score) =>
          Lab.fmt(Lab.UI.done, { s: score, t: questions.length }));
        return [...clips([...quizText, Lab.UI.right, Lab.UI.nextQ, Lab.UI.again, ...counts, ...results]), ...feedback];
      });
    }
  }

  Lab.ready(() => {
    paintWhale();
    $$('.pd-guest').forEach(guest => {
      const state = document.createElement('span');
      state.className = 'pd-entry-status';
      state.setAttribute('data-noread', '');
      guest.append(state);
    });
    buildEditing();
    renderDraft();
    $$('[data-comma], [data-detail]').forEach(button => button.addEventListener('click', () => {
      cancelDemo();
      stopAudio();
      audioUnavailable.notice = false;
      if (button.dataset.comma) comma = button.dataset.comma === 'yes';
      else pass = button.dataset.detail;
      renderNotice();
    }));
    $('#pd-replay').addEventListener('click', playDemo);
    motion.addEventListener('change', () => {
      cancelDemo();
      text('#pd-replay-label', motion.matches ? copy.step : copy.replay);
    });
    $$('[data-style]').forEach(button => button.addEventListener('click', () => {
      stopAudio();
      audioUnavailable.studio = false;
      tone = button.dataset.style;
      lifted = false;
      renderStudio();
    }));
    function changeLift(value) {
      stopAudio();
      audioUnavailable.studio = false;
      lifted = value;
      renderStudio();
    }
    $('#pd-lift').addEventListener('click', () => {
      changeLift(!lifted);
    });
    const studioLine = $('#pd-studio-line');
    let drag = null;
    studioLine.addEventListener('pointerdown', event => {
      const phrase = event.target.closest('mark');
      if (!phrase || !event.isPrimary || event.button !== 0) return;
      drag = { id: event.pointerId, y: event.clientY, phrase };
      studioLine.setPointerCapture(event.pointerId);
    });
    studioLine.addEventListener('pointermove', event => {
      if (drag?.id !== event.pointerId) return;
      const dy = Math.max(-45, Math.min(0, event.clientY - drag.y));
      if (!motion.matches) drag.phrase.style.setProperty('--pd-drag', `${dy}px`);
    });
    function finishDrag(event) {
      if (drag?.id !== event.pointerId) return;
      const lift = event.type === 'pointerup' && drag.y - event.clientY >= 24;
      drag.phrase.style.removeProperty('--pd-drag');
      drag = null;
      if (lift) changeLift(true);
    }
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => studioLine.addEventListener(type, finishDrag));
    $$('[data-listen]').forEach(button => button.addEventListener('click', () => listen(button)));
    document.addEventListener('keydown', event => { if (event.key === 'Escape') stopAudio(); });
    $('#pd-reset').addEventListener('click', () => {
      draft = startDraft();
      renderDraft();
    });

    const quiz = $('#pd-quiz');
    Lab.quiz(quiz, questions, { count: questions.length });
    const next = $('.qnext', quiz);
    const question = $('.qtext', quiz);
    question.tabIndex = -1;
    $('.feedback', quiz).id = 'pd-quiz-feedback';
    $('.explain', quiz).id = 'pd-quiz-explain';
    next.setAttribute('aria-describedby', 'pd-quiz-feedback pd-quiz-explain');
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt')) next.focus();
      if (event.target === next) question.focus();
    });
    Lab.onLang(() => {
      stopAudio();
      document.title = `${Lab.L(copy.title)} · ${Lab.L(Lab.UI.home)}`;
      text('#pd-replay-label', motion.matches ? copy.step : copy.replay);
      $$('.pd-gloss').forEach(node => { node.hidden = Lab.lang !== 'zh'; });
      $('#pd-photo').alt = Lab.L(copy.photo);
      $('#pd-visitors').setAttribute('aria-label', Lab.L(copy.visitors));
      $('#pd-studio-choices').setAttribute('aria-label', Lab.L(copy.choices));
      for (const [selector, value] of [['.lab-voice', copy.voiceSettings], ['.lab-theme', Lab.UI.theme]]) {
        const node = $(selector);
        node.title = Lab.L(value);
        node.setAttribute('aria-label', node.title);
      }
      $$('.lab-lang button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang)));
      text('.lab-footer > p', copy.curriculum);
      renderNotice();
      renderStudio();
      localizeEditing();
      renderDraft();
    });
    registerText();
    if (!motion.matches && !Lab.collectAll) playDemo();
  });
})();
