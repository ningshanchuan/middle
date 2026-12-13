(() => {
  'use strict';

  const $ = Lab.$;
  const L = Lab.L;
  const bilingual = (en, zh) => ({ en, zh });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = t => t * t * (3 - 2 * t);
  const segment = (p, start, end) => ease(clamp((p - start) / (end - start), 0, 1));
  const put = (el, text) => { if (el.textContent !== text) el.textContent = text; };
  const attr = (el, attrs) => { for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value); };

  function sayMath(text, lang) {
    const zh = lang === 'zh';
    return text.trim()
      .replace(/(?<![√\d])(\d+)\/(\d+)/g, (_, a, b) => zh ? `${b}分之${a}` : `${a} over ${b}`)
      .replace(/(\d*)√(\d+)/g, (_, coefficient, root) => zh
        ? `${coefficient ? `${coefficient}乘` : ''}根号${root}`
        : `${coefficient ? `${coefficient} times ` : ''}the square root of ${root}`)
      .replace(/(\d) m\b/g, zh ? '$1 米' : '$1 meters')
      .replace(/(\d+)%/g, zh ? '百分之$1' : '$1 percent')
      .replace(/²/g, zh ? '的平方' : ' squared')
      .replace(/(^|[=(+×÷≈<,.:]\s*)−/g, zh ? '$1负' : '$1negative ')
      .replace(/[+×÷=≈/−<]/g, sign => (zh
        ? { '+': '加', '×': '乘', '÷': '除以', '=': '等于', '≈': '约等于', '/': '除以', '−': '减', '<': '小于' }
        : { '+': ' plus ', '×': ' times ', '÷': ' divided by ', '=': ' equals ', '≈': ' is about ', '/': ' over ', '−': ' minus ', '<': ' less than ' })[sign])
      .replace(/[()]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }

  function readAs(el, spoken) {
    el.lang = Lab.lang;
    el.dataset.readPara = JSON.stringify(spoken ? [spoken] : []);
    return spoken;
  }

  const readMath = (el, text) => readAs(el, sayMath(text, Lab.lang));

  function formula(el, text) {
    put(el, text);
    return readMath(el, text);
  }

  const openings = [
    { label: bilingual('Same length, opposite directions', '长度相同，方向相反'), equation: '√2 + (−√2) = 0' },
    { label: bilingual('The two moves cancel', '两段位移恰好抵消'), equation: '√2 + (−√2) = 0' },
    { label: bilingual('Arrange the two segments as adjacent sides of the square', '把两段线摆成正方形的两条邻边'), equation: '√2 × √2 = 2' },
    { label: bilingual('Four triangles, each with area ½', '4 个三角形，面积各为 1/2'), equation: '√2 × √2 = 2' },
  ];
  const playText = {
    pause: bilingual('Pause', '暂停演示'),
    resume: bilingual('Resume', '继续演示'),
    replay: bilingual('Replay', '重播演示'),
    viewSum: bilingual('Show sum', '显示和'),
    viewArea: bilingual('Show area', '显示面积'),
  };

  function opening() {
    const art = $('#opening-art');
    const range = $('#opening-range');
    const progress = $('#opening-progress');
    const button = $('#opening-play');
    const a = $('#opening-a');
    const b = $('#opening-b');
    const labelA = $('#opening-label-a');
    const labelB = $('#opening-label-b');
    const axis = $('#opening-axis');
    const ring = $('#opening-ring');
    const square = $('#opening-square');
    const step = $('#opening-step');
    const equation = $('#opening-equation');
    const duration = 5600;
    let p = reduced.matches ? 1 : 0;
    let playing = !reduced.matches;
    let visible = true;
    let id = 0;
    let last = null;
    let shown = -1;

    function render() {
      const align = segment(p, .02, .34);
      const turning = segment(p, .51, .8);
      const fill = segment(p, .73, .93);
      const pulse = segment(p, .34, .46);
      const yA = mix(101, 191, turning);
      const xB = mix(282, 252, align);
      const yB = mix(132, 191, turning);
      attr(a, { transform: `translate(108 ${yA})` });
      attr(b, { transform: `translate(${xB} ${yB}) rotate(${mix(180, 270, turning)})` });
      attr(labelA, { x: 180, y: mix(79, 216, turning) });
      attr(labelB, { x: mix(xB - 72, 283, turning), y: mix(120, 123, turning) });
      put(labelB, p < .58 ? '−√2' : '√2');
      attr(axis, { opacity: 1 - turning });
      attr(ring, { r: 7 + pulse * 14, opacity: pulse * (1 - segment(p, .45, .56)) });
      attr(square, { opacity: fill });
      const percent = Math.round(p * 100);
      range.value = percent;
      if (progress.textContent !== `${percent}%` || progress.lang !== Lab.lang) formula(progress, `${percent}%`);
      const index = p < .34 ? 0 : p < .51 ? 1 : p < .81 ? 2 : 3;
      if (index !== shown) {
        shown = index;
        put(step, L(openings[index].label));
        formula(equation, openings[index].equation);
      }
      range.setAttribute('aria-valuetext', `${percent}% · ${L(openings[index].label)}`);
      const label = reduced.matches ? (p >= .55 ? playText.viewSum : playText.viewArea)
        : playing ? playText.pause : p >= 1 ? playText.replay : playText.resume;
      put(button, L(label));
    }

    function frame(time) {
      id = 0;
      if (last !== null) p = Math.min(1, p + Math.min(time - last, 48) / duration);
      last = time;
      if (p === 1) playing = false;
      render();
      schedule();
    }

    function schedule() {
      if (playing && visible && !document.hidden) {
        if (!id) id = requestAnimationFrame(frame);
      } else {
        cancelAnimationFrame(id);
        id = 0;
        last = null;
      }
    }

    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); }).observe(art);
    document.addEventListener('visibilitychange', schedule);
    button.addEventListener('click', () => {
      if (reduced.matches) {
        p = p >= .51 ? .4 : 1;
      } else {
        if (p >= 1) p = 0;
        playing = !playing;
      }
      render();
      schedule();
    });
    range.addEventListener('input', () => {
      playing = false;
      p = Number(range.value) / 100;
      render();
      schedule();
    });
    reduced.addEventListener('change', () => {
      if (reduced.matches) { playing = false; p = 1; render(); schedule(); }
    });
    Lab.onLang(() => { shown = -1; render(); });
    render();
    schedule();
  }

  // Each tile is (half-units / 2) times the square root of a square-free radicand.
  const tile = (half, root = 1) => ({ half, root, value: half * Math.sqrt(root) / 2 });
  const sums = [tile(-4, 2), tile(-2, 3), tile(-2, 2), tile(-2), tile(-1), tile(0), tile(1), tile(2), tile(2, 2), tile(2, 3), tile(4, 2)];
  const products = [tile(0), tile(1), tile(2), tile(2, 2), tile(2, 3), tile(4), tile(2, 6), tile(4, 2)];

  function coefficient(quarters) {
    if (quarters % 4 === 0) return String(quarters / 4);
    if (quarters % 2 === 0) return `${quarters / 2}/2`;
    return `${quarters}/4`;
  }

  function term(quarters, root) {
    if (!quarters) return '0';
    const sign = quarters < 0 ? '−' : '';
    const magnitude = Math.abs(quarters);
    if (root === 1) return sign + coefficient(magnitude);
    const radical = `√${root}`;
    if (magnitude === 4) return sign + radical;
    if (magnitude % 4 === 0) return `${sign}${magnitude / 4}${radical}`;
    if (magnitude % 2 === 0) return `${sign}${magnitude === 2 ? '' : magnitude / 2}${radical}/2`;
    return `${sign}${magnitude === 1 ? '' : magnitude}${radical}/4`;
  }

  const tileText = ({ half, root }) => term(2 * half, root);
  const kinds = { rational: bilingual('Rational', '有理数'), irrational: bilingual('Irrational', '无理数') };
  const approx = bilingual('about', '约为');

  function result(mode, a, b) {
    const value = mode === 'sum' ? a.value + b.value : a.value * b.value;
    let exact, rational;
    if (mode === 'sum') {
      if (a.root === b.root) {
        exact = term(2 * (a.half + b.half), a.root);
        rational = a.root === 1 || a.half + b.half === 0;
      } else if (!a.half || !b.half) {
        exact = tileText(a.half ? a : b);
        rational = (a.half ? a : b).root === 1;
      } else {
        exact = b.half < 0 ? `${tileText(a)} − ${tileText(tile(-b.half, b.root))}` : `${tileText(a)} + ${tileText(b)}`;
        rational = false;
      }
    } else {
      let root = a.root * b.root;
      let quarters = a.half * b.half;
      for (let n = 2; n * n <= root; n++) {
        while (root % (n * n) === 0) { root /= n * n; quarters *= n; }
      }
      exact = term(quarters, root);
      rational = !quarters || root === 1;
    }
    const operand = t => t.half < 0 || (mode === 'product' && t.half === 1) ? `(${tileText(t)})` : tileText(t);
    return {
      equation: `${mode === 'sum' ? tileText(a) : operand(a)} ${mode === 'sum' ? '+' : '×'} ${operand(b)} = ${exact}`,
      kind: rational ? kinds.rational : kinds.irrational,
      decimal: rational ? '' : value.toFixed(3).replace('-', '−'),
    };
  }

  const detailText = (out, lang) => out.kind[lang] + (out.decimal ? ` · ≈ ${out.decimal}` : '');
  const detailSpeech = (out, lang) => out.kind[lang] + (out.decimal ? `${lang === 'zh' ? '。' : '.'} ${approx[lang]} ${sayMath(out.decimal, lang)}` : '');

  function nearest(choices, value) {
    let best = 0;
    for (let i = 1; i < choices.length; i++) {
      if (Math.abs(choices[i].value - value) < Math.abs(choices[best].value - value)) best = i;
    }
    return best;
  }

  function trackPointer(handle, svg, listener) {
    let pointer = null;
    let offset;
    function localPoint(event) {
      const matrix = svg.getScreenCTM();
      return matrix && new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    }
    function move(event) {
      if (event.pointerId !== pointer) return;
      const point = localPoint(event);
      if (point) listener({ x: point.x - offset.x, y: point.y - offset.y });
    }
    handle.addEventListener('pointerdown', event => {
      if (pointer !== null || !event.isPrimary || event.button !== 0) return;
      const point = localPoint(event);
      const matrix = handle.transform.baseVal.consolidate()?.matrix;
      if (!point || !matrix) return;
      offset = { x: point.x - matrix.e, y: point.y - matrix.f };
      event.preventDefault();
      pointer = event.pointerId;
      handle.setPointerCapture(pointer);
    });
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', move);
    handle.addEventListener('lostpointercapture', () => { pointer = null; });
  }

  function lineArrow(x1, x2, y) {
    if (Math.abs(x1 - x2) < 1) return `M${x1 - 3} ${y}h6`;
    const back = Math.sign(x1 - x2) * Math.min(8, Math.abs(x1 - x2));
    return `M${x1} ${y}H${x2}m${back} -5 ${-back} 5 ${back} 5`;
  }

  function makeNumberLine(change) {
    const svg = $('#sum-art');
    const arrowA = $('#sum-arrow-a');
    const arrowB = $('#sum-arrow-b');
    const labelA = $('#sum-arrow-label-a');
    const labelB = $('#sum-arrow-label-b');
    const guideA = $('#sum-guide-a');
    const guideEnd = $('#sum-guide-end');
    const handleA = $('#sum-handle-a');
    const handleB = $('#sum-handle-b');
    const end = $('#sum-end');
    const xAt = number => 180 + 25 * number;
    trackPointer(handleA, svg, p => change(nearest(sums, (p.x - 180) / 25), null, true));
    trackPointer(handleB, svg, p => change(null, (p.x - 180) / 25, true));
    return (current, target) => {
      const a = xAt(current[0]), b = xAt(current[0] + current[1]);
      attr(arrowA, { d: lineArrow(180, a, 68) });
      attr(arrowB, { d: lineArrow(a, b, 124) });
      attr(guideA, { d: `M${a} 68V124` });
      attr(guideEnd, { d: `M${b} 124V176` });
      attr(end, { cx: b });
      attr(handleA, { transform: `translate(${a} 68)` });
      attr(handleB, { transform: `translate(${b} 124)` });
      attr(labelA, { x: (180 + a) / 2 });
      attr(labelB, { x: clamp((a + b) / 2, 34, 326) });
      put(labelA, tileText(target[0]));
      put(labelB, tileText(target[1]));
    };
  }

  function makeRectangle(change) {
    const svg = $('#product-art');
    const handle = $('#area-handle');
    const fill = $('#area-fill');
    const division = $('#area-division');
    const edgeA = $('#area-edge-a');
    const edgeB = $('#area-edge-b');
    const labelA = $('#area-width');
    const labelB = $('#area-height');
    trackPointer(handle, svg, p => change(nearest(products, (p.x - 80) / 56), nearest(products, (192 - p.y) / 56), true));
    return (current, target) => {
      const w = current[0] * 56, h = current[1] * 56, right = 80 + w, top = 192 - h;
      attr(fill, { y: top, width: w, height: h });
      attr(edgeA, { d: `M80 192H${right}` });
      attr(edgeB, { d: `M80 192V${top}` });
      attr(division, { d: `M80 ${top}H${right}V192` });
      attr(handle, { transform: `translate(${right} ${top})` });
      attr(labelA, { x: 80 + w / 2 });
      attr(labelB, { y: 198 - h / 2 });
      put(labelA, tileText(target[0]));
      put(labelB, tileText(target[1]));
    };
  }

  function workbench(mode, choices, indices, diagram) {
    const sliders = ['a', 'b'].map(key => $(`#${mode}-${key}`));
    const readouts = ['a', 'b'].map(key => $(`#${mode}-value-${key}`));
    const eq = $(`#${mode}-equation`);
    const detail = $(`#${mode}-detail`);
    let target = indices.map(i => choices[i]);
    let drawn = target.map(t => t.value);
    let id = 0;
    const draw = diagram((a, b, dragging) => {
      if (mode === 'sum' && a === null) b = nearest(choices, b - choices[indices[0]].value);
      change(a ?? indices[0], b ?? indices[1], dragging);
    });

    function renderText() {
      const out = result(mode, ...target);
      formula(eq, out.equation);
      put(detail, detailText(out, Lab.lang));
      readAs(detail, detailSpeech(out, Lab.lang));
      target.forEach((t, i) => {
        sliders[i].value = indices[i];
        const spoken = formula(readouts[i], tileText(t));
        sliders[i].setAttribute('aria-valuetext', spoken);
      });
    }

    function change(a, b, dragging = false) {
      if (indices[0] === a && indices[1] === b) return;
      indices = [a, b];
      target = indices.map(i => choices[i]);
      const end = target.map(t => t.value);
      renderText();
      cancelAnimationFrame(id);
      if (dragging || reduced.matches) {
        drawn = end;
        draw(drawn, target);
        return;
      }
      const start = drawn, since = performance.now();
      function animate(time) {
        const p = clamp((time - since) / 170, 0, 1);
        drawn = end.map((value, i) => mix(start[i], value, ease(p)));
        draw(drawn, target);
        if (p < 1 && !reduced.matches) id = requestAnimationFrame(animate);
        else if (p < 1) { drawn = end; draw(drawn, target); }
      }
      id = requestAnimationFrame(animate);
    }

    sliders[0].addEventListener('input', () => change(Number(sliders[0].value), indices[1]));
    sliders[1].addEventListener('input', () => change(indices[0], Number(sliders[1].value)));
    document.querySelectorAll(`[data-example^="${mode},"]`).forEach(button => {
      const [, a, b] = button.dataset.example.split(',');
      button.addEventListener('click', () => change(Number(a), Number(b)));
    });
    Lab.onLang(renderText);
    renderText();
    draw(drawn, target);
  }

  const proof = {
    add: {
      end: '√2 + 1/2',
      forward: { op: bilingual('Add 1/2', '加上 1/2'), equation: null, note: bilingual('A step of one half shifts √2 along the line. The new number is still irrational.', '在数轴上，把 √2 向右移半个单位。得到的数仍是无理数。') },
      backward: { op: bilingual('Subtract 1/2', '减去 1/2'), equation: '(√2 + 1/2) − 1/2 = √2', note: bilingual('Taking away one half gives √2 back. If the sum were rational, this subtraction would make √2 rational too.', '减去 1/2，就回到 √2。若原来的和是有理数，这次减法也会得到有理数，与 √2 是无理数矛盾。') },
    },
    scale: {
      end: '−2√2',
      forward: { op: bilingual('Multiply by −2', '乘 −2'), equation: '√2 × (−2) = −2√2', note: bilingual('The factor −2 doubles the distance from zero and flips the sign. The result is irrational.', '乘 −2，数到原点的距离变为原来的两倍，符号也相反。结果仍是无理数。') },
      backward: { op: bilingual('Divide by −2', '除以 −2'), equation: '(−2√2) ÷ (−2) = √2', note: bilingual('Dividing by −2 recovers √2. Dividing two rationals with a nonzero divisor would instead give a rational number.', '除以 −2，就回到 √2。若原来的积是有理数，除以非零有理数仍应得到有理数，产生矛盾。') },
    },
    zero: {
      end: '0',
      forward: { op: bilingual('Multiply by 0', '乘 0'), equation: '√2 × 0 = 0', note: bilingual('Multiplying by zero sends every input to zero. The result is rational.', '任何数乘 0 都得 0。这里的结果是有理数。') },
      backward: { op: bilingual('No way back', '无法倒推'), equation: '0 ÷ 0', note: bilingual('Zero divided by zero is undefined. A zero product cannot tell you which number you started with.', '0 除以 0 没有意义。只知道积为 0，无法倒推出原来的数。') },
    },
  };
  const proofText = {
    start: bilingual('Starting number', '起点'),
    end: bilingual('Result', '结果'),
    forward: bilingual('Run forward', '正向走'),
    backward: bilingual('Run backward', '反向走'),
  };

  function proofPlayer() {
    const toggle = $('#proof-toggle');
    const buttons = [...document.querySelectorAll('[data-proof]')];
    const flow = $('#proof-flow');
    const pulse = $('.rr-flow-pulse');
    const equation = $('#proof-equation');
    let mode = 'add';
    let back = false;
    let animation;
    function play() {
      animation?.cancel();
      if (!reduced.matches && flow.dataset.direction !== 'blocked') {
        animation = pulse.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(100%)' }],
          { duration: 700, easing: 'cubic-bezier(.26,.68,.33,1)' });
      }
    }
    function render() {
      const item = proof[mode];
      const step = back ? item.backward : item.forward;
      put($('#proof-start-label'), L(proofText.start));
      put($('#proof-end-label'), L(proofText.end));
      formula($('#proof-start'), '√2');
      formula($('#proof-end'), item.end);
      put($('#proof-operation'), L(step.op));
      formula(equation, step.equation ?? '');
      equation.hidden = step.equation === null;
      put($('#proof-note'), L(step.note));
      put(toggle, L(back ? proofText.forward : proofText.backward));
      flow.dataset.direction = back ? (mode === 'zero' ? 'blocked' : 'backward') : 'forward';
      buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.proof === mode)));
    }
    buttons.forEach(button => button.addEventListener('click', () => { mode = button.dataset.proof; back = false; render(); play(); }));
    toggle.addEventListener('click', () => { back = !back; render(); play(); });
    reduced.addEventListener('change', () => animation?.cancel());
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { observer.disconnect(); play(); }
    }, { threshold: .5 });
    Lab.onLang(render);
    observer.observe(flow);
  }

  function measurement(digits) {
    const length = Math.sqrt(2);
    const scale = 10 ** digits;
    const base = Math.floor(length * scale);
    const low = (base / scale).toFixed(digits);
    const high = ((base + 1) / scale).toFixed(digits);
    return { low, high, position: length * scale - base,
      rounded: `√2 ≈ ${length.toFixed(digits)}`, interval: `${low} < √2 < ${high}` };
  }

  function ruler() {
    const input = $('#ruler-digits');
    const value = $('#ruler-value');
    const mark = $('#ruler-mark');
    const label = $('#ruler-mark-label');
    function render() {
      const digits = Number(input.value);
      const { low, high, position, rounded, interval } = measurement(digits);
      put($('#ruler-low'), low);
      put($('#ruler-high'), high);
      const x = mix(203, 330, position);
      attr(mark, { transform: `translate(${x} 0)` });
      attr(label, { x });
      formula(value, input.value);
      formula($('#ruler-rounded'), rounded);
      formula($('#ruler-interval'), interval);
    }
    input.addEventListener('input', render);
    Lab.onLang(render);
  }

  const videoTitle = bilingual('Khan Academy: Sums and products of irrational numbers', '可汗学院：无理数的和与积（英语）');
  function videoPlayer() {
    const button = $('#video-play');
    const icon = $('.rr-film-icon');
    const close = $('#video-close');
    let iframe;
    button.addEventListener('click', () => {
      iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/16-GZWi66CI?autoplay=1&hl=${Lab.lang === 'zh' ? 'zh-CN' : 'en'}`;
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.title = L(videoTitle);
      $('#film').append(iframe);
      button.hidden = icon.hidden = true;
      close.hidden = false;
      iframe.focus();
    });
    close.addEventListener('click', () => {
      iframe?.remove();
      iframe = null;
      button.hidden = icon.hidden = false;
      close.hidden = true;
      button.focus();
    });
    Lab.onLang(() => { if (iframe) iframe.title = L(videoTitle); });
  }

  const same = text => bilingual(text, text);
  function question(q, options, correct, explain) { return { q, options, answer: correct, explain }; }

  const quiz = [
    question(bilingual('What is √5 + (−√5)?', '√5 + (−√5) 等于什么？'), [same('0'), same('2√5'), same('5'), same('−5')], 0,
      bilingual('The two terms are opposites. Their sum is exactly 0, which is rational.', '这两项互为相反数，和恰好为 0。0 是有理数。')),
    question(bilingual('Which pair of products gives a rational result first and an irrational result second?', '哪一组乘积的第一个结果是有理数，第二个结果是无理数？'),
      [bilingual('√2 × √3, then √2 × √2', '√2 × √3，再算 √2 × √2'), bilingual('√2 × √2, then √2 × √3', '√2 × √2，再算 √2 × √3'), bilingual('√3 × √3, then √2 × √2', '√3 × √3，再算 √2 × √2'), bilingual('√2 × √3, then √2 × √6', '√2 × √3，再算 √2 × √6')], 1,
      bilingual('√2 × √2 is exactly 2. √2 × √3 is √6, which is irrational.', '√2 × √2 恰好是 2。√2 × √3 等于 √6，是无理数。')),
    question(bilingual('Why is the sum of any two rational numbers rational?', '为什么任意两个有理数的和仍是有理数？'),
      [bilingual('Every sum is a whole number.', '它们的和一定是整数。'), bilingual('The denominators cancel.', '分母会约掉。'), bilingual('A common denominator gives another fraction of integers.', '通分后相加，结果仍是两个整数的比。')], 2,
      bilingual('For example, 1/2 + 1/3 = 5/6. A common denominator stays nonzero, and the new numerator is an integer.', '例如 1/2 + 1/3 = 5/6。通分后，分母仍不为 0，分子也仍是整数。')),
    question(bilingual('What operation takes √7 + 3 back to √7?', '对 √7 + 3 做什么运算才能得到 √7？'),
      [bilingual('Subtract 3.', '减 3。'), bilingual('Subtract √7.', '减 √7。'), bilingual('Divide by 3.', '除以 3。')], 0,
      bilingual('Subtract 3 to recover √7. If the sum were rational, subtracting 3 would have kept it rational.', '减 3 就回到 √7。若原来的和是有理数，减 3 后也应是有理数。')),
    question(bilingual('Which product is rational?', '下面哪个乘积是有理数？'), [same('4 × √3'), same('0 × √3'), same('(−1) × √3'), same('1/2 × √3')], 1,
      bilingual('Zero times any real number is zero. Each other factor is a nonzero rational, so its product with √3 stays irrational.', '0 乘任何实数都得 0。其余因数是非零有理数，与 √3 相乘仍得无理数。')),
    question(bilingual('Which line uses the equals sign correctly?', '下面哪项正确使用了等号？'), [same('√2 = 1.414'), same('1.414² = 2'), same('(√2)² = 2')], 2,
      bilingual('Squaring √2 gives exactly 2. The decimal 1.414 is rational and only approximates √2.', '√2 的平方恰好是 2。1.414 是有理数，只是 √2 的近似值。')),
    question(bilingual('Which argument shows that −3√2 must be irrational?', '哪条推理能说明 −3√2 一定是无理数？'),
      [bilingual('If it were rational, dividing by −3 would make √2 rational.', '若它是有理数，除以 −3 后，√2 也会是有理数。'), bilingual('It is negative, so it is irrational.', '它是负数，所以是无理数。'), bilingual('Its first three decimal places prove it never repeats.', '看小数点后三位，就能证明它不循环。')], 0,
      bilingual('A rational divided by a nonzero rational stays rational. Here dividing by −3 gives the irrational number √2.', '有理数除以非零有理数，商仍是有理数。这里除以 −3 却得到无理数 √2。')),
    question(bilingual('A square has sides of √3 meters. Are its area and perimeter rational or irrational?', '正方形的边长为 √3 米。面积和周长分别是哪一类数？'),
      [bilingual('Both are rational.', '都是有理数。'), bilingual('The area is rational and the perimeter is irrational.', '面积是有理数，周长是无理数。'), bilingual('The area is irrational and the perimeter is rational.', '面积是无理数，周长是有理数。')], 1,
      bilingual('The area is √3 × √3 = 3 square meters. The perimeter is 4√3 meters, an irrational number.', '面积是 √3 × √3 = 3 平方米。周长是 4√3 米，是无理数。')),
  ];

  function withoutAnnotations(el) {
    const copy = el.cloneNode(true);
    copy.querySelectorAll('rt, rp, .py, [data-noread]').forEach(node => node.remove());
    return copy.textContent.trim();
  }

  function knowledgeCheck() {
    const host = $('#rr-quiz');
    Lab.quiz(host, quiz, { count: quiz.length });
    const question = $('.qtext', host);
    const feedback = $('.feedback', host);
    const explanation = $('.explain', host);
    const next = $('.qnext', host);
    question.tabIndex = -1;
    feedback.id = 'quiz-feedback';
    explanation.id = 'quiz-explanation';
    function refreshSpeech() {
      const questionText = withoutAnnotations(question);
      if (questionText) readMath(question, questionText);
      else readAs(question, question.textContent.trim());
      host.querySelectorAll('.opt, .feedback, .explain, .qnext').forEach(el => readMath(el, withoutAnnotations(el)));
      if (feedback.textContent) next.setAttribute('aria-describedby', 'quiz-feedback quiz-explanation');
      else next.removeAttribute('aria-describedby');
    }
    host.addEventListener('click', event => {
      refreshSpeech();
      if (event.target.closest('.opt')) next.focus();
      if (event.target === next) question.focus();
    });
    Lab.onLang(refreshSpeech);
  }

  function reading() {
    const staticMath = [...document.querySelectorAll('.rr-equation:not([id]), .rr-set-columns p')];
    const refresh = () => staticMath.forEach(el => {
      const parts = [...el.childNodes].filter(node => node.nodeType === Node.TEXT_NODE);
      readMath(el, parts.map(node => node.textContent.trim()).join('. '));
    });
    Lab.onLang(refresh);
    refresh();
    const texts = [
      ...openings.map(item => item.label), ...Object.values(playText), ...Object.values(proofText), videoTitle,
      ...Object.values(proof).flatMap(item => [item.forward.op, item.forward.note, item.backward.op, item.backward.note]),
    ];
    const equations = [...openings.map(item => item.equation), '√2', '−√2', '0', '1', '2',
      ...Object.values(proof).flatMap(item => [item.end, item.forward.equation, item.backward.equation]).filter(Boolean)];
    const rows = (items, lang) => items.map(item => [item[lang], lang]);
    Lab.readAll(() => {
      const lang = Lab.lang;
      const extraText = document.querySelectorAll('.rr-wrap :is(button[data-zh], summary, label, a, svg title, .rr-set-title, .rr-set-columns strong, .rr-set-inner span), .rr-deeper p:not(.rr-equation), .lab-nav .links a, .lab-footer .pn a > *');
      const fixedLabels = document.querySelectorAll('.rr-wrap svg .rr-ticks text, #ruler-art text:not(#ruler-low, #ruler-high)');
      return [...rows(texts, lang), ...equations.map(equation => [sayMath(equation, lang), lang]),
        ...[...extraText].map(el => [withoutAnnotations(el), lang]),
        ...[...fixedLabels].map(el => [sayMath(el.textContent, lang), lang]),
        ...[...document.querySelectorAll('.rr-media img')].map(el => [el.alt, lang]),
        ...staticMath.map(el => [JSON.parse(el.dataset.readPara)[0], lang])];
    });
    if (Lab.collectAll) {
      const states = [...Array(quiz.length + 1).keys()];
      const bank = quiz.flatMap(item => [item.q, ...item.options, item.explain, bilingual(
        Lab.UI.wrong.en + item.options[item.answer].en, Lab.UI.wrong.zh + item.options[item.answer].zh)]);
      const modelOutcomes = (mode, choices, lang) => choices.flatMap(a => choices.flatMap(b => {
        const out = result(mode, a, b);
        return [[sayMath(out.equation, lang), lang], [detailSpeech(out, lang), lang]];
      }));
      const mathRows = (items, lang) => items.map(item => [sayMath(item, lang), lang]);
      const quizCounter = (lang, index) => Lab.UI.q[lang].replace('{n}', index).replace('{t}', quiz.length);
      const quizScore = (lang, score) => Lab.UI.done[lang].replace('{s}', score).replace('{t}', quiz.length);
      const rulerRows = [0, 1, 2, 3].flatMap(digits => {
        const { low, high, rounded, interval } = measurement(digits);
        return [String(digits), low, high, rounded, interval];
      });
      Lab.registerPool(['en', 'zh'].flatMap(lang => [
        ...rows(texts, lang), ...mathRows(equations, lang),
        ...mathRows([...bank, Lab.UI.right, Lab.UI.nextQ, Lab.UI.again].map(item => item[lang]), lang),
        ...states.slice(1).map(i => [quizCounter(lang, i), lang]),
        ...states.map(i => [quizScore(lang, i), lang]),
        ...mathRows(rulerRows, lang),
        ...mathRows(Array.from({ length: 101 }, (_, i) => `${i}%`), lang),
        ...[...sums, ...products].map(t => [sayMath(tileText(t), lang), lang]),
        ...modelOutcomes('sum', sums, lang), ...modelOutcomes('product', products, lang),
      ]));
    }
  }

  Lab.ready(() => {
    // The linked curriculum note in the lesson replaces the raw catalog string.
    $('.lab-footer > p')?.remove();
    const imageLabels = [...document.querySelectorAll('[data-alt-zh]')]
      .map(img => [img, bilingual(img.alt, img.dataset.altZh)]);
    Lab.onLang(() => {
      document.title = L(bilingual('Working with Irrational Numbers | Genius Classroom', '无理数的运算 | 天才课堂'));
      $('meta[name="description"]').content = L(bilingual(
        'Slide signed lengths and stretch a rectangle to see how rational and irrational numbers combine.',
        '拖动数轴上的箭头，改变长方形的边长，探索有理数和无理数的运算。'));
      const voice = $('.lab-voice');
      const theme = $('.lab-theme');
      voice.title = L(bilingual('Read-aloud voice', '朗读声音'));
      theme.title = L(Lab.UI.theme);
      voice.setAttribute('aria-label', voice.title);
      theme.setAttribute('aria-label', theme.title);
      imageLabels.forEach(([img, description]) => { img.alt = L(description); });
    });
    $('.rr-jump').addEventListener('click', () => $('#sum-title').focus({ preventScroll: true }));
    opening();
    workbench('sum', sums, [8, 2], makeNumberLine);
    workbench('product', products, [3, 3], makeRectangle);
    proofPlayer();
    ruler();
    videoPlayer();
    knowledgeCheck();
    reading();
  });
})();
