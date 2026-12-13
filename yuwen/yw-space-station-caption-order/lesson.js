(() => {
  'use strict';

  const B = (en, zh) => ({ en, zh });
  const languages = ['en', 'zh'];
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const L = text => Lab.L(text);
  const show = (element, text) => { element.textContent = L(text); };
  const pressed = (button, value) => button.setAttribute('aria-pressed', String(value));

  const steps = {
    lead: {
      scene: 'entry', time: '18:48',
      role: B('Headline', '标题'),
      text: B('The headline highlights the crew’s first entry into the Chinese space station.', '标题突出航天员首次进入中国空间站。')
    },
    launch: {
      scene: 'launch', time: '09:22',
      role: B('Paragraph 1 · Launch', '第 1 段 · 发射'),
      text: B('A rocket lifted off from Jiuquan carrying Shenzhou-12 and its crew of three.', '火箭从酒泉升空，搭载神舟十二号飞船和三名航天员。')
    },
    dock: {
      scene: 'dock', time: '15:54',
      role: B('Paragraph 1 · Docking', '第 1 段 · 对接'),
      text: B('Shenzhou-12 connected to the forward port of the Tianhe core module.', '神舟十二号飞船与天和核心舱前端的接口相连。')
    },
    entry: {
      scene: 'entry', time: '18:48',
      role: B('Paragraph 2 · Entry', '第 2 段 · 进舱'),
      text: B('After opening the hatches, Nie Haisheng, Liu Boming, and Tang Hongbo entered Tianhe in turn.', '舱门打开后，聂海胜、刘伯明、汤洪波依次进入天和。')
    }
  };

  const orders = {
    print: {
      steps: ['lead', 'launch', 'dock', 'entry'],
      note: B('The page puts entry in the headline. The two body paragraphs then follow the clock.', '版面先用标题突出进舱。正文前两段再按时间顺序交代经过。')
    },
    event: {
      steps: ['launch', 'dock', 'entry'],
      note: B('In event order, launch comes first. Entry follows docking by 2 hours and 54 minutes.', '按事件顺序，发射在最前。对接完成 2 小时 54 分后，航天员进舱。')
    }
  };

  const captions = {
    dock: {
      excerpt: B('“successfully docked at Tianhe’s forward port”', '“成功对接于天和核心舱前向端口”'),
      detail: B('Look for the small ring where Shenzhou-12 meets Tianhe’s forward port.', '小圆环标出神舟十二号与天和前向端口的连接处。'),
      match: B('“Docked” names the action. “Forward port” tells you where the spacecraft joined.', '“对接”写的是飞船相连。“前向端口”指明了连接处。'),
      mismatch: B('This line describes the crew crossing the hatch. The drawing shows two spacecraft joining.', '这句话写航天员穿过舱门。示意图画的是两艘航天器相连。')
    },
    entry: {
      excerpt: B('“entered the Tianhe core module one by one”', '“先后进入天和核心舱”'),
      detail: B('The round opening is the hatch into Tianhe.', '圆形舱门通向天和核心舱。'),
      match: B('“Entered” describes the astronaut crossing the hatch.', '“进入”对应航天员穿过舱门的动作。'),
      mismatch: B('This line describes two spacecraft joining. The drawing shows an astronaut crossing the hatch.', '这句话写两艘航天器相连。示意图画的是航天员穿过舱门。')
    }
  };

  const copy = {
    play: B('Play', '播放'),
    pause: B('Pause', '暂停'),
    unlinked: B('No excerpt attached.', '尚未关联原文。'),
    attachHint: B('Select an excerpt to see it under this scene.', '选一句原文，放到这幅图下。'),
    launchDetail: B('The rocket lifts off from the Jiuquan Satellite Launch Center.', '火箭从酒泉卫星发射中心升空。'),
    launchHint: B('Choose docking or cabin entry to compare the two excerpts.', '选对接或进舱，再比较两句摘录。'),
    launchDock: B('This line describes docking. The drawing shows the launch from Jiuquan.', '这句话写的是对接。示意图画的是火箭从酒泉发射。'),
    launchEntry: B('This line describes cabin entry. The drawing shows the launch from Jiuquan.', '这句话写的是进舱。示意图画的是火箭从酒泉发射。')
  };

  const fields = {
    time: [
      {
        label: B('Later that day', '当天稍后'),
        phrase: B('Later that day,', '当天稍后，'),
        note: B('“Later” depends on another event. The caption may be read on its own.', '“稍后”要参照前文。单看图注时，读者很难确定时间。')
      },
      {
        label: B('June 17 · 15:54 Beijing time', '6 月 17 日 · 北京时间 15:54'),
        phrase: B('At 15:54 Beijing time on June 17, 2021,', '北京时间 2021 年 6 月 17 日 15:54，'),
        note: B('15:54 is the recorded docking time. The entry notice gives 18:48.', '15:54 是对接时刻。进舱通报记的是 18:48。')
      },
      {
        label: B('June 17 · 18:48 Beijing time', '6 月 17 日 · 北京时间 18:48'),
        phrase: B('At 18:48 Beijing time on June 17, 2021,', '北京时间 2021 年 6 月 17 日 18:48，'),
        note: B('The entry notice gives June 17 at 18:48 Beijing time.', '进舱通报写的是 6 月 17 日北京时间 18:48。')
      }
    ],
    action: [
      {
        label: B('The crew arrived', '航天员到了'),
        phrase: B('the crew arrived.', '航天员到了。'),
        note: B('“Arrived” could mean docking or entering. Name the action visible at the hatch.', '“到了”说不清是对接还是进舱。写出舱门处的动作。')
      },
      {
        label: B('Shenzhou-12 docked', '神舟十二号完成对接'),
        phrase: B('Shenzhou-12 docked with Tianhe.', '神舟十二号飞船与天和核心舱完成对接。'),
        note: B('Docking joins two spacecraft. This picture shows a person crossing a hatch.', '对接是两艘航天器相连。画面里是航天员穿过舱门。')
      },
      {
        label: B('The Shenzhou-12 crew entered Tianhe', '神舟十二号航天员进入天和'),
        phrase: B('the Shenzhou-12 crew entered Tianhe.', '神舟十二号航天员进入天和核心舱。'),
        note: B('“Entered Tianhe” identifies the action shown at the hatch.', '“进入天和核心舱”说清了画面中的动作。')
      }
    ],
    source: [
      {
        label: B('Unnamed source', '未注明出处'),
        phrase: B('Source unnamed.', '资料来源未注明。'),
        note: B('Name a record that lets a reader verify the entry time.', '注明读者可以用来核对进舱时刻的资料。')
      },
      {
        label: B('Docking record', '对接通报'),
        phrase: B('Source: China Manned Space docking record.', '资料来源：中国载人航天对接通报。'),
        note: B('The docking record gives the docking time. Find the separate entry notice.', '对接通报给出的是对接时刻。进舱时刻见另一则通报。')
      },
      {
        label: B('Entry record', '进舱通报'),
        phrase: B('Source: China Manned Space entry record.', '资料来源：中国载人航天进舱通报。'),
        note: B('This source records both the crew’s entry and its time.', '这则通报写明了进舱动作和发生时刻。')
      },
      {
        label: B('People’s Daily report', '《人民日报》原刊'),
        phrase: B('Source: People’s Daily, June 18, 2021.', '资料来源：2021 年 6 月 18 日《人民日报》。'),
        note: B('Paragraph two also records the crew’s entry at 18:48.', '原刊第二段也写明了航天员在 18:48 进舱。')
      }
    ]
  };

  const quiz = [
    {
      q: B('Which event does the headline highlight?', '标题突出了哪件事？'),
      options: [B('The launch from Jiuquan', '飞船从酒泉发射'), B('The first crew entering the space station', '首批航天员进入空间站'), B('A spacewalk during the stay', '驻留期间开展出舱活动')],
      answer: 1, explain: B('The headline highlights entry. The first paragraph opens with the earlier launch.', '标题突出进舱。正文第一段先写更早发生的发射。')
    },
    {
      q: B('In which order did the three events happen?', '这三件事实际发生的顺序是什么？'),
      options: [B('Entry, launch, docking', '进舱、发射、对接'), B('Launch, entry, docking', '发射、进舱、对接'), B('Launch, docking, entry', '发射、对接、进舱')],
      answer: 2, explain: B('The events occurred at 09:22, 15:54, and 18:48, all in Beijing time.', '按北京时间，发射在 09:22，对接在 15:54，进舱在 18:48。')
    },
    {
      q: B('What does “docked at Tianhe’s forward port” describe?', '“对接于天和核心舱前向端口”写的是什么？'),
      options: [B('The spacecraft joined Tianhe at the front', '飞船与天和前端的接口相连'), B('The crew walked around inside Tianhe', '航天员在天和舱内活动'), B('The crew left Jiuquan in the morning', '航天员上午离开酒泉')],
      answer: 0, explain: B('Docking is a connection between spacecraft. The crew crossed the hatch later.', '对接是航天器之间的连接。航天员随后才穿过舱门。')
    },
    {
      q: B('Which source supports 18:48 as the time of cabin entry?', '哪项资料可用来核实 18:48 是进舱时刻？'),
      options: [B('The release about launch', '发射通报'), B('The entry notice from China Manned Space', '中国载人航天进舱通报'), B('The rendering of the August configuration', '8 月的空间站构型图')],
      answer: 1, explain: B('The entry notice records the crew entering Tianhe at 18:48 Beijing time.', '通报写明，航天员于北京时间 18:48 进入天和。')
    },
    {
      q: B('Which date describes when the newspaper ran the story?', '哪项日期是报纸刊登消息的日期？'),
      options: [B('June 17, 2021', '2021 年 6 月 17 日'), B('August 2021', '2021 年 8 月'), B('June 18, 2021', '2021 年 6 月 18 日')],
      answer: 2, explain: B('The crew entered on June 17. The report ran in the June 18 edition.', '航天员在 6 月 17 日进舱。消息刊登在 6 月 18 日的报纸上。')
    },
    {
      q: B('What can the report’s second photo help a reader identify?', '原刊第二张照片能帮助读者看清什么？'),
      options: [B('The astronauts saluting inside Tianhe', '航天员在天和舱内敬礼'), B('The exact moment docking was complete', '飞船完成对接的确切时刻'), B('The order in which the crew crossed the hatch', '航天员穿过舱门的先后顺序')],
      answer: 0, explain: B('The photo shows the salute. The entry notice records when the crew went through the hatch.', '照片拍到的是敬礼。进舱时刻可查进舱通报。')
    },
    {
      q: B('Which change makes “Later that day” clearest under the entry picture?', '进舱图注里的“当天稍后”改成哪一项最清楚？'),
      options: [B('After a while', '过了一会儿'), B('June 17, 2021, at 18:48 Beijing time', '北京时间 2021 年 6 月 17 日 18:48'), B('As the report says', '正如报道所说')],
      answer: 1, explain: B('The date, time, and time zone are clear even when the picture appears on its own.', '即使单独看到图片，读者也能确定日期、时刻和时区。')
    }
  ];

  const sceneMotion = {
    dock: [
      ['.docking-ship', [{ transform: 'translateX(-42px)' }, { transform: 'translateX(0)' }], 1900],
      ['.docking-ring', [{ opacity: 0 }, { opacity: 0, offset: .74 }, { opacity: 1, offset: .9 }, { opacity: .8 }], 1900]
    ],
    entry: [
      ['.entry-person', [
        { transform: 'translate(3px, -21px) rotate(-22deg) scale(.68)', opacity: .8 },
        { transform: 'translate(0) rotate(-13deg) scale(1)', opacity: 1 }
      ], 2300]
    ],
    launch: [
      ['.launch-rocket', [{ transform: 'translateY(66px)' }, { transform: 'translateY(0)' }], 2100]
    ]
  };
  const examples = () => ({ dock: 'dock', entry: 'entry' });
  const captionSentence = (time, action, lang) => time[lang] + (lang === 'zh' ? '' : ' ') + action[lang];

  Lab.ready(() => {
    const theater = $('#theater');
    const stageButtons = all('[data-frame]');
    const orderButtons = all('[data-order]');
    const stepButtons = all('[data-step]');
    const pictureButtons = all('[data-picture]');
    const excerptButtons = all('[data-excerpt]');
    const fieldsByName = Object.keys(fields).map(name => ({
      options: fields[name], select: $(`#edit-${name}`), note: $(`#${name}-note`)
    }));

    let order = 'print';
    let step = 'lead';
    let attached = examples();
    let beat = null;
    let theaterVisible = true;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const play = $('#station-play');
    const clearExcerpt = $('#clear-evidence');

    function renderEvidence() {
      const picture = steps[step].scene;
      const excerpt = attached[picture];
      const scene = captions[picture];
      $('#evidence-art').setAttribute('href', `#${picture}-art`);
      pictureButtons.forEach(button => pressed(button, button.dataset.picture === picture));
      excerptButtons.forEach(button => pressed(button, button.dataset.excerpt === excerpt));
      show($('#evidence-figure-caption'), scene?.detail || copy.launchDetail);
      show($('#attached-quote'), excerpt ? captions[excerpt].excerpt : copy.unlinked);
      const note = excerpt
        ? scene?.[excerpt === picture ? 'match' : 'mismatch'] || copy[excerpt === 'dock' ? 'launchDock' : 'launchEntry']
        : scene ? copy.attachHint : copy.launchHint;
      show($('#evidence-feedback'), note);
      clearExcerpt.disabled = !excerpt;
    }

    function renderTransport() {
      const playing = beat?.timer != null;
      show($('#play-label'), playing ? copy.pause : copy.play);
      $('#play-icon').textContent = playing ? 'Ⅱ' : '▶';
    }

    function renderReplay() {
      const current = steps[step];
      theater.dataset.scene = current.scene;
      $('.launch-frame').hidden = current.scene !== 'launch';
      const dockFrame = $('[data-frame="dock"]');
      if (current.scene === 'launch' && document.activeElement === dockFrame) {
        $('[data-step="launch"]').focus({ preventScroll: true });
      }
      dockFrame.hidden = current.scene === 'launch';
      stageButtons.forEach(button => pressed(button, button.dataset.frame === current.scene));
      orderButtons.forEach(button => pressed(button, button.dataset.order === order));
      stepButtons.forEach(button => {
        button.parentElement.hidden = !orders[order].steps.includes(button.dataset.step);
        if (button.dataset.step === step) button.setAttribute('aria-current', 'step');
        else button.removeAttribute('aria-current');
      });
      show($('#step-role'), current.role);
      show($('#step-text'), current.text);
      show($('#order-note'), orders[order].note);
    }

    function endBeat() {
      if (!beat) return;
      clearTimeout(beat.timer);
      beat.animations.forEach(animation => animation.cancel());
      beat = null;
    }

    function resumeBeat() {
      if (!beat || beat.timer != null) return;
      beat.animations.forEach(animation => animation.play());
      beat.started = performance.now();
      beat.timer = setTimeout(() => {
        const sequence = orders[order].steps;
        const next = beat.sequence && sequence[sequence.indexOf(step) + 1];
        if (next) setStep(next, { sequence: true });
        else {
          endBeat();
          renderTransport();
        }
      }, beat.remaining);
      renderTransport();
    }

    function pauseBeat() {
      if (beat?.timer == null) return;
      clearTimeout(beat.timer);
      beat.timer = null;
      beat.remaining = Math.max(0, beat.remaining - (performance.now() - beat.started));
      beat.animations.forEach(animation => animation.pause());
      renderTransport();
    }

    function setStep(id, { sequence = false, animate = true, announce = false } = {}) {
      endBeat();
      step = id;
      const current = steps[step];
      renderReplay();
      renderEvidence();
      const motion = animate && theaterVisible && !document.hidden && !reducedMotion.matches
        ? sceneMotion[current.scene] : [];
      if (motion.length || sequence) {
        beat = {
          sequence,
          remaining: sequence ? 4300 : Math.max(...motion.map(([, , duration]) => duration)),
          timer: null,
          animations: motion.map(([selector, keyframes, duration]) =>
            $(selector).animate(keyframes, { duration, easing: 'cubic-bezier(.24,.63,.36,1)', fill: 'both' }))
        };
        resumeBeat();
      }
      renderTransport();
      if (announce) $('#station-announcement').textContent = `${L(current.role)}. ${current.time}. ${L(current.text)}`;
    }

    stageButtons.forEach(button => button.addEventListener('click', () => setStep(button.dataset.frame, { announce: true })));
    pictureButtons.forEach(button => button.addEventListener('click', () => setStep(button.dataset.picture, { animate: false })));
    stepButtons.forEach(button => button.addEventListener('click', () => setStep(button.dataset.step, { announce: true })));
    orderButtons.forEach(button => button.addEventListener('click', () => {
      if (order === button.dataset.order) return;
      order = button.dataset.order;
      setStep(orders[order].steps[0], { announce: true });
    }));
    play.addEventListener('click', () => {
      if (beat?.timer != null) pauseBeat();
      else if (beat) resumeBeat();
      else {
        const sequence = orders[order].steps;
        setStep(step === sequence.at(-1) ? sequence[0] : step, { sequence: true });
      }
    });
    $('#station-replay').addEventListener('click', () => {
      setStep(orders[order].steps[0], { sequence: true });
    });
    $('#station-reset').addEventListener('click', () => {
      order = 'print';
      attached = examples();
      setStep('lead', { animate: false, announce: true });
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) pauseBeat(); });
    new IntersectionObserver(([entry]) => {
      theaterVisible = entry.isIntersecting;
      if (!theaterVisible) pauseBeat();
    }).observe(theater);
    reducedMotion.addEventListener('change', () => {
      if (!reducedMotion.matches || !beat) return;
      beat.animations.forEach(animation => animation.cancel());
      beat.animations = [];
      if (!beat.sequence) endBeat();
      renderTransport();
    });

    $('#read-step').addEventListener('click', () => Lab.speak(L(steps[step].text)));
    excerptButtons.forEach(button => button.addEventListener('click', () => {
      pauseBeat();
      attached[steps[step].scene] = button.dataset.excerpt;
      renderEvidence();
    }));
    clearExcerpt.addEventListener('click', () => {
      pauseBeat();
      const scene = steps[step].scene;
      excerptButtons.find(button => button.dataset.excerpt === attached[scene])?.focus({ preventScroll: true });
      delete attached[scene];
      renderEvidence();
    });
    $('#reset-evidence').addEventListener('click', () => {
      pauseBeat();
      attached = examples();
      if (step === 'launch') setStep('entry', { animate: false });
      else renderEvidence();
    });

    function renderCaption() {
      const parts = fieldsByName.map(({ options, select, note }) => {
        const part = options[select.selectedIndex];
        show(note, part.note);
        return part.phrase;
      });
      $('#caption-preview').textContent = captionSentence(parts[0], parts[1], Lab.lang);
      show($('#caption-source'), parts[2]);
    }

    function renderCaptionOptions() {
      fieldsByName.forEach(({ options, select }) => {
        const index = Math.max(0, select.selectedIndex);
        select.replaceChildren(...options.map(option => new Option(L(option.label))));
        select.selectedIndex = index;
      });
      renderCaption();
    }

    fieldsByName.forEach(({ select, note }) => {
      select.setAttribute('aria-describedby', note.id);
      select.addEventListener('change', () => {
        renderCaption();
        $('#caption-announcement').textContent = note.textContent;
      });
    });
    function loadCaption(time, action, source) {
      [time, action, source].forEach((index, field) => {
        fieldsByName[field].select.selectedIndex = index;
      });
      renderCaption();
      $('#caption-announcement').textContent = `${$('#caption-preview').textContent} ${$('#caption-source').textContent}`;
    }
    $('#example-caption').addEventListener('click', () => loadCaption(2, 2, 2));
    $('#reset-caption').addEventListener('click', () => loadCaption(0, 0, 0));

    // All fixed editor revisions are finite text, including the assembled caption.
    const captionsToRead = fields.time.flatMap(({ phrase: time }) => fields.action.map(({ phrase: action }) =>
      B(...languages.map(lang => captionSentence(time, action, lang)))));
    const readRows = items => items.flatMap(item => languages.map(lang => [item[lang], lang]));
    const inventory = [
      ...Object.values(copy),
      ...Object.values(steps).flatMap(({ role, text }) => [role, text]),
      ...Object.values(orders).map(({ note }) => note),
      ...Object.values(captions).flatMap(entry => Object.values(entry)),
      ...Object.values(fields).flatMap(options => options.flatMap(({ label, note }) => [label, note])),
      ...captionsToRead, ...fields.source.map(({ phrase }) => phrase),
      ...all('main [data-zh]')
        .filter(element => element.closest('button, label, a, summary, .frame-caption, .station-deeper'))
        .filter(element => !element.matches('[data-read-live]'))
        .map(element => B(element.dataset.en || element.textContent, element.dataset.zh)),
      ...all('[data-nav]').map(element => B(element.dataset.nav, element.dataset.navZh)),
      B($('#own-caption').dataset.enPh || $('#own-caption').placeholder, $('#own-caption').dataset.zhPlaceholder),
      B('CC BY-SA 4.0', 'CC BY-SA 4.0'),
      Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
      ...quiz.map(({ options, answer }) =>
        B(...languages.map(lang => Lab.UI.wrong[lang] + options[answer][lang])))
    ];
    Lab.readAll(() => readRows(inventory));
    if (Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(readRows(quiz.flatMap(({ q, options, explain }) => [q, ...options, explain])));
    }

    Lab.onLang(() => {
      document.title = `${$('.station-hero h1').textContent} · ${L(Lab.UI.home)}`;
      renderReplay();
      renderEvidence();
      renderTransport();
      renderCaptionOptions();
      $('#station-announcement').textContent = '';
      $('#caption-announcement').textContent = '';
    });
    setStep('lead');
    const quizHost = $('#station-quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const nextQuestion = quizHost.querySelector('.qnext');
    quizHost.querySelector('.feedback').setAttribute('role', 'status');
    quizHost.querySelector('.explain').id = 'station-quiz-explanation';
    quizHost.addEventListener('click', event => {
      if (event.detail !== 0) return;
      if (event.target.matches('.opt')) {
        nextQuestion.focus();
      } else if (event.target.matches('.qnext')) {
        quizHost.querySelector('.opt')?.focus();
      }
    });
    nextQuestion.setAttribute('aria-describedby', 'station-quiz-explanation');
  });
})();
