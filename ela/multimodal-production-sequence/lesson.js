(() => {
  'use strict';

  const { panels, topics, gallery, text, quiz } = window.MuseumGuide;
  const { $, $$, L } = Lab;
  const asset = 'multimodal-production-sequence/';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const button = (label, className = '') => {
    const control = document.createElement('button');
    control.type = 'button';
    control.className = 'guide-button ' + className;
    control.textContent = label;
    return control;
  };
  const span = (label, className = '') => {
    const node = document.createElement('span');
    node.className = className;
    node.textContent = label;
    return node;
  };
  const pressed = (control, value) => control.setAttribute('aria-pressed', String(value));

  const stage = $('#gallery-stage');
  const galleryImage = $('#gallery-image');
  const galleryCamera = $('#gallery-camera');
  const galleryPanels = $('#gallery-panels');
  const galleryPlay = $('#gallery-play');
  const galleryZoom = $('#gallery-zoom');
  let layout = 'whole';
  let playing = !motion.matches;
  let galleryVisible = false;
  let firstStop = true;
  let timer;

  function renderZoom(value) {
    galleryZoom.value = value;
    const label = value + '%';
    galleryZoom.setAttribute('aria-valuetext', label);
    $('#gallery-value').value = label;
    galleryCamera.style.setProperty('--zoom', value / 100);
    galleryCamera.style.setProperty('--spotlight', layout === 'detail' ? 1 : Math.min(1, (value - 100) / 65));
  }

  function showLayout(value) {
    layout = value;
    galleryCamera.removeAttribute('data-manual');
    renderZoom(layout === 'whole' ? 100 : 220);
    renderGallery();
  }

  function renderGallery() {
    stage.dataset.layout = layout;
    $$('[data-layout-choice]').forEach(control => pressed(control, control.dataset.layoutChoice === layout));
    galleryPlay.textContent = L(playing ? text.pause : text.play);
    const sample = gallery[layout];
    galleryPanels.replaceChildren(...sample.panels.map((line, index) => {
      const item = document.createElement('li');
      const title = document.createElement('p');
      title.className = 'gallery-route-name';
      title.textContent = L(Object.values(panels)[index].name);
      const copy = document.createElement('p');
      copy.textContent = L(line);
      item.append(title, copy);
      return item;
    }));
    $('#gallery-focus').textContent = L(sample.focus);
  }

  function scheduleGallery() {
    clearTimeout(timer);
    if (!playing || !galleryVisible || document.hidden) return;
    timer = setTimeout(() => {
      firstStop = false;
      showLayout(layout === 'whole' ? 'detail' : 'whole');
      scheduleGallery();
    }, firstStop ? 2800 : 5400);
  }

  $$('[data-layout-choice]').forEach(control => control.addEventListener('click', () => {
    playing = false;
    showLayout(control.dataset.layoutChoice);
    scheduleGallery();
  }));
  galleryPlay.addEventListener('click', () => {
    playing = !playing;
    firstStop = false;
    if (playing) showLayout(layout === 'whole' ? 'detail' : 'whole');
    else renderGallery();
    scheduleGallery();
  });
  galleryZoom.addEventListener('input', () => {
    playing = false;
    galleryCamera.dataset.manual = '';
    renderZoom(galleryZoom.valueAsNumber);
    galleryPlay.textContent = L(text.play);
    scheduleGallery();
  });
  new IntersectionObserver(([entry]) => {
    galleryVisible = entry.isIntersecting;
    scheduleGallery();
  }, { threshold: .25 }).observe(galleryImage);
  document.addEventListener('visibilitychange', scheduleGallery);
  motion.addEventListener('change', () => {
    if (motion.matches) playing = false;
    renderGallery();
    scheduleGallery();
  });

  const audience = $('#guide-audience');
  const purpose = $('#guide-purpose');
  const visualSelect = $('#guide-visual');
  const factList = $('#guide-facts');
  const order = $('#panel-order');
  const copyInput = $('#panel-copy');
  const captionInput = $('#guide-caption');
  const descriptionInput = $('#guide-description');
  const visualNote = $('#visual-note');
  const previewFigure = $('#visitor-figure');
  const previewVisual = $('#visitor-visual');
  const previewDescription = $('#visitor-description');
  const previewCredit = $('#visitor-credit');
  const hideVisual = $('#hide-visual');
  const previous = $('#previous-panel');
  const next = $('#next-panel');
  const hear = $('#hear-panel');
  const checks = $$('[data-check]');
  const hearLabel = { en: hear.dataset.en ?? hear.textContent, zh: hear.dataset.zh };
  const panelKeys = Object.keys(panels);
  const editTitles = { opening: text.editOpening, evidence: text.editEvidence, closing: text.editClosing };
  const audiences = { first: text.firstVisit, returning: text.returning };
  const purposes = { notice: text.notice, explain: text.explain };

  const drafts = new Map();
  let topicId = 'whale';
  let active = 'evidence';
  let textOnly = false;
  let caseMode = 'caption';
  let mountedVisual = '';
  let reading = false;
  let speechVersion = 0;

  const topic = () => topics[topicId];
  function draft() {
    const key = topicId + ':' + Lab.lang;
    if (!drafts.has(key)) {
      drafts.set(key, {
        audience: 'first',
        purpose: 'notice',
        facts: [],
        order: [...panelKeys],
        copy: Object.fromEntries(panelKeys.map(panel => [panel, L(topic().copy[panel])])),
        visual: 'diagram',
        visualCopy: Object.fromEntries(Object.entries(topic().visuals).map(([key, visual]) => [key, {
          caption: L(visual.caption), description: L(visual.description)
        }])),
        checks: {}
      });
    }
    return drafts.get(key);
  }

  function currentVisualCopy() {
    const state = draft();
    return state.visualCopy[state.visual];
  }

  function panelPosition(panel, index) {
    return L(text.panelPosition).replace('{panel}', L(panels[panel].name))
      .replace('{index}', index + 1).replace('{total}', panelKeys.length);
  }

  function fillSelect(select, options, value) {
    select.replaceChildren(...Object.entries(options).map(([key, label]) => new Option(L(label), key)));
    select.value = value;
  }

  function renderBrief() {
    const state = draft();
    fillSelect(audience, audiences, state.audience);
    fillSelect(purpose, purposes, state.purpose);
    const audienceTip = state.audience === 'first' ? text.firstHint : text.returnHint;
    const purposeTip = state.purpose === 'notice' ? text.noticeHint : text.explainHint;
    $('#audience-hint').replaceChildren(span(L(audienceTip)), ' ', span(L(purposeTip)));
  }

  function renderFacts() {
    factList.replaceChildren(...topic().facts.map((fact, index) => {
      const item = document.createElement('div');
      item.className = 'fact-item';
      const toggle = button('', 'fact-toggle');
      const mark = span('+', 'fact-mark');
      mark.setAttribute('aria-hidden', 'true');
      const words = span('', 'fact-words');
      words.append(span(L(fact.text)), span(L(fact.label), 'fact-label'));
      toggle.append(mark, words);
      toggle.dataset.fact = index;
      const link = document.createElement('a');
      link.className = 'guide-button fact-link';
      link.href = fact.source.url;
      link.target = '_blank';
      link.rel = 'noopener';
      link.setAttribute('aria-label', L(fact.source.name));
      link.textContent = L(text.source);
      item.append(toggle, link);
      return item;
    }));
    renderPins();
  }

  function renderPins() {
    const state = draft();
    $$('[data-fact]').forEach(control => {
      const selected = state.facts.includes(Number(control.dataset.fact));
      pressed(control, selected);
      control.firstElementChild.textContent = selected ? '✓' : '+';
    });
    $('#fact-status').textContent = L(state.facts.length === 2 ? text.factLimit : text.factReady);
  }

  function renderOrder() {
    const state = draft();
    const priorFocus = order.contains(document.activeElement) && document.activeElement.dataset.panel;
    order.replaceChildren(...state.order.map((panel, index) => {
      const control = button('');
      control.dataset.panel = panel;
      const number = span(String(index + 1));
      number.setAttribute('aria-hidden', 'true');
      control.append(number, span(L(panels[panel].name)));
      control.setAttribute('aria-label', panelPosition(panel, index));
      pressed(control, panel === active);
      return control;
    }));
    if (priorFocus) order.querySelector('[data-panel="' + priorFocus + '"]').focus({ preventScroll: true });
    $$('[data-move]').forEach(control => {
      const target = state.order.indexOf(active) + Number(control.dataset.move);
      control.setAttribute('aria-disabled', String(target < 0 || target >= state.order.length));
    });
  }

  function renderEditor() {
    const state = draft();
    $('#edit-title').textContent = L(editTitles[active]);
    $('#panel-tip').textContent = L(panels[active].tip);
    copyInput.value = state.copy[active];
    $('#visual-editor').hidden = active !== 'evidence';
    fillSelect(visualSelect, Object.fromEntries(Object.entries(topic().visuals).map(([key, visual]) => [key, visual.name])), state.visual);
    const { caption, description } = currentVisualCopy();
    captionInput.value = caption;
    descriptionInput.value = description;
    visualNote.textContent = '';
  }

  function drawBones(canvas) {
    const c = canvas.getContext('2d');
    if (!c) return;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    function path(color, width, draw) {
      c.beginPath();
      c.strokeStyle = color;
      c.lineWidth = width;
      draw();
      c.stroke();
    }
    const bone = '#f3d69f';
    const shade = '#b5915f';
    path(shade, 9, () => {
      c.moveTo(42, 139);
      c.bezierCurveTo(140, 92, 231, 128, 329, 90);
      c.bezierCurveTo(408, 59, 481, 67, 530, 72);
    });
    for (let i = 0; i < 26; i++) {
      const x = 48 + i * 18;
      const y = 135 - i * 2.7 - 11 * Math.sin(i * .32);
      path(bone, 5, () => {
        c.moveTo(x - 5, y + 9);
        c.lineTo(x + 5, y + 4);
        c.lineTo(x + 3, y - 4);
      });
    }
    for (let i = 0; i < 10; i++) {
      const x = 258 + i * 23;
      const y = 108 - i * 4.2;
      const reach = Math.sin((i + 1) * Math.PI / 12) * 55;
      path(i % 3 === 0 ? shade : bone, 5.5, () => {
        c.moveTo(x, y);
        c.bezierCurveTo(x - 20, y + reach * .6, x - 24, y + reach + 22, x - 8, y + reach + 38);
      });
    }
    path(bone, 7, () => {
      c.moveTo(523, 73);
      c.quadraticCurveTo(547, 40, 579, 54);
      c.lineTo(664, 66);
      c.lineTo(688, 79);
      c.lineTo(576, 85);
      c.quadraticCurveTo(547, 84, 523, 73);
      c.moveTo(540, 82);
      c.quadraticCurveTo(580, 130, 675, 101);
    });
    path(shade, 3, () => {
      for (let i = 0; i < 10; i++) {
        const x = 576 + i * 9;
        c.moveTo(x, 85);
        c.lineTo(x - 1, 93);
      }
    });
    const flipper = '#a0e2d3';
    path(flipper, 10, () => {
      c.moveTo(468, 91);
      c.lineTo(442, 116);
      c.lineTo(414, 139);
    });
    path(flipper, 5, () => {
      c.moveTo(442, 123);
      c.lineTo(415, 147);
      for (let i = 0; i < 4; i++) {
        c.moveTo(415 + i, 139 + i * 3);
        c.lineTo(376 - i * 4, 162 + i * 9);
        c.lineTo(362 - i * 4, 164 + i * 9);
      }
    });
  }

  function diagramVisual() {
    const diagram = document.createElement('div');
    diagram.className = 'diagram-visual';
    if (topicId === 'moon') {
      const grid = document.createElement('div');
      grid.className = 'moon-phases';
      grid.setAttribute('role', 'img');
      const phases = [
        [text.newMoon, '100%', '100%'], [text.firstQuarter, '50%', '100%'],
        [text.fullMoon, '0%', '100%'], [text.thirdQuarter, '0%', '50%']
      ];
      phases.forEach(([label, start, end]) => {
        const phase = span('', 'moon-phase');
        const disk = document.createElement('i');
        disk.style.setProperty('--start', start);
        disk.style.setProperty('--end', end);
        disk.setAttribute('aria-hidden', 'true');
        phase.append(disk, span(L(label)));
        grid.append(phase);
      });
      diagram.append(grid, span(L(text.moonDiagram), 'diagram-labels'));
    } else {
      const canvas = document.createElement('canvas');
      canvas.width = 720;
      canvas.height = 209;
      canvas.setAttribute('aria-hidden', 'true');
      const drawing = document.createElement('div');
      drawing.className = 'bone-drawing';
      drawing.setAttribute('role', 'img');
      const ribsMark = span('A', 'bone-mark ribs-mark');
      const flipperMark = span('B', 'bone-mark flipper-mark');
      ribsMark.setAttribute('aria-hidden', 'true');
      flipperMark.setAttribute('aria-hidden', 'true');
      drawing.append(canvas, ribsMark, flipperMark);
      const labels = document.createElement('div');
      labels.className = 'diagram-labels';
      const caption = document.createElement('p');
      caption.className = 'diagram-labels';
      caption.textContent = L(text.canvasLabel);
      const ribsLabel = span('', 'diagram-key');
      const flipperLabel = span('', 'diagram-key marker-letter');
      const ribsKey = span('A', 'bone-key');
      const flipperKey = span('B', 'bone-key');
      ribsKey.setAttribute('aria-hidden', 'true');
      flipperKey.setAttribute('aria-hidden', 'true');
      ribsLabel.append(ribsKey, span(L(text.ribs)));
      flipperLabel.append(flipperKey, span(L(text.flipper)));
      labels.append(ribsLabel, flipperLabel);
      diagram.append(drawing, labels, caption);
      drawBones(canvas);
    }
    return diagram;
  }

  function renderPreview() {
    const state = draft();
    const index = state.order.indexOf(active);
    $('#visitor-step').textContent = (index + 1) + ' / ' + state.order.length;
    $('#visitor-title').textContent = L(panels[active].name);
    $('#visitor-copy').textContent = state.copy[active].trim() || L(text.emptyCopy);
    previous.setAttribute('aria-disabled', String(index === 0));
    next.setAttribute('aria-disabled', String(index === state.order.length - 1));
    pressed(hideVisual, textOnly);
    previewFigure.hidden = active !== 'evidence';
    if (previewFigure.hidden) return;

    const visual = topic().visuals[state.visual];
    const visualKey = topicId + ':' + state.visual + ':' + Lab.lang;
    if (visualKey !== mountedVisual) {
      const graphic = visual.image ? document.createElement('img') : diagramVisual();
      if (visual.image) graphic.src = asset + visual.image;
      previewVisual.replaceChildren(graphic);
      previewVisual.className = 'visitor-visual-frame';
      mountedVisual = visualKey;
    }
    const graphic = previewVisual.firstElementChild;
    const copy = currentVisualCopy();
    const description = copy.description.trim();
    if (graphic instanceof HTMLImageElement) graphic.alt = description || L(text.emptyDescription);
    else graphic.querySelector('[role="img"]').setAttribute('aria-label', description || L(text.emptyDescription));
    previewVisual.hidden = textOnly;
    previewDescription.hidden = !textOnly;
    previewDescription.textContent = description || L(text.emptyDescription);
    $('#visitor-caption').textContent = copy.caption;
    previewCredit.href = visual.credit.url;
    previewCredit.textContent = L(visual.credit.name);
  }

  function renderReview() {
    const state = draft();
    checks.forEach(control => { control.checked = !!state.checks[control.dataset.check]; });
    const ready = checks.every(control => control.checked);
    const star = span(' ★');
    star.setAttribute('aria-hidden', 'true');
    $('#review-note').replaceChildren(...(ready ? [L(text.ready), star] : []));
  }

  function revisit(...items) {
    items.forEach(key => { draft().checks[key] = false; });
    renderReview();
  }

  function setReading(value) {
    reading = value;
    hear.textContent = L(value ? text.speakStop : hearLabel);
  }

  function stopReading() {
    speechVersion++;
    if (reading) Lab.stopSpeech();
    setReading(false);
    $('#speech-status').hidden = true;
  }

  function selectPanel(panel) {
    stopReading();
    active = panel;
    renderOrder();
    renderEditor();
    renderPreview();
    $('#preview-status').textContent = panelPosition(panel, draft().order.indexOf(panel));
  }

  function stepPanel(direction) {
    const list = draft().order;
    const target = list[list.indexOf(active) + direction];
    if (!target) return;
    selectPanel(target);
  }

  function renderCase() {
    $$('[data-case]').forEach(control => pressed(control, control.dataset.case === caseMode));
    const descriptionMode = caseMode === 'description';
    $('#museum-case').dataset.view = caseMode;
    $('#museum-photo').hidden = descriptionMode;
    $('#case-photo-hidden').hidden = !descriptionMode;
    $('#case-example').textContent = L(topics.whale.visuals.photo[caseMode]);
    $('#case-hint').textContent = L(caseMode === 'caption' ? text.captionHint : text.descriptionHint);
  }

  function exportGuide() {
    const state = draft();
    const visual = topic().visuals[state.visual];
    const { caption, description } = currentVisualCopy();
    const field = (label, value) => L(label) + (Lab.lang === 'zh' ? '：' : ': ') + value;
    const blocks = [L(text.workingTitle) + ' · ' + L(topic().name),
      field(text.audienceLabel, L(audiences[state.audience])) + '\n' +
        field(text.purposeLabel, L(purposes[state.purpose]))];
    state.order.forEach((panel, index) => {
      const lines = [(index + 1) + '. ' + L(panels[panel].name), state.copy[panel]];
      if (panel === 'evidence') lines.push(
        field(text.visualLabel, L(visual.name)), field(text.captionLabel, caption),
        field(text.descriptionLabel, description),
        field(text.creditLabel, L(visual.credit.name)), visual.credit.url
      );
      blocks.push(lines.join('\n'));
    });
    if (state.facts.length) {
      const notes = state.facts.map(index => {
        const fact = topic().facts[index];
        return '• ' + L(fact.text) + '\n  ' + L(fact.source.name) + '\n  ' + fact.source.url;
      });
      blocks.push(L(text.sourceNotes) + '\n' + notes.join('\n\n'));
    }
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([blocks.join('\n\n') + '\n'], { type: 'text/plain;charset=utf-8' }));
    link.download = 'museum-guide-' + topicId + '-' + Lab.lang + '.txt';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  function renderStudio() {
    $$('[data-topic-choice]').forEach(control => pressed(control, control.dataset.topicChoice === topicId));
    renderBrief();
    renderFacts();
    renderOrder();
    renderEditor();
    renderPreview();
    renderReview();
    $('#order-status').textContent = '';
    $('#preview-status').textContent = '';
  }

  $$('[data-topic-choice]').forEach(control => control.addEventListener('click', () => {
    if (topicId === control.dataset.topicChoice) return;
    stopReading();
    topicId = control.dataset.topicChoice;
    active = 'evidence';
    renderStudio();
  }));
  audience.addEventListener('change', () => {
    draft().audience = audience.value;
    revisit('order');
    renderBrief();
  });
  purpose.addEventListener('change', () => {
    draft().purpose = purpose.value;
    revisit('order', 'credit');
    renderBrief();
  });
  factList.addEventListener('click', event => {
    const control = event.target.closest('[data-fact]');
    if (!control) return;
    const state = draft();
    const index = Number(control.dataset.fact);
    if (state.facts.includes(index)) state.facts = state.facts.filter(item => item !== index);
    else if (state.facts.length < 2) state.facts.push(index);
    else return;
    revisit('credit');
    renderPins();
  });
  order.addEventListener('click', event => {
    const control = event.target.closest('[data-panel]');
    if (control) selectPanel(control.dataset.panel);
  });
  $$('[data-move]').forEach(control => control.addEventListener('click', () => {
    if (control.getAttribute('aria-disabled') === 'true') return;
    const list = draft().order;
    const index = list.indexOf(active);
    const target = index + Number(control.dataset.move);
    [list[index], list[target]] = [list[target], list[index]];
    revisit('order');
    renderOrder();
    renderPreview();
    $('#order-status').textContent = panelPosition(active, target);
  }));
  copyInput.addEventListener('input', () => {
    stopReading();
    draft().copy[active] = copyInput.value;
    revisit('order', ...(active === 'evidence' ? ['credit'] : []));
    renderPreview();
  });
  visualSelect.addEventListener('change', () => {
    stopReading();
    draft().visual = visualSelect.value;
    revisit('description', 'credit');
    const { caption, description } = currentVisualCopy();
    captionInput.value = caption;
    descriptionInput.value = description;
    renderPreview();
    visualNote.textContent = L(text.visualChanged);
  });
  captionInput.addEventListener('input', () => {
    stopReading();
    currentVisualCopy().caption = captionInput.value;
    revisit('description', 'credit');
    renderPreview();
  });
  descriptionInput.addEventListener('input', () => {
    stopReading();
    currentVisualCopy().description = descriptionInput.value;
    revisit('description');
    renderPreview();
  });
  $('#visual-example').addEventListener('click', () => {
    stopReading();
    const state = draft();
    const visual = topic().visuals[state.visual];
    Object.assign(currentVisualCopy(), { caption: L(visual.caption), description: L(visual.description) });
    revisit('description', 'credit');
    renderEditor();
    renderPreview();
    visualNote.textContent = L(text.visualExample);
  });
  hideVisual.addEventListener('click', () => {
    stopReading();
    textOnly = !textOnly;
    renderPreview();
  });
  previous.addEventListener('click', () => stepPanel(-1));
  next.addEventListener('click', () => stepPanel(1));
  hear.addEventListener('click', () => {
    if (reading) {
      stopReading();
      return;
    }
    const state = draft();
    const status = $('#speech-status');
    status.hidden = true;
    const lines = [L(panels[active].name), state.copy[active].trim() || L(text.emptyCopy)];
    if (active === 'evidence') {
      const { caption, description } = currentVisualCopy();
      if (textOnly) lines.push(description.trim() || L(text.emptyDescription));
      lines.push(caption);
    }
    const clips = lines.map(line => line.trim()).filter(Boolean);
    const version = ++speechVersion;
    setReading(true);
    const advance = index => ok => {
      if (version !== speechVersion) return;
      if (ok && index < clips.length) {
        // Shared auto-play advances after the final clip of this panel.
        Lab.speak(clips[index], { inner: index < clips.length - 1, onend: advance(index + 1) });
      }
      else {
        setReading(false);
        if (!ok) {
          status.textContent = L(text.speechUnavailable);
          status.hidden = false;
        }
      }
    };
    advance(0)(true);
    // Shared voice controls and Escape can cancel playback independently of this button.
    function recoverInterruptedSpeech() {
      if (!reading || version !== speechVersion) return;
      if (typeof Lab.speaking === 'function' && !Lab.speaking()) setReading(false);
      else setTimeout(recoverInterruptedSpeech, 700);
    }
    setTimeout(recoverInterruptedSpeech, 950);
  });
  checks.forEach(control => control.addEventListener('change', () => {
    draft().checks[control.dataset.check] = control.checked;
    renderReview();
  }));
  $('#export-guide').addEventListener('click', exportGuide);
  $$('[data-case]').forEach(control => control.addEventListener('click', () => {
    caseMode = control.dataset.case;
    renderCase();
  }));

  function localizedPairs(value) {
    if (!value || typeof value !== 'object') return [];
    if (typeof value.en === 'string' && typeof value.zh === 'string') return [value];
    return Object.values(value).flatMap(localizedPairs);
  }

  // Register authored templates, including the states that aren't visible on first load.
  // Live position readouts and student-written drafts never enter the recording pool.
  const readingText = Object.keys(text).filter(key => key !== 'panelPosition').map(key => text[key]);
  const authoredText = [panels, topics, gallery, readingText, hearLabel].flatMap(localizedPairs);
  const stripMarkup = markup => {
    const node = document.createElement('span');
    node.innerHTML = markup;
    return node.textContent;
  };
  const clipRows = line => Lab.paragraphClips(line.trim(), Lab.lang).map(clip => [clip, Lab.lang]);
  Lab.readAll(() => {
    const staticLabels = $$('.guide [data-zh]').map(node => ({
      en: node.dataset.en ?? node.textContent,
      zh: node.dataset.zh
    }));
    const headings = $$('.guide [data-zh-html]').map(node => stripMarkup(L({
      en: node.dataset.enHtml ?? node.innerHTML, zh: node.dataset.zhHtml
    })));
    const hints = [text.firstHint, text.returnHint].flatMap(audienceHint => (
      [text.noticeHint, text.explainHint].map(purposeHint => L(audienceHint) + ' ' + L(purposeHint))
    ));
    const routes = Object.values(gallery).flatMap(sample => sample.panels.map((line, index) => (
      L(panels[panelKeys[index]].name) + (Lab.lang === 'zh' ? '' : ' ') + L(line)
    )));
    const blocks = $$('.gallery-figure figcaption, .explain-steps li').flatMap(node => {
      const reading = Lab.readUnits(node);
      return reading ? reading.parts.map(part => [part, reading.lang]) : [];
    });
    return [...[...authoredText, ...staticLabels].map(L), ...headings, ...hints, ...routes].flatMap(clipRows).concat(blocks);
  });
  Lab.registerPool(() => {
    const ui = Lab.UI;
    const messages = [L(ui.right), L(ui.nextQ), L(ui.again),
      ...quiz.map(question => L(ui.wrong) + L(question.options[question.answer]))];
    return messages.flatMap(line => clipRows(line.replace(/[✅❌▶↺]/gu, '').trim()));
  });

  const quizHost = $('#guide-quiz');
  Lab.quiz(quizHost, quiz, { count: quiz.length, pool: quiz });
  const quizQuestion = $('.qtext', quizHost);
  const quizNext = $('.qnext', quizHost);
  quizQuestion.tabIndex = -1;
  $('.feedback', quizHost).setAttribute('role', 'status');
  quizHost.addEventListener('click', event => {
    if (event.target.closest('.opt') && event.detail === 0) quizNext.focus();
    if (event.target === quizNext && event.detail === 0) quizQuestion.focus();
  });
  Lab.onLang(() => {
    stopReading();
    $('#gallery-photo').alt = L(text.photoAlt);
    $('#museum-photo').alt = L(text.photoAlt);
    renderGallery();
    renderStudio();
    renderCase();
    const footerNote = $('.lab-footer > p');
    if (footerNote) footerNote.textContent = $('#guide-curriculum').textContent;
  });
  renderZoom(100);
  scheduleGallery();
})();
