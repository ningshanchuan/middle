(() => {
  'use strict';

  const B = (en, zh) => ({ en, zh });
  const pairs = [
    {
      title: B('What is available', '眼前有什么'),
      note: B('The dish is ready to taste. The principles are there to study. Both clauses begin with what is available.',
        '嘉肴可以品尝，至道可以学习。两句都先说已经有了什么。'),
    }, {
      title: B('What you have to do', '亲自做什么'),
      note: B('弗 means “do not.” In each clause, it comes before the action, tasting or studying.',
        '“弗”就是“不”。两个“弗”后面的动作分别是品尝和学习。'),
    }, {
      title: B('What you can find out', '能知道什么'),
      note: B('旨 is the good flavor of the dish. 善 is the value of the principles.',
        '“旨”说的是菜的味美。“善”说的是道理的好处。'),
    },
  ];

  const steps = {
    see: {
      title: B('See the gap', '发现不足和困惑'),
      note: B('Look at what each action reveals. Studying shows what you still need to learn. Explaining can expose a point you cannot make clear.',
        '学习能让人发现自己的不足。给别人讲解时，也会发现自己还没弄懂的地方。'),
    },
    act: {
      title: B('Work on the gap', '反思和自我勉励'),
      note: B('Once you know where you are stuck, you can reflect or work on that point. 自强 means spurring yourself to improve.',
        '找到卡住的地方，就可以回头反思，或下功夫弄懂它。“自强”在这里指自我勉励。'),
    },
    claim: {
      title: B('Draw the conclusion', '得出结论'),
      note: B('Studying gives you knowledge to explain. Teaching shows what to study next. The passage sums up this relationship as 教学相长.',
        '学过的内容可以讲给别人听。讲解中遇到的困难，又指出了接下来要学什么。作者把这种关系概括为“教学相长”。'),
    },
    quote: {
      title: B('Read the cited words', '读《兑命》的引文'),
      note: B('The first 学 means to teach. The second means to learn. “Half” gives teaching an important place in learning.',
        '前一个“学”是教，后一个是学习。“半”是说教别人是自己学习的一大部分。'),
    },
  };

  const orders = [
    B('In the textbook, the claim comes first. The quotation then backs up one part of it.',
      '原文先提出结论，再引用这句话，印证教能促进学。'),
    B('In this trial order, the quotation comes first. The reader hears about teaching before seeing the full claim.',
      '这种试排先给出引文。读者先看到教能促进学，再看到完整的结论。'),
  ];

  // Slashes are display cues. Punctuation follows the textbook when they are removed.
  const passage = [
    {
      title: B('The opening analogy', '开头的类比'),
      text: '虽有/嘉肴，弗食，不知/其旨也；虽有/至道，弗学，不知/其善也。',
      translation: B('Even with fine food, you cannot know its good flavor unless you taste it. Even with the best principles, you cannot know their worth unless you study them.',
        '即使有美味的菜，不去品尝，就不知道它味美。即使有最好的道理，不去学习，就不知道它的好处。'),
      note: B('The two clauses line up what is available, the action, and what becomes known through that action.',
        '两句句式相同，都先说有什么，再说不去做就无法知道什么。'),
    }, {
      title: B('What study and teaching reveal', '学和教各有什么收获'),
      text: '是故/学/然后知不足，教/然后知困。知不足，然后/能自反也；知困，然后/能自强也。',
      translation: B('Study shows what you lack. Teaching shows what puzzles you. Seeing what you lack lets you reflect. Seeing what puzzles you lets you urge yourself to improve.',
        '所以，学习之后才知道自己的不足。教人之后才知道自己有哪些困惑。知道自己的不足，就能反省自己。知道自己的困惑，就能自我勉励。'),
      note: B('然后 means “only then,” linking each action to what it reveals and each discovery to a response.',
        '“然后”是“这样以后才”。它写明先有学习或教人的发现，才有反思或自我勉励。'),
    }, {
      title: B('Author’s claim', '作者的结论'),
      text: '故曰：/教学/相长也。',
      translation: B('That is why we say teaching and learning help each other.',
        '所以说，教与学是互相促进的。'),
      note: B('教 and 学 refer to two activities. 相长 means each activity helps the other grow.',
        '“教”和“学”指两种活动。“相长”是说它们能互相促进。'),
    }, {
      title: B('The quotation and closing question', '引用与结尾的语气'),
      text: '《兑命》曰/“学学半”，其/此之谓乎！',
      translation: B('Yueming says that teaching others is half of one’s own learning. Could this be what those words mean?',
        '《兑命》说：“教别人，占自己学习的一半。”大概说的就是这个道理吧！'),
      note: B('“Half” stresses how much teaching can contribute. The writer ends by connecting the quotation to the claim.',
        '“一半”强调教别人对学习的重要性。末句用推测的语气，把引文和结论连起来。'),
    },
  ];

  const quiz = [
    {
      q: B('Which phrase plays the same role as 弗食 in the opening?', '开头哪一处和“弗食”的作用相同？'),
      options: [B('The best principles', '至道'), B('Without studying', '弗学'), B('Their value', '其善'), B('The fine dish', '嘉肴')],
      answer: 1,
      explain: B('The two phrases state the action left undone: tasting the food or studying the principles.',
        '“弗食”和“弗学”都指出了没有做的事，分别是不去品尝和不去学习。'),
    }, {
      q: B('What do 旨 and 善 mean in these two clauses?', '开头两句中的“旨”和“善”各指什么？'),
      options: [B('A purpose and a skill', '目的和本领'), B('A dish and a book', '菜和书'), B('Flavor and the value of what is studied', '菜的美味和道理的好处'), B('A talent and an opinion', '才能和看法')],
      answer: 2,
      explain: B('旨 describes the food’s good flavor. 善 refers to the good one finds in the principles.',
        '“旨”指菜的滋味好。“善”指所学道理的好处。'),
    }, {
      q: B('What does a person discover through studying, according to the passage?', '按文意，学习以后会发现什么？'),
      options: [B('What they still need to learn', '自己的不足'), B('Who wrote the quotation', '引文的作者'), B('How to judge a dish by sight', '怎样看出菜的味道'), B('What someone else has already learned', '别人已经学会了什么')],
      answer: 0,
      explain: B('学然后知不足 says that studying reveals gaps in your own understanding.',
        '“学然后知不足”说的是学习后会发现自己的欠缺。'),
    }, {
      q: B('Which sequence goes with the person who teaches?', '下列哪一项符合文中教人这一条线？'),
      options: [B('Reflect → teach → taste', '自反 → 教人 → 品尝'), B('See a gap → study → judge a flavor', '知不足 → 学习 → 辨味'), B('Get tired → rest → teach', '疲倦 → 休息 → 教人'), B('Teach → find a difficulty → work to improve', '教人 → 知困 → 自强')],
      answer: 3,
      explain: B('困 is difficulty understanding. 自强 means urging yourself to work on it.',
        '“困”是困惑。“自强”是自我勉励，努力弄懂困惑之处。'),
    }, {
      q: B('Which words introduce the author’s main claim?', '哪几个字引出作者的中心论点？'),
      options: [B('Even with… (虽有)', '虽有'), B('Without studying (弗学)', '弗学'), B('That is why we say (故曰)', '故曰'), B('Only then (然后)', '然后')],
      answer: 2,
      explain: B('故曰 gathers the earlier reasoning into the claim that teaching and learning help each other.',
        '“故曰”承接前面的论证，引出“教学相长”的结论。'),
    }, {
      q: B('Which text is the source of 学学半?', '课文中的“学学半”引自哪里？'),
      options: [B('The opening food example', '开头的嘉肴类比'), B('The earlier text Yueming', '古书《兑命》'), B('A reply from a student', '学生的回答'), B('The modern Chinese translation', '现代汉语译文')],
      answer: 1,
      explain: B('The writer quotes Yueming after stating the main claim. The line supports learning through teaching.',
        '作者在结论之后引用《兑命》，印证教别人能促进自己的学习。'),
    }, {
      q: B('Which translation keeps the meaning of both 学 characters in 学学半?', '哪一项译出了“学学半”中两个“学”的意思？'),
      options: [B('Teaching others is half of one’s own learning.', '教别人，占自己学习的一半。'),
        B('First study half of a book.', '先学完半本书。'), B('A learner should teach for half an hour.', '学习的人应该教半个小时。'),
        B('Two learners each read half a page.', '两个人各读半页。')],
      answer: 0,
      explain: B('The first 学 (xiào) means “teach.” The second 学 (xué) means “study.”',
        '前一个“学”读 xiào，同“敩”，指教导。后一个“学”读 xué，指学习。'),
    }, {
      q: B('Which example shows how teaching and learning help each other?', '哪一个事例最能说明教学相长？'),
      options: [B('Lin watches someone count grid squares.', '小林看别人给方格计数。'), B('Lin teaches a rule once and puts her notes away.', '小林讲了一遍规则，就把笔记收起来。'),
        B('Lin tries a new route with a map.', '小林拿着地图试走一条新路。'), B('Lin studies area, explains it, and checks a step she could not explain.', '小林学了面积，讲给别人听，再查清自己没讲明白的一步。')],
      answer: 3,
      explain: B('Learning gives Lin something to explain. Explaining shows what Lin still needs to study.',
        '学习给小林提供了讲解的内容。讲解又让她发现接下来需要学什么。'),
    },
  ];

  const labels = {
    replay: B('Replay links', '重播连线'),
    replaySteps: B('Replay steps', '重播步骤'),
    pause: B('Pause', '暂停'),
    resume: B('Resume', '继续'),
    read: B('Read this part', '朗读本段'),
    interrupted: B('Reading stopped. A Mandarin recording is linked below.', '朗读已停止。下方有普通话朗读链接。'),
    miss: B('The link stayed in place. Drag to the matching phrase in the other row.',
      '连线仍在原处。可以把短语拖到另一行的对应位置。'),
    scanLink: B('Open the source scan at full size', '打开古籍扫描图大图'),
  };

  const pinyin = {
    '嘉肴': 'jiā yáo', '弗食': 'fú shí', '弗学': 'fú xué', '旨': 'zhǐ', '至道': 'zhì dào',
    '自反': 'zì fǎn', '自强': 'zì qiǎng', '教学': 'jiāo xué', '教': 'jiāo', '相长': 'xiāng zhǎng',
    '兑命': 'Yuè mìng', '学学半': 'xiào xué bàn', '谓': 'wèi',
  };

  Lab.ready(() => {
    const by = id => document.getElementById('jy-' + id);
    const $ = (selector, root = document) => root.querySelector(selector);
    const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
    const plain = text => text.replaceAll('/', '');
    const set = (el, text) => { el.textContent = Lab.L(text); };
    const mode = matchMedia('(prefers-reduced-motion: reduce)');
    const tabletop = by('tabletop');
    const board = by('mapping');
    const words = $$('.jy-word', board);
    const rails = $$('.jy-rail', board);
    const originalOrder = ['see', 'act', 'claim', 'quote'];
    const flow = $('.jy-flow');
    const stepButtons = $$('[data-step-id]');
    const staticText = $$('.jy-hero [data-zh], .jy-main [data-zh]').filter(el => !el.classList.contains('jy-sr'))
      .map(el => B(el.dataset.en ?? el.textContent, el.dataset.zh));
    const title = $('.jy-heading h1');
    const englishTitle = document.createElement('span');
    englishTitle.innerHTML = title.dataset.enHtml ?? title.innerHTML;
    staticText.push(B(englishTitle.textContent, title.dataset.zhHtml));
    const classicalText = $$('[lang="zh"][data-nopy]').map(el => el.textContent);

    let pairIndex = 0;
    let stepIndex = 0;
    let quoteFirst = false;
    let pairTimer = null;
    let stepsTimer = null;
    let pairPaused = false;
    let stepsPaused = false;
    let showPairs = true;
    let showSteps = true;
    let drag = null;
    let suppressClick = false;
    let linkMessage = null;
    let readingVersion = 0;
    let readingInterrupted = false;
    let albumRows = [];

    const rubyPattern = new RegExp('(' + Object.keys(pinyin).sort((a, b) => b.length - a.length).join('|') + '|/)', 'g');
    function writeClassical(el, text) {
      const parts = text.split(rubyPattern).map(part => {
        if (part === '/') {
          const mark = document.createElement('span');
          mark.className = 'jy-mark';
          mark.textContent = '/';
          mark.setAttribute('aria-hidden', 'true');
          return mark;
        }
        if (!pinyin[part]) return document.createTextNode(part);
        const ruby = document.createElement('ruby');
        const rt = document.createElement('rt');
        rt.textContent = pinyin[part];
        ruby.append(part, rt);
        return ruby;
      });
      el.replaceChildren(...parts);
    }
    $$('[lang="zh"][data-nopy]').forEach(el => {
      el.classList.add('jy-classical');
      writeClassical(el, el.textContent);
    });
    function syncPinyin() {
      const control = $('.lab-py');
      let shown = true;
      try { shown = localStorage.getItem('labPinyin') !== '0'; } catch {}
      if (control) shown = control.getAttribute('aria-pressed') === 'true';
      document.documentElement.toggleAttribute('data-jy-pinyin', shown);
    }
    document.addEventListener('click', event => {
      if (event.target.closest('.lab-py')) syncPinyin();
    });

    function anchor(word, row, bounds) {
      const box = word.getBoundingClientRect();
      return [box.left + box.width / 2 - bounds.left, (row ? box.top : box.bottom) - bounds.top];
    }
    function drawThreads() {
      const box = board.getBoundingClientRect();
      rails.forEach((rail, index) => {
        const start = anchor(words[index], 0, box);
        const end = anchor(words[index + 3], 1, box);
        const path = `M ${start.join(' ')} L ${end.join(' ')}`;
        rail.setAttribute('d', path);
        if (index === pairIndex) by('thread').setAttribute('d', path);
      });
    }
    function renderLinkStatus() {
      const status = by('link-status');
      status.classList.toggle('is-visible', linkMessage !== null);
      status.textContent = linkMessage ? Lab.L(linkMessage) : '';
      status.dataset.readPara = JSON.stringify(status.textContent ? [status.textContent] : []);
    }
    function renderPair(animate = false, announce = false) {
      const pair = pairs[pairIndex];
      tabletop.dataset.pair = String(pairIndex);
      words.forEach(word => {
        const active = Number(word.dataset.pair) === pairIndex;
        word.classList.toggle('is-active', active);
        word.setAttribute('aria-pressed', String(active));
      });
      set(by('pair-name'), pair.title);
      by('pair-detail').setAttribute('aria-live', announce ? 'polite' : 'off');
      set(by('pair-detail'), pair.note);
      by('pair-meter').textContent = `${pairIndex + 1} / ${pairs.length}`;
      const thread = by('thread');
      drawThreads();
      if (animate && !mode.matches) {
        thread.classList.remove('is-drawing');
        requestAnimationFrame(() => thread.classList.add('is-drawing'));
      }
      renderLinkStatus();
    }
    function pairPlaybackLabel() {
      set(by('pair-play'), pairTimer ? labels.pause : pairPaused ? labels.resume : labels.replay);
    }
    function stopPairs(paused = false) {
      clearInterval(pairTimer);
      pairTimer = null;
      pairPaused = paused;
      tabletop.classList.toggle('is-paused', paused);
      pairPlaybackLabel();
    }
    function playPairs(from = 0) {
      pairIndex = from;
      pairPaused = false;
      linkMessage = null;
      tabletop.classList.remove('is-paused');
      renderPair(true);
      pairTimer = setInterval(() => {
        if (pairIndex === pairs.length - 1) return stopPairs();
        pairIndex += 1;
        renderPair(true);
      }, 1900);
      pairPlaybackLabel();
    }
    function pickPair(index) {
      showPairs = false;
      stopPairs();
      linkMessage = null;
      pairIndex = index;
      renderPair(true, true);
    }
    function endDrag(cancelled = false) {
      if (!drag) return;
      const { word, id, target, active } = drag;
      drag = null;
      word.classList.remove('is-grabbed');
      target?.classList.remove('is-preview');
      by('drag-thread').removeAttribute('d');
      if (word.hasPointerCapture(id)) word.releasePointerCapture(id);
      if (active && cancelled) {
        linkMessage = labels.miss;
        renderLinkStatus();
      }
    }
    function matchingTarget(event) {
      const target = document.elementFromPoint(event.clientX, event.clientY)?.closest('.jy-word');
      return target && target.dataset.row !== drag.word.dataset.row && target.dataset.pair === drag.word.dataset.pair
        ? target : null;
    }
    words.forEach(word => {
      word.addEventListener('click', event => {
        if (event.detail && suppressClick) return;
        pickPair(Number(word.dataset.pair));
      });
      word.addEventListener('pointerdown', event => {
        if (event.button !== 0 || !event.isPrimary) return;
        suppressClick = false;
        // A touch tap works anywhere on the button. Vertical touch motion scrolls the page.
        if (event.pointerType === 'touch') return;
        drag = { word, id: event.pointerId, x: event.clientX, y: event.clientY, active: false, target: null };
      });
    });
    window.addEventListener('pointermove', event => {
      if (!drag || drag.id !== event.pointerId) return;
      if (!drag.active && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 7) return;
      if (!drag.active) {
        showPairs = false;
        if (pairTimer) stopPairs(true);
        linkMessage = null;
        renderLinkStatus();
        drag.active = true;
        drag.word.classList.add('is-grabbed');
        drag.word.setPointerCapture(event.pointerId);
        suppressClick = true;
      }
      const target = matchingTarget(event);
      drag.target?.classList.remove('is-preview');
      drag.target = target;
      drag.target?.classList.add('is-preview');
      const box = board.getBoundingClientRect();
      const start = anchor(drag.word, Number(drag.word.dataset.row), box);
      const end = [event.clientX - box.left, event.clientY - box.top];
      by('drag-thread').setAttribute('d', `M ${start.join(' ')} L ${end.join(' ')}`);
    });
    window.addEventListener('pointerup', event => {
      if (!drag || drag.id !== event.pointerId) return;
      if (drag.active && matchingTarget(event)) pickPair(Number(drag.word.dataset.pair));
      else if (drag.active) {
        linkMessage = labels.miss;
        renderLinkStatus();
      }
      endDrag();
    });
    function cancelPointer(event) {
      if (event.pointerId === drag?.id) endDrag(true);
    }
    window.addEventListener('pointercancel', cancelPointer);
    window.addEventListener('blur', () => endDrag(true));
    board.addEventListener('lostpointercapture', cancelPointer);
    window.addEventListener('keydown', event => {
      if (event.key === 'Escape') endDrag(true);
    });
    new ResizeObserver(drawThreads).observe(board);
    tabletop.addEventListener('click', () => { endDrag(); pickPair((pairIndex + 1) % pairs.length); });
    by('pair-play').addEventListener('click', () => {
      showPairs = false;
      endDrag();
      if (pairTimer) stopPairs(true);
      else playPairs(pairPaused ? pairIndex : 0);
    });
    by('pair-reset').addEventListener('click', () => { endDrag(); pickPair(0); });

    function currentOrder() {
      return quoteFirst ? ['see', 'act', 'quote', 'claim'] : originalOrder;
    }
    function renderStep(announce = false) {
      const order = currentOrder();
      const key = order[stepIndex];
      flow.dataset.stage = key;
      set(by('flow-title'), steps[key].title);
      by('step-detail').setAttribute('aria-live', announce ? 'polite' : 'off');
      set(by('step-detail'), steps[key].note);
      by('step-meter').textContent = `${stepIndex + 1} / ${order.length}`;
      for (const key of ['claim', 'quote']) {
        const fold = by(key);
        fold.hidden = order.indexOf(key) > stepIndex;
        fold.classList.toggle('is-current', order[stepIndex] === key);
      }
      stepButtons.forEach(button => {
        if (button.dataset.stepId === key) button.setAttribute('aria-current', 'step');
        else button.removeAttribute('aria-current');
      });
    }
    function stepsPlaybackLabel() {
      set(by('steps-play'), stepsTimer ? labels.pause : stepsPaused ? labels.resume : labels.replaySteps);
    }
    function stopSteps(paused = false) {
      clearInterval(stepsTimer);
      stepsTimer = null;
      stepsPaused = paused;
      stepsPlaybackLabel();
    }
    function setOrder(first, position) {
      quoteFirst = first;
      const last = first ? 'claim' : 'quote';
      const card = by(last);
      const step = by(last + '-step');
      if (card !== by('folds').lastElementChild) by('folds').append(card);
      if (step !== by('step-buttons').lastElementChild) by('step-buttons').append(step);
      $$('[data-quote-first]').forEach(button => {
        button.setAttribute('aria-pressed', String((button.dataset.quoteFirst === 'true') === first));
      });
      set(by('order-note'), orders[Number(first)]);
      stepIndex = position;
      renderStep(true);
    }
    stepButtons.forEach(button => {
      button.addEventListener('click', () => {
        showSteps = false;
        stopSteps();
        stepIndex = currentOrder().indexOf(button.dataset.stepId);
        renderStep(true);
      });
    });
    $$('[data-quote-first]').forEach(button => {
      button.addEventListener('click', () => {
        showSteps = false;
        stopSteps();
        const first = button.dataset.quoteFirst === 'true';
        setOrder(first, originalOrder.length - 1);
      });
    });
    function playSteps(from = 0) {
      stepIndex = from;
      stepsPaused = false;
      renderStep();
      stepsTimer = setInterval(() => {
        if (stepIndex === originalOrder.length - 1) return stopSteps();
        stepIndex += 1;
        renderStep();
      }, 3500);
      stepsPlaybackLabel();
    }
    by('steps-play').addEventListener('click', () => {
      showSteps = false;
      if (stepsTimer) stopSteps(true);
      else playSteps(stepsPaused ? stepIndex : 0);
    });
    by('steps-reset').addEventListener('click', () => { showSteps = false; stopSteps(); setOrder(false, 0); });

    function pausePlayback() {
      if (pairTimer) stopPairs(true);
      if (stepsTimer) stopSteps(true);
    }
    mode.addEventListener('change', event => { if (event.matches) pausePlayback(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) pausePlayback(); });

    function playInView(element, canPlay, start, isPlaying, pause) {
      const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) {
          if (isPlaying()) pause(true);
          return;
        }
        if (!Lab.collectAll && !mode.matches && !document.hidden && canPlay()) start();
      }, { rootMargin: '0px 0px -90px 0px' });
      observer.observe(element);
    }

    const rowTemplate = document.createElement('template');
    rowTemplate.innerHTML = `<article class="jy-reading-row">
      <div><h3></h3><p class="jy-original jy-classical" lang="zh" data-nopy data-read-style="wenyan" data-work="虽有嘉肴"></p><button class="jy-read-line" type="button"></button></div>
      <div><p class="jy-translation"></p><p class="jy-annotation"></p></div>
    </article>`;
    function markReading(index) {
      albumRows.forEach((row, i) => row.classList.toggle('is-read', i === index));
    }
    function stopReading() {
      readingVersion += 1;
      Lab.stopSpeech();
      readingInterrupted = false;
      by('reading-status').textContent = '';
      markReading(-1);
    }
    function showReadingFallback() {
      readingInterrupted = true;
      set(by('reading-status'), labels.interrupted);
    }
    function speakPart(index, continuous = false) {
      stopReading();
      const version = readingVersion;
      if (!window.speechSynthesis) {
        showReadingFallback();
        return;
      }
      function read(i) {
        markReading(i);
        Lab.speak(plain(passage[i].text), {
          lang: 'zh',
          onend: finished => {
            if (version !== readingVersion) return;
            if (finished && continuous && i + 1 < passage.length) read(i + 1);
            else {
              markReading(-1);
              if (!finished) showReadingFallback();
            }
          },
        });
      }
      read(index);
    }
    albumRows = passage.map((part, index) => {
      const row = rowTemplate.content.firstElementChild.cloneNode(true);
      const original = $('.jy-original', row);
      writeClassical(original, part.text);
      original.dataset.readPara = JSON.stringify([plain(part.text)]);
      original.setAttribute('aria-label', plain(part.text));
      $('.jy-read-line', row).addEventListener('click', () => speakPart(index));
      by('passage').append(row);
      return row;
    });
    by('pauses').addEventListener('click', event => {
      const shown = by('passage').toggleAttribute('data-pauses');
      event.currentTarget.setAttribute('aria-pressed', String(shown));
    });
    by('read-all').addEventListener('click', () => speakPart(0, true));
    by('stop').addEventListener('click', stopReading);

    const scan = by('scan');
    const englishAlt = scan.alt;
    function missingScan() {
      by('scan-link').hidden = true;
      by('scan-fallback').hidden = false;
      by('find-scan').hidden = true;
      by('scan-location').hidden = true;
    }
    scan.addEventListener('error', missingScan);
    if (scan.complete && !scan.naturalWidth) missingScan();
    by('find-scan').addEventListener('click', event => {
      const shown = by('archive').classList.toggle('is-marked');
      event.currentTarget.setAttribute('aria-pressed', String(shown));
      by('scan-location').hidden = !shown;
    });

    function readings(texts) {
      return texts.flatMap(text => ['en', 'zh'].flatMap(lang =>
        Lab.paragraphClips(text[lang], lang).map(part => [part, lang])));
    }
    const translations = passage.flatMap(part => [part.title, part.translation, part.note]);
    const walkthrough = [...pairs, ...Object.values(steps)].flatMap(item => [item.title, item.note]);
    const readingControls = [Lab.UI.right, Lab.UI.nextQ, Lab.UI.again, B(Lab.UI.wrong.en.trimEnd(), Lab.UI.wrong.zh.trimEnd())];
    Lab.readAll(() => [
      ...readings([...staticText, ...translations, ...walkthrough, ...orders, ...Object.values(labels), ...readingControls,
        B(by('draft').dataset.enPh ?? by('draft').placeholder, by('draft').dataset.zhPlaceholder)]),
      ...classicalText.map(text => [text, 'zh']),
      ...passage.map(part => [plain(part.text), 'zh', { style: 'wenyan', work: '虽有嘉肴' }]),
    ]);
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(readings(quiz.flatMap(item => [item.q, ...item.options, item.explain])));
    }
    const quizHost = by('quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const quizQuestion = $('.qtext', quizHost);
    const quizFeedback = $('.feedback', quizHost);
    const quizNext = $('.qnext', quizHost);
    quizQuestion.tabIndex = -1;
    quizFeedback.setAttribute('role', 'status');
    quizNext.setAttribute('aria-describedby', 'jy-quiz-feedback jy-quiz-explanation');
    quizFeedback.id = 'jy-quiz-feedback';
    $('.explain', quizHost).id = 'jy-quiz-explanation';
    function syncFeedbackReading() {
      const text = quizFeedback.textContent;
      const prefix = Lab.L(Lab.UI.wrong);
      const parts = text.startsWith(prefix) ? [prefix.trimEnd(), text.slice(prefix.length)] : text ? [text] : [];
      quizFeedback.dataset.readPara = JSON.stringify(parts);
    }
    quizHost.addEventListener('click', event => {
      syncFeedbackReading();
      if (event.detail !== 0) return;
      if (event.target.matches('.opt')) quizNext.focus({ preventScroll: true });
      if (event.target === quizNext) quizQuestion.focus();
    });

    Lab.onLang(() => {
      const interrupted = readingInterrupted;
      stopReading();
      if (interrupted) showReadingFallback();
      syncPinyin();
      renderPair();
      pairPlaybackLabel();
      words.forEach(word => {
        const source = $('.jy-classical', word).cloneNode(true);
        $$('rt', source).forEach(rt => rt.remove());
        word.setAttribute('aria-label', source.textContent + ' · ' + $('small', word).textContent);
      });
      stepButtons.forEach(button => set(button, steps[button.dataset.stepId].title));
      set(by('order-note'), orders[Number(quoteFirst)]);
      renderStep();
      stepsPlaybackLabel();
      albumRows.forEach((row, index) => {
        const part = passage[index];
        set($('h3', row), part.title);
        set($('.jy-translation', row), part.translation);
        set($('.jy-annotation', row), part.note);
        set($('.jy-read-line', row), labels.read);
      });
      scan.alt = Lab.lang === 'zh' ? scan.dataset.zhAlt : englishAlt;
      by('scan-link').setAttribute('aria-label', Lab.L(labels.scanLink));
      syncFeedbackReading();
    });
    playInView(tabletop, () => showPairs, () => { showPairs = false; playPairs(); }, () => pairTimer, stopPairs);
    playInView(flow, () => showSteps, () => { showSteps = false; playSteps(); }, () => stepsTimer, stopSteps);
  });
})();
