(() => {
  const { pairs, works, questions } = window.DanceContextEvidence;
  const { $, $$, L, UI } = Lab;
  const ui = {
    map: { en: 'Movement evidence diagram', zh: '动作证据示意图' },
    before: { en: 'First caption', zh: '初看说明' },
    reveal: { en: 'Open source note', zh: '查看背景资料' },
    hideSource: { en: 'Hide source note', zh: '收起背景资料' },
    revise: { en: 'Choose a revised caption', zh: '选择修改后的说明' },
    ready: { en: 'Choose a numbered marker.', zh: '请选择一个编号。' },
    watch: { en: 'Open clip', zh: '打开片段' },
    close: { en: 'Close player', zh: '关闭播放器' },
    source: { en: 'Open source recording', zh: '打开原始影像' },
    read: { en: 'Read diagram', zh: '朗读示意图' },
    stop: { en: 'Stop reading', zh: '停止朗读' },
    mediaError: { en: 'The player could not load this recording. Try the source link.', zh: '播放器暂时无法加载，请试试原始影像链接。' },
    cleared: { en: 'All pins cleared.', zh: '已清除所有标记。' },
    curriculum: {
      en: 'China’s 2022 Arts Curriculum Standards · Grades 8–9 dance · Appreciation and Experience of Classic Works',
      zh: '《义务教育艺术课程标准（2022年版）》· 八至九年级舞蹈 · 经典作品欣赏与体验'
    }
  };

  const scrub = $('#dc-scrub');
  const progress = $('#dc-progress');
  let momentIndex = 0;
  let cleared = false;
  let reading = null;
  const pinTotal = pairs.length * works.length;
  const countText = (n, lang) => lang === 'zh' ? `已标记 ${n} 条，共 ${pinTotal} 条证据` : `${n} of ${pinTotal} pieces of evidence pinned`;
  const stepText = (index, lang) => lang === 'zh'
    ? `第 ${index + 1} 组 · ${pairs[index].name.zh}`
    : `${index + 1} / ${pairs.length} · ${pairs[index].name.en}`;
  const markerText = (index, label, lang) => lang === 'zh'
    ? `标记 ${index + 1}：${label.zh}`
    : `Marker ${index + 1}: ${label.en}`;
  const timestamp = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  const timeText = (seconds, lang) => lang === 'zh' ? `片中时间 ${timestamp(seconds)}` : `Recording time ${timestamp(seconds)}`;
  const clipTitle = (work, lang) => lang === 'zh' ? `${work.name.zh}影像` : `${work.name.en} recording`;
  const firstCaption = (work, lang) => `${ui.before[lang]}${lang === 'zh' ? '：' : ': '}${work.before[lang]}`;

  function stopMapRead() {
    if (!reading) return;
    const active = reading;
    reading = null;
    active.button.textContent = L(ui.read);
    Lab.stopSpeech();
  }

  const workViews = works.map((work, workIndex) => {
    const map = document.createElement('article');
    map.className = `dc-map-card dc-${work.id}`;
    map.innerHTML = `
      <header class="dc-map-head"><h3 id="dc-map-${work.id}"></h3><time class="dc-time"></time></header>
      <p id="dc-prompt-${work.id}" class="dc-map-prompt"></p>
      <div class="dc-map" role="group" aria-labelledby="dc-map-${work.id}" aria-describedby="dc-prompt-${work.id}">
        <div class="dc-positions" aria-hidden="true"></div>
        ${Array.from({ length: 3 }, (_, i) => `<button type="button" class="dc-pin" data-pin="${i}" aria-pressed="false">${i + 1}</button>`).join('')}
      </div>
      <ol class="dc-key"><li></li><li></li><li></li></ol>
      <p class="dc-feedback" role="status"></p>
      <div class="dc-clip-row">
        <button type="button" class="dc-button dc-watch" aria-controls="dc-player-${work.id}" aria-expanded="false"></button>
        <a target="_blank" rel="noopener" class="dc-source-link"></a>
        <button type="button" class="dc-button dc-read-map"></button>
      </div>
      <video class="dc-player" id="dc-player-${work.id}" preload="metadata" controls playsinline hidden></video>
      <p class="dc-player-error" role="status" hidden></p>`;
    $('#dc-maps').append(map);

    const context = document.createElement('article');
    context.className = `card dc-context-card dc-${work.id}`;
    context.innerHTML = `
      <h3></h3><p class="dc-caption"></p>
      <details>
        <summary></summary>
        <p class="dc-context-fact"></p>
        <ul class="dc-source-links"><li><a target="_blank" rel="noopener"></a></li></ul>
        <p class="dc-revise" id="dc-revise-${work.id}"></p>
        <div class="dc-choices" role="group" aria-labelledby="dc-revise-${work.id}">
          ${work.captions.map((_, i) => `<button type="button" class="dc-choice" data-caption="${i}" aria-pressed="false"></button>`).join('')}
        </div>
        <p class="dc-feedback" role="status" hidden></p>
      </details>`;
    $('#dc-context-cards').append(context);
    const source = $('.dc-source-link', map);
    const player = $('.dc-player', map);
    const playerError = $('.dc-player-error', map);
    const watchButton = $('.dc-watch', map);
    const mapFeedback = $('.dc-feedback', map);
    const readButton = $('.dc-read-map', map);
    const pins = $$('.dc-pin', map);
    const keys = $$('.dc-key li', map);
    const dots = $('.dc-positions', map);
    const contextFeedback = $('.dc-feedback', context);
    const details = $('details', context);
    const summary = $('summary', context);
    const translateSummary = () => { summary.textContent = L(details.open ? ui.hideSource : ui.reveal); };
    details.addEventListener('toggle', translateSummary);
    const choices = $$('.dc-choice', context);
    const currentMoment = () => pairs[momentIndex].moments[workIndex];
    const attempts = pairs.map(() => ({ pinned: false, retry: -1 }));
    let caption = -1;

    function drawMoment() {
      const { dancers, guide } = currentMoment();
      dots.replaceChildren();
      if (guide) {
        const [x, y, width, rotation] = guide;
        const line = document.createElement('span');
        line.className = 'dc-path';
        line.style.cssText = `left:${x}%;top:${y}%;width:${width}%;transform:rotate(${rotation}deg)`;
        dots.append(line);
      }
      for (const [x, y] of dancers) {
        const dot = document.createElement('span');
        dot.className = 'dc-dancer';
        dot.style.cssText = `left:${x}%;top:${y}%`;
        dots.append(dot);
      }
    }

    function renderPins() {
      const moment = currentMoment();
      const attempt = attempts[momentIndex];
      pins.forEach((button, i) => {
        const [x, y, label] = moment.markers[i];
        button.style.left = `${x}%`;
        button.style.top = `${y}%`;
        button.setAttribute('aria-label', markerText(i, label, Lab.lang));
        button.setAttribute('aria-pressed', String(attempt.pinned && i === moment.answer));
        button.dataset.state = i === attempt.retry ? 'retry' : '';
        button.disabled = attempt.pinned && i !== moment.answer;
        keys[i].textContent = L(label);
      });
      mapFeedback.dataset.state = attempt.pinned ? 'correct' : attempt.retry >= 0 ? 'retry' : '';
      mapFeedback.textContent = L(attempt.pinned ? moment.confirm : attempt.retry >= 0 ? moment.hint : ui.ready);
    }

    function seekPlayer() {
      if (player.readyState >= 1) player.currentTime = currentMoment().seconds;
    }
    function renderPlayer() {
      watchButton.textContent = L(player.hidden ? ui.watch : ui.close);
      watchButton.setAttribute('aria-expanded', String(!player.hidden));
      player.setAttribute('aria-label', clipTitle(work, Lab.lang));
      playerError.textContent = L(ui.mediaError);
    }

    function renderMap(movePlayer = false) {
      const moment = currentMoment();
      const time = $('time', map);
      time.textContent = timestamp(moment.seconds);
      time.dateTime = `PT${moment.seconds}S`;
      time.setAttribute('aria-label', timeText(moment.seconds, Lab.lang));
      $('.dc-map-prompt', map).textContent = L(moment.prompt);
      source.href = work.source;
      source.textContent = L(ui.source);
      readButton.textContent = L(reading?.button === readButton ? ui.stop : ui.read);
      drawMoment();
      renderPins();
      renderPlayer();
      if (movePlayer && !player.hidden) {
        player.pause();
        seekPlayer();
      }
    }

    function renderContext() {
      $('.dc-caption', context).textContent = firstCaption(work, Lab.lang);
      translateSummary();
      $('.dc-context-fact', context).textContent = L(work.context);
      const reference = $('.dc-source-links a', context);
      reference.href = work.contextUrl;
      reference.textContent = L(work.contextName);
      $('.dc-revise', context).textContent = L(ui.revise);
      choices.forEach((button, i) => {
        const correct = i === caption && i === work.answer;
        button.textContent = L(work.captions[i].text);
        button.setAttribute('aria-pressed', String(correct));
        button.dataset.state = i === caption && !correct ? 'retry' : '';
      });
      contextFeedback.hidden = caption < 0;
      contextFeedback.dataset.state = caption === work.answer ? 'correct' : 'retry';
      contextFeedback.textContent = caption < 0 ? '' : L(work.captions[caption].feedback);
    }

    for (const [i, button] of pins.entries()) {
      button.addEventListener('click', () => {
        const attempt = attempts[momentIndex];
        stopMapRead();
        const wasPinned = attempt.pinned;
        attempt.pinned = !wasPinned && i === currentMoment().answer;
        attempt.retry = attempt.pinned || wasPinned ? -1 : i;
        cleared = false;
        renderPins();
        renderProgress();
      });
    }
    for (const [i, button] of choices.entries()) {
      button.addEventListener('click', () => {
        caption = i;
        renderContext();
      });
    }
    watchButton.addEventListener('click', () => {
      if (player.hidden) {
        player.hidden = false;
        if (!player.src || player.error) {
          playerError.hidden = true;
          player.preload = 'metadata';
          player.src = work.video;
          player.load();
        } else seekPlayer();
      } else {
        player.pause();
        player.hidden = true;
        playerError.hidden = true;
      }
      renderPlayer();
    });
    player.addEventListener('loadedmetadata', seekPlayer);
    player.addEventListener('error', () => { playerError.hidden = player.hidden; });
    player.addEventListener('play', () => {
      stopMapRead();
      for (const other of $$('.dc-player')) if (other !== player) other.pause();
    });
    readButton.addEventListener('click', () => {
      const wasReading = reading?.button === readButton;
      stopMapRead();
      if (wasReading) return;
      for (const video of $$('.dc-player')) video.pause();
      const lang = Lab.lang;
      const moment = currentMoment();
      const active = { button: readButton };
      reading = active;
      readButton.textContent = L(ui.stop);
      const units = [work.name[lang], timeText(moment.seconds, lang), moment.prompt[lang],
        ...moment.markers.map((marker, i) => markerText(i, marker[2], lang)), mapFeedback.textContent];
      const say = (i, ok = true) => {
        if (reading !== active) return;
        if (!ok || lang !== Lab.lang || moment !== currentMoment() || i === units.length) {
          reading = null;
          readButton.textContent = L(ui.read);
          return;
        }
        Lab.speak(units[i], { lang, inner: true, onend: ok => say(i + 1, ok) });
      };
      say(0);
    });

    return {
      attempts, renderMap,
      translate() {
        $('.dc-map-head h3', map).textContent = L(work.name);
        $('.dc-map', map).setAttribute('aria-label', L(ui.map));
        $('h3', context).textContent = L(work.name);
        renderMap();
        renderContext();
      }
    };
  });

  function renderProgress() {
    const n = workViews.reduce((sum, view) => sum + view.attempts.filter(a => a.pinned).length, 0);
    progress.textContent = `${cleared ? L(ui.cleared) + ' ' : ''}${countText(n, Lab.lang)}`;
  }

  function renderStep() {
    const label = stepText(momentIndex, Lab.lang);
    $('#dc-moment').textContent = label;
    scrub.setAttribute('aria-valuetext', label);
  }
  scrub.max = pairs.length - 1;
  scrub.addEventListener('input', () => {
    stopMapRead();
    momentIndex = Number(scrub.value);
    cleared = false;
    renderStep();
    workViews.forEach(view => view.renderMap(true));
    renderProgress();
  });
  $('#dc-reset').addEventListener('click', () => {
    stopMapRead();
    for (const view of workViews) {
      view.attempts.forEach(attempt => { attempt.pinned = false; attempt.retry = -1; });
      view.renderMap();
    }
    cleared = true;
    renderProgress();
  });

  const quiz = $('#dc-quiz');
  const quizCount = 8;
  Lab.quiz(quiz, questions, { count: quizCount, pool: questions });
  const next = $('.qnext', quiz);
  const question = $('.qtext', quiz);
  question.tabIndex = -1;
  const quizFeedback = $('.feedback', quiz);
  quizFeedback.id = 'dc-quiz-feedback';
  quizFeedback.setAttribute('role', 'status');
  $('.explain', quiz).id = 'dc-quiz-explanation';
  next.setAttribute('aria-describedby', 'dc-quiz-feedback dc-quiz-explanation');
  quiz.addEventListener('click', event => {
    if (event.target.closest('.opt')) next.focus({ preventScroll: true });
    if (event.target.closest('.qnext')) {
      question.focus({ preventScroll: true });
      question.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
  });

  Lab.onLang(lang => {
    stopMapRead();
    const photo = $('.dc-cover-image img');
    photo.dataset.altEn ||= photo.alt;
    photo.alt = lang === 'zh' ? photo.dataset.altZh : photo.dataset.altEn;
    $('.lab-nav .home')?.setAttribute('aria-label', L(UI.home));
    $('.lab-nav .crumb a')?.setAttribute('aria-label', L(Lab.subject));
    const voice = $('.lab-voice');
    if (voice) {
      voice.title = lang === 'zh' ? '朗读声音' : 'Read-aloud voice';
      voice.setAttribute('aria-label', voice.title);
    }
    const theme = $('.lab-theme');
    if (theme) {
      theme.title = L(UI.theme);
      theme.setAttribute('aria-label', L(UI.theme));
    }
    const curriculum = $('.lab-footer > p');
    if (curriculum) curriculum.textContent = L(ui.curriculum);
    renderStep();
    renderProgress();
    workViews.forEach(view => view.translate());
  });

  const languages = ['en', 'zh'];
  Lab.readAll(() => languages.flatMap(lang => {
    const localized = el => {
      const html = lang === 'zh' ? el.dataset.zhHtml : el.dataset.enHtml;
      if (html === undefined) return el.dataset[lang];
      const template = document.createElement('template');
      template.innerHTML = html;
      return template.content.textContent;
    };
    const staticText = $$('.dc-skip, #dance-context [data-zh], #dance-context [data-zh-html]').map(localized);
    const photoCaption = $('.dc-cover-image figcaption').cloneNode(true);
    $$('[data-zh], [data-zh-html]', photoCaption).forEach(el => { el.textContent = localized(el); });
    const photoText = Lab.readUnits?.(photoCaption)?.parts || [];
    const progressText = Array.from({ length: pinTotal + 1 }, (_, n) => countText(n, lang));
    const momentText = pairs.flatMap((pair, index) => [stepText(index, lang), ...pair.moments.flatMap(moment => [
      timestamp(moment.seconds), timeText(moment.seconds, lang), moment.prompt[lang], moment.confirm[lang], moment.hint[lang],
      ...moment.markers.flatMap((marker, i) => [marker[2][lang], markerText(i, marker[2], lang)])
    ])]);
    const contextText = works.flatMap(work => [work.name[lang], clipTitle(work, lang), firstCaption(work, lang),
      work.context[lang], work.contextName[lang], ...work.captions.flatMap(option => [option.text[lang], option.feedback[lang]])]);
    return [...staticText, ...photoText, ...progressText, `${ui.cleared[lang]} ${progressText[0]}`, ...momentText, ...contextText,
      ...Object.values(ui).map(item => item[lang]), UI.nextQ[lang], UI.again[lang], UI.right[lang],
      ...Array.from({ length: quizCount }, (_, i) => UI.q[lang].replace('{n}', i + 1).replace('{t}', quizCount)),
      ...Array.from({ length: quizCount + 1 }, (_, i) => UI.done[lang].replace('{s}', i).replace('{t}', quizCount))
    ].map(text => [text, lang]);
  }));
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(languages.flatMap(lang => questions.flatMap(q => [
      q.q[lang], ...q.options.map(option => option[lang]), q.explain[lang], UI.wrong[lang] + q.options[q.answer][lang]
    ].map(text => [text, lang]))));
  }
})();
