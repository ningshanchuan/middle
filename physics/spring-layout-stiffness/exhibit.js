(() => {
  'use strict';

  const pair = (en, zh) => ({ en, zh });
  const modes = {
    parallel: {
      k: 4, name: pair('Parallel', '并联'), mark: 'square', ink: '--spring-teal',
      note: pair('Two springs side by side share the pull. Both stretch by the same amount.', '两根弹簧并排，分担拉力。它们的伸长量相同。')
    },
    single: {
      k: 2, name: pair('Single', '单根'), mark: 'circle', ink: '--spring-gold',
      note: pair('One spring carries the full load. Use it to measure the stiffness of a single spring.', '一根弹簧承担全部载荷。用它测出单根弹簧的劲度。')
    },
    series: {
      k: 1, name: pair('Series', '串联'), mark: 'triangle', ink: '--spring-plum',
      note: pair('Two springs end to end each carry the full pull. Their extensions add.', '两根弹簧首尾相接，每根都承担全部载荷。两根的伸长量相加。')
    }
  };
  const labels = {
    replay: pair('Show layout change', '演示接法转换'), stop: pair('Skip animation', '跳过动画'),
    switch: pair('Switch layout', '切换接法'),
    pin: pair('Lock this load', '锁定当前载荷'), unpin: pair('Clear reference', '清除基准'),
    weight: pair('Load on the spring rig', '实验台上的载荷'),
    rig: pair('Springs with a brass weight and an extension ruler', '挂着黄铜砝码的弹簧和伸长量标尺'),
    graph: pair('Force versus extension for three spring layouts', '三种接法的力与伸长量图像'),
    photo: pair('Several steel coils sit side by side in the middle of a freight car’s wheel assembly.', '货车转向架中间，并排装着几根钢弹簧。'),
    photoActions: pair('Inspect the train photo', '观察火车照片'),
    coils: pair('Look between the two wheels. Several steel coils stand side by side and share the load.', '看两个车轮之间。几根钢弹簧并排，共同承受载荷。'),
    pocket: pair('The seats hold the coils in place. As the seats move closer, the coils compress together.', '弹簧座固定着弹簧。上下弹簧座靠近时，几根弹簧一起被压短。'),
    speechError: pair('This browser could not read the values aloud.', '浏览器暂时无法朗读这些读数。'),
    formula: pair('F equals k times delta L.', 'F 等于 k 乘以 ΔL。'),
    curriculum: pair('PEP Grade 8, Book 2 · Elastic force and spring scales', '人教版八年级下册 · 弹力和弹簧测力计'),
    voice: pair('Read-aloud voice', '朗读声音'),
    completed: pair('Spring exhibit complete', '完成弹簧展台探索')
  };
  const MAX_LOAD = 12;
  const TRIAL = { reference: 4, load: 8 };
  const keys = Object.keys(modes);
  const ext = (mode, force) => force / modes[mode].k;
  const tension = (mode, force) => mode === 'parallel' ? force / 2 : force;
  const clampLoad = value => Math.min(MAX_LOAD, Math.max(0, Math.round(value)));
  const lerp = (from, to, part) => from + (to - from) * part;
  const ease = value => value * value * (3 - 2 * value);
  const quizCounter = n => pair(...['en', 'zh'].map(lang => Lab.UI.q[lang].replace('{n}', n).replace('{t}', quiz.length)));
  const quizScore = n => pair(...['en', 'zh'].map(lang => Lab.UI.done[lang].replace('{s}', n).replace('{t}', quiz.length)));

  const quiz = [
    {
      q: pair('A spring is 10 cm long unloaded and 14 cm long with a load. What is its extension?', '一根弹簧的原长为 10 厘米，加上载荷后的长度为 14 厘米。它伸长了多少？'),
      options: [pair('10 cm', '10 厘米'), pair('4 cm', '4 厘米'), pair('14 cm', '14 厘米'), pair('24 cm', '24 厘米')], answer: 1,
      explain: pair('Extension is the change in length. Subtract the unloaded length: 14 − 10 = 4 cm.', '伸长量是长度的增加量。用受力后的长度减去原长，14 − 10 = 4 厘米。')
    },
    {
      q: pair('A single spring extends 4 cm under an 8 N load. What is its stiffness?', '单根弹簧在 8 牛的载荷下伸长 4 厘米。它的劲度是多少？'),
      options: [pair('2 N/cm', '2 牛/厘米'), pair('4 N/cm', '4 牛/厘米'), pair('8 N/cm', '8 牛/厘米'), pair('32 N/cm', '32 牛/厘米')], answer: 0,
      explain: pair('Divide the force by the extension. At 8 N ÷ 4 cm, each extra centimeter takes 2 N of extra force.', '用力除以伸长量，8 牛 ÷ 4 厘米 = 2 牛/厘米。每多伸长 1 厘米，拉力就增加 2 牛。')
    },
    {
      q: pair('Two matching springs hang end to end. An 8 N load hangs from the bottom. What tension does the upper spring carry?', '两根相同的弹簧串联，下端挂着重力为 8 牛的砝码。上面那根弹簧的拉力是多少？'),
      options: [pair('0 N', '0 牛'), pair('4 N', '4 牛'), pair('8 N', '8 牛'), pair('16 N', '16 牛')], answer: 2,
      explain: pair('In this model both springs in series carry the full load. The connector and springs have negligible weight.', '在这个模型中，串联的两根弹簧都承担全部载荷。弹簧和接头的自重忽略不计。')
    },
    {
      q: pair('Two matching springs hold an 8 N load in parallel. How much force does each spring carry?', '两根相同的弹簧并联，挂着重力为 8 牛的砝码。每根弹簧承担多大的力？'),
      options: [pair('2 N', '2 牛'), pair('4 N', '4 牛'), pair('8 N', '8 牛'), pair('16 N', '16 牛')], answer: 1,
      explain: pair('The springs extend equally and have equal stiffness. They each provide half the total upward force.', '两根弹簧的伸长量和劲度都相同，因此各提供一半的向上弹力。')
    },
    {
      q: pair('One spring stretches 4 cm at 8 N. What is the total extension of two matching springs in series at 8 N?', '一根弹簧在 8 牛的载荷下伸长 4 厘米。两根相同的弹簧串联，在同样载荷下总伸长量是多少？'),
      options: [pair('2 cm', '2 厘米'), pair('4 cm', '4 厘米'), pair('8 cm', '8 厘米'), pair('The unloaded length', '等于原长')], answer: 2,
      explain: pair('Each spring feels 8 N and extends 4 cm. The extensions add: 4 + 4 = 8 cm.', '每根弹簧受到 8 牛的拉力，各伸长 4 厘米。伸长量相加，4 + 4 = 8 厘米。')
    },
    {
      q: pair('On a graph with force up and extension across, which line is steepest for the matching springs?', '图的纵轴是力，横轴是伸长量。用相同的弹簧做实验，哪种接法的图线最陡？'),
      options: [pair('Two in series', '两根串联'), pair('One spring', '单根'), pair('All three lines have equal slope', '三条图线的斜率相同'), pair('Two in parallel', '两根并联')], answer: 3,
      explain: pair('The higher slope means more force per centimeter. The parallel pair has the greatest stiffness.', '图线越陡，每多伸长 1 厘米所需增加的力越大。并联的劲度最大。')
    },
    {
      q: pair('The parallel springs extend 1 cm under 4 N. What happens if the load goes to 8 N in the linear range?', '并联的弹簧在 4 牛的载荷下伸长 1 厘米。在线性范围内，载荷增至 8 牛时会怎样？'),
      options: [pair('The extension becomes 2 cm', '伸长量变为 2 厘米'), pair('The extension stays at 1 cm', '伸长量保持 1 厘米'), pair('The extension becomes 4 cm', '伸长量变为 4 厘米'), pair('The stiffness doubles', '劲度加倍')], answer: 0,
      explain: pair('Stiffness stays constant in the linear range. Doubling the force doubles the extension.', '在线性范围内，劲度保持不变。拉力加倍，伸长量也加倍。')
    },
    {
      q: pair('The 8 N load has settled. What is the total upward force on it?', '重力为 8 牛的砝码已经静止。它所受向上的弹力一共是多少？'),
      options: [pair('0 N', '0 牛'), pair('8 N', '8 牛'), pair('4 N', '4 牛'), pair('It depends on the layout', '由接法决定')], answer: 1,
      explain: pair('At rest, the net force on the load is zero. The total upward force balances 8 N of downward weight.', '砝码静止时，所受合力为零。向上的弹力与向下的 8 牛重力大小相等。')
    }
  ];

  Lab.ready(() => {
    const $ = selector => document.querySelector(selector);
    const all = selector => [...document.querySelectorAll(selector)];
    const canvas = $('#rigCanvas');
    const graph = $('#graphCanvas');
    const graphGrip = $('#graphGrip');
    const stage = $('#rigStage');
    const ranges = [$('#loadRange'), $('#graphRange')];
    const grip = $('#weightGrip');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const layoutButtons = all('button[data-layout]');
    const rows = all('[data-data-layout]');
    const railButtons = all('[data-photo-part]');
    const state = { mode: 'parallel', load: 8, reference: null, photo: 'coils' };
    let visual = { series: 0, paired: 1, drop: ext(state.mode, state.load) };
    let tween = null;
    let animation = 0;
    let demoTimer = 0;
    let demoPlaying = false;
    let visited = false;
    let drag = null;
    let speechRequest = 0;

    function caption(el, text) {
      const next = Lab.L(text);
      if (el.dataset.springText === next) return;
      el.dataset.springText = next;
      el.textContent = next;
    }

    function renderDemoButton() {
      const label = demoPlaying ? labels.stop : motion.matches ? labels.switch : labels.replay;
      caption($('#replayText'), label);
      $('#replayIcon').textContent = demoPlaying ? 'Ⅱ' : '↻';
    }

    function render() {
      const { mode, load, reference } = state;
      const stretch = ext(mode, load);
      const zh = Lab.lang === 'zh';
      const forceUnit = zh ? '牛' : 'N';
      const lengthUnit = zh ? '厘米' : 'cm';
      const stiffnessUnit = `${forceUnit}/${lengthUnit}`;
      const spokenLoad = `${load} ${zh ? '牛' : load === 1 ? 'newton' : 'newtons'}`;
      for (const range of ranges) {
        range.value = load;
        range.setAttribute('aria-valuetext', spokenLoad);
      }
      for (const slider of [grip, graphGrip]) {
        slider.setAttribute('aria-valuenow', load);
        slider.setAttribute('aria-valuetext', spokenLoad);
      }
      $('#loadValue').textContent = `${load} ${forceUnit}`;
      $('#graphLoadValue').textContent = `${load} ${forceUnit}`;
      $('#extensionValue').textContent = `${stretch} ${lengthUnit}`;
      $('#stiffnessValue').textContent = `${modes[mode].k} ${stiffnessUnit}`;
      $('#liveEquation').textContent = `${load} ${forceUnit} = ${modes[mode].k} ${stiffnessUnit} × ${stretch} ${lengthUnit}`;
      $('#tensionA').textContent = `${tension(mode, load)} ${forceUnit}`;
      $('#bTension').hidden = mode === 'single';
      $('#tensionB').textContent = `${tension(mode, load)} ${forceUnit}`;
      $('#upForce').textContent = `${load} ${forceUnit}`;
      $('#pinReference').setAttribute('aria-pressed', reference !== null);
      $('#pinValue').hidden = reference === null;
      $('#pinValue').textContent = reference === null ? '' : `${reference} ${forceUnit}`;
      $('#referenceKey').hidden = reference === null;
      caption($('#pinText'), reference === null ? labels.pin : labels.unpin);
      caption($('#rigMode'), modes[mode].name);
      caption($('#layoutNote'), modes[mode].note);
      layoutButtons.forEach(button => button.setAttribute('aria-pressed', button.dataset.layout === mode));
      for (const row of rows) {
        const id = row.dataset.dataLayout;
        row.toggleAttribute('data-active', id === mode);
        row.querySelector('[data-current]').textContent = `${ext(id, load)} ${lengthUnit}`;
        row.querySelector('[data-reference]').textContent = reference === null ? '—' : `${ext(id, reference)} ${lengthUnit}`;
      }
      renderDemoButton();
      drawGraph();
    }

    function renderPhoto() {
      $('#railPhoto').dataset.part = state.photo;
      railButtons.forEach(button => button.setAttribute('aria-pressed', button.dataset.photoPart === state.photo));
      caption($('#railNote'), labels[state.photo]);
    }

    function surface(target) {
      const { width, height } = target.getBoundingClientRect();
      const scale = Math.min(devicePixelRatio || 1, 2);
      const pixelWidth = Math.round(width * scale);
      const pixelHeight = Math.round(height * scale);
      if (!pixelWidth || !pixelHeight) return null;
      if (target.width !== pixelWidth || target.height !== pixelHeight) {
        target.width = pixelWidth;
        target.height = pixelHeight;
      }
      const ctx = target.getContext('2d');
      if (!ctx) return null;
      ctx.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);
      ctx.clearRect(0, 0, width, height);
      return { ctx, width, height };
    }

    function line(ctx, x1, y1, x2, y2, color, width = 1) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    }

    function rounded(ctx, x, y, width, height, radius, fill, stroke) {
      ctx.beginPath();
      ctx.roundRect(x, y, width, height, radius);
      ctx.fillStyle = fill;
      ctx.fill();
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    function arrow(ctx, x, tail, tip, color) {
      const side = Math.sign(tip - tail);
      line(ctx, x, tail, x, tip, color, 2);
      ctx.beginPath();
      ctx.moveTo(x, tip);
      ctx.lineTo(x - 4, tip - 7 * side);
      ctx.lineTo(x + 4, tip - 7 * side);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    }

    function coil(ctx, x, top, bottom, radius, colors, letter, left) {
      line(ctx, x, top, x, bottom, '#77969d', 2);
      const start = top + 6;
      const span = Math.max(1, bottom - top - 12);
      const ribbon = ctx.createLinearGradient(x - radius, 0, x + radius, 0);
      ribbon.addColorStop(0, colors[0]);
      ribbon.addColorStop(.48, colors[1]);
      ribbon.addColorStop(1, colors[2]);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, top);
      for (let step = 0; step <= 144; step++) {
        const turn = step / 144;
        ctx.lineTo(x + Math.sin(turn * 12 * Math.PI) * radius, start + span * turn);
      }
      ctx.lineTo(x, bottom);
      ctx.strokeStyle = '#071820';
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.strokeStyle = ribbon;
      ctx.lineWidth = 3.6;
      ctx.stroke();
      const tag = x + (left ? -1 : 1) * (radius + 12);
      const mid = (top + bottom) / 2;
      rounded(ctx, tag - 10, mid - 10, 20, 20, 4, '#172d3b', colors[0]);
      ctx.font = '700 14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = colors[1];
      ctx.fillText(letter, tag, mid);
      ctx.lineCap = 'butt';
    }

    function drawRig() {
      const area = surface(canvas);
      if (!area) return;
      const { ctx, width, height } = area;
      const { series, paired, drop } = visual;
      const mid = width * .4;
      const highestMount = height < 350 ? 78 : 83;
      const unloaded = height < 350 ? 42 : 56;
      const joint = 9;
      // Align the unloaded bar across layouts so every pixel below it measures extension.
      const base = highestMount + 2 * unloaded + joint;
      const top = base - unloaded - series * (unloaded + joint);
      const scale = (height - base - 64) / MAX_LOAD;
      const bottom = base + scale * drop;
      const ruler = width * .81;
      const gap = Math.min(width * .115, 62) * (1 - series) * paired;
      const radius = Math.min(width * .044, 21);

      const glow = ctx.createRadialGradient(mid, height * .38, 0, mid, height * .4, width * .66);
      glow.addColorStop(0, '#233e4a');
      glow.addColorStop(.63, '#142834');
      glow.addColorStop(1, '#0e1c2a');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#b6d8d21c';
      for (let x = 14; x < width; x += 18) {
        for (let y = 57; y < height - 28; y += 18) {
          ctx.fillRect(x, y, 1.4, 1.4);
        }
      }

      ctx.setLineDash([5, 5]);
      line(ctx, width * .13, base, ruler + 2, base, '#b0c8cd', 1.4);
      ctx.setLineDash([]);
      line(ctx, ruler, base, ruler, base + MAX_LOAD * scale, '#90aab2', 1.2);
      ctx.font = '600 14px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#d9e8ea';
      for (let tick = 0; tick <= MAX_LOAD; tick++) {
        const y = base + scale * tick;
        line(ctx, ruler, y, ruler + (tick % 4 ? 5 : 11), y, '#a1b9c1');
        if (tick % 4 === 0) ctx.fillText(String(tick), ruler + 15, y);
      }
      ctx.fillText('cm', ruler + 8, base - 17);

      if (state.reference !== null) {
        const referenceY = base + scale * ext(state.mode, state.reference);
        ctx.setLineDash([3, 5]);
        line(ctx, mid + 35, referenceY, ruler - 12, referenceY, '#d1ae68');
        ctx.setLineDash([]);
        graphMark(ctx, 'diamond', ruler - 10, referenceY, 4.5, '#f3c77d', '#192d38');
      }

      const railHalf = Math.min(width * .29, 151);
      rounded(ctx, mid - railHalf, top - 13, railHalf * 2, 13, 4, '#253b48', '#6d8e96');
      line(ctx, mid - railHalf + 6, top - 4, mid + railHalf - 6, top - 4, '#a5b7b8');
      for (const side of [-1, 1]) {
        rounded(ctx, mid + side * (railHalf - 10) - 2, top - 9, 4, 4, 2, '#91a2a5');
      }

      const jointY = lerp(bottom, top + unloaded + scale * drop / 2, series);
      const bTop = lerp(top, jointY + joint, series);
      if (paired > .001) {
        ctx.globalAlpha = paired;
        coil(ctx, mid + gap, bTop, bottom, radius, ['#36897c', '#c7fff0', '#54bcad'], 'B', false);
        ctx.globalAlpha = 1;
      }
      coil(ctx, mid - gap, top, jointY, radius, ['#b7894a', '#ffdea0', '#dfaa62'], 'A', true);
      if (series > .001) {
        ctx.globalAlpha = series;
        rounded(ctx, mid - 6, jointY - 2, 12, joint + 4, 3, '#3b5b60', '#c0d1cf');
        ctx.globalAlpha = 1;
      }
      const barHalf = Math.max(18, gap + 14 * (1 - series) * paired);
      rounded(ctx, mid - barHalf, bottom - 3, barHalf * 2, 6, 3, '#aec3be', '#e4f2e9');
      line(ctx, mid, bottom + 2, mid, bottom + 11, '#b7c8c2', 2);
      line(ctx, mid + barHalf + 4, bottom, ruler - 16, bottom, '#f6d68c', 1.35);
      rounded(ctx, ruler - 3, bottom - 2.5, 6, 5, 2, '#f8daa0');
      drawWeight(ctx, mid, bottom + 11);

      if (state.load && !tween) {
        const weightMid = bottom + 26;
        const netArrow = 8 + state.load * 1.65;
        arrow(ctx, mid - 48, weightMid, weightMid - netArrow, '#bce8d7');
        arrow(ctx, mid + 48, weightMid, weightMid + netArrow, '#ffcf84');
      }

      grip.style.left = `${mid}px`;
      grip.style.top = `${bottom + 27}px`;
    }

    function drawWeight(ctx, mid, top) {
      const brass = ctx.createLinearGradient(mid - 34, 0, mid + 34, 0);
      brass.addColorStop(0, '#a76332');
      brass.addColorStop(.23, '#e6af62');
      brass.addColorStop(.58, '#f4ce82');
      brass.addColorStop(1, '#aa6733');
      ctx.shadowColor = '#09141cbe';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 4;
      rounded(ctx, mid - 34, top, 68, 32, 7, brass, '#ffd488');
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      rounded(ctx, mid - 28, top + 5, 56, 22, 4, '#4f3429', '#ffdc99');
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '800 15px system-ui, sans-serif';
      ctx.fillStyle = '#fff1ca';
      ctx.fillText(`${state.load} ${Lab.lang === 'zh' ? '牛' : 'N'}`, mid, top + 16.5);
      for (const x of [mid - 31, mid + 31]) rounded(ctx, x - 1, top + 15, 2, 2, 1, '#563523');
    }

    function graphMark(ctx, kind, x, y, r, border, fill = border) {
      ctx.beginPath();
      if (kind === 'circle') ctx.arc(x, y, r, 0, Math.PI * 2);
      if (kind === 'square') ctx.rect(x - r, y - r, r * 2, r * 2);
      if (kind === 'triangle') {
        ctx.moveTo(x, y - r - 1);
        ctx.lineTo(x + r, y + r);
        ctx.lineTo(x - r, y + r);
      }
      if (kind === 'diamond') {
        ctx.moveTo(x, y - r);
        ctx.lineTo(x + r, y);
        ctx.lineTo(x, y + r);
        ctx.lineTo(x - r, y);
      }
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = border;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    function graphAxes(width, height) {
      return { left: 29, bottom: height - 25, width: width - 46, height: height - 41 };
    }

    function drawGraph() {
      const area = surface(graph);
      if (!area) return;
      const { ctx, width, height } = area;
      const styles = getComputedStyle(graph);
      const ink = styles.getPropertyValue('--ink-2').trim();
      const grid = styles.getPropertyValue('--line').trim();
      const paper = styles.getPropertyValue('--surface').trim();
      const warm = styles.getPropertyValue('--spring-gold').trim();
      const axes = graphAxes(width, height);
      const x = value => axes.left + value / MAX_LOAD * axes.width;
      const y = value => axes.bottom - value / MAX_LOAD * axes.height;
      ctx.font = '600 14px system-ui, sans-serif';
      ctx.fillStyle = ink;
      for (let tick = 0; tick <= MAX_LOAD; tick += 2) {
        line(ctx, x(0), y(tick), x(MAX_LOAD), y(tick), grid);
        line(ctx, x(tick), y(0), x(tick), y(MAX_LOAD), grid);
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(tick), x(0) - 7, y(tick));
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(String(tick), x(tick), y(0) + 6);
      }
      line(ctx, x(0), y(0), x(MAX_LOAD) + 4, y(0), ink, 1.35);
      line(ctx, x(0), y(0), x(0), y(MAX_LOAD) - 4, ink, 1.35);
      if (state.reference !== null) {
        ctx.setLineDash([3, 5]);
        line(ctx, x(0), y(state.reference), x(MAX_LOAD), y(state.reference), warm, 1.6);
      }
      ctx.setLineDash([7, 4]);
      line(ctx, x(0), y(state.load), x(MAX_LOAD), y(state.load), ink, 1.25);
      ctx.setLineDash([]);
      const orderedModes = keys.filter(mode => mode !== state.mode).concat(state.mode);
      for (const mode of orderedModes) {
        const m = modes[mode];
        const color = styles.getPropertyValue(m.ink).trim();
        const selected = state.mode === mode;
        ctx.setLineDash(mode === 'single' ? [8, 4] : mode === 'series' ? [2, 3] : []);
        line(ctx, x(0), y(0), x(ext(mode, MAX_LOAD)), y(MAX_LOAD), color, selected ? 3.7 : 2);
      }
      ctx.setLineDash([]);
      for (const mode of orderedModes) {
        const m = modes[mode];
        const color = styles.getPropertyValue(m.ink).trim();
        const selected = state.mode === mode;
        const pointX = x(ext(mode, state.load));
        const pointY = y(state.load);
        if (state.reference !== null && state.reference !== state.load) {
          graphMark(ctx, 'diamond', x(ext(mode, state.reference)), y(state.reference), 5.5, color, paper);
        }
        if (state.load > 0 || selected) {
          graphMark(ctx, m.mark, pointX, pointY, selected ? 5.5 : 4, color);
          if (state.reference === state.load) graphMark(ctx, 'diamond', pointX, pointY, 9, color, 'transparent');
        }
      }
    }

    function animate(now) {
      animation = 0;
      if (tween) {
        const progress = Math.min(1, (now - tween.start) / tween.duration);
        for (const key of Object.keys(visual)) visual[key] = lerp(tween.from[key], tween.to[key], ease(progress));
        if (progress === 1) tween = null;
      }
      drawRig();
      if (tween) animation = requestAnimationFrame(animate);
    }

    function update(duration = 0) {
      render();
      const to = {
        series: Number(state.mode === 'series'),
        paired: Number(state.mode !== 'single'),
        drop: ext(state.mode, state.load)
      };
      if (duration && !motion.matches) {
        tween = { from: { ...visual }, to, start: performance.now(), duration };
        if (!animation) animation = requestAnimationFrame(animate);
      } else {
        tween = null;
        visual = to;
        drawRig();
      }
    }

    function stopDemo() {
      visited = true;
      if (!demoPlaying) return;
      clearTimeout(demoTimer);
      demoPlaying = false;
      renderDemoButton();
    }

    function playDemo() {
      visited = true;
      if (motion.matches) {
        state.mode = state.mode === 'series' ? 'parallel' : 'series';
        update();
        return;
      }
      demoPlaying = true;
      state.mode = 'parallel';
      update(320);
      demoTimer = setTimeout(() => {
        state.mode = 'series';
        update(850);
        demoTimer = setTimeout(stopDemo, 870);
      }, 600);
    }

    function setLoad(value, duration) {
      stopDemo();
      const next = clampLoad(value);
      if (next === state.load) return;
      state.load = next;
      update(duration);
    }

    for (const button of layoutButtons) {
      button.addEventListener('click', () => {
        stopDemo();
        state.mode = button.dataset.layout;
        update(530);
      });
    }
    for (const range of ranges) range.addEventListener('input', () => setLoad(Number(range.value), 135));
    graphGrip.addEventListener('click', event => {
      const bounds = graphGrip.getBoundingClientRect();
      graphGrip.focus({ preventScroll: true });
      setLoad((bounds.bottom - event.clientY) / bounds.height * MAX_LOAD, 150);
    });
    $('#replay').addEventListener('click', () => {
      if (demoPlaying) {
        stopDemo();
        state.mode = 'series';
        update();
      } else {
        playDemo();
      }
    });
    $('#pinReference').addEventListener('click', () => {
      stopDemo();
      state.reference = state.reference === null ? state.load : null;
      update();
    });
    $('#doubleTrial').addEventListener('click', () => {
      stopDemo();
      state.reference = TRIAL.reference;
      state.load = TRIAL.load;
      update(380);
    });

    grip.addEventListener('pointerdown', event => {
      if (event.button !== 0 || drag) return;
      event.preventDefault();
      stopDemo();
      update();
      grip.focus({ preventScroll: true });
      grip.setPointerCapture(event.pointerId);
      drag = { id: event.pointerId, y: event.clientY, load: state.load };
    });
    grip.addEventListener('pointermove', event => {
      if (drag?.id !== event.pointerId) return;
      setLoad(drag.load + (event.clientY - drag.y) / 7, 0);
    });
    grip.addEventListener('lostpointercapture', () => { drag = null; });
    function changeWithKey(event) {
      const choices = { ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, PageDown: -3, PageUp: 3 };
      if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault();
        setLoad(event.key === 'Home' ? 0 : MAX_LOAD, 140);
      } else if (Object.hasOwn(choices, event.key)) {
        event.preventDefault();
        setLoad(state.load + choices[event.key], 140);
      }
    }
    grip.addEventListener('keydown', changeWithKey);
    graphGrip.addEventListener('keydown', changeWithKey);

    for (const button of railButtons) {
      button.addEventListener('click', () => {
        state.photo = button.dataset.photoPart;
        renderPhoto();
      });
    }

    $('#readMeasurements').addEventListener('click', () => {
      const request = ++speechRequest;
      const { mode, load, reference } = state;
      const stretch = ext(mode, load);
      const k = modes[mode].k;
      const f = tension(mode, load);
      const name = Lab.L(modes[mode].name);
      const notice = $('#speechNotice');
      notice.hidden = true;
      const showError = () => {
        if (request !== speechRequest) return;
        caption(notice, labels.speechError);
        notice.hidden = false;
      };
      if (!window.speechSynthesis) { showError(); return; }
      const withUnit = (value, unit) => `${value} ${unit}${value === 1 ? '' : 's'}`;
      const first = Lab.L(pair(`${name}. Load: ${withUnit(load, 'newton')}. Extension: ${withUnit(stretch, 'centimeter')}. Stiffness: ${withUnit(k, 'newton')} per centimeter.`, `${name}。载荷 ${load} 牛。伸长量 ${stretch} 厘米。劲度 ${k} 牛每厘米。`));
      const second = mode === 'single'
        ? Lab.L(pair(`Spring A carries ${withUnit(f, 'newton')}.`, `弹簧 A 的拉力为 ${f} 牛。`))
        : Lab.L(pair(`Springs A and B each carry ${withUnit(f, 'newton')}.`, `弹簧 A 和弹簧 B 的拉力均为 ${f} 牛。`));
      const last = reference === null ? '' : Lab.L(pair(` Reference load: ${withUnit(reference, 'newton')}.`, `基准载荷 ${reference} 牛。`));
      Lab.speak(`${first} ${second}${last}`, { onend: ok => { if (!ok) showError(); } });
    });

    const resize = new ResizeObserver(() => { drawRig(); drawGraph(); });
    resize.observe(canvas);
    resize.observe(graph);
    window.addEventListener('labtheme', drawGraph);
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', drawGraph);
    motion.addEventListener('change', () => { stopDemo(); update(); });
    const opening = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      if (!visited && !motion.matches) playDemo();
      opening.disconnect();
    }, { threshold: .35 });
    opening.observe(stage);

    const quizBox = $('#springQuiz');
    Lab.quiz(quizBox, quiz, { count: quiz.length, pool: quiz });
    const question = $('.qtext');
    const feedback = $('.feedback');
    const quizNext = $('.qnext');
    const quizCounterText = document.createElement('small');
    quizCounterText.className = 'pline quiz-counter';
    quizCounterText.id = 'springQuizCounter';
    const quizFinish = document.createElement('strong');
    quizFinish.className = 'pline quiz-finish';
    question.before(quizCounterText, quizFinish);
    question.tabIndex = -1;
    feedback.tabIndex = -1;
    feedback.classList.add('pline');
    quizNext.classList.add('pline');
    $('.explain').id = 'springQuizExplanation';
    feedback.setAttribute('aria-describedby', 'springQuizExplanation');
    function decorateQuiz() {
      // Give the counter its own recording key so each prompt reads the same in any order.
      const counter = question.querySelector('small');
      quizCounterText.hidden = !counter;
      quizCounterText.textContent = counter?.textContent ?? '';
      counter?.remove();
      quizFinish.hidden = !!counter;
      quizFinish.textContent = Lab.L(labels.completed);
      question.firstElementChild?.removeAttribute('data-noread');
      question.setAttribute('aria-describedby', counter ? quizCounterText.id : 'springQuizFinish');
    }
    quizFinish.id = 'springQuizFinish';
    quizBox.addEventListener('click', event => {
      if (event.target.matches('.opt') && feedback.textContent) feedback.focus();
      if (event.target === quizNext) {
        decorateQuiz();
        question.focus();
      }
    });

    const standards = $('.lab-footer > p');
    if (standards) {
      standards.classList.add('pline');
      standards.dataset.en = `Textbook unit: ${labels.curriculum.en}`;
      standards.dataset.zh = `对应教材：${labels.curriculum.zh}`;
      Lab.translate(standards.parentElement);
    }

    const toRows = strings => strings.flatMap(value => ['en', 'zh'].flatMap(lang => {
      const text = Lab.speechNorm(value[lang]).replace(/[\p{Extended_Pictographic}️‍☆★✓✔✗✘●○◆◇■□▶◀►◄]/gu, ' ').trim();
      return Lab.paragraphClips(text, lang).map(clip => [clip, lang]);
    }));
    Lab.readAll(() => toRows([
      ...Object.values(labels),
      ...Object.values(modes).flatMap(({ name, note }) => [name, note]),
      ...all('.spring-lesson [data-zh], .lab-nav [data-zh], .lab-footer [data-zh]')
        .map(el => pair(el.dataset.en, el.dataset.zh)),
      ...all('.spring-lesson [data-zh-html]').map(el => pair(el.dataset.enHtml, el.dataset.zhHtml)),
      pair('CC BY-SA 3.0', 'CC BY-SA 3.0')
    ]));
    if (Lab.collectAll) {
      Lab.registerPool(toRows([
        Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
        ...Array.from({ length: quiz.length }, (_, i) => quizCounter(i + 1)),
        ...Array.from({ length: quiz.length + 1 }, (_, i) => quizScore(i)),
        ...quiz.flatMap(({ q, options, answer, explain }) => [
          q, ...options, explain,
          pair(Lab.UI.wrong.en + options[answer].en, Lab.UI.wrong.zh + options[answer].zh)
        ])
      ]));
    }
    Lab.onLang(() => {
      speechRequest++;
      canvas.setAttribute('aria-label', Lab.L(labels.rig));
      graph.setAttribute('aria-label', Lab.L(labels.graph));
      grip.setAttribute('aria-label', Lab.L(labels.weight));
      $('#railPhoto img').alt = Lab.L(labels.photo);
      $('#railActions').setAttribute('aria-label', Lab.L(labels.photoActions));
      $('[data-read-formula]').dataset.readPara = JSON.stringify([Lab.L(labels.formula)]);
      for (const [selector, label] of [['.lab-voice', labels.voice], ['.lab-theme', Lab.UI.theme]]) {
        const control = $(selector);
        control.title = Lab.L(label);
        control.setAttribute('aria-label', Lab.L(label));
      }
      $('#phetLink').href = `https://phet.colorado.edu/sims/html/hookes-law/latest/hookes-law_${Lab.lang === 'zh' ? 'zh_CN' : 'en'}.html`;
      $('#speechNotice').hidden = true;
      decorateQuiz();
      renderPhoto();
      render();
      drawRig();
    });
  });
})();
