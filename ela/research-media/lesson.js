(() => {
  const { $, $$, L } = Lab;
  const escape = value => String(value).replace(/[&<>"]/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'
  })[char]);
  const local = value => escape(L(value));
  const editor = t('Editor’s note', '编辑笔记');

  function switchPanel(id, index) {
    Array.from($(id).children).forEach((panel, i) => {
      panel.inert = i !== index;
    });
  }

  function markSelection(id, index) {
    Array.from($(id).children).forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === index));
    });
  }

  function buttons(id, choices) {
    $(id).innerHTML = choices.map((label, i) =>
      `<button type="button" data-choice="${i}">${local(label)}</button>`).join('');
  }

  function chooseFrom(id, choose) {
    $(id).addEventListener('click', event => {
      const button = event.target.closest('[data-choice]');
      if (button) choose(Number(button.dataset.choice));
    });
  }

  // The print moves once, then stays on the close-up. Any manual input takes over.
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const zoom = $('#moon-zoom');
  const play = $('#moon-play');
  const print = $('#moon-print');
  let moonFrame = 0;
  let lastZoom = -1;
  let autoStarted = false;
  function renderZoom(amount) {
    print.style.transform = `scale(${amount / 100})`;
    const step = Math.round(amount);
    if (step === lastZoom) return;
    lastZoom = step;
    zoom.value = step;
    zoom.setAttribute('aria-valuetext', L(t(`${step}% of original size`, `原尺寸的 ${step}%`)));
    $('#moon-value').value = `${(step / 100).toFixed(2)}×`;
  }

  function renderPlay() {
    const label = moonFrame ? t('Pause', '暂停') :
      Number(zoom.value) === Number(zoom.max) ? t('Replay', '重播') : t('Play zoom', '播放缩放');
    // Lab applies its static translations before this callback.
    play.textContent = L(label);
    play.dataset.en = label.en;
    play.dataset.zh = label.zh;
  }

  function pauseZoom() {
    cancelAnimationFrame(moonFrame);
    moonFrame = 0;
    renderPlay();
  }

  function playZoom() {
    const end = Number(zoom.max);
    const from = Number(zoom.value) === end ? Number(zoom.min) : Number(zoom.value);
    if (motion.matches) {
      renderZoom(Number(zoom.value) === end ? from : end);
      renderPlay();
      return;
    }
    let start;
    const duration = 7200 * (end - from) / (end - Number(zoom.min));
    function animate(now) {
      start ??= now;
      const progress = Math.min(1, (now - start) / duration);
      const eased = progress * progress * (3 - 2 * progress);
      renderZoom(from + (end - from) * eased);
      if (progress < 1) moonFrame = requestAnimationFrame(animate);
      else pauseZoom();
    }
    moonFrame = requestAnimationFrame(animate);
    renderPlay();
  }

  zoom.addEventListener('focus', () => { autoStarted = true; pauseZoom(); });
  zoom.addEventListener('input', () => {
    pauseZoom();
    renderZoom(Number(zoom.value));
  });
  play.addEventListener('click', () => {
    autoStarted = true;
    if (moonFrame) pauseZoom();
    else playZoom();
  });
  motion.addEventListener('change', () => { if (motion.matches) pauseZoom(); });
  const printVisibility = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !motion.matches) {
      if (!autoStarted) { autoStarted = true; playZoom(); }
    } else if (moonFrame) pauseZoom();
  }, { threshold: .15 });
  printVisibility.observe($('.moon-stage'));

  let source = 0;
  let lens = 0;
  function showSource() {
    switchPanel('#source-cards', source);
    markSelection('#source-options', source);
    markSelection('#source-lenses', lens);
    $$('.source-rows').forEach(list => Array.from(list.children).forEach((row, i) => {
      row.classList.toggle('lit', i === lens);
    }));
  }
  chooseFrom('#source-options', index => { source = index; showSource(); });
  $$('#source-lenses button').forEach((button, i) => {
    button.addEventListener('click', () => { lens = i; showSource(); });
  });

  function renderSources() {
    buttons('#source-options', sources.map(entry => entry.label));
    $('#source-cards').innerHTML = sources.map(entry => `
      <article class="tear-sheet">
        <h4>${local(entry.title)}</h4>
        <dl class="key-diagram source-rows">${sourceFields.map((label, i) =>
          `<div><dt>${local(label)}</dt><dd>${local(entry.fields[i])}</dd></div>`).join('')}</dl>
        <p class="editor-note"><b>${local(editor)}.</b> ${local(entry.use)}</p>
      </article>`).join('');
    showSource();
  }

  const headlineRange = $('#headline-range');
  const flags = $('#headline-flags');
  function showHeadline() {
    const index = Number(headlineRange.value);
    switchPanel('#headline-cards', index - 1);
    $('#headline-value').value = `${index} / ${headlines.length}`;
    headlineRange.setAttribute('aria-valuetext', L(t(
      `Headline ${index} of ${headlines.length}`, `第 ${index} 条，共 ${headlines.length} 条`
    )));
  }
  headlineRange.addEventListener('input', showHeadline);
  flags.addEventListener('click', () => {
    const visible = $('#headlines').toggleAttribute('data-flags');
    flags.setAttribute('aria-pressed', String(visible));
  });
  function renderHeadlines() {
    const highlight = value => local(value).replace(/\{([^}]+)\}/g, '<mark>$1</mark>');
    $('#headline-cards').innerHTML = headlines.map(entry => `
      <article class="news-slip">
        <h4>${highlight(entry.title)}</h4>
        <p class="byline">${highlight(entry.line)}</p>
        <p class="editor-note"><b>${local(editor)}.</b> ${local(entry.note)}</p>
      </article>`).join('');
    showHeadline();
  }

  const photoStage = $('#photoBox');
  const photoCanvas = $('canvas', photoStage);
  const photoRange = $('#photo-wipe');
  const versions = [document.createElement('canvas'), document.createElement('canvas')];
  let edit = 1;

  function drawPhoto() {
    const context = photoCanvas.getContext('2d');
    const width = photoCanvas.width;
    const height = photoCanvas.height;
    const split = Math.round(width * Number(photoRange.value) / 100);
    context.drawImage(versions[1], 0, 0);
    if (split > 0) context.drawImage(versions[0], 0, 0, split, height, 0, 0, split, height);
  }

  function resizePhoto() {
    const scale = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.round(photoStage.clientWidth * scale);
    const height = Math.round(photoStage.clientHeight * scale);
    if (!width || !height) return;
    photoCanvas.width = width;
    photoCanvas.height = height;
    versions.forEach((canvas, i) => {
      canvas.width = width;
      canvas.height = height;
      drawPark(canvas.getContext('2d'), width, height, i === 1);
    });
    drawPhoto();
  }

  function wipePhoto() {
    $('#photo-divider').style.transform = `translateX(${photoRange.value}%)`;
    $('#photo-value').value = `${photoRange.value}%`;
    photoRange.setAttribute('aria-valuetext', L(t(
      `${photoRange.value}% original scene`, `原始画面占 ${photoRange.value}%`
    )));
    $('.photo-before').style.visibility = Number(photoRange.value) < 25 ? 'hidden' : '';
    $('.photo-after').style.visibility = Number(photoRange.value) > 75 ? 'hidden' : '';
    if (versions[0].width === photoCanvas.width) drawPhoto();
  }
  photoRange.addEventListener('input', wipePhoto);
  resizePhoto();
  new ResizeObserver(resizePhoto).observe(photoStage);

  function dragDivider(event) {
    const box = photoStage.getBoundingClientRect();
    photoRange.value = Math.round((event.clientX - box.left) * 100 / box.width);
    wipePhoto();
  }

  photoStage.addEventListener('pointerdown', event => {
    if (event.target.closest('button') || event.button !== 0) return;
    photoStage.setPointerCapture(event.pointerId);
    dragDivider(event);
  });
  photoStage.addEventListener('pointermove', event => {
    if (photoStage.hasPointerCapture(event.pointerId)) dragDivider(event);
  });

  function showEdit() {
    switchPanel('#photo-notes', edit);
    markSelection('#photo-options', edit);
    markSelection('#photo-markers', edit);
  }
  function chooseEdit(index) {
    edit = index;
    photoRange.value = edits[index].wipe;
    wipePhoto();
    showEdit();
  }
  chooseFrom('#photo-options', chooseEdit);
  chooseFrom('#photo-markers', chooseEdit);
  $('#photo-reset').addEventListener('click', () => {
    edit = 1;
    photoRange.value = 42;
    wipePhoto();
    showEdit();
  });

  function renderPhoto() {
    buttons('#photo-options', edits.map(entry => entry.label));
    $('#photo-markers').innerHTML = edits.map((entry, index) =>
      `<button class="photo-pin" type="button" data-choice="${index}" aria-label="${local(entry.label)}" style="left:${entry.x * 100}%;top:${entry.y * 100}%">${index + 1}</button>`).join('');
    $('#photo-notes').innerHTML = edits.map((entry, index) =>
      `<p><b>${index + 1}. ${local(entry.label)}.</b> ${local(entry.note)}</p>`).join('');
    showEdit();
    wipePhoto();
  }

  let tab = 2;
  function showTab(index) {
    tab = index;
    markSelection('#browser-tabs', tab);
    switchPanel('#browser-pages', tab);
  }
  chooseFrom('#browser-tabs', showTab);
  function renderBrowser() {
    buttons('#browser-tabs', browserPages.map(entry => entry.label));
    $('#browser-pages').innerHTML = browserPages.map(entry => `
      <article class="browser-page">
        <p class="browser-address" data-noread>${local(entry.address)}</p>
        <div class="browser-content">
          <h4>${local(entry.title)}</h4>
          <dl class="key-diagram">${entry.snippets.map(([name, text]) =>
            `<dt>${local(name)}</dt><dd>${local(text)}</dd>`).join('')}</dl>
        </div>
      </article>`).join('');
    showTab(tab);
  }

  const baseline = $('#data-base');
  function showData() {
    const trueRate = Number(baseline.value);
    const falseRate = Math.round(17 * trueRate) / 10;
    $('#true-value').value = $('#data-value').value = `${trueRate}%`;
    $('#false-value').value = `${falseRate}%`;
    $('#true-bar').style.width = `${trueRate}%`;
    $('#false-bar').style.width = `${falseRate}%`;
    baseline.setAttribute('aria-valuetext', L(t(
      `${trueRate}% for true stories, ${falseRate}% for false stories`,
      `真消息 ${trueRate}%，假消息 ${falseRate}%`
    )));
  }
  baseline.addEventListener('input', showData);

  // This includes the inactive examples that reserve space in the switchboards.
  Lab.readAll(() => $$('.switchboard :is(h4,p,dt,dd):not([data-noread]), .deeper .linkcard :is(h4,p)')
    .flatMap(element => {
      const unit = Lab.readUnits(element);
      return unit ? unit.parts.map(part => [part, unit.lang]) : [];
    }));

  Lab.onLang(() => {
    print.alt = L(t(
      'Lithograph showing winged people by a waterfall on an imaginary Moon',
      '石版画：想象中的月球上，长翅膀的人聚在瀑布旁'
    ));
    $('#truman-print').alt = L(t(
      'Harry Truman holding up the incorrect Dewey Defeats Truman front page',
      '哈里·杜鲁门举起头版误印“杜威击败杜鲁门”的报纸'
    ));
    const currentZoom = Number(zoom.value);
    lastZoom = -1;
    renderZoom(currentZoom);
    renderPlay();
    renderSources();
    renderHeadlines();
    renderPhoto();
    renderBrowser();
    showData();
    window.LabPinyin?.refresh();
    if (document.documentElement.classList.contains('media-preparing')) {
      requestAnimationFrame(() => document.documentElement.classList.remove('media-preparing'));
    }
  });
})();
