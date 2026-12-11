(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const words = {
    sampleX: pair('Sample X', '样品 X'),
    sampleY: pair('Sample Y', '样品 Y'),
    reference: pair('Known bicarbonate', '已知碳酸氢盐溶液'),
    blank: pair('Water blank', '纯水空白'),
    indicator: pair('Indicator', '指示剂'),
    acid: pair('Acid test', '加酸检验'),
    blue: pair('Turned blue', '变成蓝色'),
    purple: pair('Stayed purple', '仍是紫色'),
    fizz: pair('Visible bubbles', '出现可见气泡'),
    quiet: pair('No visible bubbles', '无可见气泡'),
    empty: pair('Space for a card', '留待记录'),
    noCard: pair('Run this test to get a card.', '做完这项检验，就会出现观察卡。'),
    recorded: pair('✓ In notebook', '✓ 已记入'),
    none: pair('No observations filed yet.', '还没有记入观察结果。'),
    indicatorNote: pair('The mystery sample and the known bicarbonate turn blue. The water blank stays purple.', '未知样品和已知碳酸氢盐溶液都变蓝。纯水空白仍呈紫色。'),
    acidFizzNote: pair('On a fresh portion, the sample and the known bicarbonate fizz. The water blank stays quiet.', '新取的样品和已知碳酸氢盐溶液都冒泡。纯水空白没有可见气泡。'),
    acidQuietNote: pair('The fresh portion stays quiet, like the water blank. The known bicarbonate fizzes.', '新取的样品像纯水空白一样，没有可见气泡。已知碳酸氢盐溶液冒泡。'),
    open: pair('Possible', '还可能'),
    kept: pair('✓ Fits', '✓ 符合'),
    out: pair('× Ruled out', '× 已排除'),
    acidClass: pair('Acidic solution', '酸性溶液'),
    neutralClass: pair('Near-neutral solution', '接近中性的溶液'),
    bicarbonate: pair('Basic solution with a bicarbonate', '含碳酸氢盐的碱性溶液'),
    otherBase: pair('Basic solution without carbonate or bicarbonate', '不含碳酸盐或碳酸氢盐的碱性溶液'),
    claimNone: pair('File an observation to see which classes it supports.', '把观察结果记入表中，看看哪些类别符合。'),
    claimIndicator: pair('The blue points to a basic solution. Both basic options still fit.', '蓝色表明样品呈碱性。两种碱性溶液都符合。'),
    claimFizz: pair('Fizz matches the bicarbonate control. File the indicator result to check whether the sample is basic.', '冒泡现象与碳酸氢盐对照一致。记入显色结果，看看样品是否呈碱性。'),
    claimQuiet: pair('The sample stays quiet while the known bicarbonate bubbles. Now file the color to check the sample’s acidity.', '已知的碳酸氢盐溶液冒泡，样品没有可见气泡。再记入颜色，判断样品的酸碱性。'),
    claimX: pair('X fits the bicarbonate-containing class in this set. Its exact ingredients are still unknown.', '在这些选项中，X 符合含碳酸氢盐的一类。它的具体成分仍未知。'),
    claimY: pair('Y fits the other basic class in this set. A quiet test alone cannot rule out tiny amounts of bicarbonate.', '在这些选项中，Y 符合另一类碱性溶液。没看到气泡，仍不能排除微量的碳酸氢盐。'),
    tryBoth: pair('File the color and bubble results for both samples to complete the comparison.', '记下两份样品的颜色和气泡现象，就能完成对照。'),
    doneBoth: pair('★ Both turned blue. Only X fizzed. That second observation separates the two classes.', '★ 两份样品都变蓝，只有 X 冒泡。第二条观察把两类样品区分开来。'),
    filedIndicator: pair('Color recorded. The table now includes the indicator result.', '颜色已记入。表格已纳入显色结果。'),
    filedAcid: pair('Bubble result recorded. The table now includes the acid test.', '气泡现象已记入。表格已纳入加酸检验结果。'),
    reset: pair('Bench reset. Both notebooks are clear.', '实验台已重置。两份样品的观察记录都已清空。'),
    bloomPink: pair('The acidic drop turns pink.', '酸性液滴变成玫红色。'),
    bloomBlue: pair('The basic drop turns blue.', '碱性液滴变成蓝色。'),
    bloomPurple: pair('The indicator stays purple in pure water.', '指示剂在纯水中保持紫色。'),
    bloomAll: pair('Pink in acid, blue in base, and purple in pure water.', '酸性溶液变玫红，碱性溶液变蓝，纯水中仍是紫色。'),
    equation: pair('Hydronium plus hydroxide makes two water molecules.', '一个水合氢离子和一个氢氧根离子反应，生成两个水分子。'),
    strip: pair('Model indicator strip', '模拟指示条'),
    photo: pair('Red cabbage indicator in nine test tubes, from red through blue to yellow', '九支试管中的紫甘蓝指示剂由红色逐渐过渡到蓝色和黄色'),
    curriculum: pair('Textbook unit: PEP Grade 9 Chemistry, Volume 2, Unit 10 · Common Acids, Bases and Salts', '对应教材：人教版九年级化学下册第十单元《常见的酸、碱、盐》'),
    acidic: pair('Acidic', '酸性'),
    neutral: pair('Neutral', '中性'),
    basic: pair('Basic', '碱性'),
    takeTile: pair('Pick up an OH⁻ tile', '拿取一枚 OH⁻ 卡片'),
    addTile: pair('Add one excess OH⁻ tile', '再加一枚过量的 OH⁻ 卡片'),
    fullTile: pair('All eight OH⁻ tiles added', '已加入全部 8 枚 OH⁻ 卡片'),
    chooseTile: pair('Select a hydronium tile on the left to form a pair.', '点左边的一枚 H₃O⁺ 卡片，让两个离子配对反应。'),
    slideTile: pair('Match ions one at a time, or move the slider to compare amounts.', '可以逐个配对，也可以拖动滑块比较不同用量。'),
    extraTile: pair('Every hydronium tile has reacted. Watch extra hydroxide collect on the right.', '水合氢离子已全部反应。多加的氢氧根离子会留在右边。'),
    hydroniumTile: pair('Match this hydronium tile', '与这枚水合氢离子卡片配对'),
    voice: pair('Read-aloud voice', '朗读声音'),
    related: pair('Related exhibit', '相关展项')
  };

  const quiz = [
    {
      q: pair('What does the water blank tell you in the acid test?', '加酸检验中的纯水空白能告诉你什么？'),
      options: [
        pair('Whether the setup fizzes without the sample', '没有待测样品时，这套检验是否也会冒泡'),
        pair('The exact name of the mystery sample', '未知样品的确切名称'),
        pair('The identity of the gas in every well', '每个孔里产生的气体是什么'),
        pair('How fast bicarbonate always reacts', '碳酸氢盐的固定反应速度')
      ],
      answer: 0,
      explain: pair('The blank gives a baseline. With water and the test reagent alone, we see no fizz.', '空白给出了比较的基准。只有水和检验试剂时，没有看到气泡。')
    },
    {
      q: pair('The bicarbonate control stays quiet. How should you interpret an unknown that also stays quiet?', '碳酸氢盐对照没有冒泡。该怎样看待同样没冒泡的未知样品？'),
      options: [
        pair('It definitely contains no bicarbonate.', '它一定不含碳酸氢盐。'),
        pair('Check the setup and repeat the test first.', '先检查检验条件，再重做。'),
        pair('It must be plain water.', '它一定是纯水。'),
        pair('The missing bubbles show it is an acid.', '不冒泡说明它呈酸性。')
      ],
      answer: 1,
      explain: pair('The positive control should fizz. A quiet control means the test may have failed.', '阳性对照本该冒泡。它没有冒泡，说明检验过程可能出了问题。')
    },
    {
      q: pair('Which line records an observation?', '哪一句写的是直接观察到的现象？'),
      options: [
        pair('The sample contains sodium bicarbonate.', '样品含有碳酸氢钠。'),
        pair('The liquid is basic.', '液体呈碱性。'),
        pair('The indicator turned blue.', '指示剂变蓝了。'),
        pair('The bubbles are carbon dioxide.', '气泡里是二氧化碳。')
      ],
      answer: 2,
      explain: pair('The blue color is something you see. A claim about what caused it is an inference.', '你能直接看到蓝色。判断蓝色由什么引起，则属于推断。')
    },
    {
      q: pair('Both samples turn blue. Which test best separates the two basic classes on the tray?', '两份样品都变蓝。哪项检验最能区分实验台上的两种碱性溶液？'),
      options: [
        pair('Compare the clear starting drops again.', '再次比较未检验的透明液滴。'),
        pair('Add more indicator to the same portions.', '在原来的样品中多加一些指示剂。'),
        pair('Mix the unknowns together.', '把两份未知样品混合。'),
        pair('Test fresh portions with acid and compare the bubbles against controls.', '用新取的样品做加酸检验，并与对照的气泡现象比较。')
      ],
      answer: 3,
      explain: pair('Within this set, the bicarbonate sample fizzes with acid. The other basic sample stays quiet.', '在本实验的条件下，含碳酸氢盐的样品遇酸冒泡，另一种碱性样品没有可见气泡。')
    },
    {
      q: pair('Why take a fresh portion for the second test?', '为什么第二项检验要另取一份样品？'),
      options: [
        pair('It keeps the first test’s chemicals from affecting the second.', '避免第一次检验用的试剂影响第二次检验。'),
        pair('It makes every sample neutral.', '让所有样品都变成中性。'),
        pair('It guarantees that the second test makes bubbles.', '保证第二次检验会冒泡。'),
        pair('It changes the substance in the original container.', '改变原容器中的物质。')
      ],
      answer: 0,
      explain: pair('Testing separate portions lets you compare each result under its own test conditions.', '分开取样，就能在各自的检验条件下比较结果。')
    },
    {
      q: pair('In the particle model, 4 H₃O⁺ meet 6 OH⁻. What remains after they pair?', '粒子模型中，4 个 H₃O⁺ 遇到 6 个 OH⁻。配对反应后哪种离子有剩余？'),
      options: [
        pair('2 H₃O⁺', '2 个 H₃O⁺'),
        pair('2 OH⁻', '2 个 OH⁻'),
        pair('4 OH⁻', '4 个 OH⁻'),
        pair('Equal excesses of both ions', '两种离子过量的数目相等')
      ],
      answer: 1,
      explain: pair('Four pairs make eight water molecules. Two extra hydroxide ions keep the model basic.', '四对离子生成八个水分子。还多出两个氢氧根离子，所以溶液呈碱性。')
    },
    {
      q: pair('How many hydrogen and oxygen atoms are on each side of H₃O⁺ + OH⁻ → 2H₂O?', 'H₃O⁺ + OH⁻ → 2H₂O 的箭头两边各有多少个氢原子和氧原子？'),
      options: [
        pair('Two H and one O', '2 个氢原子、1 个氧原子'),
        pair('Three H and one O', '3 个氢原子、1 个氧原子'),
        pair('Four H and two O', '4 个氢原子、2 个氧原子'),
        pair('Four H and three O', '4 个氢原子、3 个氧原子')
      ],
      answer: 2,
      explain: pair('The ions contain four hydrogen and two oxygen atoms in total. Two water molecules contain the same totals.', '两个离子共含 4 个氢原子和 2 个氧原子。两个水分子里，氢原子和氧原子也各有这么多。')
    },
    {
      q: pair('X turns the indicator blue, then fizzes like the bicarbonate reference. Which claim fits the evidence?', 'X 使指示剂变蓝，遇酸时像碳酸氢盐对照一样冒泡。哪项判断有这些证据支持？'),
      options: [
        pair('X is a specific brand of baking soda.', 'X 是某个具体牌子的小苏打。'),
        pair('X is pure carbon dioxide.', 'X 是纯二氧化碳。'),
        pair('X is safe to taste.', 'X 可以放心品尝。'),
        pair('X fits the basic, bicarbonate-containing class in this set.', '在给定的选项中，X 符合含碳酸氢盐的碱性溶液一类。')
      ],
      answer: 3,
      explain: pair('The two observations support a class within the tested options. More evidence would be needed to identify exact ingredients.', '两条观察支持在给定选项中判断样品的类别。要确定具体成分，还需要更多证据。')
    }
  ];

  const names = { X: words.sampleX, Y: words.sampleY };
  const testKeys = ['indicator', 'acid'];
  const cases = {
    X: { seen: new Set(['indicator']), filed: new Set(), test: 'indicator', acid: 'fizz' },
    Y: { seen: new Set(['indicator']), filed: new Set(), test: 'indicator', acid: 'quiet' }
  };
  const options = [words.acidClass, words.neutralClass, words.bicarbonate, words.otherBase];
  const bubbles = [
    [14, 28, 7, 0], [36, 51, 11, .12], [58, 26, 9, .32], [63, 58, 6, .45],
    [26, 63, 5, .27], [43, 19, 6, .37], [76, 43, 5, .05]
  ];
  const tray = $('#test-tray');
  const notebook = $('#evidence-notes');
  const evidenceStatus = $('#evidence-status');

  let current = 'X';
  let dragged = null;
  let notice = null;

  function play(element) {
    element.classList.remove('is-playing');
    void element.offsetWidth;
    element.classList.add('is-playing');
  }

  function animateOnEntry(element, animate) {
    if (!('IntersectionObserver' in window)) {
      animate();
      return;
    }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        animate();
        observer.disconnect();
      }
    }, { threshold: .12 });
    observer.observe(element);
  }

  const bloom = $('#bloom-stage');
  const dishes = $$('[data-bloom]', bloom);
  const bloomMessages = { pink: words.bloomPink, blue: words.bloomBlue, purple: words.bloomPurple };
  let bloomNotice = null;
  function playBloom(button) {
    const targets = button ? [button] : dishes;
    dishes.forEach(dish => dish.toggleAttribute('data-recent', targets.includes(dish)));
    targets.forEach(target => play($('.petri', target)));
    bloomNotice = button ? bloomMessages[button.dataset.bloom] : words.bloomAll;
    $('#bloom-status').textContent = L(bloomNotice);
  }
  dishes.forEach(button => {
    button.onclick = () => playBloom(button);
  });
  $('#bloom-replay').onclick = () => playBloom();
  animateOnEntry(bloom, () => dishes.forEach(button => play($('.petri', button))));
  animateOnEntry(tray, () => play(tray));

  function observation(test, entry) {
    return test === 'indicator' ? 'blue' : entry.acid;
  }

  function well(name, effect) {
    const beads = effect === 'fizz' ? bubbles.map(([x, y, size, delay]) =>
      `<i style="--x:${x}%;--y:${y}%;--size:${size}px;--bubble-delay:${delay}s"></i>`).join('') : '';
    return `<div class="test-well">
      <span class="well-liquid" data-effect="${effect}" aria-hidden="true">${beads}</span>
      <p>${L(name)}</p><span>${L(words[effect])}</span>
    </div>`;
  }

  function drawTray() {
    const entry = cases[current];
    const acidTest = entry.test === 'acid';
    tray.innerHTML = [
      well(names[current], observation(entry.test, entry)),
      well(words.reference, acidTest ? 'fizz' : 'blue'),
      well(words.blank, acidTest ? 'quiet' : 'purple')
    ].join('');
    $('#tray-note').textContent = L(acidTest ? (entry.acid === 'fizz' ? words.acidFizzNote : words.acidQuietNote) : words.indicatorNote);
    $$('[data-sample]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.sample === current)));
    $$('[data-test]').forEach(button =>
      button.setAttribute('aria-pressed', String(button.dataset.test === entry.test)));
  }

  function drawEvidence() {
    const entry = cases[current];
    const hasIndicator = entry.filed.has('indicator');
    const hasAcid = entry.filed.has('acid');
    notebook.innerHTML = testKeys.map(test => {
      const filed = entry.filed.has(test);
      const result = L(words[observation(test, entry)]);
      const label = `<strong>${L(words[test])}</strong>`;
      const card = entry.seen.has(test) && !filed
        ? `<button type="button" class="exhibit-btn evidence-card" draggable="true" data-card="${test}">${label}<span>${result}</span></button>`
        : `<div class="card-placeholder">${label}<span>${L(filed ? words.recorded : words.noCard)}</span></div>`;
      const slot = `<div class="drop-card${filed ? ' filled' : ''}" data-slot="${test}" tabindex="-1">${label}<span>${filed ? result : L(words.empty)}</span></div>`;
      return card + slot;
    }).join('');
    evidenceStatus.textContent = L(notice);
    $('#possibilities').innerHTML = options.map((option, index) => {
      const matchingBase = entry.acid === 'fizz' ? 2 : 3;
      let fit = 'open';
      if (hasIndicator) fit = index < 2 || (hasAcid && index !== matchingBase) ? 'out' : 'kept';
      return `<tr data-fit="${fit === 'kept' ? 'in' : fit}"><th scope="row">${L(option)}</th><td>${L(words[fit])}</td></tr>`;
    }).join('');
    let claim = words.claimNone;
    if (hasIndicator && hasAcid) claim = current === 'X' ? words.claimX : words.claimY;
    else if (hasIndicator) claim = words.claimIndicator;
    else if (hasAcid) claim = entry.acid === 'fizz' ? words.claimFizz : words.claimQuiet;
    $('#evidence-claim').textContent = L(claim);
    $('#case-trails').innerHTML = Object.entries(cases).map(([name, item]) => {
      const recorded = testKeys.filter(test => item.filed.has(test));
      return `<div><p>${L(names[name])}</p>${recorded.length ? recorded.map(test =>
        `<p>${L(words[observation(test, item)])}</p>`).join('') : `<p>${L(words.none)}</p>`}</div>`;
    }).join('');
    $('#trail-result').textContent = L(Object.values(cases).every(item => item.filed.size === 2) ? words.doneBoth : words.tryBoth);
  }

  function fileCard(card, moveFocus) {
    const entry = cases[current];
    if (!entry.seen.has(card) || entry.filed.has(card)) return;
    entry.filed.add(card);
    notice = card === 'indicator' ? words.filedIndicator : words.filedAcid;
    drawEvidence();
    if (moveFocus) $(`[data-slot="${card}"]`, notebook).focus({ preventScroll: true });
  }

  $$('[data-sample]').forEach(button => {
    button.onclick = () => {
      current = button.dataset.sample;
      dragged = notice = null;
      drawTray();
      drawEvidence();
      play(tray);
    };
  });

  $$('[data-test]').forEach(button => {
    button.onclick = () => {
      const entry = cases[current];
      entry.test = button.dataset.test;
      entry.seen.add(entry.test);
      notice = null;
      drawTray();
      drawEvidence();
      play(tray);
    };
  });

  $('#bench-reset').onclick = () => {
    for (const entry of Object.values(cases)) {
      entry.seen = new Set(['indicator']);
      entry.filed.clear();
      entry.test = 'indicator';
    }
    current = 'X';
    dragged = null;
    notice = words.reset;
    drawTray();
    drawEvidence();
    play(tray);
    $('[data-sample="X"]').focus();
  };

  notebook.addEventListener('click', event => {
    const button = event.target.closest('[data-card]');
    if (button) fileCard(button.dataset.card, event.detail === 0);
  });
  notebook.addEventListener('dragstart', event => {
    const button = event.target.closest('[data-card]');
    if (!button) return;
    dragged = button.dataset.card;
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', dragged);
    $(`[data-slot="${dragged}"]`, notebook).classList.add('is-target');
  });
  notebook.addEventListener('dragend', () => {
    dragged = null;
    $$('.over, .is-target', notebook).forEach(slot => slot.classList.remove('over', 'is-target'));
  });
  notebook.addEventListener('dragover', event => {
    const slot = event.target.closest('[data-slot]');
    if (!dragged || slot?.dataset.slot !== dragged) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    slot.classList.add('over');
  });
  notebook.addEventListener('dragleave', event => {
    const slot = event.target.closest('[data-slot]');
    if (slot && !slot.contains(event.relatedTarget)) slot.classList.remove('over');
  });
  notebook.addEventListener('drop', event => {
    const slot = event.target.closest('[data-slot]');
    if (!dragged || slot?.dataset.slot !== dragged) return;
    event.preventDefault();
    fileCard(dragged, false);
    dragged = null;
  });

  const startAcid = 4;
  const maxBase = 8;
  const baseControl = $('#base-level');
  const particle = $('#particle-panel');
  const pairButton = $('#pair-one');
  const productTray = $('#tile-water');
  const hTray = $('#tile-h');
  let base = Number(baseControl.value);
  let armed = false;

  function counts(amount) {
    const matched = Math.min(startAcid, amount);
    return {
      matched,
      hydrogen: startAcid - matched,
      hydroxide: amount - matched,
      water: matched * 2,
      zone: Math.sign(amount - startAcid) + 1
    };
  }

  const zones = [words.acidic, words.neutral, words.basic];
  function particleText(amount) {
    const { hydrogen, hydroxide, water, zone } = counts(amount);
    return pair(
      `${zones[zone].en}. ${hydrogen} H₃O⁺ left, ${hydroxide} OH⁻ left, ${water} new H₂O.`,
      `${zones[zone].zh}。剩余 ${hydrogen} 个 H₃O⁺ 和 ${hydroxide} 个 OH⁻，新生成 ${water} 个 H₂O。`
    );
  }

  function drawParticles(previous = base, refreshTiles = true) {
    const { matched, hydrogen, hydroxide, zone } = counts(base);
    const previousPairs = counts(previous).matched;
    const tile = (kind, text) => `<span class="tile ion-${kind}">${text}</span>`;
    particle.classList.toggle('is-armed', armed);
    $('#base-value').textContent = base;
    baseControl.value = base;
    if (refreshTiles) {
      hTray.innerHTML = Array.from({ length: hydrogen }, () =>
        `<button type="button" class="tile ion-h" aria-label="${L(words.hydroniumTile)}">H₃O⁺</button>`).join('');
      productTray.innerHTML = Array.from({ length: matched }, (_, index) =>
        `<span class="water-pair${index >= previousPairs ? ' is-new' : ''}">${tile('water', 'H₂O')}${tile('water', 'H₂O')}</span>`).join('');
      $('#tile-oh').innerHTML = tile('oh', 'OH⁻').repeat(hydroxide);
    }
    $$('button', hTray).forEach(button => { button.disabled = !armed; });
    $$('[data-zone]').forEach(span => {
      if (Number(span.dataset.zone) === zone) span.setAttribute('aria-current', 'true');
      else span.removeAttribute('aria-current');
    });
    pairButton.disabled = base === maxBase;
    if (base < startAcid) pairButton.setAttribute('aria-pressed', String(armed));
    else pairButton.removeAttribute('aria-pressed');
    pairButton.textContent = L(base === maxBase ? words.fullTile : base >= startAcid ? words.addTile : words.takeTile);
    $('#particle-hint').textContent = L(armed ? words.chooseTile : base >= startAcid ? words.extraTile : words.slideTile);
    $('#particle-readout').textContent = L(particleText(base));
  }

  function addBase(amount) {
    const previous = base;
    base = amount;
    armed = false;
    drawParticles(previous);
  }

  baseControl.addEventListener('input', () => addBase(Number(baseControl.value)));
  pairButton.onclick = event => {
    if (base >= startAcid) {
      addBase(base + 1);
      if (pairButton.disabled) baseControl.focus({ preventScroll: true });
      return;
    }
    armed = !armed;
    drawParticles(base, false);
    if (armed && event.detail === 0) $('button', hTray)?.focus({ preventScroll: true });
  };
  hTray.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !armed) return;
    armed = false;
    drawParticles(base, false);
    pairButton.focus({ preventScroll: true });
  });
  hTray.addEventListener('click', event => {
    if (!armed || !event.target.closest('button')) return;
    addBase(base + 1);
    pairButton.focus({ preventScroll: true });
  });
  animateOnEntry(particle, () => {
    $$('.water-pair', productTray).forEach(el => el.classList.add('is-new'));
  });

  const photoTubes = [
    [1, 4.9, pair('Red', '红色')],
    [3, 13.6, pair('Magenta', '玫红色')],
    [5, 23.5, pair('Purple', '紫色')],
    [7, 32.4, pair('Dark blue', '深蓝色')],
    [8, 59.6, pair('Dark blue', '深蓝色')],
    [9, 68.1, pair('Blue-green', '蓝绿色')],
    [10, 77.4, pair('Green', '绿色')],
    [11, 85.3, pair('Yellow-green', '黄绿色')],
    [13, 93.9, pair('Yellow', '黄色')]
  ];
  const tubeControl = $('#tube-choice');
  const tubeText = ([ph, , color]) => pair(`${color.en} · pH about ${ph}`, `${color.zh} · pH 约为 ${ph}`);

  function drawPhotoTube() {
    const tube = photoTubes[Number(tubeControl.value)];
    const label = L(tubeText(tube));
    $('#tube-marker').style.setProperty('--tube-position', tube[1] + '%');
    $('#tube-value').textContent = label;
    tubeControl.setAttribute('aria-valuetext', label);
  }

  tubeControl.addEventListener('input', drawPhotoTube);

  // The catalog hides upcoming lessons from navigation until publication.
  const related = $('main [href^="acids-bases.html"]');
  const carbonate = $('main [href^="salts-fertilizers.html"]');
  const lessonTitle = $('.hero-story h1');
  Lab.ready(() => {
    if (Lab.topic) return;
    $('.lab-nav .crumb').insertAdjacentHTML('beforeend', '<span class="t">/ <span class="evidence-nav-title"></span></span>');
    const cards = [related, carbonate].map(link =>
      `<a class="card" href="${link.getAttribute('href')}" data-lab-link><small data-zh="${words.related.zh}">${words.related.en}</small><b data-zh="${link.dataset.zh}">${link.dataset.en || link.textContent}</b></a>`
    ).join('');
    const footer = $('.lab-footer');
    footer.insertAdjacentHTML('afterbegin', `<div class="pn">${cards}</div>`);
    Lab.translate(footer);
  });

  // Keep the static captions, controls and unopened notes in the audio inventory.
  const staticText = $$('[data-zh]', document.body).map(el => pair((el.dataset.en ?? el.textContent).trim(), el.dataset.zh));
  const navText = $$('[data-nav]').map(el => pair(el.dataset.nav, el.dataset.navZh));
  const particleStates = Array.from({ length: maxBase + 1 }, (_, i) => particleText(i));
  const numbers = Array.from({ length: maxBase + 1 }, (_, i) => pair(String(i), String(i)));
  const asRows = texts => texts.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  Lab.readAll(() => asRows([
    ...staticText, ...navText, ...Object.values(words), ...particleStates, ...photoTubes.map(tubeText), ...numbers,
    pair('H₃O⁺ + OH⁻ → 2H₂O', 'H₃O⁺ + OH⁻ → 2H₂O'),
    ...['H₃O⁺', 'OH⁻', 'H₂O', 'H', 'O', '+'].map(symbol => pair(symbol, symbol))
  ]));
  if (Lab.collectAll) {
    const { q, done, right, wrong, nextQ, again } = Lab.UI;
    const progress = quiz.map((_, i) => pair(...['en', 'zh'].map(lang =>
      q[lang].replace('{n}', i + 1).replace('{t}', quiz.length))));
    const scores = Array.from({ length: quiz.length + 1 }, (_, score) => pair(...['en', 'zh'].map(lang =>
      done[lang].replace('{s}', score).replace('{t}', quiz.length))));
    const pool = quiz.flatMap(item => {
      const answer = item.options[item.answer];
      return [item.q, ...item.options, item.explain, pair(wrong.en + answer.en, wrong.zh + answer.zh)];
    });
    Lab.registerPool(asRows([...pool, ...progress, ...scores, right, nextQ, again]));
  }

  const quizHost = $('#evidence-quiz');
  Lab.quiz(quizHost, quiz, { count: quiz.length });
  $('.feedback', quizHost).setAttribute('role', 'status');
  $('.qtext', quizHost).tabIndex = -1;
  quizHost.addEventListener('click', event => {
    if (event.detail !== 0) return;
    if (event.target.closest('.opt')) $('.qnext', quizHost).focus();
    if (event.target.closest('.qnext')) $('.qtext', quizHost).focus();
  });
  Lab.onLang(() => {
    drawTray();
    drawEvidence();
    drawParticles();
    drawPhotoTube();
    $('#bloom-status').textContent = L(bloomNotice);
    $('#particle-equation').setAttribute('aria-label', L(words.equation));
    $('#indicator-strip').setAttribute('aria-label', L(words.strip));
    $('#cabbage-photo').alt = L(words.photo);
    const title = lessonTitle.dataset[Lab.lang];
    const previewTitle = $('.evidence-nav-title');
    if (previewTitle) previewTitle.textContent = title;
    if (!Lab.topic) document.title = title + ' · ' + L(Lab.UI.home);
    const voice = $('.lab-voice');
    const theme = $('.lab-theme');
    for (const [control, label] of [[voice, words.voice], [theme, Lab.UI.theme]]) {
      if (!control) continue;
      control.title = L(label);
      control.setAttribute('aria-label', L(label));
    }
    const footerUnit = $('.lab-footer > p');
    if (footerUnit) footerUnit.textContent = L(words.curriculum);
  });
})();
