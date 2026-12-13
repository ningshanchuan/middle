(() => {
  'use strict';

  const B = (en, zh) => ({ en, zh });
  const L = Lab.L;
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const write = (selector, label) => { $(selector).textContent = L(label); };
  const copy = {
    left: B('Left cross', '左图'), right: B('Right cross', '右图'),
    mother: B('Mother', '母本'), father: B('Father', '父本'),
    daughter: B('Daughter', '女儿'), son: B('Son', '儿子'),
    red: B('Red eyes', '红眼'), white: B('White eyes', '白眼'),
    swap: B('Swap parents’ eye colors', '交换亲本眼色'),
    trace: B('Trace chromosomes', '追踪染色体'),
    whiteShare: B('White eyes among sons', '儿子中白眼占比'),
    traceDaughter: B('Each daughter gets one X from her mother and one from her father.', '女儿从父母各得到一条 X 染色体。'),
    traceSon: B('Each son gets an X from his mother and a Y from his father.', '儿子的 X 来自母本，Y 来自父本。'),
    traceAutosomal: B('The eye-color alleles travel on autosomes. Each parent contributes one.', '眼色等位基因位于常染色体上，父母各传下一个。'),
    pause: B('Pause', '暂停'), resume: B('Resume', '继续'),
    linked: B('X-linked', 'X 连锁'), autosomal: B('Autosomal', '常染色体'),
    redMother: B('Red-eyed mother × white-eyed father', '红眼母本 × 白眼父本'),
    whiteMother: B('White-eyed mother × red-eyed father', '白眼母本 × 红眼父本'),
    fromRed: B('On the left, every son gets R on his mother’s X. On the right, every son gets r.', '左图的儿子都从母本的 X 得到 R。右图的儿子都得到 r。'),
    fromWhite: B('On the left, every son gets r on his mother’s X. On the right, every son gets R.', '左图的儿子都从母本的 X 得到 r。右图的儿子都得到 R。'),
    fromBoth: B('Every offspring gets an R and an r on its autosomes. All offspring in both crosses have red eyes.', '每只子代都在常染色体上得到一个 R 和一个 r。两组子代都是红眼。'),
    grid: B('Four equally likely combinations', '四种机会相同的配子组合'),
    egg: B('Egg', '卵细胞'), sperm: B('Sperm', '精子'),
    pair: B('Join', '组合'), join: B('Join this egg and sperm', '组合这个卵细胞和精子'),
    gridStart: B('Join an egg and a sperm to see a possible offspring.', '组合一个卵细胞和一个精子，就能看到一种可能的子代。'),
    gridProgress: B('Fill the four cells to see the predicted shares.', '填满四个格子后，就能看到各类子代的预期比例。'),
    gridRed: B('Two cells show red-eyed daughters. Two show red-eyed sons.', '两格是红眼女儿，两格是红眼儿子。'),
    gridWhite: B('Two cells show red-eyed daughters. Two show white-eyed sons.', '两格是红眼女儿，两格是白眼儿子。'),
    gridAutosomal: B('Two cells show red-eyed daughters. Two show red-eyed sons. Every cell has Rr.', '两格是红眼女儿，两格是红眼儿子。每格的眼色基因型都是 Rr。'),
    redDaughters: B('Red-eyed daughters', '红眼女儿'), whiteDaughters: B('White-eyed daughters', '白眼女儿'),
    redSons: B('Red-eyed sons', '红眼儿子'), whiteSons: B('White-eyed sons', '白眼儿子'),
    group: B('Offspring', '子代类型'), expected: B('Expected', '预期数量'), sample: B('Sample', '抽样数量'),
    bars: B('Counts on one scale', '同一刻度下的数量'),
  };
  const plates = [
    {
      figure: 58,
      width: 900,
      height: 934,
      title: B('Figure 58 · Red-eyed mother', '图 58 · 红眼母本'),
      alt: B('Morgan’s drawing. The top row shows a red-eyed mother and white-eyed father. Both middle-row offspring have red eyes.', '摩尔根的图。上排是红眼母本和白眼父本。中间一排的两只子代都是红眼。'),
      note: B('The top row shows the parents. Both offspring in the middle row have red eyes.', '上排是亲本。中间一排的两只子代都是红眼。'),
    },
    {
      figure: 59,
      width: 660,
      height: 990,
      title: B('Figure 59 · White-eyed mother', '图 59 · 白眼母本'),
      alt: B('Morgan’s drawing. The top row shows a white-eyed mother and red-eyed father. The middle row shows a red-eyed daughter and white-eyed son.', '摩尔根的图。上排是白眼母本和红眼父本。中间一排是红眼女儿和白眼儿子。'),
      note: B('Swapping the parents’ eye colors changes the middle row. The daughter has red eyes and the son has white eyes.', '交换亲本眼色后，中间一排有了变化。女儿是红眼，儿子是白眼。'),
    },
  ];
  const quiz = [
    {
      q: B('What is swapped in a reciprocal cross?', '正交和反交交换了什么？'),
      options: [B('Which parent has each phenotype', '哪一方亲本具有哪种表型'), B('The gene and the chromosome', '基因和染色体'), B('F₁ and F₂', 'F₁ 和 F₂')], answer: 0,
      explain: B('Both crosses still have a red-eyed parent and a white-eyed parent.', '两组杂交都有一个红眼亲本和一个白眼亲本。'),
    },
    {
      q: B('In the X-linked model, who passes the eye-color allele to a son?', '在 X 连锁模型中，谁把眼色等位基因传给儿子？'),
      options: [B('His father’s Y', '父本的 Y'), B('His mother’s X', '母本传下的 X'), B('One autosome from each parent', '父本和母本各传下一条常染色体')], answer: 1,
      explain: B('A son gets his X from the egg. The sperm contributes a Y.', '儿子的 X 来自卵细胞，Y 来自精子。'),
    },
    {
      q: B('Which X-linked F₁ group changes eye color when the parents’ eye colors are swapped?', '在 X 连锁模型中，交换亲本眼色后，哪一类 F₁ 子代的眼色会改变？'),
      options: [B('Daughters only', '只有女儿'), B('Both sons and daughters', '儿子和女儿'), B('Sons only', '只有儿子')], answer: 2,
      explain: B('The swap changes the allele that sons get on their mother’s X. Daughters still have one R.', '交换后，儿子从母本的 X 得到的等位基因变了。女儿仍然有一个 R。'),
    },
    {
      q: B('Which example gives a phenotype?', '下面哪项描述的是表型？'),
      options: [B('White eyes', '白眼'), B('Two copies of r', '两个 r'), B('Two X chromosomes', '两条 X 染色体')], answer: 0,
      explain: B('White eyes are an observable trait. The letters describe the alleles.', '白眼是能观察到的性状。字母表示等位基因。'),
    },
    {
      q: B('What does the autosomal model predict for these two crosses?', '对于这两组杂交，常染色体模型的预测是什么？'),
      options: [B('All offspring have white eyes.', '所有子代都是白眼。'), B('Only the daughters have red eyes.', '只有女儿是红眼。'), B('All offspring have red eyes.', '所有子代都是红眼。')], answer: 2,
      explain: B('Every offspring gets R from the red-eyed parent and r from the white-eyed parent.', '每只子代都从红眼亲本得到 R，从白眼亲本得到 r。'),
    },
    {
      q: B('Two of four equally likely cells show white-eyed sons. What share of all offspring is expected?', '四个等可能的格子中，两格是白眼儿子。白眼儿子预计占全部子代的多少？'),
      options: [B('25%', '25%'), B('50%', '50%'), B('100%', '100%')], answer: 1,
      explain: B('Two out of four is one half. The denominator includes daughters and sons.', '四格中的两格占一半。总数包括女儿和儿子。'),
    },
    {
      q: B('A 12-fly sample has 8 sons. The model expects 6. How could this happen?', '抽到的 12 只果蝇中有 8 只是儿子，模型预期有 6 只。为什么会这样？'),
      options: [B('The X changed into a Y.', 'X 变成了 Y。'), B('Two cells vanished.', '有两个格子消失了。'), B('Random draws can vary.', '随机抽样的结果会波动。')], answer: 2,
      explain: B('An expected count describes an average over many samples. One small sample can differ.', '预期数量对应许多次抽样的平均值。一次小样本的结果可能不同。'),
    },
  ];

  const modelLabels = ['linked', 'autosomal'];
  const sexes = ['daughter', 'son'];
  const groupLabels = ['redDaughters', 'whiteDaughters', 'redSons', 'whiteSons'];
  const gridCells = [0, 1, 2, 3];

  function cross(model, motherIsWhite) {
    const mother = motherIsWhite ? 'r' : 'R';
    const father = motherIsWhite ? 'R' : 'r';
    const linked = model === 'linked';
    const egg = { chromosome: 'X', allele: mother };
    const sperm = [{ chromosome: 'X', allele: father }, { chromosome: 'Y', allele: linked ? '' : father }];
    const offspring = sperm.map(({ chromosome, allele }, sex) => {
      const alleles = [egg.allele, allele];
      const white = !alleles.includes('R');
      return { sex, white, group: sex * 2 + Number(white), genotype: linked
        ? [gameteText(egg, linked), gameteText({ chromosome, allele }, linked)]
        : [alleles.slice().sort().join(''), 'X' + chromosome] };
    });
    return { motherIsWhite, linked, mother, father, egg, sperm, offspring, cells: [...offspring, ...offspring] };
  }

  function gameteText({ chromosome, allele }, linked) {
    if (!linked) return `${allele} · ${chromosome}`;
    return allele ? `X<sup>${allele}</sup>` : chromosome;
  }

  function parentGenotype(family, isFather) {
    const allele = isFather ? family.father : family.mother;
    if (!family.linked) return [allele.repeat(2), isFather ? 'XY' : 'XX'];
    const x = gameteText({ chromosome: 'X', allele }, true);
    return [x, isFather ? 'Y' : x];
  }

  function tokens(parts) {
    const separator = parts[0].includes('<sup>') ? ' ' : ' · ';
    return `<span class="fly-code">${parts.map(part => `<span>${part}</span>`).join(separator)}</span>`;
  }

  function genotypeLabel(parts) {
    return parts.map(part => part.replace('<sup>', ' ').replace('</sup>', '')).join(' · ');
  }

  function eyeLabel(white) { return L(copy[white ? 'white' : 'red']); }

  function specimen(white) {
    return `<svg class="fly-specimen fly-eye-${white ? 'white' : 'red'}" viewBox="0 0 140 116" aria-hidden="true"><use href="#fly-specimen"/></svg>`;
  }

  function parentPanel(family, isFather) {
    const white = family.motherIsWhite !== isFather;
    const kin = L(copy[isFather ? 'father' : 'mother']);
    const genotype = parentGenotype(family, isFather);
    return `<button class="fly-panel" type="button" data-parent="${Number(isFather)}" aria-label="${kin} · ${eyeLabel(white)} · ${L(copy.swap)} · ${genotypeLabel(genotype)}">
      ${specimen(white)}<span class="fly-kin">${kin}</span><span class="fly-trait">${eyeLabel(white)}</span>${tokens(genotype)}
    </button>`;
  }

  const routes = [
    ['maternal', 'M25 0 C25 14 20 35 25 52 l-2 -4 m2 4 2 -4'],
    ['maternal', 'M25 0 C25 26 75 25 75 52 l-2 -4 m2 4 2 -4'],
    ['paternal', 'M75 0 C75 26 25 25 25 52 l-2 -4 m2 4 2 -4'],
    ['paternal', 'M75 0 C75 14 80 35 75 52 l-2 -4 m2 4 2 -4'],
  ];
  const diagram = `<svg class="fly-wire" viewBox="0 0 100 54" preserveAspectRatio="none" aria-hidden="true">
    ${routes.map(([origin, path], index) => `<g class="${origin}" data-route="${index % 2}"><path d="${path}"/><path class="pulse" pathLength="100" d="${path.split(' l')[0]}"/></g>`).join('')}
    </svg><span class="fly-marker" aria-hidden="true">F₁</span>`;

  function familyDiagram(family, index) {
    return `<article class="fly-family" data-family="${index}">
      <h2>${L(copy[index ? 'right' : 'left'])}</h2>
      <div class="fly-lineup fly-parents">${parentPanel(family, false)}${parentPanel(family, true)}</div>
      <div class="fly-drop">${diagram}</div>
      <div class="fly-lineup">${family.offspring.map(child => `<button type="button" class="fly-panel fly-offspring" data-child="${child.sex}" data-white-son="${Boolean(child.sex && child.white)}" aria-pressed="false" aria-label="${L(copy[sexes[child.sex]])} · ${eyeLabel(child.white)} · ${L(copy.trace)} · ${genotypeLabel(child.genotype)}">
        ${specimen(child.white)}<span class="fly-kin">${L(copy[sexes[child.sex]])}</span><span class="fly-trait">${eyeLabel(child.white)}</span>${tokens(child.genotype)}</button>`).join('')}</div>
      <p class="fly-big-stat" data-read-live><span>${L(copy.whiteShare)}</span><strong id="${index ? 'right' : 'left'}-share">${family.offspring[1].white ? '100%' : '0%'}</strong></p>
    </article>`;
  }

  const initial = () => ({ model: 'linked', motherIsWhite: false, paused: false, trace: null, filled: new Set([0]), selected: 0, size: 12, seed: 21, plate: 0 });
  let state = initial();
  const currentCross = () => cross(state.model, state.motherIsWhite);
  const claim = family => !family.linked ? 'gridAutosomal' : family.motherIsWhite ? 'gridWhite' : 'gridRed';
  const sampleContext = (model, motherIsWhite) => `${L(copy[model])} · ${L(copy[motherIsWhite ? 'whiteMother' : 'redMother'])}`;

  function renderFamilies(family) {
    const focus = document.activeElement.closest('[data-parent], [data-child]');
    const focusFamily = focus?.closest('[data-family]').dataset.family;
    const focusControl = focus?.hasAttribute('data-parent') ? 'parent' : 'child';
    $('#fly-families').innerHTML = familyDiagram(family, 0) + familyDiagram(cross(state.model, !state.motherIsWhite), 1);
    if (focus) $(`[data-family="${focusFamily}"] [data-${focusControl}="${focus.dataset[focusControl]}"]`).focus({ preventScroll: true });
    write('#fly-reason', copy[!family.linked ? 'fromBoth' : family.motherIsWhite ? 'fromWhite' : 'fromRed']);
    $$('[data-model]').forEach(button => button.setAttribute('aria-pressed', String(state.model === button.dataset.model)));
    renderTrace();
    renderMotion();
  }

  function renderTrace() {
    $('#fly-families').dataset.trace = state.trace ?? '';
    $$('[data-child]').forEach(button => {
      button.setAttribute('aria-pressed', String(Number(button.dataset.child) === state.trace));
    });
    const note = $('#fly-trace-note');
    note.hidden = state.trace === null;
    note.textContent = note.hidden ? '' : L(copy[state.model === 'autosomal' ? 'traceAutosomal' : state.trace ? 'traceSon' : 'traceDaughter']);
  }

  function renderMotion() {
    $('#fly-exhibit').classList.toggle('is-paused', state.paused);
    const label = copy[state.paused ? 'resume' : 'pause'];
    const button = $('[data-action=pause]');
    Object.assign(button.dataset, label);
    button.textContent = L(label);
  }

  function renderGrid(family) {
    const grid = $('#fly-grid');
    if (!grid.firstElementChild) {
      grid.innerHTML = `<table class="fly-grid"><caption class="fly-sr"></caption><thead><tr>
        <th scope="col"><span id="grid-eggs"></span><br> <span id="grid-sperm"></span></th>
        <th class="fly-gamete" data-sperm="0" scope="col"></th><th class="fly-gamete" data-sperm="1" scope="col"></th></tr></thead>
        <tbody>${[0, 1].map(row => `<tr><th class="fly-gamete" data-egg="${row}" scope="row"></th>${[0, 1].map(col => `<td><button type="button" class="fly-button fly-slot" data-cell="${row * 2 + col}"></button></td>`).join('')}</tr>`).join('')}</tbody></table>`;
    }
    write('.fly-grid caption', copy.grid);
    $('#grid-eggs').textContent = `${L(copy.egg)} ↓`;
    $('#grid-sperm').textContent = `${L(copy.sperm)} →`;
    const selectedRow = Math.floor(state.selected / 2);
    const selectedCol = state.selected % 2;
    $$('[data-egg]').forEach((header, i) => {
      header.innerHTML = tokens([gameteText(family.egg, family.linked)]);
      header.classList.toggle('is-active', i === selectedRow);
    });
    $$('[data-sperm]').forEach((header, i) => {
      header.innerHTML = tokens([gameteText(family.sperm[i], family.linked)]);
      header.classList.toggle('is-active', i === selectedCol);
    });
    $$('[data-cell]').forEach((button, i) => {
      const child = family.cells[i];
      const filled = state.filled.has(i);
      const description = L(copy[groupLabels[child.group]]);
      button.dataset.filled = String(filled);
      button.dataset.selected = String(state.selected === i);
      button.innerHTML = filled ? `${tokens(child.genotype)}<span>${L(copy[sexes[child.sex]])} · ${eyeLabel(child.white)}</span>` : `<span aria-hidden="true">+ ${L(copy.pair)}</span>`;
      const cellName = Lab.lang === 'zh' ? `第 ${Math.floor(i / 2) + 1} 行第 ${i % 2 + 1} 列` : `Row ${Math.floor(i / 2) + 1}, column ${i % 2 + 1}`;
      button.setAttribute('aria-label', `${cellName} · ${filled ? `${description} · ${genotypeLabel(child.genotype)}` : L(copy.join)}`);
      button.setAttribute('aria-pressed', String(state.selected === i));
    });
    write('#fly-grid-claim', copy[state.filled.size === 4 ? claim(family) : state.filled.size ? 'gridProgress' : 'gridStart']);
  }

  function drawSample(family) {
    // A seeded sequence makes the starting sample and reset reproducible.
    let value = state.seed;
    return Array.from({ length: state.size }, () => {
      value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
      return family.cells[value >>> 30];
    });
  }

  function renderSample(family) {
    const sample = drawSample(family);
    const counts = [0, 0, 0, 0];
    const expected = [0, 0, 0, 0];
    sample.forEach(child => counts[child.group]++);
    family.cells.forEach(child => expected[child.group] += state.size / family.cells.length);
    $('#sample-cross').textContent = sampleContext(state.model, family.motherIsWhite);
    $$('[data-size]').forEach(button => button.setAttribute('aria-pressed', String(+button.dataset.size === state.size)));
    $('#fly-sample-dots').innerHTML = sample.map(child => `<span class="fly-dot ${child.sex ? 'is-son' : ''} ${child.white ? '' : 'is-red'}"></span>`).join('');
    $('#fly-counts').innerHTML = `<table class="fly-counts"><thead><tr>
      ${['group', 'expected', 'sample', 'bars'].map(key => `<th scope="col">${L(copy[key])}</th>`).join('')}</tr></thead>
      <tbody>${groupLabels.map((key, i) => `<tr><th scope="row">${L(copy[key])}</th><td data-read-live>${expected[i]}</td><td data-read-live>${counts[i]}</td>
        <td aria-hidden="true"><div class="fly-bar"><i style="width:${100 * counts[i] / state.size}%"></i><b style="left:${100 * expected[i] / state.size}%"></b></div></td></tr>`).join('')}
      </tbody></table>`;
  }

  function renderArchive() {
    const plate = plates[state.plate];
    const image = $('#fly-plate');
    const src = `fruit-fly-reciprocal-inheritance/morgan-${plate.figure}.jpg`;
    image.alt = L(plate.alt);
    if (image.hidden || image.getAttribute('src') !== src) {
      image.hidden = false;
      $('#plate-fallback').hidden = true;
      image.width = plate.width;
      image.height = plate.height;
      image.src = src;
    }
    write('#archive-caption', plate.title);
    write('#plate-note', plate.note);
    $('#plate-credit').href = `https://commons.wikimedia.org/wiki/File:Critique_of_the_Theory_of_Evolution_Fig_0${plate.figure}.jpg`;
    $$('[data-plate]').forEach(button => button.setAttribute('aria-pressed', String(+button.dataset.plate === state.plate)));
  }

  function renderCross() {
    const family = currentCross();
    renderFamilies(family);
    renderGrid(family);
    renderSample(family);
  }

  function clearGrid() {
    state.filled.clear();
    state.selected = -1;
  }

  function swapParents() {
    state.motherIsWhite = !state.motherIsWhite;
    renderCross();
  }

  const actions = {
    swap: swapParents,
    pause() { state.paused = !state.paused; renderMotion(); },
    replay() { state.paused = false; renderFamilies(currentCross()); },
    reset() { state = initial(); renderCross(); renderArchive(); },
    fill() { state.filled = new Set(gridCells); renderGrid(currentCross()); },
    clear() { clearGrid(); renderGrid(currentCross()); },
    sample() { state.seed = (state.seed + 2654435769) >>> 0; renderSample(currentCross()); },
    readCounts() {
      if (Lab.collectAll) return; // Live values use the browser voice and stay out of the recording inventory.
      const rows = $$('#fly-counts tbody tr').map((row, i) => {
        const [expected, sample] = [...row.querySelectorAll('[data-read-live]')].map(cell => cell.textContent);
        return Lab.lang === 'zh'
          ? `${L(copy[groupLabels[i]])}。预期 ${expected} 只，抽到 ${sample} 只。`
          : `${L(copy[groupLabels[i]])}. Expected ${expected} flies. Sample ${sample} flies.`;
      });
      Lab.speak(rows.join(' '));
    },
  };

  Lab.ready(() => {
    const exhibit = $('#fly-exhibit');
    const image = $('#fly-plate');
    for (const [picture, host, fallback] of [[image, image, $('#plate-fallback')], [$('#fly-photo'), $('#fly-photo-view'), $('#fly-photo-fallback')]]) {
      const showFallback = () => { host.hidden = true; fallback.hidden = false; };
      picture.addEventListener('error', showFallback);
      if (picture.complete && !picture.naturalWidth) showFallback();
    }
    if (typeof IntersectionObserver !== 'undefined') {
      const observer = new IntersectionObserver(([entry]) => exhibit.classList.toggle('is-offscreen', !entry.isIntersecting));
      observer.observe(exhibit);
    }
    $('[data-read=fly-intro-read]').addEventListener('click', () => {
      const passage = $('#fly-intro-read');
      Lab.speak(passage.dataset[Lab.lang]);
    });

    let drag = null;
    let suppressPointerClick = false;
    const parentAt = event => document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-parent]');
    const cancelDrag = () => {
      if (!drag) return;
      drag.button.classList.remove('is-dragging');
      drag.partner.classList.remove('is-drop-target');
      drag = null;
      suppressPointerClick = true;
    };
    exhibit.addEventListener('pointerdown', event => {
      const button = event.target.closest('[data-parent]');
      if (!button || !event.isPrimary || event.button !== 0) return;
      cancelDrag();
      suppressPointerClick = false;
      const partner = [...button.parentElement.children].find(element => element !== button);
      drag = { button, partner, pointer: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
    });
    window.addEventListener('pointermove', event => {
      if (drag?.pointer !== event.pointerId) return;
      if (!drag.moved) {
        if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) <= 9) return;
        drag.moved = true;
        drag.button.classList.add('is-dragging');
      }
      drag.partner.classList.toggle('is-drop-target', parentAt(event) === drag.partner);
    });
    window.addEventListener('pointerup', event => {
      if (drag?.pointer !== event.pointerId) return;
      if (!drag.moved) { drag = null; return; }
      const droppedOnPartner = parentAt(event) === drag.partner;
      cancelDrag();
      if (droppedOnPartner) swapParents();
    });
    window.addEventListener('pointercancel', event => { if (drag?.pointer === event.pointerId) cancelDrag(); });
    window.addEventListener('blur', cancelDrag);
    window.addEventListener('keydown', event => { if (event.key === 'Escape') cancelDrag(); });

    $('.fly-main').addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      const { action, model, parent, child, cell, size, plate } = button.dataset;
      if (parent != null) {
        if (!event.detail || !suppressPointerClick) swapParents();
        return;
      }
      if (child != null) {
        state.trace = state.trace === Number(child) ? null : Number(child);
        renderTrace();
      }
      if (action && Object.hasOwn(actions, action)) actions[action]();
      if (modelLabels.includes(model) && model !== state.model) {
        state.model = model;
        renderCross();
      }
      if (cell != null) {
        state.filled.add(+cell);
        state.selected = +cell;
        renderGrid(currentCross());
      }
      if (size) { state.size = +size; renderSample(currentCross()); }
      if (plate) { state.plate = +plate; renderArchive(); }
    });

    const refresh = () => {
      cancelDrag();
      renderCross();
      renderArchive();
      $('#fly-photo').alt = L(B('A red-eyed fruit fly on a green leaf.', '一只红眼果蝇停在绿叶上。'));
      $('.lab-nav .home')?.setAttribute('aria-label', L(Lab.UI.home));
      if (Lab.subject) $('.lab-nav .crumb a')?.setAttribute('aria-label', L(Lab.subject));
    };
    refresh();
    Lab.onLang(refresh);
    const quizPanel = $('#fly-quiz');
    Lab.quiz(quizPanel, quiz, { count: quiz.length });
    const question = $('.qtext');
    const feedback = $('.feedback');
    question.tabIndex = feedback.tabIndex = -1;
    feedback.setAttribute('aria-describedby', 'fly-quiz-explanation');
    $('.explain').id = 'fly-quiz-explanation';
    quizPanel.addEventListener('click', event => {
      if (event.target.closest('.opt')) feedback.focus({ preventScroll: true });
      if (event.target.closest('.qnext')) question.focus({ preventScroll: true });
    });

    // The shared reader discovers ordinary blocks. Include controls, collapsed reading,
    // and the finite set of diagram labels that may be absent in the current view.
    Lab.readAll(() => {
      const staticLabels = $$('.fly-main :is(button[data-zh],a[data-zh],summary[data-zh],details p[data-zh],span[data-zh],#plate-fallback,#fly-photo-fallback)')
        .filter(el => !el.closest('[data-fly-read-group], #fly-photo-view') && (!el.closest('p, button') || el.matches('p, button, button > span')));
      const labelText = el => el.dataset[Lab.lang] || el.textContent;
      const joined = labels => labels.join(Lab.lang === 'zh' ? '。' : '. ');
      const groupReadings = $$('[data-fly-read-group]').map(el => joined([...el.children].map(labelText)));
      const { join, redMother, whiteMother, trace, mother, father, daughter, son, egg, sperm, linked, autosomal, ...visibleLabels } = copy;
      const familyRoles = joined([mother, father, daughter, son].map(L));
      const labels = [...Object.values(visibleLabels), ...plates.flatMap(({ title, note }) => [title, note]), Lab.UI.nextQ, Lab.UI.again, Lab.UI.right, Lab.UI.wrong];
      const sampleLabels = modelLabels.flatMap(model => [sampleContext(model, false), sampleContext(model, true)]);
      return [...labels.map(L), familyRoles, ...groupReadings, ...sampleLabels, ...staticLabels.map(labelText)]
        .map(label => [label, Lab.lang]);
    });
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(() => quiz.flatMap(({ q, options, explain }) => [q, ...options, explain].map(label => [L(label), Lab.lang])));
    }

    // Use the lesson’s translated curriculum line in place of the catalog’s older unit description.
    const footerStandard = $('.lab-footer > p');
    if (footerStandard) footerStandard.hidden = true;
  });
})();
