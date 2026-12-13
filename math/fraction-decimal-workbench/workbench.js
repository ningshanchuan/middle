(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const pair = (en, zh) => ({en, zh});
  const zh = () => Lab.lang === 'zh';
  const text = (id, content) => { $(id).textContent = content; };
  const L = (chinese = zh()) => chinese ? ' 升' : ' L';
  const perJar = (chinese = zh()) => chinese ? ' 升/瓶' : ' L per jar';
  const mL = (chinese = zh()) => chinese ? ' 毫升' : ' mL';
  const fraction = (numerator, denominator) => {
    let a = numerator, b = denominator;
    while (b) [a, b] = [b, a % b];
    const n = numerator / a, d = denominator / a;
    return {n, d, label: d === 1 ? String(n) : `${n}/${d}`};
  };
  const isTerminating = d => {
    for (const factor of [2, 5]) {
      while (d % factor === 0) d /= factor;
    }
    return d === 1;
  };
  const decimal = (n, d = 1) => String(n / d);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  /* Draw the two independent chambers in the same measuring jug. */
  const canvas = $('pourCanvas');
  const ctx = canvas.getContext('2d');
  const jug = new Path2D('M159 115 Q165 130 190 140 V293 Q190 319 217 319 H462 Q490 319 490 293 V126 Q490 115 480 115 Z');
  const handle = new Path2D('M488 146 H520 Q568 145 561 197 L558 232 Q553 267 488 265');
  const rim = new Path2D('M159 115 Q299 104 480 115');
  const pourPaths = [
    new Path2D('M203 -10 C202 49 267 47 265 105 L265 306'),
    new Path2D('M476 -10 C478 54 411 49 413 105 L413 306')
  ];
  const pigments = [
    {dark:'#178869', light:'#a1f1c5', stream:'#7de6b1', glint:'#d1ffe7'},
    {dark:'#c27a21', light:'#ffda7b', stream:'#ffcd64', glint:'#fff0ad'}
  ];
  const stroke = (path, color, width) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke(path);
  };
  function ellipse(x, y, rx, ry, color) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function drawChamber(x, color, path, level, progress, time) {
    const y = 310 - level * 21.5;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, 124, 190, 208);
    ctx.clip();
    if (level > 0) {
      const gradient = ctx.createLinearGradient(0, y, 0, 328);
      gradient.addColorStop(0, color.light);
      gradient.addColorStop(.2, color.stream);
      gradient.addColorStop(1, color.dark);
      ctx.fillStyle = gradient;
      ctx.fillRect(x, y, 190, 328 - y);
      ellipse(x + 96, y, 96, 5, color.glint);
      for (let i = 0; i < 13; i++) {
        const bubbleX = x + 32 + (i * 47) % 135;
        const bubbleY = 313 - (i * 29 + time * (10 + i % 4)) % (310 - y);
        if (bubbleY > y + 5) ellipse(bubbleX, bubbleY, 1.5 + i % 3, 1.5 + i % 3, '#ffffff61');
      }
    }
    if (progress > 0) {
      ctx.beginPath();
      ctx.rect(x, 114, 190, y - 110);
      ctx.clip();
      stroke(path, `${color.stream}${Math.round(progress * 255).toString(16).padStart(2, '0')}`, 10);
    }
    ctx.restore();
  }
  function drawPour(level, target = level, flow = 0, time = 0) {
    if (!ctx) return;
    const ratio = canvas.width / 520;
    ctx.setTransform(ratio, 0, 0, ratio, -80 * ratio, 0);
    ctx.clearRect(80, 0, 520, 340);
    ctx.lineCap = 'round';
    const light = ctx.createRadialGradient(337, 196, 24, 337, 196, 259);
    light.addColorStop(0, '#8cefbc33');
    light.addColorStop(1, '#8cefbc00');
    ellipse(337, 203, 276, 193, light);
    for (let i = 0; i < 18; i++) {
      ellipse(106 + i * 97 % 490, 28 + i * 29 % 292, 1 + i % 3, 1 + i % 3, i % 2 ? '#a9e5ca35' : '#f6e49d35');
    }
    ellipse(345, 328, 192, 13, '#020e0e80');
    ellipse(345, 330, 155, 6, '#b9efba1d');
    stroke(handle, '#aadac5b0', 17);
    stroke(handle, '#1f554b', 10);
    const glass = ctx.createLinearGradient(170, 0, 502, 0);
    glass.addColorStop(0, '#beefd051');
    glass.addColorStop(.35, '#83cbb61b');
    glass.addColorStop(.66, '#83cbb609');
    glass.addColorStop(1, '#b0ffe13e');
    ctx.fillStyle = glass;
    ctx.fill(jug);
    ctx.save();
    ctx.clip(jug);
    drawChamber(152, pigments[0], pourPaths[0], level, flow, time);
    drawChamber(342, pigments[1], pourPaths[1], level, flow, time);
    const pane = new Path2D('M340 122 V322');
    stroke(pane, '#0d372e', 6);
    stroke(pane, '#d3fff0aa', 2);
    const reflection = new Path2D('M206 154 L214 284 M473 142 L465 253');
    stroke(reflection, '#ffffff54', 4);
    ctx.restore();
    stroke(jug, '#b1ebd6bd', 3);
    stroke(rim, '#def9e6d0', 3);
    for (let i = 0; i <= 8; i++) {
      const y = 310 - i * 21.5;
      const width = i % 2 === 0 ? 25 : 13;
      const tick = new Path2D(`M191 ${y} h${width} M489 ${y} h-${width}`);
      stroke(tick, '#dbfff0c6', i % 2 === 0 ? 2.7 : 1.25);
    }
    {
      const y = 310 - target * 21.5;
      const line = new Path2D(`M110 ${y} H565`);
      ctx.setLineDash([4, 7]);
      stroke(line, '#fff7dcce', 1.8);
      ctx.setLineDash([]);
      ellipse(109, y, 4, 4, '#b6ffd0');
      ellipse(565, y, 4, 4, '#ffe7a7');
    }
    if (flow > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(80, 0, 520, 117);
      ctx.clip();
      pourPaths.forEach((path, i) => {
        ctx.globalAlpha = flow * .22;
        stroke(path, pigments[i].stream, 25);
        ctx.globalAlpha = flow;
        stroke(path, pigments[i].stream, 10);
        ctx.globalAlpha = flow * .8;
        stroke(path, pigments[i].glint, 2);
      });
      ctx.restore();
    }
  }

  const levelControl = $('pourLevel');
  let pourFrame = 0;
  let currentLevel = Number(levelControl.value);
  function heroLabels(level) {
    const a = fraction(level, 8).label, b = decimal(level, 8);
    levelControl.value = level;
    levelControl.setAttribute('aria-valuetext', `${a}${L()} = ${b}${L()}`);
    text('heroFraction', a + L());
    text('heroDecimal', b + L());
    for (const id of ['heroFraction', 'heroDecimal']) setMathReading($(id));
  }
  function setPour(level) {
    cancelAnimationFrame(pourFrame);
    currentLevel = level;
    heroLabels(level);
    drawPour(level);
  }
  function resizePour() {
    const width = Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2));
    if (!width || width === canvas.width) return;
    canvas.width = width;
    canvas.height = Math.round(width * 340 / 520);
    drawPour(currentLevel);
  }
  function replay(target) {
    cancelAnimationFrame(pourFrame);
    currentLevel = target;
    heroLabels(target);
    if (motion.matches) return setPour(target);
    const start = performance.now();
    const frame = now => {
      const progress = Math.min(1, Math.max(0, (now - start) / 1850));
      const fill = target * (1 - (1 - progress) ** 2);
      const flow = Math.min(1, .3 + progress * 8, (1 - progress) * 6);
      drawPour(fill, target, flow, (now - start) / 1000);
      if (progress < 1) pourFrame = requestAnimationFrame(frame);
    };
    drawPour(0, target, .3);
    pourFrame = requestAnimationFrame(frame);
  }

  const stages = {
    mix: {
      title: pair('Scoops in one batch', '一份配方中的各勺用量'),
      caption: pair('Each block is one scoop. The pointer marks their total on both scales.', '每个色块代表一勺。指针在两种刻度上标出合计用量。')
    },
    scale: {
      title: pair('Scaled total', '缩放后的总量'),
      caption: pair('Each block shows one batch or part of one. The pointer marks the total.', '每个色块代表一整份或其中的一部分。指针标出总量。')
    },
    share: {
      title: pair('One jar’s share', '一瓶分到的量'),
      caption: pair('The blocks show the total split into equal shares. The pointer marks the first jar’s share.', '量条把总量分成相等的几份。指针标出第一瓶分到的量。')
    }
  };
  const jarMessage = pair('All jars hold equal shares. Each drawing uses the same 1.5 L scale.', '每瓶分到的容量都相同。图中各瓶的满刻度都是 1.5 升。');
  const tooFull = pair('That scoop would go past 1 L. Try a smaller scoop or remove one.', '加上这一勺会超过 1 升。试试小一点的勺，或先舀回一勺。');
  const droppedOutside = pair('Drop the scoop on the marked strip to add it.', '把勺拖到有刻度的量条上，就能加进配方。');
  const curriculum = pair('PEP Grade 7 · Chapter 2 · Rational-number operations and estimation', '人教版七年级上册 · 第二章《有理数的运算》 · 分数与小数的运算和估算');
  // Work in milliliters so that halfway values round up exactly.
  const estimateIntervals = [10, 50, 100, 250];
  function estimate(interval, chinese) {
    const round = measure => Math.round(measure / interval) * interval;
    const a = round(375), b = round(350);
    const amount = (a + b) / 2000;
    const above = (a + b - 725) / 2000;
    const terms = `${a / 1000} + ${b / 1000}`;
    const unit = perJar(chinese);
    return {
      amount,
      mark: interval / 1000 + L(chinese),
      label: (chinese ? '估算值 · ' : 'Estimate · ') + amount + unit,
      equation: `${chinese ? `（${terms}）` : `(${terms})`} × 2.5 ÷ 5 = ${amount}${unit}`,
      gap: chinese ? `每瓶的估算值比精确值多 ${above} 升。` : `The estimate is ${above} L above the exact amount per jar.`
    };
  }
  const state = {stage:'mix', scoops:[2, 4], scale:4, jars:4, removed:0};
  const stageButtons = [...document.querySelectorAll('[data-stage][aria-pressed]')];
  const volumeTarget = $('volumeTarget');
  const grids = Array.from({length: 3}, () => {
    const grid = document.createElement('div');
    grid.className = 'decimal-grid';
    grid.innerHTML = '<i class="grid-rows"></i><i class="grid-last"></i>';
    $('decimalGrids').append(grid);
    return grid;
  });
  const jars = Array.from({length: 5}, () => {
    const jar = document.createElement('div');
    jar.className = 'jar-shape';
    $('jarRow').append(jar);
    return jar;
  });
  const sumScoops = scoops => scoops.reduce((sum, scoop) => sum + scoop, 0);

  function equations(recipe, base, total, share, chinese) {
    const {stage, scale, jars, scoops, removed} = recipe;
    const unit = L(chinese);
    const f = x => x.label;
    const d = x => decimal(x.n, x.d);
    if (stage === 'mix') {
      const sum = sumScoops(scoops);
      if (removed) {
        const before = sum + removed;
        const remove = fraction(removed, 8).label;
        const difference = fraction(before, 8).label;
        const regroup = remove === `${removed}/8` && difference === `${before}/8` ? '' : ` = ${before}/8 − ${removed}/8`;
        return [
          `${difference} − ${remove}${regroup} = ${f(base)}${unit}`,
          `${decimal(before, 8)} − ${decimal(removed, 8)} = ${d(base)}${unit}`
        ];
      }
      if (scoops.length < 2) return [f(base) + unit, d(base) + unit];
      const original = scoops.map(n => fraction(n, 8).label).join(' + ');
      const terms = scoops.map(n => `${n}/8`).join(' + ');
      const decimals = scoops.map(n => decimal(n, 8)).join(' + ');
      const fractionSum = `${sum}/8`;
      const steps = original === terms ? terms : `${original} = ${terms}`;
      const simplify = fractionSum === base.label ? '' : ` = ${base.label}`;
      return [`${steps} = ${fractionSum}${simplify}${unit}`, `${decimals} = ${d(base)}${unit}`];
    }
    if (stage === 'scale') {
      return [
        `${f(base)} × ${f(fraction(scale, 2))} = ${f(total)}${unit}`,
        `${d(base)} × ${decimal(scale, 2)} = ${d(total)}${unit}`
      ];
    }
    const decimalAnswer = isTerminating(share.d) ? `= ${d(share)}` : `≈ ${(share.n / share.d).toFixed(3)}`;
    return [
      `${f(total)} ÷ ${jars} = ${f(share)}${perJar(chinese)}`,
      `${d(total)} ÷ ${jars} ${decimalAnswer}${perJar(chinese)}`
    ];
  }

  const tickLabels = (capacity, formatter) => Array.from({length: 5}, (_, i) => formatter(i * capacity, 4));
  const fractionLabel = (n, d) => fraction(n, d).label;
  function fillRuler(capacity, ticks, pieces, current) {
    for (const [id, format] of [['fractionMarks', fractionLabel], ['decimalMarks', decimal]]) {
      if ($(id).dataset.capacity !== String(capacity)) {
        $(id).innerHTML = tickLabels(capacity, format).map(label => `<span>${label}</span>`).join(' ');
        $(id).dataset.capacity = capacity;
      }
      const labels = tickLabels(capacity, format);
      $(id).lang = Lab.lang;
      $(id).dataset.readPara = JSON.stringify(labels.map(label => spokenMath(label, zh())));
    }
    const row = $('volumePieces');
    while (row.children.length > pieces.length) row.lastElementChild.remove();
    pieces.forEach((amount, index) => {
      let piece = row.children[index];
      if (!piece) {
        piece = document.createElement('i');
        piece.className = 'volume-piece';
        row.append(piece);
      }
      piece.style.setProperty('--span', `${100 * amount / capacity}%`);
    });
    $('volumeTicks').style.backgroundSize = `${100 / ticks}% 100%`;
    $('volumeCursor').style.left = `${100 * current / capacity}%`;
  }
  function fillGrids(amount) {
    const count = Math.max(1, Math.ceil(amount));
    grids.forEach((grid, index) => {
      grid.hidden = index >= count;
      if (grid.hidden) return;
      const percent = 100 * Math.max(0, Math.min(amount - index, 1));
      const rows = 10 * Math.floor((percent + 1e-9) / 10);
      grid.children[0].style.height = `${rows}%`;
      grid.children[1].style.top = `${rows}%`;
      grid.children[1].style.width = `${Math.max(0, 10 * (percent - rows))}%`;
    });
  }
  function quantities({scoops, scale, jars}) {
    const scoopsTotal = sumScoops(scoops);
    const base = fraction(scoopsTotal, 8);
    const total = fraction(scoopsTotal * scale, 16);
    return {base, total, share:fraction(total.n, total.d * jars)};
  }
  function modelText(recipe, {base, total, share}, chinese) {
    const unit = L(chinese);
    const stage = recipe.stage;
    const current = {mix:base, scale:total, share}[stage];
    const repeating = !isTerminating(current.d);
    const value = repeating ? (current.n / current.d).toFixed(3) : decimal(current.n, current.d);
    const markUnit = stage === 'share' ? perJar(chinese) : unit;
    return {
      batch: base.label + unit,
      total: total.label + unit,
      portion: share.label + unit,
      result: `${current.label}${markUnit} ${repeating ? '≈' : '='} ${value}${markUnit}`,
      lines: equations(recipe, base, total, share, chinese)
    };
  }
  function render(announce = false) {
    const {stage, scale, scoops} = state;
    const amounts = quantities(state);
    const {base, total, share} = amounts;
    const display = modelText(state, amounts, zh());
    const scaled = total.n / total.d;
    const shareAmount = share.n / share.d;
    const isShare = stage === 'share';
    const isMix = stage === 'mix';
    const current = isMix ? base : isShare ? share : total;
    const currentValue = current.n / current.d;
    const capacity = isMix ? 1 : Math.max(1, Math.ceil(scaled));
    let pieces = scoops.map(n => n / 8);
    if (!isMix) pieces = Array.from({length: Math.ceil(scale / 2)}, (_, i) => (base.n / base.d) * Math.min(1, scale / 2 - i));
    if (isShare) pieces = Array(state.jars).fill(shareAmount);

    text('batchRead', display.batch);
    text('totalRead', display.total);
    text('jarRead', display.portion);
    text('modelTitle', Lab.L(stages[stage].title));
    text('modelCaption', Lab.L(stages[stage].caption));
    text('modelResult', display.result);
    $('measureModel').dataset.stage = stage;
    stageButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.stage === stage)));
    for (const name of Object.keys(stages)) $(`${name}Controls`).hidden = name !== stage;
    $('undoScoop').disabled = !scoops.length;
    text('mixStatus', Lab.L(state.message));
    $('batchScale').value = scale;
    $('batchScale').setAttribute('aria-valuetext', Lab.L(pair(`${scale / 2} times`, `${scale / 2} 倍`)));
    text('scaleValue', `${scale / 2}×`);
    $('jarCount').value = state.jars;
    text('jarValue', state.jars);
    $('decimalNote').hidden = !isShare || isTerminating(share.d);
    const [fractionLine, decimalLine] = display.lines;
    text('fractionEquation', fractionLine);
    text('decimalEquation', decimalLine);
    for (const id of ['batchRead', 'totalRead', 'jarRead', 'modelResult', 'scaleValue', 'jarValue', 'fractionEquation', 'decimalEquation']) {
      setMathReading($(id));
    }
    fillRuler(capacity, capacity * 8, pieces, currentValue);
    fillGrids(currentValue);
    $('jarFigure').hidden = !isShare;
    text('jarCaption', Lab.L(jarMessage));
    jars.forEach((jar, i) => {
      jar.hidden = i >= state.jars;
      jar.style.setProperty('--liquid', shareAmount / 1.5);
    });
    if (announce) {
      text('benchAnnounce', `${Lab.L(stages[stage].title)}. ${display.result}`);
    }
  }
  function addScoop(amount) {
    state.message = sumScoops(state.scoops) + amount > 8 ? tooFull : null;
    if (!state.message) {
      state.scoops.push(amount);
      state.removed = 0;
    }
    render(!state.message);
  }

  /* Pointer dragging supplements the same controls' native tap and keyboard click. */
  function enableScoop(button) {
    const amount = Number(button.dataset.scoop);
    let drag = null;
    let dragged = false;
    function isOver(event) {
      const {left, right, top, bottom} = volumeTarget.getBoundingClientRect();
      return event.clientX >= left && event.clientX <= right && event.clientY >= top && event.clientY <= bottom;
    }
    function finish(event) {
      if (!drag || event.pointerId !== drag.id) return;
      if (drag.ghost) {
        if (event.type === 'pointerup') {
          if (isOver(event)) addScoop(amount);
          else {
            state.message = droppedOutside;
            text('mixStatus', Lab.L(state.message));
          }
        }
        drag.ghost.remove();
        volumeTarget.classList.remove('drop-ready', 'drop-active');
      }
      drag = null;
    }
    button.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      dragged = false;
      drag = {id:event.pointerId, x:event.clientX, y:event.clientY, ghost:null};
      button.setPointerCapture(event.pointerId);
    });
    button.addEventListener('pointermove', event => {
      if (!drag || event.pointerId !== drag.id) return;
      if (!drag.ghost && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 7) {
        dragged = true;
        drag.ghost = document.createElement('div');
        drag.ghost.className = 'scoop-ghost';
        drag.ghost.setAttribute('aria-hidden', 'true');
        drag.ghost.textContent = fraction(amount, 8).label + L();
        document.body.append(drag.ghost);
        volumeTarget.classList.add('drop-ready');
      }
      if (drag.ghost) {
        drag.ghost.style.transform = `translate(${event.clientX - 39}px, ${event.clientY - 44}px)`;
        volumeTarget.classList.toggle('drop-active', isOver(event));
      }
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) button.addEventListener(type, finish);
    button.addEventListener('click', event => {
      if (!dragged || event.detail === 0) addScoop(amount);
      dragged = false;
    });
  }

  function drawEstimate() {
    const slider = $('estimateInterval');
    const selected = estimate(estimateIntervals[Number(slider.value)], zh());
    slider.setAttribute('aria-valuetext', selected.mark);
    text('estimateValue', selected.mark);
    text('estimateLabel', selected.label);
    text('estimateEquation', selected.equation);
    text('estimateGap', selected.gap);
    for (const id of ['estimateValue', 'estimateLabel', 'estimateEquation']) setMathReading($(id));
    $('estimateBar').style.setProperty('--end', `${selected.amount * 200}%`);
  }

  function photoLabels(amount, chinese) {
    return [`${amount}${mL(chinese)}`, `${amount}/1000${L(chinese)} = ${fraction(amount, 1000).label}${L(chinese)} = ${decimal(amount, 1000)}${L(chinese)}`];
  }
  function drawPhotoScale() {
    const slider = $('photoLevel');
    const [amount, converted] = photoLabels(Number(slider.value), zh());
    slider.setAttribute('aria-valuetext', `${amount} = ${decimal(Number(slider.value), 1000)}${L()}`);
    text('photoValue', amount);
    text('photoEquation', `${amount} = ${converted}`);
    for (const id of ['photoValue', 'photoEquation']) setMathReading($(id));
  }

  function spokenMath(source, chinese) {
    const symbols = chinese ? {'+':'加','−':'减','×':'乘','÷':'除以','=':'等于','≈':'约等于'}
      : {'+':'plus','−':'minus','×':'times','÷':'divided by','=':'equals','≈':'is approximately'};
    return source
      .replace(/(\d+)\/(\d+)/g, (_, n, d) => chinese ? `${d} 分之 ${n}` : `${n} over ${d}`)
      .replace(/(\d)×$/g, (_, n) => chinese ? `${n} 倍` : `${n} times`)
      .replace(/[+−×÷=≈]/g, sign => ` ${symbols[sign]} `)
      .replace(/升\/瓶/g, '升每瓶')
      .replace(/\bmL\b/g, 'milliliters')
      .replace(/\bL\b/g, 'liters')
      .replace(/\s+/g, ' ').trim();
  }
  function setMathReading(node) {
    node.lang = Lab.lang;
    node.dataset.readPara = JSON.stringify([spokenMath(node.textContent.trim(), zh())]);
  }
  function readCalculation() {
    const label = id => {
      const el = $(id);
      return zh() ? el.dataset.zh : el.dataset.en;
    };
    const stop = zh() ? '。' : '. ';
    const lines = ['fraction', 'decimal'].map(type => `${label(`${type}CalcLabel`)}${stop}${spokenMath($(`${type}Equation`).textContent, zh())}`);
    Lab.speak(lines.join(stop) + stop.trim());
  }

  const quiz = [
    {
      q:pair('A pointer marks 3/4 L. What is its decimal label?', '指针指在 3/4 升处。对应的小数刻度是多少？'),
      options:[pair('0.75 L','0.75 升'), pair('0.34 L','0.34 升'), pair('0.7 L','0.7 升'), pair('0.25 L','0.25 升')],
      answer:0, explain:pair('Each quarter is 25 hundredths. Three quarters are 75 hundredths, or 0.75.', '每个 1/4 等于 25/100。3 个 1/4 就是 75/100，也就是 0.75。')
    },
    {
      q:pair('Which fraction equals 0.125 L?', '哪个分数表示的容量等于 0.125 升？'),
      options:[pair('1/8 L','1/8 升'), pair('1/12 L','1/12 升'), pair('1/5 L','1/5 升'), pair('5/8 L','5/8 升')],
      answer:0, explain:pair('The 5 is in the thousandths place. 0.125 = 125/1000 = 1/8.', '5 在千分位。0.125 = 125/1000 = 1/8。')
    },
    {
      q:pair('Mix 1/4 L with 3/8 L. How much is in the jug?', '把 1/4 升和 3/8 升混合，壶里一共有多少？'),
      options:[pair('5/8 L','5/8 升'), pair('4/12 L','4/12 升'), pair('4/8 L','4/8 升'), pair('3/32 L','3/32 升')],
      answer:0, explain:pair('Use eighths for both scoops. 1/4 L = 2/8 L, so the sum is 5/8 L.', '先通分，把两勺都用八分之几表示。1/4 升等于 2/8 升，合计是 5/8 升。')
    },
    {
      q:pair('A jug holds 0.825 L. You pour out 0.35 L. How much is left?', '壶里有 0.825 升，倒出 0.35 升后还剩多少？'),
      options:[pair('0.475 L','0.475 升'), pair('0.790 L','0.790 升'), pair('0.525 L','0.525 升'), pair('1.175 L','1.175 升')],
      answer:0, explain:pair('Align the decimal points. Subtract 0.350 from 0.825 to get 0.475 L.', '先对齐小数点。0.825 − 0.350 = 0.475（升）。')
    },
    {
      q:pair('One batch is 5/8 L. Share 1.5 batches equally among 3 jars. How much goes in each jar?', '一份是 5/8 升。把 1.5 份平均装进 3 瓶。每瓶装多少？'),
      options:[pair('5/16 L per jar','每瓶 5/16 升'), pair('15/16 L per jar','每瓶 15/16 升'), pair('5/24 L per jar','每瓶 5/24 升'), pair('5/4 L per jar','每瓶 5/4 升')],
      answer:0, explain:pair('1.5 batches ÷ 3 jars gives half a batch per jar. Half of 5/8 L is 5/16 L.', '1.5 份平均分给 3 瓶，每瓶分到半份。5/8 升的一半是 5/16 升。')
    },
    {
      q:pair('Which expression doubles the entire mixture of 0.25 L and 1/2 L?', '哪个算式把 0.25 升和 1/2 升混成的整份配方变成了两倍？'),
      options:[pair('(0.25 + 1/2) × 2','（0.25 + 1/2）× 2'), pair('0.25 + 1/2 × 2','0.25 + 1/2 × 2'), pair('0.25 × 2 + 1/2','0.25 × 2 + 1/2'), pair('(0.25 + 1/2) ÷ 2','（0.25 + 1/2）÷ 2')],
      answer:0, explain:pair('Parentheses keep both ingredients together. Double their sum to get two whole batches.', '括号把两种原料的用量合在一起。把它们的和乘 2，才是完整的两份。')
    },
    {
      q:pair('Estimate 0.29 L + 0.42 L by rounding each amount to the nearest tenth.', '先把每个数四舍五入到十分位，再估算 0.29 升 + 0.42 升。'),
      options:[pair('About 0.7 L','约 0.7 升'), pair('About 0.6 L','约 0.6 升'), pair('About 0.8 L','约 0.8 升'), pair('About 1.0 L','约 1.0 升')],
      answer:0, explain:pair('0.29 rounds to 0.3 and 0.42 rounds to 0.4. The estimate is 0.7 L.', '0.29 约是 0.3，0.42 约是 0.4。相加得到估算值 0.7 升。')
    },
    {
      q:pair('One liter fills 3 jars equally. Which label gives the exact amount in one jar?', '1 升平均装进 3 瓶。哪个标签表示每瓶的精确容量？'),
      options:[pair('1/3 L','1/3 升'), pair('0.333 L','0.333 升'), pair('0.3 L','0.3 升'), pair('3 L','3 升')],
      answer:0, explain:pair('1 ÷ 3 is 1/3. Its decimal repeats forever, so 0.333 L is an approximation.', '1 ÷ 3 = 1/3。化成小数后，3 会一直重复，所以 0.333 升只是近似值。')
    }
  ];

  function recipeClips(chinese, all) {
    const clips = new Set();
    const add = recipe => {
      const display = modelText(recipe, quantities(recipe), chinese);
      for (const value of [display.batch, display.total, display.portion, display.result, ...display.lines]) {
        clips.add(value);
        clips.add(spokenMath(value, chinese));
      }
    };
    add(state);
    if (!all) return clips;
    // Mix keeps the scoops in the order they were added. Enumerate every sequence up to 1 L.
    function collectMix(scoops, remaining, removed) {
      add({stage:'mix', scoops, scale:4, jars:4, removed});
      for (let n = 1; n <= Math.min(4, remaining); n++) {
        add({stage:'mix', scoops, scale:4, jars:4, removed:n});
        collectMix([...scoops, n], remaining - n, 0);
      }
    }
    collectMix([], 8, 0);
    for (let n = 0; n <= 8; n++) {
      for (let scale = 1; scale <= 6; scale++) {
        for (let jars = 2; jars <= 5; jars++) {
          for (const stage of ['scale', 'share']) add({stage, scoops:[n], scale, jars, removed:0});
        }
      }
    }
    return clips;
  }

  function registerReadAloud() {
    const strip = html => {
      const template = document.createElement('template');
      template.innerHTML = html;
      return template.content.textContent;
    };
    const spoken = content => Object.entries(content).map(([lang, value]) => [value, lang]);
    const ui = Lab.UI;
    const staticText = [tooFull, droppedOutside, jarMessage, curriculum,
      ...Object.values(stages).flatMap(stage => [stage.title, stage.caption]),
      ui.right, ui.nextQ, ui.again, pair('equals', '等于'),
      pair('CC BY-SA 4.0', 'CC BY-SA 4.0'), pair('6.NR.1.1–3', '6.NR.1.1–3')];
    Lab.readAll(() => {
      const nodes = [...document.querySelectorAll('.measure-header [data-zh], .measure-header [data-zh-html], main [data-zh], main [data-zh-html]')];
      const labels = nodes.map(el => el.dataset.zhHtml != null
        ? pair(strip(el.dataset.enHtml), strip(el.dataset.zhHtml))
        : pair(el.dataset.en, el.dataset.zh));
      const photo = document.querySelector('[data-alt-zh]');
      return [...labels, ...staticText,
        pair(photo.dataset.altEn, photo.dataset.altZh),
        pair('Photo by Frank C. Müller · Wikimedia Commons · CC BY-SA 4.0', '摄影 Frank C. Müller · 维基共享资源 · CC BY-SA 4.0')
      ].flatMap(spoken);
    });
    Lab.readAll(() => ['en', 'zh'].flatMap(lang => {
      const chinese = lang === 'zh';
      const clips = recipeClips(chinese, Lab.collectAll);
      for (let n = 0; n <= 8; n++) {
        const terms = [fraction(n, 8).label + L(chinese), decimal(n, 8) + L(chinese)];
        terms.forEach(term => clips.add(term));
        clips.add(terms.join(' '));
      }
      for (let capacity = 1; capacity <= 3; capacity++) {
        for (const format of [fractionLabel, decimal]) {
          const labels = tickLabels(capacity, format);
          labels.forEach(label => clips.add(label));
          clips.add(labels.join(' '));
        }
      }
      for (const interval of estimateIntervals) {
        const {mark, label, equation, gap} = estimate(interval, chinese);
        [mark, label, equation, gap].forEach(value => clips.add(value));
      }
      for (let mark = 25; mark <= 500; mark += 25) {
        const [amount, converted] = photoLabels(mark, chinese);
        clips.add(amount);
        clips.add(`${amount} = ${converted}`);
      }
      for (let n = 1; n <= 6; n++) clips.add(`${n / 2}×`);
      for (let n = 2; n <= 5; n++) clips.add(String(n));
      clips.add((chinese ? ['0 升','0.25 升','0.5 升'] : ['0 L','0.25 L','0.5 L']).join(' '));
      for (let n = 0; n <= quiz.length; n++) {
        const format = (entry, fields) => Object.entries(fields).reduce((result, [key, value]) => result.replace(`{${key}}`, value), entry[lang]);
        if (n) clips.add(format(ui.q, {n, t:quiz.length}));
        clips.add(format(ui.done, {s:n, t:quiz.length}));
      }
      quiz.forEach(item => {
        clips.add(ui.wrong[lang] + item.options[item.answer][lang]);
        item.options.forEach(option => clips.add(option[lang]));
      });
      for (const value of [...clips]) clips.add(spokenMath(value, chinese));
      return Array.from(clips, value => [value, lang]);
    }));
    Lab.registerPool(() => quiz.flatMap(item => [item.q, ...item.options, item.explain].flatMap(spoken)));
  }

  function localizePageDetails() {
    const img = document.querySelector('[data-alt-zh]');
    img.dataset.altEn ??= img.alt;
    img.alt = zh() ? img.dataset.altZh : img.dataset.altEn;
    $('phetLink').href = `https://phet.colorado.edu/${zh() ? 'zh_CN' : 'en'}/simulations/fractions-equality`;
    const description = document.querySelector('meta[name="description"]');
    description.content = Lab.L(pair('Read recipe amounts as fractions and decimals, then work out how much goes in each jar.', '用分数和小数读配方用量，算出每瓶要装多少。'));
    for (const [selector, title] of [
      ['.lab-voice', Lab.L(pair('Read-aloud voice', '朗读声音'))],
      ['.lab-theme', Lab.L(Lab.UI.theme)]
    ]) {
      const button = document.querySelector(selector);
      if (button) {
        button.title = title;
        button.setAttribute('aria-label', title);
      }
    }
    const footer = document.querySelector('.lab-footer > p');
    if (footer && Lab.topic) footer.textContent = Lab.L(curriculum);
  }

  Lab.ready(() => {
    for (const button of stageButtons) button.addEventListener('click', () => {
      state.stage = button.dataset.stage;
      state.message = null;
      render(true);
    });
    document.querySelectorAll('[data-scoop]').forEach(enableScoop);
    $('undoScoop').addEventListener('click', () => {
      state.removed = state.scoops.pop();
      state.message = null;
      render(true);
      if (!state.scoops.length) document.querySelector('[data-scoop]').focus();
    });
    $('resetRecipe').addEventListener('click', () => {
      Object.assign(state, {scoops:[2, 4], scale:4, jars:4, message:null, removed:0});
      render(true);
    });
    $('readCalculation').addEventListener('click', readCalculation);
    $('batchScale').addEventListener('input', event => { state.scale = Number(event.target.value); render(); });
    $('jarCount').addEventListener('input', event => { state.jars = Number(event.target.value); render(); });
    for (const id of ['batchScale', 'jarCount']) $(id).addEventListener('change', () => render(true));
    $('replayPour').addEventListener('click', () => { intro.disconnect(); replay(currentLevel || 6); });
    levelControl.addEventListener('input', () => { intro.disconnect(); setPour(Number(levelControl.value)); });
    motion.addEventListener('change', () => { if (motion.matches) setPour(currentLevel); });
    $('estimateInterval').addEventListener('input', drawEstimate);
    $('photoLevel').addEventListener('input', drawPhotoScale);

    resizePour();
    new ResizeObserver(resizePour).observe(canvas);
    const intro = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return;
      intro.disconnect();
      replay(currentLevel);
    }, {threshold:.2});
    intro.observe(canvas);
    const bars = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return;
      bars.disconnect();
      $('two-paths').classList.add('compare-in-view');
    }, {threshold:.25});
    bars.observe(document.querySelector('.comparison-figure'));

    Lab.onLang(() => {
      render(Boolean($('benchAnnounce').textContent));
      drawEstimate();
      drawPhotoScale();
      heroLabels(currentLevel);
      localizePageDetails();
    });

    const quizHost = $('recipeQuiz');
    const prepareOptions = host => host.querySelectorAll('.opt').forEach(setMathReading);
    Lab.quiz(quizHost, quiz, {count:quiz.length, pool:quiz, preparePool:prepareOptions});
    const feedback = quizHost.querySelector('.feedback');
    feedback.setAttribute('role', 'status');
    feedback.classList.add('pline');
    const question = quizHost.querySelector('.qtext');
    question.tabIndex = -1;
    function prepareQuiz() {
      prepareOptions(quizHost);
      if (feedback.textContent) setMathReading(feedback);
      else delete feedback.dataset.readPara;
      if (question.querySelector('span[data-noread]')) setMathReading(question);
      else delete question.dataset.readPara;
    }
    Lab.onLang(prepareQuiz);
    quizHost.addEventListener('click', event => {
      if (event.target.matches('.opt')) {
        prepareQuiz();
        quizHost.querySelector('.qnext').focus();
      }
      if (event.target.matches('.qnext')) {
        prepareQuiz();
        question.focus();
      }
    });
    registerReadAloud();
  });
})();
