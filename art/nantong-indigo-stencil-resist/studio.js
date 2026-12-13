Lab.ready(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const B = (en, zh) => ({en, zh});
  const {L} = Lab;
  const words = {
    vatReveal: B('The animation skips drying time. Watch for white flowers where the paste comes off.', '动画略去了晾布的等待时间。看浆料盖住的地方怎样露出白花。'),
    vatPaste: B('The cloth has been dyed. Paste still covers the white flowers.', '布已经染过。浆料还盖在白花上。'),
    cut: B('Cut opening', '镂空格'),
    paper: B('Paper', '留纸'),
    loose: B('Loose paper', '脱落的纸'),
    bridge: B('Sample bridge', '示例连桥'),
    cutBridge: B('Cut the sample bridge', '切断示例连桥'),
    repair: B('Patch the sample bridge', '补回示例连桥'),
    supported: B('The remaining paper is connected to the frame.', '剩下的纸都连在外框上。'),
    detached: B('Paper marked × has lost its connection to the frame. Patch a path back to the edge.', '标有×的纸格已与外框断开。补回一条通向边缘的连桥。'),
    noPaper: B('The whole grid is open. Patch an edge cell to block paste there.', '整张花版都是镂空的。补回一格边上的纸，那里就刮不上浆。'),
    noCuts: B('The paper covers the whole grid. Cut a cell to let paste through.', '整张花版都留着纸。刻开一格，浆料就能穿过去。'),
    pastedCloth: B('Paste sits where the stencil has openings or missing paper.', '镂空处和纸片脱落处都印上了浆料。'),
    bareCloth: B('This cotton has no paste marks.', '这块棉布还没有刮浆。'),
    blockedCloth: B('The paper covers the motif area. No paste reaches the cotton.', '纸盖住了整个纹样区，浆料碰不到棉布。'),
    dyedCloth: B('The pasted shapes stay white. Dye colors the exposed cloth.', '有浆的地方留白，露出的布被染成蓝色。'),
    whiteCloth: B('Paste covers the entire motif area. It all stays white after dyeing.', '浆料盖住了整个纹样区。染后这一片都留白。'),
    noShapes: B('The tile has no openings. The entire motif area dyes blue.', '花版没有镂空，纹样区全被染成蓝色。'),
    solidBlue: B('Without paste, the entire swatch dyes blue.', '没有浆料，整块布都被染成蓝色。'),
    aligned: B('Both printed lines meet at each join. The repeats are in register.', '两道印线在每个接合处都连上了，边花已对齐。'),
    shifted: B('The lines break at both joins. Move the middle repeat back to zero to line them up.', '两处接合线都错开了。把中间纹样移回零位即可对齐。'),
    plainBand: B('Bare cloth dyes solid blue. Apply paste to see the printed lines at the joins.', '没刮浆的布染成一整片蓝色。刮上浆料后，就能看到接合处的印线。')
  };
  const side = 7;
  const centerBridge = 2 * side + 3;
  const motifs = [
    ['0000000', '0010100', '0010100', '0110110', '0011100', '0001000', '0000000'],
    ['0000000', '0000110', '0001010', '0010100', '0101000', '0110000', '1000000'],
    Array(side).fill('0000000')
  ].map(rows => Array.from(rows.join(''), bit => bit === '1'));
  const defaults = () => [0, 1].map(motif => ({
    motif, cut: [...motifs[motif]], inverse: false, paste: true,
    view: 'dye', offset: 1, guides: true, cursor: motif === 0 ? centerBridge : 3 * side + 3
  }));
  let swatches = defaults();
  let selected = 0;
  let observer;
  let photoClose = false;
  let offsetDrag = null;
  const vat = $('#vat-window');
  const board = $('#stencil-grid');
  const swatchWindow = $('#swatch-window');
  const range = $('#print-offset');
  const band = $('#band-print');
  const photo = $('#cloth-photo');
  const gridButtons = motifs[0].map((_, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'stencil-cell';
    button.dataset.cell = index;
    board.append(button);
    return button;
  });

  // Flood through uncut cells touching the frame. Diagonal contact leaves paper unsupported.
  function inspect(cut) {
    const joined = new Set();
    const queue = [];
    const visit = index => {
      if (!cut[index] && !joined.has(index)) {
        joined.add(index);
        queue.push(index);
      }
    };
    cut.forEach((_, i) => {
      const row = Math.floor(i / side);
      const col = i % side;
      if (row === 0 || row === side - 1 || col === 0 || col === side - 1) visit(i);
    });
    for (const i of queue) {
      const row = Math.floor(i / side);
      const col = i % side;
      if (row > 0) visit(i - side);
      if (row < side - 1) visit(i + side);
      if (col > 0) visit(i - 1);
      if (col < side - 1) visit(i + 1);
    }
    const loose = cut.map((open, i) => !open && !joined.has(i));
    return {loose, opening: cut.map((open, i) => open || loose[i])};
  }

  function patchText(selector, pair) {
    const node = $(selector);
    if (node.dataset.en === pair.en) return;
    node.dataset.en = pair.en;
    node.dataset.zh = pair.zh;
    node.textContent = L(pair);
  }

  function press(selector, value) {
    $(selector).setAttribute('aria-pressed', String(value));
  }

  function positionCells(cells, size) {
    return cells.map((open, i) => open
      ? `<rect x="${(i % side) * size + 1}" y="${Math.floor(i / side) * size + 1}" width="${size - 2}" height="${size - 2}" rx="${size / 8}"/>`
      : '').join('');
  }

  function weave(id) {
    return `<defs><pattern id="${id}" width="4" height="6" patternUnits="userSpaceOnUse">
      <path d="M0 2H4M1 0V6" fill="none" stroke="#eadfc9" stroke-opacity=".21" stroke-width=".7"/>
    </pattern></defs>`;
  }

  function drawSwatch(svg, openings, dye) {
    const texture = svg.id + '-weave';
    svg.innerHTML = `${weave(texture)}
      <rect width="224" height="224" fill="${dye ? '#193e61' : '#f4e8ce'}"/>
      <g fill="${dye ? '#f7eedb' : '#997048'}">${positionCells(openings, 32)}</g>
      <rect width="224" height="224" fill="url(#${texture})"/>`;
  }

  band.innerHTML = `${weave('border-weave')}
      <rect width="420" height="180" fill="#193e61"/>
      <defs><g id="printed-repeat" fill="#f3e8cf">
          <path d="M0-8H140M0 85H140" stroke="#e9d9bc" stroke-width="3" fill="none"/>
          <path d="M0-15H140M0 92H140" stroke="#adc3c7" stroke-width="1.5" stroke-dasharray="2 5" fill="none"/>
          <g id="border-motif" transform="translate(31.5 0)"></g>
      </g></defs>
      <g id="band-repeats" transform="translate(0 51)">
        <use href="#printed-repeat"/>
        <g transform="translate(140 0)"><use id="middle-repeat" href="#printed-repeat"/></g>
        <use href="#printed-repeat" x="280"/>
      </g>
      <rect width="420" height="180" fill="url(#border-weave)"/>
      <g id="border-guides">
        <path d="M140 18V162M280 18V162" stroke="#f8c79a" stroke-width="2" stroke-dasharray="5 4" fill="none"/>
        <path d="M134 8l6 8 6-8zM274 8l6 8 6-8z" fill="#f8c79a"/>
      </g>`;

  function renderOffset(offset) {
    const {paste} = swatches[selected];
    $('#middle-repeat').setAttribute('transform', `translate(0 ${offset * 11})`);
    range.value = offset;
    const count = Math.abs(offset);
    const up = offset < 0;
    $('#offset-value').textContent = offset === 0 ? '0' : (up ? '−' : '+') + count;
    range.setAttribute('aria-valuetext', L(offset === 0 ? B('0 cells', '零格')
      : B(`${count} ${count === 1 ? 'cell' : 'cells'} ${up ? 'up' : 'down'}`, `向${up ? '上' : '下'} ${count} 格`)));
    patchText('#band-note', !paste ? words.plainBand : offset ? words.shifted : words.aligned);
  }

  function announceCell(button, i, open, loose, bridge) {
    const row = Math.floor(i / side) + 1;
    const col = i % side + 1;
    const state = L(loose ? words.loose : open ? words.cut : words.paper);
    const position = Lab.lang === 'zh' ? `第 ${row} 行，第 ${col} 列` : `Row ${row}, column ${col}`;
    button.setAttribute('aria-label', [position, state, ...(bridge ? [L(words.bridge)] : [])].join(Lab.lang === 'zh' ? '，' : ', '));
    button.setAttribute('aria-pressed', String(open));
  }

  function render() {
    const swatch = swatches[selected];
    const {cut, paste, view, offset, guides} = swatch;
    const {loose, opening} = inspect(cut);
    const cutCount = cut.filter(Boolean).length;
    const looseCount = loose.filter(Boolean).length;
    const actual = paste ? opening : cut.map(() => false);
    const dye = view === 'dye';
    const sample = swatch.motif === 0 && !swatch.inverse;
    for (const [i, button] of gridButtons.entries()) {
      const bridge = sample && i === centerBridge;
      button.classList.toggle('cut', cut[i]);
      button.classList.toggle('loose', loose[i]);
      button.classList.toggle('bridge', bridge);
      button.textContent = loose[i] ? '×' : '';
      button.tabIndex = i === swatch.cursor ? 0 : -1;
      announceCell(button, i, cut[i], loose[i], bridge);
    }
    press('[data-swatch="0"]', selected === 0);
    press('[data-swatch="1"]', selected === 1);
    press('#swap-cut', swatch.inverse);
    $('#toggle-bridge').hidden = !sample;
    patchText('#toggle-bridge', cut[centerBridge] ? words.repair : words.cutBridge);
    patchText('#bridge-note', looseCount ? words.detached
      : cutCount === cut.length ? words.noPaper : cutCount === 0 ? words.noCuts : words.supported);
    $('#clear-paste').disabled = !paste;
    $('#band-paste').hidden = paste;
    $('#line-up').disabled = !paste;
    range.disabled = !paste;
    press('#paste-view', !dye);
    swatchWindow.dataset.view = view;
    const whiteCount = paste ? cutCount + looseCount : 0;
    const pasteCaption = !paste ? words.bareCloth : whiteCount ? words.pastedCloth : words.blockedCloth;
    const dyeCaption = !paste ? words.solidBlue : whiteCount === cut.length ? words.whiteCloth
      : whiteCount ? words.dyedCloth : words.noShapes;
    patchText('#cloth-description', dye ? dyeCaption : pasteCaption);
    drawSwatch($('#swatch-print'), actual, dye);
    drawSwatch($('#mini-print'), actual, true);
    const counts = [['cut', cutCount], ['loose', looseCount], ['white', whiteCount]];
    for (const [id, count] of counts) {
      const output = $(`#${id}-count`);
      output.textContent = count;
      output.style.setProperty('--cell-share', `${count / cut.length * 100}%`);
    }
    $('#border-motif').innerHTML = positionCells(actual, 11);
    $('#band-repeats').setAttribute('visibility', paste ? 'visible' : 'hidden');
    $('#border-guides').setAttribute('visibility', guides ? 'visible' : 'hidden');
    renderOffset(offset);
    press('#show-guides', guides);
  }

  function edit(change) {
    change(swatches[selected]);
    render();
  }

  function playClass(element, name) {
    element.classList.remove(name);
    // Restart the one-shot animation, including repeat clicks during the previous run.
    element.getBoundingClientRect();
    element.classList.add(name);
  }

  function lift() {
    observer?.disconnect();
    vat.dataset.stage = 'reveal';
    press('#vat-compare', false);
    patchText('#vat-caption', words.vatReveal);
    playClass(vat, 'is-lifted');
  }

  $('#lift-btn').addEventListener('click', lift);
  $('#vat-compare').addEventListener('click', () => {
    observer?.disconnect();
    const showPaste = vat.dataset.stage !== 'paste';
    vat.dataset.stage = showPaste ? 'paste' : 'reveal';
    vat.classList.remove('is-lifted');
    press('#vat-compare', showPaste);
    patchText('#vat-caption', showPaste ? words.vatPaste : words.vatReveal);
  });
  $('#listen-intro').hidden = !window.speechSynthesis;
  $('#listen-intro').addEventListener('click', () => {
    const intro = $('#indigo-intro');
    Lab.speak(Lab.lang === 'zh' ? intro.dataset.zh : intro.dataset.en || intro.textContent);
  });
  if ('IntersectionObserver' in window) {
    vat.dataset.stage = 'ready';
    observer = new IntersectionObserver(entries => {
      if (vat.dataset.stage === 'ready' && entries.some(entry => entry.isIntersecting)) lift();
    }, {threshold: .26});
    observer.observe(vat);
  } else {
    lift();
  }

  board.addEventListener('click', event => {
    const cell = event.target.closest('[data-cell]');
    if (!cell) return;
    edit(swatch => {
      const index = Number(cell.dataset.cell);
      swatch.cursor = index;
      swatch.cut[index] = !swatch.cut[index];
    });
  });
  board.addEventListener('keydown', event => {
    const steps = {ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1]};
    const step = steps[event.key];
    if (!event.target.matches('[data-cell]') || !step) return;
    event.preventDefault();
    const index = Number(event.target.dataset.cell);
    const clamp = value => Math.max(0, Math.min(side - 1, value));
    const row = clamp(Math.floor(index / side) + step[0]);
    const col = clamp(index % side + step[1]);
    const next = row * side + col;
    swatches[selected].cursor = next;
    gridButtons[index].tabIndex = -1;
    gridButtons[next].tabIndex = 0;
    gridButtons[next].focus({preventScroll: true});
  });

  function selectSwatch(index) {
    if (offsetDrag) offsetDrag.cancelled = true;
    selected = index;
    swatchWindow.classList.remove('is-scraping');
    render();
  }

  document.querySelectorAll('[data-swatch]').forEach(button => {
    button.addEventListener('click', () => selectSwatch(Number(button.dataset.swatch)));
  });
  $('#second-swatch').addEventListener('click', () => {
    selectSwatch(1);
    gridButtons[swatches[1].cursor].focus({preventScroll: true});
  });
  $('#reset-studio').addEventListener('click', () => {
    swatches = defaults();
    $('.motif-picker').open = false;
    selectSwatch(0);
  });
  document.querySelectorAll('[data-motif]').forEach(button => {
    button.addEventListener('click', () => edit(swatch => {
      swatch.motif = Number(button.dataset.motif);
      swatch.cut = [...motifs[swatch.motif]];
      swatch.inverse = false;
    }));
  });
  $('#toggle-bridge').addEventListener('click', () => edit(swatch => {
    swatch.cut[centerBridge] = !swatch.cut[centerBridge];
  }));
  $('#swap-cut').addEventListener('click', () => edit(swatch => {
    swatch.cut = swatch.cut.map(open => !open);
    swatch.inverse = !swatch.inverse;
  }));
  $('#apply-paste').addEventListener('click', () => {
    edit(swatch => {
      swatch.paste = true;
      swatch.view = 'paste';
    });
    playClass(swatchWindow, 'is-scraping');
  });
  $('#band-paste').addEventListener('click', () => {
    edit(swatch => { swatch.paste = true; });
    range.focus();
  });
  $('#clear-paste').addEventListener('click', () => {
    swatchWindow.classList.remove('is-scraping');
    if (offsetDrag) offsetDrag.cancelled = true;
    edit(swatch => {
      swatch.paste = false;
      swatch.view = 'paste';
    });
    $('#apply-paste').focus();
  });
  $('#paste-view').addEventListener('click', () => {
    swatchWindow.classList.remove('is-scraping');
    edit(swatch => { swatch.view = swatch.view === 'dye' ? 'paste' : 'dye'; });
  });
  // A pointer drag previews the join. The saved swatch changes only when the pointer is released.
  range.addEventListener('pointerdown', event => {
    if (event.isPrimary && event.button === 0) offsetDrag = {id: event.pointerId, cancelled: false};
  });
  range.addEventListener('input', () => {
    const swatch = swatches[selected];
    if (!offsetDrag) swatch.offset = Number(range.value);
    renderOffset(offsetDrag?.cancelled ? swatch.offset : Number(range.value));
  });
  window.addEventListener('pointerup', event => {
    if (event.pointerId !== offsetDrag?.id) return;
    if (!offsetDrag.cancelled) swatches[selected].offset = Number(range.value);
    offsetDrag = null;
    renderOffset(swatches[selected].offset);
  });
  window.addEventListener('pointercancel', event => {
    if (event.pointerId !== offsetDrag?.id) return;
    offsetDrag = null;
    renderOffset(swatches[selected].offset);
  });
  window.addEventListener('blur', () => {
    if (!offsetDrag) return;
    offsetDrag = null;
    renderOffset(swatches[selected].offset);
  });
  range.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !offsetDrag) return;
    event.preventDefault();
    offsetDrag.cancelled = true;
    renderOffset(swatches[selected].offset);
  });
  $('#line-up').addEventListener('click', () => {
    if (offsetDrag) offsetDrag.cancelled = true;
    swatches[selected].offset = 0;
    renderOffset(0);
  });
  $('#show-guides').addEventListener('click', () => edit(swatch => { swatch.guides = !swatch.guides; }));
  $('#read-counts').hidden = !window.speechSynthesis;
  $('#read-counts').addEventListener('click', () => {
    const result = [$('#cut-count').textContent, $('#loose-count').textContent, $('#white-count').textContent];
    Lab.speak(L(B(
      `Cut cells: ${result[0]}. Loose cells: ${result[1]}. White cells after dyeing: ${result[2]}.`,
      `刻开 ${result[0]} 格。脱落 ${result[1]} 格。染后留白 ${result[2]} 格。`
    )));
  });

  function imageFailed() {
    photo.hidden = true;
    $('#photo-fallback').hidden = false;
    $('#zoom-photo').hidden = true;
  }
  photo.addEventListener('error', imageFailed);
  if (photo.complete && !photo.naturalWidth) imageFailed();
  $('#zoom-photo').addEventListener('click', () => {
    photoClose = !photoClose;
    $('#object-window').classList.toggle('is-close', photoClose);
    press('#zoom-photo', photoClose);
  });

  const quiz = [
    {
      q: B('Where does paste reach the cotton?', '浆料从哪里落到棉布上？'),
      options: [B('Through the cut openings', '从花版的镂空处'), B('Through the solid paper', '从完整的纸面'), B('Only through the paper bridges', '只从连桥处')],
      answer: 0,
      explain: B('A cut opening lets paste reach the cloth below it.', '花版镂空处下面的布能沾上浆料。')
    },
    {
      q: B('Why does a pasted spot stay white after dyeing?', '为什么有浆的地方染完后留白？'),
      options: [B('The paste blocks dye from reaching the cotton.', '浆料挡住染液。'), B('The paste contains white dye.', '浆料里有白色染料。'), B('The cotton turns white in the air.', '棉布遇空气变白。')],
      answer: 0,
      explain: B('After the paste is scraped away, the original white cloth shows through.', '刮掉浆料后，露出棉布原来的白色。')
    },
    {
      q: B('What happens when you cut the last bridge to a ring’s paper center?', '切断花环中心纸片最后一条连桥，会发生什么？'),
      options: [B('The center can fall out.', '中心的纸片可能掉落。'), B('The center grows wider.', '中心的纸片变宽。'), B('The paper becomes thicker.', '花版变厚。')],
      answer: 0,
      explain: B('A bridge keeps the center connected to the rest of the stencil.', '连桥把中心的纸片和花版的其余部分连在一起。')
    },
    {
      q: B('A paper bridge is still in place during printing. What color will its spot be?', '刮浆时保留了一条连桥。成品上对应的位置是什么颜色？'),
      options: [B('Blue', '蓝色'), B('White', '白色'), B('The color of the paper', '花版纸的颜色')],
      answer: 0,
      explain: B('The bridge keeps paste off that spot. The exposed cotton takes up the indigo dye.', '连桥下方没有印上浆料，棉布能染成蓝色。')
    },
    {
      q: B('A tile has 12 cut cells and one loose cell. All 13 spots get paste. How many cells stay white?', '花版刻开了12格，另有1格纸脱落。这13处都印上了浆料。染后有几格留白？'),
      options: [B('13 cells', '13格'), B('12 cells', '12格'), B('1 cell', '1格')],
      answer: 0,
      explain: B('The loose spot also receives paste. Every spot with paste stays white.', '纸片脱落处也会印上浆料。有浆的布格会留白。')
    },
    {
      q: B('The middle repeat is one cell too low. How can you register the printed lines in the model?', '中间纹样偏低一格。怎样让模型中的印线对齐？'),
      options: [B('Move the middle repeat up one cell.', '把中间纹样上移一格。'), B('Move it down another cell.', '再把它下移一格。'), B('Make the dye darker.', '把蓝色染深一些。')],
      answer: 0,
      explain: B('Moving the middle repeat up one cell brings its lines back to the same height.', '中间纹样上移一格后，两道线各自回到原来的高度。')
    },
    {
      q: B('What can you tell by looking at the museum photo?', '从馆藏花布照片中可以看出什么？'),
      options: [B('White dots follow some of the curved stems.', '有些弯曲的花茎由白点排成。'), B('The exact size of each dot in millimeters.', '每个白点有多少毫米。'), B('How many times the cloth went into the vat.', '花布浸染了几次。')],
      answer: 0,
      explain: B('The photo shows where the dots are. It gives no scale or record of the dips.', '照片能显示白点的位置，但没有比例尺，也没记录浸染次数。')
    },
    {
      q: B('Which step comes between applying paste and scraping it off?', '刮浆和刮掉浆料之间还有哪一步？'),
      options: [B('Dyeing the pasted cotton in indigo', '把刮过浆的棉布浸入靛蓝染液'), B('Carving the first stencil opening', '在花版上刻出第一个开口'), B('Printing the already dyed cloth with white ink', '在染好的布上印白墨')],
      answer: 0,
      explain: B('The dry paste stays on the cloth during dyeing. It comes off after the dyed cloth dries.', '浸染时，干浆还留在布上。染布晾干后再去掉浆料。')
    }
  ];
  const quizHost = $('#indigo-quiz');
  Lab.quiz(quizHost, quiz, {count: quiz.length});
  const questionText = quizHost.querySelector('.qtext');
  questionText.tabIndex = -1;
  const quizFeedback = quizHost.querySelector('.feedback');
  quizFeedback.classList.add('pline');
  quizFeedback.setAttribute('role', 'status');
  quizHost.querySelector('.explain').setAttribute('aria-live', 'polite');
  quizHost.addEventListener('click', event => {
    if (event.detail !== 0) return;
    if (event.target.matches('.opt')) quizHost.querySelector('.qnext').focus();
    if (event.target.matches('.qnext')) questionText.focus();
  });
  if (Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(() => quiz.flatMap(q => [q.q, ...q.options, q.explain].map(pair => [L(pair), Lab.lang])));
  }

  const footer = $('.lab-footer > p');
  const standards = B('PEP Visual Art 9A, Unit 5 · Georgia VA7.CR.3', '人教版美术九年级上册第五单元 · 佐治亚州 VA7.CR.3');
  const crumb = $('.lab-nav .crumb');
  const pendingTopic = Lab.topic ? null : Lab.subject?.all?.find(topic => topic.id === document.body.dataset.topic);
  let topicCrumb;
  if (crumb && pendingTopic) {
    topicCrumb = document.createElement('span');
    topicCrumb.className = 't';
    topicCrumb.setAttribute('aria-current', 'page');
    crumb.append(topicCrumb);
  }
  function language() {
    photo.alt = L(B('Blue cloth with repeating white flowers, curled stems, and birds', '蓝底白花布上重复出现花朵、弯曲的花茎和鸟'));
    $('meta[name="description"]').content = L(B('See a blue printed cloth emerge from the dye vat. Make a stencil and print a border.', '看蓝印花布出缸。在模型里刻花版、印边花。'));
    if (footer) footer.textContent = L(standards);
    if (topicCrumb) {
      topicCrumb.textContent = '/ ' + L(pendingTopic);
      document.title = L(pendingTopic) + ' · ' + L(Lab.UI.home);
    }
    render();
  }
  Lab.onLang(language);
  language();

  Lab.readAll(() => {
    const accessibilityOnly = new Set(['cut', 'paper', 'loose', 'bridge']);
    const templates = Object.entries(words).filter(([key]) => !accessibilityOnly.has(key)).map(([, pair]) => L(pair));
    const controls = Array.from(document.querySelectorAll('main button[data-zh], main a.indigo-btn, main label[data-zh], main summary[data-zh], #swatch-label'), node =>
      Lab.lang === 'zh' ? node.dataset.zh : node.dataset.en || node.textContent);
    const feedback = [L(Lab.UI.right), ...quiz.map(q => L(Lab.UI.wrong) + L(q.options[q.answer]))];
    const extra = [L(standards), 'CC BY-SA 4.0', L(Lab.UI.nextQ), L(Lab.UI.again)];
    const sample = document.createElement('p');
    const feedbackNodes = feedback.map(text => {
      const node = sample.cloneNode();
      node.textContent = text;
      return node;
    });
    const extraBlocks = [...feedbackNodes, ...document.querySelectorAll('main details p, main details li, #photo-fallback')];
    const parts = extraBlocks.flatMap(el => {
      const units = Lab.readUnits?.(el);
      return units ? units.parts.map(part => [part, units.lang]) : [];
    });
    return [...new Set([...templates, ...controls, ...extra])].map(text => [text, Lab.lang]).concat(parts);
  });
});
