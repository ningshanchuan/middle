(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const tr = (en, zh) => ({ en, zh });
  const format = (pair, values) => L(pair).replace(/\{(\w+)\}/g, (_, key) => values[key]);
  const quizSpeech = text => text.replace(/[\p{Extended_Pictographic}️▶↺]/gu, '').trim();
  const setReadout = (el, value) => {
    if (el.textContent !== value) el.textContent = value;
    el.lang = Lab.lang;
    el.dataset.readPara = JSON.stringify(value ? [value] : []);
  };
  const GENES = ['Ss', 'SS', 'ss'];
  const folks = [
    { id: 'I-1', name: tr('Fern', '小蕨'), x: 23, row: 1 },
    { id: 'I-2', name: tr('Moss', '小苔'), x: 54, row: 1 },
    { id: 'II-1', name: tr('Spark', '星星'), x: 24, row: 2, star: true, parents: ['I-1', 'I-2'] },
    { id: 'II-2', name: tr('Clover', '小草'), x: 53, row: 2, parents: ['I-1', 'I-2'] },
    { id: 'II-3', name: tr('Dew', '露珠'), x: 83, row: 2 },
    { id: 'III-1', name: tr('Nova', '小新星'), x: 68, row: 3, star: true, parents: ['II-2', 'II-3'] }
  ];
  const phrases = {
    spiral: tr('Spiral shell', '圆纹壳'),
    star: tr('Star shell', '星纹壳'),
    focus: tr('{id} · {name} · {shell}', '{id} · {name} · {shell}'),
    possible: tr('Pairs that fit for this snail: {genes}.', '这只蜗牛可能的等位基因组合：{genes}。'),
    shellConflict: tr('A trial pair would give a shell different from the one shown.', '有一组试放会产生不同于图中的壳纹。'),
    branchConflict: tr('Together, the trial pairs cannot explain every parent–offspring link.', '这些试放的组合放在一起，无法解释全部亲子关系。'),
    one: tr('1 genotype map fits.', '有 1 种基因型组合符合线索。'),
    many: tr('{n} genotype maps fit.', '有 {n} 种基因型组合符合线索。'),
    noMaps: tr('No genotype maps fit these trials.', '没有符合这些试放的基因型组合。'),
    openEvidence: tr('The first two generations fit four maps. Clover and Dew can each be SS or Ss.',
      '只看前两代，有四种组合符合线索。小草和露珠都可能是 SS 或 Ss。'),
    newEvidence: tr('With Nova’s star shell, just one map fits. Nova gets an s from each spiral parent, so both are Ss.',
      '小新星的星纹让四种组合只剩一种。它从两只圆纹亲本各得到一个 s，所以双亲都是 Ss。'),
    reveal: tr('Show generation III', '揭开第三代'),
    hide: tr('Hide generation III', '收起第三代'),
    symbols: tr('Pedigree symbols', '家系符号'),
    replay: tr('Replay the star trail', '重播星纹之路'),
    staticTrail: tr('Highlight the star trail', '突出显示星纹之路'),
    related: tr('Related lessons', '相关课程'),
    squareLabel: tr('Punnett square for {left} and {top}', '{left} 和 {top} 的遗传棋盘格'),
    cellPick: tr('{left} from {parentLeft} and {top} from {parentTop} form {gene}.', '{parentLeft} 的 {left} 和 {parentTop} 的 {top} 组成 {gene}。'),
    noSamples: tr('Start hatching to see a sample.', '开始模拟孵化，就能得到一组结果。'),
    recent: tr('The tray shows the latest hatchlings. The tally includes every hatch.', '托盘显示最近孵化的蜗牛，统计结果包含本轮孵化的全部蜗牛。'),
    trial: tr('Trial pair: {gene}.', '试放的组合：{gene}。'),
    rate: tr('{stars} of {total} ({percent}%)', '{total} 只中有 {stars} 只（{percent}%）'),
    noRate: tr('No hatchlings yet', '尚无孵化记录'),
    voice: tr('Read-aloud voice', '朗读声音'),
    peaAlt: tr('Pale pea blossoms among green leaves and curled tendrils.', '淡色的豌豆花开在绿叶和卷须之间。'),
    fullScreen: tr('Full screen', '全屏'),
    exitFullScreen: tr('Exit full screen', '退出全屏'),
    textbook: tr('PEP Grade 8, Book 2 · Chapter 2 · Inheritance and Variation',
      '人教版八年级下册 · 第二章 · 生物的遗传与变异')
  };
  const state = {
    third: false, symbols: false, focused: 'II-2', pins: new Map(),
    branch: 'founders', cross: '', pick: 3,
    samples: [], trials: 0, stars: 0, hatchStarted: false
  };
  const branches = { founders: ['I-1', 'I-2'], next: ['II-2', 'II-3'] };
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const snail = starred => `<span class="ped-snail${starred ? ' is-star' : ''}" aria-hidden="true">
    <span class="ped-foot"></span><span class="ped-face"></span><span class="ped-shell"></span></span>`;
  const shellName = person => person.star ? phrases.star : phrases.spiral;
  const labelFor = person => format(phrases.focus, { id: person.id, name: L(person.name), shell: L(shellName(person)) });
  const fromAlleles = (a, b) => [a, b].sort().join('');
  const offspring = (a, b) => [...a].flatMap(left => [...b].map(top => ({
    left, top, gene: fromAlleles(left, top)
  })));
  const domain = person => person.star ? ['ss'] : ['Ss', 'SS'];

  function mapsFor(people, pins = new Map()) {
    // Ancestors precede their descendants, so each step can check the applicable inheritance rule.
    return people.reduce((maps, person) => maps.flatMap(map => {
      const inherited = person.parents
        ? offspring(...person.parents.map(id => map[id])).map(cell => cell.gene)
        : GENES;
      return domain(person)
        .filter(gene => inherited.includes(gene) && (!pins.has(person.id) || pins.get(person.id) === gene))
        .map(gene => ({ ...map, [person.id]: gene }));
    }), [{}]);
  }

  function buildTree() {
    $('#pedNodes').innerHTML = folks.map((person, i) => `
      <button class="ped-node ${person.star ? 'star-node' : ''}" type="button" data-person="${person.id}"${person.row === 3 ? ' id="thirdNode"' : ''}
        style="--node-x:${person.x}%;--node-y:var(--row${person.row});--arrival:${[0, .12, .9, .6, .72, .25][i]}s"
        aria-pressed="false"${person.row === 3 ? ' hidden' : ''}>
        ${snail(person.star)}
        <span class="ped-symbol diamond${person.star ? ' filled' : ''}" aria-hidden="true"></span>
        <span class="ped-tag pline" data-read-para='["${person.id}"]'>${person.id}</span>
        <span class="ped-pin pline" hidden></span>
      </button>`).join('');
    $$('.ped-node').forEach(node => {
      node.addEventListener('click', () => { state.focused = node.dataset.person; renderTree(); });
      node.addEventListener('dragover', e => {
        if (!e.dataTransfer.types.includes('text/plain')) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
        node.classList.add('drop-target');
      });
      node.addEventListener('dragleave', () => node.classList.remove('drop-target'));
      node.addEventListener('drop', e => {
        e.preventDefault();
        node.classList.remove('drop-target');
        const gene = e.dataTransfer.getData('text/plain');
        if (!GENES.includes(gene)) return;
        state.focused = node.dataset.person;
        pin(gene);
      });
    });
  }

  function pin(gene) {
    if (gene && state.pins.get(state.focused) !== gene) state.pins.set(state.focused, gene);
    else state.pins.delete(state.focused);
    renderTree();
  }

  function playTree(sequence = 'founders') {
    const stage = $('#pedStage');
    delete stage.dataset.play;
    void stage.offsetWidth;
    stage.dataset.play = sequence;
  }

  function labelReplay() {
    const button = $('#replayTree');
    const stage = $('#pedStage');
    setReadout(button, L(motion.matches ? phrases.staticTrail : phrases.replay));
    if (motion.matches) button.setAttribute('aria-pressed', stage.classList.contains('static-trail'));
    else button.removeAttribute('aria-pressed');
  }

  function renderTree() {
    const people = folks.filter(person => person.row < 3 || state.third);
    const maps = mapsFor(people, state.pins);
    const stage = $('#pedStage');
    stage.classList.toggle('has-third', state.third);
    stage.classList.toggle('show-symbols', state.symbols);
    $('#genThree').hidden = $('#thirdLine').hidden = !state.third;

    folks.forEach(person => {
      const node = $(`[data-person="${person.id}"]`);
      const trial = state.pins.get(person.id);
      node.hidden = person.row === 3 && !state.third;
      node.setAttribute('aria-pressed', person.id === state.focused);
      const trialLabel = trial ? format(phrases.trial, { gene: trial }) : '';
      node.setAttribute('aria-label', [labelFor(person), trialLabel].filter(Boolean).join(L(tr('. ', '。'))));
      const badge = $('.ped-pin', node);
      badge.hidden = !trial;
      setReadout(badge, trial || '');
    });

    const focus = people.find(person => person.id === state.focused);
    const candidates = GENES.filter(gene => maps.some(map => map[focus.id] === gene));
    const conflict = people.some(person => state.pins.has(person.id) && !domain(person).includes(state.pins.get(person.id)));
    $('#focusName').textContent = labelFor(focus);
    $('#focusInfo').textContent = candidates.length
      ? format(phrases.possible, { genes: candidates.join(L(tr(', ', '、'))) })
      : L(conflict ? phrases.shellConflict : phrases.branchConflict);
    $('#matchStatus').textContent = maps.length === 1 ? L(phrases.one)
      : maps.length ? format(phrases.many, { n: maps.length }) : L(phrases.noMaps);
    $$('.gene-token').forEach(button => button.setAttribute('aria-pressed', button.dataset.gene === state.pins.get(focus.id)));
    // Keep Clear focusable after activation, including when the last trial has been removed.
    $('#clearPin').setAttribute('aria-disabled', !state.pins.has(focus.id));
    for (const id of ['#resetPins', '#clearTree']) $(id).setAttribute('aria-disabled', !state.pins.size);
    for (const id of ['#toggleThird', '#evidenceThird']) {
      setReadout($(id), L(state.third ? phrases.hide : phrases.reveal));
      $(id).setAttribute('aria-expanded', state.third);
    }
    setReadout($('#toggleSymbols'), L(phrases.symbols));
    $('#toggleSymbols').setAttribute('aria-pressed', state.symbols);
    const evidence = L(state.third ? phrases.newEvidence : phrases.openEvidence);
    if ($('#evidenceNote').textContent !== evidence) $('#evidenceNote').textContent = evidence;
    $('.ped-evidence-meter').classList.toggle('narrowed', state.third);

    $('#mapTable').hidden = !maps.length;
    $('#mapEmpty').hidden = Boolean(maps.length);
    $('#mapHead').innerHTML = `<tr>${people.map(person => `<th scope="col" title="${labelFor(person)}" data-read-para='["${person.id}"]'>${person.id}</th>`).join('')}</tr>`;
    const variable = new Set(people.filter(person => new Set(maps.map(map => map[person.id])).size > 1));
    $('#mapRows').innerHTML = maps.map(map => `<tr>${people.map(person =>
      `<td class="${variable.has(person) ? 'varies' : ''}" data-read-para='["${map[person.id]}"]'>${map[person.id]}</td>`).join('')}</tr>`).join('');
  }

  function resetHatch() {
    state.samples = [];
    state.trials = state.stars = 0;
  }

  function renderCross() {
    const maps = mapsFor(state.third ? folks : folks.slice(0, 5));
    const ids = branches[state.branch];
    const crosses = [...new Set(maps.map(map => ids.map(id => map[id]).join(' × ')))];
    const nextCross = crosses.includes(state.cross) ? state.cross : crosses[0];
    if (nextCross !== state.cross) {
      state.cross = nextCross;
      state.pick = 3;
      resetHatch();
    }
    const model = $('#crossModel');
    if ([...model.options].map(option => option.value).join('|') !== crosses.join('|')) {
      model.replaceChildren(...crosses.map(cross => new Option(cross, cross)));
    }
    model.value = state.cross;
    $('#crossTitle').textContent = `${ids.join(' × ')} · ${state.cross}`;
    const [left, top] = state.cross.split(' × ');
    const boxes = offspring(left, top);
    const corner = '<td></td>';
    const colHead = [...top].map(allele => `<th scope="col" data-read-para='["${allele}"]'>${allele}</th>`).join('');
    const rows = [...left].map((allele, row) => {
      const cells = boxes.slice(row * 2, row * 2 + 2).map(({ gene }, column) => {
        const star = gene === 'ss';
        return `<td><button type="button" data-cell="${row * 2 + column}" class="ped-btn ped-cell${star ? ' star-box' : ''}"
          aria-pressed="false"><b class="pline" data-read-para='["${gene}"]'>${gene}</b><span class="pline">${L(star ? phrases.star : phrases.spiral)}</span></button></td>`;
      }).join('');
      return `<tr><th scope="row" data-read-para='["${allele}"]'>${allele}</th>${cells}</tr>`;
    }).join('');
    $('#punnett').innerHTML = `<table class="ped-square" aria-label="${format(phrases.squareLabel, { left: ids[0], top: ids[1] })}">
      <thead><tr>${corner}${colHead}</tr></thead><tbody>${rows}</tbody></table>`;
    $$('.ped-cell').forEach(button => button.addEventListener('click', () => {
      state.pick = Number(button.dataset.cell);
      showCell(boxes, ids);
    }));
    showCell(boxes, ids);
    renderHatch(boxes);
  }

  function showCell(boxes, ids) {
    const cell = boxes[state.pick];
    $$('.ped-cell').forEach((button, i) => {
      const picked = i === state.pick;
      button.classList.toggle('picked-box', picked);
      button.setAttribute('aria-pressed', picked);
    });
    $$('.ped-square th[scope="col"]').forEach((th, i) => th.classList.toggle('lit-allele', i === state.pick % 2));
    $$('.ped-square th[scope="row"]').forEach((th, i) => th.classList.toggle('lit-allele', i === Math.floor(state.pick / 2)));
    $('#cellNote').textContent = format(phrases.cellPick, { ...cell, parentLeft: ids[0], parentTop: ids[1] });
  }

  function hatch(count) {
    state.hatchStarted = true;
    const boxes = offspring(...state.cross.split(' × '));
    for (let i = 0; i < count; i++) {
      const box = boxes[Math.floor(Math.random() * boxes.length)];
      const star = box.gene === 'ss';
      state.trials++;
      state.stars += Number(star);
      state.samples.push(star);
    }
    state.samples = state.samples.slice(-24);
    renderHatch(boxes, count);
  }

  function renderHatch(boxes, fresh = 0) {
    const tray = state.samples.length ? state.samples : Array(12).fill(null);
    $('#brood').innerHTML = tray.map((star, i) => {
      const kind = star === null ? '' : star ? ' hatched star' : ' hatched';
      const delay = i >= tray.length - fresh ? ((i - tray.length + fresh) * 27) : 0;
      return `<span class="ped-egg${kind}" style="${fresh && i >= tray.length - fresh ? `animation-delay:${delay}ms` : 'animation:none'}">${star === null ? '' : snail(star)}</span>`;
    }).join('');
    const expected = boxes.filter(cell => cell.gene === 'ss').length / boxes.length;
    const observed = state.trials ? state.stars / state.trials : 0;
    setReadout($('#expectedValue'), `${100 * expected}%`);
    setReadout($('#seenValue'), state.trials ? format(phrases.rate, {
      stars: state.stars, total: state.trials, percent: Math.round(100 * observed)
    }) : L(phrases.noRate));
    $('#expectedMeter').style.transform = `scaleX(${expected})`;
    $('#seenMeter').style.transform = `scaleX(${observed})`;
    $('#hatchNote').textContent = L(state.trials ? phrases.recent : phrases.noSamples);
    $('#resetBrood').setAttribute('aria-disabled', !state.trials);
  }

  function showPeas(percentages) {
    setReadout($('#violetCount'), percentages ? '75.9%' : '705');
    setReadout($('#whiteCount'), percentages ? '24.1%' : '224');
    $('#showCounts').setAttribute('aria-pressed', !percentages);
    $('#showShares').setAttribute('aria-pressed', percentages);
  }

  const q = (en, zh, options, explanation) => ({
    q: tr(en, zh), options: options.map(pair => tr(...pair)), answer: 0, explain: tr(...explanation)
  });
  const quiz = [
    q('In a pedigree, what does one row usually show?', '家系图中的一行通常表示什么？',
      [['One generation', '一代'], ['One genotype', '一种基因型'], ['One allele', '一种等位基因'], ['One shell pattern', '一种壳纹']],
      ['Each row shows one generation. Follow the lines down to trace parents and offspring.', '每一行表示一代。沿着连线向下，可以追踪亲本与后代。']),
    q('What does a filled diamond mean in the snail pedigree?', '蜗牛家系图中的实心菱形表示什么？',
      [['A star shell and unspecified sex', '星纹壳，性别未标明'], ['A spiral shell and unspecified sex', '圆纹壳，性别未标明'], ['A male snail', '雄性蜗牛'], ['A female snail', '雌性蜗牛']],
      ['The diamond leaves sex unspecified. Filling marks the trait being tracked, a star shell.', '菱形表示性别未标明。填色表示这只蜗牛有图中追踪的星纹。']),
    q('Which genotype pairs can both produce a spiral shell?', '哪两种基因型都会产生圆纹壳？',
      [['SS and Ss', 'SS 和 Ss'], ['Ss and ss', 'Ss 和 ss'], ['SS and ss', 'SS 和 ss'], ['Only ss', '只有 ss']],
      ['One S gives a spiral. Two copies of s are needed for a star.', '只要有一份 S，就会出现圆纹。两份 s 才会出现星纹。']),
    q('Two spiral snails have a star-shell hatchling. What are the parents’ genotypes?', '两只圆纹蜗牛生出了一只星纹蜗牛。双亲的基因型是什么？',
      [['Ss and Ss', 'Ss 和 Ss'], ['SS and SS', 'SS 和 SS'], ['SS and Ss', 'SS 和 Ss'], ['ss and ss', 'ss 和 ss']],
      ['Each parent passed on s and showed a spiral. In this model, both must be carriers with Ss.', '双亲都表现为圆纹，又各传下一个 s。因此，在这个模型中，它们都是 Ss 携带者。']),
    q('Dew has a spiral shell. Before generation III appears, what does the evidence tell you about Dew?', '露珠有圆纹壳。在揭开第三代之前，关于露珠能推断出什么？',
      [['Dew could be SS or Ss.', '露珠可能是 SS，也可能是 Ss。'], ['Dew must be Ss.', '露珠一定是 Ss。'], ['Dew must be SS.', '露珠一定是 SS。'], ['Dew could be ss.', '露珠可能是 ss。']],
      ['A spiral can come from SS or Ss. The star-shell offspring in generation III shows that Dew passed on an s, so Dew is Ss.', 'SS 和 Ss 都能表现为圆纹。第三代出现星纹，说明露珠传下了一个 s，所以它是 Ss。']),
    q('For Ss × Ss, what is the chance that one hatchling shows a star?', 'Ss × Ss 的后代中，每只出现星纹的概率是多少？',
      [['25%', '25%'], ['50%', '50%'], ['75%', '75%'], ['100%', '100%']],
      ['Only one of the four equally likely combinations is ss. That gives a 1 in 4 chance.', '四种同样可能的组合中，只有一种是 ss。因此，星纹出现的概率是四分之一。']),
    q('The first four hatchlings from Ss × Ss all have spirals. What is the next hatchling’s star chance?', 'Ss × Ss 的前四只后代都是圆纹。下一只出现星纹的概率是多少？',
      [['Still 25%', '仍是 25%'], ['0%', '0%'], ['50%', '50%'], ['100%', '100%']],
      ['Every new hatch draws one allele from each parent again. Earlier outcomes leave its chance unchanged.', '每一只后代都会重新从双亲各获得一个等位基因。先前的结果不会改变这一次的概率。']),
    q('When can a pedigree leave two genotypes possible for the same snail?', '家系图在什么情况下可能给同一只蜗牛留下两种基因型？',
      [['Both genotypes fit every known shell and family link.', '两种基因型都符合已知壳纹和亲子关系。'], ['The two genotypes must be equally likely.', '两种基因型的概率一定相同。'], ['Every sibling has a different shell.', '所有同胞的壳纹都不一样。'], ['The snail got both alleles from one parent.', '这只蜗牛的两个等位基因都来自同一位亲本。']],
      ['The tree can rule out some possibilities. Any map that fits all the evidence remains possible within the model.', '家系图可以排除部分可能性。在这个模型中，符合全部线索的组合都仍有可能。'])
  ];

  function readingRows() {
    const labels = $$('.ped :is(button, summary, option, a, .pline, #mapEmpty)[data-zh]')
      .map(element => tr(element.dataset.en, element.dataset.zh));
    const pieces = [...Object.values(phrases).filter(pair => !pair.en.includes('{')), ...labels,
      ...folks.map(person => person.name)];
    const rows = pieces.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
    const models = mapsFor(folks.slice(0, 5));
    for (const lang of ['en', 'zh']) {
      const local = (key, fields) => phrases[key][lang].replace(/\{(\w+)\}/g, (_, name) => fields[name]);
      const join = lang === 'zh' ? '、' : ', ';
      const lesson = [2, 3, 4].map(n => local('many', { n }));
      lesson.push(...['SS', 'Ss', 'ss', ['Ss', 'SS'].join(join)].map(genes => local('possible', { genes })));
      for (const person of folks) {
        lesson.push(person.id, local('focus', { id: person.id, name: person.name[lang], shell: shellName(person)[lang] }));
      }
      lesson.push(...GENES.map(gene => local('trial', { gene })));
      for (const ids of Object.values(branches)) {
        lesson.push(local('squareLabel', { left: ids[0], top: ids[1] }));
        for (const model of models) {
          const cross = ids.map(id => model[id]);
          lesson.push(`${ids.join(' × ')} · ${cross.join(' × ')}`, cross.join(' × '));
          for (const cell of offspring(...cross)) {
            lesson.push(local('cellPick', { ...cell, parentLeft: ids[0], parentTop: ids[1] }));
          }
        }
      }
      lesson.push('SS', 'Ss', 'ss', 'S', 's', '0%', '25%', '705', '224', '75.9%', '24.1%', 'CC BY 3.0');
      const quizUI = Lab.UI;
      lesson.push(...[quizUI.right, quizUI.nextQ, quizUI.again].map(pair => quizSpeech(pair[lang])));
      for (const item of quiz) lesson.push(quizSpeech(quizUI.wrong[lang] + item.options[item.answer][lang]));
      for (let i = 0; i <= quiz.length; i++) {
        lesson.push(quizSpeech(quizUI.done[lang]).replace('{s}', i).replace('{t}', quiz.length));
        if (i) lesson.push(quizUI.q[lang].replace('{n}', i).replace('{t}', quiz.length));
      }
      if (state.trials) lesson.push(local('rate', {
        stars: state.stars, total: state.trials, percent: Math.round(100 * state.stars / state.trials)
      }));
      rows.push(...[...new Set(lesson)].map(line => [line, lang]));
    }
    return rows;
  }

  Lab.ready(() => {
    buildTree();
    $$('.ped :is(button, a)[data-zh]').forEach(el => el.classList.add('pline'));
    const topic = Lab.topic || Lab.subject?.all?.find(item => item.id === document.body.dataset.topic);
    const toggleThird = () => {
      state.third = !state.third;
      if (!state.third && state.focused === 'III-1') state.focused = 'II-2';
      renderTree();
      renderCross();
      if (state.third) playTree('next');
    };
    $('#toggleThird').addEventListener('click', toggleThird);
    $('#evidenceThird').addEventListener('click', toggleThird);
    $('#toggleSymbols').addEventListener('click', () => { state.symbols = !state.symbols; renderTree(); });
    $('#replayTree').addEventListener('click', () => {
      if (motion.matches) {
        $('#pedStage').classList.toggle('static-trail');
        labelReplay();
        return;
      }
      if (state.symbols) { state.symbols = false; renderTree(); }
      playTree(state.third ? 'both' : 'founders');
    });
    motion.addEventListener('change', labelReplay);
    $$('.gene-token').forEach(button => {
      setReadout(button, button.dataset.gene);
      button.addEventListener('click', () => pin(button.dataset.gene));
      button.addEventListener('dragstart', e => {
        e.dataTransfer.setData('text/plain', button.dataset.gene);
        e.dataTransfer.effectAllowed = 'copy';
      });
    });
    $('#clearPin').addEventListener('click', () => { if (state.pins.has(state.focused)) pin(null); });
    for (const id of ['#resetPins', '#clearTree']) {
      $(id).addEventListener('click', () => {
        if (!state.pins.size) return;
        state.pins.clear();
        renderTree();
      });
    }
    $('#crossBranch').addEventListener('change', e => {
      state.branch = e.target.value;
      state.pick = 3;
      resetHatch();
      renderCross();
    });
    $('#crossModel').addEventListener('change', e => {
      state.cross = e.target.value;
      state.pick = 3;
      resetHatch();
      renderCross();
    });
    $('#hatchOne').addEventListener('click', () => hatch(1));
    $('#hatchDozen').addEventListener('click', () => hatch(12));
    $('#resetBrood').addEventListener('click', () => {
      if (!state.trials) return;
      resetHatch();
      renderHatch(offspring(...state.cross.split(' × ')));
    });
    $('#showCounts').addEventListener('click', () => showPeas(false));
    $('#showShares').addEventListener('click', () => showPeas(true));

    const quizHost = $('#pedQuiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length, pool: quiz });
    const quizText = $('.qtext', quizHost);
    const feedback = $('.feedback', quizHost);
    const next = $('.qnext', quizHost);
    quizText.tabIndex = -1;
    feedback.classList.add('pline');
    feedback.setAttribute('role', 'status');
    next.classList.add('pline');
    const readQuizControls = () => {
      const score = $('.qtext > span', quizHost);
      if (score) score.removeAttribute('data-noread');
      for (const el of [feedback, next, quizText]) {
        const line = el === quizText ? score?.textContent : el.textContent;
        if (line) {
          el.lang = Lab.lang;
          el.dataset.readPara = JSON.stringify([quizSpeech(line)]);
        } else {
          el.removeAttribute('lang');
          delete el.dataset.readPara;
        }
      }
    };
    quizHost.addEventListener('click', event => {
      readQuizControls();
      if (event.target.closest('.opt') && event.detail === 0) next.focus();
      if (event.target.closest('.qnext')) quizText.focus();
    });
    Lab.readAll(readingRows);
    Lab.readAll(() => $$('.ped-more p').flatMap(paragraph => {
      const units = Lab.readUnits(paragraph);
      return units ? units.parts.map(line => [line, units.lang]) : [];
    }));
    if (Lab.collectAll) {
      Lab.registerPool(quiz.flatMap(item => [item.q, ...item.options, item.explain])
        .flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]));
    }
    Lab.onLang(() => {
      $('#pedRelated').setAttribute('aria-label', L(phrases.related));
      $('.ped-photo img').alt = L(phrases.peaAlt);
      if (topic) document.title = `${L(topic)} · ${L(Lab.UI.home)}`;
      const navLabels = [
        ['.lab-nav .home', Lab.UI.home], ['.lab-nav .crumb a', Lab.subject],
        ['.lab-voice', phrases.voice], ['.lab-theme', Lab.UI.theme]
      ];
      for (const [selector, label] of navLabels) {
        const control = $(selector);
        if (!control) continue;
        control.title = L(label);
        control.setAttribute('aria-label', control.title);
      }
      $('.lab-footer p').textContent = L(phrases.textbook);
      labelReplay();
      readQuizControls();
      showPeas($('#showShares').getAttribute('aria-pressed') === 'true');
      renderTree();
      renderCross();
    });
    const scenes = new Map([
      [$('#pedStage'), () => { if (!$('#pedStage').dataset.play) playTree(); }],
      [$('#brood'), () => { if (!state.hatchStarted) hatch(12); }]
    ]);
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.intersectionRatio < .35) continue;
        scenes.get(entry.target)();
        observer.unobserve(entry.target);
      }
    }, { threshold: .35 });
    for (const scene of scenes.keys()) observer.observe(scene);
  });
})();
