(() => {
  'use strict';
  const { el, pair, bank, say, clamp, winner, random, canvas, watchCanvas, Network } = NeuralLesson;
  const names = [pair('Circle', '圆形'), pair('Triangle', '三角形'), pair('Line', '线段')];
  const text = bank({
    blank: pair('Draw a shape first. Then give it a label or test it.', '先画一个图形，再给它加标签或让机器猜。'),
    saved: pair('Saved that drawing. Try a different size, angle, or style.', '这张图存好啦。试试换个大小、角度或画法。'),
    full: pair('That label has 18 drawings. Try another label or reset the lab.', '这个标签已有 18 张图。换个标签试试，或重置实验。'),
    building: pair('Learning from the saved sketches…', '正在用保存的图形训练……'),
    trained: pair('★ Training complete. Here’s the first test doodle.', '★ 训练完成。第一张测试图来啦。'),
    editing: pair('Try a tilted or lopsided drawing. Save it, then train again.', '画一张歪一点的图。存好后再训练。'),
    dealt: pair('Fresh test doodle. Pick one guess to reveal the bot’s answer.', '新图来啦。选一种图形，看看机器怎么猜。'),
    testPrompt: pair('What will the bot guess?', '你猜机器会选哪一类？'),
    custom: pair('Draw on the pad. Pick what you think the bot will guess.', '在画板上画图，再选一个你觉得机器会猜的图形。'),
    matched: pair('You predicted its guess!', '你猜中了机器的答案！'),
    differed: pair('The bot picked a different shape.', '机器猜了另一种图形。'),
    cleared: pair('Pad cleared. It’s ready for a fresh doodle.', '画板擦干净了。可以画新图啦。'),
    guess: pair('Bot’s guess', '机器猜测'),
    answer: pair('Test label', '测试图的标签'),
    testMatch: pair('It got this one. Can it handle an even stranger drawing?', '这张猜对了。再来一张更特别的呢？'),
    testMiss: pair('It mixed up the shapes. Try teaching it a similar style.', '它把图形认错了。试试教它认这种画法。'),
    tiles: pair('12 × 12', '12 × 12'),
    tileUnit: pair('pixels', '像素'),
    penDown: pair('Pencil down', '已落笔'),
    penUp: pair('Pencil up', '已抬笔'),
    compareRun: pair('Both bots are training. The new drawings are held back.', '两台机器正在训练。新图留着做测试。'),
    variedWins: pair('The varied group recognized more new drawings.', '用多种画法练习的机器认对了更多新图。'),
    narrowWins: pair('The familiar group recognized more of this test set.', '在这组测试中，常见画法组认对了更多。'),
    tied: pair('Both bots recognized the same number of new drawings.', '两台机器认对的新图数相同。'),
    narrowPick: pair('You chose familiar styles.', '你选了常见画法组。'),
    variedPick: pair('You chose varied styles.', '你选了多种画法组。')
  });

  const pixels = 12, tileCount = pixels * pixels, padSize = 240;
  function predictionText(best, actual, lang) {
    const mark = lang === 'zh' ? '：' : ': ';
    const stop = lang === 'zh' ? '。' : '.';
    const guess = text.guess[lang] + mark + names[best][lang] + stop;
    if (actual === null) return guess;
    const comment = best === actual ? text.testMatch : text.testMiss;
    return guess + ' ' + text.answer[lang] + mark + names[actual][lang] + stop + ' ' + comment[lang];
  }
  function encode(strokes) {
    if (!strokes.length) return null;
    let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
    for (const stroke of strokes) {
      for (const [x, y] of stroke) {
        left = Math.min(left, x); right = Math.max(right, x);
        top = Math.min(top, y); bottom = Math.max(bottom, y);
      }
    }
    const span = Math.max(right - left, bottom - top);
    if (span < 13) return null;
    const centerX = (left + right) / 2, centerY = (top + bottom) / 2;
    const data = new Float64Array(tileCount);
    const scale = 8.7 / span;
    for (const stroke of strokes) {
      for (let i = 0; i < stroke.length; i++) {
        const [x, y] = stroke[i], [a, b] = stroke[i - 1] ?? stroke[i];
        const samples = Math.max(1, Math.ceil(Math.hypot(x - a, y - b) * scale * 2));
        for (let j = 0; j <= samples; j++) {
          const u = (a + (x - a) * j / samples - centerX) * scale + 5.5;
          const v = (b + (y - b) * j / samples - centerY) * scale + 5.5;
          for (let r = Math.max(0, Math.ceil(v - 1.35)); r <= Math.min(11, Math.floor(v + 1.35)); r++) {
            for (let c = Math.max(0, Math.ceil(u - 1.35)); c <= Math.min(11, Math.floor(u + 1.35)); c++) {
              const amount = Math.exp(-1.35 * ((c - u) ** 2 + (r - v) ** 2));
              const k = r * pixels + c;
              if (amount > data[k]) data[k] = amount;
            }
          }
        }
      }
    }
    return data;
  }

  // These paths are examples to train on or hold back. The network receives only
  // the pixel grid and the label, just as it does for drawings made on the pad.
  function exampleStroke(label, seed, angle) {
    const rng = random(seed);
    const skew = .78 + rng() * .44, wobble = rng() * .11 + .025, phase = rng() * Math.PI * 2;
    const size = 44 + 21 * rng();
    const cos = Math.cos(angle), sin = Math.sin(angle);
    function transform(x, y, i) {
      x *= skew;
      x += wobble * Math.sin(i * .7 + phase);
      y += wobble * Math.cos(i * .83 + phase);
      return [120 + (x * cos - y * sin) * size, 116 + (x * sin + y * cos) * size];
    }
    if (label === 0) {
      return [Array.from({ length: 43 }, (_, i) => {
        const phase = i * Math.PI * 2 / 42;
        return transform(Math.cos(phase), Math.sin(phase), i);
      })];
    }
    const vertices = label === 1 ? [[0, -1.13], [.98, .64], [-.98, .64], [0, -1.13]] : [[-1.13, .01], [1.13, 0]];
    return [vertices.slice(1).flatMap(([x, y], i) => {
      const [a, b] = vertices[i];
      return Array.from({ length: 13 }, (_, j) => transform(a + (x - a) * j / 12, b + (y - b) * j / 12, i * 12 + j));
    })];
  }

  const buildSet = (seed, angles) => angles.flatMap((angle, i) => names.map((_, y) => {
    const strokes = exampleStroke(y, seed + (1 + y * 37 + i * 19) * 8369, angle);
    return { strokes, x: encode(strokes), y };
  }));
  const starter = buildSet(17, [0, -.55]);
  const cards = buildSet(763, [.91, 1.47, 2.61, -.97]);
  const makeModel = () => new Network([tileCount, 18, 3], 37983);

  function initSketch() {
    const pad = el('sketch-pad');
    const keys = { ArrowUp: [0, -8], ArrowDown: [0, 8], ArrowLeft: [-8, 0], ArrowRight: [8, 0] };
    let strokes = [], ink = null, pointer = null, cursor = [120, 120], keyboard = false, pencil = false;
    let examples = [], model = null, stage = 'teach', busy = false, frame = 0;
    let hasStarter = false, dealt = null, dealIndex = 0, scores = null, feedback = null;
    let guessed = null;
    let drawingFrame = 0;

    function geometry(w, h) {
      const margin = w < 380 ? 12 : 20;
      const tile = Math.floor(clamp((w * .24) / pixels, 4, 10));
      const previewSize = tile * pixels;
      const available = w - previewSize - margin * 3;
      const square = Math.min(h - margin * 2, available);
      return { x: margin + (available - square) / 2, y: (h - square) / 2, square, margin, previewSize, tile };
    }
    function drawPad() {
      const board = canvas('sketch-pad');
      if (!board) return;
      const { ctx, w, h } = board;
      const { x, y, square, margin, previewSize, tile } = geometry(w, h);
      const scale = square / padSize;
      const previewX = w - margin - previewSize, previewY = (h - previewSize) / 2;
      ctx.fillStyle = '#fdfaf0';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#fffdf7';
      ctx.strokeStyle = '#9abdaf';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(x, y, square, square, 12);
      ctx.fill(); ctx.stroke();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#82a59975';
      for (let a = 15; a < padSize; a += 15) {
        for (let b = 15; b < padSize; b += 15) ctx.fillRect(x + a * scale, y + b * scale, 1, 1);
      }
      ctx.strokeStyle = ctx.fillStyle = '#135e53';
      ctx.lineWidth = Math.max(3.4, 5.8 * scale);
      ctx.lineJoin = ctx.lineCap = 'round';
      const sample = busy ? examples[0].strokes : strokes;
      if (!sample.length && !keyboard && stage === 'teach' && !examples.length) {
        ctx.strokeStyle = '#4b887b';
        ctx.lineWidth = 1.75;
        ctx.setLineDash([2, 5]);
        const cx = x + square * .5, cy = y + square * .5;
        const r = square * .13;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, 2 * Math.PI);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      for (const stroke of sample) {
        ctx.beginPath();
        stroke.forEach(([a, b]) => ctx.lineTo(x + a * scale, y + b * scale));
        if (stroke.length === 1) {
          ctx.arc(x + stroke[0][0] * scale, y + stroke[0][1] * scale, ctx.lineWidth / 2, 0, Math.PI * 2);
          ctx.fill();
        } else ctx.stroke();
      }
      if (keyboard) {
        ctx.strokeStyle = pencil ? '#0c5245' : '#8a4936';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x + cursor[0] * scale, y + cursor[1] * scale, 5, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      const grid = busy ? examples[0].x : ink;
      for (let i = 0; i < tileCount; i++) {
        const amount = grid?.[i] ?? 0;
        ctx.fillStyle = 'hsl(163 33% ' + (90 - 63 * amount) + '%)';
        ctx.fillRect(previewX + (i % pixels) * tile, previewY + Math.floor(i / pixels) * tile, tile - 1, tile - 1);
      }
      ctx.fillStyle = '#214b42';
      ctx.font = '800 14px Nunito, system-ui, sans-serif';
      ctx.textAlign = 'center';
      const labelX = previewX + previewSize / 2;
      ctx.fillText(Lab.L(text.tiles), labelX, previewY + previewSize + 17);
      ctx.fillText(Lab.L(text.tileUnit), labelX, previewY + previewSize + 34);
    }
    function updateDrawing() {
      if (drawingFrame) return;
      drawingFrame = requestAnimationFrame(() => {
        drawingFrame = 0;
        ink = encode(strokes);
        drawPad();
      });
    }
    function clearDrawing() {
      pointer = null;
      pencil = false;
      strokes = [];
      ink = dealt = scores = null;
      guessed = null;
      cursor = [120, 120];
      updateDrawing();
    }
    function pointAt(event, restrict) {
      const rect = pad.getBoundingClientRect();
      const { x, y, square } = geometry(rect.width, rect.height);
      const u = (event.clientX - rect.left - x) * padSize / square;
      const v = (event.clientY - rect.top - y) * padSize / square;
      if (restrict && (u < 0 || u > padSize || v < 0 || v > padSize)) return null;
      return [clamp(u, 2, padSize - 2), clamp(v, 2, padSize - 2)];
    }
    function editDrawing() {
      if (scores || dealt) {
        scores = dealt = guessed = null;
        feedback = null;
        render();
      }
      updateDrawing();
    }
    pad.addEventListener('pointerdown', event => {
      if (pointer !== null || event.button !== 0 || busy) return;
      const point = pointAt(event, true);
      if (!point) return;
      event.preventDefault();
      if (dealt) {
        clearDrawing();
        feedback = text.custom;
        render();
      }
      keyboard = pencil = false;
      pointer = event.pointerId;
      pad.setPointerCapture(pointer);
      strokes.push([point]);
      editDrawing();
    });
    pad.addEventListener('pointermove', event => {
      if (event.pointerId !== pointer) return;
      const stroke = strokes.at(-1);
      const point = pointAt(event, false);
      const previous = stroke.at(-1);
      if (stroke.length < 1000 && Math.hypot(point[0] - previous[0], point[1] - previous[1]) >= 1.5) {
        stroke.push(point);
        updateDrawing();
      }
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      pad.addEventListener(type, event => { if (pointer === event.pointerId) pointer = null; });
    }
    pad.addEventListener('keydown', event => {
      if (busy || (!keys[event.key] && event.key !== ' ')) return;
      event.preventDefault();
      if (event.key === ' ' && event.repeat) return;
      if (dealt) {
        clearDrawing();
        feedback = text.custom;
        render();
      }
      keyboard = true;
      if (event.key === ' ') {
        pencil = !pencil;
        if (pencil) strokes.push([cursor]);
        editDrawing();
        feedback = pencil ? text.penDown : text.penUp;
        render();
      } else {
        cursor = cursor.map((value, i) => clamp(value + keys[event.key][i], 2, padSize - 2));
        if (pencil && strokes.at(-1).length < 1000) {
          strokes.at(-1).push(cursor);
          editDrawing();
        } else drawPad();
      }
    });
    pad.addEventListener('blur', () => { keyboard = pencil = false; drawPad(); });

    function render() {
      const testing = stage === 'test';
      const counts = names.map((_, i) => examples.filter(example => example.y === i).length);
      el('sketch-test').hidden = testing || !model || busy;
      el('sketch-teach').hidden = !testing;
      el('sketch-reset').hidden = !busy && !testing && !examples.length;
      el('sketch-teaching').hidden = testing;
      el('sketch-testing').hidden = !testing;
      el('sketch-train').disabled = busy || counts.some(count => count === 0);
      el('sketch-starter').hidden = hasStarter && !busy;
      el('sketch-starter').disabled = busy;
      el('sketch-clear').disabled = busy;
      el('sketch-labels').querySelectorAll('button').forEach(button => { button.disabled = busy; });
      el('sketch-pad').setAttribute('aria-disabled', String(busy));
      counts.forEach((count, i) => say('sketch-count-' + i, count));
      el('sketch-deal').hidden = dealt !== null && scores === null;
      el('sketch-own-test').hidden = dealt === null;
      say('sketch-test-prompt', text.testPrompt);
      el('sketch-predict').querySelectorAll('button').forEach(button => {
        button.setAttribute('aria-pressed', String(Number(button.dataset.guess) === guessed));
        button.disabled = scores !== null;
      });
      el('sketch-bars').hidden = !scores;
      el('sketch-guess-feedback').hidden = !scores;
      if (scores) {
        const best = winner(scores);
        el('sketch-bars').querySelectorAll('dd').forEach((row, i) => {
          row.firstElementChild.value = scores[i];
          row.lastElementChild.textContent = Math.round(scores[i] * 100) + '%';
        });
        say('sketch-guess-feedback', guessed === best ? text.matched : text.differed);
        say('sketch-feedback', predictionText(best, dealt?.y ?? null, Lab.lang));
      } else say('sketch-feedback', feedback ?? '');
    }
    function dealCard(message) {
      clearDrawing();
      dealt = cards[dealIndex++ % cards.length];
      strokes = dealt.strokes;
      ink = dealt.x;
      feedback = message;
      render();
      drawPad();
    }
    function enterTest(message) {
      stage = 'test';
      dealCard(message);
    }
    el('sketch-teach').addEventListener('click', () => {
      stage = 'teach';
      clearDrawing();
      feedback = text.editing;
      el('sketch-own').open = true;
      render();
      el('sketch-own').querySelector('summary').focus({ preventScroll: true });
    });
    el('sketch-test').addEventListener('click', () => {
      enterTest(text.dealt);
      el('sketch-predict').querySelector('button').focus({ preventScroll: true });
    });
    el('sketch-clear').addEventListener('click', () => {
      clearDrawing();
      feedback = stage === 'test' ? text.custom : text.cleared;
      render();
    });
    el('sketch-reset').addEventListener('click', () => {
      cancelAnimationFrame(frame);
      examples = [];
      model = null;
      busy = hasStarter = false;
      dealIndex = 0;
      stage = 'teach';
      clearDrawing();
      feedback = text.cleared;
      el('sketch-own').open = false;
      render();
      el('sketch-starter').focus({ preventScroll: true });
    });
    el('sketch-labels').addEventListener('click', event => {
      const chosen = event.target.closest('[data-shape]');
      if (!chosen || busy) return;
      const y = Number(chosen.dataset.shape), x = encode(strokes);
      if (!x) feedback = text.blank;
      else if (examples.filter(example => example.y === y).length >= 18) feedback = text.full;
      else {
        examples.push({ x, y, strokes });
        model = null;
        clearDrawing();
        feedback = text.saved;
      }
      render();
    });
    el('sketch-starter').addEventListener('click', () => {
      if (hasStarter || busy) return;
      for (const example of starter) {
        if (examples.filter(saved => saved.y === example.y).length < 18) examples.push(example);
      }
      model = null;
      hasStarter = true;
      trainModel();
    });
    function trainModel() {
      if (busy || names.some((_, y) => !examples.some(example => example.y === y))) return;
      const restoreFocus = el('sketch-teaching').contains(document.activeElement);
      busy = true;
      pointer = null;
      pencil = false;
      feedback = text.building;
      render();
      drawPad();
      const candidate = makeModel();
      function train() {
        const now = performance.now();
        for (let i = 0; i < 12 && candidate.update < 150 && (i === 0 || performance.now() - now < 7); i++) {
          candidate.train(examples, .018);
        }
        if (candidate.update < 150) frame = requestAnimationFrame(train);
        else {
          const moveFocus = restoreFocus && (document.activeElement === document.body || el('sketch-teaching').contains(document.activeElement));
          model = candidate;
          busy = false;
          enterTest(text.trained);
          if (moveFocus) el('sketch-predict').querySelector('button').focus({ preventScroll: true });
        }
      }
      frame = requestAnimationFrame(train);
    }
    el('sketch-train').addEventListener('click', trainModel);
    el('sketch-deal').addEventListener('click', () => {
      dealCard(text.dealt);
      el('sketch-predict').querySelector('button').focus({ preventScroll: true });
    });
    el('sketch-own-test').addEventListener('click', () => {
      clearDrawing();
      feedback = text.custom;
      render();
      pad.focus({ preventScroll: true });
    });
    el('sketch-predict').addEventListener('click', event => {
      const button = event.target.closest('[data-guess]');
      if (!button || scores) return;
      const moveFocus = document.activeElement === button;
      const x = encode(strokes);
      if (model && x) {
        guessed = Number(button.dataset.guess);
        scores = Array.from(model.forward(x));
      } else feedback = text.blank;
      render();
      if (scores && moveFocus) el('sketch-deal').focus({ preventScroll: true });
    });

    watchCanvas(['sketch-pad'], drawPad);
    Lab.onLang(() => { render(); drawPad(); });
  }

  function initComparison() {
    let picked = null, results = null, frame = 0;
    const narrow = buildSet(293, [-.15, -.08, 0, .04, .11, .17]);
    const varied = buildSet(293, [-.35, .56, 1.2, 1.78, 2.53, 3.06]);
    const test = buildSet(194, [-1.3, -.75, .39, .99, 1.65, 2.07, 2.75, 3.11]);

    function drawPractice() {
      const board = canvas('compare-art');
      if (!board) return;
      const { ctx, w, h } = board;
      ctx.fillStyle = '#0b292c';
      ctx.fillRect(0, 0, w, h);
      [narrow, varied].forEach((set, side) => {
        const left = side * w / 2;
        ctx.fillStyle = side ? '#1b4d47' : '#4b3733';
        ctx.beginPath();
        ctx.roundRect(left + 5, 5, w / 2 - 10, h - 10, 10);
        ctx.fill();
        const lines = set.filter(item => item.y === 2);
        const scale = Math.min(w / 1100, h / 400);
        ctx.lineCap = 'round';
        ctx.lineWidth = 3;
        ctx.strokeStyle = side ? '#a9ffe1' : '#ffcda3';
        lines.forEach((item, i) => {
          const cx = left + w * (i % 3 + .5) / 6;
          const cy = h * (i < 3 ? .31 : .69);
          ctx.beginPath();
          item.strokes[0].forEach(([x, y]) => ctx.lineTo(cx + (x - 120) * scale, cy + (y - 116) * scale));
          ctx.stroke();
        });
      });
    }

    function render() {
      el('compare-guess').querySelectorAll('button').forEach(button => { button.disabled = picked !== null; });
      el('compare-results').hidden = !picked;
      el('compare-results').querySelectorAll('table, p:not([role="status"])').forEach(node => { node.hidden = !results; });
      if (!picked) return;
      if (!results) {
        say('compare-feedback', text.compareRun);
        return;
      }
      say('narrow-train', results[0].train + ' / ' + narrow.length);
      say('narrow-test', results[0].test + ' / ' + test.length);
      say('varied-train', results[1].train + ' / ' + varied.length);
      say('varied-test', results[1].test + ' / ' + test.length);
      ['narrow-test', 'varied-test'].forEach((id, i) => {
        el(id).style.setProperty('--nn-matches', (100 * results[i].test / test.length) + '%');
      });
      const gap = results[1].test - results[0].test;
      const outcome = gap > 0 ? text.variedWins : gap < 0 ? text.narrowWins : text.tied;
      say('compare-feedback', Lab.L(text[picked + 'Pick']) + ' ' + Lab.L(outcome));
    }
    el('compare-guess').addEventListener('click', event => {
      const button = event.target.closest('[data-compare]');
      if (!button || picked) return;
      const restoreFocus = button === document.activeElement;
      picked = button.dataset.compare;
      render();
      const models = [makeModel(), makeModel()], sets = [narrow, varied];
      function work() {
        const start = performance.now();
        for (let i = 0; i < 10 && models[0].update < 150 && (i === 0 || performance.now() - start < 7); i++) {
          models.forEach((model, j) => model.train(sets[j], .018));
        }
        if (models[0].update < 150) frame = requestAnimationFrame(work);
        else {
          results = models.map((model, i) => ({ train: model.measure(sets[i]).matches, test: model.measure(test).matches }));
          render();
          if (restoreFocus && document.activeElement === document.body) el('compare-reset').focus({ preventScroll: true });
        }
      }
      frame = requestAnimationFrame(work);
    });
    el('compare-reset').addEventListener('click', () => {
      cancelAnimationFrame(frame);
      picked = null;
      results = null;
      render();
      el('compare-guess').querySelector('button').focus({ preventScroll: true });
    });
    watchCanvas(['compare-art'], drawPractice);
    Lab.onLang(render);
  }

  bank({ circle: names[0], triangle: names[1], line: names[2] });
  const outcomes = {};
  names.forEach((_, best) => {
    for (const actual of [null, 0, 1, 2]) {
      outcomes[best + '/' + actual] = pair(predictionText(best, actual, 'en'), predictionText(best, actual, 'zh'));
    }
  });
  for (const pick of ['narrowPick', 'variedPick']) {
    for (const result of ['variedWins', 'narrowWins', 'tied']) {
      outcomes[pick + result] = pair(text[pick].en + ' ' + text[result].en, text[pick].zh + ' ' + text[result].zh);
    }
  }
  bank(outcomes);
  initSketch();
  initComparison();
})();
