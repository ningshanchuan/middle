(() => {
  'use strict';

  const pair = (en, zh) => ({en, zh});
  const byId = id => document.getElementById(id);
  const setText = (node, text) => { node.textContent = Lab.L(text); };
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  const records = {
    handoff: {
      caption: pair('Four notices went east. In a separate handoff, two headed west.', '四件公文向东交出。另一次交接中，两件公文向西送入。'),
      a: {
        original: '出东板檄四……悬泉厩御放付鱼离卒憙。',
        gloss: pair('Fang, a driver at Xuanquan, handed four eastbound notices to Xi, a courier from Yuli.', '悬泉置的车夫放把四件向东递送的公文交给鱼离置的邮卒憙。')
      },
      b: {
        original: '入西板檄二……县（悬）泉置佐宪受鱼离置佐敦卿。',
        gloss: pair('Xian, an assistant at Xuanquan, took two westbound notices from Dunqing, an assistant at Yuli.', '悬泉置的佐吏宪从鱼离置的佐吏敦卿手中接过两件向西递送的公文。')
      }
    },
    date: {
      caption: pair('The dates place Slip A first. The boxes mark characters that we cannot read.', '从日期看，简 A 更早。方框表示缺失或无法辨认的字。'),
      a: {
        original: '建平五年□□辛未日下夕时。',
        gloss: pair('After dark on the xinwei day of Jianping year five, about 2 BCE. The month is unreadable.', '建平五年（约公元前 2 年）辛未日入夜后。月份无法辨认。')
      },
      b: {
        original: '元始四年四月戊午。',
        gloss: pair('The wuwu day of the fourth month in Yuanshi year four, 4 CE.', '元始四年（公元 4 年）第四个月的戊午日。')
      }
    },
    destination: {
      caption: pair('An address tells us where a notice was meant to go. The handoff tells us who took it.', '去向写的是公文要送到哪里。交接写的是谁接过了公文。'),
      a: {
        original: '一诣督邮，一诣广至，一诣冥安，一诣渊泉。',
        gloss: pair('One notice was for a supervising official. Three went out for Guangzhi, Ming’an and Yuanquan, one for each place.', '一件送交督邮。其余三件分别发往广至、冥安和渊泉。')
      },
      b: {
        original: '一诣乐掾治所、一诣府。',
        gloss: pair('One notice was addressed to an official’s office. The other was for a government office.', '一件发给乐掾的办事处，另一件发往官府。')
      }
    }
  };
  const words = {
    flipToScene: pair('Turn to the model', '翻到交接模型'),
    flipToPhoto: pair('Back to the photo', '翻回木简照片'),
    split: pair('Separate the halves', '分开两半'),
    join: pair('Fit the halves together', '把两半合起来'),
    readA: pair('Read Slip A’s gloss aloud', '朗读简 A 的白话释读'),
    readB: pair('Read Slip B’s gloss aloud', '朗读简 B 的白话释读'),
    audioUnavailable: pair('Read-aloud audio is unavailable. The gloss is still on the card.', '暂时无法播放朗读。卡片上仍可查看白话释读。'),
    video: pair('CCTV segment on finding Xuanquan Posthouse', '央视节目：发现悬泉置遗址')
  };
  const mapText = {
    a: {
      title: pair('Slip A · Xuanquan to Yuli', '简 A · 悬泉置交给鱼离置'),
      note: pair('The eastbound arrow marks the handoff from Fang to Xi, a courier from Yuli. Select “Inspect the Guangzhi gap” to see where the notices may have gone next.', '向东的箭头标出车夫放把公文交给鱼离置邮卒憙的这次交接。点“查看广至路段”，看公文后来可能怎么走。')
    },
    b: {
      title: pair('Slip B · Yuli to Xuanquan', '简 B · 鱼离置交给悬泉置'),
      note: pair('The arrow points west this time. Xian took two notices from Dunqing of Yuli. This was a different trip.', '这次箭头朝西。宪从鱼离置的敦卿手中接过两件公文。这是另一次传递。')
    },
    gap: {
      title: pair('Slip A · The gap after Yuli', '简 A · 鱼离之后的路段'),
      note: pair('The dashed line leads toward Guangzhi, a destination named in Slip A. The solid arrow records a handoff. Arrival at Guangzhi would need more evidence.', '虚线通向简 A 写明的目的地广至。实线箭头标出有记录的交接。要确认公文到了广至，还需要其他证据。')
    }
  };

  const quiz = [
    {
      q: pair('What kind of evidence is an excavated Han wooden slip?', '出土的汉代木简属于哪一种证据？'),
      options: [pair('An artifact from the period', '当时留下的实物'), pair('A modern route model', '现代制作的路线模型'), pair('A museum display label', '博物馆的展签')],
      answer: 0,
      explain: pair('The wooden slip and its writing survive from the period. A modern gloss helps us read it.', '木简及其文字是当时留下的。今天的白话释读能帮助我们理解简文。')
    },
    {
      q: pair('What did Fang do in Slip A?', '根据简 A，车夫放做了什么？'),
      options: [pair('Received two notices from Yuli', '从鱼离置收下两件公文'), pair('Handed four notices to a Yuli courier', '把四件公文交给鱼离置的邮卒'), pair('Signed for a delivery at Guangzhi', '在广至签收公文')],
      answer: 1,
      explain: pair('Fang handed over the four notices. Xi, the courier from Yuli, received them.', '放交出四件公文，鱼离置的邮卒憙接过了公文。')
    },
    {
      q: pair('Which detail is missing from the date on Slip A?', '简 A 的日期缺了哪项信息？'),
      options: [pair('The day name', '干支日名'), pair('The era year', '年号和年次'), pair('The month', '月份')],
      answer: 2,
      explain: pair('We can read the era year and day name. The boxes in the transcription mark the unreadable month.', '简上能读出年号、年次和干支日名。释文里的方框标出无法辨认的月份。')
    },
    {
      q: pair('Both slips name the same stations. Which details show separate trips?', '两枚简写到了相同的驿站。哪些线索说明这是两次传递？'),
      options: [pair('Different dates, directions and destinations', '日期、方向和去向不同'), pair('Both were found near Dunhuang', '都在敦煌附近出土'), pair('Both were written on wood', '都写在木片上')],
      answer: 0,
      explain: pair('One handoff went east and the other west. The dates and destinations also differ.', '一次交接向东，另一次向西，日期和去向也都不同。')
    },
    {
      q: pair('What did a relay station help couriers do?', '驿站怎样帮助邮人传递公文？'),
      options: [pair('Date an excavated slip', '判断出土木简的年代'), pair('Pass mail to the next courier', '把文书交给下一位邮人'), pair('Decide what a notice should say', '决定公文的内容')],
      answer: 1,
      explain: pair('A relay spreads the journey across several couriers. A station is a place to exchange mail or arrange supplies.', '接力把全程分给多位邮人。驿站可以交接文书，也可以提供补给。')
    },
    {
      q: pair('What does the dashed line for Slip A show?', '地图上简 A 的虚线表示什么？'),
      options: [pair('Another confirmed handoff', '另一次已证实的交接'), pair('The place the slip was excavated', '木简的出土地点'), pair('A possible leg toward Guangzhi', '可能通往广至的一段路')],
      answer: 2,
      explain: pair('Slip A gives Guangzhi as a destination. An arrival record could help confirm that leg.', '简 A 写了目的地广至。到站记录可以帮助证实这段路。')
    },
    {
      q: pair('Which find would best support a claim that the notice reached Guangzhi?', '哪项新发现最能支持公文已到广至这一说法？'),
      options: [pair('A Guangzhi receipt with matching details', '广至的一份签收记录，信息与简文相符'), pair('A map showing a road to Guangzhi', '一张画着通往广至道路的地图'), pair('An unrelated slip from the same site', '同一处遗址出土的一枚无关木简')],
      answer: 0,
      explain: pair('A receipt that fits the date, recipient and document details links the handoff with an arrival.', '如果签收记录的日期、收件人和文书特征都对得上，就能把交接和到站联系起来。')
    },
    {
      q: pair('Which statement can a handoff log like Slip A support on its own?', '只凭简 A 这样的交接记录，可以说明什么？'),
      options: [pair('The exact wording of the notices', '公文的确切内容'), pair('Who handed over the notices at that step', '这次由谁交出公文'), pair('How long every delivery took', '每次传递花了多长时间')],
      answer: 1,
      explain: pair('A handoff log names the people involved. The wording and total travel time require other records.', '交接记录写下经手人的名字。公文正文和全程用时需要查找其他资料。')
    }
  ];

  function whenVisible(node, action) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      action();
    }, {threshold: .2});
    observer.observe(node);
  }

  function setupVitrine() {
    const vitrine = byId('vitrine');
    const photo = vitrine.querySelector('.relay-photo');
    const model = vitrine.querySelector('.relay-scene');
    const turn = byId('turn-slip');
    const split = byId('split-slip');
    let scene = false;
    let separated = false;
    let timer;
    const observer = new IntersectionObserver(([entry]) => {
      clearTimeout(timer);
      if (!entry.isIntersecting || motion.matches) return;
      timer = setTimeout(() => {
        if (motion.matches || document.hidden || vitrine.contains(document.activeElement)) return;
        observer.disconnect();
        scene = true;
        separated = true;
        render();
      }, 1400);
    }, {threshold: .2});

    function render() {
      vitrine.dataset.face = scene ? 'scene' : 'photo';
      vitrine.toggleAttribute('data-separated', separated);
      photo.inert = scene;
      model.inert = !scene;
      photo.setAttribute('aria-hidden', String(scene));
      model.setAttribute('aria-hidden', String(!scene));
      split.hidden = !scene;
      setText(turn, scene ? words.flipToPhoto : words.flipToScene);
      setText(split, separated ? words.join : words.split);
    }

    turn.addEventListener('click', () => {
      observer.disconnect();
      clearTimeout(timer);
      scene = !scene;
      separated = false;
      render();
    });
    split.addEventListener('click', () => {
      separated = !separated;
      render();
    });
    observer.observe(vitrine);
    Lab.onLang(render);
  }

  function setupDesk() {
    const tray = byId('clue-tags');
    const grid = byId('records-grid');
    const status = byId('desk-status');
    const audioStatus = byId('relay-audio-status');
    const tags = [...tray.querySelectorAll('button')];
    const slips = Object.fromEntries(['a', 'b'].map(id => {
      const article = byId(`record-${id}`);
      return [id, {
        original: article.querySelector('.relay-original'),
        gloss: article.querySelector('.relay-gloss'),
        audio: article.querySelector('.relay-audio')
      }];
    }));
    let active = 'handoff';
    let drag;
    let suppressClick;
    let readRequest = 0;

    function render() {
      const field = records[active];
      readRequest++;
      audioStatus.textContent = '';
      setText(status, field.caption);
      for (const [id, {original, gloss, audio}] of Object.entries(slips)) {
        original.textContent = field[id].original;
        setText(gloss, field[id].gloss);
        original.dataset.readPara = JSON.stringify([field[id].original]);
        gloss.dataset.readPara = JSON.stringify([Lab.L(field[id].gloss)]);
        const label = Lab.L(id === 'a' ? words.readA : words.readB);
        audio.setAttribute('aria-label', label);
        audio.title = label;
      }
      for (const tag of tags) tag.setAttribute('aria-pressed', String(tag.dataset.field === active));
    }

    function choose(field) {
      if (active === field) return;
      active = field;
      render();
      if (!motion.matches) grid.animate([{opacity: .7}, {opacity: 1}], {duration: 200, easing: 'ease-out'});
    }

    for (const [id, {audio}] of Object.entries(slips)) {
      audio.addEventListener('click', () => {
        const request = ++readRequest;
        audioStatus.textContent = '';
        Lab.speak(Lab.L(records[active][id].gloss), {
          onend: ok => {
            if (!ok && request === readRequest) setText(audioStatus, words.audioUnavailable);
          }
        });
      });
    }

    function positionGhost() {
      drag.ghost.style.left = `${drag.x}px`;
      drag.ghost.style.top = `${drag.y}px`;
      const target = document.elementFromPoint(drag.x, drag.y)?.closest('.relay-paper');
      if (drag.target !== target) {
        drag.target?.classList.remove('is-over');
        target?.classList.add('is-over');
        drag.target = target;
      }
    }

    function scrollWhileDragging() {
      const top = 96;
      const bottom = innerHeight - 58;
      const delta = drag.y < top ? (drag.y - top) / 4 : Math.max(0, drag.y - bottom) / 4;
      if (delta) {
        window.scrollBy({top: Math.max(-12, Math.min(12, delta)), behavior: 'instant'});
        positionGhost();
      }
      drag.frame = requestAnimationFrame(scrollWhileDragging);
    }

    function updateDrag(event) {
      if (drag?.id !== event.pointerId) return;
      drag.x = event.clientX;
      drag.y = event.clientY;
      if (!drag.ghost && Math.hypot(drag.x - drag.startX, drag.y - drag.startY) > 8) {
        drag.ghost = document.createElement('div');
        drag.ghost.className = 'relay-tag relay-ghost';
        drag.ghost.setAttribute('aria-hidden', 'true');
        drag.ghost.textContent = drag.tag.textContent;
        document.body.append(drag.ghost);
        drag.frame = requestAnimationFrame(scrollWhileDragging);
      }
      if (drag.ghost) positionGhost();
    }

    function finishDrag(event) {
      if (drag?.id !== event.pointerId) return;
      cancelAnimationFrame(drag.frame);
      if (drag.ghost && event.type === 'pointerup') {
        updateDrag(event);
        suppressClick = drag.tag;
        if (drag.target) choose(drag.tag.dataset.field);
      }
      drag.target?.classList.remove('is-over');
      drag.ghost?.remove();
      drag = null;
    }

    for (const tag of tags) {
      tag.addEventListener('click', event => {
        if (event.detail && suppressClick === tag) {
          suppressClick = null;
          return;
        }
        choose(tag.dataset.field);
      });
      tag.addEventListener('pointerdown', event => {
        if (!event.isPrimary || event.button !== 0) return;
        suppressClick = null;
        drag = {id: event.pointerId, tag, startX: event.clientX, startY: event.clientY};
        tag.setPointerCapture(event.pointerId);
      });
      tag.addEventListener('pointermove', updateDrag);
      for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) tag.addEventListener(event, finishDrag);
    }
    Lab.onLang(render);
  }

  function setupMap() {
    const map = byId('route-map');
    const controls = {a: byId('map-a'), b: byId('map-b'), gap: byId('inspect-gap')};
    let selected = 'a';
    let gapOpen = false;

    function render() {
      const mode = gapOpen ? 'gap' : selected;
      map.dataset.mode = mode;
      for (const [key, button] of Object.entries(controls)) button.setAttribute('aria-pressed', String(mode === key));
      setText(byId('map-title'), mapText[mode].title);
      setText(byId('map-note'), mapText[mode].note);
    }

    for (const id of ['a', 'b']) {
      controls[id].addEventListener('click', () => {
        selected = id;
        gapOpen = false;
        render();
      });
    }
    controls.gap.addEventListener('click', () => {
      gapOpen = !gapOpen;
      render();
    });
    whenVisible(map, () => { map.dataset.open = ''; });
    Lab.onLang(render);
  }

  function setupFilm() {
    const zoom = byId('seal-zoom');
    const photo = byId('seal-photo');
    const play = byId('play-film');
    const player = byId('film-player');
    const frame = byId('film-frame');
    const close = byId('close-film');
    zoom.addEventListener('click', () => {
      zoom.setAttribute('aria-pressed', String(photo.toggleAttribute('data-zoom')));
    });
    play.addEventListener('click', () => {
      if (player.hidden) {
        const embed = document.createElement('iframe');
        const language = Lab.lang === 'zh' ? 'zh-CN' : 'en';
        embed.src = `https://www.youtube-nocookie.com/embed/wtQTFs5AYdc?start=563&autoplay=1&hl=${language}`;
        embed.title = Lab.L(words.video);
        embed.referrerPolicy = 'strict-origin-when-cross-origin';
        embed.allow = 'autoplay; encrypted-media; picture-in-picture';
        embed.allowFullscreen = true;
        frame.append(embed);
        player.hidden = false;
        play.setAttribute('aria-expanded', 'true');
      }
      close.focus();
    });
    close.addEventListener('click', () => {
      frame.replaceChildren();
      player.hidden = true;
      play.setAttribute('aria-expanded', 'false');
      play.focus();
    });
    Lab.onLang(() => {
      if (frame.firstElementChild) frame.firstElementChild.title = Lab.L(words.video);
    });
  }

  function clipRows(texts) {
    return texts.flatMap(text => ['en', 'zh'].flatMap(lang => text[lang]
      ? Lab.paragraphClips(text[lang], lang).map(clip => [clip, lang])
      : []));
  }

  function registerReadAloud() {
    const staticText = [...document.querySelectorAll(':is(main, #exhibit) :is([data-zh], [data-zh-html])')]
      .map(node => pair(node.dataset.en || node.textContent.trim(), node.dataset.zh || node.dataset.zhHtml.replace(/<[^>]+>/g, '')));
    const fieldText = Object.values(records).flatMap(({caption, a, b}) =>
      [caption, a.gloss, b.gloss, {zh: a.original}, {zh: b.original}]);
    const mapRows = Object.values(mapText).flatMap(({title, note}) => [title, note]);
    const {right, wrong, nextQ, again, done, q} = Lab.UI;
    const quizText = quiz.flatMap(item => [item.q, ...item.options, item.explain,
      pair(wrong.en + item.options[item.answer].en, wrong.zh + item.options[item.answer].zh)]);
    const progress = Array.from({length: quiz.length}, (_, index) => pair(
      q.en.replace('{n}', index + 1).replace('{t}', quiz.length),
      q.zh.replace('{n}', index + 1).replace('{t}', quiz.length)));
    const scores = Array.from({length: quiz.length + 1}, (_, score) => pair(
      done.en.replace('{s}', score).replace('{t}', quiz.length),
      done.zh.replace('{s}', score).replace('{t}', quiz.length)));
    Lab.readAll(() => clipRows([...staticText, ...Object.values(words), ...fieldText, ...mapRows, right, nextQ, again]));
    Lab.registerPool(() => clipRows([...quizText, ...progress, ...scores]));
  }

  function setupQuiz() {
    const host = byId('relay-quiz');
    Lab.quiz(host, quiz, {count: quiz.length});
    const question = host.querySelector('.qtext');
    const feedback = host.querySelector('.feedback');
    const explanation = host.querySelector('.explain');
    const next = host.querySelector('.qnext');
    question.tabIndex = -1;
    feedback.setAttribute('role', 'status');
    feedback.setAttribute('aria-atomic', 'true');
    explanation.id = 'relay-quiz-explanation';
    next.setAttribute('aria-describedby', explanation.id);
    host.addEventListener('click', event => {
      if (event.target.closest('.opt')) next.focus();
      if (event.target === next) question.focus();
    });
  }

  Lab.ready(() => {
    registerReadAloud();
    setupVitrine();
    setupDesk();
    setupMap();
    setupFilm();
    setupQuiz();
    const labels = [...document.querySelectorAll('.relay-page [data-alt-zh], .relay-page [data-aria-zh]')].map(node => {
      const attribute = node.hasAttribute('data-alt-zh') ? 'alt' : 'aria-label';
      return {node, attribute, name: pair(node.getAttribute(attribute), node.dataset.altZh || node.dataset.ariaZh)};
    });
    const title = pair('Han Dynasty Mail in the Xuanquan Slips', '悬泉汉简里的公文交接');
    const navControls = [
      [document.querySelector('.lab-nav .lab-theme'), Lab.UI.theme],
      [document.querySelector('.lab-nav .lab-voice'), pair('Read-aloud voice', '朗读声音')]
    ];
    Lab.onLang(() => {
      document.title = `${Lab.L(title)} · ${Lab.L(Lab.UI.home)}`;
      for (const {node, attribute, name} of labels) node.setAttribute(attribute, Lab.L(name));
      document.querySelector('.lab-nav .home')?.setAttribute('aria-label', Lab.L(Lab.UI.home));
      document.querySelector('.lab-nav .crumb a')?.setAttribute('aria-label', Lab.L(Lab.subject));
      for (const [control, name] of navControls) {
        if (!control) continue;
        control.title = Lab.L(name);
        control.setAttribute('aria-label', control.title);
      }
    });
  });
})();
