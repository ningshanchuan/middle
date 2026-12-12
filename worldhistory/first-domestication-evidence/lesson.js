(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const bilingual = (en, zh) => ({ en, zh });
  const copy = {
    title: bilingual('What One Broken Wheat Ear Can Tell Us', '一截断穗能告诉我们什么'),
    wild: [
      bilingual('Flat separation scar', '平整的脱落痕'),
      bilingual('A ripe wild-type spikelet can come free along a natural break line.', '野生型小穗成熟后，可沿天然的断裂线脱落。')
    ],
    domestic: [
      bilingual('Raised fracture scar', '隆起的折断痕'),
      bilingual('Breaking up an ear with a tough central stem can leave a raised, torn edge.', '穗轴较坚韧的麦穗被掰开后，断口可能留下隆起的毛边。')
    ],
    between: [
      bilingual('Between specimens', '两件标本之间'),
      bilingual('Move the lens over a fragment to magnify and trace its break line.', '把镜框移到任一碎片上，放大断口，观察描出的边缘。')
    ],
    play: bilingual('Play rotation', '播放转动'),
    pause: bilingual('Pause rotation', '暂停转动'),
    wildKey: bilingual('Solid bar · Wild-type share (flat separation scars)', '纯色条表示野生型比例（平整的脱落痕）。'),
    domesticKey: bilingual('Striped bar · Domesticated-type share (raised fracture scars)', '斜纹条表示驯化型比例（隆起的折断痕）。'),
    saved: bilingual('Field note saved on this device.', '考古笔记已保存在此设备上。'),
    shown: bilingual('Field note ready for this visit.', '考古笔记已记录，本次浏览期间可见。'),
    updated: bilingual('Draft updated. Save to keep the change.', '草稿已更新。保存后即可保留这次修改。'),
    textbook: bilingual('China Grade 9 World History · Ancient Asian and African civilizations', '统编《世界历史》九年级上册 · 古代亚非文明'),
    voice: bilingual('Read-aloud voice', '朗读声音')
  };
  const claims = {
    compare: bilingual('Qarassa North has the larger share of domesticated-type scars. Aswad I has more pieces with those scars.', '北卡拉萨样本的驯化型断口比例更高。阿斯瓦德一期样本里，带这种断口的碎片更多。'),
    presence: bilingual('Both dated samples contain emmer pieces with wild-type and domesticated-type scars.', '两组有年代记录的样本中，都有带野生型断口和带驯化型断口的二粒小麦碎片。')
  };
  const limits = {
    date: bilingual('The dates overlap. These two finds leave the starting time of domestication open.', '两个年代范围有重叠。仅凭这两处的发现，还无法确定驯化开始的时间。'),
    survival: bilingual('The shares count only recovered pieces that could be classified. The proportions in the original fields are unknown.', '这些比例只根据出土且可辨认的碎片计算。田里原先的比例仍无从得知。')
  };
  const samples = [
    { id: 'qarassa', domestic: 4, total: 19 },
    { id: 'aswad', domestic: 10, total: 231 }
  ];

  const question = (en, zh, options, answer, explainEn, explainZh) => ({
    q: bilingual(en, zh),
    options: options.map(([a, b]) => bilingual(a, b)),
    answer,
    explain: bilingual(explainEn, explainZh)
  });
  const questions = [
    question('Which part of the ear holds the spikelets?', '麦穗上哪个部分连着小穗？',
      [['A grain', '籽粒'], ['The rachis', '穗轴'], ['A root', '根']], 1,
      'The rachis runs down the center of an ear. Grains sit inside the spikelets.', '穗轴位于麦穗中央，小穗长在穗轴上，里面包着籽粒。'),
    question('A ripe spikelet falls along a natural break line. What scar would you usually expect?', '成熟的小穗沿天然断裂线脱落，通常会留下什么样的痕迹？',
      [['A flat separation scar', '平整的脱落痕'], ['A rough, raised fracture scar', '粗糙隆起的折断痕'], ['A root-shaped scar', '像根一样的痕迹']], 0,
      'Brittle rachises separate at natural break points, usually leaving a flat scar.', '易断的穗轴会在天然断裂处分开，通常留下平整的痕迹。'),
    question('Why can a tougher rachis help people gather grain?', '穗轴较坚韧，为什么更便于人们收获籽粒？',
      [['It makes the seeds germinate at once.', '它会让种子马上发芽。'], ['It makes the stalk grow roots above ground.', '它会让麦秆在地上长出根来。'], ['It keeps spikelets on the ear until harvest.', '它让小穗留在穗上，便于整穗收割。']], 2,
      'A whole ear carries its spikelets into the basket. Each spikelet can hold grain.', '整穗收进篮子时，小穗仍连在穗上。每个小穗里都可能有籽粒。'),
    question('People keep planting seeds from the ears they gather. What could happen over many generations?', '人们不断用收回的麦粒播种。经过许多代，可能发生什么？',
      [['Every plant changes within a day.', '所有植株在一天内都发生变化。'], ['Tough rachises may become more common.', '穗轴较坚韧的植株可能越来越多。'], ['All seeds become unable to germinate.', '所有种子都失去萌发能力。']], 1,
      'If tough ears contribute more seeds to the next planting, the inherited trait can spread.', '如果穗轴较坚韧的麦穗留下了更多播种用的籽粒，这种遗传特征就可能越来越常见。'),
    question('Which sample has the higher share of domesticated-type emmer scars?', '哪一组样本中，二粒小麦的驯化型断口比例更高？',
      [['Tell Qarassa North (4 of 19)', '北卡拉萨（19片中有4片）'], ['Tell Aswad I (10 of 231)', '阿斯瓦德一期（231片中有10片）'], ['The shares are equal.', '两组的比例相同。']], 0,
      'Four out of 19 is about 21%. Ten out of 231 is about 4%.', '4除以19约为21%，10除以231约为4%。'),
    question('Only wild-type pieces become unreadable. What happens to the recorded share of domesticated-type pieces?', '只有野生型碎片变得无法辨认。统计出的驯化型比例怎样变化？',
      [['It drops to zero.', '降为零。'], ['It stays the same.', '保持不变。'], ['It rises because fewer pieces are counted.', '因为统计的碎片总数变少，比例会升高。']], 2,
      'The share can go from four out of 16 to four out of eight. Four is unchanged, while the total is smaller.', '比例可以从16片中有4片变成8片中有4片。驯化型还是4片，统计的总数变小了。'),
    question('Both samples contain domesticated-type scars, and their dates overlap. Which claim fits the evidence?', '两个样本都含有驯化型断口，年代范围也有重叠。哪项说法符合证据？',
      [['One fragment gives the first year of domestication.', '一块碎片就能定出驯化开始的年份。'], ['Scars of that shape occur in both dated samples.', '两组有年代记录的样本都有这种形状的断口。'], ['The two sites had identical fields.', '两处遗址种植的小麦完全相同。']], 1,
      'The finds document scars of this shape in both deposits. Tracing the start of domestication takes more evidence.', '两处遗址都出土了这种形状的断口。要追查驯化何时开始，还需要其他证据。'),
    question('Which example shows cultivation before clear signs of domestication?', '哪个例子表示人们已经开始栽培，但还看不到明显的驯化特征？',
      [['People sow wheat that still sheds spikelets easily.', '人们播种仍容易脱落小穗的小麦。'], ['An excavator draws a line around a trench.', '发掘人员沿探沟画一圈线。'], ['Wind carries seeds from an untended stand.', '风把无人照料的野生植株的种子吹走。']], 0,
      'Sowing and tending plants is cultivation. Plants can still have wild traits while people grow them.', '播种并照料植物就是栽培。人们栽培的植物仍可能保留野生特征。')
  ];

  function makeSurface(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }

  function randomSequence(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function makeTexture(seed, light, dark) {
    const tile = makeSurface(48, 48);
    const ctx = tile.getContext('2d');
    const random = randomSequence(seed);
    for (let i = 0; i < 44; i++) {
      ctx.fillStyle = i % 3 ? dark : light;
      ctx.fillRect(random() * 48, random() * 48, 1 + random() * 2, .65);
    }
    return tile;
  }

  function paintEar(ctx, x, y, spread) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-.49);
    ctx.strokeStyle = '#ceba7b';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(0, 98);
    ctx.quadraticCurveTo(9, 23, 0, -88);
    ctx.stroke();
    for (let index = 0; index < 12; index++) {
      const side = index % 2 ? 1 : -1;
      ctx.save();
      ctx.translate(side * (4 + (index % 3) * spread), 50 - index * 11);
      ctx.scale(side, 1);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(27, -5, 32, -38);
      ctx.quadraticCurveTo(10, -27, 0, 0);
      ctx.fillStyle = '#c7aa6b44';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(1, -2);
      ctx.quadraticCurveTo(25, -25, 44, -75);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  function makeBackdrop(width, height, texture) {
    const backdrop = makeSurface(width, height);
    const ctx = backdrop.getContext('2d');
    const glow = ctx.createRadialGradient(width * .46, height * .43, 0, width * .48, height * .44, width * .68);
    glow.addColorStop(0, '#3e6050');
    glow.addColorStop(.58, '#234239');
    glow.addColorStop(1, '#102a24');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = ctx.createPattern(texture, 'repeat');
    ctx.fillRect(0, 0, width, height);
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#cecf9930';
    ctx.beginPath();
    ctx.rect(13.5, 12.5, width - 27, height - 25);
    ctx.moveTo(width / 2 + .5, 54);
    ctx.lineTo(width / 2 + .5, height - 45);
    ctx.stroke();
    [.24, .76].forEach((fraction, index) => {
      const center = width * fraction;
      const radius = Math.min(width * .207, height * .36);
      ctx.beginPath();
      ctx.arc(center, height * .5, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.save();
      ctx.globalAlpha = .52;
      ctx.translate(center + radius * .42, height * .63);
      const scale = Math.min(1.17, width / 600);
      ctx.scale(scale, scale);
      paintEar(ctx, 0, 0, index === 0 ? 4.6 : 0);
      ctx.restore();
    });
    return backdrop;
  }

  const outlines = [
    new Path2D('M-62 7 Q-58-19-37-31 Q-7-54 29-38 Q56-28 65-6 L54 16 Q28 42 1 73 L-24 69 Q-31 47-61 23Z'),
    new Path2D('M-65 9 L-57-10-46-12-42-31-30-27-17-42-5-36 9-47 17-35 35-38 41-22 57-18 62-5 54 18 Q24 54-5 71 L-28 64 Q-37 46-59 30Z')
  ];
  const faces = [
    new Path2D('M-62 7 Q-53-20-37-31 Q-7-54 29-38 Q56-28 65-6 Q48 17 17 22 Q-27 30-62 7Z'),
    new Path2D('M-65 9 L-57-10-46-12-42-31-30-27-17-42-5-36 9-47 17-35 35-38 41-22 57-18 62-5 49 4 45 15 26 14 15 24 2 21-15 29-27 21-46 24-53 14Z')
  ];

  function makeFragment(index, texture) {
    const sprite = makeSurface(352, 340);
    const ctx = sprite.getContext('2d');
    ctx.translate(176, 145);
    ctx.scale(2.15, 2.15);
    const body = ctx.createLinearGradient(-55, -25, 30, 66);
    body.addColorStop(0, '#a56b3f');
    body.addColorStop(.36, '#b9804b');
    body.addColorStop(.65, '#82502f');
    body.addColorStop(1, '#3c2722');
    ctx.fillStyle = body;
    ctx.strokeStyle = '#382a22';
    ctx.lineWidth = 1.1;
    ctx.fill(outlines[index]);
    ctx.stroke(outlines[index]);
    const face = ctx.createLinearGradient(-45, -44, 44, 35);
    face.addColorStop(0, '#ffdb99');
    face.addColorStop(.37, '#e8ad6a');
    face.addColorStop(.65, '#b87847');
    face.addColorStop(1, '#7e4d34');
    ctx.fillStyle = face;
    ctx.fill(faces[index]);
    ctx.fillStyle = ctx.createPattern(texture, 'repeat');
    ctx.fill(outlines[index]);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#ffe6af92';
    ctx.lineWidth = 1.15;
    ctx.stroke(faces[index]);
    ctx.strokeStyle = '#3d271d76';
    ctx.lineWidth = 1;
    const veins = index
      ? ['M-43-15l13 7 9-10 4 8 13-7 8 12', 'M-30 12l9-9 10 7 9-11 7 8 10-8 11 9', 'M20-31l-8 10 11 4 11-8 4 10 11 3', 'M-43 35q17 19 30 23m-17-30q13 14 28 17m11-14 13-11']
      : ['M-50-1q40-40 90-19m-77 15q39-25 70-15m-59 20q35-19 63-14', 'M-46 24q20 27 40 29m-27-22q8 13 20 17m16-9 18-13'];
    veins.forEach(path => ctx.stroke(new Path2D(path)));
    return sprite;
  }

  function setupLens() {
    const canvas = $('#we-fragments');
    const stage = $('#we-stage');
    const slider = $('#we-lens');
    const motion = $('#we-motion');
    const ctx = canvas.getContext('2d');
    const buttons = $$('[data-lens]', stage);
    const stageTexture = makeTexture(679, '#0a171381', '#ecdab022');
    const fragmentTexture = makeTexture(321, '#fff1bc62', '#52261148');
    const sprites = [makeFragment(0, fragmentTexture), makeFragment(1, fragmentTexture)];
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let playing = !reduced.matches;
    let visible = true;
    let width, height, backdrop;
    let phase = 0, lastFrame = null, frame = 0, drag = null;
    let lens = +slider.value / 100;
    let selected;

    function specimen() {
      const snap = width < 520 ? .145 : .11;
      if (Math.abs(lens - .24) <= snap) return 'wild';
      if (Math.abs(lens - .76) <= snap) return 'domestic';
      return 'between';
    }

    function showLabel() {
      selected = specimen();
      const [title, detail] = copy[selected];
      $('#we-specimen-title').textContent = L(title);
      $('#we-specimen-copy').textContent = L(detail);
      buttons.forEach((button, index) => {
        button.setAttribute('aria-pressed', String(selected === (index ? 'domestic' : 'wild')));
      });
    }

    function paintFragment(index, x, y, size, trace) {
      const yaw = phase * .85 + index * 1.8;
      const angle = (index ? .23 : -.28) + Math.sin(yaw) * .15;
      const depth = .83 + .17 * Math.cos(yaw);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(size, size);
      ctx.rotate(angle);
      ctx.scale(depth, 1);
      ctx.drawImage(sprites[index], -176 / 2.15, -145 / 2.15, 352 / 2.15, 340 / 2.15);
      if (trace) {
        ctx.strokeStyle = '#213c33';
        ctx.lineWidth = 4;
        ctx.stroke(faces[index]);
        ctx.strokeStyle = '#fff0b5';
        ctx.lineWidth = 1.6;
        ctx.stroke(faces[index]);
      }
      ctx.restore();
    }

    function draw(now) {
      frame = 0;
      if (!backdrop) return;
      if (playing && visible && lastFrame !== null) phase += Math.min(now - lastFrame, 40) * .001;
      lastFrame = playing && visible ? now : null;
      ctx.drawImage(backdrop, 0, 0, width, height);
      const size = Math.min(width / 390, height / 248, 1.63);
      const lensX = width * lens;
      const lensY = height * .47;
      const lensRadius = 48 * size;
      [.24, .76].forEach((fraction, index) => {
        const x = width * fraction;
        ctx.fillStyle = '#0a1d17a6';
        ctx.beginPath();
        ctx.ellipse(x, lensY + 85 * size, 63 * size, 9 * size, 0, 0, 2 * Math.PI);
        ctx.fill();
        paintFragment(index, x, lensY, size, false);
      });
      ctx.save();
      ctx.beginPath();
      ctx.arc(lensX, lensY, lensRadius, 0, Math.PI * 2);
      ctx.clip();
      const zoom = 1.3;
      const enlargedX = x => lensX + (x - lensX) * zoom;
      ctx.drawImage(backdrop, enlargedX(0), lensY * (1 - zoom), width * zoom, height * zoom);
      [.24, .76].forEach((fraction, index) => {
        paintFragment(index, enlargedX(width * fraction), lensY, size * zoom, true);
      });
      ctx.restore();
      ctx.strokeStyle = '#ffe4a8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(lensX, lensY, lensRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(lensX, lensY, lensRadius + 4, 0, Math.PI * 2);
      ctx.moveTo(lensX + lensRadius * .72 + 3, lensY + lensRadius * .72 + 3);
      ctx.lineTo(lensX + lensRadius * .72 + 15, lensY + lensRadius * .72 + 15);
      ctx.stroke();
      if (playing && visible) requestDraw();
    }

    function requestDraw() {
      if (!frame) frame = requestAnimationFrame(draw);
    }

    function resize() {
      width = Math.round(stage.clientWidth);
      height = Math.round(stage.clientHeight);
      if (!width || !height) return;
      const scale = Math.min(devicePixelRatio || 1, 1.6);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
      backdrop = makeBackdrop(width, height, stageTexture);
      if (selected !== specimen()) showLabel();
      requestDraw();
    }

    function updateLens(value) {
      slider.value = value;
      lens = +slider.value / 100;
      $('#we-lens-val').textContent = slider.value + '%';
      if (selected !== specimen()) showLabel();
      requestDraw();
    }

    function moveLens(event) {
      const rect = canvas.getBoundingClientRect();
      updateLens(Math.round((event.clientX - rect.left) / rect.width * 100));
    }

    canvas.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      drag = event.pointerId;
      canvas.setPointerCapture(drag);
      moveLens(event);
    });
    canvas.addEventListener('pointermove', event => {
      if (drag === event.pointerId) moveLens(event);
    });
    canvas.addEventListener('lostpointercapture', () => { drag = null; });
    slider.addEventListener('input', () => updateLens(slider.value));
    buttons.forEach(button => button.addEventListener('click', () => updateLens(button.dataset.lens)));
    function showMotion() {
      motion.textContent = L(playing ? copy.pause : copy.play);
    }
    motion.addEventListener('click', () => {
      playing = !playing;
      lastFrame = null;
      showMotion();
      requestDraw();
    });
    reduced.addEventListener('change', event => {
      if (event.matches) playing = false;
      lastFrame = null;
      showMotion();
      requestDraw();
    });
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      lastFrame = null;
      if (visible) requestDraw();
    }).observe(stage);
    new ResizeObserver(resize).observe(stage);
    $('#we-listen').addEventListener('click', () => speakLabel(copy[selected]));
    Lab.onLang(() => {
      showLabel();
      showMotion();
    });
    resize();
  }

  function setupHarvest() {
    const count = 8;
    const slider = $('#we-harvest');
    const field = $('#we-field');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const minimumVisible = .55;
    const makeSpikes = parent => Array.from({ length: count }, (_, index) => {
      const spike = document.createElement('span');
      const side = index % 2 ? 1 : -1;
      const dx = side * 7;
      const y = 58 + index * 10;
      spike.className = 'we-spike';
      spike.style.setProperty('--dx', dx + 'px');
      spike.style.setProperty('--y', y + 'px');
      spike.style.setProperty('--angle', side * 32 + 'deg');
      spike.style.setProperty('--fall-x', (index - 3.5) * 13 - dx + 'px');
      spike.style.setProperty('--fall-y', (172 + (index % 3) * 7 - y) + 'px');
      spike.style.setProperty('--fall-angle', (50 + index * 18) + 'deg');
      spike.style.setProperty('--fall-delay', index * 80 + 'ms');
      parent.append(spike);
      return spike;
    });
    const brittle = makeSpikes($('#we-stalk-brittle'));
    makeSpikes($('#we-stalk-tough'));
    function update() {
      const dropped = +slider.value;
      brittle.forEach((spike, index) => spike.classList.toggle('is-fallen', index < dropped));
      $('#we-brush-val').textContent = dropped + ' / ' + count;
      $('#we-dropped').textContent = dropped + ' / ' + count;
      $('#we-retained').textContent = count + ' / ' + count;
    }
    let previewTimer = 0;
    const preview = new IntersectionObserver(([entry]) => {
      clearTimeout(previewTimer);
      if (entry.intersectionRatio < minimumVisible || reduced.matches) return;
      previewTimer = setTimeout(() => {
        preview.disconnect();
        if (reduced.matches) return;
        field.classList.add('we-harvest-preview');
        slider.value = 6;
        update();
      }, 480);
    }, { threshold: minimumVisible });
    function stopPreview() {
      clearTimeout(previewTimer);
      preview.disconnect();
      field.classList.remove('we-harvest-preview');
    }
    slider.addEventListener('pointerdown', stopPreview);
    slider.addEventListener('focus', stopPreview);
    slider.addEventListener('input', () => {
      stopPreview();
      update();
    });
    preview.observe(field);
    update();
  }

  function setupEvidence() {
    const panel = $('#we-evidence');
    const buttons = $$('button[data-break]', panel);
    function update() {
      const type = panel.dataset.break;
      buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.break === type)));
      for (const sample of samples) {
        const count = type === 'domestic' ? sample.domestic : sample.total - sample.domestic;
        const amount = $('#we-' + sample.id);
        const [share, tally] = amount.children;
        share.textContent = (100 * count / sample.total).toFixed(1) + '%';
        tally.textContent = count + ' / ' + sample.total;
        amount.setAttribute('aria-label', L(type === 'domestic' ? copy.domesticKey : copy.wildKey) + ' · ' + amount.textContent);
      }
      $('#we-break-summary').textContent = L(type === 'domestic' ? copy.domesticKey : copy.wildKey);
    }
    buttons.forEach(button => button.addEventListener('click', () => {
      panel.dataset.break = button.dataset.break;
      update();
    }));
    Lab.onLang(update);
  }

  function setupPreservation() {
    const wild = $('#we-loss');
    const domestic = $('#we-tough-loss');
    const share = $('#we-survival');
    const empty = $('#we-empty-tray');
    const wildChips = [];
    const domesticChips = [];
    for (let index = 0; index < +wild.max + +domestic.max; index++) {
      const chip = document.createElement('span');
      chip.className = 'we-chip';
      chip.style.setProperty('--tilt', ((index * 61) % 102 - 51) + 'deg');
      const tough = index % 4 === 1;
      chip.classList.toggle('is-tough', tough);
      (tough ? domesticChips : wildChips).push(chip);
      $('#we-tray').append(chip);
    }
    function remaining(slider, chips) {
      const loss = +slider.value;
      chips.forEach((chip, index) => chip.classList.toggle('is-lost', index < loss));
      $('#' + slider.id + '-val').textContent = loss + ' / ' + chips.length;
      return chips.length - loss;
    }
    function update() {
      const count = remaining(domestic, domesticChips);
      const total = count + remaining(wild, wildChips);
      share.hidden = total === 0;
      empty.hidden = total > 0;
      share.textContent = total ? count + ' / ' + total + ' · ' + +(100 * count / total).toFixed(1) + '%' : '';
    }
    [wild, domestic].forEach(slider => slider.addEventListener('input', update));
    $('#we-reset-tray').addEventListener('click', () => {
      wild.value = 0;
      domestic.value = 0;
      update();
    });
    update();
  }

  function speakLabel([first, second]) {
    const lang = Lab.lang;
    Lab.speak(first[lang], { lang, onend: ok => {
      if (ok && Lab.lang === lang) Lab.speak(second[lang], { lang });
    } });
  }

  function setupNotebook() {
    const key = 'lab:first-domestication-evidence:field-note';
    const evidence = $('#we-claim-choice');
    const limit = $('#we-limit-choice');
    const status = $('#we-save-status');
    let state = null;
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved && Object.hasOwn(claims, saved.evidence) && Object.hasOwn(limits, saved.limit)) {
        evidence.value = saved.evidence;
        limit.value = saved.limit;
        state = copy.saved;
      }
    } catch (_) {
      // The note still works in a session without storage.
    }
    function update() {
      $('#we-claim').textContent = L(claims[evidence.value]);
      $('#we-limit').textContent = L(limits[limit.value]);
      status.textContent = state ? L(state) : '';
    }
    [evidence, limit].forEach(select => select.addEventListener('change', () => {
      state = copy.updated;
      update();
    }));
    $('#we-save').addEventListener('click', () => {
      try {
        localStorage.setItem(key, JSON.stringify({ evidence: evidence.value, limit: limit.value }));
        state = copy.saved;
      } catch (_) {
        state = copy.shown;
      }
      update();
    });
    $('#we-read-note').addEventListener('click', () => speakLabel([claims[evidence.value], limits[limit.value]]));
    Lab.onLang(update);
  }

  function registerSpeech() {
    const rows = items => items.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
    const statics = $$('.we [data-zh], .we [data-zh-html]').filter(el => !el.closest('[data-noread]')).map(el => {
      if (!el.dataset.zhHtml) return bilingual((el.dataset.en ?? el.textContent).trim(), el.dataset.zh);
      const content = document.createElement('template');
      content.innerHTML = el.dataset.enHtml ?? el.innerHTML;
      const en = content.content.textContent;
      content.innerHTML = el.dataset.zhHtml;
      return bilingual(en, content.content.textContent);
    });
    const dynamic = [...Object.values(copy).flat(), ...Object.values(claims), ...Object.values(limits)];
    const credits = $$('.we-credit').map(element => ({
      en: [...element.querySelectorAll('a')].map(a => a.dataset.en ?? a.textContent.trim()).join(' · '),
      zh: [...element.querySelectorAll('a')].map(a => a.dataset.zh ?? a.textContent.trim()).join(' · ')
    }));
    Lab.readAll(() => [
      ...rows([...statics, ...dynamic, ...credits, Lab.UI.right, Lab.UI.nextQ, Lab.UI.again]),
      ...Lab.blockTexts($('.we'))
    ]);
    if (Lab.collectAll) {
      Lab.registerPool(rows(questions.flatMap(({ q, options, answer, explain }) => [
        q, ...options, explain, bilingual(Lab.UI.wrong.en + options[answer].en, Lab.UI.wrong.zh + options[answer].zh)
      ])));
    }
  }

  Lab.ready(() => {
    setupLens();
    setupHarvest();
    setupEvidence();
    setupPreservation();
    setupNotebook();
    const quiz = $('#we-quiz');
    Lab.quiz(quiz, questions, { count: questions.length });
    const prompt = $('.qtext', quiz);
    const feedback = $('.feedback', quiz);
    const explanation = $('.explain', quiz);
    prompt.tabIndex = -1;
    feedback.tabIndex = -1;
    feedback.setAttribute('aria-live', 'polite');
    feedback.setAttribute('aria-describedby', 'we-quiz-explanation');
    explanation.id = 'we-quiz-explanation';
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt') && event.detail === 0) feedback.focus();
      if (event.target.closest('.qnext')) prompt.focus();
    });
    const crumb = $('.lab-nav .crumb');
    const casSummary = $('[data-href-zh]');
    const casSummaryEn = casSummary.getAttribute('href');
    let crumbTitle;
    if (!Lab.topic && crumb) {
      // During preview the catalog filters out lessons still marked as coming soon.
      crumbTitle = document.createElement('span');
      crumbTitle.className = 't';
      crumb.append(crumbTitle);
    }
    Lab.onLang(() => {
      const footer = $('.lab-footer > p');
      const theme = $('.lab-theme');
      const voice = $('.lab-voice');
      casSummary.href = Lab.lang === 'zh' ? casSummary.dataset.hrefZh : casSummaryEn;
      if (crumbTitle) {
        crumbTitle.textContent = '/ ' + L(copy.title);
        document.title = L(copy.title) + ' · ' + L(Lab.UI.home);
      }
      if (footer) footer.textContent = L(copy.textbook);
      if (theme) {
        theme.title = L(Lab.UI.theme);
        theme.setAttribute('aria-label', theme.title);
      }
      if (voice) {
        voice.title = L(copy.voice);
        voice.setAttribute('aria-label', voice.title);
      }
    });
    registerSpeech();
  });
})();
