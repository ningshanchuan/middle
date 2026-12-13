(() => {
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const pair = (en, zh) => ({ en, zh });
  const text = {
    title: pair('How Atoms Rearrange', '原子怎样重新组合'),
    pause: pair('Pause', '暂停'), resume: pair('Continue', '继续'), play: pair('Replay', '重播'),
    start: pair('Play', '播放'), showStart: pair('Show starting mix', '看起始配比'),
    step: pair('Step one group', '单步反应'), stepFrom: pair('Step from start', '从头单步反应'),
    reacting: pair('Rearranging', '正在重组'), ready: pair('Starting mix', '起始配比'),
    paused: pair('Paused', '已暂停'), stopped: pair('Batch complete', '反应结束'),
    initializing: pair('Follow the atoms from left to right.', '从左往右，追踪原子的去向。'),
    balanced: pair('Both reactants run out together. No molecules of either reactant remain.', '两种反应物恰好同时用完，没有反应物剩余。'),
    empty: pair('The chamber is empty. Add molecules to make a group.', '舱内没有分子。加一些分子来配组吧。'),
    noGroup: pair('No complete group fits. Add molecules until there is enough of both reactants.', '现在还配不成一组。再加些分子，让两种反应物都够用。'),
    oneMoving: pair('One group is in the center.', '有一组分子正在舱内中央重组。'),
    noteGroups: pair('Divide each supply by its coefficient. Keep only the whole part of the smaller result.', '用各自的化学计量数去除起始分子数。取较小的结果，再保留整数部分。'),
    noteLeft: pair('Subtract the molecules used from the starting supply. The outlines mark the leftovers.', '用起始分子数减去用掉的分子数。描边标出了剩下的分子。'),
    noteMade: pair('Multiply the complete groups by the product coefficient. The outlines mark the product.', '用完整组数乘以生成物的化学计量数。描边标出了生成的分子。'),
    noteIdle: pair('Tap a calculation to outline its molecules in the chamber.', '点一项计算，反应舱里对应的分子就会出现描边。'),
    noLeft: pair('There are no leftover molecules to outline.', '这批反应没有分子剩下。'),
    noProduct: pair('There are no product molecules to outline.', '这批反应没有生成新分子。'),
    sameMix: pair('Both runs start with the same oxygen supply. Move one marker to compare different amounts.', '两次的起始氧气量相同。移动一个标记，就能对比不同配比。'),
    onPlateau: pair('Both markers are on the plateau. Extra oxygen stays behind, and no extra water forms.', '两个标记都在平台上。多加的氧气会剩下，水的生成量不变。'),
    rising: pair('The run with less oxygen makes less water. There is hydrogen available for more groups.', '氧气较少的那一次生成的水更少。还有氢分子可以用来配组。'),
    audioUnavailable: pair('Audio is unavailable. You can still read the counts here.', '暂时无法朗读。你仍然可以在这里查看读数。'),
    atomKey: pair('Atom key', '原子图例'),
    voice: pair('Read-aloud voice', '朗读声音'),
    hydrogen: pair('Hydrogen', '氢'), oxygen: pair('Oxygen', '氧'), nitrogen: pair('Nitrogen', '氮')
  };
  const species = {
    HH: { formula: 'H₂', label: pair('Hydrogen', '氢') },
    OO: { formula: 'O₂', label: pair('Oxygen', '氧') },
    NN: { formula: 'N₂', label: pair('Nitrogen', '氮') },
    OHH: { formula: 'H₂O', label: pair('Water', '水') },
    NHHH: { formula: 'NH₃', label: pair('Ammonia', '氨') }
  };
  const reactions = {
    water: {
      types: ['HH', 'OO', 'OHH'], needs: [2, 1, 2], demo: [6, 5], other: 'O',
      recipe: pair('Two hydrogen molecules and one oxygen molecule make two water molecules.', '2 个氢分子和 1 个氧分子反应，生成 2 个水分子。')
    },
    ammonia: {
      types: ['NN', 'HH', 'NHHH'], needs: [1, 3, 2], demo: [4, 8], other: 'N',
      recipe: pair('One nitrogen molecule and three hydrogen molecules make two ammonia molecules.', '1 个氮分子和 3 个氢分子反应，生成 2 个氨分子。')
    }
  };
  const limitation = {
    HH: pair('Hydrogen runs short. It is the limiting reactant.', '氢气先不够配组，是限量反应物。'),
    OO: pair('Oxygen runs short. It is the limiting reactant.', '氧气先不够配组，是限量反应物。'),
    NN: pair('Nitrogen runs short. It is the limiting reactant.', '氮气先不够配组，是限量反应物。')
  };
  const elements = { H: text.hydrogen, O: text.oxygen, N: text.nitrogen };
  const state = { key: 'water', counts: [...reactions.water.demo], position: 0, playing: true, target: null, focus: null };
  const say = (en, zh) => Lab.lang === 'zh' ? zh : en;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = $('#molecules');
  const draw = ParticleChamber(canvas);
  const shown = new WeakMap();
  let inView = false, frame = 0, last = null;

  function show(node, value) {
    if (shown.get(node) === value) return;
    node.textContent = value;
    shown.set(node, value);
  }
  function ledger(reaction, counts) {
    const { needs } = reaction;
    const quotients = counts.map((count, i) => count / needs[i]);
    const groups = Math.floor(Math.min(...quotients));
    const consumed = counts.map((_, i) => groups * needs[i]);
    return { quotients, groups, consumed, left: counts.map((count, i) => count - consumed[i]), product: groups * needs[2] };
  }
  function atomTotal(types, counts, element) {
    return types.reduce((total, type, i) => total + counts[i] * [...type].filter(atom => atom === element).length, 0);
  }
  function current() {
    const reaction = reactions[state.key];
    return { reaction, end: ledger(reaction, state.counts), names: reaction.types.map(type => species[type]) };
  }
  function finishedMessage(reaction) {
    const [a, b] = state.counts;
    if (a === 0 && b === 0) return text.empty;
    const difference = a * reaction.needs[1] - b * reaction.needs[0];
    if (difference === 0) return text.balanced;
    return limitation[reaction.types[difference < 0 ? 0 : 1]];
  }
  function chamberCounts(reaction) {
    const done = Math.floor(state.position);
    const moving = state.position > done;
    return {
      done, moving,
      visible: [...state.counts.map((count, i) => count - (done + Number(moving)) * reaction.needs[i]), done * reaction.needs[2]]
    };
  }
  function presentChamber() {
    const { reaction, end, names } = current();
    const { done, moving, visible } = chamberCounts(reaction);
    const finished = done === end.groups;
    const phase = finished ? text.stopped : state.playing ? text.reacting : state.position === 0 ? text.ready : text.paused;
    const playLabel = reducedMotion.matches ? text.showStart :
      state.playing ? text.pause : finished ? text.play : state.position === 0 ? text.start : text.resume;
    show($('#phase-label'), Lab.L(phase));
    show($('#play'), Lab.L(playLabel));
    show($('#step'), Lab.L(finished && end.groups ? text.stepFrom : text.step));
    $('#step').disabled = $('#play').disabled = end.groups === 0;
    $('#finish').setAttribute('aria-disabled', String(finished && !state.focus));
    $('#play').setAttribute('aria-disabled', String(!end.groups || reducedMotion.matches && state.position === 0 && !state.focus));
    show($('#run-message'), Lab.L(finished ? (end.groups || state.counts.every(n => n === 0) ? finishedMessage(reaction) : text.noGroup) : text.initializing));
    $('.stage-window').classList.toggle('group-moving', moving);
    ['remaining-a', 'remaining-b', 'made'].forEach((id, i) => show($(`#${id}`), `${names[i].formula} × ${visible[i]}`));
    draw({ ...reaction, ...state, groups: end.groups });
  }
  function moleculeLabel(species, count) {
    return say(`${species.label.en.toLowerCase()} molecule${count === 1 ? '' : 's'}`, `${species.label.zh}分子`);
  }
  function recipeLabel(species, coefficient) {
    return pair(`${coefficient} ${species.label.en.toLowerCase()} molecule${coefficient === 1 ? '' : 's'}`, `${coefficient} 个${species.label.zh}分子`);
  }
  function buildRecipeTerm(button, type, coefficient, formula) {
    const strip = document.createElement('span');
    strip.className = 'recipe-molecules';
    strip.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < coefficient; i++) {
      const icon = document.createElement('span');
      icon.className = `molecule-icon molecule-${type}`;
      for (const element of type) {
        const atom = document.createElement('span');
        atom.dataset.atom = element;
        icon.append(atom);
      }
      strip.append(icon);
    }
    const equation = document.createElement('span');
    equation.className = 'recipe-formula';
    const count = document.createElement('b');
    count.className = 'coefficient';
    count.textContent = coefficient > 1 ? coefficient : '';
    equation.append(count, formula);
    button.replaceChildren(strip, equation);
    button.dataset.formula = formula;
  }
  function updateControls() {
    const { reaction, end, names } = current();
    $$('[data-reaction]').forEach(button => button.setAttribute('aria-pressed', button.dataset.reaction === state.key));
    ['a', 'b'].forEach((key, i) => {
      show($(`#supply-${key}-label`), `${Lab.L(names[i].label)}${say(' molecules', '分子')} · ${names[i].formula}`);
      $(`#supply-${key}`).value = state.counts[i];
      show($(`#supply-${key}-value`), state.counts[i]);
    });
    $$('[data-term]').forEach((button, i) => {
      const coefficient = reaction.needs[i];
      const formula = names[i].formula;
      if (button.dataset.formula !== formula) buildRecipeTerm(button, reaction.types[i], coefficient, formula);
      button.setAttribute('aria-label', Lab.L(recipeLabel(names[i], coefficient)));
      button.setAttribute('aria-pressed', button.dataset.term === state.focus?.term);
    });
    show($('#recipe-detail'), Lab.L(reaction.recipe));
    $$('[data-calc]').forEach(button => button.setAttribute('aria-pressed', button.dataset.calc === state.focus?.calc));
    const [a, b] = state.counts;
    const [needA, needB, make] = reaction.needs;
    const calc = state.focus?.calc;
    const wholeGroups = say(`${end.groups} ${end.groups === 1 ? 'group' : 'groups'}`, `${end.groups} 组`);
    const division = (amount, needed, i) => {
      const value = end.quotients[i];
      const exact = Number.isInteger(value * 100);
      return `${amount} ÷ ${needed} ${exact ? `= ${value}` : `≈ ${value.toFixed(2)}`}`;
    };
    show($('#groups'), calc === 'groups' ? `${division(a, needA, 0)} · ${division(b, needB, 1)} → ${wholeGroups}` : wholeGroups);
    show($('#left'), calc === 'left' ? `${a} − ${end.consumed[0]} = ${end.left[0]} ${names[0].formula} · ${b} − ${end.consumed[1]} = ${end.left[1]} ${names[1].formula}` : `${end.left[0]} ${names[0].formula} · ${end.left[1]} ${names[1].formula}`);
    show($('#result'), `${calc === 'made' ? `${end.groups} × ${make} = ` : ''}${end.product} ${names[2].formula}`);
    show($('#mix-result'), `${end.product} ${names[2].formula}`);
    const calcNotes = {
      groups: end.groups ? text.noteGroups : text.noGroup,
      left: end.left.some(Boolean) ? text.noteLeft : text.noLeft,
      made: end.product ? text.noteMade : text.noProduct
    };
    show($('#calc-note'), Lab.L(calcNotes[calc] || text.noteIdle));
    show($('#key-symbol'), reaction.other);
    $('#key-symbol').dataset.atom = reaction.other;
    show($('#key-name'), Lab.L(elements[reaction.other]));
    $('#trace-other').dataset.trace = reaction.other;
    show($('#chamber-audio'), '');
    $$('[data-trace]').forEach(button => {
      const element = button.dataset.trace;
      show(button, `${Lab.L(elements[element])} · ${element}`);
      button.setAttribute('aria-pressed', String(element === state.focus?.trace));
      const prefix = element === 'H' ? 'h' : 'x';
      show($(`#${prefix}-before`), atomTotal(reaction.types, [...state.counts, 0], element));
      show($(`#${prefix}-after`), atomTotal(reaction.types, [...end.left, end.product], element));
    });
  }
  function repaint() {
    updateControls();
    presentChamber();
  }
  function animate(now) {
    frame = 0;
    if (!state.playing || !inView || document.hidden) { last = null; return; }
    const stop = state.target ?? current().end.groups;
    if (last !== null) state.position = Math.min(stop, state.position + Math.min(now - last, 48) / 1300);
    last = now;
    if (state.position === stop) { state.playing = false; state.target = null; last = null; }
    presentChamber();
    requestFrame();
  }
  function requestFrame() {
    if (state.playing && inView && !document.hidden && !frame) frame = requestAnimationFrame(animate);
  }
  function setBatch(key, counts, play = false) {
    state.key = key;
    state.counts = [...counts];
    const { end } = current();
    state.playing = play && !reducedMotion.matches && end.groups > 0;
    state.position = state.playing ? 0 : end.groups;
    state.target = null;
    state.focus = null;
    last = null;
    repaint();
    requestFrame();
  }
  function togglePlay() {
    if (reducedMotion.matches) {
      showSnapshot(0);
      return;
    }
    if (state.playing) {
      state.playing = false;
      state.target = null;
    } else {
      if (state.position === current().end.groups) state.position = 0;
      state.playing = true;
      state.focus = null;
    }
    last = null;
    repaint();
    requestFrame();
  }
  function showSnapshot(position) {
    state.playing = false;
    state.target = null;
    state.position = position;
    state.focus = null;
    repaint();
  }
  function replayBatch() {
    setBatch(state.key, state.counts, true);
  }
  function stepGroup() {
    const { end } = current();
    const start = state.position === end.groups ? 0 : Math.floor(state.position);
    if (state.position === end.groups) state.position = 0;
    state.focus = null;
    state.target = start + 1;
    state.playing = !reducedMotion.matches;
    if (!state.playing) { state.position = state.target; state.target = null; }
    last = null;
    repaint();
    requestFrame();
  }
  function selectFocus(key, value) {
    const active = state.focus?.[key] === value;
    state.focus = active ? null : { [key]: value };
    if (key !== 'trace') {
      state.playing = false;
      state.target = null;
      state.position = value === 'a' || value === 'b' || value === 'groups' ? 0 : current().end.groups;
    }
    repaint();
  }
  function showResult() {
    showSnapshot(current().end.groups);
  }
  function speakLive(value, feedback) {
    show(feedback, '');
    const unavailable = () => show(feedback, Lab.L(text.audioUnavailable));
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      unavailable();
      return;
    }
    Lab.stopSpeech();
    const utterance = new SpeechSynthesisUtterance(value);
    const voice = Lab.voiceFor?.(Lab.lang);
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang || say('en-US', 'zh-CN');
    utterance.rate = Lab.speakRate();
    utterance.onerror = event => {
      if (!['canceled', 'interrupted'].includes(event.error)) unavailable();
    };
    const nativeSpeak = window.SpeechSynthesis?.prototype.speak;
    if (nativeSpeak) nativeSpeak.call(speechSynthesis, utterance);
    else speechSynthesis.speak(utterance);
  }
  function hearCounts() {
    const { reaction, end, names } = current();
    const { moving, visible: [a, b, p] } = chamberCounts(reaction);
    const name = (i, count) => moleculeLabel(names[i], count);
    const counts = say(
      `On the left: ${a} ${name(0, a)} and ${b} ${name(1, b)}. On the right: ${p} ${name(2, p)}.`,
      `左边有 ${a} 个${name(0, a)}和 ${b} 个${name(1, b)}。右边有 ${p} 个${name(2, p)}。`
    );
    const maximum = say(`This batch can make up to ${end.product} ${name(2, end.product)}.`, `这一批最多能生成 ${end.product} 个${name(2, end.product)}。`);
    speakLive([counts, moving ? Lab.L(text.oneMoving) : '', maximum].filter(Boolean).join(' '), $('#chamber-audio'));
  }

  function buildPlot() {
    const graph = $('#plateau-plot');
    for (const count of [0, 2, 4, 6]) {
      const rule = document.createElement('div');
      rule.className = 'plot-rule';
      rule.style.setProperty('--rule', count / 6);
      rule.innerHTML = `<b>${count}</b>`;
      graph.append(rule);
    }
    for (let i = 0; i <= 8; i++) {
      const column = document.createElement('div');
      column.className = 'plot-column';
      column.style.setProperty('--column', i);
      column.style.setProperty('--count', ledger(reactions.water, [6, i]).product / 6);
      column.innerHTML = `<div class="plot-stem"><span class="plot-mark"></span></div><b>${i}</b>`;
      graph.append(column);
    }
  }
  function comparison() {
    const amount = ['a', 'b'].map(key => Number($(`#oxygen-${key}`).value));
    return amount.map((oxygen, i) => ({ oxygen, ...ledger(reactions.water, [6, oxygen]), marker: say(i ? 'B' : 'A', i ? '二' : '一') }));
  }
  function showComparison() {
    const batches = comparison();
    const [aBatch, bBatch] = batches;
    const pattern = aBatch.oxygen === bBatch.oxygen ? text.sameMix : aBatch.product === bBatch.product ? text.onPlateau : text.rising;
    show($('#comparison-pattern'), Lab.L(pattern));
    show($('#comparison-audio'), '');
    $$('.plot-column').forEach((column, index) => {
      const chosen = batches.filter(batch => batch.oxygen === index).map(batch => batch.marker);
      column.classList.toggle('is-selected', chosen.length > 0);
      show(column.querySelector('.plot-mark'), chosen.join('·'));
    });
    ['a', 'b'].forEach((key, i) => {
      const { oxygen, product, left, marker } = batches[i];
      show($(`#oxygen-${key}-value`), oxygen);
      show($(`#run-${key}`), say(`${marker} · ${product} H₂O made · ${left[1]} O₂ left`, `第${marker}次 · 生成 ${product} 个 H₂O · 剩 ${left[1]} 个 O₂`));
    });
  }
  function hearComparison() {
    const lines = comparison().map(({ marker, oxygen, product, left }) => say(
      `Run ${marker} starts with ${oxygen} oxygen molecules. It makes ${product} water molecules and has ${left[1]} oxygen molecules left.`,
      `第${marker}次起初有 ${oxygen} 个氧分子，生成 ${product} 个水分子，还剩 ${left[1]} 个氧分子。`
    ));
    speakLive(lines.join(' '), $('#comparison-audio'));
  }

  const quiz = [
    {
      q: pair('In 2 H₂ + O₂ → 2 H₂O, how many oxygen molecules does one group use?', '在 2 H₂ + O₂ → 2 H₂O 中，每组需要几个氧分子？'),
      options: [pair('One', '1 个'), pair('Two', '2 个'), pair('Four', '4 个')], answer: 0,
      explain: pair('O₂ has an unwritten coefficient of one. The small 2 counts oxygen atoms inside that molecule.', 'O₂ 前省略的化学计量数是 1。右下角的 2 表示一个氧分子含有两个氧原子。')
    },
    {
      q: pair('Start with 6 H₂ and 5 O₂. How much water can this batch make?', '起初有 6 个 H₂ 和 5 个 O₂，最多能生成多少个水分子？'),
      options: [pair('10 molecules', '10 个'), pair('6 molecules', '6 个'), pair('3 molecules', '3 个')], answer: 1,
      explain: pair('Six H₂ cover three groups. Each group makes two H₂O, for six water molecules in all.', '6 个 H₂ 只够配成 3 组。每组生成 2 个 H₂O，共生成 6 个水分子。')
    },
    {
      q: pair('Start with 8 H₂ and 2 O₂. Which reactant limits the water made?', '起初有 8 个 H₂ 和 2 个 O₂，哪种反应物限制了水的生成量？'),
      options: [pair('Hydrogen', '氢气'), pair('Both run out together', '两种反应物恰好用完'), pair('Oxygen', '氧气')], answer: 2,
      explain: pair('Eight H₂ can supply four groups. Two O₂ can supply only two groups. Oxygen runs out first.', '8 个 H₂ 够配 4 组，2 个 O₂ 只够配 2 组。氧气先用完。')
    },
    {
      q: pair('Which mix makes water with zero leftovers?', '哪种配比能生成水，又恰好用完两种反应物？'),
      options: [pair('4 H₂ and 4 O₂', '4 个 H₂ 和 4 个 O₂'), pair('4 H₂ and 2 O₂', '4 个 H₂ 和 2 个 O₂'), pair('2 H₂ and 4 O₂', '2 个 H₂ 和 4 个 O₂')], answer: 1,
      explain: pair('A pair of H₂ goes with each O₂. Four H₂ and two O₂ fit exactly two groups.', '每 2 个 H₂ 配 1 个 O₂。4 个 H₂ 和 2 个 O₂ 刚好配成 2 个完整组。')
    },
    {
      q: pair('Six H₂ react with five O₂. Where are the ten oxygen atoms at the end?', '6 个 H₂ 与 5 个 O₂ 反应。这 10 个氧原子最后在哪里？'),
      options: [pair('All ten are in water', '10 个都在水分子里'), pair('Six are in water and four are in leftover oxygen', '6 个在水分子中，4 个在剩余的氧分子中'), pair('Only six oxygen atoms remain', '只剩下 6 个氧原子')], answer: 1,
      explain: pair('Six H₂O hold six oxygen atoms. Two leftover O₂ hold four more. All ten are accounted for.', '6 个 H₂O 含有 6 个氧原子，剩下的 2 个 O₂ 含有 4 个。合起来仍是 10 个。')
    },
    {
      q: pair('With six H₂ fixed, O₂ goes from three to six. Why does water output stay at six?', 'H₂ 固定为 6 个，O₂ 从 3 个增到 6 个，为什么水仍只生成 6 个？'),
      options: [pair('Extra oxygen becomes hydrogen', '后来加入的氧变成了氢'), pair('Oxygen disappears when it is added', '后来加入的氧消失了'), pair('There is no hydrogen for another group', '没有氢分子可再配一组')], answer: 2,
      explain: pair('Three groups use all six H₂. Extra O₂ stays in the chamber as leftover oxygen.', '3 组反应已经用完 6 个 H₂。多出的 O₂ 以氧分子的形式留在舱内。')
    },
    {
      q: pair('For N₂ + 3 H₂ → 2 NH₃, start with 4 N₂ and 8 H₂. What remains?', '按 N₂ + 3 H₂ → 2 NH₃，起初有 4 个 N₂ 和 8 个 H₂。反应后还剩什么？'),
      options: [pair('2 N₂ and 2 H₂', '2 个 N₂ 和 2 个 H₂'), pair('2 N₂ and no H₂', '2 个 N₂，H₂ 用完'), pair('No N₂ and 2 H₂', 'N₂ 用完，剩 2 个 H₂')], answer: 0,
      explain: pair('Two groups use two N₂ and six H₂. That leaves two of each. Another group would need three H₂.', '2 组用掉 2 个 N₂ 和 6 个 H₂，因此各剩 2 个。下一组需要 3 个 H₂，氢气不够了。')
    },
    {
      q: pair('Which amounts in moles match the water equation exactly?', '哪一组摩尔数恰好符合生成水的化学方程式？'),
      options: [pair('1 mol H₂ and 2 mol O₂', '1 摩尔 H₂ 和 2 摩尔 O₂'), pair('1 mol of each reactant', '两种反应物各 1 摩尔'), pair('4 mol H₂ and 2 mol O₂', '4 摩尔 H₂ 和 2 摩尔 O₂')], answer: 2,
      explain: pair('The mole ratio is two to one. Doubling both amounts gives four to two, so the ratio still fits.', '摩尔数之比是 2 比 1。两边同时翻倍，变成 4 比 2，比例仍相同。')
    }
  ];

  const rows = items => items.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  function quizText() {
    const replace = (item, fields) => Object.fromEntries(['en', 'zh'].map(lang => {
      let value = item[lang];
      for (const [key, count] of Object.entries(fields)) value = value.replace(`{${key}}`, count);
      return [lang, value];
    }));
    return [
      Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
      ...quiz.flatMap((q, i) => {
        const correct = q.options[q.answer];
        return [
          q.q, ...q.options, q.explain,
          pair(Lab.UI.wrong.en + correct.en, Lab.UI.wrong.zh + correct.zh),
          replace(Lab.UI.q, { n: i + 1, t: quiz.length })
        ];
      }),
      ...Array.from({ length: quiz.length + 1 }, (_, s) => replace(Lab.UI.done, { s, t: quiz.length }))
    ];
  }

  Lab.ready(() => {
    const curriculum = pair('PEP Grade 9 Chemistry · Equations and conservation of mass', '人教版九年级上册 · 化学方程式与质量守恒');
    const footerUnit = $('.lab-footer > p');
    if (footerUnit) {
      footerUnit.textContent = curriculum.en;
      footerUnit.dataset.zh = curriculum.zh;
    }
    const template = document.createElement('template');
    const initialText = $$('.ledger-hero [data-zh], .ledger-hero [data-zh-html], .particle-lesson [data-zh], .particle-lesson [data-zh-html]').map(el => {
      if (el.dataset.zh != null) return pair(el.textContent.trim(), el.dataset.zh);
      template.innerHTML = el.dataset.zhHtml;
      return pair(el.textContent.trim(), template.content.textContent.trim());
    });
    const title = pair('Which Ingredient Runs Out First?', '哪种反应物先用完？');
    const photo = $('.field-photo img');
    const alt = pair(photo.alt, photo.dataset.altZh);
    const fixed = [
      ...initialText, curriculum, title, alt,
      ...$$('[data-nav]').map(el => pair(el.dataset.nav, el.dataset.navZh)),
      ...Object.values(text), ...Object.values(limitation),
      ...Object.values(reactions).flatMap(reaction => [reaction.recipe, ...reaction.types.map((type, i) => recipeLabel(species[type], reaction.needs[i]))]),
      ...Object.values(species).map(item => pair(`${item.label.en} molecules · ${item.formula}`, `${item.label.zh}分子 · ${item.formula}`)),
      ...Object.entries(elements).map(([symbol, label]) => pair(`${label.en} · ${symbol}`, `${label.zh} · ${symbol}`))
    ];
    Lab.readAll(() => rows(fixed));
    if (Lab.collectAll) Lab.registerPool(rows(quizText()));
    const quizHost = $('#ledger-quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length, pool: quiz });
    const question = $('.qtext');
    question.tabIndex = -1;
    $('.feedback').id = 'quiz-feedback';
    $('.feedback').classList.add('job');
    $('.explain').id = 'quiz-explain';
    $('.qnext').setAttribute('aria-describedby', 'quiz-feedback quiz-explain');
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) $('.qnext').focus();
      if (event.target.closest('.qnext')) question.focus();
    });
    const phet = $('#phet-sim');
    const phetEnglish = phet.href;
    buildPlot();
    Lab.onLang(() => {
      document.title = `${Lab.L(text.title)} · ${Lab.L(Lab.UI.home)}`;
      photo.alt = Lab.L(alt);
      phet.href = say(phetEnglish, phetEnglish.replace('_en.html', '_zh_CN.html'));
      $('.atom-key').setAttribute('aria-label', Lab.L(text.atomKey));
      for (const [selector, label] of [['.lab-voice', text.voice], ['.lab-theme', Lab.UI.theme]]) {
        const button = $(selector);
        if (!button) continue;
        button.title = Lab.L(label);
        button.setAttribute('aria-label', button.title);
      }
      $('.lab-vpanel')?.remove();
      repaint();
      showComparison();
    });
    $$('[data-reaction]').forEach(button => button.addEventListener('click', () => {
      const key = button.dataset.reaction;
      if (key !== state.key) setBatch(key, reactions[key].demo, true);
    }));
    ['a', 'b'].forEach((key, i) => $(`#supply-${key}`).addEventListener('input', event => {
      const counts = [...state.counts];
      counts[i] = Number(event.target.value);
      setBatch(state.key, counts);
    }));
    ['term', 'calc', 'trace'].forEach(key => $$(`[data-${key}]`).forEach(button => {
      button.addEventListener('click', () => selectFocus(key, button.dataset[key]));
    }));
    $('#play').addEventListener('click', togglePlay);
    $('#step').addEventListener('click', stepGroup);
    $('#finish').addEventListener('click', showResult);
    $('#listen').addEventListener('click', hearCounts);
    $('#exact').addEventListener('click', () => setBatch(state.key, reactions[state.key].needs.slice(0, 2).map(n => n * 3)));
    $('#play-mix').addEventListener('click', replayBatch);
    $$('[data-load-reaction]').forEach(link => link.addEventListener('click', () => {
      const key = link.dataset.loadReaction;
      setBatch(key, reactions[key].demo, true);
    }));
    ['a', 'b'].forEach(key => $(`#oxygen-${key}`).addEventListener('input', showComparison));
    $('#listen-comparison').addEventListener('click', hearComparison);
    document.addEventListener('visibilitychange', () => { last = null; requestFrame(); });
    if (reducedMotion.matches) showResult();
    reducedMotion.addEventListener('change', event => {
      if (event.matches) showResult();
      else repaint();
    });
    new ResizeObserver(presentChamber).observe(canvas);
    const chamberObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      last = null;
      requestFrame();
    }, { threshold: .08 });
    chamberObserver.observe(canvas);
    const plot = $('#plateau-plot');
    const plotObserver = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      plot.classList.add('plot-reveal');
      plotObserver.disconnect();
    }, { threshold: .4 });
    plotObserver.observe(plot);
  });
})();
