(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const text = {
    plantA: pair('Plant A', '植株 A'),
    plantB: pair('Plant B', '植株 B'),
    round: pair('Round', '圆粒'),
    wrinkled: pair('Wrinkled', '皱粒'),
    pick: pair('Choose a plant to see its tray. To cross, drag the wrinkled parent onto a pod. You can also select the parent, then a pod.', '选一株查看种子盘。可把皱粒亲本拖到豆荚上，也可先选皱粒亲本，再选豆荚。'),
    armed: pair('Wrinkled parent selected. Choose either pod to start a new cross.', '已选中皱粒亲本。选一个豆荚开始测交。'),
    retry: pair('Drop onto a pod to cross, or select the wrinkled parent and then a pod.', '请拖到豆荚上，或先选皱粒亲本，再选豆荚。'),
    crossedA: pair('Plant A was crossed. Its first seed is in the tray.', '植株 A 已完成测交。第一粒种子已放入种子盘。'),
    crossedB: pair('Plant B was crossed. Its first seed is in the tray.', '植株 B 已完成测交。第一粒种子已放入种子盘。'),
    example: pair('This sample starts with the four seeds shown above.', '这盘先放入上方展示的四粒种子。'),
    trial: pair('This sample comes from a new cross with the rr parent.', '这是与 rr 亲本重新测交得到的样本。'),
    onlyRound: pair('All round so far. The parent could still be RR or Rr.', '目前全是圆粒。待测亲本可能是 RR，也可能是 Rr。'),
    hasWrinkles: pair('A wrinkled seed got an r from each parent. In this model, the round-seeded parent must be Rr.', '皱粒从两个亲本各得到一个 r。按本模型，待测圆粒亲本一定是 Rr。'),
    full: pair('The tray is full. Start a new sample to cross again.', '种子盘已满。换一批种子就能再做一次测交。'),
    lensRound: pair('Latest seed: round', '最新一粒：圆粒'),
    lensWrinkled: pair('Latest seed: wrinkled', '最新一粒：皱粒'),
    RR: pair('With RR, every seed is Rr and round.', '待测亲本为 RR 时，子代全是 Rr，都是圆粒。'),
    Rr: pair('With Rr, each seed has an equal chance of being round or wrinkled.', '待测亲本为 Rr 时，每粒子代成为圆粒或皱粒的概率各为一半。'),
    readRR: pair('In the RR model, the unknown parent always passes on capital R. The tester passes on lowercase r. All offspring are round.', '在 RR 模型中，待测亲本只传下大写 R。测交亲本传下小写 r。子代全是圆粒。'),
    readRr: pair('In the Rr model, the unknown parent passes on capital R or lowercase r with equal chance. The tester passes on lowercase r. Each seed is equally likely to be round or wrinkled.', '在 Rr 模型中，待测亲本传下大写 R 或小写 r 的机会相等。测交亲本传下小写 r。子代为圆粒或皱粒的机会相等。'),
    curriculum: pair('PEP Grade 8, Book 2 · Heredity and variation', '人教版八年级下册 · 生物的遗传与变异'),
    voice: pair('Read-aloud voice', '朗读声音')
  };

  const capacity = 24;
  const opening = {
    a: ['round', 'round', 'round', 'round'],
    b: ['round', 'round', 'round', 'wrinkled']
  };
  const plants = {
    a: { name: text.plantA, genotype: 'RR', seeds: [...opening.a], example: true },
    b: { name: text.plantB, genotype: 'Rr', seeds: [...opening.b], example: true }
  };
  const exhibit = $('#peaExhibit');
  exhibit.classList.add('opening-pending');
  const podButtons = $$('[data-plant]');
  const tester = $('#tester');
  const trayGrid = $('#trayGrid');
  const revealOne = $('#revealOne');
  const revealFour = $('#revealFour');
  const slider = $('#streakSize');
  const streakDots = $('#streakDots');
  const streakMeter = $('#streakMeter');
  const modelButtons = $$('[data-model]');
  const archiveButtons = $$('[data-sort]');
  let active = 'b';
  let model = 'Rr';
  let armed = false;
  let testerStatus = text.pick;

  const seed = (shape, index = 0, extra = '') => `<i class="pea seed-${shape} ${extra}" style="--seed-i:${index}" aria-hidden="true"></i>`;
  const wrinkledCount = seeds => seeds.filter(shape => shape === 'wrinkled').length;
  $('#podA').innerHTML = opening.a.map((shape, i) => seed(shape, i)).join('');
  $('#podB').innerHTML = opening.b.map((shape, i) => seed(shape, i)).join('');

  function renderTray(animateFrom = Infinity) {
    const plant = plants[active];
    const seeds = plant.seeds;
    const wrinkles = wrinkledCount(seeds);
    const keep = Math.max(8, Math.ceil(seeds.length / 8) * 8);
    const slots = Array.from({ length: keep }, (_, i) => {
      const shape = seeds[i];
      return `<span class="tray-slot">${shape ? seed(shape, Math.max(0, i - animateFrom), i >= animateFrom ? 'new-seed' : '') : ''}</span>`;
    });
    trayGrid.innerHTML = slots.join('');
    const recent = seeds.at(-1);
    const lens = $('#lensSeed');
    if (lens.dataset.shape !== recent || animateFrom < seeds.length) {
      lens.dataset.shape = recent;
      lens.innerHTML = seed(recent, 0, animateFrom < seeds.length ? 'new-seed' : '');
    }
    $('#lensCaption').textContent = L(recent === 'round' ? text.lensRound : text.lensWrinkled);
    $('#trayPlant').textContent = L(plant.name);
    $('#sampleKind').textContent = L(plant.example ? text.example : text.trial);
    $('#roundCount').textContent = seeds.length - wrinkles;
    $('#wrinkleCount').textContent = wrinkles;
    $('#totalCount').textContent = seeds.length;
    const full = seeds.length === capacity;
    revealOne.setAttribute('aria-disabled', String(full));
    revealFour.setAttribute('aria-disabled', String(full));
    $('#trayInsight').textContent = L(wrinkles ? text.hasWrinkles : text.onlyRound);
    $('#trayFull').hidden = !full;
    $('#trayFull').textContent = L(text.full);
  }

  function renderSelection() {
    podButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.plant === active)));
    exhibit.toggleAttribute('data-armed', armed);
    tester.setAttribute('aria-pressed', String(armed));
    $('#testerHint').textContent = L(armed ? text.armed : testerStatus);
  }

  function pickPlant(key, cross = false) {
    active = key;
    armed = false;
    testerStatus = cross ? (key === 'a' ? text.crossedA : text.crossedB) : text.pick;
    renderSelection();
    if (cross) startSample();
    else renderTray();
  }

  function startSample() {
    const plant = plants[active];
    plant.example = false;
    plant.seeds = [];
    reveal(1);
  }

  function reveal(number) {
    const plant = plants[active];
    const start = plant.seeds.length;
    const end = Math.min(capacity, start + number);
    if (start === end) return;
    for (let i = start; i < end; i++) {
      const passesR = plant.genotype === 'RR' || Math.random() < .5;
      plant.seeds.push(passesR ? 'round' : 'wrinkled');
    }
    renderTray(start);
  }

  function playOpening() {
    exhibit.classList.remove('pods-opening', 'opening-pending');
    // Flush once so a replay can restart the two valve animations together.
    void exhibit.offsetWidth;
    exhibit.classList.add('pods-opening');
  }

  $('#replayPods').addEventListener('click', playOpening);
  revealOne.addEventListener('click', () => reveal(1));
  revealFour.addEventListener('click', () => reveal(4));
  $('#newSample').addEventListener('click', startSample);
  $('#restoreSample').addEventListener('click', () => {
    const plant = plants[active];
    plant.example = true;
    plant.seeds = [...opening[active]];
    renderTray(0);
  });
  podButtons.forEach(button => button.addEventListener('click', () => pickPlant(button.dataset.plant, armed)));

  // The tester can be tapped, operated with a keyboard, or dragged with mouse or touch.
  let drag = null;
  let swallowClick = false;
  tester.addEventListener('click', event => {
    if (swallowClick && event.detail) return;
    armed = !armed;
    testerStatus = text.pick;
    renderSelection();
  });
  tester.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    swallowClick = false;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, ghost: null, target: null };
    tester.setPointerCapture(event.pointerId);
  });
  tester.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.id) return;
    if (!drag.ghost) {
      if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 8) return;
      drag.ghost = document.createElement('span');
      drag.ghost.className = 'pea-btn drag-tester';
      drag.ghost.setAttribute('aria-hidden', 'true');
      drag.ghost.innerHTML = `${seed('wrinkled')}<b>rr</b>`;
      document.body.appendChild(drag.ghost);
      armed = true;
      renderSelection();
    }
    drag.ghost.style.transform = `translate(${event.clientX}px, ${event.clientY}px) translate(-50%, -50%)`;
    const target = podAt(event);
    if (target !== drag.target) {
      drag.target?.classList.remove('drop-hover');
      target?.classList.add('drop-hover');
      drag.target = target;
    }
  });
  function podAt(event) {
    return document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-plant]');
  }
  function finishDrag(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const { ghost, target } = drag;
    drag = null;
    if (!ghost) {
      if (event.type === 'pointerup' && !tester.contains(document.elementFromPoint(event.clientX, event.clientY))) {
        swallowClick = true;
      }
      return;
    }
    ghost.remove();
    target?.classList.remove('drop-hover');
    swallowClick = event.type === 'pointerup';
    const drop = swallowClick ? podAt(event) : null;
    if (drop) {
      pickPlant(drop.dataset.plant, true);
      drop.focus({ preventScroll: true });
    } else {
      armed = false;
      testerStatus = swallowClick ? text.retry : text.pick;
      renderSelection();
    }
  }
  tester.addEventListener('pointerup', finishDrag);
  tester.addEventListener('pointercancel', finishDrag);
  tester.addEventListener('lostpointercapture', finishDrag);
  exhibit.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !armed) return;
    if (drag) finishDrag({ pointerId: drag.id, type: 'cancel' });
    armed = false;
    testerStatus = text.pick;
    renderSelection();
  });

  const allele = letter => `<b class="allele" aria-label="${spellAlleles(letter)}">${letter}</b>`;
  function spellAlleles(letters) {
    return [...letters].map(letter => Lab.lang === 'zh'
      ? (letter === 'R' ? '大写 R' : '小写 r')
      : (letter === 'R' ? 'capital R' : 'lowercase r')).join(', ');
  }
  function renderModel() {
    modelButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.model === model)));
    modelButtons.forEach(button => button.setAttribute('aria-label', Lab.lang === 'zh'
      ? `${spellAlleles(button.dataset.model)} 与 ${spellAlleles('rr')} 测交`
      : `${spellAlleles(button.dataset.model)} crossed with ${spellAlleles('rr')}`));
    $('#crossRows').innerHTML = [...model].map(letter => {
      const shape = letter === 'R' ? 'round' : 'wrinkled';
      return `<tr><td>${allele(letter)}</td><td>${allele('r')}</td><td><div class="cross-result">${allele(letter + 'r')}${seed(shape)}<span>${L(text[shape])}</span></div></td></tr>`;
    }).join('');
    $('#modelRatio').textContent = L(text[model]);
  }

  modelButtons.forEach(button => button.addEventListener('click', () => {
    model = button.dataset.model;
    renderModel();
  }));

  archiveButtons.forEach(button => button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    const byShape = button.dataset.sort === 'shape';
    archiveButtons.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
    $('#archiveBoth').hidden = byShape;
    $('#archiveShape').hidden = !byShape;
    $('#archiveBoth').classList.toggle('rebucket', !byShape);
    $('#archiveShape').classList.toggle('rebucket', byShape);
  }));

  function streak() {
    const n = Number(slider.value);
    const chance = 2 ** -n;
    const formatted = new Intl.NumberFormat(Lab.lang === 'zh' ? 'zh-CN' : 'en-US', {
      style: 'percent', maximumFractionDigits: 3
    }).format(chance);
    return { n, chance, formatted };
  }

  const dots = Array.from({ length: Number(slider.max) }, (_, i) => `<span class="tray-slot">${seed('round', i)}</span>`);
  streakDots.innerHTML = dots.join('');
  function renderStreak() {
    const { n, chance, formatted } = streak();
    Array.from(streakDots.children).forEach((dot, i) => { dot.firstElementChild.hidden = i >= n; });
    $('#streakValue').textContent = n;
    $('#streakChance').textContent = formatted;
    streakMeter.style.width = `${chance * 100}%`;
    slider.setAttribute('aria-valuetext', Lab.lang === 'zh'
      ? `${n} 粒，全是圆粒的概率为 ${formatted}`
      : `${n} ${n === 1 ? 'seed' : 'seeds'}, ${formatted} chance of all round`);
  }

  slider.addEventListener('input', renderStreak);
  // Live sentences are spoken on demand. Only the fixed labels and explanations are collected.
  function describeSample() {
    const { name, seeds } = plants[active];
    const w = wrinkledCount(seeds);
    const round = seeds.length - w;
    return Lab.lang === 'zh'
      ? `${L(name)}。样本共 ${seeds.length} 粒。圆粒 ${round} 粒，皱粒 ${w} 粒。`
      : `${L(name)}. Sample size: ${seeds.length}. Round seeds: ${round}. Wrinkled seeds: ${w}.`;
  }
  $('#readTray').addEventListener('click', () => Lab.speak(describeSample()));
  $('#readChance').addEventListener('click', () => {
    const { n, formatted } = streak();
    Lab.speak(Lab.lang === 'zh'
      ? `假设待测亲本是杂合的。抽取 ${n} 粒种子，全是圆粒的概率约为 ${formatted}。`
      : `If the parent is heterozygous, the chance that all ${n} sampled seeds are round is about ${formatted}.`);
  });
  $('#readModel').addEventListener('click', () => {
    const narration = model === 'RR' ? text.readRR : text.readRr;
    Lab.speak(`${L(narration)} ${describeSample()}`);
  });

  const questions = [
    {
      q: pair('Two parent plants grew from round seeds. Which genotype pairs are possible for either plant?', '两株亲本都由圆粒长成。任意一株可能具有哪些基因型？'),
      options: [pair('RR or Rr', 'RR 或 Rr'), pair('Rr or rr', 'Rr 或 rr'), pair('Only rr', '只有 rr'), pair('Only RR', '只有 RR')], answer: 0,
      explain: pair('One dominant R is enough for round shape. Both RR and Rr give the same visible shape.', '有一个显性等位基因 R 就会表现为圆粒。RR 和 Rr 的种子都可以是圆的。')
    },
    {
      q: pair('Why use a tester with genotype rr?', '为什么选用基因型为 rr 的亲本进行测交？'),
      options: [pair('It always contributes r.', '它总会传下 r。'), pair('It always contributes R.', '它总会传下 R。'), pair('It gives both alleles to each seed.', '它把两个等位基因都传给每粒子代种子。'), pair('It guarantees equal counts.', '它能保证圆粒和皱粒的数量相等。')], answer: 0,
      explain: pair('The tester has two copies of r. Every seed gets one r from it. That makes the other parent’s contribution easier to infer.', '测交亲本有两个 r。每粒子代种子都从它那里得到一个 r。这样就便于推断另一个亲本传下了哪个等位基因。')
    },
    {
      q: pair('An RR plant is crossed with an rr tester. What genotype do the offspring have?', 'RR 植株与 rr 亲本测交。子代的基因型是什么？'),
      options: [pair('All Rr', '全是 Rr'), pair('All RR', '全是 RR'), pair('Half RR and half rr', '一半 RR，一半 rr'), pair('Half Rr and half rr', '一半 Rr，一半 rr')], answer: 0,
      explain: pair('Every offspring inherits R from the first parent and r from the tester. The pair Rr gives round seeds.', '每粒子代种子从待测亲本得到 R，从测交亲本得到 r。基因型是 Rr，表现为圆粒。')
    },
    {
      q: pair('What seed-shape ratio does the model predict over many offspring from Rr crossed with rr?', 'Rr 与 rr 测交时，如果子代足够多，模型预期圆粒和皱粒的比例是多少？'),
      options: [pair('About 1 round to 1 wrinkled', '约 1 粒圆粒比 1 粒皱粒'), pair('About 3 round to 1 wrinkled', '约 3 粒圆粒比 1 粒皱粒'), pair('All round', '全是圆粒'), pair('All wrinkled', '全是皱粒')], answer: 0,
      explain: pair('The Rr parent is equally likely to pass R or r. The tester always adds r, giving Rr or rr.', 'Rr 亲本传出 R 和 r 的机会相等。测交亲本总是传出 r，所以子代可能是 Rr 或 rr。')
    },
    {
      q: pair('A round-seeded parent crossed with an rr tester gives one wrinkled seed. What follows in the model?', '一株圆粒亲本与 rr 亲本测交，得到一粒皱粒种子。按本模型能推出什么？'),
      options: [pair('The unknown parent is Rr.', '待测亲本是 Rr。'), pair('The unknown parent is RR.', '待测亲本是 RR。'), pair('The tester is RR.', '测交亲本是 RR。'), pair('The wrinkled seed got R from the unknown parent.', '皱粒种子从待测亲本得到了 R。')], answer: 0,
      explain: pair('The wrinkled offspring got r from both parents. The unknown parent also grew from a round seed, so it carries R as well.', '皱粒子代从两个亲本各得到一个 r。待测亲本由圆粒长成，所以它还带有 R。')
    },
    {
      q: pair('The first four seeds of a testcross are all round. What is the best conclusion?', '一次测交的前四粒种子都是圆粒。哪项结论最合理？'),
      options: [pair('Both RR and Rr are still possible for the unknown parent.', '待测亲本仍可能是 RR 或 Rr。'), pair('The unknown parent must be RR.', '待测亲本一定是 RR。'), pair('The next seed must be wrinkled.', '下一粒种子一定是皱粒。'), pair('All four round offspring are RR.', '这四粒圆粒子代都是 RR。')], answer: 0,
      explain: pair('An Rr parent sometimes passes R four times. Under the model, the chance of that specific run is 1 in 16.', 'Rr 亲本有时会连续四次传出 R。按模型，这种情况的概率是 1/16。')
    },
    {
      q: pair('A published testcross table shows 193 round and 192 wrinkled seeds. Which prediction fits?', '已发表的测交表记录了 193 粒圆粒和 192 粒皱粒。哪种预期符合这个结果？'),
      options: [pair('The approximately 1 to 1 prediction for Rr crossed with rr.', 'Rr 与 rr 测交，圆粒和皱粒约为 1∶1。'), pair('The all-round prediction for RR crossed with rr.', 'RR 与 rr 测交，子代全是圆粒。'), pair('The all-wrinkled prediction for rr crossed with rr.', 'rr 与 rr 杂交，子代全是皱粒。'), pair('The 3 to 1 prediction for Rr crossed with Rr.', 'Rr 与 Rr 杂交，圆粒和皱粒约为 3∶1。')], answer: 0,
      explain: pair('193 and 192 are almost equal. A probability model describes the expected pattern across samples. Actual counts can differ slightly.', '193 和 192 几乎相等。概率模型给出的是预期比例，实际计数可以略有偏差。')
    },
    {
      q: pair('Which change helps distinguish RR from Rr after a small all-round sample?', '小样本全是圆粒。接下来怎样做，更有助于区分 RR 和 Rr？'),
      options: [pair('Score more mature seeds from controlled crosses with the rr tester.', '继续与 rr 亲本进行受控测交，记录更多成熟种子的形状。'), pair('Choose only the roundest seeds to count.', '只数最圆的种子。'), pair('Count the same four seeds several more times.', '把同样的四粒种子多数几遍。'), pair('Use a tester of unknown genotype.', '换一个基因型未知的亲本来测交。')], answer: 0,
      explain: pair('More offspring give more chances to see the recessive phenotype if the unknown parent is Rr.', '如果待测亲本是 Rr，观察更多子代，就多了观察到隐性性状的机会。')
    }
  ];

  const quiz = $('#peaQuiz');
  Lab.quiz(quiz, questions, { count: questions.length });
  const questionText = $('.qtext', quiz);
  questionText.tabIndex = -1;
  $('.feedback', quiz).setAttribute('role', 'status');
  quiz.addEventListener('click', event => {
    if (event.target.closest('.opt')) $('.qnext', quiz).focus();
    if (event.target.closest('.qnext')) questionText.focus();
  });

  const clips = entries => entries.flatMap(item => [[item.en, 'en'], [item.zh, 'zh']]);
  // Capture both languages before the shared switch translates the authored labels.
  const captions = $$('.pea-wrap [data-zh], .pea-wrap [data-zh-html]').map(element => pair(
    element.textContent.trim(), element.dataset.zh ?? element.dataset.zhHtml.replace(/<[^>]+>/g, '')
  ));
  const sectionLinks = $$('.pea-wrap[data-nav]').map(section => pair(section.dataset.nav, section.dataset.navZh));
  const notation = [
    pair('R', '大写 R'), pair('r', '小写 r'), pair('rr', '两个小写 r'), pair('Rr', '一个大写 R，一个小写 r'),
    pair('RR × rr', '两个大写 R 与两个小写 r 测交'),
    pair('Rr × rr', '一个大写 R、一个小写 r 与两个小写 r 测交'),
    pair('CC BY-SA 3.0', 'CC BY-SA 3.0')
  ];
  Lab.readAll(() => clips([...captions, ...sectionLinks, ...Object.values(text), ...notation]));
  if (Lab.collectAll && Lab.registerPool) {
    const { right, wrong, nextQ, again } = Lab.UI;
    Lab.registerPool(() => clips([
      right, nextQ, again,
      ...questions.flatMap(({ q, options, answer, explain }) => [
        q, ...options, explain,
        pair(wrong.en + options[answer].en, wrong.zh + options[answer].zh)
      ])
    ]));
  }
  Lab.onLang(() => {
    renderSelection();
    renderTray();
    renderModel();
    renderStreak();
    $('#tester b').setAttribute('aria-label', spellAlleles('rr'));
    for (const [selector, label] of [
      ['.lab-nav .home', Lab.UI.home],
      ['.lab-nav .crumb a', Lab.subject],
      ['.lab-nav .lab-theme', Lab.UI.theme],
      ['.lab-nav .lab-voice', text.voice]
    ]) {
      const control = $(selector);
      if (!control || !label) continue;
      control.setAttribute('aria-label', L(label));
      control.title = L(label);
    }
  });

  Lab.ready(() => {
    const footerNote = $('.lab-footer > p');
    if (footerNote) {
      footerNote.textContent = text.curriculum.en;
      footerNote.dataset.zh = text.curriculum.zh;
    }
    if (!window.IntersectionObserver) {
      playOpening();
      return;
    }
    const observer = new IntersectionObserver(entries => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        if (target === exhibit) {
          if (!exhibit.classList.contains('pods-opening')) playOpening();
        } else {
          target.classList.add('bars-in-view');
        }
        observer.unobserve(target);
      }
    });
    observer.observe(exhibit);
    observer.observe($('#predictionRecord'));
  });
})();
