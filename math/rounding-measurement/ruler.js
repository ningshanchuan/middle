(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const pair = (en, zh) => ({ en, zh });
  const speechRows = items => items.flatMap(item => ['en', 'zh'].map(lang => [item[lang], lang]));
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  // Store lengths as whole thousandths. This makes midpoint comparisons exact.
  const stepFor = place => 1000 / 10 ** place;
  const roundTo = (n, step) => Math.floor((n + step / 2) / step) * step;
  const fixed = (n, place) => (n / 1000).toFixed(place);
  const concise = n => String(n / 1000);
  const cm = n => pair(`${n} cm`, `${n} 厘米`);
  const windowPercent = (n, min, max) => ((n - min) / (max - min) * 100) + '%';
  const fields = {
    replay: pair('Replay zoom', '重播放大'),
    pause: pair('Stop zoom', '停止放大'),
    reset: pair('Reset ruler', '重置数轴'),
    fine: pair('Move the reading on the ruler', '在数轴上移动读数'),
    precision: pair('Place to round to', '选择精确到哪一位'),
    magnify: pair('Magnify around 13 centimeters', '以 13 厘米为中心放大'),
    photo: pair('A digital caliper measures a freshwater mussel shell. Its screen reads 41.37 millimeters.', '数显卡尺夹着一枚淡水蚌壳，屏幕显示 41.37 毫米。'),
    cropped: pair('The reading moved to the nearest edge of this view.', '读数移到了当前视图中最近的一端。'),
    inside: pair('The reference length is inside this rounding interval.', '标准件的长度在这个舍入区间内。'),
    outside: pair('The reference length is outside this rounding interval.', '标准件的长度在这个舍入区间外。')
  };
  const nearbyText = (reading, step, place) => {
    const lower = fixed(Math.floor(reading / step) * step, place);
    const upper = fixed(Math.floor(reading / step) * step + step, place);
    const difference = reading % step;
    if (difference === 0) {
      return pair(`The reading is exactly on ${lower} cm.`, `读数正好落在 ${lower} 厘米的刻度上。`);
    }
    if (difference === step / 2) {
      return pair(`Exactly halfway between ${lower} and ${upper} cm. The tie goes to ${upper} cm.`,
        `读数正好在 ${lower} 和 ${upper} 厘米的中点，取较大的 ${upper} 厘米。`);
    }
    return pair(`Between ${lower} and ${upper} cm. The left gap is ${concise(difference)} cm. The right gap is ${concise(step - difference)} cm.`,
      `读数在 ${lower} 和 ${upper} 厘米之间。离左侧刻度 ${concise(difference)} 厘米，离右侧刻度 ${concise(step - difference)} 厘米。`);
  };
  const bandText = (lower, upper, unit = 'cm') => {
    const zhUnit = unit === 'cm' ? '厘米' : '毫米';
    return pair(`From ${lower} ${unit} (included) up to ${upper} ${unit} (excluded).`,
      `从 ${lower} 到 ${upper} ${zhUnit}，含左端点，不含右端点。`);
  };
  const quiz = [
    {
      q: pair('Which adjacent tenths surround 8.364?', '8.364 在哪两个相邻的十分位刻度之间？'),
      options: [pair('8.3 and 8.4', '8.3 和 8.4'), pair('8.36 and 8.37', '8.36 和 8.37'), pair('8 and 9', '8 和 9')],
      answer: 0,
      explain: pair('Tenths are one digit after the decimal point. 8.364 lies between 8.3 and 8.4.', '十分位是小数点右边第一位。8.364 在 8.3 和 8.4 之间。')
    },
    {
      q: pair('Round 12.496 cm to the nearest centimeter.', '把 12.496 厘米精确到个位。'),
      options: ['12', '13', '12.5'].map(cm),
      answer: 0,
      explain: pair('12.496 is below 12.5, the midpoint. It is closer to 12 than to 13.', '12.496 小于中点 12.5，所以它离 12 更近。')
    },
    {
      q: pair('Round 12.996 cm to the nearest hundredth of a centimeter.', '把 12.996 厘米精确到百分位。'),
      options: ['13.00', '12.99', '13.0'].map(cm),
      answer: 0,
      explain: pair('The thousandths digit is 6. Adding one to the hundredths digit carries left. Show both decimal places in 13.00.', '千分位是 6，百分位加 1 后向前进位。写成 13.00，保留两位小数。')
    },
    {
      q: pair('A reading lands exactly at 12.95 cm. What is its report to the nearest tenth?', '读数恰好是 12.95 厘米，精确到十分位是多少？'),
      options: ['13.0', '12.9', '12.95'].map(cm),
      answer: 0,
      explain: pair('12.95 is halfway between 12.9 and 13.0. With this positive-number rule, the tie goes to 13.0.', '12.95 是 12.9 和 13.0 的中点。按本课的正数舍入规则，取较大的 13.0。')
    },
    {
      q: pair('Which range of readings rounds to 13.0 cm to the nearest tenth?', '哪些原始读数精确到十分位后是 13.0 厘米？'),
      options: ['12.95 ≤ x < 13.05', '12.95 < x ≤ 13.05', '12.995 ≤ x < 13.005'],
      answer: 0,
      explain: pair('Both edges are 0.05 cm from 13.0. The left edge rounds to 13.0. The right edge rounds to 13.1.', '两端到 13.0 的距离都是 0.05 厘米。左端点舍入到 13.0，右端点舍入到 13.1。')
    },
    {
      q: pair('Which pair both round to 13.00 cm to the nearest hundredth?', '哪两个读数精确到百分位后都是 13.00 厘米？'),
      options: [pair('12.995 and 13.004', '12.995 和 13.004'), pair('12.994 and 13.004', '12.994 和 13.004'), pair('12.995 and 13.005', '12.995 和 13.005')],
      answer: 0,
      explain: pair('The band starts at 12.995 and stops just before 13.005. 13.005 itself rounds to 13.01.', '区间从 12.995 开始，到 13.005 为止，但不含 13.005。13.005 舍入到 13.01。')
    },
    {
      q: pair('What does the extra zero in a rounded report of 13.00 cm tell you?', '测量报告里的 13.00 厘米，比 13.0 多出的零说明什么？'),
      options: [pair('It was reported to the nearest hundredth.', '结果精确到百分位。'), pair('The length is greater than 13.0 cm.', '长度大于 13.0 厘米。'), pair('The measuring tool has zero error.', '测量工具没有误差。')],
      answer: 0,
      explain: pair('13.0 and 13.00 are equal as numbers. The extra zero in this report records the hundredths place.', '作为数，13.0 和 13.00 相等。报告里多出的零表示结果精确到百分位。')
    },
    {
      q: pair('A caliper shows +0.03 mm with its jaws closed. What does that tell you?', '卡尺两爪合拢时显示 +0.03 毫米，这说明什么？'),
      options: [pair('The instrument has a zero error.', '卡尺有零点误差。'), pair('Every report should keep three decimal places.', '每次报告都要保留三位小数。'), pair('Rounding added 0.03 mm.', '四舍五入让读数增加了 0.03 毫米。')],
      answer: 0,
      explain: pair('Closed jaws should read zero. This error is already in the reading before any rounding.', '两爪合拢时，读数应为零。四舍五入之前，读数就已经有了偏差。')
    }
  ];

  Lab.ready(() => {
    const preview = !Lab.topic && Lab.subject?.soon?.find(topic => topic.id === document.body.dataset.topic);
    const nav = document.querySelector('.lab-nav');
    const lesson = document.querySelector('.round-lesson');
    if (preview && nav) {
      // Use shared recordings and browser speech in the upcoming preview.
      // The published catalog entry enables lookup of the lesson's own recordings.
      Lab.lessonId = '';
      const trail = document.createElement('span');
      trail.className = 't';
      trail.append('/ ');
      const label = document.createElement('span');
      label.textContent = preview.en;
      label.dataset.zh = preview.zh;
      trail.append(label);
      nav.querySelector('.crumb')?.append(trail);
      Lab.translate(trail);
    }

    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const lastText = new WeakMap();
    function write(el, value) {
      if (lastText.get(el) === value) return;
      lastText.set(el, value);
      el.textContent = value;
    }
    function animate(el, keyframes, timing) {
      const animation = el.animate?.(keyframes, timing);
      animation?.finished.catch(error => {
        if (error.name !== 'AbortError') console.error(error);
      });
      return animation;
    }

    function speak(parts) {
      const lang = Lab.lang;
      let index = 0;
      Lab.stopSpeech();
      const next = completed => {
        if (completed !== false && index < parts.length && Lab.lang === lang) {
          Lab.speak(parts[index++][lang], { lang, inner: true, onend: next });
        }
      };
      next();
    }

    const scope = byId('scope');
    const scale = byId('scale');
    const fine = byId('fine');
    const precision = byId('precision');
    const demo = byId('demo');
    const leftEdge = byId('left-edge');
    const rightEdge = byId('right-edge');
    const digits = [...byId('places').children];
    const digitValues = digits.map(cell => cell.querySelector('b'));
    const ticks = byId('ticks');
    const activeBand = byId('active-band');
    const middle = 13000;
    const initial = 12996;
    const hero = { reading: initial, place: 2, center: middle };
    let demoFrame = 0;
    let zoomAnimation;
    let snapAnimation;
    let pointer = null;
    let started = false;

    function makeMark(index, parent, tag) {
      const mark = document.createElement(tag);
      mark.style.setProperty('--at', (index * 5) + '%');
      parent.append(mark);
      return mark;
    }
    for (let i = 0; i <= 20; i++) {
      makeMark(i, ticks, 'i').className = i % 10 === 0 ? 'major' : i % 5 === 0 ? 'midpoint' : '';
    }
    const midpoints = [5, 15].map(i => makeMark(i, byId('boundaries'), 'span'));
    const candidates = [0, 10, 20].map(i => makeMark(i, byId('candidates'), 'span'));

    function rulerDetails({ reading, place, center }) {
      const step = stepFor(place);
      const report = roundTo(reading, step);
      const raw = fixed(reading, 3);
      const result = fixed(report, place);
      const marks = [-1, 0, 1].map(i => fixed(center + i * step, place));
      const edges = [-1, 1].map(i => concise(center + i * step / 2));
      const nextDigit = raw.replace('.', '')[place + 2];
      const values = pair(`Raw reading ${raw} centimeters. Rounded value ${result} centimeters.`,
        `原始读数 ${raw} 厘米。近似数 ${result} 厘米。`);
      const spacing = pair(`Major ticks are ${concise(step)} cm apart.`, `相邻的粗刻度相隔 ${concise(step)} 厘米。`);
      const near = nearbyText(reading, step, place);
      const band = bandText(concise(report - step / 2), concise(report + step / 2));
      const check = pair(`The next digit is ${nextDigit}.`, `保留位右边第一位是 ${nextDigit}。`);
      const scaleText = pair(`Major marks are ${marks.join(', ')}. The midpoints are ${edges.join(' and ')}.`,
        `粗刻度是 ${marks.join('、')}。两个中点分别是 ${edges.join(' 和 ')}。`);
      const tests = [
        pair(`Jump to the left midpoint, ${edges[0]} centimeters`, `跳到左侧中点 ${edges[0]} 厘米`),
        pair(`Jump to the right midpoint, ${edges[1]} centimeters`, `跳到右侧中点 ${edges[1]} 厘米`)
      ];
      return { raw, result, report, marks, edges, values, spacing, near, band, tests,
        spoken: [values, spacing, near, band, check, scaleText] };
    }

    function renderRuler() {
      const { reading, place, center } = hero;
      const step = stepFor(place);
      const min = center - step;
      const max = center + step;
      const words = rulerDetails(hero);
      const rounded = words.report;
      const lower = rounded - step / 2;
      const upper = rounded + step / 2;
      const percent = n => windowPercent(n, min, max);
      scale.style.setProperty('--dot', percent(reading));
      scale.style.setProperty('--snap', percent(rounded));
      scale.style.setProperty('--band', percent(Math.max(min, lower)));
      scale.style.setProperty('--band-width', ((Math.min(max, upper) - Math.max(min, lower)) / (max - min) * 100) + '%');
      scale.style.setProperty('--beam-x', percent(Math.min(rounded, reading)));
      scale.style.setProperty('--beam-w', (Math.abs(rounded - reading) / (max - min) * 100) + '%');
      activeBand.classList.toggle('cut-left', lower < min);
      activeBand.classList.toggle('cut-right', upper > max);
      fine.min = min;
      fine.max = max;
      fine.value = reading;
      fine.setAttribute('aria-valuetext', Lab.L(words.values));
      write(byId('reading'), words.raw);
      write(byId('report'), words.result);
      write(byId('ruler-step'), Lab.L(words.spacing));
      write(byId('nearby'), Lab.L(words.near));
      write(byId('band-note'), Lab.L(words.band));
      midpoints.forEach((mark, i) => write(mark, words.edges[i]));
      [leftEdge, rightEdge].forEach((button, i) => {
        write(button, words.edges[i]);
        button.setAttribute('aria-label', Lab.L(words.tests[i]));
      });
      candidates.forEach((mark, i) => {
        write(mark, words.marks[i]);
        mark.classList.toggle('selected', center + (i - 1) * step === rounded);
      });
      const digitString = words.raw.replace('.', '');
      digits.forEach((cell, i) => {
        write(digitValues[i], digitString[i]);
        cell.classList.toggle('keep', i === place + 1);
        cell.classList.toggle('check', i === place + 2);
      });
      [...precision.children].forEach(b => b.setAttribute('aria-pressed', +b.dataset.place === place));
    }

    function changePlace(place, reading = hero.reading, center) {
      const changed = place !== hero.place;
      const step = stepFor(place);
      hero.place = place;
      hero.reading = reading;
      // Leave a full step on either side of center. Zooming never strands the current reading.
      hero.center = center ?? clamp(roundTo(reading, step), 11000 + step, 15000 - step);
      renderRuler();
      if (!changed || motion.matches) return;
      zoomAnimation?.cancel();
      zoomAnimation = animate(ticks, [
        { clipPath: 'inset(0 46% 0 46%)', opacity: .35 },
        { clipPath: 'inset(0)', opacity: 1 }
      ], { duration: 440, easing: 'cubic-bezier(.16,.78,.22,1)' });
    }

    function stopDemo() {
      cancelAnimationFrame(demoFrame);
      demoFrame = 0;
      scope.classList.remove('demo-running');
      write(demo, Lab.L(motion.matches ? fields.reset : fields.replay));
    }

    function takeRuler() {
      started = true;
      stopDemo();
      zoomAnimation?.cancel();
      snapAnimation?.cancel();
    }

    function startDemo() {
      started = true;
      stopDemo();
      if (motion.matches) {
        changePlace(2, initial, middle);
        return;
      }
      scope.classList.add('demo-running');
      changePlace(0, 12994, middle);
      const start = performance.now();
      function frame(now) {
        const elapsed = now - start;
        if (elapsed >= 1050 && hero.place !== 2) changePlace(2, 12994, middle);
        else if (elapsed >= 510 && elapsed < 1050 && hero.place === 0) changePlace(1, 12994, middle);
        if (elapsed >= 1500) {
          const progress = clamp((elapsed - 1500) / 820, 0, 1);
          const next = 12994 + Math.round(2 * progress * progress * (3 - 2 * progress));
          if (next !== hero.reading) moveTo(next);
        }
        if (elapsed >= 2500) stopDemo();
        else demoFrame = requestAnimationFrame(frame);
      }
      demoFrame = requestAnimationFrame(frame);
      write(demo, Lab.L(fields.pause));
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry], observer) => {
        if (entry.isIntersecting && !started) startDemo();
        if (!entry.isIntersecting && demoFrame) stopDemo();
        if (started && !demoFrame) observer.disconnect();
      }, { threshold: .08 }).observe(scale);
    } else startDemo();
    motion.addEventListener('change', () => {
      if (motion.matches) {
        if (demoFrame) changePlace(2, initial, middle);
        takeRuler();
      } else {
        write(demo, Lab.L(fields.replay));
      }
    });
    demo.addEventListener('click', () => demoFrame ? takeRuler() : startDemo());
    scope.addEventListener('focusin', event => {
      if (event.target !== demo) takeRuler();
    });
    precision.addEventListener('click', event => {
      const button = event.target.closest('[data-place]');
      if (!button) return;
      takeRuler();
      if (+button.dataset.place !== hero.place) changePlace(+button.dataset.place);
    });

    function moveTo(next) {
      const step = stepFor(hero.place);
      const previous = roundTo(hero.reading, step);
      if (next === hero.reading) return;
      hero.reading = next;
      renderRuler();
      if (!motion.matches && previous !== roundTo(next, step)) {
        snapAnimation?.cancel();
        snapAnimation = animate(byId('report'), [
          { opacity: .68, filter: 'brightness(1.45)' },
          { opacity: 1, filter: 'brightness(1)' }
        ], { duration: 420, easing: 'ease-out' });
      }
    }

    function landOnEdge(direction) {
      takeRuler();
      moveTo(hero.center + direction * stepFor(hero.place) / 2);
      byId('ruler-announcement').textContent = Lab.L(rulerDetails(hero).values);
    }
    leftEdge.onclick = () => landOnEdge(-1);
    rightEdge.onclick = () => landOnEdge(1);
    fine.addEventListener('input', () => {
      takeRuler();
      moveTo(+fine.value);
    });
    fine.addEventListener('keydown', event => {
      const signs = { PageDown: -1, PageUp: 1 };
      if (!signs[event.key]) return;
      event.preventDefault();
      takeRuler();
      moveTo(clamp(hero.reading + signs[event.key] * stepFor(hero.place) / 10, +fine.min, +fine.max));
    });
    function movePointer(event) {
      const rect = scale.getBoundingClientRect();
      if (!rect.width) return;
      const proportion = clamp((event.clientX - rect.left) / rect.width, 0, 1);
      moveTo(Math.round(+fine.min + proportion * (+fine.max - +fine.min)));
    }
    fine.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      event.preventDefault();
      takeRuler();
      fine.focus({ preventScroll: true });
      pointer = event.pointerId;
      fine.setPointerCapture(pointer);
      scope.classList.add('ruler-dragging');
      movePointer(event);
    });
    fine.addEventListener('pointermove', event => {
      if (pointer === event.pointerId) movePointer(event);
    });
    fine.addEventListener('lostpointercapture', () => {
      pointer = null;
      scope.classList.remove('ruler-dragging');
    });
    byId('speak-ruler').onclick = () => speak(rulerDetails(hero).spoken);

    const compare = byId('compare');
    const bandZoom = byId('band-zoom');
    const bandRows = [...document.querySelectorAll('.band-row')];
    const reports = [pair('Nearest one', '精确到个位'), pair('Nearest tenth', '精确到十分位'), pair('Nearest hundredth', '精确到百分位')];
    const comparison = { sample: initial, zoom: 0, cropped: false };
    function comparisonDetails({ sample, zoom, cropped = false }) {
      const halfWidth = 600 / 10 ** zoom;
      const min = middle - halfWidth;
      const max = middle + halfWidth;
      const raw = fixed(sample, 3);
      const reading = pair(`One reading, ${raw} centimeters.`, `原始读数是 ${raw} 厘米。`);
      const view = pair(`Shown from ${concise(min)} to ${concise(max)} cm.`, `显示范围为 ${concise(min)} 到 ${concise(max)} 厘米。`);
      const rows = reports.map((label, place) => {
        const step = stepFor(place);
        const left = middle - step / 2;
        const right = middle + step / 2;
        const example = fixed(middle, place);
        const result = fixed(roundTo(sample, step), place);
        return {
          left, right,
          current: pair(`Rounds to ${result} cm`, `近似数为 ${result} 厘米`),
          description: pair(`${label.en}. This reading rounds to ${result} centimeters.`, `${label.zh}，近似数为 ${result} 厘米。`),
          example: pair(`Band for ${example} centimeters.`, `${example} 厘米对应的舍入区间。`),
          interval: bandText(concise(left), concise(right))
        };
      });
      const viewMessage = cropped ? fields.cropped : view;
      return { min, max, raw, reading, viewMessage, rows, spoken: [reading, viewMessage,
        ...rows.flatMap(row => [row.description, row.example, row.interval])] };
    }

    function renderBands() {
      const { sample, zoom } = comparison;
      const { min, max, raw, reading, viewMessage, rows } = comparisonDetails(comparison);
      compare.min = min;
      compare.max = max;
      compare.value = sample;
      compare.setAttribute('aria-valuetext', Lab.L(reading));
      write(byId('compare-min'), concise(min));
      write(byId('compare-max'), concise(max));
      write(byId('compare-reading'), raw);
      write(byId('band-window'), Lab.L(viewMessage));
      [...bandZoom.children].forEach(button => button.setAttribute('aria-pressed', +button.dataset.zoom === zoom));
      const percent = n => windowPercent(n, min, max);
      bandRows.forEach((row, i) => {
        const { left, right, current } = rows[i];
        const track = row.querySelector('.band-track');
        track.dataset.crop = left < min;
        track.dataset.small = (right - left) / (max - min) < .04;
        track.style.setProperty('--from', percent(Math.max(left, min)));
        track.style.setProperty('--width', ((Math.min(right, max) - Math.max(left, min)) / (max - min) * 100) + '%');
        track.style.setProperty('--reading', percent(sample));
        write(row.querySelector('.band-current'), Lab.L(current));
      });
    }

    bandZoom.addEventListener('click', event => {
      const button = event.target.closest('[data-zoom]');
      if (!button || +button.dataset.zoom === comparison.zoom) return;
      comparison.zoom = +button.dataset.zoom;
      const { min, max } = comparisonDetails(comparison);
      const fitted = clamp(comparison.sample, min, max);
      comparison.cropped = fitted !== comparison.sample;
      comparison.sample = fitted;
      renderBands();
    });
    compare.addEventListener('input', () => {
      comparison.sample = +compare.value;
      comparison.cropped = false;
      renderBands();
    });
    byId('speak-bands').onclick = () => speak(comparisonDetails(comparison).spoken);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry], observer) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        if (motion.matches || byId('bands').contains(document.activeElement)) return;
        byId('bands').classList.add('bands-reveal');
      }, { threshold: .2 }).observe(byId('bands'));
    }

    const offset = byId('offset');
    const reference = 41340;
    function measurement(bias) {
      const signed = (bias > 0 ? '+' : '') + (bias / 100).toFixed(2);
      const screen = reference + bias * 10;
      const rounded = roundTo(screen, 100);
      const lower = rounded - 50;
      const upper = rounded + 50;
      const note = reference >= lower && reference < upper ? fields.inside : fields.outside;
      const band = bandText(fixed(lower, 2), fixed(upper, 2), 'mm');
      const closed = pair(`Closed jaws show ${signed} millimeters.`, `两爪合拢时显示 ${signed} 毫米。`);
      const measured = pair(`The measured reading is ${fixed(screen, 2)} millimeters.`, `测量读数为 ${fixed(screen, 2)} 毫米。`);
      const result = pair(`To the nearest tenth, it rounds to ${fixed(rounded, 1)} millimeters.`, `精确到十分位是 ${fixed(rounded, 1)} 毫米。`);
      return { signed, screen, rounded, lower, band, note, closed, spoken: [closed, measured, result, band, note] };
    }
    function renderInstrument() {
      const { signed, screen, rounded, lower, band, note, closed } = measurement(+offset.value);
      offset.setAttribute('aria-valuetext', Lab.L(closed));
      write(byId('offset-reading'), signed);
      write(byId('instrument-reading'), fixed(screen, 2));
      write(byId('instrument-report'), fixed(rounded, 1));
      const join = Lab.lang === 'zh' ? '' : ' ';
      write(byId('instrument-note'), Lab.L(band) + join + Lab.L(note));
      const diagram = byId('caliper-figure');
      diagram.style.setProperty('--offset-band', windowPercent(lower, 41250, 41450));
      diagram.style.setProperty('--offset-mark', windowPercent(screen, 41250, 41450));
    }
    offset.addEventListener('input', renderInstrument);
    byId('zero').onclick = () => {
      offset.value = 0;
      renderInstrument();
    };
    byId('speak-caliper').onclick = () => speak(measurement(+offset.value).spoken);

    const quizBox = byId('round-quiz');
    Lab.quiz(quizBox, quiz, { count: quiz.length });
    const question = quizBox.querySelector('.qtext');
    question.tabIndex = -1;
    quizBox.querySelector('.feedback').setAttribute('role', 'status');
    quizBox.addEventListener('click', event => {
      if (event.target.closest('.qnext')) question.focus();
      if (event.detail === 0 && event.target.closest('.opt')) quizBox.querySelector('.qnext').focus();
    });
    lesson.querySelectorAll('output').forEach(el => el.setAttribute('aria-live', 'off'));

    Lab.onLang(() => {
      if (preview) document.title = Lab.L(preview) + ' · ' + Lab.L(Lab.UI.home);
      const home = nav?.querySelector('.home');
      home?.setAttribute('aria-label', Lab.L(Lab.UI.home));
      const math = nav?.querySelector('.crumb a');
      if (Lab.subject) math?.setAttribute('aria-label', Lab.L(Lab.subject));
      const voice = nav?.querySelector('.lab-voice');
      const voiceLabel = Lab.L(pair('Read-aloud voice', '朗读声音'));
      voice?.setAttribute('aria-label', voiceLabel);
      voice?.setAttribute('title', voiceLabel);
      const theme = nav?.querySelector('.lab-theme');
      theme?.setAttribute('aria-label', Lab.L(Lab.UI.theme));
      theme?.setAttribute('title', Lab.L(Lab.UI.theme));
      nav?.querySelectorAll('.lab-lang button').forEach(button => {
        button.lang = button.dataset.lang === 'zh' ? 'zh-CN' : 'en';
        button.setAttribute('aria-pressed', button.dataset.lang === Lab.lang);
      });
      const demoLabel = motion.matches ? fields.reset : demoFrame ? fields.pause : fields.replay;
      write(demo, Lab.L(demoLabel));
      fine.setAttribute('aria-label', Lab.L(fields.fine));
      precision.setAttribute('aria-label', Lab.L(fields.precision));
      bandZoom.setAttribute('aria-label', Lab.L(fields.magnify));
      byId('mussel-photo').alt = Lab.L(fields.photo);
      byId('ruler-announcement').textContent = '';
      renderRuler();
      renderBands();
      renderInstrument();
    });

    function asText(value) {
      const template = document.createElement('template');
      template.innerHTML = value;
      return template.content.textContent.trim();
    }
    const staticSpeech = () => [...document.querySelectorAll('.round-skip, .round-lesson [data-zh], .round-lesson [data-zh-html], .round-lesson [data-nav]')].map(el => {
      const { en, zh, enHtml, zhHtml, nav, navZh } = el.dataset;
      if (nav) return pair(nav, navZh);
      if (zhHtml) return pair(asText(enHtml), asText(zhHtml));
      return pair((en ?? el.textContent).trim(), zh);
    });
    const heroExamples = reports.flatMap((_, place) => {
      const step = stepFor(place);
      return [12994, initial, middle, middle - step / 2, middle + step / 2].map(reading =>
        rulerDetails({ reading, place, center: middle }));
    });
    const bandExamples = [0, 1, 2].map(zoom => comparisonDetails({ zoom, sample: initial }));
    const instrumentExamples = Array.from({ length: 13 }, (_, i) => measurement(i - 6));
    const rulerSpeech = words => [
      ...words.spoken, ...words.tests, ...[words.raw, words.result, ...words.marks, ...words.edges].map(n => pair(n, n))
    ];
    const bandSpeech = words => [
      ...words.spoken, ...words.rows.map(row => row.current),
      ...[words.raw, concise(words.min), '13', concise(words.max)].map(n => pair(n, n))
    ];
    const instrumentSpeech = words => [
      ...words.spoken,
      pair(`${words.band.en} ${words.note.en}`, words.band.zh + words.note.zh),
      ...[words.signed, fixed(words.screen, 2), fixed(words.rounded, 1)].map(n => pair(n, n))
    ];
    // Free sliders use current-state speech. Collect the worked states plus each discrete caliper setting.
    Lab.readAll(() => speechRows([
      ...staticSpeech(), ...Object.values(fields),
      ...heroExamples.flatMap(rulerSpeech), ...rulerSpeech(rulerDetails(hero)),
      ...bandExamples.flatMap(bandSpeech), ...bandSpeech(comparisonDetails(comparison)),
      ...instrumentExamples.flatMap(instrumentSpeech),
      ...'0123456789'.split('').map(digit => pair(digit, digit)),
      pair('cm', 'cm'), pair('mm', 'mm'),
      ...[...lesson.querySelectorAll('.place-value, .band-row-foot > span, .caliper-figure .band-axis-labels span, .band-row-head strong')]
        .map(el => pair(el.textContent, el.textContent))
    ]));
    Lab.readAll(() => {
      const closed = [...lesson.querySelectorAll('details:not(.round-quiz):not([open])')];
      closed.forEach(element => { element.open = true; });
      try {
        return Lab.blockTexts?.(lesson) ?? [];
      } finally {
        closed.forEach(element => { element.open = false; });
      }
    });
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(speechRows([
        ...quiz.flatMap(q => [q.q, q.explain, ...q.options.map(o => typeof o === 'string' ? pair(o, o) : o)]),
        ...quiz.map(q => {
          const o = q.options[q.answer];
          return pair(Lab.UI.wrong.en + (o.en ?? o), Lab.UI.wrong.zh + (o.zh ?? o));
        }),
        Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
        ...quiz.map((_, i) => pair(...['en', 'zh'].map(lang => Lab.UI.q[lang].replace('{n}', i + 1).replace('{t}', quiz.length)))),
        ...Array.from({ length: quiz.length + 1 }, (_, i) =>
          pair(...['en', 'zh'].map(lang => Lab.UI.done[lang].replace('{s}', i).replace('{t}', quiz.length))))
      ]));
    }
  });
})();
