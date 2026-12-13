(() => {
  const b = (en, zh) => ({ en, zh });
  const $ = (selector, root = document) => root.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const write = (node, value) => { node.textContent = Lab.L(value); };
  const pressed = (node, state) => node.setAttribute('aria-pressed', String(state));
  const segment = (en, zh, kind) => ({ ...b(en, zh), kind });
  const join = (parts, lang = Lab.lang) => parts.map(part => part[lang]).join('');
  const pair = parts => b(join(parts, 'en'), join(parts, 'zh'));

  const sources = {
    quake: { href: 'https://earthquake.usgs.gov/earthquakes/events/1906calif/virtualtour/earthquake.php', label: b('Open the USGS earthquake record', '查看美国地质调查局的地震记录') },
    photo: { href: 'https://commons.wikimedia.org/wiki/File:San_Francisco_Earthquake.jpg', label: b('Open Genthe’s photograph and date', '查看根特的原照片和拍摄日期') },
    paper: { href: 'https://www.loc.gov/exhibits/treasures/images/vc005119.jpg', label: b('Inspect the April 19 front page', '查看 4 月 19 日的头版') }
  };
  const smokeLine = b('Smoke rose above the rooftops.', '烟从屋顶上方升起。');
  const peopleLine = b('People gathered on the hill.', '人们聚在坡道上。');
  const frames = [
    {
      name: b('The shaking', '震动'), source: sources.quake,
      fiction: [segment('On April 18, 1906', '1906 年 4 月 18 日', 'date'), segment(', the window rattled me awake.', '，窗户哐当作响，把我吵醒了。')],
      account: [segment('Early on April 18, 1906', '1906 年 4 月 18 日清晨', 'date'), segment(', a major earthquake shook San Francisco and the surrounding area.', '，旧金山及周边地区发生强烈地震。')]
    },
    {
      name: b('The hill', '坡道'), source: sources.photo,
      fiction: [segment(peopleLine.en, peopleLine.zh, 'seen'), segment(' I stood on my toes and looked down Sacramento Street.', '我踮起脚，顺着萨克拉门托街朝坡下望。')],
      account: [segment('Genthe’s photograph shows people gathered on sloping Sacramento Street.', '根特的照片里，人们聚在萨克拉门托街的坡道上。', 'seen')]
    },
    {
      name: b('The smoke', '浓烟'), source: sources.paper,
      fiction: [segment(smokeLine.en, smokeLine.zh, 'seen'), segment(' I gripped the pencil my brother had lent me.', '我攥紧了哥哥借给我的铅笔。')],
      account: [segment('The April 19 front page', '4 月 19 日的头版', 'date'), segment(' reports that fires spread from business blocks toward homes.', '报道说，火势从商业街区蔓延到居民区。')]
    },
    {
      name: b('One thought', '一个念头'), source: sources.paper,
      fiction: [segment('I thought of my brother across town. Did he have a view of the same smoke?', '我想到城另一头的哥哥。他也看得见这股烟吗？', 'thought')],
      account: [segment('The same report follows fires into North Beach as night fell.', '同一篇报道还写到，夜幕降临时，火势已蔓延到北滩一带。')]
    }
  ];

  const ui = {
    play: b('Play scene', '播放片段'), pause: b('Pause scene', '暂停片段'), replay: b('Replay scene', '重播片段'),
    lensIntro: b('Select a label to highlight details of that kind.', '选一个标签，标出句中对应的细节。'),
    lensIdle: b('The selected labels appear on other frames. Slide to see more.', '这两句没有所选细节。拖动滑块，看看其他片段。'),
    lensTagged: b('The marks follow your labels. Change frames to see where they appear.', '标记随标签切换。拖动滑块，看看它们还出现在哪里。'),
    pinFeedback: [
      b('Both the photo and the story show smoke above the roofs. Her pencil is an invented detail.', '照片和小说里都有屋顶上方的烟。她手中的铅笔是虚构的细节。'),
      b('The camera caught people on the slope. The author imagined May standing among them.', '镜头拍下了坡道上的人群。作者想象梅也站在人群中。')
    ],
    photoAlt: b('Smoke rises behind the rooftops. People gather on a steep street.', '浓烟从屋顶后方升起。人们聚在陡坡上。'),
    newsAlt: b('The April 19, 1906 front page has a large headline above columns of reporting.', '1906 年 4 月 19 日的报纸头版，大标题下排着多栏报道。'),
    chain: b('Evidence chain', '证据链'),
    reviewDone: b('Review complete', '回顾完成'),
    curriculum: b('Chinese language arts · Grades 7–9', '义务教育语文 · 第四学段（7—9 年级）'),
    voice: b('Read-aloud settings', '朗读设置'), english: b('Switch to English', '切换为英语'), chinese: b('Switch to Chinese', '切换为中文')
  };

  const comparisons = [
    [
      b('Both texts describe the fires after the 1906 San Francisco earthquake.', '两篇作品都写到 1906 年旧金山地震后的火灾。'),
      b('The story follows May as she sees smoke over the roofs. The April 19 report tracks fire spreading toward homes.', '小说写梅望见屋顶上方的烟。4 月 19 日的报道追踪火势如何蔓延到居民区。'),
      b('The story describes the smoke May sees on Sacramento Street. The report describes where the fire spread across the city.', '小说写梅在萨克拉门托街上看到的烟。报道写火灾波及了城里哪些地方。')
    ],
    [
      b('Both texts show how people responded to the disaster.', '两篇作品都写到人们如何应对这场灾难。'),
      b('May wonders about her brother. The report describes people seeking shelter in Golden Gate Park and at the beach.', '梅惦记着哥哥。报道写到，有人前往金门公园和海滩避难。'),
      b('The story describes May’s worry about her brother. The report explains where many people went for shelter.', '小说写梅担心哥哥。报道说明许多人去了哪里避难。')
    ],
    [
      b('Both texts describe events on April 18, 1906.', '两篇作品都写到 1906 年 4 月 18 日发生的事。'),
      b('The story starts as May wakes. The next day’s front page follows fires into North Beach by nightfall.', '小说从梅被惊醒写起。次日的头版报道追踪到当天傍晚火势蔓延至北滩。'),
      b('The scene stays with May that morning. The report follows changes across a whole day.', '小说跟着梅度过那个清晨。报道追踪了一整天的火势变化。')
    ]
  ];

  const questions = [
    {
      q: b('Which detail can you check in the dated photograph and its caption?', '哪项细节可以通过照片和带日期的说明核实？'),
      options: [b('People gathered on Sacramento Street on April 18.', '4 月 18 日，有人聚在萨克拉门托街。'), b('May gripped her brother’s pencil.', '梅攥紧了哥哥的铅笔。'), b('May worried about her brother across town.', '梅惦记城另一头的哥哥。'), b('The crowd came to look for May.', '人群聚在一起是为了找梅。')],
      answer: 0, explain: b('The image shows the crowd. The caption identifies the street and the date.', '照片呈现了人群，照片说明提供了街名和日期。')
    },
    {
      q: b('What does May’s thought about her brother add?', '梅想到哥哥，这处描写有什么作用？'),
      options: [b('The time the newspaper went to press', '交代报纸付印的时间'), b('A view of one person’s worry', '让读者体会一个人的牵挂'), b('Proof that her brother saw the smoke', '证明哥哥也看到了烟'), b('A map of where the fires spread', '描绘火势蔓延的路线')],
      answer: 1, explain: b('This imagined thought shows May worrying about her brother on the morning of the earthquake.', '这段虚构的心理描写写出了梅在地震当天清晨对哥哥的担心。')
    },
    {
      q: b('Genthe took the photo on April 18. The paper came out April 19. What do those dates tell us?', '根特的照片摄于 4 月 18 日，报纸出版于 4 月 19 日。这两个日期各说明了什么？'),
      options: [b('The two sources describe different earthquakes.', '两份资料记录了两场不同的地震。'), b('Publication day fixes the time of the shaking.', '报纸出版的日期就是地震时间。'), b('The photo records the event day. The paper reports on it the following day.', '照片摄于事发当天，报纸于次日报道。'), b('The camera captured the photo after the edition came out.', '照片是在报纸出版后拍的。')],
      answer: 2, explain: b('The date of an event and the date a report appears answer different questions.', '事件发生日期和报道出版日期说明的是两件事。')
    },
    {
      q: b('Which pair of sources helps corroborate that there were fires after the quake?', '哪两份资料能相互印证地震后发生了火灾？'),
      options: [b('Two copies of May’s fictional scene', '同一段小说的两份抄本'), b('Two translations of the same photo caption', '同一条照片说明的两个译本'), b('May’s pencil and her imagined thoughts', '梅的铅笔和她虚构的心声'), b('Genthe’s photo of the smoke and the next day’s fire report', '根特拍下浓烟的照片和次日的火灾报道')],
      answer: 3, explain: b('The dated photo shows smoke. A separate source, the next day’s newspaper, reports the fires.', '带日期的照片里能看到烟。次日的报纸是另一份资料，上面报道了火灾。')
    },
    {
      q: b('Which comparison uses details from both texts to explain their different focuses?', '哪项比较用两篇作品的细节说明了侧重点的不同？'),
      options: [b('May grips a borrowed pencil. Both texts use the exact same viewpoint.', '梅攥着借来的铅笔。两篇作品的视角完全一样。'), b('May’s worry for her brother shows one person’s experience. The report tracks the fire’s spread to North Beach.', '梅惦记哥哥，写出了一个人的感受。报道写火势蔓延至北滩，呈现了灾情的范围。'), b('Both texts are set in San Francisco, so they tell us the same things.', '两篇作品都以旧金山为背景，所以内容完全一样。'), b('The photograph shows a steep street. The story has several sentences.', '照片里有一条陡坡。小说有好几个句子。')],
      answer: 1, explain: b('The first detail shows one character’s private worry. The second shows the report’s wider view.', '前一处细节写个人的牵挂，后一处显示报道关注更大范围内的火势。')
    },
    {
      q: b('Which note would help a reader find the newspaper evidence again?', '哪条笔记最能帮助读者找回报纸上的证据？'),
      options: [b('A newspaper from long ago', '很久以前的一份报纸'), b('Something about a fire in San Francisco', '讲旧金山一场火灾的资料'), b('Call–Chronicle–Examiner, April 19, 1906, page 1, Library of Congress', '《号角报—纪事报—观察家报》，1906 年 4 月 19 日，第 1 版，美国国会图书馆'), b('May and her brother, scene four', '梅和哥哥，第四个片段')],
      answer: 2, explain: b('The title, date, page and archive identify the exact record.', '报纸名称、日期、页码和收藏机构能帮读者找到这份资料。')
    },
    {
      q: b('Which feature of the real setting shapes how the story describes the street?', '真实背景中的哪个特点影响了小说对街景的描写？'),
      options: [b('The slope lets May look downhill toward the rooftops and smoke.', '街道有坡度，梅能顺着坡望见屋顶和浓烟。'), b('The headline tells us which pencil May used.', '报纸标题交代了梅用哪支铅笔。'), b('The newspaper’s publication date puts the scene on April 19.', '报纸的出版日期把故事定在 4 月 19 日。'), b('The newspaper gives Genthe’s exact camera settings.', '报纸提供了根特的相机参数。')],
      answer: 0, explain: b('The geography shapes what the character can see. The fire gives her a reason to look.', '街道的地形影响了人物能看到什么，火灾则让她停下脚步朝坡下望。')
    },
    {
      q: b('The film title says April 18, but a scene was filmed May 9. What can that scene document?', '影片片名写着 4 月 18 日，但其中一幕拍于 5 月 9 日。这一幕能为哪项内容提供证据？'),
      options: [b('What May thought the morning of the quake', '地震当天清晨梅的想法'), b('The exact moment that shaking began', '震动开始的准确时刻'), b('How every street looked on April 18', '4 月 18 日每条街的样子'), b('What the camera showed at that location on May 9', '5 月 9 日镜头在当地拍下的景象')],
      answer: 3, explain: b('The filming date and the camera’s field of view set the limits of that evidence.', '证据能说明什么，要看拍摄日期和镜头拍到了什么。')
    }
  ];

  const screen = $('#hf-screen');
  const heroLine = $('#hf-hero-line');
  const slider = $('#hf-scrub');
  const strips = all('[data-reading]');
  const lensButtons = all('[data-lens]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const labels = new Set();
  let frameIndex = 0;
  let selectedReading = 'fiction';
  let playing = !motion.matches && !Lab.collectAll;
  let inView = false;
  let ended = false;
  let timer;

  function renderStrip(node, parts) {
    node.replaceChildren(...parts.map(part => {
      if (!labels.has(part.kind)) return document.createTextNode(Lab.L(part));
      const mark = document.createElement('mark');
      mark.dataset.kind = part.kind;
      write(mark, part);
      return mark;
    }));
  }

  function renderPlayButton() {
    write($('#hf-play-label'), playing ? ui.pause : ended ? ui.replay : ui.play);
    $('#hf-play-icon').textContent = playing ? 'Ⅱ' : ended ? '↺' : '▶';
  }

  function renderFrame(animate = false) {
    const frame = frames[frameIndex];
    screen.dataset.frame = String(frameIndex);
    heroLine.classList.remove('hf-enter');
    if (animate && !motion.matches) {
      void heroLine.offsetWidth;
      heroLine.classList.add('hf-enter');
    }
    write(heroLine, pair(frame.fiction));
    renderStrip($('#hf-fiction-line'), frame.fiction);
    renderStrip($('#hf-account-line'), frame.account);
    renderPlayButton();
    strips.forEach(node => pressed(node, node.dataset.reading === selectedReading));
    lensButtons.forEach(node => pressed(node, labels.has(node.dataset.lens)));
    const visibleTags = [...frame.fiction, ...frame.account].some(part => labels.has(part.kind));
    const note = Lab.L(!labels.size ? ui.lensIntro : visibleTags ? ui.lensTagged : ui.lensIdle);
    if ($('#hf-lens-note').textContent !== note) $('#hf-lens-note').textContent = note;
    slider.value = frameIndex;
    const count = `${frameIndex + 1} / ${frames.length}`;
    slider.setAttribute('aria-valuetext', `${Lab.L(frame.name)} · ${count}`);
    write($('#hf-frame-name'), frame.name);
    $('#hf-frame-count').textContent = count;
    const link = $('#hf-frame-source');
    link.href = frame.source.href;
    write(link, frame.source.label);
  }

  function schedule() {
    clearTimeout(timer);
    const active = playing && inView && !document.hidden;
    screen.classList.toggle('is-playing', active);
    if (!active) return;
    timer = setTimeout(() => {
      if (frameIndex === frames.length - 1) {
        ended = true;
        pause();
        return;
      }
      frameIndex += 1;
      renderFrame(true);
      schedule();
    }, 5500);
  }

  function pause() {
    playing = false;
    schedule();
    renderPlayButton();
  }

  const board = $('#hf-board');
  const clippings = all('[data-clipping]');
  const pins = all('[data-pin]');
  const threads = all('.hf-threads i');
  const photo = $('.hf-photo-inset');
  const lines = [smokeLine, peopleLine];
  let selectedLine = 0;
  let dragLine = null;

  function drawThreads() {
    const origin = board.getBoundingClientRect();
    threads.forEach((thread, index) => {
      const from = clippings[index].getBoundingClientRect();
      const to = pins[index].getBoundingClientRect();
      const sideBySide = to.right < from.left;
      const x = (sideBySide ? from.left : from.left + from.width / 2) - origin.left;
      const y = (sideBySide ? from.top + from.height / 2 : from.top) - origin.top;
      const dx = to.left + to.width / 2 - origin.left - x;
      const dy = to.top + to.height / 2 - origin.top - y;
      thread.style.left = `${x}px`;
      thread.style.top = `${y}px`;
      thread.style.width = `${Math.hypot(dx, dy)}px`;
      thread.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
    });
  }

  function renderDesk() {
    clippings.forEach((node, index) => pressed(node, selectedLine === index));
    pins.forEach((node, index) => pressed(node, selectedLine === index));
    threads.forEach((node, index) => node.classList.toggle('is-visible', selectedLine === index));
    const note = $('#hf-pin-status');
    const text = Lab.L(ui.pinFeedback[selectedLine]);
    if (note.textContent !== text) note.textContent = text;
    drawThreads();
  }

  function inspectLine(line) {
    selectedLine = line;
    renderDesk();
  }

  let focus = 0;
  const focusButtons = all('[data-focus]');
  const model = ['#hf-model-shared', '#hf-model-pair', '#hf-model-why'].map(selector => $(selector));

  function renderComparison() {
    focusButtons.forEach((node, index) => pressed(node, focus === index));
    comparisons[focus].forEach((part, index) => write(model[index], part));
  }

  function registerReadAloud() {
    const plain = html => {
      const template = document.createElement('template');
      template.innerHTML = html;
      return template.content.textContent;
    };
    const staticTexts = all('.hf-hero [data-zh], .hf-hero [data-zh-html], main [data-zh], main [data-zh-placeholder], [data-nav]').map(node => {
      if (node.dataset.nav) return b(node.dataset.nav, node.dataset.navZh);
      if (node.dataset.zhHtml) return b(plain(node.dataset.enHtml), plain(node.dataset.zhHtml));
      if (node.dataset.zhPlaceholder) return b(node.dataset.enPh, node.dataset.zhPlaceholder);
      return b(node.dataset.en, node.dataset.zh);
    });
    const frameTexts = frames.flatMap(frame => [frame.name, pair(frame.fiction), pair(frame.account), frame.source.label]);
    const uiTexts = Object.values(ui).flat(Infinity);
    const comparisonTexts = comparisons.flatMap(parts => [...parts, b(parts.map(part => part.en).join(' '), parts.map(part => part.zh).join(''))]);
    const rows = texts => ['en', 'zh'].flatMap(lang => [...new Set(texts.map(item => item[lang]).filter(Boolean))].map(value => [value, lang]));
    Lab.readAll(() => rows([...staticTexts, ...frameTexts, ...uiTexts, ...lines, ...comparisonTexts]));
    const { right, wrong, nextQ, again } = Lab.UI;
    Lab.registerPool(rows([right, nextQ, again, ...questions.map(({ options, answer }) => {
      const correct = options[answer];
      return b(wrong.en + correct.en, wrong.zh + correct.zh);
    })]));
  }

  Lab.ready(() => {
    slider.addEventListener('input', () => {
      pause();
      ended = false;
      frameIndex = Number(slider.value);
      Lab.stopSpeech();
      renderFrame(true);
    });
    $('#hf-play').addEventListener('click', () => {
      if (playing) return pause();
      if (ended || frameIndex === frames.length - 1) frameIndex = 0;
      ended = false;
      playing = true;
      Lab.stopSpeech();
      renderFrame(true);
      schedule();
    });
    strips.forEach(node => node.addEventListener('click', () => {
      pause();
      selectedReading = node.dataset.reading;
      strips.forEach(strip => pressed(strip, strip === node));
    }));
    lensButtons.forEach(node => node.addEventListener('click', () => {
      pause();
      const key = node.dataset.lens;
      if (labels.has(key)) labels.delete(key);
      else labels.add(key);
      renderFrame();
    }));
    $('#hf-hear-frame').addEventListener('click', () => {
      pause();
      Lab.speak(join(frames[frameIndex][selectedReading]));
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        schedule();
      }, { threshold: .18 }).observe(screen);
    } else {
      inView = true;
      schedule();
    }
    motion.addEventListener('change', () => { if (motion.matches) pause(); });
    document.addEventListener('visibilitychange', schedule);

    clippings.forEach((node, index) => {
      node.addEventListener('click', () => inspectLine(index));
      node.addEventListener('dragstart', event => {
        dragLine = index;
        event.dataTransfer.effectAllowed = 'link';
        event.dataTransfer.setData('text/plain', Lab.L(lines[index]));
      });
      node.addEventListener('dragend', () => {
        dragLine = null;
        photo.classList.remove('is-over');
      });
    });
    pins.forEach((node, index) => node.addEventListener('click', () => inspectLine(index)));
    photo.addEventListener('dragover', event => {
      if (dragLine === null) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'link';
      photo.classList.add('is-over');
    });
    photo.addEventListener('dragleave', event => {
      if (!photo.contains(event.relatedTarget)) photo.classList.remove('is-over');
    });
    photo.addEventListener('drop', event => {
      if (dragLine === null) return;
      event.preventDefault();
      photo.classList.remove('is-over');
      inspectLine(dragLine);
    });
    $('#hf-hear-line').addEventListener('click', () => Lab.speak(Lab.L(lines[selectedLine])));
    $('#hf-hear-caption').addEventListener('click', () => {
      const caption = $('#hf-desk-caption');
      Lab.speak(Lab.L(b(caption.dataset.en, caption.dataset.zh)));
    });
    if ('ResizeObserver' in window) {
      const resize = new ResizeObserver(drawThreads);
      [board, ...pins, ...clippings].forEach(node => resize.observe(node));
    }
    window.addEventListener('resize', drawThreads);

    focusButtons.forEach((node, index) => node.addEventListener('click', () => {
      focus = index;
      renderComparison();
    }));
    $('#hf-hear-comparison').addEventListener('click', () => {
      Lab.speak(comparisons[focus].map(part => Lab.L(part)).join(Lab.lang === 'en' ? ' ' : ''));
    });

    const quiz = $('#hf-quiz');
    Lab.quiz(quiz, questions, { count: questions.length, pool: questions });
    const quizText = $('.qtext', quiz);
    const feedback = $('.feedback', quiz);
    function renderQuizCompletion() {
      quizText.querySelector('.hf-quiz-complete')?.remove();
      const score = quizText.querySelector(':scope > span[data-noread]');
      if (!score) return;
      score.textContent = score.textContent.replace(/^[^!！]*[!！]\s*/, '');
      score.classList.add('hf-quiz-score');
      const title = document.createElement('span');
      title.className = 'hf-quiz-complete';
      write(title, ui.reviewDone);
      quizText.prepend(title);
    }
    quizText.tabIndex = -1;
    feedback.tabIndex = -1;
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt')) feedback.focus({ preventScroll: true });
      if (event.target.closest('.qnext')) {
        renderQuizCompletion();
        quizText.focus();
      }
    });

    Lab.onLang(() => {
      for (const [selector, label] of [['.lab-voice', ui.voice], ['.lab-theme', Lab.UI.theme], ['.lab-lang [data-lang="en"]', ui.english], ['.lab-lang [data-lang="zh"]', ui.chinese]]) {
        const node = $(selector);
        node.title = Lab.L(label);
        node.setAttribute('aria-label', node.title);
      }
      $('#hf-hero-photo').alt = Lab.L(ui.photoAlt);
      $('#hf-desk-photo').alt = Lab.L(ui.photoAlt);
      $('#hf-news-photo').alt = Lab.L(ui.newsAlt);
      $('#hf-evidence-chain').setAttribute('aria-label', Lab.L(ui.chain));
      const footerStandard = $('.lab-footer > p');
      if (footerStandard) write(footerStandard, ui.curriculum);
      write($('#hf-line-a'), smokeLine);
      write($('#hf-line-b'), peopleLine);
      renderFrame(playing);
      renderDesk();
      renderComparison();
      renderQuizCompletion();
    });
    registerReadAloud();
  });
})();
