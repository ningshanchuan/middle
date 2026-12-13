(() => {
  'use strict';

  const $ = Lab.$;
  const L = Lab.L;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const isChinese = () => Lab.lang === 'zh';

  function node(tag, text, className) {
    const el = document.createElement(tag);
    el.textContent = text;
    if (className) el.className = className;
    return el;
  }

  function options(select, values) {
    const current = select.value;
    select.replaceChildren(...values.map((value, index) => new Option(L(value), index)));
    if (current !== '') select.value = current;
  }

  function describeRange(range, output, value) {
    output.value = range.value + ' / ' + range.max;
    range.setAttribute('aria-valuetext', value);
  }

  const readingSets = new WeakMap();
  function displayReading(slot, readings, current) {
    const texts = readings.map(L);
    const previous = readingSets.get(slot);
    if (!previous || previous.length !== texts.length || texts.some((text, index) => text !== previous[index])) {
      slot.replaceChildren(...texts.map(text => node('blockquote', text)));
      readingSets.set(slot, texts);
    }
    Array.from(slot.children).forEach((line, index) => {
      if (index === current) line.removeAttribute('aria-hidden');
      else line.setAttribute('aria-hidden', 'true');
    });
  }

  // The illustrated opening advances only on screen. Scrubbing hands control to the reader.
  const storm = $('#storm');
  const stormRange = $('#stormRange');
  const stormPlay = $('#stormPlay');
  const stormLines = Array.from($('#stormText').children);
  const beatNames = [o('Blackout', '停电'), o('Deadline', '期限'), o('The last strip', '最后一层纸浆'), o('The eruption', '火山喷发')];
  let playing = !motion.matches;
  let inView = true;
  let beatTimer;

  function renderStorm() {
    const active = Number(stormRange.value) - 1;
    storm.dataset.beat = active;
    storm.toggleAttribute('data-still', !playing || !inView);
    stormLines.forEach((line, index) => {
      line.toggleAttribute('data-active', index === active);
      line.setAttribute('aria-hidden', String(index !== active));
    });
    describeRange(stormRange, $('#stormBeat'), L(beatNames[active]));
    const label = playing ? o('Pause', '暂停') : active === 3 ? o('Replay', '重播') : o('Play', '播放');
    // Keep the shared static translator from restoring an obsolete playback label.
    stormPlay.textContent = L(label);
    clearTimeout(beatTimer);
    if (playing && inView) {
      beatTimer = setTimeout(() => {
        stormRange.stepUp();
        if (stormRange.value === stormRange.max) playing = false;
        renderStorm();
      }, 6500);
    }
  }

  stormRange.addEventListener('input', () => {
    playing = false;
    renderStorm();
  });
  stormPlay.addEventListener('click', () => {
    playing = !playing;
    if (playing && stormRange.value === stormRange.max) stormRange.value = 1;
    renderStorm();
  });
  motion.addEventListener('change', event => {
    if (event.matches) playing = false;
    renderStorm();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      renderStorm();
    }).observe(storm);
  }

  const hookRange = $('#hookRange');
  const hookTypes = {
    dialogue: o('Dialogue hook', '对话式开头'),
    action: o('Action hook', '动作式开头'),
    question: o('Question hook', '提问式开头'),
    setting: o('Setting hook', '场景式开头'),
    surprise: o('Surprising statement', '出人意料的陈述')
  };
  const hookReasons = [
    o('Aunt Polly calls twice. The silence gives the reader a reason to follow her search.', '波莉姨妈喊了两次。一直没人答应，读者便想跟着她找汤姆。'),
    o('Poe’s narrator insists he is sane. His anxious repetition makes us examine that claim.', '坡笔下的叙述者坚持说自己没疯。他紧张地重复，反而让人留意这句话。'),
    o('An ordinary house becomes a battlefield. The surprise grows when we learn the fighter is a mongoose.', '普通住宅变成了战场。后来得知战士竟是一只獴，读者更意外了。'),
    o('Jack London repeats “cold and grey.” The weather will shape what the traveler can do.', '杰克·伦敦反复写“冷”和“灰”。天气会影响这个旅人的行动。'),
    o('Start on impact. The broken window gives the next line something to deal with.', '从撞击写起。窗户碎了，接下来人物就有事要处理。'),
    o('The flour all over the kitchen makes readers wonder what happened.', '这个开头让读者想知道，面粉怎么会洒得满厨房都是。'),
    o('A goat eating cake is funny. The candles and tablecloth push the surprise further.', '山羊吃蛋糕已经很好笑，连蜡烛和桌布也吃，更出人意料。'),
    o('The smell of burnt toast and the noise of three hundred voices help readers picture a crowded cafeteria.', '烤焦的面包味和三百个人说话的声音，让人想象出食堂里挤满了人。')
  ];
  const hookSources = [
    ['https://www.gutenberg.org/ebooks/74', '马克·吐温《汤姆·索亚历险记》（1876）'],
    ['https://www.gutenberg.org/ebooks/2148', '埃德加·爱伦·坡《泄密的心》（1843）'],
    ['https://www.gutenberg.org/ebooks/236', '拉迪亚德·吉卜林《里基-蒂基-塔维》（1894）'],
    ['https://www.gutenberg.org/ebooks/2429', '杰克·伦敦《生火》（1908），节选']
  ];
  function renderHooks() {
    const index = Number(hookRange.value) - 1;
    const hook = HOOKS[index];
    const source = hookSources[index];
    const type = L(hookTypes[hook.a]);
    $('#hookType').textContent = type;
    displayReading($('#hookText'), HOOKS, index);
    $('#hookReason').textContent = L(hookReasons[index]);
    const credit = $('#hookCredit');
    credit.textContent = L(o('Original example', '原创例句'));
    if (source) {
      const [url, translated] = source;
      const link = node('a', isChinese() ? translated : hook.src);
      link.href = url;
      credit.replaceChildren(link);
    }
    describeRange(hookRange, $('#hookPosition'), type + ' · ' + hookRange.value + ' / ' + hookRange.max);
  }
  hookRange.addEventListener('input', renderHooks);

  const stages = {
    hook: o('Opening', '开头'),
    conflict: o('Conflict', '冲突'),
    climax: o('Climax', '高潮'),
    ending: o('Ending', '结尾')
  };
  const stageKeys = Object.keys(stages);
  const seedSelect = $('#seedSelect');
  const storyControls = $('#storyControls');
  const storyPicks = SEEDS.map(() => [1, 0, 0, 0]);
  storyPicks[1][0] = 0;
  const storyNotes = {
    hook: {
      dialogue: o('Dad tells everyone to stand still as the lights go out.', '灯一灭，爸爸就叫大家别动。'),
      setting: o('The sound of rain makes the sudden silence stand out.', '雨声衬出了停电时的突然安静。'),
      question: o('The question puts the reader in the narrator’s place.', '这个问题把读者放到叙述者的位置上。'),
      action: o('The dog’s crash starts the action immediately.', '小狗撞倒东西，故事立刻动了起来。'),
      surprise: o('The name tag sets up a mystery the story can return to.', '名牌留下了谜团，后面可以照应。'),
      weak: o('This opening gives quick context. A detail could make it more specific.', '这个开头很快交代了背景。加个细节会更具体。')
    },
    conflict: [
      o('A goal, an obstacle, and a deadline give the character something to act on.', '目标、阻碍和期限都明确了，人物接下来就得行动。'),
      o('This action can bridge scenes or give the reader a quiet pause.', '这个动作可以连接两个场景，也能让读者稍作停顿。'),
      o('This detail describes the situation. A goal could give it consequences.', '这句交代了情况。给人物一个目标，事情就会有成败。')
    ],
    climax: [
      o('The turning point unfolds in several small actions.', '几个小动作把转折点一步步写出来。'),
      o('This summary covers the turning point in one brief sentence.', '这句概括用很少的字带过了转折。')
    ],
    ending: {
      resolution: o('The result follows from the character’s choices.', '结果承接了人物先前的选择。'),
      reflection: o('The narrator says what they learned from finishing the model.', '叙述者说出自己做完模型后明白了什么。'),
      twist: o('The reveal changes how we read the earlier events. A clue can prepare for it.', '反转改变了我们对前文的理解。前面可以先埋个伏笔。'),
      dream: o('The dream reveal takes away the earlier consequences unless the dream changes something afterward.', '如果梦醒后没有任何变化，前面事情的后果也就消失了。')
    }
  };

  function noteForStory(key, choice, index) {
    if (key === 'hook') return storyNotes.hook[choice.t];
    if (key === 'ending') return storyNotes.ending[choice.k];
    return storyNotes[key][index];
  }

  const beatRows = stageKeys.map((key, index) => {
    const field = document.createElement('div');
    const label = node('label', '');
    const select = document.createElement('select');
    select.id = 'storyBeat' + index;
    label.htmlFor = select.id;
    field.append(label, select);
    storyControls.append(field);

    const row = document.createElement('li');
    const title = node('h4', '');
    const reading = node('div', '', 'nw-reading-slot');
    const note = node('p', '');
    row.append(title, reading, note);
    $('#storyBeats').append(row);
    select.addEventListener('change', () => {
      storyPicks[Number(seedSelect.value)][index] = Number(select.value);
      renderStory();
    });
    return { key, select, label, title, reading, note };
  });
  function beatName(key, choice, index) {
    const labels = {
      dialogue: o('Dialogue', '对话'),
      setting: o('Storm sounds', '暴雨声'),
      question: o('Question', '问题'),
      weak: o('Background', '背景'),
      action: o('Action', '动作'),
      surprise: o('Surprise', '意外'),
      resolution: o('Outcome', '结果'),
      reflection: o('Reflection', '感悟'),
      twist: o('Twist', '反转'),
      dream: o('Dream reveal', '梦醒')
    };
    if (choice.t || choice.k) return labels[choice.t || choice.k];
    if (key === 'conflict') {
      return [o('Goal and deadline', '目标与期限'), o('Quiet moment', '短暂停顿'), o('Description', '描述')][index];
    }
    return [o('In the moment', '展开写'), o('In a sentence', '一句话概括')][index];
  }

  function renderStory() {
    const seed = Number(seedSelect.value);
    const story = SEEDS[seed];
    $('#storyName').textContent = L(story.name);
    beatRows.forEach(({ key, select, label, title, reading, note }, index) => {
      const pick = storyPicks[seed][index];
      label.textContent = title.textContent = L(stages[key]);
      options(select, story[key].map((choice, variant) => beatName(key, choice, variant)));
      select.value = pick;
      displayReading(reading, story[key], pick);
      note.textContent = L(noteForStory(key, story[key][pick], pick));
    });
  }
  seedSelect.addEventListener('change', renderStory);

  const dialogueSelect = $('#dialogueSelect');
  const gapTray = $('#dialogueGaps');
  const markPalette = $('#dialogueMarks');
  const dialogueNames = [o('A split quotation', '标签居中'), o('A spoken question', '引语是问句'), o('Tag before speech', '标签在前'), o('Two sentences', '两句原话'), o('Speech, then action', '引语接叙述')];
  const marks = [
    ['“', o('Opening quotation mark', '前引号')],
    ['”', o('Closing quotation mark', '后引号')],
    [',', o('Comma', '逗号')],
    ['.', o('Period', '句号')],
    ['?', o('Question mark', '问号')],
    ['!', o('Exclamation mark', '感叹号')],
    ['', o('Erase', '擦除')]
  ];
  let chosenMark = marks[0][0];
  const dialogueEdits = DLG.map(line => [...line.g]);

  function sentenceWithMarks(words, gaps) {
    return gaps[0] + words.map((word, index) => {
      const suffix = gaps[index + 1];
      if (!suffix) return word;
      return suffix.endsWith('“') && index < words.length - 1
        ? word + suffix.slice(0, -1) + ' “'
        : word + suffix;
    }).join(' ').replaceAll('“ ', '“');
  }

  const markButtons = marks.map(([mark, name]) => {
    const button = node('button', mark, 'nw-button');
    button.type = 'button';
    button.addEventListener('click', () => {
      chosenMark = mark;
      renderMarks();
    });
    markPalette.append(button);
    return { button, mark, name };
  });

  function renderMarks() {
    markButtons.forEach(({button, mark, name}) => {
      button.setAttribute('aria-label', L(name));
      button.setAttribute('aria-pressed', String(mark === chosenMark));
      if (!mark) button.textContent = L(name);
    });
  }

  function updateDialogue() {
    const index = Number(dialogueSelect.value);
    const line = DLG[index];
    const gaps = dialogueEdits[index];
    $('#dialoguePreview').textContent = sentenceWithMarks(line.w, gaps);
    Array.from(gapTray.querySelectorAll('button')).forEach((button, gap) => {
      const anchor = gap ? line.w[gap - 1] : line.w[0];
      const position = gap ? o('After ', '之后：') : o('Before ', '之前：');
      const location = isChinese() ? anchor + L(position) : L(position) + anchor + ': ';
      const description = Array.from(gaps[gap], mark => L(marks.find(([key]) => key === mark)[1])).join(', ');
      button.textContent = gaps[gap] || '·';
      button.setAttribute('aria-label', location + (description || L(o('Empty gap', '空白'))));
    });
  }

  function renderDialogue() {
    const index = Number(dialogueSelect.value);
    const line = DLG[index];
    const model = $('#dialogueExample');
    model.replaceChildren(node('blockquote', sentenceWithMarks(line.w, line.g)));
    if (isChinese()) model.append(node('p', line.translation, 'nw-annotation'));
    $('#dialogueRule').textContent = L(line.rule);
    gapTray.replaceChildren();
    const addGap = (parent, gap) => {
      const button = node('button', '', 'nw-button');
      button.type = 'button';
      button.addEventListener('click', () => {
        const gaps = dialogueEdits[index];
        gaps[gap] = chosenMark ? (gaps[gap] + chosenMark).slice(0, 3) : '';
        updateDialogue();
      });
      parent.append(button);
    };
    addGap(gapTray, 0);
    line.w.forEach((word, i) => {
      const piece = node('span', '', 'nw-gap-word');
      piece.append(node('span', word));
      addGap(piece, i + 1);
      gapTray.append(piece);
    });
    renderMarks();
    updateDialogue();
  }
  dialogueSelect.addEventListener('change', renderDialogue);
  $('#dialogueReset').addEventListener('click', () => {
    const index = Number(dialogueSelect.value);
    dialogueEdits[index] = [...DLG[index].g];
    updateDialogue();
  });

  const paceSelect = $('#paceSelect');
  const paceRange = $('#paceR');
  const paceCanvas = $('#paceCanvas');
  const paceLevels = [o('Summary', '概括'), o('Brief account', '简述'), o('Scene', '场景'), o('Close-up', '特写'), o('Slow motion', '慢镜头')];
  const words = text => text.trim().split(/\s+/).length;
  const seconds = text => words(text) * 60 / 200;
  const ratios = moment => moment.v.map(text => seconds(text) / moment.secs);
  const ratioText = value => value.toFixed(value >= 1 ? 1 : value < .01 ? 3 : 2) + '×';
  const ratioList = (moment, level) => L(o('Level ', '第 ')) + level + L(o(' selected. ', ' 级已选。')) +
    L(o('Levels 1–5: ', '第 1 至 5 级：')) + ratios(moment).map(ratioText).join(' · ');
  const readTime = seconds => L(o('About ' + Math.round(seconds) + ' s', '约 ' + Math.round(seconds) + ' 秒'));

  function drawPacing() {
    const moment = MOMENTS[Number(paceSelect.value)];
    const active = Number(paceRange.value) - 1;
    const width = paceCanvas.clientWidth;
    const height = paceCanvas.clientHeight;
    if (!width || !height) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    paceCanvas.width = Math.round(width * dpr);
    paceCanvas.height = Math.round(height * dpr);
    const g = paceCanvas.getContext('2d');
    g.scale(dpr, dpr);
    const styles = getComputedStyle(paceCanvas);
    const ink = styles.getPropertyValue('--ink').trim();
    const edge = styles.getPropertyValue('--nw-edge').trim();
    const accent = styles.getPropertyValue('--nw-accent').trim();
    const values = ratios(moment);
    const left = 44;
    const top = 30;
    const end = height - 33;
    const band = (width - left - 4) / values.length;
    const barWidth = band * .63;
    const maxLog = Math.log1p(1000 * Math.max(1.3, ...values) * 1.08);
    const y = value => end - (end - top) * Math.log1p(1000 * value) / maxLog;
    g.font = '700 14px Nunito, sans-serif';
    g.fillStyle = ink;
    const line = y(1);
    g.fillText('1×', 5, line + 5);
    g.strokeStyle = ink;
    g.setLineDash([5, 4]);
    g.beginPath();
    g.moveTo(left - 4, line);
    g.lineTo(width - 3, line);
    g.stroke();
    g.setLineDash([]);
    g.textAlign = 'center';
    values.forEach((value, index) => {
      const selected = index === active;
      const x = left + band * (index + .5);
      const barTop = y(value);
      g.fillStyle = selected ? accent : edge;
      g.beginPath();
      g.roundRect(x - barWidth / 2, barTop, barWidth, end - barTop, 4);
      g.fill();
      g.fillStyle = ink;
      g.fillText(ratioText(value), x, barTop - 8);
      g.fillText(String(index + 1), x, end + 20);
      if (selected) g.fillRect(x - 8, end + 24, 16, 2);
    });
  }

  function renderPacing() {
    const moment = MOMENTS[Number(paceSelect.value)];
    const level = Number(paceRange.value);
    const original = moment.v[level - 1];
    const passage = $('#paceText');
    displayReading(passage, moment.v.map((en, i) => o(en, moment.zhVersions[i])), level - 1);
    passage.scrollTop = 0;
    $('#paceWords').textContent = words(original);
    $('#paceStoryTime').textContent = L(moment.storyTime);
    $('#paceReadTime').textContent = readTime(seconds(original));
    $('#paceRatios').textContent = ratioList(moment, level);
    describeRange(paceRange, $('#paceLevel'), L(paceLevels[level - 1]) + ' · ' + level + ' / 5');
    drawPacing();
  }
  function loadPacing() {
    const moment = MOMENTS[Number(paceSelect.value)];
    $('#paceName').textContent = L(moment.name);
    $('#paceNote').textContent = L(moment.why);
    renderPacing();
  }
  paceSelect.addEventListener('change', loadPacing);
  paceRange.addEventListener('input', renderPacing);
  new ResizeObserver(drawPacing).observe(paceCanvas);
  addEventListener('labtheme', drawPacing);

  const showSelect = $('#showSelect');
  const detailTray = $('#showCards');
  const detailLabels = {
    action: o('Action', '动作'),
    sense: o('Sensory detail', '感官细节'),
    dialogue: o('Speech', '人物语言'),
    thought: o('Thought', '心理活动'),
    tell: o('Direct statement', '直接交代'),
    cliche: o('Familiar phrase', '常用说法')
  };
  const showReasons = [
    o('The repeated gesture suggests nerves. The microphone and sweat add sound and touch.', '反复擦手让人感觉到紧张。麦克风和汗水又添了声音和触感。'),
    o('Burnt pancakes leave smoke near the ceiling, and cereal crunches underfoot. These details show how messy the kitchen is.', '煎饼烤焦了，烟飘在天花板下。地上的麦片一踩就响。这些细节写出了厨房有多乱。'),
    o('Lena spins in her chair and shouts down the stairs. Both actions show how excited she is.', '莉娜在椅子上转圈，又冲楼下大喊。从这两个动作可以看出她有多兴奋。')
  ];
  const emptyScene = o('Turn on a detail to see it in the scene.', '打开任意一项，看看它怎样写进场景。');
  const detailPicks = SHOWS.map(() => [0, 1]);
  const tellLine = scene => L(o('Direct statement · ', '直接交代 · ')) + L(o(scene.tell, scene.tellZh));

  function renderDetails() {
    const index = Number(showSelect.value);
    const scene = SHOWS[index];
    const picks = detailPicks[index];
    $('#showTell').textContent = tellLine(scene);
    $('#showNote').textContent = L(showReasons[index]);
    const out = $('#showOut');
    out.replaceChildren();
    const visible = node('div', '', 'nw-detail-lines');
    for (const pick of picks) visible.append(node('blockquote', L(scene.cards[pick])));
    if (!picks.length) visible.append(node('p', L(emptyScene)));
    const size = node('div', '', 'nw-detail-lines');
    size.setAttribute('aria-hidden', 'true');
    const longest = [...scene.cards].sort((a, b) => L(b).length - L(a).length).slice(0, 3);
    longest.forEach(card => size.append(node('blockquote', L(card))));
    out.append(visible, size);
    detailTray.querySelectorAll('button').forEach((button, i) => {
      button.setAttribute('aria-pressed', String(picks.includes(i)));
    });
  }

  function loadDetailControls() {
    const index = Number(showSelect.value);
    const scene = SHOWS[index];
    detailTray.replaceChildren(...scene.cards.map((card, position) => {
      const button = node('button', L(detailLabels[card.k]), 'nw-button');
      button.type = 'button';
      button.addEventListener('click', () => {
        const picks = detailPicks[index];
        detailPicks[index] = picks.includes(position)
          ? picks.filter(pick => pick !== position) : [...picks, position].slice(-3);
        renderDetails();
      });
      return button;
    }));
    renderDetails();
  }
  showSelect.addEventListener('change', loadDetailControls);

  const draft = $('#ownDraft');
  const draftStar = $('#draftStar');
  const draftDone = $('#draftDone');
  const finished = o('★ First draft complete.', '★ 初稿完成。');
  const startDraft = o('Add a line to your draft first.', '先写一句，再标记完成。');
  let draftResult = null;
  draftDone.addEventListener('click', () => {
    draftResult = draft.value.trim() ? finished : startDraft;
    draftStar.textContent = L(draftResult);
    if (draftResult === startDraft) draft.focus();
  });

  // Register the same blocks the reader hears, including variants initially hidden by the controls.
  function readRows(el) {
    const unit = Lab.readUnits(el);
    return unit ? unit.parts.map(part => [part, unit.lang]) : [];
  }

  Lab.readAll(() => {
    const rows = [];
    const add = (text, tag) => rows.push(...readRows(node(tag || 'p', text)));
    document.querySelectorAll('.nw details :is(p,li,summary), .nw label, .nw [data-zh]:is(button,span)').forEach(el => {
      if (!el.closest('[data-noread]')) rows.push(...readRows(el));
    });
    document.querySelectorAll('#stormText blockquote').forEach(el => rows.push(...readRows(el)));
    [...beatNames, ...Object.values(hookTypes), ...hookReasons, ...Object.values(stages), ...dialogueNames,
      ...marks.map(([, name]) => name), ...paceLevels, ...Object.values(detailLabels), ...showReasons,
      emptyScene, finished, startDraft,
      o('Pause', '暂停'), o('Play', '播放'), o('Replay', '重播')].forEach(text => add(L(text)));
    HOOKS.forEach(hook => add(L(hook), 'blockquote'));
    SEEDS.forEach(seed => {
      add(L(seed.name), 'h3');
      stageKeys.forEach(key => seed[key].forEach((choice, index) => {
        add(L(beatName(key, choice, index)));
        add(L(choice), 'blockquote');
        add(L(noteForStory(key, choice, index)));
      }));
    });
    DLG.forEach(line => {
      add(sentenceWithMarks(line.w, line.g), 'blockquote');
      add(L(line.rule));
      if (isChinese()) add(line.translation);
    });
    MOMENTS.forEach(moment => {
      add(L(moment.name), 'h3');
      add(L(moment.why));
      add(L(moment.storyTime));
      moment.v.forEach((text, i) => {
        add(isChinese() ? moment.zhVersions[i] : text, 'blockquote');
        add(readTime(seconds(text)));
        add(ratioList(moment, i + 1));
      });
    });
    SHOWS.forEach(scene => {
      add(tellLine(scene));
      scene.cards.forEach(card => add(L(card), 'blockquote'));
    });
    return rows;
  });

  Lab.onLang(() => {
    renderStorm();
    renderHooks();
    options(seedSelect, SEEDS.map(seed => seed.name));
    renderStory();
    options(dialogueSelect, dialogueNames);
    markPalette.setAttribute('aria-label', L(o('Punctuation', '标点')));
    renderDialogue();
    options(paceSelect, MOMENTS.map(moment => moment.name));
    loadPacing();
    options(showSelect, SHOWS.map(scene => o(scene.tell, scene.tellZh)));
    detailTray.setAttribute('aria-label', L(o('Details', '细节')));
    loadDetailControls();
    draftStar.textContent = draftResult ? L(draftResult) : '';
  });
})();
