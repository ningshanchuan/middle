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
      words('Human hands', '人的双手'), words('Hold up your hand and look for the lines on your fingertips.', '举起手，看看指尖的细纹。')),
    ridges: image('ridges.jpg', 'Macro_Fingerprints.jpg', 'D. Sharon Pruitt', 'by2', kind.macro,
      words('Fingerprint ridges', '指纹纹路'), words('These raised lines curve and loop. They leave prints on smooth surfaces.', '这些凸起的细纹弯弯绕绕。指尖碰到光滑的表面时，会留下指纹。')),
    skin: image('skin.jpg', 'Skin_surface_(human).jpg', words('Bruce Wetzel / National Cancer Institute', 'Bruce Wetzel／美国国家癌症研究所'), 'pd', kind.sem,
      words('Skin surface', '皮肤表面'), words('At this scale you can see that the skin surface is uneven. Find the tiny flakes.', '放大后可以看到皮肤表面凹凸不平。找找细小的皮屑。'), bar(100)),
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
      words('Tardigrade', '水熊虫'), words('These tiny animals walk on eight short legs. Look for the claws at their tips.', '水熊虫用八条短腿走路。看看腿的末端，有小爪子。')),
    diatoms: image('diatoms.png', 'Back_to_the_basics.png', 'Nicholas Wedige', 'pd', kind.light,
      words('Diatoms', '硅藻'), words('These algae have glasslike shells made of silica. Their shapes can differ widely.', '硅藻有用二氧化硅做成的玻璃状外壳，形状多种多样。')),
    pollen: image('pollen.jpg', 'Misc_pollen_colorized.jpg', words('Dartmouth Electron Microscope Facility / Color by Medium69', '达特茅斯学院电子显微镜中心／Medium69 着色'), 'pd', kind.color,
      words('Pollen', '花粉'), words('Pollen grains carry cells for plant reproduction. Their walls can have spikes or ridges.', '花粉粒携带与植物繁殖有关的细胞，外壁可能有尖刺或凸纹。'))
  };
  const model = (key, name, type, fact, scale) => ({ key, name, type, fact, scale });
  const dna = model('helix', words('The DNA double helix', 'DNA 双螺旋'),
    words('Model · trace the two strands', '模型 · 找找缠绕的两条链'),
    words('DNA stores genetic information. Two strands wind around each other like a twisted ladder.', 'DNA 储存遗传信息。两条链缠绕在一起，像一架扭转的梯子。'), words('Helix width · about 2 nm', '双螺旋直径 · 约 2 纳米'));
  const rungs = model('rungs', words('Inside the DNA ladder', '看清 DNA 的梯级'),
    words('Model · look for the rungs', '模型 · 找找横向的梯级'),
    words('Each rung is a pair of chemical units called bases. Each base is made of atoms.', '每个梯级由一对碱基构成。每个碱基又由原子组成。'), words('Typical gap between rungs · 0.34 nm', '相邻梯级间距 · 约 0.34 纳米'));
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
  const seen = new Set();
  const heroStops = [...tour, photos.mite];
  const progress = series(tour.length, () => document.createElement('i'));
  $('#zoomVisit').append(...progress);
  const layers = heroStops.map(sample => {
    const layer = document.createElement('div');
    layer.className = 'mw-layer';
    const art = document.createElement(sample.file ? 'img' : 'canvas');
    if (sample.file) {
      art.src = asset(sample.file);
      art.alt = '';
      art.decoding = 'async';
    }
    layer.append(art);
    return { layer, sample, art };
  });
  $('#specimens').append(...layers.map(({ layer }) => layer));
  const zoomText = {
    mite:words('See a dust mite', '看看屋尘螨'),
    skin:words('Back to skin', '返回皮肤照片'),
    play:words('Play the zoom', '播放缩放之旅'),
    pause:words('Pause the zoom', '暂停缩放之旅')
  };
  const zoomStage = $('.mw-window');
  let miteOpen = false;
  let lastSample;
  let railPosition = Number(zoom.value);
  let zoomFrame = 0;
  let stepFrame = 0;
  let playing = !reducedMotion.matches;
  let stageVisible = false;
  let elapsed = 0;
  let previousFrame = 0;
  let helixAngle = .6;
  function paintRail(value) {
    railPosition = value;
    layers.forEach(({ layer, sample }, index) => {
      const stop = index === tour.length ? 2 : index;
      const distance = value / 10 - stop;
      const weight = Math.max(0, 1 - Math.abs(distance));
      const swapped = (sample === photos.skin && miteOpen) || (sample === photos.mite && !miteOpen);
      layer.style.opacity = swapped ? 0 : weight;
      layer.style.transform = reducedMotion.matches || !weight ? '' : `scale(${1 + .17 * distance})`;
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
    set('zoomPlay', playing ? zoomText.pause : zoomText.play);
    if (lastSample?.sample !== sample || lastSample.language !== Lab.lang) {
      paintCredit('specimenCredit', sample);
      lastSample = { sample, language:Lab.lang };
    }
    show('swapMite', index === 2);
    set('swapMite', miteOpen ? zoomText.skin : zoomText.mite);
    pressed($('#swapMite'), miteOpen);
    show('zoomFinish', value === 90);
    $('#zoomOut').disabled = value === 0;
    $('#zoomIn').disabled = value === 90;
  }
  function moveZoom(value) {
    zoom.value = value;
    paintRail(value);
    renderZoom();
    paintVisibleMolecules();
  }
  function queueZoomFrame() {
    if (playing && stageVisible && !document.hidden && !zoomFrame) zoomFrame = requestAnimationFrame(animateZoom);
  }
  function animateZoom(now) {
    zoomFrame = 0;
    if (previousFrame) elapsed += now - previousFrame;
    previousFrame = now;
    const start = Number(zoom.value);
    if (!reducedMotion.matches) {
      helixAngle += .012;
      const t = Math.max(0, Math.min(1, (elapsed - 2150) / 1050));
      paintRail(start + (Math.min(start + 10, 90) - start) * t * t * (3 - 2 * t));
      paintVisibleMolecules();
    }
    if (elapsed >= 3200) {
      elapsed = 0;
      moveZoom(Math.min(start + 10, 90));
      if (Number(zoom.value) === 90) setPlaying(false);
    }
    queueZoomFrame();
  }
  function stopZoomFrame() {
    cancelAnimationFrame(zoomFrame);
    zoomFrame = 0;
    previousFrame = 0;
  }
  function setPlaying(value) {
    playing = value;
    elapsed = 0;
    stopZoomFrame();
    cancelAnimationFrame(stepFrame);
    if (!value) paintRail(Number(zoom.value));
    set('zoomPlay', playing ? zoomText.pause : zoomText.play);
    queueZoomFrame();
  }
  const stageObserver = new IntersectionObserver(([entry]) => {
    stageVisible = entry.isIntersecting;
    if (!stageVisible) stopZoomFrame();
    queueZoomFrame();
  }, { threshold:.15 });
  stageObserver.observe(zoomStage);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopZoomFrame();
    queueZoomFrame();
  });
  zoom.addEventListener('input', () => {
    setPlaying(false);
    moveZoom(Number(zoom.value));
  });
  function stepZoom(delta) {
    setPlaying(false);
    const start = railPosition;
    const end = Math.max(0, Math.min(90, start + delta));
    zoom.value = end;
    renderZoom();
    if (reducedMotion.matches) { moveZoom(end); return; }
    const began = performance.now();
    const tick = now => {
      const t = Math.min(1, (now - began) / 340);
      paintRail(start + (end - start) * (1 - (1 - t) ** 3));
      paintVisibleMolecules();
      stepFrame = t < 1 ? requestAnimationFrame(tick) : 0;
    };
    stepFrame = requestAnimationFrame(tick);
  }
  $('#zoomIn').onclick = () => {
    stepZoom(10);
    if ($('#zoomIn').disabled) $('#zoomOut').focus({ preventScroll:true });
  };
  $('#zoomOut').onclick = () => {
    stepZoom(-10);
    if ($('#zoomOut').disabled) $('#zoomIn').focus({ preventScroll:true });
  };
  $('#zoomPlay').onclick = () => {
    if (!playing && Number(zoom.value) === 90) moveZoom(0);
    setPlaying(!playing);
  };
  $('#zoomReset').onclick = () => {
    setPlaying(false);
    miteOpen = false;
    seen.clear();
    moveZoom(0);
  };
  $('#swapMite').onclick = () => {
    setPlaying(false);
    miteOpen = !miteOpen;
    renderZoom();
    paintRail(Number(zoom.value));
  };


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
      const radius = unit * 4.2;
      const cloud = ctx.createRadialGradient(x, y, 0, x, y, radius);
      cloud.addColorStop(0, '#fff0b2');
      cloud.addColorStop(.1, '#99f3d7dc');
      cloud.addColorStop(.32, '#57c7bab5');
      cloud.addColorStop(.67, '#4687b658');
      cloud.addColorStop(1, '#4d63ad00');
      dot(ctx, x, y, radius, cloud);
      dot(ctx, x, y, 3.5, '#fff6d4');
      return;
    }
    const close = type === 'rungs';
    const length = height * (close ? 1.3 : .85);
    const radius = unit * (close ? 2.75 : 1.35);
    const turns = close ? .72 : 1.8;
    const point = (fraction, offset) => {
      const angle = fraction * Math.PI * 2 * turns + offset + helixAngle;
      const depth = Math.sin(angle);
      return [Math.cos(angle) * radius, (fraction - .5) * length + depth * unit * .25, depth];
    };
    const shape = [];
    const rungCount = close ? 8 : 20;
    for (let i = 0; i < rungCount; i++) {
      const t = i / (rungCount - 1);
      shape.push({ a:point(t, 0), b:point(t, Math.PI), depth:0, rung:true });
    }
    const strandSegments = 120;
    for (const [offset, color] of [[0, '#8ef6d1'], [Math.PI, '#f6bb8f']]) {
      for (let i = 0; i < strandSegments; i++) {
        const a = point(i / strandSegments, offset);
        const b = point((i + 1) / strandSegments, offset);
        shape.push({ a, b, depth:(a[2] + b[2]) / 2, color });
      }
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(.47);
    ctx.lineCap = 'round';
    for (const { a, b, depth, color, rung } of shape.sort((a, b) => a.depth - b.depth)) {
      ctx.globalAlpha = rung ? .72 : .65 + depth * .25;
      ctx.strokeStyle = color || '#ecedcf';
      ctx.lineWidth = rung ? (close ? 5 : 2) : unit * (.12 + .04 * depth);
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
      if (rung && close) dot(ctx, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 4, '#fff0bb');
    }
    ctx.restore();
  }
  function paintVisibleMolecules() {
    for (const { art, layer, sample } of layers.slice(7, 10)) {
      if (Number(layer.style.opacity) > 0) paintMolecule(art, sample.key);
    }
  }
  const zoomObserve = new ResizeObserver(paintVisibleMolecules);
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
  const magnification = value => words(`${value}×`, `${value} 倍`);
  const scaleUnit = words('20 µm', '20 微米');
  const scaleCounts = [words('1 bar', '1 根'), words('2 bars', '2 根')];
  const scaleWidths = [words('20 µm covered', '已量出 20 微米'), words('40 µm covered', '已量出 40 微米')];
  const measureRange = $('#measureRange');
  function paintMeasure() {
    const count = Number(measureRange.value);
    show('measureSecond', count > 1);
    set('measureUnit', scaleUnit);
    set('measureUnitAgain', scaleUnit);
    set('measureWidth', scaleWidths[count - 1]);
    set('measureCount', scaleCounts[count - 1]);
    measureRange.setAttribute('aria-valuetext', L(scaleCounts[count - 1]));
  }
  measureRange.addEventListener('input', paintMeasure);

  const instruments = [
    { name:words('Hand lens', '手持放大镜'), limit:20000, label:words('Model resolution · 20 µm', '模型分辨率 · 20 微米') },
    { name:words('Light microscope', '光学显微镜'), limit:200, label:words('Model resolution · 200 nm', '模型分辨率 · 200 纳米') },
    { name:words('Electron microscope', '电子显微镜'), limit:1, label:words('Model resolution · 1 nm', '模型分辨率 · 1 纳米') }
  ];
  const gapSizes = [60, 90, 120, 160, 200, 300, 400, 800, 2000, 10000, 20000, 40000];
  const gaps = gapSizes.map(n => n < 1000 ? words(`${n} nm`, `${n} 纳米`) : words(`${n / 1000} µm`, `${n / 1000} 微米`));
  const scopeText = {
    caption:words('Simulation. Look for two bright centers inside the circle.', '模拟视野。留意圆圈里能不能看到两个亮点。'),
    separate:words('Two bright centers are visible.', '可以看到两个分开的亮点。'),
    merged:words('The dots blend into one bright patch.', '两个光点合成一团光斑。')
  };
  const scopeCanvas = $('#scopeCanvas');
  const scopeZoom = $('#scopeZoom');
  const scopeGap = $('#scopeGap');
  let scopeTool = 1;
  let scopeFrame = 0;
  let scopeView = [];
  const toolButtons = choices('#scopeTools', instruments.map(tool => tool.name), index => {
    scopeTool = index;
    renderScope(true);
  }, () => scopeTool);
  function renderScope(animate = false) {
    const instrument = instruments[scopeTool];
    const gap = Number(scopeGap.value);
    const ratio = gapSizes[gap] / instrument.limit;
    const zoom = Number(scopeZoom.value);
    const zoomReadout = magnification(zoom);
    set('scopeCaption', scopeText.caption);
    set('scopeZoomValue', zoomReadout);
    set('scopeGapValue', gaps[gap]);
    set('scopeLimit', instrument.label);
    set('scopeFeedback', ratio >= 1 ? scopeText.separate : scopeText.merged);
    scopeZoom.setAttribute('aria-valuetext', L(zoomReadout));
    scopeGap.setAttribute('aria-valuetext', L(gaps[gap]));
    toolButtons();
    const next = [(.9 * ratio / (1 + ratio)) * zoom, (.08 + .245 / (1 + ratio)) * zoom];
    cancelAnimationFrame(scopeFrame);
    if (!animate || reducedMotion.matches || !scopeView.length) {
      scopeView = next;
      paintScope();
      return;
    }
    const start = scopeView;
    const began = performance.now();
    const tick = now => {
      const t = Math.min(1, (now - began) / 260);
      scopeView = start.map((value, i) => value + (next[i] - value) * (1 - (1 - t) ** 3));
      paintScope();
      if (t < 1) scopeFrame = requestAnimationFrame(tick);
    };
    scopeFrame = requestAnimationFrame(tick);
  }
  scopeZoom.addEventListener('input', () => renderScope(true));
  scopeGap.addEventListener('input', () => renderScope(true));
  function paintScope() {
    const view = canvasContext(scopeCanvas);
    if (!view || !scopeView.length) return;
    const { ctx, width, height } = view;
    const x = width / 2, y = height / 2, rim = Math.min(width, height) * .422;
    const [separation, spread] = scopeView.map(value => value * rim);
    const radius = 3.25 * spread;
    dot(ctx, x, y, rim, '#0a2026');
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = '#24434c';
    ctx.lineWidth = 1;
    for (let i = -5; i <= 5; i++) {
      const offset = i * rim / 5;
      ctx.beginPath();
      ctx.moveTo(x + offset, y - rim);
      ctx.lineTo(x + offset, y + rim);
      ctx.moveTo(x - rim, y + offset);
      ctx.lineTo(x + rim, y + offset);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'screen';
    for (const side of [-1, 1]) {
      const center = x + side * separation / 2;
      const spot = ctx.createRadialGradient(center, y, 0, center, y, radius);
      for (let i = 0; i <= 8; i++) {
        const t = i / 8;
        const opacity = i === 8 ? 0 : .88 * Math.exp(-.5 * (3.25 * t) ** 2);
        spot.addColorStop(t, `rgba(168, 245, 220, ${opacity})`);
      }
      dot(ctx, center, y, radius, spot);
    }
    ctx.restore();
    ctx.beginPath();
    ctx.arc(x, y, rim, 0, Math.PI * 2);
    ctx.strokeStyle = '#8dc8be';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  const zoo = [
    {
      photo:photos.tardigrade, size:[500, 411], spot:[20, 82],
      alt:words('Two plump tardigrades with short legs curled toward the viewer.', '两只圆滚滚的水熊虫，短腿朝向镜头弯曲。'),
      label:words('Claw at the tip of a leg', '腿末端的小爪'),
      fact:words('Tardigrades are tiny animals with eight short legs. These claws help them grip as they crawl.', '水熊虫是有八条短腿的小动物。爬行时，小爪可以抓住表面。')
    },
    {
      photo:photos.diatoms, size:[960, 547], spot:[11, 46],
      alt:words('Five diatoms. The leftmost has three corners. The rightmost is oval.', '照片中有五个硅藻。最左边的有三个角，最右边的是椭圆形。'),
      label:words('Triangular silica wall', '三角形的硅质细胞壁'),
      fact:words('Each diatom is one algal cell. Its glasslike wall is made of silica, the main ingredient in glass.', '每个硅藻都是一个藻类细胞。外壳由二氧化硅构成，这也是玻璃的主要成分。')
    },
    {
      photo:photos.pollen, size:[960, 731], spot:[69, 17],
      alt:words('Pollen includes smooth orange stars and spiky yellow balls.', '花粉有光滑的橙色星形，也有带尖刺的黄色球形。'),
      label:words('Spiky pollen wall', '带尖刺的花粉外壁'),
      fact:words('Pollen carries cells for plant reproduction. Its outer wall varies in shape, which helps scientists identify different plants.', '花粉携带与植物繁殖有关的细胞。不同植物的花粉外壁形状各异，可以用来辨认植物。')
    },
    {
      photo:photos.blood, size:[386, 404], spot:[41, 49],
      alt:words('Round red blood cells. Many look like little dishes with raised rims.', '圆形的红细胞，许多像边缘隆起的小碟子。'),
      label:words('Sunken center of a red blood cell', '红细胞凹下去的中央'),
      fact:words('Each face curves inward like a shallow bowl. This gives the cell more surface area for exchanging gases.', '红细胞的两面像浅碟一样向内凹。这样有更多表面可以交换气体。')
    },
    {
      photo:photos.phage, name:words('Bacteriophage', '噬菌体'), size:[960, 960], spot:[43, 75],
      alt:words('A bacteriophage with a wide head and a narrow extension below it.', '一个噬菌体，上方是宽宽的头部，下方伸出细长的结构。'),
      label:words('Tail below the wide head', '宽头下方的细尾巴'),
      fact:words('A bacteriophage is a virus that infects bacteria. The wide head holds its genetic material.', '噬菌体是感染细菌的病毒。宽大的头部装着遗传物质。')
    }
  ];
  const zooZoom = $('#zooZoom');
  let zooIndex = 0;
  let creditedPhoto;
  const zooButtons = choices('#zooTabs', zoo.map(item => item.name || item.photo.name), index => {
    zooIndex = index;
    zooZoom.value = 1;
    paintZoo();
  }, () => zooIndex);
  function zoomGallery() {
    const value = Number(zooZoom.value);
    const readout = magnification(value);
    $('#zooFrame').style.setProperty('--photo-zoom', value);
    set('zooZoomValue', readout);
    zooZoom.setAttribute('aria-valuetext', L(readout));
  }
  zooZoom.addEventListener('input', zoomGallery);
  function paintZoo() {
    const item = zoo[zooIndex];
    const { photo } = item;
    const img = $('#zooImage');
    if (img.getAttribute('src') !== asset(photo.file)) img.src = asset(photo.file);
    img.width = item.size[0];
    img.height = item.size[1];
    img.alt = L(item.alt);
    const frame = $('#zooFrame');
    frame.style.setProperty('--photo-ratio', item.size[0] / item.size[1]);
    frame.style.setProperty('--spot-x', `${item.spot[0]}%`);
    frame.style.setProperty('--spot-y', `${item.spot[1]}%`);
    set('zooKind', photo.type);
    set('zooFeature', item.label);
    set('zooName', item.name || photo.name);
    set('zooScale', photo.scale);
    set('zooFact', item.fact);
    zooButtons();
    zoomGallery();
    if (creditedPhoto?.photo !== photo || creditedPhoto.language !== Lab.lang) {
      paintCredit('zooCredit', photo);
      creditedPhoto = { photo, language:Lab.lang };
    }
  }

  const cube = { piecesPerEdge:1, separation:0, frame:0 };
  const cubeCanvas = $('#cubeCanvas');
  const cubeRange = $('#cubeRange');
  const cubeLevels = [1, 2, 4];
  const cubeMath = [
    words('Six faces × 4 cm × 4 cm = 96 cm².', '6 个面 × 4 厘米 × 4 厘米 = 96 平方厘米。'),
    words('8 pieces × 6 faces × 2 cm × 2 cm = 192 cm².', '8 块 × 6 个面 × 2 厘米 × 2 厘米 = 192 平方厘米。'),
    words('64 pieces × 6 faces × 1 cm × 1 cm = 384 cm².', '64 块 × 6 个面 × 1 厘米 × 1 厘米 = 384 平方厘米。')
  ];
  const cubeCaptions = cubeLevels.map(n => n === 1
    ? words('One cube, 4 cm along each edge. Look at the outside skin.', '一个方块，边长 4 厘米。看看原来的外表。')
    : words(`${n ** 3} cubes. Stripes mark the fresh faces.`, `共 ${n ** 3} 块。斜纹标出新切面。`));
  const cubeCounts = cubeLevels.map(n => words(`${n} per edge`, `每条棱 ${n} 段`));
  const cubeAreas = cubeLevels.map(n => words(`${96 * n} cm²`, `${96 * n} 平方厘米`));
  const cubeVolume = words('64 cm³', '64 立方厘米');
  const cubeRatios = [1.5, 3, 6].map(n => words(`${n} cm² of surface for each cm³.`, `每立方厘米对应 ${n} 平方厘米的外露面积。`));
  function renderCube() {
    const index = Number(cubeRange.value);
    set('cubeCaption', cubeCaptions[index]);
    set('cubeCount', cubeCounts[index]);
    cubeRange.setAttribute('aria-valuetext', L(cubeCounts[index]));
    set('cubeArea', cubeAreas[index]);
    set('cubeVolume', cubeVolume);
    set('cubeFormula', cubeMath[index]);
    set('cubeRatio', cubeRatios[index]);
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
    const face = (corners, color, cut) => {
      const projected = corners.map(corner => point(...corner));
      ctx.beginPath();
      projected.forEach(([x, y]) => ctx.lineTo(x, y));
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = '#543940';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      if (!cut) return;
      ctx.save();
      ctx.clip();
      const xs = projected.map(([x]) => x);
      const ys = projected.map(([, y]) => y);
      const top = Math.min(...ys), bottom = Math.max(...ys);
      ctx.strokeStyle = '#8a566968';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = Math.min(...xs) - (bottom - top); x < Math.max(...xs); x += 7) {
        ctx.moveTo(x, top);
        ctx.lineTo(x + bottom - top, bottom);
      }
      ctx.stroke();
      ctx.restore();
    };
    const pieces = [];
    for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) pieces.push({ x, y, z });
    pieces.sort((a, b) => (a.x + a.y + a.z) - (b.x + b.y + b.z));
    for (const piece of pieces) {
      const x = piece.x * (1 + gap), y = piece.y * (1 + gap), z = piece.z * (1 + gap);
      face([[x + 1,y,z],[x + 1,y + 1,z],[x + 1,y + 1,z + 1],[x + 1,y,z + 1]], piece.x === n - 1 ? '#a64f6d' : '#eeaa94', piece.x < n - 1);
      face([[x,y + 1,z],[x + 1,y + 1,z],[x + 1,y + 1,z + 1],[x,y + 1,z + 1]], piece.y === n - 1 ? '#ca6582' : '#efba96', piece.y < n - 1);
      face([[x,y,z + 1],[x + 1,y,z + 1],[x + 1,y + 1,z + 1],[x,y + 1,z + 1]], piece.z === n - 1 ? '#ff9aa8' : '#ffe5ba', piece.z < n - 1);
    }
  }
  cubeRange.addEventListener('input', () => {
    cancelAnimationFrame(cube.frame);
    cube.piecesPerEdge = cubeLevels[Number(cubeRange.value)];
    cube.separation = reducedMotion.matches ? 1 : 0;
    renderCube();
    if (reducedMotion.matches || cube.piecesPerEdge === 1) return;
    const began = performance.now();
    const tick = now => {
      const t = Math.min(1, (now - began) / 440);
      cube.separation = 1 - (1 - t) ** 3;
      paintCube();
      if (t < 1) cube.frame = requestAnimationFrame(tick);
    };
    cube.frame = requestAnimationFrame(tick);
  });
  const labObserve = new ResizeObserver(() => { paintScope(); paintCube(); });
  labObserve.observe(scopeCanvas);
  labObserve.observe(cubeCanvas);
  reducedMotion.addEventListener('change', () => {
    setPlaying(false);
    moveZoom(Number(zoom.value));
    renderScope();
    cancelAnimationFrame(cube.frame);
    cube.separation = 1;
    paintCube();
  });

  const filmRange = $('#filmRange');
  const filmWidths = [1, 10, 100].map(n => words(`${n} m`, `${n} 米`));
  function paintFilm() {
    const step = Number(filmRange.value);
    $('#filmFrame').style.setProperty('--film-scale', 10 ** -step);
    set('filmWidth', filmWidths[step]);
    filmRange.setAttribute('aria-valuetext', L(filmWidths[step]));
    $('#filmLink').href = Lab.lang === 'zh'
      ? 'https://www.youtube.com/watch?v=KCrLW209ySY'
      : 'https://www.youtube.com/watch?v=0fKBhvDjuy0';
  }
  filmRange.addEventListener('input', paintFilm);


  const question = (q, correct, distractors, explain) => ({ q, options:[correct, ...distractors], answer:0, explain });
  const quiz = [
    question(words('The starting width is 100 mm. What is the width after two 10× zooms?', '缩放尺起点是 100 毫米。连续放大两次，每次 10 倍，跨度是多少？'),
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
    paintMeasure();
    renderScope();
    paintZoo();
    renderCube();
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
    if ($('#microAlignment')) set('microAlignment', alignment);
    window.LabPinyin?.refresh();
  });
  moveZoom(Number(zoom.value));

  // Include closed drawers and fixed teaching examples in the recording inventory.
  const speechRows = messages => messages.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  const staticTexts = $$('main [data-zh]').filter(node => !node.closest('[data-noread]'))
    .map(node => words((node.dataset.en ?? node.textContent).trim(), node.dataset.zh));
  const heading = words('Powers of Ten From your hand to an atom', '微观之旅从人体到原子');
  const quizLine = (template, vars) => Object.fromEntries(['en', 'zh'].map(lang => [
    lang, template[lang].replace(/\{(\w+)\}/g, (_, key) => vars[key])
  ]));
  const quizWrong = quiz.map(q => words(Lab.UI.wrong.en + q.options[q.answer].en, Lab.UI.wrong.zh + q.options[q.answer].zh));
  const quizControls = [Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
    ...series(quizCount, i => quizLine(Lab.UI.q, { n:i + 1, t:quizCount })),
    ...series(quizCount + 1, score => quizLine(Lab.UI.done, { s:score, t:quizCount }))];
  const interactionTexts = [
    ...heroStops.flatMap(sample => [sample.type, sample.name, sample.fact, sample.scale]),
    ...milestones.map(widthAt), ...comparisons, ...Object.values(zoomText),
    scaleUnit, ...scaleCounts, ...scaleWidths,
    ...instruments.flatMap(instrument => [instrument.name, instrument.label]), ...gaps, ...Object.values(scopeText),
    ...series(7, i => magnification(1 + i / 4)),
    ...zoo.flatMap(({ photo, name, alt, label, fact }) => [photo.name, photo.type, photo.scale, alt, label, fact, ...(name ? [name] : [])]),
    ...cubeCaptions, ...cubeCounts, ...cubeAreas, cubeVolume, ...cubeMath, ...cubeRatios, ...filmWidths
  ];
  Lab.readAll(() => speechRows([heading, alignment, ...staticTexts, ...interactionTexts, ...quizControls, ...quizWrong]));
  if (Lab.collectAll) {
    Lab.registerPool(speechRows(quiz.flatMap(q => [q.q, ...q.options, q.explain]).concat(quizWrong)));
  }
})();
