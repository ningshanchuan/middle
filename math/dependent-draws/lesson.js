(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const lessonTitle = pair('Draw Twice From the Same Bag', '同一个袋子抽两次：放回与不放回');
  const words = {
    bagA: pair('Bag A', '袋 A'), bagB: pair('Bag B', '袋 B'),
    replace: pair('With replacement', '放回抽样'), keep: pair('Without replacement', '不放回抽样'),
    returnFirst: pair('Return first bead', '放回第一颗珠子'),
    first: pair('Draw 1', '第 1 次'), second: pair('Draw 2', '第 2 次'),
    gold: pair('Gold', '金珠'), teal: pair('Teal', '青珠'),
    plusGold: pair('Add one gold bead', '加一颗金珠'), minusGold: pair('Remove one gold bead', '减一颗金珠'),
    plusTeal: pair('Add one teal bead', '加一颗青珠'), minusTeal: pair('Remove one teal bead', '减一颗青珠'),
    mixGroup: pair('Add or remove beads', '增减珠子'),
    pathGroup: pair('Ordered paths', '按顺序排列的路径'),
    eventGroup: pair('Event to highlight', '高亮的事件'),
    eventSame: pair('Same color', '同色'), eventDifferent: pair('Different colors', '异色'),
    eventPath: pair('Selected path', '所选路径'),
    inspected: pair('Selected path', '所选路径'), after: pair('In the bag before draw 2', '第 2 次抽取前，袋内还有'),
    unavailable: pair('This first draw cannot happen.', '第一次无法抽到这种颜色。'),
    exact: pair('Exact chance', '理论概率'), observed: pair('Observed frequency', '试验频率'),
    noTrials: pair('No trials yet', '还没有试验记录'), trialCount: pair('Trials', '试验次数'),
    latest: pair('Random draw', '随机抽取'),
    gridFocus: pair('Dots mark the event. Outlines mark the selected path.', '圆点标出所选事件，边框标出所选路径。'),
    empty: pair('No beads of this color are left.', '袋中已没有这种颜色的珠子。'),
    full: pair('This bag already has six beads of this color.', '袋中已有 6 颗这种颜色的珠子。'),
    minimum: pair('Keep at least two beads in the bag.', '每袋至少要留两颗珠子。'),
    returned: pair('The first bead went back.', '第一颗珠子放回袋里。'),
    held: pair('The first bead stayed out.', '第一颗珠子留在袋外。'),
    pause: pair('Pause demo', '暂停演示'), resume: pair('Play demo', '播放演示'),
    drop: pair('Drop the bead over either bag.', '把珠子拖到任一袋子上再松手。'),
    canceled: pair('The bead mix is unchanged.', '袋里的珠子没有变化。'),
    reset: pair('Both bags are back to three gold and two teal.', '两袋都恢复为三颗金珠、两颗青珠。'),
    synced: pair('Bag B now matches Bag A.', '袋 B 的配比已与袋 A 相同。'),
    crates: pair('Crates in the shipment', '待检货箱'),
    crateStart: pair('Five crates are in the shipment. A random first pick gives each crate a 1/5 chance.', '这批货有 5 箱。随机选第一箱时，每箱被选中的概率是 1/5。'),
    crateOne: pair('Four crates remain. A random second pick gives each remaining crate a 1/4 chance.', '还剩 4 箱。随机选第二箱时，余下每箱被选中的概率是 1/4。'),
    crateDone: pair('Two different crates are on the table. Three remain in the shipment.', '检验台上有两箱不同的货，待检货物还有 3 箱。')
  };
  const colors = ['gold', 'teal'];
  const paths = [
    { first: 0, second: 0, name: pair('Gold then gold', '先金后金') },
    { first: 0, second: 1, name: pair('Gold then teal', '先金后青') },
    { first: 1, second: 0, name: pair('Teal then gold', '先青后金') },
    { first: 1, second: 1, name: pair('Teal then teal', '先青后青') }
  ];
  const events = {
    same: { name: words.eventSame, includes: path => path.first === path.second },
    different: { name: words.eventDifferent, includes: path => path.first !== path.second },
    path: { name: words.eventPath, includes: path => path === selected }
  };
  const makeBag = (replace) => ({ counts: [3, 2], replace, tallies: [0, 0, 0, 0], random: null });
  const bags = [makeBag(true), makeBag(false)];
  const bagNames = [words.bagA, words.bagB];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let selected = paths[0];
  let eventKey = 'same';
  let drag = null;
  let ignoreSupplyClick = null;
  let editMessage = null;
  let pathAnnounced = false;
  let trialAnnounced = false;
  let trialTouched = false;
  let demoVisible = false;
  let demoEnabled = true;
  let demoTimer;
  const sample = [];

  const total = counts => counts[0] + counts[1];
  const fraction = (a, b) => `${a}/${b}`;
  const formatters = [0, 1].map(digits => Object.fromEntries(['en', 'zh'].map(lang => [lang, new Intl.NumberFormat(lang, { style: 'percent', maximumFractionDigits: digits })])));
  const percent = (value, digits = 1) => formatters[digits][Lab.lang].format(value);
  const rule = bag => bag.replace ? words.replace : words.keep;
  const displayedPath = bag => bag.random === null ? selected : paths[bag.random];
  const pathLabel = (label, path) => `${L(label)} · ${L(path.name)}`;
  const eventLabel = () => eventKey === 'path' ? pathLabel(words.eventPath, selected) : L(events[eventKey].name);
  const crateName = (id, lang = Lab.lang) => lang === 'zh' ? `${id} 号箱` : `Crate ${id}`;
  const bead = color => `<span class="dds-bead ${colors[color]}" aria-hidden="true"></span>`;
  const beadPair = path => `${bead(path.first)}<span class="dds-pair-arrow" aria-hidden="true">→</span>${bead(path.second)}`;

  function afterFirst(bag, first) {
    const counts = [...bag.counts];
    if (!bag.replace && counts[first]) counts[first]--;
    return counts;
  }

  function calculate(bag, path) {
    const next = afterFirst(bag, path.first);
    return {
      start: total(bag.counts),
      left: total(bag.counts) - Number(!bag.replace),
      first: bag.counts[path.first],
      second: next[path.second],
      next
    };
  }

  function eventExact(bag) {
    const start = total(bag.counts);
    const matches = paths.filter(events[eventKey].includes).map(path => {
      const outcome = calculate(bag, path);
      return outcome.first * outcome.second;
    });
    return { matches, possible: start * (start - Number(!bag.replace)) };
  }

  function randomPath(bag) {
    const pickColor = counts => Math.random() * total(counts) < counts[0] ? 0 : 1;
    const first = pickColor(bag.counts);
    const second = pickColor(afterFirst(bag, first));
    return first * 2 + second;
  }

  const junctions = [99, 261];
  const ends = [43, 132, 228, 317];
  const firstCurve = x => `M180 5 C180 33 ${x} 30 ${x} 64`;
  const secondCurve = (from, to) => `M${from} 64 C${from} 104 ${to} 98 ${to} 135`;
  const pocket = i => junctions[i] + (i ? 39 : -39);
  const leaveCurve = i => `Q${junctions[i]} 50 ${pocket(i)} 49`;
  const rail = (d, color) => `<g class="dds-rail ${colors[color]}"><path class="dds-glass" d="${d}"/><path class="dds-flow" d="${d}"/></g>`;

  function treeMarkup(index) {
    const branch1 = junctions.map((x, color) => rail(firstCurve(x), color)).join('');
    const branch2 = paths.map((path, i) => rail(secondCurve(junctions[path.first], ends[i]), path.second)).join('');
    const terminals = ends.map(x => `<circle class="dds-terminal" cx="${x}" cy="135" r="9"/>`).join('');
    return `<article class="dds-lane" data-lane="${index}">
      <div class="dds-lane-head"><h3 data-copy="bag${index ? 'B' : 'A'}"></h3><p class="dds-rule"></p></div>
      <p class="dds-mix-count"></p>
      <div class="dds-well"><div class="dds-bag" aria-hidden="true"></div></div>
      <p class="dds-tree-guide"><span data-copy="first"></span><span data-copy="second"></span></p>
      <div class="dds-tree">
        <svg viewBox="0 0 360 146" aria-hidden="true" focusable="false">
          <defs>
            <radialGradient id="dds-gold-${index}" cx="34%" cy="22%" r="74%"><stop stop-color="#fff1bf"/><stop offset=".38" stop-color="#ffc06d"/><stop offset="1" stop-color="#d26b31"/></radialGradient>
            <radialGradient id="dds-teal-${index}" cx="34%" cy="22%" r="74%"><stop stop-color="#e0fff7"/><stop offset=".38" stop-color="#7cf2d7"/><stop offset="1" stop-color="#159a92"/></radialGradient>
          </defs>
          ${branch1}${branch2}${terminals}
          <circle class="dds-junction" cx="180" cy="5" r="5"/>
          ${junctions.map(x => `<circle class="dds-junction" cx="${x}" cy="64" r="6"/>`).join('')}
          ${junctions.map((x, i) => `<g class="dds-pocket" hidden><path d="M${x} 64 ${leaveCurve(i)}"/><circle cx="${pocket(i)}" cy="49" r="13"/></g>`).join('')}
          <g class="dds-runners"></g>
        </svg>
        <div class="dds-leaves">${paths.map(path => `<div><span class="dds-leaf-beads" aria-hidden="true">${beadPair(path)}</span><span class="dds-leaf-chance" role="img"></span></div>`).join('')}</div>
      </div>
      <div class="dds-lane-info">
        <div class="dds-lane-actions">
          <button type="button" class="dds-button dds-switch" data-copy="returnFirst"></button>
        </div>
        <p class="dds-inspect"></p>
        <p class="dds-bead-action"></p>
        <p class="dds-after"></p>
        <p class="dds-calculation"></p>
      </div>
    </article>`;
  }

  function setRail(group, share, active) {
    group.classList.toggle('active', active);
    group.classList.toggle('impossible', share === 0);
    group.style.setProperty('--weight', String(2 + share * 13));
  }

  function renderTree(index) {
    const bag = bags[index];
    const node = $(`[data-lane="${index}"]`);
    const start = total(bag.counts);
    const displayed = displayedPath(bag);
    const outcome = calculate(bag, displayed);
    $('.dds-rule', node).textContent = L(rule(bag));
    $('.dds-mix-count', node).textContent = mixText(bag.counts);
    const bagMarkup = bag.counts.map((count, color) => bead(color).repeat(count)).join('');
    const well = $('.dds-bag', node);
    if (well.innerHTML !== bagMarkup) well.innerHTML = bagMarkup;
    const rails = $$('.dds-rail', node);
    colors.forEach((_, color) => setRail(rails[color], bag.counts[color] / start, displayed.first === color));
    $$('.dds-pocket', node).forEach((holder, color) => holder.toggleAttribute('hidden', bag.replace || !outcome.first || displayed.first !== color));
    paths.forEach((path, i) => {
      const data = calculate(bag, path);
      setRail(rails[i + 2], data.first ? data.second / data.left : 0, displayed === path);
    });
    $$('.dds-leaves > div', node).forEach((leaf, i) => {
      const data = calculate(bag, paths[i]);
      const chance = percent(data.first * data.second / (data.start * data.left), 0);
      leaf.classList.toggle('active', paths[i] === displayed);
      leaf.classList.toggle('out', data.first * data.second === 0);
      $('.dds-leaf-chance', leaf).textContent = chance;
      $('.dds-leaf-chance', leaf).setAttribute('aria-label', `${L(paths[i].name)} · ${chance}`);
    });
    const button = $('.dds-switch', node);
    button.setAttribute('aria-pressed', String(bag.replace));
    button.setAttribute('aria-label', `${L(bagNames[index])} · ${L(words.returnFirst)}`);
    $('.dds-inspect', node).textContent = pathLabel(bag.random === null ? words.inspected : words.latest, displayed);
    const action = $('.dds-bead-action', node);
    action.hidden = !outcome.first;
    action.textContent = L(bag.replace ? words.returned : words.held);
    const remaining = $('.dds-after', node);
    remaining.textContent = outcome.first ? `${L(words.after)} · ${mixText(outcome.next)}` : L(words.unavailable);
    $('.dds-calculation', node).textContent = formulaText(outcome);
  }

  function mixText(counts) {
    return Lab.lang === 'zh' ? `${counts[0]} 金 · ${counts[1]} 青` : `${counts[0]} gold · ${counts[1]} teal`;
  }

  function formulaText(outcome) {
    const { first, start, second, left } = outcome;
    return first ? `${fraction(first, start)} × ${fraction(second, left)} = ${fraction(first * second, start * left)}` : `0/${start} → 0`;
  }

  function narrator(index) {
    const bag = bags[index];
    const path = displayedPath(bag);
    const outcome = calculate(bag, path);
    const action = bag.replace ? words.returned : words.held;
    const detail = outcome.first ? `${L(action)} ${L(words.after)} · ${mixText(outcome.next)}` : L(words.unavailable);
    const { first, start, second, left } = outcome;
    const product = Lab.lang === 'zh'
      ? `${start} 分之 ${first} 乘以 ${left} 分之 ${second}，等于 ${start * left} 分之 ${first * second}。`
      : `${first} out of ${start} times ${second} out of ${left} equals ${first * second} out of ${start * left}.`;
    const stop = Lab.lang === 'zh' ? '。' : '. ';
    return [L(bagNames[index]), L(rule(bag)), L(path.name)].join(stop) + stop + detail + (first ? stop + product : '');
  }

  const currentNarration = () => bags.map((_, i) => narrator(i)).join(' ');

  function gridMarkup(index) {
    return `<figure class="dds-grid-card" data-grid="${index}">
      <h3 data-copy="bag${index ? 'B' : 'A'}"></h3><p class="dds-grid-rule"></p>
      <div class="dds-grid-top" data-copy="second"></div>
      <div class="dds-grid-layout"><span class="dds-grid-first" data-copy="first"></span><div class="dds-grid" aria-hidden="true"></div></div>
      <figcaption><div class="dds-grid-product"></div><p class="dds-grid-note" data-copy="gridFocus"></p></figcaption>
    </figure>`;
  }

  function renderGrid(index) {
    const bag = bags[index];
    const node = $(`[data-grid="${index}"]`);
    const units = bag.counts.flatMap((count, color) => Array(count).fill(color));
    const grid = $('.dds-grid', node);
    grid.style.setProperty('--columns', String(units.length + 1));
    const columnHeads = units.map(bead).join('');
    const cells = units.map((first, row) => bead(first) + units.map((second, column) => {
      const path = paths[first * 2 + second];
      const locked = !bag.replace && row === column;
      const inEvent = !locked && events[eventKey].includes(path);
      const isSelected = !locked && selected === path;
      return `<span class="dds-tile${locked ? ' locked' : ''}${inEvent ? ' match' : ''}${isSelected ? ' selected' : ''}"${inEvent ? ` data-kind="${first === second ? colors[first] : 'mixed'}"` : ''}></span>`;
    }).join('')).join('');
    grid.innerHTML = `<span></span>${columnHeads}${cells}`;
    const { matches, possible } = eventExact(bag);
    const hits = matches.reduce((sum, count) => sum + count, 0);
    $('.dds-grid-rule', node).textContent = L(rule(bag));
    const product = $('.dds-grid-product', node);
    product.innerHTML = `<p>${eventLabel()}</p><p class="dds-answer">${matches.length > 1 ? `(${matches.join(' + ')}) / ${possible} = ` : ''}${fraction(hits, possible)} <small>· ${percent(hits / possible)}</small></p>`;
  }

  function trialMarkup(index) {
    return `<article class="dds-trial-card" data-trial="${index}">
      <h3 data-copy="bag${index ? 'B' : 'A'}"></h3><p class="dds-trial-rule"></p>
      <p class="dds-trial-event"></p>
      <div class="dds-meter" aria-hidden="true"><div></div><i></i></div>
      <p class="dds-trial-exact" data-read-live></p><p class="dds-observed" data-read-live></p><p class="dds-trial-count" data-read-live></p>
    </article>`;
  }

  function renderTrial(index) {
    const bag = bags[index];
    const node = $(`[data-trial="${index}"]`);
    const { matches, possible } = eventExact(bag);
    const exact = matches.reduce((sum, count) => sum + count, 0) / possible;
    const n = bag.tallies.reduce((sum, count) => sum + count, 0);
    const hits = bag.tallies.reduce((sum, count, i) => sum + (events[eventKey].includes(paths[i]) ? count : 0), 0);
    $('.dds-trial-rule', node).textContent = L(rule(bag));
    $('.dds-trial-event', node).textContent = eventLabel();
    const meter = $('.dds-meter', node);
    meter.style.setProperty('--exact', `${100 * exact}%`);
    meter.style.setProperty('--observed', String(n ? hits / n : 0));
    $('.dds-trial-exact', node).textContent = `${L(words.exact)} · ${percent(exact)}`;
    $('.dds-observed', node).textContent = n ? `${L(words.observed)} · ${fraction(hits, n)} · ${percent(hits / n)}` : L(words.noTrials);
    $('.dds-trial-count', node).textContent = `${L(words.trialCount)} · ${n.toLocaleString(Lab.lang)}`;
  }

  function render() {
    bags.forEach((_, index) => {
      renderTree(index);
      renderGrid(index);
      renderTrial(index);
    });
    $$('#dds-paths button').forEach((button, i) => button.setAttribute('aria-pressed', String(selected === paths[i])));
    $$('[data-event]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.event === eventKey)));
    $('#dds-target-wrap').hidden = $('#dds-link').checked;
  }

  const svgNS = 'http://www.w3.org/2000/svg';

  function rollingBead(index, color, route, start, duration, persist = false) {
    const node = document.createElementNS(svgNS, 'g');
    node.classList.add('dds-runner');
    node.innerHTML = `<circle r="11" fill="url(#dds-${colors[color]}-${index})" stroke="#fff" stroke-opacity=".65"/>
      ${color ? '<circle r="3.5" fill="none" stroke="#094743" stroke-width="1.5"/>' : '<path d="M0 -4 L4 0 L0 4 L-4 0 Z" fill="#683210"/>'}
      <animateMotion path="${route}" begin="indefinite" dur="${duration}ms" fill="freeze"
        calcMode="spline" keyPoints="0;1" keyTimes="0;1" keySplines=".38 0 .36 1"/>`;
    $(`[data-lane="${index}"] .dds-runners`).append(node);
    setTimeout(() => {
      if (!node.isConnected || reduced.matches) return;
      $('animateMotion', node).beginElement();
      node.classList.add('running');
    }, start);
    setTimeout(() => node.remove(), start + duration + (persist ? 1050 : 180));
  }

  function trace(index, path) {
    const bag = bags[index];
    const node = $(`[data-lane="${index}"]`);
    $('.dds-runners', node).replaceChildren();
    const data = calculate(bag, path);
    if (!data.first || reduced.matches) return;
    const x = junctions[path.first];
    const upper = firstCurve(x);
    const upperReturn = `C${x} 30 180 33 180 5`;
    const leave = leaveCurve(path.first);
    rollingBead(index, path.first, `${upper} ${bag.replace ? upperReturn : leave}`, 0, 950, !bag.replace);
    if (data.second) rollingBead(index, path.second, secondCurve(x, ends[path.first * 2 + path.second]), 960, 600, true);
  }

  function announceTrials() {
    trialAnnounced = true;
    $('#dds-trial-status').textContent = bags.map((_, i) => `${L(bagNames[i])} · ${$(`[data-trial="${i}"] .dds-observed`).textContent}`).join(' / ');
  }

  function announcePaths() {
    pathAnnounced = true;
    $('#dds-path-status').textContent = bags.map((_, i) => narrator(i)).join(' / ');
  }

  function addTrials(howMany, animate, announce = true) {
    bags.forEach((bag, index) => {
      for (let i = 0; i < howMany; i++) {
        const result = randomPath(bag);
        bag.tallies[result]++;
        if (animate) bag.random = result;
      }
      renderTree(index);
      renderTrial(index);
      if (animate) trace(index, displayedPath(bag));
    });
    if (animate) {
      announcePaths();
      scheduleDemo();
    }
    else if (announce) announceTrials();
  }

  function clearBag(index) {
    bags[index].tallies.fill(0);
    bags[index].random = null;
    $(`[data-lane="${index}"] .dds-runners`).replaceChildren();
  }

  function noteEdit(message) {
    editMessage = message;
    $('#dds-edit-status').textContent = message ? message() : '';
  }

  function editBag(index, color, delta) {
    const counts = [...bags[index].counts];
    const newCount = counts[color] + delta;
    const warning = newCount > 6 ? words.full : newCount < 0 ? words.empty : total(counts) + delta < 2 ? words.minimum : null;
    if (warning) {
      noteEdit(() => L(warning));
      return;
    }
    counts[color] = newCount;
    const targets = $('#dds-link').checked ? [0, 1] : [index];
    targets.forEach(i => { bags[i].counts = [...counts]; clearBag(i); });
    render();
    noteEdit(() => `${targets.map(i => L(bagNames[i])).join(' · ')} · ${mixText(counts)}`);
    if (pathAnnounced) announcePaths();
    if (trialAnnounced) announceTrials();
  }

  function resetSetup() {
    bags.forEach((_, index) => { Object.assign(bags[index], makeBag(index === 0)); clearBag(index); });
    selected = paths[0];
    eventKey = 'same';
    $('#dds-link').checked = true;
    $('#dds-target').value = '0';
    noteEdit(() => L(words.reset));
    pathAnnounced = false;
    trialAnnounced = false;
    $('#dds-path-status').textContent = '';
    $('#dds-trial-status').textContent = '';
    render();
  }

  function followPath(path) {
    selected = path;
    bags.forEach(bag => { bag.random = null; });
    render();
    bags.forEach((_, i) => trace(i, path));
    scheduleDemo();
    announcePaths();
    if (eventKey === 'path' && trialAnnounced) announceTrials();
  }

  function renderMotionControl() {
    const button = $('#dds-motion');
    button.hidden = reduced.matches;
    button.textContent = L(demoEnabled ? words.pause : words.resume);
  }

  function scheduleDemo(immediate = false) {
    clearTimeout(demoTimer);
    if (!demoVisible || !demoEnabled || reduced.matches || document.hidden) return;
    demoTimer = setTimeout(() => {
      bags.forEach((bag, i) => trace(i, displayedPath(bag)));
      scheduleDemo();
    }, immediate ? 80 : 4500);
  }

  function initShowpieces() {
    const startTrials = () => {
      if (!trialTouched && bags.every(bag => bag.tallies.every(n => n === 0))) addTrials(10, false, false);
    };
    if ('IntersectionObserver' in window) {
      const hero = new IntersectionObserver(([entry]) => {
        demoVisible = entry.isIntersecting;
        scheduleDemo(demoVisible);
        if (!demoVisible) $$('.dds-runners').forEach(runners => runners.replaceChildren());
      });
      hero.observe($('#dds-trees'));
      const trials = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        trials.disconnect();
        startTrials();
      }, { threshold: 0.2 });
      trials.observe($('#dds-trials'));
      const grids = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        grids.disconnect();
        $$('.dds-grid').forEach(grid => grid.classList.add('reveal'));
      }, { threshold: 0.2 });
      grids.observe($('#dds-grids'));
    } else {
      demoVisible = true;
      scheduleDemo(true);
      startTrials();
    }
    $('#dds-motion').addEventListener('click', () => {
      demoEnabled = !demoEnabled;
      renderMotionControl();
      if (!demoEnabled) $$('.dds-runners').forEach(runners => runners.replaceChildren());
      scheduleDemo(demoEnabled);
    });
    document.addEventListener('visibilitychange', () => scheduleDemo());
    reduced.addEventListener('change', () => {
      renderMotionControl();
      $$('.dds-runners').forEach(runners => runners.replaceChildren());
      scheduleDemo(!reduced.matches);
    });
  }

  function initDrag(button) {
    button.addEventListener('pointerdown', e => {
      if (drag || !e.isPrimary || e.button !== 0) return;
      drag = { id: e.pointerId, button, x: e.clientX, y: e.clientY, color: +button.dataset.edit, ghost: null };
      button.setPointerCapture(e.pointerId);
    });
    button.addEventListener('pointermove', e => {
      if (drag?.id !== e.pointerId) return;
      if (!drag.ghost && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 7) {
        drag.ghost = document.createElement('div');
        drag.ghost.className = 'dds-ghost';
        drag.ghost.innerHTML = bead(drag.color);
        document.body.append(drag.ghost);
        $('#dds-stage').classList.add('dragging');
      }
      if (drag.ghost) {
        drag.ghost.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
        const target = document.elementFromPoint(e.clientX, e.clientY)?.closest('.dds-lane');
        $$('.dds-lane').forEach(node => node.classList.toggle('drop-hover', node === target));
      }
    });
    const endDrag = e => {
      if (drag?.id !== e.pointerId || drag.button !== button) return;
      if (drag.ghost) {
        const target = document.elementFromPoint(e.clientX, e.clientY)?.closest('.dds-lane');
        if (e.type === 'pointerup' && target) {
          $('#dds-target').value = target.dataset.lane;
          editBag(+target.dataset.lane, drag.color, 1);
        } else noteEdit(() => L(e.type === 'pointerup' ? words.drop : words.canceled));
        drag.ghost.remove();
        $('#dds-stage').classList.remove('dragging');
        $$('.dds-lane').forEach(node => node.classList.remove('drop-hover'));
        ignoreSupplyClick = button;
        setTimeout(() => { if (ignoreSupplyClick === button) ignoreSupplyClick = null; }, 0);
      }
      drag = null;
    };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => button.addEventListener(type, endDrag));
  }

  function renderSample() {
    const status = [words.crateStart, words.crateOne, words.crateDone][sample.length];
    $$('#dds-crates button').forEach((button, index) => {
      const id = index + 1;
      const order = sample.indexOf(id) + 1;
      button.classList.toggle('picked', order > 0);
      button.setAttribute('aria-disabled', String(order > 0 || sample.length === 2));
      const prefix = order ? L(order === 1 ? words.first : words.second) : '';
      button.setAttribute('aria-label', [crateName(id), prefix].filter(Boolean).join(' · '));
      $('.dds-crate-order', button).textContent = prefix;
    });
    const picked = sample.map(id => crateName(id)).join(' → ');
    $('#dds-crate-status').textContent = [picked, L(status)].filter(Boolean).join(' · ');
  }

  function initSample() {
    const group = $('#dds-crates');
    group.innerHTML = Array.from({ length: 5 }, (_, i) => `<button type="button" class="dds-button dds-crate"><span aria-hidden="true">${i + 1}</span><span class="dds-crate-order" aria-hidden="true"></span></button>`).join('');
    $$('button', group).forEach((button, i) => button.addEventListener('click', () => {
      if (button.getAttribute('aria-disabled') === 'true') return;
      sample.push(i + 1);
      renderSample();
    }));
    $('#dds-crate-reset').addEventListener('click', () => { sample.length = 0; renderSample(); });
  }

  function updatePreviewTitle() {
    // Upcoming topics have no lesson title in the shared breadcrumb until publication.
    if (Lab.topic) return;
    document.title = `${L(lessonTitle)} · ${L(Lab.UI.home)}`;
    const crumb = $('.lab-nav .crumb');
    if (!crumb) return;
    let title = $('.t', crumb);
    if (!title) {
      title = document.createElement('span');
      title.className = 't';
      crumb.append(title);
    }
    title.textContent = `/ ${L(lessonTitle)}`;
  }

  const quiz = [
    {
      q: pair('A tree path says teal → gold. What happened?', '路径是“青→金”。两次分别抽到了什么？'),
      options: [pair('Teal first, then gold', '先青后金'), pair('Gold first, then teal', '先金后青'), pair('Two teal beads', '两次都是青珠'), pair('Either order is possible on this path', '这条路径上两种顺序都有可能')],
      answer: 0, explain: pair('Read the path in draw order. Teal then gold and gold then teal are two different outcomes.', '按抽取顺序读路径。先青后金与先金后青，是两种不同的结果。')
    },
    {
      q: pair('A bag starts with 3 gold and 2 teal beads. You draw gold and keep it out. What is the chance of gold next?', '袋里起初有 3 颗金珠和 2 颗青珠。抽出一颗金珠后不放回。下一次抽到金珠的概率是多少？'),
      options: ['3/5', '3/4', '2/4', '2/5'],
      answer: 2, explain: pair('Two gold beads remain, and there are four beads in all. Both numbers change.', '还剩 2 颗金珠，袋里一共只剩 4 颗。分子、分母都要变。')
    },
    {
      q: pair('Start with 3 gold and 2 teal. The first bead is teal. You return it and mix. What is the chance of gold next?', '袋里起初有 3 颗金珠和 2 颗青珠。第一颗抽到青珠，放回后混匀。下一次抽到金珠的概率是多少？'),
      options: ['2/4', '3/4', '2/5', '3/5'],
      answer: 3, explain: pair('Returning the teal bead restores the original bag. Three of its five beads are gold.', '把青珠放回去，袋里的珠子就恢复到原来的配比。5 颗里有 3 颗金珠。')
    },
    {
      q: pair('There are 3 gold and 2 teal beads. Which expression gives gold twice without replacement?', '袋里有 3 颗金珠、2 颗青珠。不放回抽取，两次都是金珠的概率用哪个算式求？'),
      options: ['3/5 × 3/5', '3/5 × 2/4', '3/5 × 3/4', '3/5 + 2/4'],
      answer: 1, explain: pair('Multiply along the path. The first draw uses 3/5. After taking one gold bead out, use 2/4.', '沿路径相乘。第一次是 3/5。取走一颗金珠后，第二次是 2/4。')
    },
    {
      q: pair('The paths gold → teal and teal → gold each have probability 6/20. What is the chance of different colors?', '“金→青”和“青→金”两条路径的概率都是 6/20。两次抽到不同颜色的概率是多少？'),
      options: ['6/20', '36/400', '12/40', '12/20'],
      answer: 3, explain: pair('Both paths fit the event. Each trial follows just one path, so add 6/20 + 6/20.', '两条路径都符合要求。一次试验只会走其中一条，因此相加得 6/20 + 6/20。')
    },
    {
      q: pair('A bag has one gold and one teal bead. What is the chance of a color match without replacement?', '袋里有一颗金珠、一颗青珠。不放回抽取，两次同色的概率是多少？'),
      options: ['1/4', '0', '1/2', '1'],
      answer: 1, explain: pair('After the first draw, only the other color is in the bag. A match is impossible.', '第一次抽完，袋里只剩另一种颜色的珠子，所以不可能抽到同色。')
    },
    {
      q: pair('Why are diagonal tiles crossed out in the without-replacement grid?', '为什么不放回的方格图要划去对角线上的格子？'),
      options: [pair('They show two different beads of the same color.', '它们表示同色的两颗不同珠子。'), pair('They copy every tile above the diagonal.', '它们与对角线上方的所有格子重复。'), pair('They use the very same bead twice.', '它们表示同一颗珠子被抽了两次。'), pair('They show different colors.', '它们表示两种不同的颜色。')],
      answer: 2, explain: pair('A diagonal tile uses the same bead on both axes. That bead is out of the bag after draw one.', '对角线上的格子，两条轴用的是同一颗珠子。第一次抽出后，它已不在袋里。')
    },
    {
      q: pair('The exact chance of matching is 40%. In 10 trials, 6 pairs match. What does 6/10 describe?', '两次同色的理论概率是 40%。10 次试验中同色出现了 6 次。6/10 表示什么？'),
      options: [pair('The relative frequency in these ten trials', '这 10 次试验中，同色出现的频率'), pair('A new exact chance for this bag', '这袋珠子新的理论概率'), pair('The chance of a match on the very next trial', '下一次试验恰好同色的概率'), pair('A result that ten more trials must repeat', '再做 10 次时一定会重复的结果')],
      answer: 0, explain: pair('Six out of ten is what happened in this run. Random variation can make it differ from the exact chance.', '十分之六是这轮试验的结果。受随机波动影响，它可以与理论概率不同。')
    }
  ];

  function readAll() {
    const staticText = $$('main [data-zh]').map(node => node.dataset[Lab.lang] || node.textContent.trim());
    const sections = $$('main [data-nav]').map(node => Lab.lang === 'zh' ? node.dataset.navZh : node.dataset.nav);
    const descriptions = $$('main img[data-dds-alt]').map(img => img.alt);
    const current = $$('#dds-trees :is(p,.dds-leaf-chance), #dds-grids :is(p,.dds-grid-top,.dds-grid-first), #dds-trials p, #dds-quiz :is(.feedback,.qnext), #dds-edit-status, #dds-crate-status');
    const calculatedText = current.filter(node => !node.hidden).map(node => node.getAttribute('aria-label') || node.textContent.trim());
    return [L(lessonTitle), ...staticText, ...sections, ...descriptions, ...Object.values(words).map(L), ...calculatedText, currentNarration()].map(value => [value, Lab.lang]);
  }

  function readingPool() {
    return ['en', 'zh'].flatMap(lang => {
      const inLang = value => typeof value === 'string' ? value : value[lang];
      const ui = Lab.UI;
      const quizText = quiz.flatMap(item => [item.q, ...item.options, item.explain, `${inLang(ui.wrong)}${inLang(item.options[item.answer])}`]);
      const pathText = paths.flatMap(path => [path.name, ...[words.latest, words.inspected].map(label => `${inLang(label)} · ${inLang(path.name)}`)]);
      const crateText = [1, 2, 3, 4, 5].flatMap(id => [crateName(id, lang), ...[words.first, words.second].map(step => `${crateName(id, lang)} · ${inLang(step)}`)]);
      const scores = Array.from({length: quiz.length + 1}, (_, score) => inLang(ui.done).replace('{s}', score).replace('{t}', quiz.length));
      const counters = quiz.map((_, i) => inLang(ui.q).replace('{n}', i + 1).replace('{t}', quiz.length));
      return [...quizText, ...pathText, ...crateText, ...scores, ...counters, ui.right, ui.nextQ, ui.again].map(value => [inLang(value), lang]);
    });
  }

  function init() {
    $('#dds-trees').innerHTML = bags.map((_, i) => treeMarkup(i)).join('');
    $('#dds-grids').innerHTML = bags.map((_, i) => gridMarkup(i)).join('');
    $('#dds-trials').innerHTML = bags.map((_, i) => trialMarkup(i)).join('');
    $('#dds-paths').innerHTML = paths.map((path, i) => `<button type="button" class="dds-button" data-path="${i}">${beadPair(path)}</button>`).join('');
    $$('#dds-paths button').forEach((button, i) => button.addEventListener('click', () => followPath(paths[i])));
    $$('.dds-switch').forEach((button, i) => button.addEventListener('click', () => {
      bags[i].replace = !bags[i].replace;
      clearBag(i);
      render();
      trace(i, displayedPath(bags[i]));
      scheduleDemo();
      announcePaths();
      if (trialAnnounced) announceTrials();
    }));
    $$('[data-event]').forEach(button => button.addEventListener('click', () => {
      eventKey = button.dataset.event;
      render();
      if (trialAnnounced) announceTrials();
    }));
    $$('[data-edit]').forEach(button => button.addEventListener('click', e => {
      if (ignoreSupplyClick !== button || e.detail === 0) editBag(+$('#dds-target').value, +button.dataset.edit, +button.dataset.delta);
    }));
    $$('.dds-supply').forEach(initDrag);
    $('#dds-link').addEventListener('change', e => {
      if (e.target.checked && bags[0].counts.some((count, color) => count !== bags[1].counts[color])) {
        bags[1].counts = [...bags[0].counts];
        clearBag(1);
        noteEdit(() => L(words.synced));
      }
      render();
      if (pathAnnounced) announcePaths();
      if (trialAnnounced) announceTrials();
    });
    $('#dds-draw').addEventListener('click', () => addTrials(1, true));
    $('#dds-replay').addEventListener('click', () => followPath(selected));
    [[10, '#dds-ten'], [500, '#dds-many']].forEach(([count, selector]) => $(selector).addEventListener('click', () => {
      trialTouched = true;
      addTrials(count, false);
    }));
    $('#dds-clear').addEventListener('click', () => {
      trialTouched = true;
      bags.forEach(bag => bag.tallies.fill(0));
      render();
      announceTrials();
    });
    $('#dds-reset').addEventListener('click', resetSetup);
    $('#dds-example').addEventListener('click', () => {
      resetSetup();
      $('#exhibit').scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth' });
      $('#dds-draw').focus({ preventScroll: true });
      followPath(selected);
    });
    $('#dds-read-path').addEventListener('click', () => Lab.speak(currentNarration()));
    const quizHost = $('#dds-quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    $('.qtext', quizHost).tabIndex = -1;
    $('.feedback', quizHost).setAttribute('role', 'status');
    quizHost.addEventListener('click', event => {
      if (event.target.matches('.opt')) $('.qnext', quizHost).focus();
      if (event.target.matches('.qnext')) $('.qtext', quizHost).focus();
    });
    initSample();
    initShowpieces();
    Lab.readAll(readAll);
    if (Lab.collectAll) Lab.registerPool(readingPool);
    Lab.onLang(() => {
      updatePreviewTitle();
      $$('[data-copy]').forEach(node => { node.textContent = L(words[node.dataset.copy]); });
      $$('[data-label]').forEach(node => {
        node.setAttribute('aria-label', L(words[node.dataset.label]));
        if (node.matches('button')) node.title = L(words[node.dataset.label]);
      });
      $$('[data-dds-alt]').forEach(img => {
        img.dataset.altEn ??= img.alt;
        img.alt = Lab.lang === 'zh' ? img.dataset.ddsAlt : img.dataset.altEn;
      });
      $$('#dds-paths button').forEach((button, i) => { button.setAttribute('aria-label', L(paths[i].name)); button.title = L(paths[i].name); });
      renderMotionControl();
      renderSample();
      noteEdit(editMessage);
      render();
      if (pathAnnounced) announcePaths();
      if (trialAnnounced) announceTrials();
    });
  }

  Lab.ready(init);
})();
