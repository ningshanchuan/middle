(() => {
  'use strict';

  const { $, $$, L, fmt } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const rates = [[60, 80], [80, 120]]; // Fen, indexed by route and then date.
  const start = { era: 0, route: 0, weight: 18 };
  const state = { ...start };
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const routes = [pair('Local', '本埠'), pair('Nonlocal', '外埠')];
  const dates = [pair('November 14', '11月14日'), pair('November 15', '11月15日')];
  const copy = {
    one: pair('This letter fits in one 20 g step.', '这封信按一档计费。'),
    two: pair('The second step counts in full.', '第二档也按20克计费。'),
    pause: pair('Pause preview', '暂停演示'),
    resume: pair('Resume preview', '继续演示'),
    play: pair('Play preview', '播放演示'),
    lighter: pair('Remove one gram', '减轻1克'),
    heavier: pair('Add one gram', '增加1克'),
    gallery: pair('2024 stamps', '2024年邮票'),
    clues: pair('Postmark details', '邮戳细节'),
    noVoice: pair('The comparison could not be read aloud.', '未能朗读邮资对比。'),
    summary: pair(
      '{route}, {weight}. November 14: {old}. November 15: {new}. Selected date: {date}.',
      '{route}平信，{weight}。11月14日的邮资是{old}，11月15日是{new}。当前日期为{date}。'
    )
  };
  const stamps = [
    { fen: 80, reading: pair(
      '¥0.80 was the old nonlocal rate and the new local rate. This stamp came out in 2024.',
      '0.80元是外埠旧资费，也是本埠新资费。这枚邮票是2024年发行的。'
    ) },
    { fen: 120, reading: pair(
      '¥1.20 was the new nonlocal rate for the first 20 g. The stamp with this number came out in 2024.',
      '调资后，20克以内的外埠平信邮资为1.20元。这枚邮票是2024年发行的。'
    ) }
  ];
  const clues = {
    date: pair(
      'The date reads January 27, 2024. The characters above it read Shanghai.',
      '戳上的日期是2024年1月27日。上方的两个字是“上海”。'
    ),
    edge: pair(
      'Follow the black line across the row of perforations, the small holes along the stamp edge. The stamp was already on the paper when the mark was made.',
      '沿黑色印圈看它怎样跨过邮票边缘的齿孔。盖戳时，这枚邮票已经贴在纸上。'
    ),
    missing: pair(
      'The close-up shows where and when it was marked. Look for other evidence of the destination, weight and total postage.',
      '特写能看出盖戳的地点和日期。目的地、原信重量和邮资总额，还要另找证据。'
    )
  };

  const question = (en, zh, options, explanation) => ({
    q: pair(en, zh), options: options.map(texts => pair(...texts)), answer: 0, explain: pair(...explanation)
  });
  const quiz = [
    question('When did the new letter rates take effect?', '信函新资费从哪天起执行？', [
      ['November 15, 2006', '2006年11月15日'], ['November 14, 2006', '2006年11月14日'], ['September 5, 2024', '2024年9月5日']
    ], ['The rate notice gives November 15, 2006. The stamps in the drawer have their own 2024 issue date.', '资费说明写明是2006年11月15日。抽屉里的邮票另有自己的发行日期。']),
    question('Which trip counts as local in the model?', '模型中，哪种寄递属于本埠？', [
      ['Between two addresses in the same county', '在同一县境内的两个地址之间寄递'], ['Between two distant cities', '在相隔很远的两个城市之间寄递'], ['Any trip made by an 18 g letter', '所有18克信件的寄递']
    ], ['A letter sent within the same county qualifies as local. Weight sets the price step.', '在同一县境内寄递属于本埠。重量决定计费档。']),
    question('What changed for a local 18 g letter from November 14 to 15?', '从11月14日到15日，18克本埠平信的邮资怎样变化？', [
      ['From ¥0.60 to ¥0.80', '从0.60元变为0.80元'], ['From ¥0.80 to ¥1.20', '从0.80元变为1.20元'], ['From ¥0.80 to ¥0.60', '从0.80元变为0.60元']
    ], ['The first local weight step cost ¥0.60 on November 14 and ¥0.80 on November 15.', '11月14日本埠首档为0.60元，15日为0.80元。']),
    question('What did a 21 g nonlocal letter cost on November 15, 2006?', '2006年11月15日，21克外埠平信需要多少邮资？', [
      ['¥2.40', '2.40元'], ['¥1.20', '1.20元'], ['¥1.60', '1.60元']
    ], ['The first 20 g cost ¥1.20. The remaining 1 g counted as a second full step.', '前20克按1.20元计费，剩下1克也要按完整的一档计。']),
    question('What is the face value of the 80 fen stamp in yuan?', '面值80分的邮票，换成元是多少？', [
      ['¥0.80', '0.80元'], ['¥8.00', '8.00元'], ['¥80.00', '80.00元']
    ], ['The number printed on the stamp is its face value. Since 100 fen make one yuan, 80 fen is ¥0.80.', '票上印出的金额就是面值。100分等于1元，所以80分等于0.80元。']),
    question('Why would the Songhua Lake stamp be out of place on a model 2006 envelope?', '为什么松花湖邮票不该出现在模拟的2006年信封上？', [
      ['That design was issued in 2024.', '这枚邮票到2024年才发行。'], ['The design shows a lake.', '票面上画的是湖。'], ['The new nonlocal rate for 18 g was ¥0.60.', '调资后，18克外埠平信邮资为0.60元。']
    ], ['Its ¥1.20 matches a 2006 rate. The issue notice dates the stamp itself to 2024.', '它的1.20元与2006年的一项资费相同。这枚邮票的发行时间是2024年。']),
    question('What does the photographed postmark directly show?', '照片里的邮戳直接提供了哪条线索？', [
      ['Shanghai and January 27, 2024', '上海，2024年1月27日'], ['The letter’s exact weight', '信件的准确重量'], ['The name of the person who received it', '收信人的姓名']
    ], ['The ink gives a place and a date. Check the full envelope and other records for the remaining details.', '戳上的字给出了地点和日期。其他细节要查完整信封和别的记录。']),
    question('Which sources help check if a real letter used the expected postage?', '想核对一封真信的邮资是否符合规定，该查哪些资料？', [
      ['The date and route on the cover, weight and service evidence, and a rate notice', '信封上的日期和寄递范围、重量和服务类别的线索，以及当时的资费说明'],
      ['The stamp landscape and its colors', '邮票上的风景和配色'], ['Only a list of 2024 stamp designs', '只查2024年的邮票图案目录']
    ], ['The cover gives clues about one mailing. The rate notice provides the rule for that date and service.', '信封留下的是一次寄递的线索。资费说明给出对应日期和服务的计费规则。'])
  ];

  const money = fen => Lab.lang === 'zh' ? `${(fen / 100).toFixed(2)}元` : `¥${(fen / 100).toFixed(2)}`;
  const grams = value => Lab.lang === 'zh' ? `${value}克` : `${value} g`;
  const units = weight => Math.ceil(weight / 20);
  const total = (route, era, weight) => units(weight) * rates[route][era];
  const deskState = () => ({ ...state, ...edit?.changes });
  const comparison = () => {
    const { route, era, weight } = deskState();
    return fmt(copy.summary, {
      route: L(routes[route]), weight: grams(weight), date: L(dates[era]),
      old: money(total(route, 0, weight)), new: money(total(route, 1, weight))
    });
  };
  const announce = () => { $('#post-announcement').textContent = comparison(); };

  let preview = 'ready';
  let timer = null;
  let previewStart = 0;
  const previewDelay = 1650;
  let remaining = previewDelay;
  let visible = true;
  let stamp = 0;
  let clue = 'missing';
  let edit = null;

  function buttonStates(selector, key, value) {
    $$(selector).forEach(button => button.setAttribute('aria-pressed', String(button.dataset[key] === String(value))));
  }

  function renderDesk() {
    const { era, route, weight } = deskState();
    const weightText = grams(weight);
    const price = money(total(route, era, weight));
    $('#post-track').dataset.era = era;
    $('#envelope-route').textContent = `${L(routes[route])} · ${weightText}`;
    $('#envelope-cost').textContent = price;
    const slider = $('#letter-weight');
    slider.value = weight;
    slider.setAttribute('aria-valuetext', weightText);
    $('#lighter').disabled = weight <= +slider.min;
    $('#heavier').disabled = weight >= +slider.max;
    $('#weight-value').textContent = weightText;
    $('#table-weight').textContent = weightText;
    $('#weight-reason').textContent = L(units(weight) === 1 ? copy.one : copy.two);
    $('#post-formula').textContent = `${units(weight)} × ${money(rates[route][era])} = ${price}`;
    $$('.post-step-fill i').forEach((fill, index) => {
      fill.style.transform = `scaleX(${Math.max(0, Math.min(20, weight - index * 20)) / 20})`;
    });
    buttonStates('[data-era-button]', 'eraButton', era);
    buttonStates('[data-route]', 'route', route);
    $$('.post-bar-row').forEach(row => {
      const column = +row.dataset.barEra;
      const value = total(route, column, weight);
      row.classList.toggle('is-current', column === era);
      $('i', row).style.transform = `scaleX(${value / 240})`;
      $('b', row).textContent = money(value);
    });
    $$('[data-total]').forEach(cell => {
      const [row, column] = cell.dataset.total.split(',').map(Number);
      const selected = row === route && column === era;
      cell.textContent = money(total(row, column, weight));
      cell.classList.toggle('is-current', selected);
      if (selected) cell.setAttribute('aria-current', 'true');
      else cell.removeAttribute('aria-current');
    });
    renderPlayback();
  }

  function renderPlayback() {
    const label = preview === 'playing' ? copy.pause : preview === 'paused' ? copy.resume : copy.play;
    $('#play-post').textContent = L(label);
  }

  function clearTimer() {
    if (timer === null) return;
    clearTimeout(timer);
    timer = null;
    remaining = Math.max(0, remaining - (performance.now() - previewStart));
  }

  function schedulePreview() {
    if (timer !== null || edit || !visible || document.hidden || preview !== 'playing') return;
    previewStart = performance.now();
    timer = setTimeout(() => {
      timer = null;
      preview = 'ready';
      state.era = 1;
      renderDesk();
      announce();
    }, remaining);
  }

  function playPreview() {
    if (preview !== 'paused') {
      state.era = 0;
      remaining = previewDelay;
    }
    preview = 'playing';
    renderDesk();
    schedulePreview();
  }

  function stopPreview(next = 'ready') {
    clearTimer();
    preview = next;
    renderPlayback();
  }

  function clearEdit() {
    if (!edit) return;
    const track = $('#post-track');
    edit = null;
    track.style.removeProperty('--drag-shift');
    track.classList.remove('is-dragging');
  }

  function changeDesk(changes, shouldAnnounce = true) {
    clearEdit();
    stopPreview();
    Object.assign(state, changes);
    renderDesk();
    if (shouldAnnounce) announce();
  }

  function wireDirectInput() {
    const track = $('#post-track');
    const envelope = $('.post-mail', track);
    const slider = $('#letter-weight');
    let cancelledSlider = null;

    function begin(event, changes) {
      if (edit || event.button !== 0 || !event.isPrimary) return false;
      edit = { id: event.pointerId, changes };
      clearTimer();
      return true;
    }

    function finish(pointerId, commit) {
      if (!edit || pointerId !== edit.id) return;
      const { changes } = edit;
      clearEdit();
      if (commit) changeDesk(changes);
      else {
        renderDesk();
        schedulePreview();
      }
    }

    envelope.addEventListener('pointerdown', event => {
      if (!begin(event, { era: state.era })) return;
      event.preventDefault();
      const bounds = track.getBoundingClientRect();
      const face = envelope.getBoundingClientRect();
      // Start where the moving envelope is painted, including during a preview.
      const center = face.left + face.width / 2;
      edit.grab = event.clientX - center;
      track.style.setProperty('--drag-shift', `${center - bounds.left - bounds.width / 2}px`);
      track.classList.add('is-dragging');
      envelope.setPointerCapture(event.pointerId);
    });
    envelope.addEventListener('pointermove', event => {
      if (edit?.id !== event.pointerId || edit.grab === undefined) return;
      const bounds = track.getBoundingClientRect();
      const center = Math.max(.25, Math.min(.75, (event.clientX - edit.grab - bounds.left) / bounds.width));
      track.style.setProperty('--drag-shift', `${(center - .5) * bounds.width}px`);
      const era = center >= .5 ? 1 : 0;
      if (era === edit.changes.era) return;
      edit.changes.era = era;
      renderDesk();
    });
    envelope.addEventListener('lostpointercapture', event => finish(event.pointerId, false));

    slider.addEventListener('pointerdown', event => begin(event, { weight: state.weight }));
    slider.addEventListener('input', () => {
      if (cancelledSlider !== null) {
        slider.value = state.weight;
        return;
      }
      const weight = Number(slider.value);
      if (edit?.changes.weight !== undefined) {
        edit.changes.weight = weight;
        renderDesk();
      } else changeDesk({ weight }, false);
    });
    slider.addEventListener('change', () => { if (!edit) announce(); });
    slider.addEventListener('lostpointercapture', event => finish(event.pointerId, false));
    window.addEventListener('pointerup', event => {
      if (cancelledSlider === event.pointerId) cancelledSlider = null;
      finish(event.pointerId, true);
    });
    window.addEventListener('pointercancel', event => {
      if (cancelledSlider === event.pointerId) cancelledSlider = null;
      finish(event.pointerId, false);
    });
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !edit) return;
      // The native slider can still emit inputs until the pointer is lifted.
      if (edit.changes.weight !== undefined) cancelledSlider = edit.id;
      finish(edit.id, false);
    });
  }

  function renderStamp() {
    const item = stamps[stamp];
    buttonStates('[data-stamp]', 'stamp', stamp);
    $$('[data-fen]').forEach(cell => cell.classList.toggle('is-match', Number(cell.dataset.fen) === item.fen));
    $('#stamp-reading').textContent = L(item.reading);
  }

  function renderClue() {
    buttonStates('[data-clue-button]', 'clueButton', clue);
    $('#post-photo').dataset.clue = clue;
    $('#clue-reading').textContent = L(clues[clue]);
  }

  function registerReadings() {
    const rows = entries => entries.flatMap(item => [[item.en, 'en'], [item.zh, 'zh']]);
    // Include closed details, controls, hidden-on-load media fallbacks and all exhibit states.
    const plain = markup => {
      const template = document.createElement('template');
      template.innerHTML = markup;
      $$('rt, rp', template.content).forEach(note => note.remove());
      return template.content.textContent;
    };
    const fixed = $$('header [data-zh], main [data-zh], main [data-zh-html]').map(el => el.dataset.zhHtml
      ? pair(plain(el.dataset.enHtml ?? el.innerHTML), plain(el.dataset.zhHtml))
      : pair(el.dataset.en ?? el.textContent, el.dataset.zh));
    const { summary, ...labels } = copy;
    const scene = [...Object.values(labels), ...routes, ...dates, ...stamps.map(item => item.reading), ...Object.values(clues)];
    Lab.readAll(() => rows([...fixed, ...scene]));
    if (Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(rows(quiz.flatMap(q => [q.q, ...q.options, q.explain, pair(
        Lab.UI.wrong.en + q.options[q.answer].en,
        Lab.UI.wrong.zh + q.options[q.answer].zh
      )]).concat([Lab.UI.right, Lab.UI.nextQ, Lab.UI.again])));
    }
  }

  Lab.ready(() => {
    $$('.post-time button').forEach(button => button.addEventListener('click', () => changeDesk({ era: +button.dataset.eraButton })));
    $$('.post-route-buttons button').forEach(button => button.addEventListener('click', () => changeDesk({ route: +button.dataset.route })));
    wireDirectInput();
    $('#lighter').addEventListener('click', () => changeDesk({ weight: state.weight - 1 }));
    $('#heavier').addEventListener('click', () => changeDesk({ weight: state.weight + 1 }));
    $('#reset-post').addEventListener('click', () => changeDesk(start));
    $('#replay-post').addEventListener('click', () => {
      changeDesk(start, false);
      playPreview();
    });
    $('#play-post').addEventListener('click', () => {
      if (preview === 'playing') stopPreview('paused');
      else playPreview();
    });
    const hear = $('#hear-post');
    const voiceMessage = $('#post-voice-message');
    let voiceRequest = 0;
    hear.hidden = !window.speechSynthesis;
    hear.addEventListener('click', () => {
      voiceMessage.hidden = true;
      const request = ++voiceRequest;
      Lab.speak(comparison(), {
        onend: ok => {
          if (ok || request !== voiceRequest) return;
          voiceMessage.textContent = L(copy.noVoice);
          voiceMessage.hidden = false;
        }
      });
    });

    $$('[data-stamp]').forEach(button => button.addEventListener('click', () => {
      stamp = +button.dataset.stamp;
      renderStamp();
    }));
    $$('[data-clue-button]').forEach(button => button.addEventListener('click', () => {
      clue = button.dataset.clueButton;
      renderClue();
    }));

    $$('.post-mat img, .post-photo img').forEach(img => {
      const frame = img.closest('.post-mat, .post-photo');
      const show = () => {
        frame.classList.remove('image-failed');
        frame.classList.add('has-image');
      };
      const fallback = () => {
        frame.classList.remove('has-image');
        frame.classList.add('image-failed');
      };
      img.addEventListener('load', show);
      img.addEventListener('error', fallback);
      if (img.complete) {
        if (img.naturalWidth) show();
        else fallback();
      }
    });

    function syncVisibility() {
      if (visible && !document.hidden) schedulePreview();
      else clearTimer();
    }
    if ('IntersectionObserver' in window) {
      visible = false;
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting && entry.intersectionRatio >= .25;
        syncVisibility();
      }, { threshold: .25 });
      observer.observe($('#post-track'));
    }
    document.addEventListener('visibilitychange', syncVisibility);
    reducedMotion.addEventListener('change', event => {
      if (event.matches && preview === 'playing') stopPreview('paused');
    });

    const quizHost = $('#post-quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    $('.qtext', quizHost).tabIndex = -1;
    $('.feedback', quizHost).setAttribute('role', 'status');
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) $('.qnext', quizHost).focus();
      if (event.target.closest('.qnext')) $('.qtext', quizHost).focus();
    });
    registerReadings();
    // The lesson already has its own bilingual curriculum line beside the sources.
    const footerStandard = $('.lab-footer > p');
    if (footerStandard) footerStandard.hidden = true;

    Lab.onLang(() => {
      $('#lighter').setAttribute('aria-label', L(copy.lighter));
      $('#heavier').setAttribute('aria-label', L(copy.heavier));
      $('#stamp-gallery').setAttribute('aria-label', L(copy.gallery));
      $('#clue-buttons').setAttribute('aria-label', L(copy.clues));
      const photo = $('.post-photo img');
      photo.dataset.altEn ??= photo.alt;
      photo.alt = Lab.lang === 'zh' ? photo.dataset.altZh : photo.dataset.altEn;
      const title = $('h1');
      const crumb = $('.lab-nav .crumb .t span');
      document.title = `${title.textContent} · ${L(Lab.UI.home)}`;
      if (crumb) crumb.textContent = title.textContent;
      voiceRequest++;
      voiceMessage.hidden = true;
      $('#post-announcement').textContent = '';
      renderDesk();
      renderStamp();
      renderClue();
    });

    if (!reducedMotion.matches && !Lab.collectAll) {
      preview = 'playing';
      renderPlayback();
      schedulePreview();
    }
  });
})();
