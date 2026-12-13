(() => {
  'use strict';

  const pair = (en, zh) => ({ en, zh });
  const text = {
    water: pair('Distilled water', '蒸馏水'),
    sugar: pair('Sugar water', '糖水'),
    salt: pair('Salt water', '盐水'),
    waterView: pair('The lens leaves out the tiny number of ions in very pure water.', '放大图省略了很纯的水中极少量的离子。'),
    sugarView: pair('The golden clusters are neutral sugar molecules. They jiggle without drifting toward either electrode.', '金色的小团代表不带电的蔗糖分子。它们做无规则运动，不会整体移向任何一极。'),
    saltView: pair('Round sodium ions drift right. Diamond-shaped chloride ions drift left.', '圆形的钠离子总体向右移动。菱形的氯离子总体向左移动。'),
    saltOff: pair('Watch the round sodium ions and diamond-shaped chloride ions. Without power, both move randomly.', '圆形代表钠离子，菱形代表氯离子。断电后，它们都只做无规则运动。'),
    zeroView: pair('At level zero, this cell contains only the reference water.', '浓度为 0 档时，这杯里只有用作参照的蒸馏水。'),
    noPower: pair('Power is off. Directed drift stops and all three meters read zero.', '电源已断开。粒子不再定向移动，三只表的读数都为零。'),
    noLens: pair('The liquid looks clear. Open the particle lens to look inside.', '液体看起来很清澈。打开放大镜看看里面。'),
    paused: pair('Motion is paused. The arrows show the direction of drift.', '动画已暂停。箭头表示离子的定向移动方向。'),
    still: pair('Motion is paused.', '动画已暂停。'),
    noSpeech: pair('This browser cannot speak live readings. You can see the readings below the particles.', '此浏览器无法朗读实时读数。读数显示在粒子图下方。'),
    recorded: pair('The readings match. Dissolved sugar adds no mobile ions in this model.', '两杯的读数相同。在这个模型中，蔗糖溶解后没有提供可移动的离子。'),
    recordedOff: pair('Both meters read zero with the power off. Switch it on and record again to compare the liquids.', '断电时两只表都读零。接通电源再记录，才能比较两杯液体。'),
    recordedZero: pair('Both cells contain only water at this level. Raise the concentration and record again to test sugar.', '这一档的两杯都只有水。调高浓度再记录，就能观察加入蔗糖的情况。'),
    crystal: pair('Solid. Salt ions alternate in a crystal. Whole sugar molecules are packed together.', '固体：钠离子和氯离子在晶体中交替排列。蔗糖分子紧挨在一起。'),
    firstDissolve: pair('Dissolving begins at the surface. Water surrounds the first ions and sugar molecules to leave.', '溶解从固体表面开始。水分子包围先离开固体的离子和蔗糖分子。'),
    moreDissolve: pair('More particles spread out. Each sugar molecule keeps its original shape.', '更多粒子分散开来。每个蔗糖分子仍保持原样。'),
    dissolved: pair('Dissolved. Sodium and chloride ions move separately. Sugar molecules spread out whole.', '完全溶解：钠离子和氯离子各自移动。完整的蔗糖分子分散在水中。')
  };

  const question = (q, options, explain) => ({ q, options, answer: 0, explain });
  const quiz = [
    question(pair('What carries charge through the salt water?', '盐水中，哪些粒子在移动时携带电荷？'), [
      pair('Mobile sodium and chloride ions', '能移动的钠离子和氯离子'),
      pair('Neutral water molecules', '不带电的水分子'),
      pair('Electrons moving freely through the salt water', '在盐水里自由移动的电子')
    ], pair('Dissolved ions carry electric charge as they move through the liquid.', '溶解在水中的离子移动时，会携带电荷。')),
    question(pair('What moves to carry current in the metal wires?', '金属导线中，什么粒子的定向移动形成电流？'), [
      pair('Electrons', '电子'), pair('Sodium ions from the liquid', '来自液体的钠离子'), pair('Sugar molecules', '蔗糖分子')
    ], pair('Electrons carry charge through the metal. In the solution, dissolved ions carry charge.', '电子在金属中搬运电荷，溶解的离子在液体中搬运电荷。')),
    question(pair('What happens to a sugar molecule as it dissolves?', '蔗糖溶解时，蔗糖分子会怎样？'), [
      pair('It stays whole and neutral.', '保持完整，整体不带电。'),
      pair('It splits into a sodium ion and a chloride ion.', '分成一个钠离子和一个氯离子。'),
      pair('It gains a positive charge.', '带上正电荷。')
    ], pair('Sugar molecules spread out among the water molecules and stay electrically neutral.', '蔗糖分子分散到水分子之间，仍然保持电中性。')),
    question(pair('Why measure distilled water as well as sugar water?', '测了糖水，为什么还要测蒸馏水？'), [
      pair('To get a baseline for comparison', '得到用于比较的基线读数'),
      pair('To see which liquid is clearer', '看看哪种液体更清澈'),
      pair('To find the mass of the sugar', '测出蔗糖的质量')
    ], pair('The baseline shows the reading with no added solute under the same setup.', '基线显示同一装置中没有加入溶质时的读数。')),
    question(pair('Which comparison isolates the effect of salt concentration?', '哪组对比能单独检验食盐浓度的影响？'), [
      pair('Change concentration. Keep the voltage, electrodes and temperature fixed.', '只改变浓度，保持电压、电极条件和温度相同。'),
      pair('Change concentration and move the electrodes closer together.', '改变浓度，同时缩小电极间距。'),
      pair('Change concentration and warm one sample.', '改变浓度，同时加热其中一份样品。')
    ], pair('Keeping everything else fixed lets you link the change in the reading to concentration.', '其他条件相同，才可以把读数的变化与浓度的变化联系起来。')),
    question(pair('Why does the salt water reading rise from level 2 to level 4?', '为什么盐水浓度从 2 档升到 4 档时，读数会升高？'), [
      pair('More mobile ions carry charge in the same volume.', '同样体积的盐水里，有更多离子在移动时携带电荷。'),
      pair('The push from the power source is stronger.', '电源提供的电压更高了。'),
      pair('Each sodium ion gets a larger charge.', '每个钠离子的带电量变大了。')
    ], pair('The number of ions from salt rises from four to eight. The voltage stays fixed.', '图中食盐提供的离子从 4 个增加到 8 个，电压保持不变。')),
    question(pair('Two clear samples give the same reading. What does that show?', '两杯清澈液体的读数相同。这说明什么？'), [
      pair('They carry the same measured current in this setup.', '在同一套装置里，测得的电流相同。'),
      pair('They must contain exactly the same substances.', '它们所含的物质一定完全相同。'),
      pair('Neither can contain a dissolved substance.', '两杯里一定都没有溶质。')
    ], pair('Different combinations of ions can give the same reading. Neutral solutes such as sugar can go unnoticed.', '不同的离子组合可能给出相同的读数。蔗糖等不带电的溶质也可能看不出来。')),
    question(pair('What changes when you switch off the power in the model?', '在模型中断开电源后，什么会发生变化？'), [
      pair('Directed drift stops, but particles still jiggle.', '定向移动停止，粒子仍做无规则运动。'),
      pair('All particles stop moving.', '所有粒子都停止运动。'),
      pair('The sodium and chloride ions lose their charge.', '钠离子和氯离子都失去电荷。')
    ], pair('Random motion continues. With power on, the electric field pushes charged particles in a direction.', '粒子的无规则运动仍在继续。接通电源时，电场让带电粒子产生定向移动。'))
  ];

  const $ = id => document.getElementById(id);
  const samples = [...document.querySelectorAll('[data-sample]')];
  const canvas = $('ion-canvas');
  const ctx = canvas.getContext('2d');
  const amount = $('ion-amount');
  const power = $('ion-power');
  const lens = $('ion-lens');
  const pause = $('ion-pause');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let selected = 'salt';
  let width = 0;
  let height = 0;
  let time = 0;
  let driftTime = 0;
  let inView = false;
  let frame = 0;
  let previous = 0;

  const level = () => Number(amount.value);
  const ions = sample => sample === 'salt' ? level() * 2 : 0;
  // One point represents the unresolved water baseline. The remaining points are qualitative.
  const modelCurrent = shownIons => 1 + shownIons * 7.5;
  const reading = sample => power.checked ? modelCurrent(ions(sample)) : 0;
  const motionPaused = () => pause.checked || reduceMotion.matches;
  const translateText = (id, entry) => {
    const target = $(id);
    const value = Lab.L(entry);
    if (target.textContent !== value) target.textContent = value;
  };
  const setRangeText = (range, setting, detail = '') => {
    const label = Lab.lang === 'zh' ? `${setting} 档，共 6 档` : `Level ${setting} of 6`;
    const separator = Lab.lang === 'zh' ? '。' : '. ';
    range.setAttribute('aria-valuetext', detail ? label + separator + detail : label);
  };

  function render() {
    samples.forEach(button => {
      const sample = button.dataset.sample;
      const value = reading(sample);
      button.setAttribute('aria-pressed', String(sample === selected));
      button.style.setProperty('--needle-angle', `${(-69 + value * 1.38).toFixed(1)}deg`);
      button.style.setProperty('--current-glow', value / 100);
      $(`${sample}-readout`).textContent = value;
    });
    $('ion-level').textContent = `${level()} / 6`;
    setRangeText(amount, level());
    translateText('ion-selected', text[selected]);
    $('ion-mobile').textContent = ions(selected);
    $('ion-current').textContent = reading(selected);
    $('ion-legend').hidden = !lens.checked;
    const hasSaltIons = selected === 'salt' && level() > 0;
    const sampleDescription = !lens.checked ? text.noLens
      : selected !== 'water' && level() === 0 ? text.zeroView
      : hasSaltIons && !power.checked ? text.saltOff : text[`${selected}View`];
    translateText('ion-sample-state', sampleDescription);
    const viewDescription = !power.checked ? text.noPower : motionPaused()
      ? (lens.checked && hasSaltIons ? text.paused : text.still) : '';
    translateText('ion-view-state', viewDescription);
    draw();
  }

  let recordedFinding;
  function recordComparison() {
    $('log-level').textContent = level();
    $('log-water').textContent = reading('water');
    $('log-sugar').textContent = reading('sugar');
    recordedFinding = !power.checked ? text.recordedOff : level() === 0 ? text.recordedZero : text.recorded;
    $('ion-log').hidden = false;
    translateText('ion-inference', recordedFinding);
  }

  let speechUnavailable = false;
  function readCurrent() {
    speechUnavailable = !window.speechSynthesis || !window.SpeechSynthesisUtterance;
    translateText('ion-speech-state', speechUnavailable ? text.noSpeech : '');
    if (speechUnavailable) return;
    const report = Lab.lang === 'zh'
      ? `${text[selected].zh}。溶质浓度 ${selected === 'water' ? 0 : level()} 档。溶质提供的可移动离子 ${ions(selected)} 个。模拟电流 ${reading(selected)} 格。`
      : `${text[selected].en}. Solute concentration level ${selected === 'water' ? 0 : level()}. Mobile ions from solute: ${ions(selected)}. Model current: ${reading(selected)} points.`;
    Lab.speak(report);
  }

  const dissolve = $('ion-dissolve');
  const phases = [text.crystal, text.firstDissolve, text.moreDissolve, text.dissolved];
  const spread = [[17,32], [49,26], [81,30], [30,58], [66,60], [85,75], [15,81], [49,85]];
  const particles = ['salt', 'sugar'].flatMap(kind => {
    const cell = $(`dissolve-${kind}`);
    return spread.map(([x, y], i) => {
      const particle = document.createElement('span');
      const positive = (i + Math.floor(i / 4)) % 2 === 0;
      const symbol = document.createElement('i');
      symbol.className = `ion-core ${kind === 'sugar' ? 'sugar' : positive ? 'sodium' : 'chloride'}`;
      symbol.textContent = kind === 'sugar' ? '' : positive ? '+' : '−';
      particle.append(symbol);
      cell.append(particle);
      return { particle, x, y, i };
    });
  });

  function renderDissolve() {
    const stage = Number(dissolve.value);
    const released = [[], [0, 3], [0, 3, 4, 7], [0, 1, 2, 3, 4, 5, 6, 7]][stage];
    particles.forEach(({ particle, x, y, i }) => {
      const inWater = released.includes(i);
      particle.style.setProperty('--x', inWater ? `${x}%` : `calc(50% + ${(i % 4 - 1.5) * 25}px)`);
      particle.style.setProperty('--y', inWater ? `${y}%` : `calc(58% + ${Math.floor(i / 4) * 25}px)`);
      particle.classList.toggle('dissolved', inWater);
    });
    const phaseName = Lab.lang === 'zh' ? ['固体', '开始溶解', '继续溶解', '完全溶解'] : ['Solid', 'Starting to dissolve', 'Partly dissolved', 'Fully dissolved'];
    dissolve.setAttribute('aria-valuetext', phaseName[stage]);
    translateText('dissolve-state', phases[stage]);
  }

  function renderTrials() {
    for (const trial of ['a', 'b']) {
      const range = $(`ion-trial-${trial}`);
      const setting = Number(range.value);
      const current = modelCurrent(setting * 2);
      $(`trial-level-${trial}`).textContent = `${setting} / 6`;
      $(`trial-reading-${trial}`).textContent = current;
      $(`trial-bar-${trial}`).style.setProperty('--reading', `${current}%`);
      setRangeText(range, setting, Lab.lang === 'zh' ? `电流 ${current} 格` : `Current ${current} points`);
    }
  }

  const riverSamples = [
    { date: pair('June 30–July 1, 2004', '2004 年 6 月 30 日至 7 月 1 日'), chloride: 16.5 },
    { date: pair('September 8–9, 2004', '2004 年 9 月 8 日至 9 日'), chloride: 19.5 }
  ];
  const riverChoices = [...document.querySelectorAll('[data-river]')];
  let riverIndex = 0;

  function renderRiver(announce = false) {
    const sample = riverSamples[riverIndex];
    riverChoices.forEach((button, i) => button.setAttribute('aria-pressed', String(i === riverIndex)));
    $('river-value').textContent = Lab.lang === 'zh' ? `${sample.chloride} 毫克/升` : `${sample.chloride} mg/L`;
    translateText('river-date', sample.date);
    $('river-bar').style.setProperty('--reading', `${sample.chloride / 30 * 100}%`);
    $('river-status').textContent = announce ? (Lab.lang === 'zh'
      ? `${sample.date.zh}，氯离子浓度为每升 ${sample.chloride} 毫克。`
      : `${sample.date.en}. Chloride: ${sample.chloride} milligrams per liter.`) : '';
  }

  const fract = n => n - Math.floor(n);
  const seed = (i, n) => fract(Math.sin((i + 1) * 12.9898 + n * 53.42) * 43758.5453);

  function line(points, color, weight) {
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.stroke();
  }

  function dot(x, y, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function label(value, x, y, color) {
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText(value, x, y);
  }

  function drawIon(x, y, positive) {
    if (positive) {
      dot(x, y, 10, '#89f1dc');
    } else {
      ctx.fillStyle = '#9dcdff';
      ctx.beginPath();
      ctx.moveTo(x, y - 12);
      ctx.lineTo(x + 12, y);
      ctx.lineTo(x, y + 12);
      ctx.lineTo(x - 12, y);
      ctx.fill();
    }
    label(positive ? '+' : '−', x, y, '#092536');
  }

  function drawParticles(left, right, top, bottom) {
    const span = right - left;
    const count = selected === 'salt' ? ions(selected) : selected === 'sugar' ? level() * 2 : 0;
    for (let i = 0; i < count; i++) {
      const phase = seed(i, 2) * Math.PI * 2;
      const positive = i % 2 === 0;
      const motion = selected === 'salt' ? (positive ? 1 : -1) * driftTime * 0.14 : 0;
      const across = fract(seed(i, 1) + motion + 0.027 * Math.sin(time * 2.7 + phase));
      const x = left + across * span;
      const y = top + seed(i, 3) * (bottom - top) + 5 * Math.sin(time * 2.2 + phase);
      if (selected === 'salt') {
        if (power.checked && !motionPaused()) {
          ctx.globalAlpha = Math.min(1, .25 + Math.min(across, 1 - across) * 13);
          const direction = positive ? 1 : -1;
          line([[x - direction * 8, y], [x - direction * 24, y]], positive ? '#89f1dc80' : '#9dcdff80', 2);
        }
        drawIon(x, y, positive);
        ctx.globalAlpha = 1;
      } else {
        dot(x - 4, y + 2, 6, '#dca85d');
        dot(x + 4, y - 3, 6, '#ffd78e');
        dot(x + 5, y + 4, 4, '#ffedc5');
      }
    }
  }

  function drawDriftGuides(left, right, surface, floor) {
    const guides = [[1, (2 * surface + floor) / 3, '#89f1dc'], [-1, (surface + 2 * floor) / 3, '#9dcdff']];
    for (const [direction, y, color] of guides) {
      const center = (right + left) / 2;
      const radius = (right - left) * .26;
      const start = center - radius * direction;
      const end = center + radius * direction;
      ctx.globalAlpha = motionPaused() ? .8 : .32;
      line([[start, y], [end, y], [end - direction * 8, y - 5]], color, 1.5);
      line([[end, y], [end - direction * 8, y + 5]], color, 1.5);
      ctx.globalAlpha = 1;
    }
  }

  function wireElectrons(left, right, center, top, joint) {
    if (!power.checked || !lens.checked) return;
    const run = center - 26 - left;
    const slope = joint - top;
    const total = run + slope;
    const speed = 9 + reading(selected) * 0.65;
    for (let i = 0; i < 4; i++) {
      const p = (i * total / 4 + driftTime * speed) % total;
      const q = total - p;
      dot(left + Math.max(0, p - slope), top + Math.max(0, slope - p), 2.4, '#d5f9ff');
      dot(right - Math.max(0, q - slope), top + Math.max(0, slope - q), 2.4, '#d5f9ff');
    }
  }

  function draw() {
    if (!ctx || width < 1 || height < 1) return;
    const center = width / 2;
    const inset = Math.max(13, width * 0.075);
    const left = inset + 22;
    const right = width - left;
    const rim = 52;
    const surface = 70;
    const floor = height - 11;
    const wireTop = 15;
    const joint = 48;

    ctx.clearRect(0, 0, width, height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const water = ctx.createLinearGradient(0, surface, 0, floor);
    water.addColorStop(0, '#216179');
    water.addColorStop(.48, '#123c55');
    water.addColorStop(1, '#102b43');

    ctx.beginPath();
    ctx.roundRect(inset, rim, width - inset * 2, floor - rim, [4, 4, 15, 15]);
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#b9e2f717';
    ctx.fillRect(inset, rim, width - inset * 2, floor - rim);
    ctx.fillStyle = water;
    ctx.fillRect(inset, surface, width - inset * 2, floor - surface);
    line([[inset, surface], [width - inset, surface]], '#9dd9df', 1.5);
    for (let i = 0; i < Math.round(width / 9); i++) {
      const x = inset + 4 + seed(i, 5) * (width - inset * 2 - 8);
      const y = surface + 5 + seed(i, 6) * (floor - surface - 10);
      dot(x + Math.sin(time * 1.25 + i) * 1.4, y + Math.cos(time * 1.5 + i) * 2, 1.4, '#9ddef733');
    }
    if (lens.checked) {
      if (selected === 'salt' && level() > 0 && power.checked) drawDriftGuides(left, right, surface, floor);
      drawParticles(left + 15, right - 15, surface + 16, floor - 16);
    }
    ctx.restore();
    ctx.beginPath();
    ctx.roundRect(inset, rim, width - inset * 2, floor - rim, [4, 4, 15, 15]);
    ctx.strokeStyle = '#7faebe';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    line([[center - 22, wireTop], [left, wireTop], [left, joint]], '#648fa4', 4);
    line([[center + 22, wireTop], [right, wireTop], [right, joint]], '#648fa4', 4);
    for (const x of [left, right]) {
      line([[x, joint], [x, floor - 16]], '#afcddb', 7);
      line([[x - 1.5, joint], [x - 1.5, floor - 16]], '#d8edf4', 1.4);
    }
    label('+', left, 34, '#ffe3a7');
    label('−', right, 34, '#b7d9ff');
    ctx.beginPath();
    ctx.roundRect(center - 24, 4, 48, 23, 6);
    ctx.fillStyle = '#1b4559';
    ctx.fill();
    label('+', center - 13, 16, '#ffd78e');
    dot(center, 15, 2.7, power.checked ? '#89f1dc' : '#7897a7');
    label('−', center + 13, 16, '#9dcdff');
    wireElectrons(left, right, center, wireTop, joint);
  }

  function sizeCanvas() {
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    draw();
  }

  function tick(now) {
    const step = previous ? Math.min((now - previous) / 1000, .05) : 0;
    previous = now;
    time += step;
    if (power.checked) driftTime += step;
    draw();
    frame = requestAnimationFrame(tick);
  }

  function syncAnimation() {
    if (ctx && inView && !motionPaused() && !document.hidden) {
      if (!frame) frame = requestAnimationFrame(tick);
    } else {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = 0;
      draw();
    }
  }

  // The shared block reader covers visible prose. Include controls, closed notes and finite states here.
  const clipPair = entry => [[entry.en, 'en'], [entry.zh, 'zh']];
  const clips = [...document.querySelectorAll('[data-ion-read], .ion-deeper p')]
    .flatMap(el => clipPair(pair(el.textContent.trim(), el.dataset.zh)))
    .concat(Object.values(text).flatMap(clipPair), [...document.querySelectorAll('[data-nav]')]
      .flatMap(el => clipPair(pair(el.dataset.nav, el.dataset.navZh))));
  Lab.readAll(() => clips);
  if (Lab.collectAll) {
    const { right, wrong, nextQ, again, q, done } = Lab.UI;
    const quizClips = [right, nextQ, again, ...quiz.flatMap(question => {
      const answer = question.options[question.answer];
      const correction = pair(wrong.en + answer.en, wrong.zh + answer.zh);
      return [question.q, ...question.options, question.explain, correction];
    })];
    for (let n = 1; n <= quiz.length; n++) {
      quizClips.push(pair(q.en.replace('{n}', n).replace('{t}', quiz.length), q.zh.replace('{n}', n).replace('{t}', quiz.length)));
    }
    for (let score = 0; score <= quiz.length; score++) {
      quizClips.push(pair(done.en.replace('{s}', score).replace('{t}', quiz.length), done.zh.replace('{s}', score).replace('{t}', quiz.length)));
    }
    Lab.registerPool(quizClips.flatMap(clipPair));
  }

  Lab.ready(() => {
    // The shared nav filters out catalog entries flagged as coming soon before publication.
    const preview = !Lab.topic && Lab.subject?.soon?.find(topic => topic.id === document.body.dataset.topic);
    const crumb = document.querySelector('.lab-nav .crumb');
    const nav = document.querySelector('.lab-nav');
    const home = nav?.querySelector('.home');
    const subjectLink = crumb?.querySelector('a');
    const voice = nav?.querySelector('.lab-voice');
    const theme = nav?.querySelector('.lab-theme');
    if (preview && crumb) {
      const current = document.createElement('span');
      current.className = 't';
      current.setAttribute('aria-current', 'page');
      crumb.append(current);
      Lab.onLang(() => {
        current.textContent = `/ ${Lab.L(preview)}`;
        document.title = `${Lab.L(preview)} · ${Lab.L(Lab.UI.home)}`;
      });
    }
    samples.forEach(button => button.addEventListener('click', () => {
      selected = button.dataset.sample;
      render();
    }));
    [amount, power, lens].forEach(control => control.addEventListener('input', render));
    pause.addEventListener('input', () => { syncAnimation(); render(); });
    dissolve.addEventListener('input', renderDissolve);
    ['ion-trial-a', 'ion-trial-b'].forEach(id => $(id).addEventListener('input', renderTrials));
    riverChoices.forEach((button, index) => button.addEventListener('click', () => {
      riverIndex = index;
      renderRiver(true);
    }));
    $('ion-capture').addEventListener('click', recordComparison);
    $('ion-listen').addEventListener('click', readCurrent);
    new ResizeObserver(sizeCanvas).observe(canvas);
    new IntersectionObserver(entries => {
      inView = entries[0].isIntersecting;
      syncAnimation();
    }).observe(canvas);
    function updateMotionPreference() {
      pause.closest('label').hidden = reduceMotion.matches;
      syncAnimation();
      render();
    }
    reduceMotion.addEventListener('change', updateMotionPreference);
    document.addEventListener('visibilitychange', syncAnimation);
    const quizHost = $('ion-quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const questionText = quizHost.querySelector('.qtext');
    questionText.tabIndex = -1;
    const feedback = quizHost.querySelector('.feedback');
    feedback.classList.add('pline');
    feedback.tabIndex = -1;
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) feedback.focus({ preventScroll: true });
      if (event.target.closest('.qnext')) questionText.focus();
    });
    updateMotionPreference();
    Lab.onLang(() => {
      render();
      renderDissolve();
      renderTrials();
      renderRiver();
      translateText('ion-inference', recordedFinding);
      translateText('ion-speech-state', speechUnavailable ? text.noSpeech : '');
      document.querySelectorAll('[data-zh-alt], [data-zh-label]').forEach(el => {
        const attr = el.hasAttribute('data-zh-alt') ? 'alt' : 'aria-label';
        const zh = el.dataset.zhAlt ?? el.dataset.zhLabel;
        if (!el.dataset.enAttribute) el.dataset.enAttribute = el.getAttribute(attr);
        el.setAttribute(attr, Lab.L(pair(el.dataset.enAttribute, zh)));
      });
      $('ion-phet').href = `https://phet.colorado.edu/${Lab.lang === 'zh' ? 'zh_CN' : 'en'}/simulations/sugar-and-salt-solutions`;
      home?.setAttribute('aria-label', Lab.L(Lab.UI.home));
      subjectLink?.setAttribute('aria-label', Lab.L(Lab.subject));
      voice?.setAttribute('aria-label', Lab.L(pair('Read-aloud voice', '朗读声音')));
      if (voice) voice.title = voice.getAttribute('aria-label');
      theme?.setAttribute('aria-label', Lab.L(Lab.UI.theme));
      if (theme) theme.title = theme.getAttribute('aria-label');
      nav?.querySelectorAll('.lab-lang button').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang));
      });
    });
  });
})();
