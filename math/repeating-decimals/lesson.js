(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const write = (id, value) => { $(id).textContent = L(value); };
  const narration = messages => pair(messages.map(message => message.en).join(' '), messages.map(message => message.zh).join(' '));
  function setReading(element, message) {
    const text = L(message);
    element.dataset.readPara = JSON.stringify(text ? [text] : []);
    if (text) element.setAttribute('aria-label', text);
    else element.removeAttribute('aria-label');
  }
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  // Work with integer remainders so the first return is exact.
  function divide(numerator, denominator) {
    const sign = numerator < 0 ? '−' : '';
    const whole = Math.floor(Math.abs(numerator) / denominator);
    let remainder = Math.abs(numerator) % denominator;
    const steps = [];
    const seen = new Map();
    while (remainder && !seen.has(remainder)) {
      seen.set(remainder, steps.length);
      const digit = Math.floor(10 * remainder / denominator);
      const next = 10 * remainder % denominator;
      steps.push({ remainder, digit, next });
      remainder = next;
    }
    const digits = steps.map(step => step.digit).join('');
    const start = remainder ? seen.get(remainder) : steps.length;
    return { sign, whole, prefix: digits.slice(0, start), repeat: digits.slice(start), steps, start };
  }

  const compact = ({ sign, whole, prefix, repeat }) =>
    sign + whole + (prefix || repeat ? '.' + prefix : '') + (repeat ? '<span class="rd-over">' + repeat + '</span>' : '');
  const expanded = ({ sign, whole, prefix, repeat }) =>
    sign + whole + (prefix || repeat ? '.' + prefix : '') + (repeat ? repeat.repeat(Math.max(2, Math.ceil(5 / repeat.length))) + '…' : '');
  function describeDecimal({ sign, whole, prefix, repeat }) {
    const enHead = (sign ? 'minus ' : '') + whole + (prefix ? ' point ' + [...prefix].join(' ') : '');
    const zhHead = (sign ? '负' : '') + whole + (prefix ? '点' + [...prefix].join('、') : '');
    if (!repeat) return pair(enHead, zhHead);
    const enDigits = [...repeat].join(' ');
    const zhDigits = [...repeat].join('、');
    return prefix
      ? pair(enHead + ', then ' + enDigits + ' repeating', zhHead + '，接着循环' + zhDigits)
      : pair(enHead + ' point ' + enDigits + ' repeating', zhHead + '点' + zhDigits + '循环');
  }

  const strings = {
    play: pair('Play', '播放'),
    pause: pair('Pause', '暂停'),
    showBar: pair('Show repeat bar', '显示循环节横线'),
    showDigits: pair('Expand digits', '展开小数'),
    bar: pair('With a repeat bar', '用横线标循环节'),
    expansion: pair('Expanded form', '小数展开'),
    finite: pair('Terminating decimal', '有限小数'),
    subtract: pair('Subtract the strips', '两行相减'),
    undo: pair('Restore the strips', '恢复两行数字'),
    match: pair('The full tails match. Subtract the two rows to cancel them.', '两行小数部分完全相同。两行相减就能把它们消掉。'),
    cancelled: pair('The matching tails cancel. The whole-number parts give the difference.', '相同的小数部分相减为 0，结果就是两行整数部分的差。'),
    same: pair('Both strips show the same multiple of x. Their difference is zero.', '两行是 x 的同一个倍数，相减等于 0。'),
    partial: pair('Some digits after the point differ. Subtraction leaves a finite decimal.', '两行小数点后有些数字不同。相减后还剩一个有限小数。'),
    unequal: pair('The fractional tails differ. Try sliding a strip to line up the repeat.', '两行的小数部分不同。移动一条数字带，让循环对齐。'),
    zero: pair('The remainder is zero. The division is complete.', '余数为 0，已经除尽。'),
    noDifference: pair('Subtracting identical rows gives zero. Try different shifts to get a fraction.', '两行相同，相减等于 0。试着把两行移动不同的位数。')
  };

  const fractions = [[4, 11], [11, 30], [1, 7], [1, 8]].map(([n, d]) => ({
    n, d, decimal: divide(n, d)
  }));
  const canvas = $('#rd-path');
  const brush = canvas.getContext('2d');
  const wheel = $('#rd-wheel');
  const nodes = $('#rd-nodes');
  let fraction = fractions[0];
  let loopIndex = 0;
  let playing = !motion.matches;
  let compactMode = true;
  let inView = false;
  let timer;
  let frame;
  let edgeStart = 0;
  let layout = [];
  let edges = [];
  let edgeLabels = [];
  let nodeButtons = [];
  let tapeDigits = [];

  function pointsFor({ steps, repeat }) {
    if (!repeat) return [[.12, .69], [.37, .75], [.63, .75], [.88, .69]];
    if (steps.length === 2) return [[.20, .50], [.80, .50]];
    return Array.from({ length: steps.length }, (_, index) => {
      const angle = (index / steps.length - 1 / 3) * 2 * Math.PI;
      return [.5 + .34 * Math.cos(angle), .5 + .34 * Math.sin(angle)];
    });
  }

  function edgeFor(decimal, index) {
    const a = layout[index];
    const nextIndex = index + 1 === layout.length ? decimal.start : index + 1;
    const b = layout[nextIndex];
    if (nextIndex === index) return [a, [.99, .03], [.98, .98], b];
    if (decimal.repeat && layout.length === 2) {
      const height = index === 0 ? .02 : .98;
      return [a, [.36, height], [.64, height], b];
    }
    const outer = decimal.repeat.length > 2 ? 1.34 : 1;
    const control = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2].map(v => .5 + outer * (v - .5));
    return [a, control, control, b];
  }

  function pointOn(path, t, width, height) {
    const u = 1 - t;
    const weights = [u ** 3, 3 * u * u * t, 3 * u * t * t, t ** 3];
    return [0, 1].map(axis => path.reduce((sum, point, index) => sum + point[axis] * weights[index], 0) * (axis ? height : width));
  }

  function drawWheel(now, animate = true) {
    if (!brush) return;
    const width = wheel.clientWidth;
    const height = wheel.clientHeight;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    if (!width || !height) return;
    if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    }
    brush.setTransform(ratio, 0, 0, ratio, 0, 0);
    brush.clearRect(0, 0, width, height);
    brush.lineCap = 'round';
    edges.forEach((path, index) => {
      const [a, c, d, b] = path.map(([x, y]) => [x * width, y * height]);
      const active = index === loopIndex;
      const stroke = active ? '#a8f4dd' : '#a492dc';
      brush.strokeStyle = stroke;
      brush.lineWidth = active ? 2.6 : 1.4;
      brush.setLineDash(active ? [] : [4, 5]);
      brush.beginPath();
      brush.moveTo(...a);
      brush.bezierCurveTo(...c, ...d, ...b);
      brush.stroke();
      const [x, y] = pointOn(path, .74, width, height);
      const [p, q] = pointOn(path, .71, width, height);
      const direction = Math.atan2(y - q, x - p);
      brush.setLineDash([]);
      brush.fillStyle = stroke;
      brush.beginPath();
      brush.moveTo(x, y);
      for (const offset of [-.52, .52]) {
        brush.lineTo(x - 9 * Math.cos(direction + offset), y - 9 * Math.sin(direction + offset));
      }
      brush.closePath();
      brush.fill();
    });
    const active = edges[loopIndex];
    if (!animate || !active || motion.matches || !inView || document.hidden) return;
    const t = Math.max(0, Math.min(1, (now - edgeStart) / 820));
    const eased = .5 - Math.cos(Math.PI * t) / 2;
    for (let i = 6; i > 0; i--) {
      if (eased < i * .016) continue;
      const [tailX, tailY] = pointOn(active, eased - i * .016, width, height);
      brush.fillStyle = `rgba(168, 244, 221, ${.5 - i * .06})`;
      brush.beginPath();
      brush.arc(tailX, tailY, 5 - i * .45, 0, 2 * Math.PI);
      brush.fill();
    }
    const [x, y] = pointOn(active, eased, width, height);
    brush.fillStyle = '#effff8';
    brush.shadowBlur = 18;
    brush.shadowColor = '#a8f4dd';
    brush.beginPath();
    brush.arc(x, y, 5, 0, 2 * Math.PI);
    brush.fill();
    brush.shadowBlur = 0;
    if (t < 1) frame = requestAnimationFrame(drawWheel);
  }

  function paintWheel(animate = false) {
    cancelAnimationFrame(frame);
    const now = performance.now();
    if (animate) edgeStart = now;
    drawWheel(now, animate);
  }

  function loopLabel({ repeat, start }) {
    if (!repeat) return strings.finite;
    if (start) return pair('Repeat starts later', '先有不循环的数字');
    return pair(repeat.length + '-digit loop', repeat.length + ' 位循环');
  }

  function nodeLabel(value, returns) {
    return returns ? pair('Remainder ' + value + ', start of the loop', '余数 ' + value + '，循环起点')
      : pair('Remainder ' + value, '余数 ' + value);
  }

  function stepDetail({ d, decimal }, index) {
    const step = decimal.steps[index];
    if (!step) return strings.zero;
    const { remainder, digit, next } = step;
    if (!next) return pair('Write ' + digit + '. The remainder is 0, so the decimal ends.',
      '写下 ' + digit + '。余数为 0，小数到这里结束。');
    if (index === decimal.steps.length - 1) return pair('Write ' + digit + '. Remainder ' + next + ' returns, so the digits repeat.',
      '写下 ' + digit + '。余数 ' + next + ' 再次出现，数字开始重复。');
    return pair('Multiply ' + remainder + ' by 10. Divide by ' + d + ', write ' + digit + ', and carry remainder ' + next + '.',
      '把 ' + remainder + ' 乘 10，再除以 ' + d + '。写下 ' + digit + '，带着余数 ' + next + ' 继续。');
  }

  function equationFor({ d, decimal }, index) {
    const step = decimal.steps[index];
    if (!step) return { display: pair('Remainder = 0', '余数 = 0'), spoken: pair('The remainder equals zero.', '余数等于零。') };
    const { remainder, digit, next } = step;
    return {
      display: `${10 * remainder} = ${digit} × ${d} + ${next}`,
      spoken: pair(`${10 * remainder} equals ${digit} times ${d} plus ${next}.`, `${10 * remainder} 等于 ${digit} 乘 ${d} 加 ${next}。`)
    };
  }

  function notationMessage(decimal, withBar) {
    const label = !decimal.repeat ? strings.finite : withBar ? strings.bar : strings.expansion;
    return pair(label.en + '. ' + describeDecimal(decimal).en + '.',
      label.zh + '。' + describeDecimal(decimal).zh + '。');
  }

  function renderNotation() {
    const { decimal } = fraction;
    const label = !decimal.repeat ? strings.finite : compactMode ? strings.bar : strings.expansion;
    const notation = $('#rd-notation');
    notation.innerHTML = L(label) + ' <span class="rd-math">' +
      (compactMode ? compact(decimal) : expanded(decimal)) + '</span>';
    setReading(notation, notationMessage(decimal, compactMode));
    $('#rd-notation-toggle').hidden = !decimal.repeat;
    write('#rd-notation-toggle', compactMode ? strings.showDigits : strings.showBar);
  }

  function renderTrail() {
    nodeButtons.forEach((button, index) => {
      if (index === loopIndex) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
      button.setAttribute('aria-label', L(nodeLabel(button.textContent, button.hasAttribute('data-start'))));
    });
    edgeLabels.forEach((label, index) => label.classList.toggle('on', index === loopIndex));
    const repeating = fraction.decimal.repeat;
    tapeDigits.forEach((digit, index) => {
      const source = index >= fraction.decimal.start && repeating
        ? fraction.decimal.start + (index - fraction.decimal.start) % repeating.length : index;
      digit.classList.toggle('on', source === loopIndex);
    });
    write('#rd-cycle-label', loopLabel(fraction.decimal));
    const equation = equationFor(fraction, loopIndex);
    write('#rd-division-equation', equation.display);
    setReading($('#rd-division-equation'), equation.spoken);
    write('#rd-division-detail', stepDetail(fraction, loopIndex));
    write('#rd-play', playing ? strings.pause : strings.play);
    $('#rd-step').disabled = loopIndex >= fraction.decimal.steps.length;
    renderNotation();
  }

  function scheduleLoop() {
    clearTimeout(timer);
    if (playing && inView && !document.hidden) timer = setTimeout(advance, 1450);
  }

  function setStep(index, animate = true, announce = false) {
    loopIndex = index;
    if (loopIndex >= fraction.decimal.steps.length) playing = false;
    renderTrail();
    paintWheel(animate);
    scheduleLoop();
    if (announce) write('#rd-trail-status', stepDetail(fraction, loopIndex));
  }

  function advance(announce = false) {
    const { steps, repeat, start } = fraction.decimal;
    const next = loopIndex + 1;
    setStep(next === steps.length && repeat ? start : next, true, announce);
  }

  function setFraction(index) {
    fraction = fractions[index];
    const { n, d, decimal } = fraction;
    layout = pointsFor(decimal);
    edges = decimal.steps.map((_, step) => edgeFor(decimal, step));
    const labels = $('#rd-edge-labels');
    labels.replaceChildren();
    edgeLabels = edges.map((path, index) => {
      const [x, y] = pointOn(path, .45, 100, 100);
      const badge = document.createElement('span');
      badge.textContent = decimal.steps[index].digit;
      badge.style.left = x + '%';
      badge.style.top = y + '%';
      labels.append(badge);
      return badge;
    });
    wheel.classList.toggle('rd-ends', !decimal.repeat);
    write('#rd-division', n + ' ÷ ' + d);
    setReading($('#rd-division'), pair(`${n} divided by ${d}`, `${n} 除以 ${d}`));
    nodes.replaceChildren();
    nodeButtons = layout.map(([x, y], step) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = decimal.steps[step]?.remainder ?? 0;
      button.style.left = 100 * x + '%';
      button.style.top = 100 * y + '%';
      if (decimal.repeat && step === decimal.start) button.dataset.start = '';
      button.addEventListener('click', () => { playing = false; setStep(step, true, true); });
      nodes.append(button);
      return button;
    });
    const tape = $('#rd-tape');
    tape.replaceChildren(document.createTextNode(decimal.whole + '.'));
    tapeDigits = [];
    function addDigits(text, repeat = false) {
      if (!text) return;
      const group = document.createElement('span');
      if (repeat) group.className = 'rd-tape-group';
      for (const char of text) {
        const digit = document.createElement('span');
        digit.className = 'rd-tape-digit';
        digit.textContent = char;
        tapeDigits.push(digit);
        group.append(digit);
      }
      tape.append(group);
    }
    addDigits(decimal.prefix);
    if (decimal.repeat) {
      const repeats = Math.floor((12 - decimal.prefix.length) / decimal.repeat.length);
      for (let copy = 0; copy < repeats; copy++) addDigits(decimal.repeat, true);
      tape.append(document.createTextNode('…'));
    }
    $$('[data-rd-fraction]').forEach(button => button.setAttribute('aria-pressed', +button.dataset.rdFraction === index));
    setStep(0);
  }

  $('#rd-play').addEventListener('click', () => {
    playing = !playing;
    if (playing && loopIndex >= fraction.decimal.steps.length) setStep(0, !motion.matches);
    else {
      renderTrail();
      paintWheel(playing);
      scheduleLoop();
    }
  });
  $('#rd-step').addEventListener('click', () => { playing = false; advance(true); });
  $('#rd-reset').addEventListener('click', () => { playing = false; setStep(0, true, true); });
  $('#rd-notation-toggle').addEventListener('click', () => { compactMode = !compactMode; renderNotation(); });
  $('#rd-listen-loop').addEventListener('click', () => {
    playing = false;
    renderTrail();
    paintWheel();
    scheduleLoop();
    Lab.speak(L(trailNarration(fraction, loopIndex, compactMode)));
  });
  function trailNarration(example, index, withBar) {
    return narration([loopLabel(example.decimal), equationFor(example, index).spoken, stepDetail(example, index), notationMessage(example.decimal, withBar)]);
  }
  $$('[data-rd-fraction]').forEach(button => button.addEventListener('click', () => {
    setFraction(+button.dataset.rdFraction);
  }));
  new ResizeObserver(() => paintWheel()).observe(wheel);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    paintWheel(inView && playing);
    scheduleLoop();
  }, { threshold: .25 }).observe(wheel);
  document.addEventListener('visibilitychange', () => { paintWheel(!document.hidden && playing); scheduleLoop(); });
  motion.addEventListener('change', () => {
    if (motion.matches) playing = false;
    renderTrail();
    paintWheel();
    scheduleLoop();
  });

  const examples = [[4, 11], [11, 30], [113, 110]].map(([n, d]) => ({
    n, d, decimal: divide(n, d)
  }));
  const stripRows = ['#rd-top-strip', '#rd-bottom-strip'].map(id => ({ run: $(id + ' .rd-strip-run'), cells: [] }));
  const sliders = [$('#rd-upper'), $('#rd-lower')];
  let chosen = 0;
  let subtracted = false;
  const factor = shift => 10 ** shift;
  const xTerm = multiple => (multiple === 1 ? '' : String(multiple).replace('-', '−')) + 'x';
  const spokenX = multiple => pair(`${multiple} times x`, `${multiple} 乘 x`);
  const digitAt = (decimal, index) => index < decimal.prefix.length ? decimal.prefix[index]
    : decimal.repeat[(index - decimal.prefix.length) % decimal.repeat.length];

  function greatestDivisor(a, b) {
    while (b) [a, b] = [b, a % b];
    return Math.abs(a);
  }

  function benchState(example, upper, lower) {
    const { n, d } = example;
    const top = factor(upper);
    const bottom = factor(lower);
    const multiple = top - bottom;
    const difference = divide(multiple * n, d);
    const match = !difference.repeat && !difference.prefix;
    const divisor = match && multiple ? greatestDivisor(difference.whole, multiple) : 0;
    return {
      top, bottom, multiple, difference, match,
      alignment: !multiple ? strings.same : match ? strings.match : difference.repeat ? strings.unequal : strings.partial,
      simplified: divisor ? difference.whole / divisor + '/' + Math.abs(multiple) / divisor : '',
      upperDecimal: divide(top * n, d),
      lowerDecimal: divide(bottom * n, d)
    };
  }

  function solutionFor(example, state) {
    const { multiple, difference, simplified } = state;
    const raw = difference.whole + '/' + Math.abs(multiple);
    const solution = 'x = ' + raw + (raw === simplified ? '' : ' = ' + simplified);
    const { n, d, decimal } = example;
    const reading = describeDecimal(decimal);
    const [num, den] = raw.split('/');
    const spoken = pair(`Divide both sides by ${multiple}. x equals ${num} over ${den}${raw === simplified ? '.' : `, or ${n} over ${d}.`}`,
      `等式两边除以 ${multiple}，x 等于 ${den} 分之 ${num}${raw === simplified ? '。' : `，约分后是 ${d} 分之 ${n}。`}`);
    const proof = pair(`Check by dividing ${n} by ${d}. You get ${expanded(decimal)} again.`, `用 ${n} 除以 ${d} 验算，又得到 ${expanded(decimal)}。`);
    const proofRead = pair(`Check by dividing ${n} by ${d}. You get ${reading.en} again.`, `用 ${n} 除以 ${d} 验算，又得到${reading.zh}。`);
    return { solution, spoken, proof, proofRead };
  }

  function benchSpeech(state, after, example) {
    const upper = describeDecimal(state.upperDecimal);
    const lower = describeDecimal(state.lowerDecimal);
    const diff = describeDecimal(state.difference);
    const top = spokenX(state.top);
    const bottom = spokenX(state.bottom);
    const rows = pair(`Top row. ${top.en} equals ${upper.en}. Bottom row. ${bottom.en} equals ${lower.en}.`,
      `上行。${top.zh} 等于${upper.zh}。下行。${bottom.zh} 等于${lower.zh}。`);
    const alignment = !after ? state.alignment : !state.multiple ? strings.noDifference : state.match ? strings.cancelled : state.alignment;
    const expression = `${xTerm(state.top)} − ${xTerm(state.bottom)}`;
    const coefficient = spokenX(state.multiple);
    const equation = after
      ? pair(`${top.en} minus ${bottom.en} equals ${state.multiple ? coefficient.en + ', which equals ' : ''}${diff.en}.`,
        `${top.zh} 减去 ${bottom.zh}，等于${state.multiple ? coefficient.zh + '，也等于' : ''}${diff.zh}。`)
      : pair(`${top.en} minus ${bottom.en}.`, `${top.zh} 减去 ${bottom.zh}。`);
    const solved = after && state.simplified ? solutionFor(example, state) : null;
    const lines = [rows, alignment, equation];
    if (solved) lines.push(solved.spoken, solved.proofRead);
    return { rows, alignment, expression, equation, solved, lines };
  }

  function shiftValue(shift) {
    return pair(shift + (shift === 1 ? ' place' : ' places') + ' · ×' + factor(shift),
      shift + ' 位 · ×' + factor(shift));
  }

  function renderBench() {
    const example = examples[chosen];
    const shifts = sliders.map(slider => +slider.value);
    const state = benchState(example, ...shifts);
    const { multiple, difference, match } = state;
    const board = $('#rd-strips');
    board.toggleAttribute('data-match', match && multiple !== 0);
    board.toggleAttribute('data-cancel', match && multiple !== 0 && subtracted);
    const variable = $('#rd-x');
    variable.innerHTML = 'x = ' + compact(example.decimal);
    const description = describeDecimal(example.decimal);
    setReading(variable, pair('x equals ' + description.en + '.', 'x 等于' + description.zh + '。'));
    for (const [row, strip] of stripRows.entries()) {
      const shift = shifts[row];
      const firstNonzero = strip.cells.findIndex(cell => cell.textContent !== '0');
      const firstVisible = firstNonzero < 0 ? shift : Math.min(shift, firstNonzero);
      strip.run.style.setProperty('--rd-shift', shift);
      strip.cells.forEach((cell, index) => {
        cell.classList.toggle('is-tail', index > shift);
        cell.classList.toggle('is-hidden', index < firstVisible || index > shift + 6);
      });
      write(row === 0 ? '#rd-top-factor' : '#rd-bottom-factor', xTerm(factor(shift)));
      write(row === 0 ? '#rd-upper-value' : '#rd-lower-value', shiftValue(shift));
      sliders[row].setAttribute('aria-valuetext', L(shiftValue(shift)));
    }
    const { rows, alignment: message, expression, equation, solved } = benchSpeech(state, subtracted, example);
    write('#rd-strip-description', rows);
    write('#rd-alignment', message);
    const subtraction = $('#rd-subtraction');
    subtraction.innerHTML = subtracted ? expression + ' = ' + (multiple ? xTerm(multiple) + ' = ' : '') + compact(difference) : expression;
    setReading(subtraction, equation);
    write('#rd-solution', solved?.solution || '');
    write('#rd-proof', solved?.proof || '');
    setReading($('#rd-solution'), solved?.spoken);
    setReading($('#rd-proof'), solved?.proofRead);
    write('#rd-subtract', subtracted ? strings.undo : strings.subtract);
    $$('[data-rd-example]').forEach(button => {
      const index = +button.dataset.rdExample;
      button.setAttribute('aria-pressed', index === chosen);
      button.setAttribute('aria-label', L(describeDecimal(examples[index].decimal)));
    });
  }

  function setExample(index) {
    chosen = index;
    const { decimal } = examples[index];
    sliders[0].value = decimal.prefix.length + decimal.repeat.length;
    sliders[1].value = decimal.prefix.length;
    subtracted = false;
    for (const strip of stripRows) {
      strip.run.replaceChildren();
      strip.cells = Array.from({ length: 11 }, (_, index) => {
        const cell = document.createElement('span');
        cell.className = 'rd-strip-digit';
        cell.classList.toggle('is-repeat', index > decimal.prefix.length);
        cell.textContent = index ? digitAt(decimal, index - 1) : decimal.whole;
        strip.run.append(cell);
        return cell;
      });
    }
    renderBench();
  }

  sliders.forEach(slider => slider.addEventListener('input', renderBench));
  $$('[data-rd-example]').forEach(button => button.addEventListener('click', () => setExample(+button.dataset.rdExample)));
  $('#rd-match').addEventListener('click', () => {
    const { prefix, repeat } = examples[chosen].decimal;
    sliders[0].value = prefix.length + repeat.length;
    sliders[1].value = prefix.length;
    subtracted = false;
    renderBench();
  });
  $('#rd-subtract').addEventListener('click', () => { subtracted = !subtracted; renderBench(); });
  $('#rd-listen-bench').addEventListener('click', () => {
    const example = examples[chosen];
    Lab.speak(L(narration(benchSpeech(benchState(example, ...sliders.map(slider => +slider.value)), subtracted, example).lines)));
  });

  const clock = $('#rd-clock');
  const blocksInput = $('#rd-blocks');
  const precisionInput = $('#rd-precision');

  function timeState(blocks, places) {
    const exact = blocks === 3 ? '1' : `${blocks}/3`;
    const scale = factor(places);
    const roundedBlock = Math.round(scale / 3);
    const blockText = (roundedBlock / scale).toFixed(places);
    const total = (blocks * roundedBlock / scale).toFixed(places);
    const seconds = 1200 * blocks * (scale - 3 * roundedBlock) / scale;
    const exactWords = [pair('one third of an hour', '三分之一小时'), pair('two thirds of an hour', '三分之二小时'), pair('one hour', '一小时')][blocks - 1];
    return {
      blocksValue: pair(`${blocks} of 3`, `已选 ${blocks} 段，共 3 段`),
      placesValue: pair(`${places} ${places === 1 ? 'place' : 'places'}`, `${places} 位`),
      exactText: pair(`Exact total · ${blocks * 20} min = ${exact} h`, `精确值 · ${blocks * 20} 分钟 = ${exact} 小时`),
      exactRead: pair(`Exact total. ${blocks * 20} minutes equals ${exactWords.en}.`, `精确值。${blocks * 20} 分钟等于${exactWords.zh}。`),
      rounded: pair(`Rounded first · ${blocks} × ${blockText} h = ${total} h`, `先取近似值 · ${blocks} × ${blockText} 小时 = ${total} 小时`),
      roundedRead: pair(`Rounded first. ${blocks} times ${blockText} hours equals ${total} hours.`, `先取近似值。${blocks} 乘 ${blockText} 小时，等于 ${total} 小时。`),
      gap: pair(`${seconds} ${seconds === 1 ? 'second' : 'seconds'} short of the exact time.`, `比精确时间少 ${seconds} 秒。`)
    };
  }

  function renderTime() {
    const blocks = +blocksInput.value;
    const state = timeState(blocks, +precisionInput.value);
    clock.style.setProperty('--rd-turn', `${blocks / 3}turn`);
    write('#rd-blocks-value', state.blocksValue);
    write('#rd-precision-value', state.placesValue);
    blocksInput.setAttribute('aria-valuetext', L(state.blocksValue));
    precisionInput.setAttribute('aria-valuetext', L(state.placesValue));
    write('#rd-time-exact', state.exactText);
    write('#rd-time-rounded', state.rounded);
    write('#rd-time-gap', state.gap);
    setReading($('#rd-time-exact'), state.exactRead);
    setReading($('#rd-time-rounded'), state.roundedRead);
  }

  const timeSpeech = state => narration([state.exactRead, state.roundedRead, state.gap]);
  [blocksInput, precisionInput].forEach(input => input.addEventListener('input', renderTime));
  $('#rd-listen-time').addEventListener('click', () => Lab.speak(L(timeSpeech(timeState(+blocksInput.value, +precisionInput.value)))));
  const clockEntrance = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    clock.classList.add('rd-in-view');
    clockEntrance.disconnect();
  }, { threshold: .5 });
  clockEntrance.observe(clock);

  const quiz = [
    {
      q: pair('In 0.36666…, which digits go under the repeat bar?', '写 0.36666… 时，循环节横线应该标在哪些数字上方？'),
      options: [pair('Only the 6', '只标 6'), pair('The 3 and 6', '标 3 和 6'), pair('Only the 3', '只标 3')],
      answer: 0,
      explain: pair('The 3 appears once. The shortest block that repeats forever is the single digit 6.', '3 只出现一次。不断重复的最短一组数字只有 6。')
    }, {
      q: pair('In 4 ÷ 11, the remainders go 4 → 7 → 4. What happens next?', '计算 4 ÷ 11 时，余数依次是 4 → 7 → 4。接下来会怎样？'),
      options: [pair('The remainder 4 produces the same next digit and remainder as before.', '余数 4 得到的下一位数字和下一个余数都和上次相同。'),
        pair('The next digit is 4 because that is the remainder.', '下一位数字是 4，因为余数是 4。'),
        pair('The division stops because a remainder returned.', '余数重复了，除法就结束。')],
      answer: 0,
      explain: pair('Carrying down another zero gives 40 again. Dividing by 11 produces the digit 3 and remainder 7.', '把 4 乘 10，又得到 40。40 除以 11，商 3，余 7。')
    }, {
      q: pair('Which event makes the decimal expansion stop?', '发生什么情况时，小数就结束了？'),
      options: [pair('The remainder becomes zero.', '余数变成 0。'), pair('A quotient digit is zero.', '商的某一位是 0。'),
        pair('A nonzero remainder comes back.', '一个非零余数再次出现。')],
      answer: 0,
      explain: pair('When the remainder is zero, there’s nothing left to divide. A zero digit alone can occur within a repeat.', '余数为 0，说明已经除尽。商里出现 0 时，后面还可能有别的数字。')
    }, {
      q: pair('Let x = 0.272727…. Which pair has matching digits immediately after the point?', '设 x = 0.272727…。哪一对数的小数部分完全相同？'),
      options: ['100x, x', '10x, x', '100x, 10x'],
      answer: 0,
      explain: pair('The block has two digits. Multiplying by 100 gives 27.272727…, whose tail matches x.', '循环节有两位。乘 100 得到 27.272727…，小数部分与 x 相同。')
    }, {
      q: pair('Let x = 0.366666…. What is 100x − 10x?', '设 x = 0.366666…。100x − 10x 等于多少？'),
      options: ['33', '36.3', '36'],
      answer: 0,
      explain: pair('Subtract 3.666… from 36.666…. The tails match, so the difference is 36 − 3 = 33.', '用 36.666… 减去 3.666…。小数部分相同，所以只剩 36 − 3 = 33。')
    }, {
      q: pair('From 99x = 36, what is x in simplest form?', '由 99x = 36 得到的 x，化成最简分数是多少？'),
      options: ['4/11', '36/100', '11/4'],
      answer: 0,
      explain: pair('Divide both sides by 99. Then divide the numerator and denominator of 36/99 by 9.', '等式两边除以 99，再把 36/99 的分子和分母同时除以 9。')
    }, {
      q: pair('Which decimal verifies that 11/30 is the delayed-repeat example?', '用除法验算 11/30，应该得到哪个小数？'),
      options: ['0.36666…', '0.363636…', '0.336666…'],
      answer: 0,
      explain: pair('110 divided by 30 gives 3 with remainder 20. Next, 200 gives 6 and remainder 20 again.', '110 除以 30，商 3，余 20。接着 200 除以 30，商 6，余数又是 20。')
    }, {
      q: pair('One third of an hour is 20 minutes. Which decimal gives that time exactly?', '三分之一小时是 20 分钟。下面哪个小数能准确表示这段时间？'),
      options: [pair('0.333… hours, with the 3s continuing forever', '0.333… 小时，3 一直重复'),
        pair('0.33 hours', '0.33 小时'), pair('0.3 hours', '0.3 小时')],
      answer: 0,
      explain: pair('One divided by three gives an endless string of 3s. Stopping at two digits gives only an approximation.', '1 除以 3，得到无穷多个 3。只保留两位小数，得到的是近似值。')
    }, {
      q: pair('Which of these numbers is irrational?', '下面哪个数是无理数？'),
      options: [pair('π, whose digits never settle into a repeating block', 'π，它的小数部分不会进入循环'),
        pair('0.125, which terminates', '0.125，它是有限小数'), pair('0.121212…, which repeats', '0.121212…，它是循环小数')],
      answer: 0,
      explain: pair('The decimal for π never ends or repeats. Both terminating and repeating decimals can be written as fractions.', 'π 的小数既不终止，也不循环。有限小数和循环小数都能写成分数。')
    }
  ];

  const imageLabels = $$('img[data-rd-alt-zh]').map(image => [image, pair(image.alt, image.dataset.rdAltZh)]);
  const formulas = $$('[data-rd-read-en]').map(element => [element, pair(element.dataset.rdReadEn, element.dataset.rdReadZh)]);
  const quizHost = $('#rd-quiz');
  Lab.quiz(quizHost, quiz, { count: quiz.length });
  const feedback = $('.feedback', quizHost);
  const explanation = $('.explain', quizHost);
  const question = $('.qtext', quizHost);
  explanation.id = 'rd-quiz-explanation';
  feedback.tabIndex = question.tabIndex = -1;
  feedback.setAttribute('aria-describedby', explanation.id);
  function readQuizFeedback() {
    // The shared quiz reuses these containers when it changes question or language.
    const text = feedback.textContent.replace(/^[✅❌]\s*/u, '');
    setReading(feedback, pair(text, text));
    const result = question.querySelector(':scope > span[data-noread]');
    if (result) {
      const score = result.textContent.replace(/^🎉\s*/u, '');
      setReading(question, pair(score, score));
    } else {
      delete question.dataset.readPara;
      question.removeAttribute('aria-label');
    }
  }
  quizHost.addEventListener('click', event => {
    if (event.target.closest('.opt')) {
      readQuizFeedback();
      feedback.focus();
    }
    if (event.target.closest('.qnext')) {
      readQuizFeedback();
      question.focus();
    }
  });

  if (Lab.collectAll) {
    const words = [...Object.values(strings)];
    for (const example of fractions) {
      const { n, d, decimal } = example;
      words.push(pair(`${n} divided by ${d}`, `${n} 除以 ${d}`), pair(`${n} over ${d}`, `${d} 分之 ${n}`));
      words.push(loopLabel(decimal), notationMessage(decimal, true), notationMessage(decimal, false));
      const states = decimal.repeat ? decimal.steps.length : decimal.steps.length + 1;
      for (let index = 0; index < states; index++) {
        words.push(nodeLabel(decimal.steps[index]?.remainder ?? 0, decimal.repeat && index === decimal.start),
          stepDetail(example, index), equationFor(example, index).spoken, trailNarration(example, index, true));
        if (decimal.repeat) words.push(trailNarration(example, index, false));
      }
    }
    for (let shift = 0; shift <= 4; shift++) words.push(shiftValue(shift));
    for (const example of examples) {
      const description = describeDecimal(example.decimal);
      words.push(description, pair(`x equals ${description.en}.`, `x 等于${description.zh}。`));
      for (let top = 0; top <= 4; top++) {
        for (let bottom = 0; bottom <= 4; bottom++) {
          const state = benchState(example, top, bottom);
          for (const after of [false, true]) {
            const { lines } = benchSpeech(state, after, example);
            words.push(...lines, narration(lines));
          }
        }
      }
    }
    for (let blocks = 1; blocks <= 3; blocks++) {
      for (let places = 1; places <= 3; places++) {
        const state = timeState(blocks, places);
        words.push(state.blocksValue, state.placesValue, state.exactRead, state.roundedRead, state.gap, timeSpeech(state));
      }
    }
    const { right, wrong, nextQ, again, q, done } = Lab.UI;
    const quizClip = message => pair(message.en.replace(/^[✅❌🎉]\s*/u, ''), message.zh.replace(/^[✅❌🎉]\s*/u, ''));
    const quizText = value => typeof value === 'string' ? pair(value, value) : value;
    words.push(quizClip(right), nextQ, again);
    for (const item of quiz) {
      const answer = quizText(item.options[item.answer]);
      words.push(item.q, ...item.options.map(quizText), item.explain, quizClip(pair(wrong.en + answer.en, wrong.zh + answer.zh)));
    }
    for (let index = 0; index <= quiz.length; index++) {
      words.push(quizClip(pair(done.en.replace('{s}', index).replace('{t}', quiz.length), done.zh.replace('{s}', index).replace('{t}', quiz.length))));
      if (index) words.push(pair(q.en.replace('{n}', index).replace('{t}', quiz.length), q.zh.replace('{n}', index).replace('{t}', quiz.length)));
    }
    // Shared block reading covers lesson prose; explicitly include controls and captions outside its block selector.
    for (const el of $$('button[data-zh], label > span[data-zh], summary[data-zh], .rd-choice > span[data-zh], .rd-credit [data-zh], .rd-links a, .rd-videos a')) {
      words.push(pair(el.dataset.en || el.textContent, el.dataset.zh));
    }
    words.push(...imageLabels.map(([, label]) => label), ...formulas.map(([, reading]) => reading));
    Lab.registerPool([...new Set(words.map(word => JSON.stringify(word)))].flatMap(word => {
      const { en, zh } = JSON.parse(word);
      return [[en, 'en'], [zh, 'zh']];
    }));
    Lab.registerPool(() => {
      const closed = $$('main details:not(.rd-quiz-wrap):not([open])');
      for (const item of closed) item.open = true;
      try { return [...Lab.blockTexts($('.rd-hero')), ...Lab.blockTexts($('main'))]; }
      finally { for (const item of closed) item.open = false; }
    });
  }

  // Use the same translations for visible text, audio and accessible descriptions.
  $$('[data-rd-fraction]').forEach((button, index) => {
    const { n, d } = fractions[index];
    button.dataset.rdEn = `${n} over ${d}`;
    button.dataset.rdZh = `${d} 分之 ${n}`;
  });
  setFraction(0);
  setExample(0);
  renderTime();
  Lab.onLang(() => {
    if (!Lab.topic) document.title = L(pair('Catch a Repeating Decimal · Genius Classroom', '把循环小数化成分数 · 天才课堂'));
    write('#rd-trail-status', '');
    renderTrail();
    renderBench();
    renderTime();
    readQuizFeedback();
    for (const [image, label] of imageLabels) image.alt = L(label);
    for (const [element, reading] of formulas) setReading(element, reading);
    const { n, d } = fraction;
    setReading($('#rd-division'), pair(`${n} divided by ${d}`, `${n} 除以 ${d}`));
    $$('[data-rd-fraction]').forEach(button => button.setAttribute('aria-label', L(pair(button.dataset.rdEn, button.dataset.rdZh))));
  });
})();
