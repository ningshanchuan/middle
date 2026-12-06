(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const words = (en, zh) => ({ en, zh });
  const asset = name => `micro-world/${name}`;
  const set = (id, message) => { const el = $(`#${id}`); const text = L(message); if (el.dataset.mwText !== text) { el.textContent = text; el.dataset.mwText = text; } };
  const show = (id, visible) => { $(`#${id}`).hidden = !visible; };
  const pressed = (button, on) => button.setAttribute('aria-pressed', String(on));
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const series = (n, make) => Array.from({ length:n }, (_, i) => make(i));

  const kind = {
    photo:words('Photo', '照片'), macro:words('Close-up photo', '近摄照片'),
    sem:words('Scanning electron micrograph', '扫描电子显微照片'),
    tem:words('Transmission electron micrograph', '透射电子显微照片'),
    light:words('Light micrograph', '光学显微照片'),
    fluorescence:words('Fluorescence micrograph', '荧光显微照片'),
    color:words('Colorized electron micrograph', '着色电子显微照片')
  };
  const licenses = {
    pd:words('Public domain', '公有领域'), by2:'CC BY 2.0', sa25:'CC BY-SA 2.5', sa4:'CC BY-SA 4.0'
  };
  const licenseUrls = {
    by2:'https://creativecommons.org/licenses/by/2.0/',
    sa25:'https://creativecommons.org/licenses/by-sa/2.5/',
    sa4:'https://creativecommons.org/licenses/by-sa/4.0/'
  };
  const commons = words('Wikimedia Commons', '维基共享资源');
  const noBar = words('This image has no scale bar.', '这张照片没有比例尺。');
  const bar = (value, unit) => words(`Photo scale bar · ${value} ${unit === 'nm' ? 'nm' : 'µm'}`, `原图比例尺 · ${value} ${unit === 'nm' ? '纳米' : '微米'}`);
  const image = (file, source, credit, license, type, name, fact, scale = noBar) => ({
    file, source, credit, license, type, name, fact, scale
  });
  const photos = {
    hand: image('hand.jpg', 'JfHands0005closefvf.JPG', 'Judgefloro', 'sa4', kind.photo,
      words('Human hands', '人的双手'), words('Hold up your hand. Can you see the lines on your fingertips?', '举起手。你能看到指尖的纹路吗？')),
    ridges: image('ridges.jpg', 'Macro_Fingerprints.jpg', 'D. Sharon Pruitt', 'by2', kind.macro,
      words('Fingerprint ridges', '指纹纹路'), words('These raised lines curve and loop. See how they match prints on a phone screen.', '这些凸起的细纹弯弯绕绕。看看手机屏幕上的指纹，有没有一样的纹路？')),
    skin: image('skin.jpg', 'Skin_surface_(human).jpg', words('Bruce Wetzel / National Cancer Institute', 'Bruce Wetzel／美国国家癌症研究所'), 'pd', kind.sem,
      words('Skin surface', '皮肤表面'), words('Skin looks like rough terrain up close. Find the tiny flakes.', '放大后，皮肤像一片起伏的地面。找找表面细小的皮屑。'), bar(100)),
    mite: image('mite.jpg', 'House_Dust_Mite.jpg', words('U.S. Food and Drug Administration', '美国食品药品监督管理局'), 'pd', kind.sem,
      words('House dust mite', '屋尘螨'), words('Count the legs if you can. This animal is only a few tenths of a millimeter long.', '试着数一数它的腿。这种小动物只有零点几毫米长。'), bar(50)),
    hair: image('hair.png', 'Human_hair_2.png', 'Foreade', 'sa4', kind.sem,
      words('A strand of hair', '一根头发'), words('Look for overlapping scales. They lie like roof tiles along the hair.', '找找叠在一起的鳞片。它们像屋瓦一样盖在头发表面。'), bar(20)),
    blood: image('blood.jpg', 'Sedimented_red_blood_cells.jpg', 'MDougM', 'pd', kind.fluorescence,
      words('Red blood cells', '红细胞'), words('These cells carry oxygen. A human red blood cell is about 7–8 µm wide.', '这些细胞负责运送氧气。人的红细胞直径约为 7 到 8 微米。'), bar(20)),
    bacterium: image('bacterium.jpg', 'Escherichia_coli_electron_microscopy.jpg', words('Janice Haney Carr / CDC', 'Janice Haney Carr／美国疾控中心'), 'pd', kind.color,
      words('Bacteria', '细菌'), words('Each rod is one E. coli cell. A typical rod is a few micrometers long.', '每根短棒都是一个大肠杆菌细胞，通常只有几微米长。'), bar(5)),
    phage: image('phage.jpg', 'Enterobacteria_phage_T2_transmission_electron_micrograph.jpg', 'SnaxMikn', 'sa4', kind.tem,
      words('A virus', '病毒'), words('This virus is a bacteriophage. It makes copies using a bacterial cell.', '这种病毒叫噬菌体。它借助细菌细胞复制自己。'), bar(100, 'nm')),
    tardigrade: image('tardigrade.jpg', 'Hypsibiusdujardini.jpg', 'Willow Gabriel / Goldstein Lab', 'sa25', kind.sem,
      words('Tardigrade', '水熊虫'), words('These tiny animals walk on eight short legs. Look for claws at their tips.', '水熊虫用八条短腿走路。看看腿的末端，有小爪子。')),
    diatoms: image('diatoms.png', 'Back_to_the_basics.png', 'Nicholas Wedige', 'pd', kind.light,
      words('Diatoms', '硅藻'), words('These algae have glasslike shells made of silica. Their shapes can differ widely.', '硅藻有用二氧化硅做成的玻璃状外壳，形状多种多样。')),
    pollen: image('pollen.jpg', 'Misc_pollen_colorized.jpg', words('Dartmouth Electron Microscope Facility / Color by Medium69', '达特茅斯学院电子显微镜中心／Medium69 着色'), 'pd', kind.color,
      words('Pollen', '花粉'), words('Pollen grains carry cells for plant reproduction. Their walls can have spikes or ridges.', '花粉粒携带与植物繁殖有关的细胞，外壁可能有尖刺或凸纹。'))
  };
  const model = (key, name, type, fact, scale) => ({ key, name, type, fact, scale });
  const dna = model('helix', words('The DNA double helix', 'DNA 双螺旋'),
    words('Model · trace the two strands', '模型 · 找找缠绕的两条链'),
    words('Its two winding strands form a double helix, like a twisted ladder.', '两条链缠绕在一起，形成双螺旋，像一架扭转的梯子。'), words('Helix width · about 2 nm', '双螺旋直径 · 约 2 纳米'));
  const rungs = model('rungs', words('Inside the DNA ladder', '看清 DNA 的梯级'),
    words('Model · look for the rungs', '模型 · 找找横向的梯级'),
    words('The rungs are pairs of bases. Atoms join together to make each base.', '梯级由一对对碱基组成。每个碱基又由原子组成。'), words('Typical gap between rungs · 0.34 nm', '相邻梯级间距 · 约 0.34 纳米'));
  const carbon = model('atom', words('A carbon atom', '一个碳原子'),
    words('Model · find the bright center', '模型 · 找找发亮的中心'),
    words('The center is the nucleus. The soft cloud shows where electrons may be found.', '中心是原子核。周围的云状区域表示电子可能出现的位置。'), words('Size is on the order of 0.1 nm.', '大小约为 0.1 纳米量级。'));
  const tour = [photos.hand, photos.ridges, photos.skin, photos.hair, photos.blood, photos.bacterium, photos.phage, dna, rungs, carbon];
  const comparisons = [
    words('A palm is roughly 100 mm across.', '手掌的宽度大致在 100 毫米这个量级。'),
    words('10 mm is 1 cm. Look for that length on a ruler.', '10 毫米就是 1 厘米。找找尺子上的这个长度。'),
    words('At 1 mm, about 12 hairs could fit side by side.', '1 毫米宽的地方大约能并排放下 12 根头发。'),
    words('80 µm is just 0.08 mm.', '80 微米只有 0.08 毫米。'),
    words('About ten red blood cells could span one hair.', '约 10 个红细胞排成一列，才有一根头发那么宽。'),
    words('It takes 1,000 lengths of 1 µm to make 1 mm.', '1,000 段 1 微米的长度连起来，就是 1 毫米。'),
    words('100 nm is one thousandth of 100 µm.', '100 纳米是 100 微米的千分之一。'),
    words('Five DNA helices, side by side, span about 10 nm.', '5 条 DNA 双螺旋并排摆放，宽度大约是 10 纳米。'),
    words('1 nm is about three gaps between DNA rungs.', '1 纳米约等于 DNA 上三个梯级间距。'),
    words('An 80 µm hair spans about 800,000 lengths of 0.1 nm.', '80 微米宽的头发，大约相当于 80 万段 0.1 纳米的长度。')
  ];

  const creditName = sample => typeof sample.credit === 'string' ? words(sample.credit, sample.credit) : sample.credit;
  function externalLink(text, href) {
    const link = document.createElement('a');
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = L(text);
    return link;
  }
  function paintCredit(id, sample) {
    const node = $(`#${id}`);
    node.hidden = !sample.source;
    if (!sample.source) { node.replaceChildren(); return; }
    const license = licenses[sample.license];
    const url = licenseUrls[sample.license];
    const source = externalLink(commons, `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(sample.source)}`);
    node.replaceChildren(L(sample.credit), ' · ', url ? externalLink(license, url) : L(license), ' · ', source);
  }

  // Each tick is a factor of ten. Intermediate positions interpolate on the log axis.
  function widthAt(value) {
    const sizeNm = 10 ** (8 - value / 10);
    const unit = value <= 20 ? ['mm', '毫米', 1e6] : value <= 50 ? ['µm', '微米', 1e3] : ['nm', '纳米', 1];
    const amount = Number((sizeNm / unit[2]).toPrecision(3));
    return words(`${amount.toLocaleString('en-US')} ${unit[0]}`, `${amount.toLocaleString('zh-CN')} ${unit[1]}`);
  }
  const zoom = $('#zoomRange');
  const seen = new Set([0]);
  let miteOpen = false;
  let lastSample;
  let zoomFrame = 0;
  let railPosition = 0;
  const progress = series(tour.length, () => document.createElement('i'));
  $('#zoomVisit').append(...progress);
  const layers = [...tour, photos.mite].map(sample => {
    const layer = document.createElement('div');
    layer.className = 'mw-layer';
    layer.setAttribute('aria-hidden', 'true');
    const art = document.createElement(sample.file ? 'img' : 'canvas');
    if (sample.file) {
      art.src = asset(sample.file);
      art.alt = '';
      art.decoding = 'async';
    }
    layer.append(art);
    return { layer, sample, art };
  });
  $('#specimens').append(...layers.map(({layer}) => layer));
  const swapToMite = words('See a dust mite', '看看屋尘螨');
  const swapToSkin = words('Back to skin', '返回皮肤照片');
  function paintRail(value) {
    railPosition = value;
    layers.forEach(({ layer, sample }, index) => {
      const stop = index === tour.length ? 2 : index;
      const distance = value / 10 - stop;
      const weight = Math.max(0, 1 - Math.abs(distance));
      const swapped = (sample === photos.skin && miteOpen) || (sample === photos.mite && !miteOpen);
      layer.style.opacity = swapped ? 0 : weight;
      layer.style.transform = sample.file || reducedMotion.matches ? '' : `scale(${1 + 0.16 * Math.max(-1, Math.min(1, distance))})`;
    });
  }
  function renderZoom() {
    const value = Number(zoom.value);
    const index = Math.round(value / 10);
    const sample = index === 2 && miteOpen ? photos.mite : tour[index];
    seen.add(index);
    progress.forEach((tick, i) => {
      tick.classList.toggle('seen', seen.has(i));
      tick.classList.toggle('current', i === index);
    });
    set('zoomValue', widthAt(value));
    zoom.setAttribute('aria-valuetext', `${L(widthAt(value))} · ${L(sample.name)}`);
    set('specimenName', sample.name);
    set('specimenFact', sample.fact);
    set('specimenKind', sample.type);
    set('specimenBar', sample.scale);
    set('hairCompare', comparisons[index]);
    const language = Lab.lang;
    if (lastSample?.sample !== sample || lastSample.language !== language) {
      paintCredit('specimenCredit', sample);
      lastSample = { sample, language };
    }
    show('swapMite', index === 2);
    set('swapMite', miteOpen ? swapToSkin : swapToMite);
    pressed($('#swapMite'), miteOpen);
    show('zoomReset', value > 0);
    show('zoomOut', value > 0);
    show('zoomFinish', value === 90);
    $('#zoomIn').disabled = value === 90;
  }
  function moveZoom(value, animated) {
    cancelAnimationFrame(zoomFrame);
    const start = railPosition;
    zoom.value = value;
    renderZoom();
    if (!animated || reducedMotion.matches || Math.abs(value - start) > 16) { paintRail(value); return; }
    const began = performance.now();
    const tick = now => {
      const t = Math.min(1, (now - began) / 280);
      paintRail(start + (value - start) * (1 - (1 - t) ** 3));
      if (t < 1) zoomFrame = requestAnimationFrame(tick);
    };
    zoomFrame = requestAnimationFrame(tick);
  }
  zoom.addEventListener('input', () => moveZoom(Number(zoom.value), false));
  $('#zoomIn').onclick = () => {
    moveZoom(Math.min(90, Number(zoom.value) + 10), true);
    if ($('#zoomIn').disabled) $('#zoomOut').focus({ preventScroll:true });
  };
  $('#zoomOut').onclick = () => {
    moveZoom(Math.max(0, Number(zoom.value) - 10), true);
    if (Number(zoom.value) === 0) $('#zoomIn').focus({ preventScroll:true });
  };
  $('#zoomReset').onclick = () => { miteOpen = false; seen.clear(); moveZoom(0, false); $('#zoomIn').focus(); };
  $('#swapMite').onclick = () => { miteOpen = !miteOpen; renderZoom(); paintRail(railPosition); };
  $('#specimens').setAttribute('aria-hidden', 'true');
  reducedMotion.addEventListener('change', () => {
    moveZoom(Number(zoom.value), false);
    if (reducedMotion.matches && cube.piecesPerEdge > 1) {
      cancelAnimationFrame(cube.frame);
      cube.separation = 1;
      paintCube();
    }
  });

  function canvasContext(canvas) {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return null;
    const density = Math.min(window.devicePixelRatio || 1, 2);
    const pixelsX = Math.round(width * density);
    const pixelsY = Math.round(height * density);
    if (canvas.width !== pixelsX || canvas.height !== pixelsY) { canvas.width = pixelsX; canvas.height = pixelsY; }
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.setTransform(pixelsX / width, 0, 0, pixelsY / height, 0, 0);
    ctx.clearRect(0, 0, width, height);
    return { ctx, width, height };
  }
  function dot(ctx, x, y, radius, fill) {
    ctx.beginPath(); ctx.arc(x, y, radius, 0, 2 * Math.PI); ctx.fillStyle = fill; ctx.fill();
  }
  function paintMolecule(canvas, type) {
    const view = canvasContext(canvas);
    if (!view) return;
    const { ctx, width, height } = view;
    const x = width / 2, y = height / 2, unit = Math.min(width, height) / 10;
    if (type === 'atom') {
      for (const [dx, dy, scale] of [[0,0,3.3],[-.9,.2,2.4],[.9,-.36,2.4]]) {
        const rx = x + dx * unit, ry = y + dy * unit, radius = scale * unit;
        const glow = ctx.createRadialGradient(rx, ry, 0, rx, ry, radius);
        glow.addColorStop(0, '#af8bffb3'); glow.addColorStop(.45, '#9772eca0'); glow.addColorStop(1, '#8c70ff00');
        dot(ctx, rx, ry, radius, glow);
      }
      dot(ctx, x, y, 3.5, '#fff4d7');
      return;
    }
    ctx.save(); ctx.translate(x, y); ctx.rotate(-.34);
    const close = type === 'rungs';
    const length = height * (close ? 1.24 : .86);
    const radius = unit * (close ? 2.6 : 1.25);
    const turns = close ? .72 : 2.2;
    const points = series(close ? 8 : 24, i => {
      const t = i / (close ? 7 : 23);
      return { x: Math.cos(t * Math.PI * 2 * turns) * radius, y: (t - .5) * length };
    });
    for (const [i, point] of points.entries()) {
      const gradient = ctx.createLinearGradient(-radius, 0, radius, 0);
      gradient.addColorStop(0, '#ea9cba'); gradient.addColorStop(.48, '#ffe4c2'); gradient.addColorStop(1, '#aaeeda');
      ctx.strokeStyle = gradient; ctx.lineWidth = close ? 5 : 2.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(point.x, point.y); ctx.lineTo(-point.x, point.y); ctx.stroke();
      if (close) for (const fraction of [.2, .4, .6, .8]) dot(ctx, point.x * (1 - 2 * fraction), point.y, 4, i % 2 ? '#ffb9c6' : '#e4cef9');
    }
    for (const [sign, color] of [[1, '#bfabff'], [-1, '#86dfcf']]) {
      ctx.beginPath();
      for (let i = 0; i <= 120; i++) {
        const t = i / 120;
        ctx.lineTo(sign * Math.cos(t * Math.PI * 2 * turns) * radius, (t - .5) * length);
      }
      ctx.strokeStyle = color; ctx.lineWidth = close ? 6 : 4; ctx.stroke();
    }
    ctx.restore();
  }
  const zoomObserve = new ResizeObserver(() => requestAnimationFrame(() => {
    layers.filter(({ sample }) => !sample.file).forEach(({ art, sample }) => paintMolecule(art, sample.key));
  }));
  zoomObserve.observe($('#specimens'));

  function choices(host, items, click, current) {
    const buttons = items.map((text, index) => {
      const button = document.createElement('button');
      button.className = 'mw-button';
      button.type = 'button';
      button.onclick = () => click(index);
      return { button, text };
    });
    $(host).append(...buttons.map(({ button }) => button));
    return () => buttons.forEach(({ button, text }, index) => {
      if (button.dataset.mwText !== L(text)) { button.textContent = L(text); button.dataset.mwText = L(text); }
      pressed(button, index === current());
    });
  }
  const measurements = [words('20 µm', '20 微米'), words('40 µm', '40 微米'), words('80 µm', '80 微米')];
  const measureResults = [
    words('20 µm is one bar. Check how many bars fit under the bracket.', '20 微米是一根比例尺的长度。看看括号下面能放几根。'),
    words('✦ Exactly! Two bars of 20 µm give 40 µm.', '✦ 正好！两根 20 微米的比例尺合起来是 40 微米。'),
    words('80 µm would need four bars. Try fitting just two under the bracket.', '80 微米需要四根比例尺。试试把两根放在括号下面。')
  ];
  let measured = -1;
  const paintMeasure = () => {
    measureButtons();
    set('measureUnit', measurements[0]);
    set('measureUnitAgain', measurements[0]);
    set('measureFeedback', measureResults[measured]);
    show('measureSecond', measured === 1);
    show('measureReset', measured >= 0);
  };
  const measureButtons = choices('#measureChoices', measurements, i => { measured = i; paintMeasure(); }, () => measured);
  $('#measureReset').onclick = () => { measured = -1; paintMeasure(); $('#measureChoices button').focus({ preventScroll:true }); };

  const instruments = [
    { name:words('Hand lens', '手持放大镜'), limit:20000, note:words('A hand lens can show details like ridges on a fingertip.', '手持放大镜能看清指尖隆线之类的细节。') },
    { name:words('Light microscope', '光学显微镜'), limit:200, note:words('A good light microscope can show whole cells and some cell parts.', '好的光学显微镜能看到完整的细胞和部分细胞结构。') },
    { name:words('Electron microscope', '电子显微镜'), limit:1, note:words('An electron microscope can show details as small as the outline of a virus.', '电子显微镜能看清病毒外形等微小细节。') }
  ];
  const gapNames = [words('120 nm', '120 纳米'), words('400 nm', '400 纳米'), words('40 µm', '40 微米')];
  const gapSizes = [120, 400, 40000];
  const scopeWords = {
    initial:words('Model view. Look for bright centers in the eyepiece.', '模拟视野。找找圆形视野里最亮的地方。'),
    separate:words('Model view. The two bright centers are separate.', '模拟视野。可以看到两个分开的亮点。'),
    merged:words('Model view. The two dots blend into one patch.', '模拟视野。两个光点合成了一团。'),
    bigger:words('Double the image size', '把画面放大两倍'),
    magnified:words('Still one blur! The same patch looks twice as wide.', '还是一团光斑！放大后，它看起来有原来的两倍宽。'),
    predicted:words('You called it. At twice the size, it is still one blur.', '猜对了。放大两倍，还是只有一团光斑。'),
    definition:words('Resolution tells you how close two details can be while still looking separate.', '分辨率表示两个细节靠得多近时，仍能被分开看清。'),
    compare:words('Try the electron microscope', '试试电子显微镜'),
    compared:words('✦ Two centers! This microscope resolves details closer together.', '✦ 看见两个亮点了！这台显微镜能分辨挨得更近的细节。'),
    switch:words('Switch microscopes', '切换观察工具'),
    spacing:words('Distance between the dots', '两个光点的间距'),
    saved:words('Prediction saved. Now test it.', '猜好了，现在动手验证。')
  };
  const scopeCaptions = gapNames.map(gap => words(`Dot gap · ${gap.en}`, `光点间距 · ${gap.zh}`));
  const instrumentLimits = [
    words('Model resolution · 20 µm', '模型分辨率 · 20 微米'),
    words('Model resolution · 200 nm', '模型分辨率 · 200 纳米'),
    words('Model resolution · 1 nm', '模型分辨率 · 1 纳米')
  ];
  const scope = { guess:'', tested:false, compared:false, tool:1, gap:0 };
  const scopeCanvas = $('#scopeCanvas');
  const toolButtons = choices('#scopeTools', instruments.map(tool => tool.name), i => {
    scope.tool = i;
    renderScope();
  }, () => scope.tool);
  const gapButtons = choices('#scopeGaps', gapNames, i => { scope.gap = i; renderScope(); }, () => scope.gap);
  $$('[data-guess]').forEach(button => {
    button.onclick = () => { scope.guess = button.dataset.guess; renderScope(); };
  });
  $('#scopeZoom').onclick = () => {
    scope.tested = true;
    renderScope();
    $('#scopeCompare').focus({ preventScroll:true });
  };
  $('#scopeCompare').onclick = () => {
    Object.assign(scope, { compared:true, tool:2 });
    renderScope();
    $('#scopeMore summary').focus({ preventScroll:true });
  };
  $('#scopeReset').onclick = () => {
    Object.assign(scope, { guess:'', tested:false, compared:false, tool:1, gap:0 });
    $('#scopeMore').open = false;
    renderScope();
    $('[data-guess]').focus();
  };

  function renderScope() {
    const instrument = instruments[scope.tool];
    const resolved = gapSizes[scope.gap] >= instrument.limit;
    set('scopeTool', instrument.name);
    set('scopeCaption', scope.tested ? (resolved ? scopeWords.separate : scopeWords.merged) : scopeWords.initial);
    set('scopeZoom', scopeWords.bigger);
    set('scopeCompare', scopeWords.compare);
    show('scopePrompt', !scope.tested);
    show('scopeGuess', !scope.tested);
    show('scopeZoom', Boolean(scope.guess) && !scope.tested);
    show('scopeCompare', scope.tested && !scope.compared);
    show('scopeMore', scope.compared);
    show('scopeReset', Boolean(scope.guess));
    $$('[data-guess]').forEach(button => pressed(button, button.dataset.guess === scope.guess));
    $('#scopeTools').setAttribute('aria-label', L(scopeWords.switch));
    $('#scopeGaps').setAttribute('aria-label', L(scopeWords.spacing));
    toolButtons(); gapButtons();
    set('scopeLimit', instrumentLimits[scope.tool]);
    const feedback = scope.compared
      ? (scope.tool === 2 && scope.gap === 0 ? scopeWords.compared : instrument.note)
      : scope.tested ? (scope.guess === 'no' ? scopeWords.predicted : scopeWords.magnified)
        : scope.guess ? scopeWords.saved : null;
    set('scopeFeedback', feedback);
    show('scopeDefinition', scope.tested);
    set('scopeDefinition', scopeWords.definition);
    set('scopeGap', scopeCaptions[scope.gap]);
    paintScope();
  }

  function paintScope() {
    const view = canvasContext(scopeCanvas);
    if (!view) return;
    const { ctx, width, height } = view;
    const x = width / 2, y = height / 2, rim = Math.min(width, height) * .445;
    const zoomFactor = scope.tested && !scope.compared ? 2 : 1;
    const ratio = gapSizes[scope.gap] / instruments[scope.tool].limit;
    const separation = rim * .45 * zoomFactor;
    const resolved = ratio >= 1;
    const blur = rim * zoomFactor * (resolved ? Math.max(.12, .37 / Math.sqrt(ratio)) : .43);
    dot(ctx, x, y, rim, '#13122b');
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = '#352c56'; ctx.lineWidth = 1;
    for (let i = -5; i <= 5; i++) {
      const offset = i * rim / 5;
      ctx.beginPath(); ctx.moveTo(x + offset, y - rim); ctx.lineTo(x + offset, y + rim); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - rim, y + offset); ctx.lineTo(x + rim, y + offset); ctx.stroke();
    }
    ctx.globalCompositeOperation = 'screen';
    for (const side of (resolved ? [-1, 1] : [0])) {
      const dx = x + side * separation / 2;
      ctx.save();
      ctx.translate(dx, y);
      if (!resolved) ctx.scale(1.22, 1);
      const spot = ctx.createRadialGradient(0, 0, 0, 0, 0, blur);
      spot.addColorStop(0, '#ddfff0'); spot.addColorStop(.33, '#82d8c3c2');
      spot.addColorStop(.64, '#577bb675'); spot.addColorStop(1, '#577bb600');
      dot(ctx, 0, 0, blur, spot);
      ctx.restore();
    }
    ctx.restore();
    ctx.beginPath(); ctx.arc(x, y, rim, 0, Math.PI * 2); ctx.strokeStyle = '#ab93dd'; ctx.lineWidth = 2; ctx.stroke();
  }

  const zoo = [
    {
      photo:photos.tardigrade, size:[500, 411], spot:[20, 82], answer:1,
      alt:words('Two plump tardigrades with short legs curled toward the viewer.', '两只圆滚滚的水熊虫，短腿朝向镜头弯曲。'),
      prompt:words('Find a tiny claw. Where would you look?', '找一只小爪子。你会往哪里看？'),
      choices:[words('On its head', '头上'), words('At the tip of a leg', '腿的末端')],
      hint:words('Look near the lower end of the animal on the left.', '看看左边那只水熊虫的下半身。'),
      found:words('✦ You found a claw! Tardigrades have eight short legs.', '✦ 找到小爪子了！水熊虫有八条短腿。')
    },
    {
      photo:photos.diatoms, size:[960, 547], spot:[11, 46], answer:0,
      alt:words('Five diatoms. The leftmost has three corners. The rightmost is oval.', '照片中有五个硅藻。最左边的有三个角，最右边的是椭圆形。'),
      prompt:words('Which side has a triangle-shaped shell?', '三角形的外壳在哪一边？'),
      choices:[words('Left', '左边'), words('Right', '右边')],
      hint:words('Count corners. The striped shell on the right is oval.', '数一数角。右边那个带条纹的外壳是椭圆形。'),
      found:words('✦ There it is! Diatoms are algae with glasslike shells made of silica.', '✦ 找到了！硅藻有玻璃状外壳，主要成分是二氧化硅。')
    },
    {
      photo:photos.pollen, size:[960, 731], spot:[69, 17], answer:1,
      alt:words('Pollen with many shapes, including smooth orange stars and pointed yellow balls.', '形态各异的花粉，有光滑的橙色星形，也有表面长着尖刺的黄色球形。'),
      prompt:words('Which shape has a coat of sharp spikes?', '哪种形状的花粉粒外面长满了尖刺？'),
      choices:[words('Orange star', '橙色星形'), words('Yellow ball', '黄色球形')],
      hint:words('Check the edges. Look for something like a tiny burr.', '看看边缘，找一找像小苍耳一样的尖刺。'),
      found:words('✦ The yellow grain is spiky! Pollen helps plants reproduce.', '✦ 找到黄色的刺球了！花粉与植物繁殖有关。')
    },
    {
      photo:photos.blood, size:[386, 404], spot:[41, 49], answer:0,
      alt:words('Round red blood cells. Many look like little dishes with raised rims.', '圆形的红细胞，许多像边缘隆起的小碟子。'),
      prompt:words('Is this red blood cell thinner at its center or its rim?', '红细胞的中央和边缘，哪一处更薄？'),
      choices:[words('Center', '中央'), words('Rim', '边缘')],
      hint:words('Follow a bright rim around one of the darker centers.', '找一找亮红色的边缘，再看看它围住的暗色中央。'),
      found:words('✦ The center is thinner. Each side curves inward like a shallow bowl.', '✦ 中央更薄。红细胞的两面都像浅碟一样往里凹。')
    },
    {
      photo:photos.phage, name:words('Bacteriophage', '噬菌体'), size:[960, 960], spot:[43, 75], answer:1,
      alt:words('A bacteriophage with a wide head and a narrow extension below it.', '一个噬菌体，上方是宽宽的头部，下方伸出细长的结构。'),
      prompt:words('Which part of this virus is its tail?', '这种病毒的尾巴是哪一部分？'),
      choices:[words('Wide shape at the top', '上方宽宽的部分'), words('Narrow part below', '下方细长的部分')],
      hint:words('Look for the narrow piece that sticks out of the head.', '找找从头部伸出的细长部分。'),
      found:words('✦ You found the tail! The wide head holds genetic material.', '✦ 找到尾巴了！宽大的头部里装着遗传物质。')
    }
  ];
  const nextSpecimen = words('Next specimen →', '下一件标本 →');
  const zooAgain = words('Explore again ↺', '再逛一圈 ↺');
  const zooGroup = words('Choose a specimen', '选择标本');
  const zooState = { index:0, picked:-1 };
  function goToSpecimen(index) {
    Object.assign(zooState, { index, picked:-1 });
    paintZoo();
  }
  const zooButtons = choices('#zooTabs', zoo.map(item => item.name || item.photo.name), goToSpecimen, () => zooState.index);
  const zooPicks = [0, 1].map(i => {
    const button = document.createElement('button');
    button.className = 'mw-button';
    button.type = 'button';
    button.onclick = () => { zooState.picked = i; paintZoo(); };
    $('#zooChoices').append(button);
    return button;
  });
  $('#zooNext').onclick = () => {
    goToSpecimen((zooState.index + 1) % zoo.length);
    zooPicks[0].focus({ preventScroll:true });
  };
  $('#zooReset').onclick = () => {
    goToSpecimen(zooState.index);
    zooPicks[0].focus({ preventScroll:true });
  };
  let creditedPhoto;
  function paintZoo() {
    const item = zoo[zooState.index];
    const photo = item.photo;
    const found = zooState.picked === item.answer;
    const img = $('#zooImage');
    if (img.getAttribute('src') !== asset(photo.file)) img.src = asset(photo.file);
    img.width = item.size[0];
    img.height = item.size[1];
    img.alt = L(item.alt);
    $('#zooFrame').style.setProperty('--photo-ratio', item.size[0] / item.size[1]);
    const marker = $('#zooMarker');
    marker.style.left = `${item.spot[0]}%`;
    marker.style.top = `${item.spot[1]}%`;
    show('zooMarker', found);
    set('zooKind', photo.type);
    set('zooName', item.name || photo.name);
    set('zooPrompt', item.prompt);
    show('zooScale', photo.scale !== noBar);
    set('zooScale', photo.scale);
    set('zooFact', found ? item.found : zooState.picked >= 0 ? item.hint : null);
    set('zooNext', zooState.index === zoo.length - 1 ? zooAgain : nextSpecimen);
    show('zooNext', found);
    show('zooReset', zooState.picked >= 0);
    zooPicks.forEach((button, i) => {
      if (button.dataset.mwText !== L(item.choices[i])) {
        button.textContent = L(item.choices[i]);
        button.dataset.mwText = L(item.choices[i]);
      }
      pressed(button, i === zooState.picked);
    });
    $('#zooTabs').setAttribute('aria-label', L(zooGroup));
    zooButtons();
    if (creditedPhoto?.photo !== photo || creditedPhoto.language !== Lab.lang) {
      paintCredit('zooCredit', photo);
      creditedPhoto = { photo, language:Lab.lang };
    }
  }

  const cube = { piecesPerEdge:1, guess:'', separation:0, frame:0 };
  const cubeCanvas = $('#cubeCanvas');
  const cubeLevels = [1, 2, 4];
  const cutFirst = words('Split into 8 pieces', '切成 8 块');
  const cutAgain = words('Try smaller pieces', '试试切得更小');
  const appleModel = words('One cube, 4 cm along each edge.', '一个方块，边长 4 厘米。');
  const cubeMath = [
    words('Six faces × 4 cm × 4 cm = 96 cm².', '6 个面 × 4 厘米 × 4 厘米 = 96 平方厘米。'),
    words('8 pieces × 6 faces × 2 cm × 2 cm = 192 cm².', '8 块 × 6 个面 × 2 厘米 × 2 厘米 = 192 平方厘米。'),
    words('64 pieces × 6 faces × 1 cm × 1 cm = 384 cm².', '64 块 × 6 个面 × 1 厘米 × 1 厘米 = 384 平方厘米。')
  ];
  const cubeReady = words('Prediction saved. Split the model to see what changes.', '猜好了。切开模型，看看有什么变化。');
  const cubeGrew = words('✦ You called it! The new faces doubled the exposed area.', '✦ 猜对了！新切面让外露面积翻了一倍。');
  const cubeSurprise = words('Surprise! The new faces doubled the exposed area.', '发现变化了吗？新切面让外露面积翻了一倍。');
  const cubeSmall = words('✦ Four times the starting area, with the same amount of apple.', '✦ 外露面积是原来的四倍，苹果的总量没变。');
  const cellLink = words('A smaller cell of the same shape has more membrane for each bit of volume.', '形状相同时，细胞越小，每单位体积对应的细胞膜面积越大。');
  const cellWhy = words('The cell membrane is a thin boundary. Materials enter and leave the cell through it.', '细胞膜是一层薄薄的边界。物质通过它进出细胞。');
  const cubeCaptions = cubeLevels.map(n => n === 1 ? appleModel : words(
    `${n ** 3} pieces. Pale faces mark the cuts.`, `共 ${n ** 3} 块。浅色的面是新切面。`));
  const cubeAreas = cubeLevels.map(n => words(`${96 * n} cm²`, `${96 * n} 平方厘米`));
  const cubeVolume = words('64 cm³', '64 立方厘米');
  const cubeRatios = [1.5, 3, 6].map(n => words(`Each cm³ has ${n} cm² of exposed surface.`, `每立方厘米对应 ${n} 平方厘米的外露面积。`));

  function renderCube() {
    const index = cubeLevels.indexOf(cube.piecesPerEdge);
    set('cubeCaption', cubeCaptions[index]);
    show('cubePrompt', index === 0);
    show('cubeGuess', index === 0);
    show('cubeControls', Boolean(cube.guess));
    show('cubeMath', index > 0);
    show('cubeStats', index > 0);
    show('cubeCell', index > 0);
    set('cubeArea', cubeAreas[index]);
    set('cubeVolume', cubeVolume);
    set('cubeFeedback', [cube.guess ? cubeReady : null, cube.guess === 'grow' ? cubeGrew : cubeSurprise, cubeSmall][index]);
    show('cubeCut', index < 2);
    set('cubeCut', index === 0 ? cutFirst : cutAgain);
    set('cubeFormula', cubeMath[index]);
    set('cubeRatio', cubeRatios[index]);
    set('cubeCell', cellLink);
    set('cubeWhy', cellWhy);
    $$('[data-cube-guess]').forEach(button => pressed(button, button.dataset.cubeGuess === cube.guess));
    paintCube();
  }
  function paintCube() {
    const view = canvasContext(cubeCanvas);
    if (!view) return;
    const {ctx, width, height} = view;
    const n = cube.piecesPerEdge;
    const gap = cube.separation * .45;
    const unit = Math.min(height * .102, width * .096);
    const offset = (n + (n - 1) * gap) / 2;
    const scale = 4 / n;
    const point = (x, y, z) => [width / 2 + (x - y) * .91 * unit * scale, height * .53 + (x + y - 2 * offset) * .45 * unit * scale - (z - offset) * unit * scale];
    const face = (corners, color) => {
      ctx.beginPath(); corners.forEach(corner => ctx.lineTo(...point(...corner))); ctx.closePath();
      ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = '#4d2e51'; ctx.lineWidth = 1.2; ctx.stroke();
    };
    const pieces = [];
    for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) pieces.push({ x, y, z });
    pieces.sort((a, b) => (a.x + a.y + a.z) - (b.x + b.y + b.z));
    for (const piece of pieces) {
      const x = piece.x * (1 + gap), y = piece.y * (1 + gap), z = piece.z * (1 + gap);
      face([[x + 1,y,z],[x + 1,y + 1,z],[x + 1,y + 1,z + 1],[x + 1,y,z + 1]], piece.x === n - 1 ? '#a64f6d' : '#eeaa94');
      face([[x,y + 1,z],[x + 1,y + 1,z],[x + 1,y + 1,z + 1],[x,y + 1,z + 1]], piece.y === n - 1 ? '#ca6582' : '#efba96');
      face([[x,y,z + 1],[x + 1,y,z + 1],[x + 1,y + 1,z + 1],[x,y + 1,z + 1]], piece.z === n - 1 ? '#ff9aa8' : '#ffe5ba');
    }
  }
  $$('[data-cube-guess]').forEach(button => {
    button.onclick = () => { cube.guess = button.dataset.cubeGuess; renderCube(); };
  });
  $('#cubeCut').onclick = () => {
    if (cube.piecesPerEdge >= 4) return;
    cancelAnimationFrame(cube.frame);
    cube.piecesPerEdge *= 2;
    cube.separation = reducedMotion.matches ? 1 : 0;
    renderCube();
    if (cube.piecesPerEdge === 4) $('#cubeReset').focus();
    if (reducedMotion.matches) return;
    const began = performance.now();
    const tick = now => {
      const t = Math.min(1, (now - began) / 440);
      cube.separation = 1 - (1 - t) ** 3;
      paintCube();
      if (t < 1) cube.frame = requestAnimationFrame(tick);
    };
    cube.frame = requestAnimationFrame(tick);
  };
  $('#cubeReset').onclick = () => {
    cancelAnimationFrame(cube.frame);
    Object.assign(cube, { piecesPerEdge:1, guess:'', separation:0 });
    $('#cubeMath').open = false;
    renderCube();
    $('[data-cube-guess]').focus();
  };
  const labObserve = new ResizeObserver(() => requestAnimationFrame(() => { paintScope(); paintCube(); }));
  labObserve.observe(scopeCanvas);
  labObserve.observe(cubeCanvas);

  const filmChoices = [words('Out to space', '飞向太空'), words('Into the skin', '钻进皮肤')];
  const filmResults = [
    words('✦ You called it! The film zooms out over Chicago and toward distant galaxies.', '✦ 猜对了！镜头先从芝加哥向外拉远，一直到了遥远的星系。'),
    words('Watch for the turnaround. The camera goes out to space before coming back to the hand.', '留意镜头转向的时刻。它先飞向太空，才回到手上。')
  ];
  let filmGuess = -1;
  const filmButtons = choices('#filmGuess', filmChoices, i => { filmGuess = i; paintFilm(); }, () => filmGuess);
  function paintFilm() {
    filmButtons();
    set('filmFeedback', filmResults[filmGuess]);
    $('#filmLink').href = `https://www.youtube.com/watch?v=${Lab.lang === 'zh' ? 'KCrLW209ySY' : '0fKBhvDjuy0'}`;
  }

  const question = (q, correct, distractors, explain) => ({ q, options:[correct, ...distractors], answer:0, explain });
  const quiz = [
    question(words('The ruler starts at 100 mm. Where are you after two 10× zooms?', '缩放尺起点是 100 毫米。连续放大两次，每次 10 倍，跨度是多少？'),
      words('1 mm', '1 毫米'), [words('10 mm', '10 毫米'), words('20 mm', '20 毫米'), words('0.1 mm', '0.1 毫米')],
      words('Divide by ten each time. The width goes from 100 mm to 10 mm to 1 mm.', '每次跨度都除以 10。100 毫米先变成 10 毫米，再变成 1 毫米。')),
    question(words('A hair is 80 µm wide. What is that in millimeters?', '一根头发宽 80 微米，换算成毫米是多少？'),
      words('0.08 mm', '0.08 毫米'), [words('0.8 mm', '0.8 毫米'), words('8 mm', '8 毫米'), words('80,000 mm', '80,000 毫米')],
      words('One millimeter contains 1,000 micrometers. Divide 80 by 1,000.', '1 毫米等于 1,000 微米，所以用 80 除以 1,000。')),
    question(words('A cell looks half as wide as a 20 µm scale bar. Estimate its width.', '照片里的一个细胞只有 20 微米比例尺的一半宽。估算它的宽度。'),
      words('10 µm', '10 微米'), [words('20 µm', '20 微米'), words('40 µm', '40 微米'), words('100 µm', '100 微米')],
      words('The scale bar represents 20 µm. Half its length represents 10 µm.', '比例尺对应 20 微米。它的一半对应 10 微米。')),
    question(words('When you digitally zoom in on a blurry pair of dots, what changes?', '用数字放大功能放大一对模糊的光点时，什么会改变？'),
      words('Image size only', '只有画面大小'), [words('Resolution only', '只有分辨率'), words('Both size and resolution', '画面大小和分辨率'), words('The actual distance between dots', '光点之间的实际距离')],
      words('Digital zoom enlarges the blur. Better resolution can separate the dots.', '数字放大会把光斑一起放大。要看清两个光点，需要更高的分辨率。')),
    question(words('Which tool can usually show the shape of a virus about 100 nm wide?', '通常用哪种工具能看清约 100 纳米宽的病毒的外形？'),
      words('Electron microscope', '电子显微镜'), [words('Hand lens', '手持放大镜'), words('Typical school light microscope', '普通学校用的光学显微镜'), words('Phone zoom on a hand lens image', '用手机放大手持放大镜里的画面')],
      words('A good conventional light microscope can separate details about 200 nm apart. Electron microscopes resolve finer details.', '好的常规光学显微镜能分辨相隔约 200 纳米的细节。电子显微镜还能看清更细的结构。')),
    question(words('Which specimen has a glasslike shell made of silica?', '哪种标本有由二氧化硅形成的玻璃状外壳？'),
      words('A diatom', '硅藻'), [words('A tardigrade', '水熊虫'), words('A red blood cell', '红细胞'), words('A bacteriophage', '噬菌体')],
      words('Diatoms are algae. Their silica walls come in many shapes.', '硅藻是一类藻类。它们由二氧化硅形成的细胞壁有许多形状。')),
    question(words('You split a cube into eight pieces and pull them apart. What stays the same?', '把一个方块切成 8 块并分开。哪个量保持不变？'),
      words('Total volume', '总体积'), [words('Total exposed area', '外露总面积'), words('Number of pieces', '块数'), words('Edge length of each piece', '每块的边长')],
      words('All the original material is still there. Cutting exposes new faces.', '原有的材料全都保留。切开后，多出了一些外露的面。')),
    question(words('How wide is a 2 nm DNA double helix in micrometers?', '直径为 2 纳米的 DNA 双螺旋有多少微米宽？'),
      words('0.002 µm', '0.002 微米'), [words('0.02 µm', '0.02 微米'), words('2 µm', '2 微米'), words('2,000 µm', '2,000 微米')],
      words('A micrometer contains 1,000 nanometers. Divide 2 by 1,000.', '1 微米等于 1,000 纳米，所以用 2 除以 1,000。')),
    question(words('Which comparison is closest to the width of an 80 µm hair?', '哪种比法最接近一根 80 微米宽的头发？'),
      words('Ten red blood cells in a row', '十个红细胞排成一列'), [words('One red blood cell', '一个红细胞'), words('Ten DNA helices in a row', '十条 DNA 双螺旋排成一列'), words('A 1 mm line', '一条 1 毫米长的线')],
      words('A red blood cell is about 8 µm wide. Ten span about 80 µm.', '一个红细胞直径约 8 微米。十个排成一列，宽约 80 微米。')),
    question(words('After the apple cube splits into 64 pieces, how much exposed area is there?', '苹果方块切成 64 块并分开后，外露总面积变成了多少？'),
      words('Four times as much', '原来的四倍'), [words('Twice as much', '原来的两倍'), words('The same amount', '跟原来一样'), words('Sixty-four times as much', '原来的六十四倍')],
      words('The small cubes expose 384 cm² together. The whole cube exposed 96 cm².', '小方块的外露总面积是 384 平方厘米。原来的大方块是 96 平方厘米。'))
  ];
  const quizCount = 8;
  const quizHost = $('#microQuiz');
  Lab.quiz(quizHost, quiz, { count:quizCount, pool:quiz });
  const quizFeedback = $('.feedback', quizHost);
  quizFeedback.setAttribute('role', 'status');
  quizFeedback.setAttribute('aria-atomic', 'true');
  const quizExplanation = $('.explain', quizHost);
  quizExplanation.id = 'microQuizExplanation';
  const quizNext = $('.qnext', quizHost);
  quizNext.setAttribute('aria-describedby', quizExplanation.id);
  const quizText = $('.qtext', quizHost);
  quizText.tabIndex = -1;
  quizHost.addEventListener('click', event => {
    if (event.target.closest('.opt')) quizNext.focus({ preventScroll:true });
    if (event.target === quizNext) quizText.focus();
  });

  const milestones = [0, 30, 60, 90];
  const labels = milestones.map(() => document.createElement('span'));
  $('#rulerLabels').append(...labels);
  const englishTitle = 'Powers of Ten: Zooming from You to Atoms';
  const chineseTitle = '微观之旅：从人体到原子';
  const alignment = words('Middle-school enrichment · NGSS MS-LS1-1 and MS-PS1-1', '初中拓展 · 显微镜与细胞、分子与原子');
  Lab.ready(() => {
    // The shared catalog can still mark this page as coming soon before publication.
    const breadcrumb = $('.lab-nav .crumb');
    if (breadcrumb && !$('.t', breadcrumb)) {
      const current = document.createElement('span');
      current.className = 't';
      current.dataset.en = `/ ${englishTitle}`;
      current.dataset.zh = `/ ${chineseTitle}`;
      current.textContent = L(current.dataset);
      current.setAttribute('aria-current', 'page');
      breadcrumb.append(current);
    }
    const footer = $('.lab-footer > p');
    if (footer) footer.id = 'microAlignment';
  });
  Lab.onLang(() => {
    renderZoom();
    labels.forEach((label, index) => { label.textContent = L(widthAt(milestones[index])); });
    paintMeasure(); renderScope(); paintZoo(); renderCube();
    paintFilm();
    const voice = $('.lab-voice');
    if (voice) {
      const label = L(words('Read-aloud voice', '朗读声音'));
      voice.title = label;
      voice.setAttribute('aria-label', label);
    }
    $('.lab-nav .home')?.setAttribute('aria-label', L(Lab.UI.home));
    $$('.lab-lang button').forEach(button => pressed(button, button.dataset.lang === Lab.lang));
    document.title = `${L(words(englishTitle, chineseTitle))} · ${L(Lab.UI.home)}`;
    set('microAlignment', alignment);
  });
  paintRail(0);

  // Register the closed drawers and every interaction state for recordings in both languages.
  const speechRows = items => items.flatMap(message => message == null ? [] : typeof message === 'string'
    ? [[message, 'en'], [message, 'zh']]
    : [[message.en, 'en'], [message.zh, 'zh']]);
  const staticTexts = $$('main [data-zh], header [data-zh]').map(node => words((node.dataset.en ?? node.textContent).trim(), node.dataset.zh));
  const heading = words('Powers of Ten From your hand to an atom', '微观之旅从人体到原子');
  const creditText = item => {
    const name = creditName(item);
    const license = licenses[item.license];
    return words(`${name.en} · ${license.en || license} · ${commons.en}`, `${name.zh} · ${license.zh || license} · ${commons.zh}`);
  };
  const filmCredit = words('Film and thumbnail · Eames Office · Film notes', '短片与封面 · 伊姆斯事务所 · 影片介绍');
  const featured = [...tour, photos.mite, ...zoo.map(item => item.photo)];
  const quizLine = (template, vars) => Object.fromEntries(['en', 'zh'].map(lang => [
    lang, template[lang].replace(/\{(\w+)\}/g, (_, key) => vars[key])
  ]));
  const quizControls = [Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
    ...series(quizCount, i => quizLine(Lab.UI.q, { n:i + 1, t:quizCount })),
    ...series(quizCount + 1, score => quizLine(Lab.UI.done, { s:score, t:quizCount }))];
  const quizWrong = quiz.map(q => words(Lab.UI.wrong.en + q.options[q.answer].en, Lab.UI.wrong.zh + q.options[q.answer].zh));
  const interactionTexts = [
    ...featured.flatMap(sample => [sample.type, sample.name, sample.fact, sample.scale, sample.source && creditText(sample)]).filter(Boolean),
    ...series(91, widthAt), ...comparisons, swapToMite, swapToSkin, ...measurements, ...measureResults,
    ...Object.values(scopeWords), ...instruments.flatMap(tool => [tool.name, tool.note]), ...instrumentLimits, ...gapNames, ...scopeCaptions,
    ...zoo.flatMap(item => [item.prompt, item.name, item.alt, ...item.choices, item.found, item.hint]), nextSpecimen, zooAgain, zooGroup,
    ...cubeCaptions, ...cubeAreas, cubeVolume, ...cubeMath, ...cubeRatios, cubeReady, cubeGrew, cubeSurprise, cubeSmall, cellLink, cellWhy, cutFirst, cutAgain,
    commons, ...Object.values(licenses), ...filmChoices, ...filmResults, filmCredit, ...quizControls, ...quizWrong
  ];
  Lab.readAll(() => speechRows([heading, alignment, ...staticTexts, ...interactionTexts]));
  if (Lab.collectAll) {
    Lab.registerPool(speechRows(quiz.flatMap(q => [q.q, ...q.options, q.explain]).concat(quizWrong)));
  }
})();
