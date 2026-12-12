(() => {
  'use strict';

  const pair = (en, zh) => ({ en, zh });
  const question = (q, options, answer, explain) => ({ q, options, answer, explain });
  const quiz = [
    question(
      pair('Both lamps are disconnected. What does each meter read?', '两盏灯都断开时，每只电压表测得的是什么？'),
      [pair('The open-circuit voltage', '开路电压'), pair('The lamp’s current', '灯的电流'), pair('The internal voltage drop', '电池内部的电压降'), pair('The lamp’s power', '灯的功率')],
      0,
      pair('With the lamp path open, there is no current in the model. The meter reads the cell’s open-circuit voltage.', '灯的支路断开时，模型中没有电流，电压表测得的是电池的开路电压。')
    ),
    question(
      pair('Two cells read 1.50 V with their lamps disconnected. What do you know about the cells?', '灯断开时，两节电池的读数都是 1.50 伏。这个读数能说明什么？'),
      [pair('They have equal internal resistance', '它们的内阻相同'), pair('They will deliver equal power to identical lamps', '它们会给相同的灯提供相同的功率'), pair('Their open-circuit voltages match', '它们的开路电压相同'), pair('They have the same remaining energy', '它们剩余的能量相同')],
      2,
      pair('The reading only compares voltage with no load. Connect the same load to each cell to compare their loaded voltages.', '这两个读数只比较了空载时的电压。要比较带负载时的端电压，需给两节电池接上相同的负载。')
    ),
    question(
      pair('You want to compare a fresh and a used cell. Which test is fairest?', '要比较新电池和用过的电池，哪种测试最公平？'),
      [pair('Use 2 Ω for the fresh cell and 12 Ω for the used cell', '新电池接 2 欧姆，用过的电池接 12 欧姆'), pair('Measure both across their terminals under the same 2 Ω load', '分别接上同样的 2 欧姆负载，再测两节电池的端电压'), pair('Read one unloaded and one with a lamp', '一节空载测量，另一节接上灯再测量'), pair('Change both the cells and the lamps between readings', '两次测量之间同时更换电池和灯')],
      1,
      pair('The load affects current and terminal voltage. Keeping the load equal isolates differences between the cells.', '负载会影响电流和端电压。保持负载相同，才能看出电池本身的差别。')
    ),
    question(
      pair('A cell’s lamp resistance drops from 8 Ω to 2 Ω. What changes in this model?', '同一节电池所接的灯从 8 欧姆换成 2 欧姆。模型中的电流和压降怎样变化？'),
      [pair('Current falls and the internal drop grows', '电流减小，内部电压降增大'), pair('Current and the internal drop both fall', '电流和内部电压降都减小'), pair('Current is unchanged', '电流不变'), pair('Current and the internal drop both grow', '电流和内部电压降都增大')],
      3,
      pair('Lower lamp resistance reduces the total resistance. More current flows through the same internal resistance, so Ir grows.', '灯的电阻减小，总电阻也减小。流过同一内阻的电流增大，所以 Ir 增大。')
    ),
    question(
      pair('A cell has E = 1.50 V and r = 1.00 Ω. It supplies 0.50 A. What is its terminal voltage?', '一节电池的电动势 E 为 1.50 伏，内阻 r 为 1.00 欧姆，供电电流是 0.50 安培。它的端电压是多少？'),
      [pair('0.50 V', '0.50 伏'), pair('1.00 V', '1.00 伏'), pair('1.50 V', '1.50 伏'), pair('2.00 V', '2.00 伏')],
      1,
      pair('The internal drop is 0.50 A × 1.00 Ω = 0.50 V. Subtract it from 1.50 V to get 1.00 V.', '内部电压降为 0.50 安培乘以 1.00 欧姆，等于 0.50 伏。用 1.50 伏减去它，得到 1.00 伏。')
    ),
    question(
      pair('As the lamp glows, what does the internal drop show in this model?', '灯亮着时，电池内部的电压降反映了什么？'),
      [pair('Some energy changes to thermal energy inside the cell', '一部分能量在电池内部转化为热能'), pair('Some electric charge disappears', '一部分电荷消失了'), pair('The cell makes light inside its case', '电池内部发光'), pair('There are two different currents in the loop', '同一回路中有两股大小不同的电流')],
      0,
      pair('The same current passes through the internal resistance and the lamp. Some energy becomes heat inside the cell.', '流过内阻和灯的电流相同。一部分能量在电池内部转化为热。')
    ),
    question(
      pair('Which feature of a real flashlight does this model simplify?', '这个模型简化了手电筒的哪个实际情况？'),
      [pair('A lamp needs a closed path for current', '灯需要闭合回路才有电流'), pair('A battery has two terminals', '电池有两个接线端'), pair('A real filament’s resistance can change as it heats', '实际灯丝的电阻会随温度升高而变化'), pair('A voltmeter compares two points', '电压表测量两点之间的电压')],
      2,
      pair('Each slider setting uses a fixed lamp resistance. A real bulb’s resistance changes as the filament heats.', '滑块每停在一处，模型就用一个固定的灯丝电阻。实际灯丝受热时，电阻会变。')
    )
  ];

  const emf = 1.5;
  const cells = [0.2, 1];
  const openNote = pair('Switch open · Neither lamp draws current.', '开关断开 · 两盏灯都没有电流通过。');
  const closedNote = pair('Switch closed · Both lamps draw current.', '开关闭合 · 两盏灯都有电流通过。');
  const sourceNames = [pair('Fresh cell', '新电池'), pair('Used cell', '用过的电池')];
  const measurementLabels = {
    emf: pair('Open-circuit voltage', '开路电压'),
    terminal: pair('Terminal voltage', '端电压'),
    load: pair('Lamp resistance', '灯的电阻'),
    power: pair('Lamp power', '灯的功率'),
    current: pair('Loop current', '回路电流'),
    resistance: pair('Internal resistance', '内阻'),
    drop: pair('Drop inside the cell', '电池内部的电压降'),
    gap: pair('Gap between readings', '两节电池的读数相差'),
    trialOne: pair('Trial 1', '第一次测量'),
    trialTwo: pair('Trial 2', '第二次测量')
  };
  const formulaLabels = {
    current: pair('I equals E divided by the sum of capital R and lowercase r.', '电流 I 等于 E 除以大写 R 与小写 r 的和。'),
    voltage: pair('Terminal voltage equals E minus I times r.', '端电压等于 E 减去 I 与 r 的乘积。')
  };
  const videoTitle = pair('Khan Academy India · Cells, terminal voltage and internal resistance', 'Khan Academy India · 电池、端电压与内阻');
  const pageTitle = pair('A Battery’s Voltage Dips Under Load', '一接用电器，电池电压就下降');
  const voiceLabel = pair('Read-aloud voice', '朗读声音');
  const unitWords = {
    V: pair('volts', '伏'),
    W: pair('watts', '瓦'),
    A: pair('amps', '安培'),
    'Ω': pair('ohms', '欧姆')
  };
  const format = (value, unit, digits = 2) => value.toFixed(digits) + ' ' + unit;
  // Differences use the same hundredths of a volt students can read on the meters.
  const readingDifference = (higher, lower) => Number(higher.toFixed(2)) - Number(lower.toFixed(2));

  function measure(load, resistance, connected = true) {
    const current = connected ? emf / (load + resistance) : 0;
    return { current, terminal: emf - current * resistance, power: current * current * load };
  }

  Lab.ready(() => {
    const { $, $$, L } = Lab;
    const stage = $('#lamp-stage');
    const cutaway = $('#cutaway');
    const status = $('[data-stage-status]');
    const lampSwitches = $$('[data-lamp-switch]');
    const loads = $$('[data-load]');
    const loadValues = $$('[data-load-value]');
    const inspectButtons = $$('[data-inspect]');
    const fixtures = $$('[data-fixture]').map(box => ({
      box, terminal: $('[data-terminal]', box), power: $('[data-power]', box)
    }));
    const bars = $$('[data-split]').map(box => ({
      box, terminal: $('[data-outside]', box), drop: $('[data-drop]', box)
    }));
    const trials = $$('[data-trial]').map(box => ({
      input: $('input', box), load: $('[data-trial-load]', box), gap: $('[data-gap]', box),
      bars: $$('.trial-bar', box), meters: $$('[data-trial-voltage]', box)
    }));
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const description = $('meta[name="description"]');
    const descriptionEn = description.content;
    const photo = $('.battery-photo img');
    const photoAlt = pair(photo.alt, photo.dataset.altZh);
    const formulas = $$('[data-formula]');
    const currentValue = $('#inside-current');
    const internalResistance = $('#inside-r');
    // Save both versions before shared pinyin can add pronunciation markup to visible text.
    const markupText = html => {
      const template = document.createElement('template');
      template.innerHTML = html;
      return template.content.textContent.trim();
    };
    const staticText = $$('main [data-zh], main [data-zh-html]').map(el => el.dataset.zhHtml
      ? pair(markupText(el.dataset.enHtml ?? el.innerHTML), markupText(el.dataset.zhHtml))
      : pair(el.dataset.en ?? el.textContent.trim(), el.dataset.zh));
    const sections = $$('main [data-nav]').map(el => pair(el.dataset.nav, el.dataset.navZh));
    let connected = reduced.matches;
    let load = Number(loads[0].value);
    let inspected = 1;
    let pendingDemo;
    let observer;

    function render() {
      const readings = cells.map(r => measure(load, r, connected));
      lampSwitches.forEach(button => button.setAttribute('aria-pressed', String(connected)));
      cutaway.dataset.connected = String(connected);
      const note = L(connected ? closedNote : openNote);
      if (status.dataset.note !== note) {
        status.textContent = note;
        status.dataset.note = note;
      }
      for (const input of loads) {
        input.value = load;
        input.setAttribute('aria-valuetext', speechValue(load, 'Ω', 0));
      }
      loadValues.forEach(output => { output.textContent = format(load, 'Ω', 0); });
      readings.forEach(({ terminal, power }, index) => {
        const fixture = fixtures[index];
        const bar = bars[index];
        fixture.terminal.textContent = bar.terminal.textContent = format(terminal, 'V');
        fixture.power.textContent = format(power, 'W');
        fixture.box.style.setProperty('--glow', Math.min(1, 0.95 * Math.pow(power, 0.92)));
        bar.drop.textContent = format(readingDifference(emf, terminal), 'V');
        bar.box.style.setProperty('--terminal-share', terminal / emf);
      });
      inspectButtons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === inspected)));
      const current = readings[inspected].current;
      currentValue.textContent = format(current, 'A', 3);
      internalResistance.textContent = format(cells[inspected], 'Ω');
      cutaway.style.setProperty('--flow-period', (1.85 - current * 1.65) + 's');
    }

    function stopDemo() {
      clearTimeout(pendingDemo);
      observer?.disconnect();
    }

    function renderTrial(trial) {
      const resistance = Number(trial.input.value);
      const readings = cells.map(r => measure(resistance, r).terminal);
      trial.load.value = format(resistance, 'Ω', 0);
      trial.input.setAttribute('aria-valuetext', speechValue(resistance, 'Ω', 0));
      trial.gap.textContent = format(readingDifference(readings[0], readings[1]), 'V');
      readings.forEach((voltage, i) => {
        trial.meters[i].textContent = format(voltage, 'V');
        trial.bars[i].style.setProperty('--trial-share', voltage / emf);
      });
    }

    function speechValue(value, unit, digits) {
      const separator = Lab.lang === 'zh' ? '' : ' ';
      return value.toFixed(digits) + separator + L(unitWords[unit]);
    }

    function sayMeasurement(label, value, unit, digits = 2) {
      return L(label) + (Lab.lang === 'zh' ? '，' : ', ') + speechValue(value, unit, digits);
    }

    function speakParts(parts) {
      const stop = Lab.lang === 'zh' ? '。' : '. ';
      Lab.speak(parts.join(stop) + stop.trimEnd());
    }

    lampSwitches.forEach(button => button.addEventListener('click', () => {
      stopDemo();
      connected = !connected;
      render();
    }));
    $('#lamp-replay').addEventListener('click', () => {
      stopDemo();
      connected = false;
      render();
      pendingDemo = setTimeout(() => { connected = true; render(); }, 850);
    });
    loads.forEach(input => input.addEventListener('input', () => {
      stopDemo();
      load = Number(input.value);
      connected = true;
      render();
    }));
    inspectButtons.forEach((button, index) => button.addEventListener('click', () => {
      inspected = index;
      render();
    }));
    trials.forEach(trial => trial.input.addEventListener('input', () => renderTrial(trial)));

    $('#read-bench').addEventListener('click', () => {
      const parts = [sayMeasurement(measurementLabels.load, load, 'Ω', 0)];
      cells.forEach((r, i) => {
        const reading = measure(load, r, connected);
        parts.push(L(sourceNames[i]), sayMeasurement(measurementLabels.terminal, reading.terminal, 'V'),
          sayMeasurement(measurementLabels.power, reading.power, 'W'));
      });
      speakParts(parts);
    });
    $('#read-model').addEventListener('click', () => {
      const parts = [
        sayMeasurement(measurementLabels.emf, emf, 'V'),
        sayMeasurement(measurementLabels.load, load, 'Ω', 0)
      ];
      cells.forEach((r, i) => {
        const reading = measure(load, r, connected);
        parts.push(L(sourceNames[i]), sayMeasurement(measurementLabels.resistance, r, 'Ω'),
          sayMeasurement(measurementLabels.current, reading.current, 'A', 3),
          sayMeasurement(measurementLabels.terminal, reading.terminal, 'V'),
          sayMeasurement(measurementLabels.drop, readingDifference(emf, reading.terminal), 'V'));
      });
      speakParts(parts);
    });
    $('#read-trials').addEventListener('click', () => {
      const parts = [];
      trials.forEach(({ input }, index) => {
        const resistance = Number(input.value);
        const [fresh, used] = cells.map(r => measure(resistance, r).terminal);
        parts.push(L(index === 0 ? measurementLabels.trialOne : measurementLabels.trialTwo),
          sayMeasurement(measurementLabels.load, resistance, 'Ω', 0),
          sayMeasurement(sourceNames[0], fresh, 'V'), sayMeasurement(sourceNames[1], used, 'V'),
          sayMeasurement(measurementLabels.gap, readingDifference(fresh, used), 'V'));
      });
      speakParts(parts);
    });

    const video = $('#battery-video');
    const videoFrame = $('#video-frame');
    video.addEventListener('toggle', () => {
      if (!video.open || videoFrame.firstChild) return;
      const iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube-nocookie.com/embed/gwSbQBo55QI';
      iframe.title = L(videoTitle);
      iframe.allow = 'encrypted-media; picture-in-picture; fullscreen';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.allowFullscreen = true;
      videoFrame.append(iframe);
    });

    function localize() {
      render();
      trials.forEach(renderTrial);
      formulas.forEach(el => {
        const spoken = L(formulaLabels[el.dataset.formula]);
        el.setAttribute('aria-label', spoken);
        el.dataset.readPara = JSON.stringify([spoken]);
      });
      photo.alt = L(photoAlt);
      document.title = L(pageTitle) + ' · ' + L(Lab.UI.home);
      description.content = Lab.lang === 'zh' ? description.dataset.contentZh : descriptionEn;
      for (const [selector, text] of [['.lab-voice', voiceLabel], ['.lab-theme', Lab.UI.theme]]) {
        const button = $(selector);
        button.title = L(text);
        button.setAttribute('aria-label', L(text));
      }
      $$('.lab-lang button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang)));
      if (videoFrame.firstElementChild) videoFrame.firstElementChild.title = L(videoTitle);
    }
    Lab.onLang(localize);

    const bilingualRows = texts => texts.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
    const strings = [openNote, closedNote, videoTitle, photoAlt, voiceLabel, ...sourceNames,
      ...sections, ...staticText, ...Object.values(measurementLabels), ...Object.values(formulaLabels),
      Lab.UI.theme, Lab.UI.right, Lab.UI.nextQ, Lab.UI.again];
    Lab.readAll(() => bilingualRows(strings));
    if (Lab.collectAll) {
      const quizText = quiz.flatMap(({ q, options, answer, explain }) => {
        const correct = options[answer];
        return [q, ...options, explain, pair(Lab.UI.wrong.en + correct.en, Lab.UI.wrong.zh + correct.zh)];
      });
      const quizLabel = (label, token, value) => {
        const formatLabel = text => text.replace(token, value).replace('{t}', quiz.length);
        return pair(formatLabel(label.en), formatLabel(label.zh));
      };
      const progress = quiz.map((_, i) => quizLabel(Lab.UI.q, '{n}', i + 1));
      const results = Array.from({ length: quiz.length + 1 }, (_, score) => quizLabel(Lab.UI.done, '{s}', score));
      Lab.registerPool(bilingualRows([...quizText, ...progress, ...results]));
    }
    const quizBox = $('#quiz');
    Lab.quiz(quizBox, quiz, { count: quiz.length });
    const quizQuestion = $('.qtext', quizBox);
    const feedback = $('.feedback', quizBox);
    const next = $('.qnext', quizBox);
    quizQuestion.tabIndex = -1;
    feedback.classList.add('pline');
    feedback.id = 'quiz-feedback';
    $('.explain', quizBox).id = 'quiz-explanation';
    const readQuizResult = () => $('span[data-noread]', quizQuestion)?.removeAttribute('data-noread');
    Lab.onLang(readQuizResult);
    quizBox.addEventListener('click', event => {
      if (event.target.closest('.opt')) {
        next.setAttribute('aria-describedby', 'quiz-feedback quiz-explanation');
        next.focus();
      } else if (event.target === next) {
        next.removeAttribute('aria-describedby');
        readQuizResult();
        quizQuestion.focus();
      }
    });

    if (!reduced.matches) {
      const show = () => {
        observer?.disconnect();
        pendingDemo = setTimeout(() => { connected = true; render(); }, 700);
      };
      if ('IntersectionObserver' in window) {
        observer = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) show(); }, { threshold: 0.45 });
        observer.observe(stage);
      } else {
        show();
      }
    }
    if ('IntersectionObserver' in window) {
      const modelVisibility = new IntersectionObserver(([entry]) => {
        cutaway.dataset.inView = String(entry.isIntersecting);
      }, { threshold: 0.2 });
      cutaway.dataset.inView = 'false';
      modelVisibility.observe($('.circuit-art', cutaway));
    }
  });
})();
