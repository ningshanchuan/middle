(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const { t, layers, milestones, sources, claims, quiz, imageCredits } = window.JapanRebuilds;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const text = {
    play: t('Play scene', '播放场景'),
    pause: t('Pause scene', '暂停场景'),
    replay: t('Replay scene', '重播场景'),
    showLaw: t('Show the law', '查看法令原件'),
    showQueue: t('Show the queue', '查看投票现场'),
    queue: t('April 10, 1946 · Re-created polling queue', '1946年4月10日 · 投票场景再现'),
    document: t('December 17, 1945 · Signed election law', '1945年12月17日 · 签署的选举法原件'),
    timeOff: t('Show a layer to read its milestones.', '打开一条线索，即可查看相应历史节点。'),
    disabledLayers: t('Timeline paused. All layers are off.', '所有线索均已关闭。'),
    timeStops: t('Dated milestones', '历史节点'),
    before: t('Before', '改革前'),
    after: t('After', '改革后'),
    scan: t('Image source', '图像来源'),
    pin: t('Add selected source', '添加所选史料'),
    pinned: t('Source added', '已添加这份史料'),
    replace: t('Remove a source to swap it', '移除一份后即可换入'),
    slot: t('Empty slot', '待添加史料'),
    remove: t('Remove {name}', '移除{name}'),
    addPair: t('Add two sources to see what they show together.', '添加两份史料，看看它们放在一起能说明什么。'),
    addSecond: t('Choose another card, then add it here.', '再选一张卡片，然后添加到这里。'),
    modelClaim: t('Example claim', '结论示例'),
    railPlay: t('Run both trains', '运行两趟列车'),
    railPause: t('Pause trains', '暂停列车'),
    railReplay: t('Run again', '再运行一次'),
    railStart: t('Go to departure', '回到出发时刻'),
    railEnd: t('Go to arrival', '跳到两车均抵达时'),
    sourceStrip: t('Before-and-after source strip', '改革前后对照'),
    voice: t('Read-aloud voice', '朗读声音')
  };
  const show = (selector, words) => { $(selector).textContent = L(words); };
  function make(tag, words, className) {
    const el = document.createElement(tag);
    if (words) el.textContent = L(words);
    if (className) el.className = className;
    if (tag === 'button') el.type = 'button';
    return el;
  }
  function sourceLink(url, label) {
    const el = make('a', label);
    el.href = url;
    el.target = '_blank';
    el.rel = 'noopener';
    return el;
  }
  function bindScrubber(range, seek) {
    const rangeKeys = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End']);
    range.addEventListener('input', seek);
    range.addEventListener('pointerdown', seek);
    range.addEventListener('keydown', event => { if (rangeKeys.has(event.key)) seek(); });
  }

  const opening = (() => {
    const scene = $('#polling-screen');
    const range = $('#polling-progress');
    const play = $('#polling-play');
    const law = $('#law-reveal');
    const canvas = $('#polling-canvas');
    const frameLabel = $('#frame-label');
    const duration = 7400;
    let progress = 0;
    let request = 0;
    let active = false;
    let lastTime = null;
    let phase = '';
    let shown = false;

    function labels() {
      const words = progress >= .64 ? text.document : text.queue;
      frameLabel.textContent = L(words);
      range.setAttribute('aria-valuetext', L(words));
      const buttonLabel = active ? text.pause : progress >= 1 ? text.replay : text.play;
      play.textContent = L(reduced.matches ? progress >= .64 ? text.showQueue : text.showLaw : buttonLabel);
    }
    function paint() {
      const crossfade = Math.min(1, Math.max(0, (progress - .36) / .48));
      const ease = crossfade * crossfade * (3 - 2 * crossfade);
      const newPhase = progress >= .64 ? 'document' : 'queue';
      law.style.opacity = ease;
      law.style.transform = 'translateY(' + (1 - ease) * 16 + 'px) rotate(' + (-5 + ease * 2) + 'deg)';
      range.value = Math.round(progress * 100);
      if (phase !== newPhase) {
        phase = newPhase;
        scene.dataset.frame = newPhase;
        law.setAttribute('aria-hidden', String(phase === 'queue'));
        canvas.setAttribute('aria-hidden', String(phase === 'document'));
        labels();
      }
      window.drawJapanPolling(progress, progress * duration / 1000);
    }
    function stop() {
      active = false;
      lastTime = null;
      cancelAnimationFrame(request);
      labels();
    }
    function tick(now) {
      if (lastTime !== null) progress = Math.min(1, progress + (now - lastTime) / duration);
      lastTime = now;
      paint();
      if (progress === 1) stop();
      else request = requestAnimationFrame(tick);
    }
    function start() {
      if (progress === 1) progress = 0;
      active = true;
      lastTime = null;
      labels();
      request = requestAnimationFrame(tick);
    }

    bindScrubber(range, () => {
      const wanted = Number(range.value) / 100;
      shown = true;
      stop();
      progress = wanted;
      paint();
      labels();
    });
    play.disabled = false;
    play.onclick = () => {
      shown = true;
      if (active) stop();
      else if (reduced.matches) {
        progress = progress >= .64 ? 0 : 1;
        paint();
        labels();
      } else start();
    };
    new ResizeObserver(paint).observe(scene);
    new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= .45 && !shown && !reduced.matches) {
        shown = true;
        start();
      } else if (!entry.isIntersecting && active) stop();
    }, { threshold: .45 }).observe(scene);
    reduced.addEventListener('change', event => { if (event.matches) stop(); else labels(); });
    paint();
    return labels;
  })();

  const timeline = (() => {
    const slider = $('#time-range');
    const stops = $('#time-stops');
    const panel = $('#time-card');
    const visual = $('.jp-time-visual');
    const enabled = new Set(Object.keys(layers));
    const buttons = {};
    const markers = [];
    let current = 2;
    let shown = [];

    function render() {
      for (const [key, layer] of Object.entries(layers)) {
        const button = buttons[key];
        button.lastChild.textContent = L(layer.name);
        button.setAttribute('aria-pressed', String(enabled.has(key)));
      }
      milestones.forEach((item, index) => {
        const marker = markers[index];
        marker.disabled = !enabled.has(item.layer);
        marker.textContent = L(item.shortDate);
        marker.setAttribute('aria-label', L(item.date) + ' · ' + L(item.title));
        if (index === current && !marker.disabled) marker.setAttribute('aria-current', 'step');
        else marker.removeAttribute('aria-current');
      });
      stops.setAttribute('aria-label', L(text.timeStops));
      slider.disabled = shown.length < 2;
      slider.max = Math.max(1, shown.length - 1);
      slider.value = Math.max(0, shown.indexOf(current));
      panel.getAnimations().forEach(animation => animation.cancel());
      if (!shown.length) {
        slider.setAttribute('aria-valuetext', L(text.disabledLayers));
        visual.hidden = true;
        $('#time-stage').classList.add('jp-empty-timeline');
        panel.replaceChildren(make('p', text.timeOff, 'jp-time-body'));
        return;
      }
      $('#time-stage').classList.remove('jp-empty-timeline');
      const item = milestones[current];
      const layer = layers[item.layer];
      slider.setAttribute('aria-valuetext', L(item.date) + ' · ' + L(item.title));
      visual.hidden = false;
      visual.dataset.layer = item.layer;
      visual.dataset.index = String(current);
      $('#time-year').textContent = item.year;
      const header = make('p', null, 'jp-kicker');
      const symbol = make('span', layer.symbol);
      symbol.setAttribute('aria-hidden', 'true');
      header.append(symbol, ' ' + L(layer.name) + ' · ' + L(item.date));
      panel.replaceChildren(
        header,
        make('h3', item.title),
        make('p', item.body, 'jp-time-body'),
        sourceLink(item.url, item.label)
      );
      if (item.image) {
        const image = imageCredits[item.image];
        panel.append(sourceLink(image.url, image.credit));
        panel.lastChild.className = 'jp-credit jp-timeline-credit';
      }
      if (!reduced.matches) panel.animate([{ opacity: .52 }, { opacity: 1 }], { duration: 210, easing: 'ease-out' });
    }
    function filter() {
      shown = milestones.map((_, index) => index).filter(index => enabled.has(milestones[index].layer));
      if (shown.length && !shown.includes(current)) {
        current = shown.reduce((nearest, index) => Math.abs(index - current) < Math.abs(nearest - current) ? index : nearest);
      }
      render();
    }
    function select(index) {
      current = index;
      render();
    }
    for (const [key, layer] of Object.entries(layers)) {
      const button = make('button', null, 'jp-button');
      const symbol = make('span', layer.symbol, 'jp-layer-icon');
      symbol.setAttribute('aria-hidden', 'true');
      button.append(symbol, make('span', layer.name));
      button.onclick = () => {
        if (enabled.has(key)) enabled.delete(key);
        else enabled.add(key);
        filter();
      };
      buttons[key] = button;
      $('#layer-buttons').append(button);
    }
    milestones.forEach((item, index) => {
      const marker = make('button', item.shortDate, 'jp-button');
      marker.onclick = () => select(index);
      markers.push(marker);
      stops.append(marker);
    });
    slider.oninput = () => select(shown[Number(slider.value)]);
    filter();
    return render;
  })();

  const evidence = (() => {
    const cards = $('#source-cards');
    const drop = $('#source-drop');
    const strip = $('#comparison');
    const pin = $('#pin-source');
    const pins = $('#pins');
    const buttons = new Map();
    const pinned = [];
    let selected = sources[0];

    function drawPins() {
      const slots = pinned.map(item => {
        const button = make('button', null, 'jp-button');
        const title = make('span', item.title);
        const mark = make('span', '×');
        mark.setAttribute('aria-hidden', 'true');
        button.append(title, mark);
        button.setAttribute('aria-label', L(text.remove).replace('{name}', L(item.title)));
        button.onclick = () => {
          pinned.splice(pinned.indexOf(item), 1);
          render();
          (pin.disabled ? buttons.get(selected) : pin).focus({ preventScroll: true });
        };
        return button;
      });
      while (slots.length < 2) slots.push(make('p', text.slot));
      pins.replaceChildren(...slots);
      const claim = $('#claim');
      if (pinned.length < 2) {
        claim.textContent = L(pinned.length ? text.addSecond : text.addPair);
      } else {
        const pair = pinned.map(item => item.key).sort().join('+');
        const heading = make('strong', text.modelClaim);
        claim.replaceChildren(heading, document.createTextNode(' · ' + L(claims[pair])));
      }
    }
    function render() {
      for (const [item, button] of buttons) {
        button.replaceChildren(make('small', item.type), make('strong', item.title), make('small', item.date));
        button.setAttribute('aria-pressed', String(item === selected));
      }
      $('#strip-title').textContent = L(selected.title) + ' · ' + L(selected.date);
      const alreadyAdded = pinned.includes(selected);
      pin.disabled = alreadyAdded || pinned.length === 2;
      pin.textContent = L(alreadyAdded ? text.pinned : pinned.length === 2 ? text.replace : text.pin);
      function compareSide(label, content) {
        const article = make('article');
        article.append(make('h3', label), make('p', content));
        return article;
      }
      const note = make('div', null, 'jp-source-note');
      note.append(make('p', selected.read), sourceLink(selected.url, selected.link));
      let sourceDetail = note;
      if (selected.image) {
        const figure = make('figure');
        const img = make('img');
        img.src = 'japan-postwar-reconstruction/' + selected.image;
        img.alt = L(selected.alt);
        const details = make('figcaption');
        const credit = make('small', selected.credit, 'jp-credit');
        credit.append(' · ', sourceLink(selected.imageUrl, text.scan));
        details.append(note, credit);
        figure.append(img, details);
        sourceDetail = figure;
      }
      strip.replaceChildren(compareSide(text.before, selected.before), compareSide(text.after, selected.after), sourceDetail);
      drawPins();
    }
    function setSource(item) {
      selected = item;
      render();
    }
    sources.forEach(item => {
      const button = make('button', null, 'jp-button jp-source-card');
      button.draggable = true;
      button.onclick = () => setSource(item);
      button.ondragstart = event => {
        event.dataTransfer.effectAllowed = 'copy';
        event.dataTransfer.setData('application/x-jp-source', item.key);
      };
      button.ondragend = () => drop.classList.remove('jp-drag-over');
      buttons.set(item, button);
      cards.append(button);
    });
    drop.ondragover = event => {
      if (!event.dataTransfer.types.includes('application/x-jp-source')) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
      drop.classList.add('jp-drag-over');
    };
    drop.ondragleave = event => {
      if (!drop.contains(event.relatedTarget)) drop.classList.remove('jp-drag-over');
    };
    drop.ondrop = event => {
      drop.classList.remove('jp-drag-over');
      const item = sources.find(entry => entry.key === event.dataTransfer.getData('application/x-jp-source'));
      if (!item) return;
      event.preventDefault();
      setSource(item);
    };
    pin.onclick = () => {
      pinned.push(selected);
      render();
      pins.querySelector('button:last-of-type').focus();
    };
    return render;
  })();

  const travelTimes = { before: 390, after: 240 };
  const railTimes = Array.from({ length: 14 }, (_, step) => {
    const hours = Math.floor(step / 2);
    const wholeHour = hours + (hours === 1 ? ' hour' : ' hours');
    return step % 2
      ? hours === 0 ? t('30 minutes', '30分钟') : t(wholeHour + ' 30 minutes', hours + '小时30分钟')
      : t(wholeHour, hours + '小时');
  });
  const train = (() => {
    const route = $('#rail-route');
    const cars = $$('.jp-train', route);
    const range = $('#rail-progress');
    const play = $('#rail-play');
    let elapsed = reduced.matches ? Number(range.value) : 0;
    let request = 0;
    let previousFrame = null;
    let viewed = false;
    let lastStep = -1;

    function labels() {
      const words = L(railTimes[lastStep]);
      $('#rail-time').textContent = words;
      range.setAttribute('aria-valuetext', words);
      const idle = elapsed >= travelTimes.before ? text.railReplay : text.railPlay;
      const still = elapsed > 0 ? text.railStart : text.railEnd;
      show('#rail-play', request ? text.railPause : reduced.matches ? still : idle);
    }
    function paint() {
      for (const car of cars) {
        const trip = travelTimes[car.dataset.type];
        car.style.setProperty('--rail-position', Math.min(1, elapsed / trip));
      }
      const step = Math.floor(elapsed / 30);
      if (step !== lastStep) {
        lastStep = step;
        range.value = step * 30;
        labels();
      }
    }
    function stop() {
      cancelAnimationFrame(request);
      request = 0;
      previousFrame = null;
      labels();
    }
    function tick(now) {
      if (previousFrame !== null) elapsed = Math.min(travelTimes.before, elapsed + (now - previousFrame) / 17);
      previousFrame = now;
      paint();
      if (elapsed >= travelTimes.before) stop();
      else request = requestAnimationFrame(tick);
    }
    function start() {
      request = requestAnimationFrame(tick);
      labels();
    }
    bindScrubber(range, () => {
      viewed = true;
      elapsed = Number(range.value);
      stop();
      paint();
      labels();
    });
    play.onclick = () => {
      viewed = true;
      if (request) stop();
      else if (reduced.matches) {
        elapsed = elapsed > 0 ? 0 : travelTimes.before;
        paint();
      } else {
        if (elapsed === travelTimes.before) elapsed = 0;
        paint();
        start();
      }
    };
    new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= .4 && !viewed) {
        viewed = true;
        if (!reduced.matches) {
          elapsed = 0;
          paint();
          start();
        }
      } else if (!entry.isIntersecting && request) stop();
    }, { threshold: .4 }).observe(route);
    reduced.addEventListener('change', event => { if (event.matches) stop(); else labels(); });
    paint();
    return labels;
  })();

  // Collect every state, including alternate languages and the quiz's full shuffled bank.
  function recordings(value) {
    if (!value || typeof value !== 'object') return [];
    if (typeof value.en === 'string' && typeof value.zh === 'string') {
      return [[value.en, 'en'], [value.zh, 'zh']];
    }
    return Object.values(value).flatMap(recordings);
  }
  const staticCopy = $$('main [data-zh], main [data-alt-en], main [data-aria-zh]').flatMap(el => {
    if (el.dataset.zh) return [[el.textContent.trim(), 'en'], [el.dataset.zh, 'zh']];
    if (el.dataset.altEn) return [[el.dataset.altEn, 'en'], [el.dataset.altZh, 'zh']];
    return [[el.getAttribute('aria-label'), 'en'], [el.dataset.ariaZh, 'zh']];
  });
  const extraCopy = [
    ...milestones.flatMap(item => recordings(t(
      layers[item.layer].name.en + ' · ' + item.date.en,
      layers[item.layer].name.zh + ' · ' + item.date.zh
    ))),
    ...sources.flatMap(item => ['en', 'zh'].flatMap(lang => [
      [text.remove[lang].replace('{name}', item.title[lang]), lang],
      [item.title[lang] + ' · ' + item.date[lang], lang]
    ])),
    ...Object.values(claims).flatMap(value => recordings(t(
      text.modelClaim.en + ' · ' + value.en, text.modelClaim.zh + ' · ' + value.zh
    ))),
    ...[...new Set(milestones.map(item => item.year))].flatMap(year => [[year, 'en'], [year, 'zh']]),
    ['39', 'en'], ['39', 'zh']
  ];
  Lab.readAll(() => [
    ...staticCopy, ...recordings({ layers, milestones, sources, claims, text, imageCredits, railTimes }),
    ...extraCopy, ...Lab.blockTexts($('main'))
  ]);
  if (Lab.collectAll) {
    const ui = Lab.UI;
    const feedback = quiz.flatMap(item => [
      [ui.wrong.en + item.options[item.answer].en, 'en'],
      [ui.wrong.zh + item.options[item.answer].zh, 'zh']
    ]);
    const counters = ['en', 'zh'].flatMap(lang => {
      const count = quiz.length;
      const finalScores = Array.from({ length: count + 1 }, (_, score) => [
        ui.done[lang].replace('{s}', score).replace('{t}', count), lang
      ]);
      const questions = quiz.map((_, index) => [
        ui.q[lang].replace('{n}', index + 1).replace('{t}', count), lang
      ]);
      return [...questions, ...finalScores];
    });
    Lab.registerPool([...recordings(quiz), ...recordings([ui.right, ui.nextQ, ui.again]), ...feedback, ...counters]);
  }
  Lab.ready(() => {
    const host = $('#quiz');
    Lab.quiz(host, quiz, { count: quiz.length });
    const question = $('.qtext', host);
    const next = $('.qnext', host);
    question.tabIndex = -1;
    $('.feedback', host).setAttribute('role', 'status');
    host.addEventListener('click', event => {
      if (event.detail !== 0) return;
      if (event.target === next) question.focus();
      if (event.target.matches('.opt')) next.focus();
    });
    // The catalog standard is a plain-text field. Reuse the lesson's localized description.
    const standard = $('footer.lab-footer > p');
    const textbook = $('#continue details p');
    if (standard && textbook) standard.replaceChildren(textbook.cloneNode(true).firstChild);
    if (standard && textbook) standard.dataset.zh = textbook.dataset.zh;
  });
  Lab.onLang(() => {
    opening();
    timeline();
    evidence();
    train();
    for (const [selector, words] of [['.lab-voice', text.voice], ['.lab-theme', Lab.UI.theme]]) {
      const button = $(selector);
      if (!button) continue;
      button.setAttribute('aria-label', L(words));
      button.title = L(words);
    }
    $('#source-drop').setAttribute('aria-label', L(text.sourceStrip));
    $$('img[data-alt-en]').forEach(img => { img.alt = Lab.lang === 'zh' ? img.dataset.altZh : img.dataset.altEn; });
    $$('[data-aria-zh]').forEach(el => {
      if (!el.dataset.ariaEn) el.dataset.ariaEn = el.getAttribute('aria-label');
      el.setAttribute('aria-label', Lab.lang === 'zh' ? el.dataset.ariaZh : el.dataset.ariaEn);
    });
  });
})();
