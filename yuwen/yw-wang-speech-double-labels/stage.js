(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const words = (en, zh) => ({ en, zh });
  const PAIRS = {
    object: {
      name: words('Used item', '用过的东西'),
      famous: words('A historic relic', '文物'),
      ordinary: words('Throwaway junk', '废物'),
      note: words('Both items have been used. One label suggests a museum shelf. The other suggests a bin.',
        '两件东西都被人用过。“文物”让人想到展柜，“废物”让人想到垃圾桶。')
    },
    handshake: {
      name: words('Handshake', '握手'),
      famous: words('Approachable', '平易近人'),
      ordinary: words('Trying to win favour', '巴结别人'),
      note: words('Both people shake hands. One label praises warmth. The other assumes the person wants something.',
        '两人都在握手。“平易近人”夸人亲切。“巴结别人”暗示握手的人另有所图。')
    },
    name: {
      name: words('Growing older', '上了年纪'),
      famous: words('Elder Wang', '王老'),
      ordinary: words('Old Wang', '老王'),
      note: words('The surname and the character for “old” trade places. In this joke, putting Wang first sounds more respectful.',
        '姓和“老”字换了位置。在这段笑话里，姓在前更显敬意。')
    }
  };
  const ORIGINAL_ORDER = Object.keys(PAIRS);
  const FAMOUS = words('Famous person', '名人');
  const ORDINARY = words('Ordinary person', '凡人');
  const LABEL_REASONS = {
    famous: words('The onlooker takes the famous person’s handshake as a sign of warmth.',
      '在旁人眼里，名人握手是在表示亲切。'),
    ordinary: words('The onlooker reads the very same handshake as an attempt to win favour.',
      '同样是握手，旁人却觉得凡人是在讨好别人。')
  };
  const SELF_TITLE = words('Wang jokes about himself', '王选拿自己开玩笑');
  const SELF_FRAGMENT = '忽然名气大了';
  const SELF_TRANSLATION = '“Suddenly, I became more famous.”';
  const CUE = '（笑声、掌声不断）';
  const CUE_TRANSLATION = '(Laughter and applause continue.)';
  const CUE_TITLE = words('Cue placed in the spoken line', '移入演讲轨道的括号提示');
  const EMPTY = words('Add a pair to see its contrast in the replay.', '加回一组，就能在播放中看到它的对照。');
  const PLAY = words('Play cut', '播放剪辑');
  const PAUSE = words('Pause', '暂停');
  const RESUME = words('Resume', '继续');
  const EDIT_NOTICES = {
    removed: words('Pair removed. Use its button below to add it at the end.', '已取下一组。点它的按钮可加到末尾。'),
    added: words('Pair added to the end of the comparisons.', '这一组已加到其余对照的末尾。'),
    moved: words('Pair moved. Replay to read the comparisons in their new order.', '顺序已更新。点重播，按新顺序默读。'),
    selfBack: words('The cut ends with Wang including himself in the joke.', '新版以王选开自己的玩笑收尾。'),
    selfOut: words('This cut skips Wang’s self-mockery. The joke stays focused on other people.', '新版省去了王选的自嘲。笑话只讲别人。'),
    reset: words('The textbook order and audience cue are restored.', '已恢复课文顺序，并把括号提示放回听众轨道。')
  };
  const NOTES = {
    self: words('Wang says his fame grew as his contributions shrank. He can benefit from fame, too.',
      '王选说，贡献少了，名气却大了。名气带来的好处，他也可能得到。'),
    cue: words('The cue briefly lights up in the audience track. It records a reaction in the room.',
      '听众轨道短暂亮起。这里记录的是现场的笑声和掌声。'),
    cueEdited: words('This edit makes the cue look spoken by Wang. The brackets record the audience’s reaction.',
      '这版让括号里的内容看起来像王选说的话。括号实际记下听众的反应。'),
    withSelf: words('The cut ends by making Wang part of the joke. He can benefit from fame as well.',
      '这一版最后把王选也放进了笑话。名气带来的好处，他也可能得到。'),
    selfOnly: words('Wang jokes about his own fame. Add a pair to see the pattern he is describing.',
      '王选拿自己的名气开玩笑。加回一组对照，就能看出他在说什么。'),
    bare: words('Only the audience cue remains. Add a pair or include Wang’s turn to restore spoken words.',
      '现在只剩听众反应。加回一组对照或王选的自嘲，就能恢复演讲词。')
  };
  const ARGUMENTS = {
    choice: {
      source: words('Near the start of the excerpt · The sixth choice', '课文前部 · 第六个抉择'),
      title: words('Make room for younger colleagues', '把担子逐步交给年轻人'),
      quote: '扶植年轻人',
      translation: '“Support younger colleagues.”',
      note: words('Wang dates this choice to 1992. He wanted younger colleagues to take the lead.',
        '王选把这一抉择追溯到 1992 年。他希望年轻同事逐步挑起大梁。')
    },
    lab: {
      source: words('After the choice · An example he cites', '抉择之后 · 王选引用的例子'),
      title: words('Give someone real responsibility', '让年轻人真正担起责任'),
      quote: '卡文迪许实验室',
      translation: '“Cavendish Laboratory.”',
      note: words('A 28-year-old scientist takes charge of a lab. Here, giving someone a chance means trusting them to lead.',
        '一位 28 岁的科学家主持实验室。这个例子里，给机会就是让年轻人担任要职。')
    },
    appeal: {
      source: words('Just before the joke · The appeal', '笑话之前 · 王选的呼吁'),
      title: words('Give younger colleagues real projects', '让年轻人参与实际项目'),
      quote: '创造条件',
      translation: '“Create the conditions.”',
      note: words('Wang asks for real opportunities. He also says a mentor who did not do the work should not sign the result.',
        '王选希望年轻人有机会做真正的项目。他还说，导师没有做什么工作，就不在成果上署名。')
    }
  };
  const TYPE_NOTES = {
    respect: words('Surname first gives the name a respectful tone in Wang’s example.', '在王选的例子里，姓放在前面，称呼带着敬意。'),
    familiar: words('Putting the surname last makes the name sound more familiar in this example.', '在这个例子里，姓放在后面，听起来更像熟人间的称呼。')
  };
  const PHOTO_ALT = words('The institute’s name above the glass entrance, framed by trees.', '绿树掩映着研究所的玻璃大门，门上方写着研究所的名字。');
  const PRONUNCIATION = {
    '巴结': 'bājie', '扶植': 'fúzhí', '卡文迪许': 'Kǎwéndíxǔ', '王老': 'Wáng lǎo', '老王': 'Lǎo Wáng'
  };
  const PRONOUNCED = new RegExp(Object.keys(PRONUNCIATION).join('|'), 'g');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  function write(id, text) {
    $('#' + id).textContent = typeof text === 'string' ? text : L(text);
  }

  function sourceText(el, text) {
    el.lang = 'zh-Hans';
    el.innerHTML = text.replace(PRONOUNCED, term => `<ruby class="stage-py">${term}<rt>${PRONUNCIATION[term]}</rt></ruby>`);
  }

  let identity = 'famous';
  let openingTimer;
  let plateAnimation;
  function showLabel(animate = false) {
    $('#theatre').dataset.label = identity;
    write('plateIdentity', identity === 'famous' ? FAMOUS : ORDINARY);
    const label = PAIRS.handshake[identity];
    if (Lab.lang === 'zh') sourceText($('#plateWord'), label.zh);
    else {
      $('#plateWord').lang = 'en';
      write('plateWord', label.en);
    }
    write('labelReason', LABEL_REASONS[identity]);
    $$('[data-label-choice]').forEach(button => button.setAttribute('aria-pressed', button.dataset.labelChoice === identity));
    plateAnimation?.cancel();
    if (animate && !motion.matches && $('#plate').animate) {
      plateAnimation = $('#plate').animate([
        { transform: 'translateX(22px)', opacity: .46 },
        { transform: 'translateX(0)', opacity: 1 }
      ], { duration: 510, easing: 'cubic-bezier(.2,.7,.2,1)' });
    }
  }

  function replayStage() {
    clearTimeout(openingTimer);
    identity = 'famous';
    showLabel(true);
    openingTimer = setTimeout(() => {
      if (document.hidden) return;
      identity = 'ordinary';
      showLabel(true);
    }, 1550);
  }

  let pairs = [...ORIGINAL_ORDER];
  let includesSelf = true;
  let cuePlace = 'margin';
  let playhead = 0;
  let playback = 'ready';
  let notice = null;
  let timer;
  let deadline;
  const BEAT_TIME = 3400;
  let remaining = BEAT_TIME;
  const beats = () => [...pairs, 'cue', ...(includesSelf ? ['self'] : [])];
  const currentBeat = () => beats()[playhead];

  function appendLine(parent, className, text) {
    const p = document.createElement('p');
    p.className = className;
    p.textContent = text;
    parent.append(p);
    return p;
  }

  function originalAndTranslation(parent, original, translation) {
    sourceText(appendLine(parent, 'source-word', ''), original);
    appendLine(parent, 'phrase-translation', translation).lang = 'en';
  }

  function drawTape() {
    const tape = $('#tape');
    const focusedPair = tape.contains(document.activeElement) ? document.activeElement.dataset.pickBeat : null;
    tape.replaceChildren();
    const sequence = beats().filter(key => key !== 'cue' || cuePlace === 'speech');
    for (const key of sequence) {
      const line = document.createElement('div');
      line.className = 'tape-row';
      line.setAttribute('role', 'listitem');
      line.dataset.beat = key;
      if (key in PAIRS) {
        const pair = PAIRS[key];
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'beat-title pline';
        button.dataset.pickBeat = key;
        button.textContent = L(pair.name);
        line.append(button);
        for (const tone of ['famous', 'ordinary']) {
          const phrase = document.createElement('div');
          phrase.setAttribute('role', 'group');
          phrase.setAttribute('aria-label', L(tone === 'famous' ? FAMOUS : ORDINARY));
          originalAndTranslation(phrase, pair[tone].zh, pair[tone].en);
          line.append(phrase);
        }
      } else {
        line.dataset.special = '';
        appendLine(line, 'beat-title', L(key === 'self' ? SELF_TITLE : CUE_TITLE));
        if (key === 'self') originalAndTranslation(line, SELF_FRAGMENT, SELF_TRANSLATION);
        else originalAndTranslation(line, CUE, CUE_TRANSLATION);
      }
      tape.append(line);
    }
    if (sequence.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'tape-row empty-tape';
      empty.setAttribute('role', 'listitem');
      appendLine(empty, '', L(EMPTY));
      tape.append(empty);
    }
    const inMargin = cuePlace === 'margin';
    $('#marginCue').hidden = !inMargin;
    $('#marginTranslation').hidden = !inMargin;
    $('#marginEmpty').hidden = inMargin;
    $$('[data-pair]').forEach(button => button.setAttribute('aria-pressed', pairs.includes(button.dataset.pair)));
    $$('[data-cue]').forEach(button => button.setAttribute('aria-pressed', button.dataset.cue === cuePlace));
    $('#selfToggle').setAttribute('aria-pressed', includesSelf);
    drawPlayhead();
    if (focusedPair) $(`[data-pick-beat="${focusedPair}"]`, tape)?.focus({ preventScroll: true });
  }

  function drawPlayhead() {
    const sequence = beats();
    const current = sequence[playhead];
    $$('[data-beat]').forEach(line => {
      const here = line.dataset.beat === current;
      line.classList.toggle('current', here);
      if (here) line.setAttribute('aria-current', 'step');
      else line.removeAttribute('aria-current');
    });
    const audience = $('.audience');
    const audienceCurrent = current === 'cue' && cuePlace === 'margin';
    audience.classList.toggle('current', audienceCurrent);
    if (audienceCurrent) audience.setAttribute('aria-current', 'step');
    else audience.removeAttribute('aria-current');

    const count = pairs.length;
    write('beatCount', Lab.lang === 'zh' ? `已选 ${count} 组对照` : `${count} ${count === 1 ? 'pair' : 'pairs'} on the track`);
    let note;
    if (playback === 'ended') {
      note = includesSelf ? (count ? NOTES.withSelf : NOTES.selfOnly) : count ? EDIT_NOTICES.selfOut : NOTES.bare;
    }
    else if (current === 'cue') note = cuePlace === 'margin' ? NOTES.cue : NOTES.cueEdited;
    else note = current === 'self' ? NOTES.self : PAIRS[current].note;
    const feedback = $('#beatNote');
    if (feedback.textContent !== L(note)) feedback.textContent = L(note);
    write('pause', playback === 'playing' ? PAUSE : playback === 'paused' ? RESUME : PLAY);
    const index = pairs.indexOf(current);
    $('#moveEarlier').setAttribute('aria-disabled', index < 1);
    $('#moveLater').setAttribute('aria-disabled', index < 0 || index >= count - 1);
    $('#previousBeat').setAttribute('aria-disabled', playhead === 0);
    $('#nextBeat').setAttribute('aria-disabled', playhead === sequence.length - 1);
    const editNotice = $('#editNotice');
    if (editNotice.textContent !== L(notice)) write('editNotice', notice);
    editNotice.hidden = !notice;
  }

  function pausePlayback() {
    if (playback !== 'playing') return;
    clearTimeout(timer);
    remaining = Math.max(0, deadline - performance.now());
    playback = 'paused';
    drawPlayhead();
  }

  function setBeat(index) {
    clearTimeout(timer);
    playback = 'ready';
    playhead = index;
    remaining = BEAT_TIME;
    notice = null;
  }

  function editAt(key, message = null) {
    setBeat(Math.max(0, beats().indexOf(key)));
    notice = message;
    drawTape();
  }

  function play() {
    playback = 'playing';
    drawPlayhead();
    deadline = performance.now() + remaining;
    timer = setTimeout(() => {
      if (playhead + 1 >= beats().length) {
        playback = 'ended';
        drawPlayhead();
      } else {
        playhead += 1;
        remaining = BEAT_TIME;
        play();
      }
    }, remaining);
  }

  let argument = 'choice';
  function showArgument() {
    const entry = ARGUMENTS[argument];
    $$('[data-argument]').forEach(button => button.setAttribute('aria-pressed', button.dataset.argument === argument));
    write('argSource', entry.source);
    write('argTitle', entry.title);
    sourceText($('#argQuote'), entry.quote);
    write('argTranslation', entry.translation);
    write('argNote', entry.note);
  }

  let order = 'respect';
  function showType() {
    const formal = order === 'respect';
    const term = formal ? PAIRS.name.famous : PAIRS.name.ordinary;
    $('#orderRespect').setAttribute('aria-pressed', formal);
    $('#orderFamiliar').setAttribute('aria-pressed', !formal);
    $('#typeCard').dataset.order = order;
    sourceText($('#typeTerm'), term.zh);
    write('typeTranslation', term.en);
    write('typeNote', TYPE_NOTES[order]);
  }

  const QUIZ = [
    {
      q: words('What was Wang Xuan’s sixth important choice?', '王选的第六个重要抉择是什么？'),
      options: [
        words('Help younger colleagues gradually take on his role', '扶植年轻人，让他们逐步接过自己的工作'),
        words('Leave his field to become a reporter', '离开科研领域，改当记者'),
        words('Keep every major decision for himself', '把所有重要决策都留给自己'),
        words('Spend more time promoting his own name', '花更多时间宣传自己的名字')
      ],
      answer: 0,
      explain: words('In the speech Wang dates this choice to 1992. He wanted younger colleagues to take responsibility.',
        '王选在演讲中把这个抉择追溯到 1992 年。他希望年轻同事逐步担起责任。')
    },
    {
      q: words('What stays fixed when Wang switches from “approachable” to “trying to win favour”?', '从“平易近人”换成“巴结别人”时，哪一点没有变？'),
      options: [
        words('The motive people imagine', '旁人猜测的动机'),
        words('The handshake itself', '握手这个动作'),
        words('The person’s fame', '握手者的名气'),
        words('The tone of the description', '评价的语气')
      ],
      answer: 1,
      explain: words('Both people shake hands. Fame changes the evaluator’s description and the motive it suggests.',
        '两人都和别人握手。名气影响了评价，也改变了评价所暗示的动机。')
    },
    {
      q: words('Why does Wang repeat the same sentence pattern across several pairs?', '王选为什么用相似的句式连说几组对照？'),
      options: [
        words('To tell the events in the order they happened', '按事情发生的先后来讲'),
        words('To quote several people who saw the same event', '引用几位目击者的话'),
        words('To make the change in judgment easy to hear', '让听众更容易听出评价的变化'),
        words('To list the facts he checked about one handshake', '列出他查证过的一次握手的细节')
      ],
      answer: 2,
      explain: words('Parallel wording keeps the pattern recognizable. Listeners can focus on the two labels.',
        '并列句式让规律更容易辨认，听众可以把注意力放到两种评价上。')
    },
    {
      q: words('What can the bracketed note about laughter and applause tell us?', '括号里关于笑声和掌声的记录能告诉我们什么？'),
      options: [
        words('The exact number of people who laughed', '具体有多少人笑了'),
        words('Why every person applauded', '每个人为什么鼓掌'),
        words('Whether Wang’s claim is true', '王选的主张是否是真的'),
        words('The transcript records an audience reaction', '演讲稿记下了听众的反应')
      ],
      answer: 3,
      explain: words('The cue reports a reaction. To assess a claim, we still look for relevant facts or examples.',
        '括号记录的是反应。判断观点有没有道理，还得看相关事实和事例。')
    },
    {
      q: words('What changes when the speech turns to Wang’s own rising fame?', '说到王选自己的名气变大，笑话发生了什么变化？'),
      options: [
        words('Wang shows how he can benefit from the same bias', '王选指出自己也可能从这种偏差中受益'),
        words('Wang explains exactly why every listener laughed', '王选解释了每位听众发笑的原因'),
        words('The audience begins speaking in place of Wang', '听众开始代替王选说话'),
        words('The handshake takes on a different physical form', '握手变成了另一个身体动作')
      ],
      answer: 0,
      explain: words('Wang jokes about his own fame. He includes himself among the people who gain from fame.',
        '他拿自己的名气开玩笑。他把自己也算在从名气中得到好处的人里。')
    },
    {
      q: words('Which example shows how a younger colleague can receive real responsibility?', '哪一个例子具体说明年轻人可以怎样承担重任？'),
      options: [
        words('The audience laughs during the paired labels', '听众听到两种标签时笑了'),
        words('A young scientist becomes director of the Cavendish Laboratory', '一位年轻科学家担任卡文迪许实验室主任'),
        words('A used object is called a relic', '一件被用过的东西被称为文物'),
        words('Two characters switch places in a name', '称呼里的两个字调换了顺序')
      ],
      answer: 1,
      explain: words('The appointment is a specific example. Wang uses it to show how someone can hand over responsibility.',
        '这次任命是一个具体的事例。王选用它说明前辈可以怎样把担子交给年轻人。')
    },
    {
      q: words('Which version keeps both the handshake and the contrast in judgment?', '哪一组译法既保留了握手，也保留了评价的反差？'),
      options: [
        words('One shakes hands warmly. The other walks away.', '一个人热情地握手。另一个人走开了。'),
        words('Both shake hands. Both are called approachable.', '两人都握手。两人都被说成很亲切。'),
        words('Both shake hands. One seems friendly. The other seems to be trying to win favour.', '两人都握手。一个显得亲切。另一个像是在讨好别人。'),
        words('One shakes hands. The other asks for a favour.', '一个人握手。另一个人请对方帮忙。')
      ],
      answer: 2,
      explain: words('Both people shake hands. The translation keeps the praise and the suspicion.',
        '两人都握手。译文也保留了两种评价：一边夸奖，一边猜疑。')
    },
    {
      q: words('A team gets applause. Which record would help you check who did the work?', '一个团队得到掌声。哪份记录能帮你核实谁做了哪些工作？'),
      options: [
        words('A recording of how loudly people clapped', '记录掌声有多响的录音'),
        words('A list of the most famous team members', '团队中最出名的成员名单'),
        words('A photo of the audience', '一张听众的照片'),
        words('Project notes showing each person’s contributions', '记着各人贡献的项目记录')
      ],
      answer: 3,
      explain: words('Work records connect specific people to specific tasks. Applause records how an audience responded.',
        '项目记录能把具体的任务和完成它的人对应起来。掌声只能表明听众作出了反应。')
    }
  ];

  function registerReadAloud() {
    const clips = [];
    const sample = document.createElement('p');
    const split = (text, lang, list = clips) => {
      sample.lang = lang;
      sample.textContent = text;
      const units = Lab.readUnits?.(sample);
      for (const part of units?.parts || [text]) {
        if (part.trim()) list.push([part.trim(), units?.lang || lang]);
      }
    };
    const add = phrase => { split(phrase.en, 'en'); split(phrase.zh, 'zh'); };
    const plainMarkup = markup => {
      const template = document.createElement('template');
      template.innerHTML = markup;
      template.content.querySelectorAll('rt, rp').forEach(node => node.remove());
      return template.content.textContent.trim();
    };
    for (const el of $$('.wang-hero :is([data-zh],[data-zh-html]), .wang-section :is([data-zh],[data-zh-html])')) {
      if (el.matches('.stage-sr') || el.closest('[data-read-live]')) continue;
      if (el.dataset.zhHtml) add(words(plainMarkup(el.dataset.enHtml ?? el.innerHTML), plainMarkup(el.dataset.zhHtml)));
      else add(words((el.dataset.en ?? el.textContent).trim(), el.dataset.zh));
    }
    [FAMOUS, ORDINARY, ...Object.values(LABEL_REASONS), SELF_TITLE, CUE_TITLE, EMPTY, PLAY, PAUSE, RESUME, PHOTO_ALT,
      ...Object.values(EDIT_NOTICES), ...Object.values(NOTES), ...Object.values(TYPE_NOTES)].forEach(add);
    for (const pair of Object.values(PAIRS)) [pair.name, pair.famous, pair.ordinary, pair.note].forEach(add);
    for (const entry of Object.values(ARGUMENTS)) {
      [entry.source, entry.title, entry.note].forEach(add);
      split(entry.quote, 'zh');
      split(entry.translation, 'en');
    }
    split(SELF_FRAGMENT, 'zh');
    split(SELF_TRANSLATION, 'en');
    split(CUE, 'zh');
    split(CUE_TRANSLATION, 'en');
    $$('p[lang]', $('.draft-lines')).forEach(el => split(el.textContent, el.lang.slice(0, 2)));
    const quizClips = [];
    for (const lang of ['en', 'zh']) {
      for (const item of QUIZ) {
        for (const phrase of [item.q, ...item.options, item.explain]) split(phrase[lang], lang, quizClips);
        split(Lab.UI.wrong[lang] + item.options[item.answer][lang], lang, quizClips);
      }
      for (const phrase of [Lab.UI.right, Lab.UI.nextQ, Lab.UI.again]) split(phrase[lang], lang, quizClips);
    }
    Lab.readAll?.(() => clips);
    if (Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(quizClips);
    } else Lab.readAll?.(() => quizClips);
  }

  Lab.ready(() => {
    registerReadAloud();
    let opening;
    $$('[data-label-choice]').forEach(button => button.addEventListener('click', () => {
      opening?.disconnect();
      clearTimeout(openingTimer);
      identity = button.dataset.labelChoice;
      showLabel(true);
    }));
    $('#stageReplay').addEventListener('click', () => {
      opening?.disconnect();
      replayStage();
    });
    if (!motion.matches && !Lab.collectAll && 'IntersectionObserver' in window) {
      opening = new IntersectionObserver(entries => {
        if (entries[0].isIntersecting && !document.hidden) {
          opening.disconnect();
          replayStage();
        }
      }, { threshold: .35 });
      opening.observe($('#theatre'));
    }

    let autoEditor = !Lab.collectAll;
    const stopAutoEditor = () => { autoEditor = false; };
    if ('IntersectionObserver' in window) {
      const editorObserver = new IntersectionObserver(entries => {
        if (!entries[0].isIntersecting) pausePlayback();
        else if (autoEditor && !motion.matches && !document.hidden) {
          stopAutoEditor();
          play();
        }
      }, { threshold: .02 });
      editorObserver.observe($('.editor'));
    }
    $('.editor').addEventListener('click', stopAutoEditor, true);
    $('#tape').addEventListener('click', event => {
      const pair = event.target.closest('[data-pick-beat]')?.dataset.pickBeat;
      if (!pair) return;
      setBeat(pairs.indexOf(pair));
      drawPlayhead();
    });
    for (const [id, delta] of [['previousBeat', -1], ['nextBeat', 1]]) {
      $('#' + id).addEventListener('click', event => {
        if (event.currentTarget.getAttribute('aria-disabled') === 'true') return;
        setBeat(playhead + delta);
        drawPlayhead();
      });
    }
    for (const [id, delta] of [['moveEarlier', -1], ['moveLater', 1]]) {
      $('#' + id).addEventListener('click', event => {
        if (event.currentTarget.getAttribute('aria-disabled') === 'true') return;
        const key = currentBeat();
        const index = pairs.indexOf(key);
        pairs[index] = pairs[index + delta];
        pairs[index + delta] = key;
        editAt(key, EDIT_NOTICES.moved);
      });
    }
    $$('[data-pair]').forEach(button => button.addEventListener('click', () => {
      const key = button.dataset.pair;
      if (pairs.includes(key)) {
        const current = currentBeat();
        pairs = pairs.filter(pair => pair !== key);
        editAt(current === key ? beats()[Math.min(playhead, beats().length - 1)] : current, EDIT_NOTICES.removed);
      } else {
        pairs.push(key);
        editAt(key, EDIT_NOTICES.added);
      }
    }));
    $$('[data-cue]').forEach(button => button.addEventListener('click', () => {
      cuePlace = button.dataset.cue;
      editAt('cue');
    }));
    $('#selfToggle').addEventListener('click', () => {
      includesSelf = !includesSelf;
      editAt(includesSelf ? 'self' : 'cue', includesSelf ? EDIT_NOTICES.selfBack : EDIT_NOTICES.selfOut);
    });
    $('#reset').addEventListener('click', () => {
      pairs = [...ORIGINAL_ORDER];
      includesSelf = true;
      cuePlace = 'margin';
      editAt(ORIGINAL_ORDER[0], EDIT_NOTICES.reset);
    });
    $('#replay').addEventListener('click', () => {
      setBeat(0);
      play();
    });
    $('#pause').addEventListener('click', () => {
      if (playback === 'playing') pausePlayback();
      else {
        if (playback === 'ended') setBeat(0);
        notice = null;
        play();
      }
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        clearTimeout(openingTimer);
        plateAnimation?.cancel();
        pausePlayback();
      }
    });
    motion.addEventListener('change', event => {
      if (!event.matches) return;
      clearTimeout(openingTimer);
      plateAnimation?.cancel();
      pausePlayback();
    });

    $$('[data-argument]').forEach(button => button.addEventListener('click', () => {
      argument = button.dataset.argument;
      showArgument();
    }));
    for (const [id, value] of [['orderRespect', 'respect'], ['orderFamiliar', 'familiar']]) {
      $('#' + id).addEventListener('click', () => {
        order = value;
        showType();
      });
    }
    const photo = $('#institute');
    const showFallback = () => {
      photo.hidden = true;
      $('#photoFallback').hidden = false;
    };
    photo.addEventListener('error', showFallback);
    if (photo.complete && !photo.naturalWidth) showFallback();

    const quiz = $('#quiz');
    Lab.quiz(quiz, QUIZ, { count: QUIZ.length, pool: QUIZ });
    const quizFeedback = $('.feedback', quiz);
    const question = $('.qtext', quiz);
    quizFeedback.classList.add('pline');
    quizFeedback.tabIndex = question.tabIndex = -1;
    $('.qnext', quiz).classList.add('pline');
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt')) quizFeedback.focus();
      if (event.target.closest('.qnext')) question.focus();
    });
    $('.lab-nav a[href="#check"]')?.addEventListener('click', () => { $('#quizDetails').open = true; });
    Lab.onLang(() => {
      $$('[data-zh-label]').forEach(element => {
        element.dataset.enLabel ??= element.getAttribute('aria-label');
        element.setAttribute('aria-label', L(words(element.dataset.enLabel, element.dataset.zhLabel)));
      });
      const curriculum = $('.lab-footer > p');
      if (curriculum) curriculum.textContent = L(words('Chinese Language Arts · Grade 8, spring · Unit 4', '统编语文 · 八年级下册 · 第四单元'));
      photo.alt = L(PHOTO_ALT);
      showLabel();
      drawTape();
      showArgument();
      showType();
    });
  });
})();
