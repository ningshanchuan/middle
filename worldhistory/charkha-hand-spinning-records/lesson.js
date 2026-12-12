(() => {
  'use strict';

  const copy = (en, zh) => ({ en, zh });
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const setText = (element, text) => { element.textContent = Lab.L(text); };
  const rowsFor = texts => texts.flatMap(t => [['en', t.en], ['zh', t.zh]].map(([lang, text]) => [text, lang]));

  const phaseCopy = {
    twist: {
      title: copy('Draw and twist', '牵伸与加捻'),
      detail: copy('Draw out a thin strand of fibers. The spinning spindle twists them together into yarn.', '先从棉束中牵出一缕细纤维。锭子转动，把纤维捻成纱线。')
    },
    guide: {
      title: copy('Pause and guide the yarn', '停下来，调整纱线方向'),
      detail: copy('Pause the crank. Bring the yarn from the tip to the side of the spindle.', '先停下手柄，再把纱线从锭尖移向锭子侧面。')
    },
    wind: {
      title: copy('Wind onto the spindle', '把纱卷到锭子上'),
      detail: copy('Turn the wheel again to wrap the finished yarn around the spindle.', '再转动手柄，把纺好的纱线卷到锭杆上。')
    }
  };
  const wheelCopy = {
    play: copy('Play demo', '播放演示'),
    pause: copy('Pause demo', '暂停演示'),
    modelCaption: copy('A charkha is an Indian spinning wheel. Watch how its large wheel drives the small spindle. The bright strand is cotton yarn.', '这是一架印度式纺车。留意大轮怎样带动细细的锭子。亮色细线是棉纱。'),
    photoCaption: copy('Gandhi spins at a charkha. He signed this photo on December 19, 1929. One hand turns the wheel. The other guides the yarn.', '甘地用印度纺车纺纱。他在1929年12月19日为这张照片签名。他一手转动大轮，另一手引导纱线。')
  };
  const swatchComplete = copy('★ Swatch complete', '★ 小布样织好了');
  const filmTitle = copy('Gandhi spinning a charkha · National Gandhi Museum', '甘地转动纺车 · 印度国家甘地博物馆');
  const textbook = copy('Textbook unit · Grade 9 world history, India’s Non-Cooperation Movement', '对应教材 · 统编《世界历史》九年级下册《印度的非暴力不合作运动》');

  const questions = [
    {
      q: copy('What moves the spindle when a spinner turns the large wheel?', '转动纺车的大轮时，什么部件带动锭子？'),
      options: [copy('The drive band', '传动带'), copy('The cotton bundle', '棉束'), copy('The wooden base', '木底座'), copy('The woven cloth', '织好的布')],
      answer: 0,
      explain: copy('The band carries motion from the large wheel to the spindle. The spindle turns faster than the hand crank.', '传动带把大轮的转动传到锭子上。锭子的转速比手柄快。')
    },
    {
      q: copy('What holds the short cotton fibers together as yarn?', '短短的棉纤维靠什么连成纱线？'),
      options: [copy('Twisting overlapping fibers', '把互相搭叠的纤维捻在一起'), copy('Cutting each fiber shorter', '把每根纤维剪得更短'), copy('Passing a single fiber through a loom', '用织机穿过一根纤维'), copy('Wrapping loose cotton around the outside of the wheel', '把松散的棉花缠在大轮外侧')],
      answer: 0,
      explain: copy('The twist holds overlapping fibers against each other. Once there is a length of yarn, the spinner winds it onto the spindle.', '加捻让互相搭叠的纤维抱紧。纺成一段纱后，纺纱人再把它卷到锭子上。')
    },
    {
      q: copy('Which path takes cotton fiber to woven cloth?', '从棉纤维到织成的布，顺序是怎样的？'),
      options: [copy('Spin the fibers into yarn, then weave the yarn into cloth', '先把纤维纺成纱，再把纱织成布'), copy('Weave the fibers first, then spin the fabric', '先把纤维织成布，再纺织好的布'), copy('Wind the fibers around the large wheel and unroll the cloth', '把纤维缠上大轮，再从轮上卷出布'), copy('Spin the cloth into yarn, then make fibers', '先把布纺成纱，再制成纤维')],
      answer: 0,
      explain: copy('Spinning makes yarn from fibers. Weaving interlaces lengthwise and crosswise yarns to make cloth.', '纺纱把纤维变成纱线。织布时，纵向的经纱和横向的纬纱互相交织。')
    },
    {
      q: copy('A row of plain weave starts by going over the first warp yarn. How does the next row start?', '平纹的这一行先从第一根经纱上方穿过。下一行从哪里穿过？'),
      options: [copy('Under the first warp yarn', '从第一根经纱下方穿过'), copy('Over the first warp yarn again', '仍从第一根经纱上方穿过'), copy('Over all the warp yarns', '从所有经纱上方穿过'), copy('Around the wooden frame', '绕过木框')],
      answer: 0,
      explain: copy('In plain weave, the over-under pattern reverses from one row to the next.', '平纹的织法是一上一下，相邻两行的上下位置正好相反。')
    },
    {
      q: copy('Which record best explains why Gandhi urged people to spin at home?', '哪份资料最能解释甘地为什么号召人们在家纺纱？'),
      options: [copy('Gandhi’s 1921 appeal to spin and wear locally made cloth', '甘地1921年号召人们纺纱、穿用本地布的文章'), copy('A museum measurement of the wheel', '博物馆记录的纺车尺寸'), copy('A close-up of the wooden handle', '木手柄的特写照片'), copy('A diagram of a weave pattern', '织物纹样的示意图')],
      answer: 0,
      explain: copy('The object shows how hand spinning was possible. Gandhi’s article explains how he wanted people to support local cloth.', '实物展示了怎样用手纺纱。甘地的文章说明了他希望人们怎样支持本地的纺织生产。')
    },
    {
      q: copy('How could buying and wearing khadi express economic self-reliance?', '购买和穿用卡迪布，怎样体现经济上的自力更生？'),
      options: [copy('It supported local textile work and reduced reliance on imported cloth.', '这支持了本地纺织生产，也减少了对进口布的依赖。'), copy('It made households need more imported cloth.', '这让家庭需要更多进口布。'), copy('It made hand spinning depend on electric motors.', '这让手工纺纱依赖电动机。'), copy('It ended the need for weavers.', '这让织布工变得多余。')],
      answer: 0,
      explain: copy('Gandhi urged people to rely more on local cloth. Wearing it was one way to take part in the nonviolent movement.', '甘地提倡多用本地生产的布。穿用本地布，是人们参加非暴力运动的一种方式。')
    },
    {
      q: copy('Which order matches the timeline?', '哪一组顺序符合时间线？'),
      options: [copy('Call to spin, spinners’ association, independence', '号召手纺、成立纺纱协会、印度独立'), copy('Independence, call to spin, spinners’ association', '印度独立、号召手纺、成立纺纱协会'), copy('Spinners’ association, independence, call to spin', '成立纺纱协会、印度独立、号召手纺'), copy('Call to spin, independence, spinners’ association', '号召手纺、印度独立、成立纺纱协会')],
      answer: 0,
      explain: copy('The three events date to 1921, 1925, and 1947. Chronology puts events in order by time.', '这三件事依次发生在1921年、1925年和1947年。时间线按照先后顺序排列事件。')
    },
    {
      q: copy('Which evidence would help estimate how much yarn a village made?', '要估算一个村庄纺了多少纱，哪项证据最有帮助？'),
      options: [copy('A dated record listing the quantities made', '一份注明日期和产量的生产记录'), copy('A picture of a single crank', '一张手柄的照片'), copy('The length of a folding wheel', '可折叠纺车的长度'), copy('A drawing of Gandhi at his wheel', '一幅甘地在纺车旁的画')],
      answer: 0,
      explain: copy('A production record gives quantities for a period of time. A wheel shows which parts a spinner used.', '生产记录能告诉我们一段时间内的产量。看纺车实物可以了解纺纱人用了哪些部件。')
    }
  ];

  function setupWheel() {
    const stage = $('#ch-stage');
    const svg = $('#ch-wheel-svg');
    const crank = $('#ch-crank');
    const rotor = $('#ch-rotor');
    const spindleRotor = $('#ch-spindle-rotor');
    const band = $('#ch-drive-band');
    const cotton = $('#ch-cotton');
    const yarns = all('#ch-yarn, #ch-yarn-shadow, #ch-yarn-twist');
    const twistLines = $('#ch-yarn-twist');
    const wound = $('#ch-winding');
    const woundLines = $('#ch-winding-lines');
    const progress = $('#ch-phase-progress');
    const phasePanel = $('#ch-phase');
    const phaseName = $('#ch-phase-name');
    const phaseDetail = $('#ch-phase-detail');
    const playButton = $('#ch-play');
    const archiveButton = $('#ch-archive');
    const caption = $('#ch-wheel-caption');
    const status = $('#ch-wheel-status');
    const reduction = matchMedia('(prefers-reduced-motion: reduce)');
    const twistDegrees = 450;
    const guideDegrees = 90;
    const windStart = twistDegrees + guideDegrees;
    const cycleDegrees = 720 + guideDegrees;
    let position = 0;
    let wraps = 0;
    let view = 'model';
    let playing = !reduction.matches;
    let inView = true;
    let frame = 0;
    let previousTime = 0;
    let phase = 'twist';
    let drag = null;
    let skipClick = false;

    function renderCopy() {
      setText(phaseName, phaseCopy[phase].title);
      setText(phaseDetail, phaseCopy[phase].detail);
      setText(playButton, playing ? wheelCopy.pause : wheelCopy.play);
      setText(caption, view === 'photo' ? wheelCopy.photoCaption : wheelCopy.modelCaption);
    }

    function wheelAngle() {
      return position - Math.min(guideDegrees, Math.max(0, position - twistDegrees));
    }

    function draw(manualMotion = false) {
      const winding = position >= windStart;
      const guiding = position >= twistDegrees && !winding;
      const nextPhase = winding ? 'wind' : guiding ? 'guide' : 'twist';
      if (nextPhase !== phase) {
        phase = nextPhase;
        phasePanel.dataset.phase = phase;
        renderCopy();
        if (manualMotion) setText(status, phaseCopy[phase].title);
      }
      const portion = winding ? (position - windStart) / (cycleDegrees - windStart)
        : guiding ? (position - twistDegrees) / guideDegrees : position / twistDegrees;
      const smooth = portion * portion * (3 - 2 * portion);
      const spread = winding ? 1 - smooth : guiding ? 1 : smooth;
      const angleShift = winding ? 1 - smooth : guiding ? smooth : 0;
      const cottonX = 140 - 47 * spread;
      const cottonY = 266 - 8 * spread + 30 * angleShift;
      const yarnX = 236 + 28 * angleShift;
      const yarnY = 215 - 7 * angleShift;
      const strand = `M${(cottonX + 31).toFixed(2)} ${cottonY.toFixed(2)} Q${((cottonX + 31 + yarnX) / 2).toFixed(2)} ${((cottonY + yarnY) / 2 + 3).toFixed(2)} ${yarnX.toFixed(2)} ${yarnY.toFixed(2)}`;
      const degrees = wheelAngle();
      rotor.setAttribute('transform', `rotate(${degrees % 360})`);
      spindleRotor.setAttribute('transform', `rotate(${degrees * 5 % 360})`);
      band.style.strokeDashoffset = String(-degrees / 9);
      cotton.setAttribute('transform', `translate(${cottonX} ${cottonY})`);
      yarns.forEach(line => line.setAttribute('d', strand));
      twistLines.style.strokeDashoffset = String(-degrees / 11);
      const layers = Math.min(5, wraps + (winding ? portion : 0));
      wound.style.strokeWidth = String(5 + layers * 1.55);
      woundLines.style.opacity = String(Math.min(1, .6 + layers * .15));
      progress.style.transform = `scaleX(${portion})`;
    }

    function advance(turn, manualMotion = false) {
      if (manualMotion) {
        const target = wheelAngle() + turn;
        position = target > twistDegrees ? target + guideDegrees : target;
      } else {
        position += turn;
      }
      if (position >= cycleDegrees) {
        position %= cycleDegrees;
        wraps++;
      }
      draw(manualMotion);
    }

    function tick(now) {
      frame = 0;
      if (!playing || !inView || view !== 'model' || document.hidden) return;
      if (previousTime) advance(Math.min(40, now - previousTime) * .105);
      previousTime = now;
      frame = requestAnimationFrame(tick);
    }

    function syncAnimation() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      previousTime = 0;
      if (playing && inView && view === 'model' && !document.hidden) frame = requestAnimationFrame(tick);
    }

    function changeView(next) {
      view = next;
      stage.dataset.view = next;
      stage.classList.remove('ch-reveal');
      crank.hidden = next === 'photo';
      archiveButton.setAttribute('aria-pressed', String(next === 'photo'));
      renderCopy();
      syncAnimation();
    }

    function manual() {
      playing = false;
      changeView('model');
    }

    function quarterTurn() {
      manual();
      advance(90, true);
    }

    function pointerAngle(event) {
      const rect = svg.getBoundingClientRect();
      const x = (event.clientX - rect.left) * 700 / rect.width - 507;
      const y = (event.clientY - rect.top) * 410 / rect.height - 150;
      return Math.hypot(x, y) < 18 ? null : Math.atan2(y, x) * 180 / Math.PI;
    }

    crank.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      manual();
      skipClick = false;
      drag = { id: event.pointerId, angle: pointerAngle(event), distance: 0 };
      crank.setPointerCapture(event.pointerId);
    });
    crank.addEventListener('pointermove', event => {
      if (drag?.id !== event.pointerId) return;
      const next = pointerAngle(event);
      if (next === null || drag.angle === null) {
        drag.angle = next;
        return;
      }
      const delta = (next - drag.angle + 540) % 360 - 180;
      drag.angle = next;
      drag.distance += Math.abs(delta);
      if (delta > 0) advance(delta, true);
    });
    function stopDrag(event) {
      if (drag?.id !== event.pointerId) return;
      skipClick = drag.distance > 7 || event.type === 'pointercancel';
      drag = null;
    }
    crank.addEventListener('pointerup', stopDrag);
    crank.addEventListener('pointercancel', stopDrag);
    crank.addEventListener('lostpointercapture', stopDrag);
    crank.addEventListener('click', event => {
      if (!skipClick || event.detail === 0) quarterTurn();
      skipClick = false;
    });
    $('#ch-turn').addEventListener('click', quarterTurn);
    playButton.addEventListener('click', () => {
      playing = !playing || view === 'photo';
      changeView('model');
    });
    archiveButton.addEventListener('click', () => {
      playing = false;
      changeView(view === 'photo' ? 'model' : 'photo');
    });
    reduction.addEventListener('change', () => {
      if (reduction.matches) {
        playing = false;
        changeView(view);
      }
    });
    document.addEventListener('visibilitychange', syncAnimation);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncAnimation();
    });
    observer.observe(stage);

    draw();
    changeView('model');
    if (playing) stage.classList.add('ch-reveal');
    Lab.onLang(renderCopy);
  }

  function setupLoom() {
    const threadCount = 12;
    const grid = $('#ch-loom-grid');
    const range = $('#ch-rows');
    const next = $('#ch-add-row');
    const previous = $('#ch-remove-row');
    const swatch = $('#ch-swatch-status');
    const count = $('#ch-row-count');
    const rows = Array.from({ length: threadCount }, (_, rowIndex) => {
      const row = document.createElement('div');
      row.className = 'ch-loom-row';
      for (let column = 0; column < threadCount; column++) {
        const cell = document.createElement('i');
        cell.className = 'ch-loom-cell';
        // The first weft crosses above the first warp. Every row swaps the crossing order.
        cell.classList.toggle('ch-over', (column + rowIndex) % 2 === 1);
        row.append(cell);
      }
      grid.append(row);
      return row;
    });

    function render() {
      const woven = range.valueAsNumber;
      const complete = woven === threadCount;
      rows.forEach((row, i) => {
        row.classList.toggle('ch-woven', i < woven);
        row.classList.toggle('ch-front', i === woven - 1);
      });
      count.value = `${woven} / ${threadCount}`;
      range.setAttribute('aria-valuetext', Lab.lang === 'zh' ? `${woven}行，共${threadCount}行` : `${woven} of ${threadCount} rows`);
      next.setAttribute('aria-disabled', String(complete));
      previous.setAttribute('aria-disabled', String(woven === 0));
      swatch.textContent = complete ? Lab.L(swatchComplete) : '';
    }

    range.addEventListener('input', render);
    [[next, 1], [previous, -1]].forEach(([button, step]) => {
      button.addEventListener('click', () => {
        if (button.getAttribute('aria-disabled') === 'true') return;
        if (step > 0) range.stepUp();
        else range.stepDown();
        render();
      });
    });
    Lab.onLang(render);
  }

  function plain(node, lang) {
    if (lang === 'zh' && node.dataset.zh) return node.dataset.zh.trim();
    if (lang === 'en' && node.dataset.en) return node.dataset.en.trim();
    const text = node.cloneNode(true);
    text.querySelectorAll('rt,rp,.py,[aria-hidden="true"],[data-noread]').forEach(el => el.remove());
    return text.textContent.trim();
  }

  function panelSpeech(panel, lang) {
    const end = lang === 'zh' ? '。' : '.';
    return [...panel.querySelectorAll('h3,p,figcaption,.ch-measure span')].map(node => {
      const text = plain(node, lang);
      return /[.!?。！？]$/.test(text) ? text : text + end;
    }).join(lang === 'zh' ? '' : ' ');
  }

  function setupRecords() {
    const view = $('#ch-evidence-view');
    const buttons = all('[data-record-button]');
    const panels = { object: $('#ch-object'), campaign: $('#ch-campaign') };
    function select(key) {
      Lab.stopSpeech();
      view.dataset.record = key;
      buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.recordButton === key)));
      Object.entries(panels).forEach(([name, panel]) => { panel.hidden = name !== key; });
    }
    buttons.forEach(button => button.addEventListener('click', () => select(button.dataset.recordButton)));
    $('#ch-read-record').addEventListener('click', () => Lab.speak(panelSpeech(panels[view.dataset.record], Lab.lang)));
  }

  function setupTimeline() {
    const dates = [1921, 1925, 1947];
    const buttons = all('[data-event]');
    const panels = dates.map((_, index) => $(`#ch-event-${index}`));
    const track = $('#ch-time-track');
    const range = $('#ch-time-range');
    let selected = 0;
    function select(index) {
      selected = index;
      Lab.stopSpeech();
      range.value = index;
      updateValueLabel();
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(index === i)));
      panels.forEach((panel, i) => { panel.hidden = index !== i; });
      const portion = (dates[index] - dates[0]) / (dates[dates.length - 1] - dates[0]);
      track.style.setProperty('--ch-year-stop', `${portion * 100}%`);
    }
    function updateValueLabel() {
      range.setAttribute('aria-valuetext', plain(buttons[selected], Lab.lang));
    }
    range.addEventListener('input', () => select(range.valueAsNumber));
    Lab.onLang(updateValueLabel);
    buttons.forEach((button, index) => {
      button.addEventListener('click', () => select(index));
      button.addEventListener('keydown', event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        const direction = event.key === 'ArrowLeft' ? -1 : 1;
        const next = (index + direction + buttons.length) % buttons.length;
        select(next);
        buttons[next].focus();
      });
    });
    $('#ch-read-event').addEventListener('click', () => Lab.speak(panelSpeech(panels[selected], Lab.lang)));
  }

  function setupFilm() {
    const frame = $('#ch-film-frame');
    const play = $('#ch-film-play');
    const close = $('#ch-film-close');
    let video = null;
    function localizePlayer() {
      if (!video) return;
      const locale = Lab.lang === 'zh' ? 'zh-CN' : 'en';
      video.title = Lab.L(filmTitle);
      if (video.lang !== locale) {
        video.lang = locale;
        video.src = `https://www.youtube-nocookie.com/embed/VpaD3opsxnE?autoplay=1&hl=${locale}`;
      }
    }
    play.addEventListener('click', () => {
      if (video) return;
      video = document.createElement('iframe');
      video.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      video.allowFullscreen = true;
      video.referrerPolicy = 'strict-origin-when-cross-origin';
      localizePlayer();
      frame.append(video);
      play.hidden = true;
      close.hidden = false;
      video.focus();
    });
    close.addEventListener('click', () => {
      video.remove();
      video = null;
      play.hidden = false;
      close.hidden = true;
      play.focus();
    });
    Lab.onLang(localizePlayer);
  }

  function setupQuiz() {
    const quiz = $('#ch-quiz');
    Lab.quiz(quiz, questions, { count: questions.length });
    const question = quiz.querySelector('.qtext');
    const feedback = quiz.querySelector('.feedback');
    const explanation = quiz.querySelector('.explain');
    question.tabIndex = -1;
    feedback.tabIndex = -1;
    explanation.id = 'ch-quiz-explanation';
    feedback.setAttribute('aria-describedby', explanation.id);
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt') && event.detail === 0) feedback.focus();
      if (event.target.closest('.qnext')) question.focus();
    });
  }

  function registerSpeech() {
    const translated = all('.charkha [data-zh]').filter(el => !el.closest('[data-noread]'));
    const panels = all('.ch-record,.ch-event');
    const dynamic = [...Object.values(wheelCopy), ...Object.values(phaseCopy).flatMap(Object.values),
      filmTitle, swatchComplete, textbook, Lab.UI.right, Lab.UI.nextQ, Lab.UI.again];
    Lab.readAll(() => {
      const registered = rowsFor(dynamic);
      ['en', 'zh'].forEach(lang => {
        translated.forEach(el => {
          const text = plain(el, lang).replace(/^★\s*/, '');
          registered.push([text, lang]);
        });
        panels.forEach(panel => registered.push([panelSpeech(panel, lang), lang]));
        const holder = document.createElement('div');
        const hero = $('.ch-intro h1');
        holder.innerHTML = lang === 'zh' ? hero.dataset.zhHtml : hero.dataset.enHtml;
        registered.push([holder.textContent.trim(), lang]);
        registered.push(['CC BY-SA 4.0', lang]);
        registered.push([swatchComplete[lang].replace(/^★\s*/, ''), lang]);
        all('.ch-parts dt').forEach(term => {
          registered.push([`${term.firstElementChild.textContent} ${plain(term.lastElementChild, lang)}`, lang]);
        });
        all('.ch-evidence-photo .ch-credit, .ch-film .ch-credit:has(span)').forEach(credits => {
          registered.push([[...credits.children].map(el => plain(el, lang)).join(' · '), lang]);
        });
      });
      return [...registered, ...Lab.blockTexts($('.charkha'))];
    });
    if (Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(rowsFor(questions.flatMap(({ q, options, answer, explain }) => [
        q, ...options, explain,
        copy(Lab.UI.wrong.en + options[answer].en, Lab.UI.wrong.zh + options[answer].zh)
      ])));
    }
  }

  Lab.ready(() => {
    setupWheel();
    setupLoom();
    setupRecords();
    setupTimeline();
    setupFilm();
    setupQuiz();
    const theme = $('.lab-theme');
    const footer = $('.lab-footer > p');
    Lab.onLang(lang => {
      all('.charkha [data-aria-zh]').forEach(element => {
        element.dataset.ariaEn ??= element.getAttribute('aria-label');
        element.setAttribute('aria-label', lang === 'zh' ? element.dataset.ariaZh : element.dataset.ariaEn);
      });
      if (theme) {
        theme.title = Lab.L(Lab.UI.theme);
        theme.setAttribute('aria-label', theme.title);
      }
      if (footer) setText(footer, textbook);
    });
    registerSpeech();
  });
})();
