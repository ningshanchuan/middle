(() => {
  'use strict';

  const {$, $$, L} = Lab;
  const bi = (en, zh) => ({en, zh});
  const terms = {
    calcium: {name: bi('Calcium ion', '钙离子'), short: 'Ca', formula: 'Ca²⁺', key: 'Ca', charge: 2, atoms: {Ca: 1}, color: '#ffe5a0', shape: 'circle'},
    chloride: {name: bi('Chloride ion', '氯离子'), short: 'Cl', formula: 'Cl⁻', key: 'Cl', charge: -1, atoms: {Cl: 1}, color: '#acf1d0', shape: 'round'},
    sodium: {name: bi('Sodium ion', '钠离子'), short: 'Na', formula: 'Na⁺', key: 'Na', charge: 1, atoms: {Na: 1}, color: '#cbdfff', shape: 'circle'},
    carbonate: {name: bi('Carbonate ion', '碳酸根离子'), short: 'CO₃', formula: 'CO₃²⁻', key: 'C', charge: -2, atoms: {C: 1, O: 3}, color: '#ead8ff', shape: 'hex'},
    nitrate: {name: bi('Nitrate ion', '硝酸根离子'), short: 'NO₃', formula: 'NO₃⁻', key: 'N', charge: -1, atoms: {N: 1, O: 3}, color: '#ffd5bf', shape: 'hex'},
    solid: {name: bi('Calcium carbonate', '碳酸钙'), short: 'CaCO₃', formula: 'CaCO₃', key: '◆', charge: 0, atoms: {Ca: 1, C: 1, O: 3}, color: '#f2f9e6', shape: 'crystal'}
  };
  const elements = {
    Ca: bi('Calcium', '钙'), Cl: bi('Chlorine', '氯'), Na: bi('Sodium', '钠'),
    C: bi('Carbon', '碳'), N: bi('Nitrogen', '氮'), O: bi('Oxygen', '氧')
  };
  const T = {
    footer: bi('PEP Grade 9 · Common Acids, Bases and Salts', '人教版九年级下册 · 常见的酸、碱、盐'),
    play: bi('Play', '播放'), pause: bi('Pause', '暂停'), replay: bi('Replay', '重播'),
    before: bi('Before', '混合前'), mixing: bi('Mixing', '混合中'), after: bi('After', '混合后'),
    carbonate: bi('Sodium carbonate', '碳酸钠'), nitrate: bi('Sodium nitrate', '硝酸钠'),
    start: bi('Two clear solutions', '两种澄清溶液'),
    startNote: bi('Both streams carry dissolved ions. Each stream has equal positive and negative charge.', '两股溶液里都有溶解的离子。每股溶液的正、负电荷总量相等。'),
    cloud: bi('A white cloud forms', '白雾出现了'),
    cloudNote: bi('Calcium and carbonate ions join the growing solid.', '钙离子和碳酸根离子进入正在形成的固体。'),
    blend: bi('The streams blend', '两股清液汇合'),
    joinNote: bi('The ions from both streams enter the same chamber.', '两股清液中的离子进入同一个观察舱。'),
    blendNote: bi('The ions spread through the same water. The mixture stays clear.', '离子分散到同一杯水中，混合液仍然清澈。'),
    deposit: bi('A white solid settles', '白色固体沉底'),
    depositNote: bi('Calcium carbonate settles. Sodium and chloride ions keep moving in the water.', '碳酸钙沉到底部。钠离子和氯离子仍在水中游动。'),
    calciumLeft: bi('Some calcium ions also remain dissolved.', '水里还剩下一些钙离子。'),
    carbonateLeft: bi('Some carbonate ions also remain dissolved.', '水里还剩下一些碳酸根离子。'),
    clear: bi('The mixture stays clear', '混合液保持澄清'),
    clearNote: bi('Calcium nitrate and sodium chloride are both soluble. All four kinds of ions stay dissolved.', '硝酸钙和氯化钠都易溶于水。四种离子都留在水里。'),
    glassCaption: bi('Watch the two clear streams meet. Switch to Particles to see what stays in the water.', '观察两股清液汇合。切到粒子视角，看看哪些离子留在水里。'),
    ionCaption: bi('Read the symbols on the moving tiles. The model leaves out water molecules and enlarges the ions.', '留意移动卡片上的符号。模型把离子放大了，省略了水分子。'),
    starting: bi('Starting ions', '混合前的离子'), ending: bi('After mixing', '混合后的粒子'),
    participants: bi('Ions that form the solid', '形成固体的离子'), product: bi('Solid formed', '生成的固体'),
    noNet: bi('No net ionic reaction', '没有净离子反应'),
    noNetNote: bi('Every dissolved ion is the same before and after mixing. There is no net ionic equation for this mix.', '混合前后，各种溶解离子的种类和数目都一样。这一组没有净离子方程式。'),
    trace: bi('Select a tile to highlight its matching particles. Select it again to clear the highlight.', '选择一张卡片，突出显示对应的粒子。再次选择即可取消。'),
    traceClear: bi('Switch to Names or Complete ionic to see the ions in this clear mixture.', '切到名称或完整离子方程式，即可查看清液中的离子。'),
    ledgerNote: bi('This ledger includes any extra ions left over. The worked example below uses one portion from each side.', '账本也记录过量剩下的离子。下面的例子用左右各一份来写方程式。'),
    aqueousLegend: bi('(aq) means dissolved in water. (s) means solid.', '(aq) 表示溶于水，(s) 表示固体。'),
    traceSolid: bi('Each highlighted crystal tile counts one calcium carbonate formula unit. Follow its calcium and carbonate ions back to the streams.', '每个高亮的晶体卡片代表一个碳酸钙化学式单位。把进度调回去，就能找到组成它的钙离子和碳酸根离子。'),
    traceSpectator: bi('The highlighted ions stay dissolved. Their count and charge are the same on both sides.', '高亮的离子仍溶在水里。两边的数目和电荷都一样。'),
    traceReagent: bi('Some or all of the highlighted ions become part of the solid. Watch where they land.', '高亮离子中有一部分或全部进入固体。观察它们最后在哪里。'),
    traceLeftover: bi('These highlighted ions remain dissolved after the solid forms. All available partners have already joined the solid in this model.', '这些高亮离子在生成固体后仍溶在水里。模型中，能与它们配对的离子已经用完。'),
    doseCarbonate: bi('Each left portion supplies one Ca²⁺ and two Cl⁻. Each right portion supplies two Na⁺ and one CO₃²⁻.', '左路每份提供一个 Ca²⁺ 和两个 Cl⁻。右路每份提供两个 Na⁺ 和一个 CO₃²⁻。'),
    doseNitrate: bi('A left portion adds one CaCl₂ unit. A right portion adds two NaNO₃ units, keeping the sodium count the same.', '左路每份加入一个 CaCl₂ 化学式单位。右路每份加入两个 NaNO₃ 化学式单位，让钠离子数和换液前一样。'),
    perIon: bi('Charge per ion', '每个离子的电荷'),
    perUnit: bi('Charge per unit', '每个化学式单位的电荷'),
    count: bi('Count', '数目'),
    dissolved: bi('dissolved', '溶于水'), solid: bi('solid', '固体'),
    fullCount: bi('All particles in the mix', '整杯混合液中的粒子'),
    atomTitle: bi('Element', '元素'), chargeTitle: bi('Charge in elementary units', '电荷（以元电荷为单位）'),
    positive: bi('Positive total', '正电荷合计'), negative: bi('Negative total', '负电荷合计'), netCharge: bi('Net charge', '总电荷'),
    atomsNote: bi('Count atoms hidden inside groups too. Each carbonate ion or calcium carbonate unit includes three oxygen atoms.', '离子团里的原子也要数。每个碳酸根离子或碳酸钙化学式单位都含有三个氧原子。'),
    chargeNote: bi('Multiply each count by the charge per ion. Add the signed totals. In the solid, opposite charges balance each other.', '用离子数乘以每个离子的电荷，再带着正负号相加。固体里，正负电荷相互抵消。'),
    completeCaption: bi('The complete ionic equation shows all dissolved ions. The crossed-out sodium and chloride ions appear on both sides.', '完整离子方程式写出所有溶解的离子。两边划线的钠离子和氯离子种类相同，数目也相同。'),
    photoFailed: bi('The photo could not load. Open the source link to see it.', '照片未能加载。可打开来源链接查看。')
  };

  const examples = {
    molecular: {
      sides: [['CaCl₂(aq)', 'Na₂CO₃(aq)'], ['CaCO₃(s)', '2 NaCl(aq)']],
      title: bi('Molecular equation', '用化学式表示的方程式'),
      note: bi('The equation names the salts by formula. Choose All ions to see how the dissolved salts split apart.', '这一步用化学式表示每种盐。选“所有离子”，就能看到溶解的盐如何拆写成离子。')
    },
    complete: {
      sides: [['Ca²⁺(aq)', '2 Cl⁻(aq)', '2 Na⁺(aq)', 'CO₃²⁻(aq)'], ['CaCO₃(s)', '2 Na⁺(aq)', '2 Cl⁻(aq)']],
      title: bi('Complete ionic equation', '完整离子方程式'),
      note: T.completeCaption
    },
    net: {
      sides: [['Ca²⁺(aq)', 'CO₃²⁻(aq)'], ['CaCO₃(s)']],
      title: bi('Net ionic equation', '净离子方程式'),
      note: bi('Cancel two sodium ions and two chloride ions from each side. The net ionic equation shows only the change that forms the solid.', '两边各约去两个钠离子和两个氯离子。净离子方程式只写出生成沉淀的变化。')
    }
  };

  const field = {
    softening: {
      title: bi('Taking calcium out of hard water', '把钙从硬水中分离出来'),
      steps: [bi('Hard water', '硬水'), bi('Solid forms', '生成固体'), bi('Solid is removed', '分离固体')],
      text: bi('Hard water is rich in dissolved calcium or magnesium. It can leave white calcium carbonate scale in a kettle. Some treatment plants form the solid on purpose and remove it to soften water.', '硬水含有较多的钙或镁离子。烧水壶里的白色水垢可能含有碳酸钙。有些水厂有意生成碳酸钙沉淀，再把它分离出来，以降低水的硬度。'),
      person: bi('In 1841, Scottish chemist Thomas Clark patented a lime process for softening water from the Thames.', '1841 年，苏格兰化学家托马斯·克拉克为用石灰软化泰晤士河水的方法取得了专利。'),
      links: [
        [bi('U.S. Geological Survey · Hard water and scale', '美国地质调查局 · 硬水与水垢'), 'https://pubs.usgs.gov/wri/wri024045/htms/table3.htm'],
        [bi('U.S. EPA · Precipitative softening', '美国环保署 · 沉淀软化法'), 'https://nepis.epa.gov/Exe/ZyPURL.cgi?Dockey=94005NUZ.txt'],
        [bi('Thomas Clark · Early water softening', '托马斯·克拉克 · 早期软化水方法'), 'https://en.wikisource.org/wiki/Dictionary_of_National_Biography,_1885-1900/Clark,_Thomas_(1801-1867)']
      ]
    },
    crystals: {
      title: bi('Two crystal forms of calcium carbonate', '碳酸钙的两种晶体'),
      steps: [bi('Calcium carbonate', '碳酸钙'), bi('Calcite', '方解石'), bi('Aragonite', '文石')],
      text: bi('Calcite and aragonite both have the formula CaCO₃. Their ions pack in different patterns. Researchers at the University of Geneva examine the internal structure to tell crystal forms apart.', '方解石和文石的化学式都是 CaCO₃，但离子的排列不同。日内瓦大学的研究人员通过内部结构来区分不同的晶型。'),
      person: bi('At the Guangzhou Institute of Geochemistry, Tang Hongmei and colleagues studied how crystals grow on these two surfaces.', '中国科学院广州地球化学研究所的唐红梅等人研究了晶体如何在这两种晶面上生长。'),
      links: [
        [bi('Watch the ACS video on YouTube (English)', '在 YouTube 看美国化学会视频（英语）'), 'https://www.youtube.com/watch?v=PgYvukQ3gyE'],
        [bi('American Chemical Society · Credits and transcript', '美国化学会 · 视频制作名单和英文文字稿'), 'https://www.acs.org/pressroom/headline-science/calcium-carbonate-crystals.html'],
        [bi('Tang and colleagues · Crystal surfaces', '唐红梅等 · 碳酸钙晶面研究'), 'https://mdpi-res.com/d_attachment/minerals/minerals-10-00294/article_deploy/minerals-10-00294-v2.pdf']
      ]
    }
  };

  const quiz = [
    {q: bi('A white cloud appears when the two clear solutions meet. What makes the cloud?', '两股清液相遇时出现白雾。白雾是由什么形成的？'),
      options: [bi('Tiny grains of solid calcium carbonate', '微小的固体碳酸钙颗粒'), bi('Dissolved sodium ions', '溶解的钠离子'), bi('Water molecules turning into gas', '变成气体的水分子')],
      answer: 0, explain: bi('Tiny grains of the new solid scatter light. The grains can settle after they form.', '新生成的固体小颗粒会散射光，所以看起来像白雾。颗粒形成后可以慢慢沉底。')},
    {q: bi('One calcium chloride formula unit goes into solution. Which dissolved ions does it supply?', '一个氯化钙化学式单位溶入水中，会提供哪些离子？'),
      options: [bi('Two Ca²⁺ and one Cl⁻', '两个 Ca²⁺ 和一个 Cl⁻'), bi('One Ca²⁺ and two Cl⁻', '一个 Ca²⁺ 和两个 Cl⁻'), bi('One Ca²⁺ and one Cl⁻', '一个 Ca²⁺ 和一个 Cl⁻')],
      answer: 1, explain: bi('The formula CaCl₂ gives one calcium ion and two chloride ions. Their charges add to zero.', 'CaCl₂ 表示一个钙离子和两个氯离子。它们的电荷相加为零。')},
    {q: bi('Which ions are spectators when this mix forms calcium carbonate?', '这组溶液生成碳酸钙时，哪些是旁观离子？'),
      options: [bi('Calcium and carbonate', '钙离子和碳酸根离子'), bi('Sodium and carbonate', '钠离子和碳酸根离子'), bi('Sodium and chloride', '钠离子和氯离子')],
      answer: 2, explain: bi('Sodium and chloride stay dissolved in the same forms and counts.', '钠离子和氯离子仍溶于水，离子的形式和数目都不变。')},
    {q: bi('Which equation shows just the change that forms the precipitate?', '哪个方程式只表示生成沉淀的变化？'),
      options: [bi('Na⁺(aq) + Cl⁻(aq) → NaCl(s)', 'Na⁺(aq) + Cl⁻(aq) → NaCl(s)'), bi('Ca²⁺(aq) + CO₃²⁻(aq) → CaCO₃(s)', 'Ca²⁺(aq) + CO₃²⁻(aq) → CaCO₃(s)'), bi('Ca²⁺(aq) + 2Cl⁻(aq) → CaCl₂(s)', 'Ca²⁺(aq) + 2Cl⁻(aq) → CaCl₂(s)')],
      answer: 1, explain: bi('Calcium and carbonate are the two ions that enter the solid. The (s) marks the solid.', '进入固体的是钙离子和碳酸根离子。(s) 表示固体。')},
    {q: bi('What is the total charge of two Ca²⁺ ions and two CO₃²⁻ ions?', '两个 Ca²⁺ 和两个 CO₃²⁻ 的总电荷是多少？'),
      options: [bi('+4', '+4'), bi('−4', '−4'), bi('0', '0')],
      answer: 2, explain: bi('The two calcium ions contribute +4. The two carbonate ions contribute −4. Together they add to zero.', '两个钙离子的电荷合计为 +4，两个碳酸根离子合计为 −4。相加等于零。')},
    {q: bi('How many oxygen atoms are counted by 2 CaCO₃?', '2 CaCO₃ 表示多少个氧原子？'),
      options: [bi('6', '6'), bi('3', '3'), bi('2', '2')],
      answer: 0, explain: bi('The subscript 3 counts oxygen atoms per unit. The coefficient 2 counts two units, so 2 × 3 = 6.', '下标 3 表示每个单位有三个氧原子。系数 2 表示两个单位，所以共有 2 × 3 = 6 个。')},
    {q: bi('The right stream contains sodium nitrate. Why does the mixture stay clear?', '右路用硝酸钠溶液时，为什么混合液仍然澄清？'),
      options: [bi('Sodium removes the calcium ions from water.', '钠离子把钙离子从水中移走了。'), bi('The possible new salts stay dissolved.', '可能交换生成的盐仍溶于水。'), bi('The charges vanish when the solutions meet.', '两股溶液相遇时，电荷消失了。')],
      answer: 1, explain: bi('Calcium nitrate and sodium chloride are soluble. The four kinds of ions remain dissolved.', '硝酸钙和氯化钠都易溶于水。四种离子都仍然溶解。')},
    {q: bi('Three calcium ions meet two carbonate ions. What remains dissolved in this model?', '三个钙离子遇到两个碳酸根离子。这个模型中，哪种反应离子还会剩在水里？'),
      options: [bi('One carbonate ion', '一个碳酸根离子'), bi('Two calcium ions', '两个钙离子'), bi('One calcium ion', '一个钙离子')],
      answer: 2, explain: bi('Two pairs make two solid formula units. One calcium ion is left without a carbonate partner.', '两对离子形成两个固体化学式单位。剩下一个钙离子没有碳酸根离子可配对。')}
  ];

  function buildMix(left, right, mixture) {
    const ions = [];
    function portion(keys, count, channel) {
      for (let slot = 0; slot < count * keys.length; slot++) {
        const key = keys[slot % keys.length];
        ions.push({key, id: ions.length, channel, slot, pair: null, ids: [ions.length]});
      }
    }
    portion(['calcium', 'chloride', 'chloride'], left, 0);
    portion(mixture === 'carbonate' ? ['carbonate', 'sodium', 'sodium'] : ['nitrate', 'sodium', 'nitrate', 'sodium'], right, 1);
    const calcium = ions.filter(ion => ion.key === 'calcium');
    const carbonate = ions.filter(ion => ion.key === 'carbonate');
    const solids = [];
    for (let i = 0; i < Math.min(calcium.length, carbonate.length); i++) {
      calcium[i].pair = carbonate[i].pair = i;
      solids.push({key: 'solid', ids: [calcium[i].id, carbonate[i].id]});
    }
    const free = ions.filter(ion => ion.pair === null);
    free.forEach((ion, index) => { ion.freeSlot = index; });
    return {ions, solids, after: [...solids, ...free], nitrate: mixture === 'nitrate'};
  }

  function grouped(particles) {
    const groups = new Map();
    for (const {key, ids} of particles) {
      if (!groups.has(key)) groups.set(key, {key, ids: [], n: 0});
      const group = groups.get(key);
      group.n++;
      group.ids.push(...ids);
    }
    return [...groups.values()];
  }

  function inventory(particles) {
    const atoms = {};
    let positive = 0, negative = 0;
    for (const {key} of particles) {
      const term = terms[key];
      for (const [element, n] of Object.entries(term.atoms)) atoms[element] = (atoms[element] || 0) + n;
      positive += Math.max(0, term.charge);
      negative += Math.min(0, term.charge);
    }
    return {atoms, positive, negative, net: positive + negative};
  }

  Lab.ready(() => {
    const state = {
      mixture: 'carbonate', left: 2, right: 2, view: 'glass', mode: 'names',
      checked: 'atoms', example: 'molecular', field: 'softening', trace: null, selected: new Set()
    };
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const canvas = $('#ion-canvas');
    const chamber = IonChamber(canvas, terms);
    const time = $('#ion-time');
    const play = $('#ion-play');
    const equation = $('#ion-equation');
    const audit = $('#ion-audit-results');
    const highlight = $('#ion-highlight');
    let progress = reduced.matches ? .53 : .16;
    let playing = !reduced.matches, frame = 0, previous = 0, drift = 0, clock = 1.5, phase = '', visible = false;
    let model = buildMix(state.left, state.right, state.mixture);
    let ledgerSides;
    const set = (id, text) => { $(id).textContent = L(text); };
    const pressed = (attr, value) => $$('[data-' + attr + ']').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset[attr] === value));
    });
    const renderChamber = () => chamber.draw({
      t: progress, clock, model, selected: state.selected, glass: state.view === 'glass'
    });
    const renderCaption = () => set('#tank-caption', state.view === 'glass' ? T.glassCaption : T.ionCaption);

    function transport(force = false) {
      const label = playing ? T.pause : progress >= 1 ? T.replay : T.play;
      if (play.textContent !== L(label)) play.textContent = L(label);
      const value = Math.round(progress * 100);
      if (Number(time.value) !== value) time.value = value;
      if ($('#ion-time-value').textContent !== value + '%') $('#ion-time-value').textContent = value + '%';
      const current = progress <= .18 ? 'before' : progress < .95 ? 'mixing' : 'after';
      const carbonate = state.mixture === 'carbonate';
      const observation = current === 'before' ? ['start', 'startNote'] : current === 'mixing'
        ? (carbonate && progress >= .40 ? ['cloud', 'cloudNote'] : ['blend', carbonate ? 'joinNote' : 'blendNote'])
        : (carbonate ? ['deposit', 'depositNote'] : ['clear', 'clearNote']);
      const display = observation.join('-');
      if (display === phase && !force) return;
      phase = display;
      set('#ion-phase', T[current]);
      set('#ion-observation-title', T[observation[0]]);
      set('#ion-observation-text', T[observation[1]]);
      const excess = carbonate && current === 'after' && state.left !== state.right;
      set('#ion-excess', excess ? (state.left > state.right ? T.calciumLeft : T.carbonateLeft) : bi('', ''));
      $$('[data-stage]').forEach((button, index) => {
        if (current === ['before', 'mixing', 'after'][index]) button.setAttribute('aria-current', 'step');
        else button.removeAttribute('aria-current');
      });
    }

    function tick(now) {
      frame = 0;
      if (!visible || document.hidden) return;
      const elapsed = previous ? Math.min(now - previous, 60) : 0;
      if (playing) {
        progress = Math.min(1, progress + elapsed / 5900);
        if (progress === 1) {
          playing = false;
          drift = 1400;
        }
        transport();
      }
      drift = Math.max(0, drift - elapsed);
      clock += elapsed / 1000;
      previous = now;
      renderChamber();
      if (!reduced.matches && (playing || (drift > 0 && state.view === 'ions'))) frame = requestAnimationFrame(tick);
    }

    function wake() {
      if (visible && !document.hidden && !frame && (playing || drift > 0) && !reduced.matches) {
        previous = 0;
        frame = requestAnimationFrame(tick);
      }
      renderChamber();
    }

    function seek(to, run = false) {
      progress = run && reduced.matches ? (state.mixture === 'carbonate' && to < .53 ? .53 : 1) : to;
      playing = run && !reduced.matches;
      drift = 0;
      if (!playing && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      transport(true);
      wake();
    }

    function renderTrace() {
      const match = state.trace;
      const empty = state.mode === 'net' && !model.solids.length;
      let message = empty ? T.traceClear : T.trace;
      if (match) {
        const reacts = match.ids.some(id => model.ions[id].pair !== null);
        const excess = model.solids.length && ['calcium', 'carbonate'].includes(match.key);
        message = match.key === 'solid' ? T.traceSolid : reacts ? T.traceReagent : excess ? T.traceLeftover : T.traceSpectator;
      }
      set('#ion-trace-text', message);
      $('#ion-jump').hidden = !match;
      $$('[data-trace]', equation).forEach(button => {
        const [side, key] = button.dataset.trace.split('-');
        const related = ledgerSides[side].find(group => group.key === key).ids.some(id => state.selected.has(id));
        button.setAttribute('aria-pressed', String(button.dataset.trace === match?.tag));
        button.classList.toggle('ion-related-term', related);
      });
      highlight.hidden = !match || state.view !== 'ions';
      if (match) {
        const term = terms[match.key];
        set('#ion-highlight-name', term.name);
        $('#ion-highlight-count').textContent = '· ' + L(T.count) + ' ' + match.n + ' · '
          + L(match.key === 'solid' ? T.perUnit : T.perIon) + ' ' + signed(term.charge);
      }
    }

    function renderLedger() {
      pressed('mode', state.mode);
      const net = state.mode === 'net';
      const names = state.mode === 'names';
      set('.ion-legend', names || (net && !model.solids.length) ? (net ? bi('', '') : T.ledgerNote) : T.aqueousLegend);
      $('.ion-legend').hidden = net && !model.solids.length;
      ledgerSides = net
        ? [grouped(model.ions.filter(ion => ion.pair !== null)), grouped(model.solids)]
        : [grouped(model.ions), grouped(model.after)];
      if (net && !model.solids.length) {
        equation.innerHTML = '<div class="ion-no-reaction"><h3>' + L(T.noNet) + '</h3><p>' + L(T.noNetNote) + '</p></div>';
        renderTrace();
        return;
      }
      const headings = net ? [T.participants, T.product] : [T.starting, T.ending];
      const side = index => {
        const tiles = ledgerSides[index].map((group, i) => {
          const {key, n} = group;
          const term = terms[key];
          const text = names ? L(term.name) : term.formula + (key === 'solid' ? '(s)' : '(aq)');
          const coeff = n === 1 && !names ? '' : '<span class="ion-coeff" data-noread>' + n + '</span>';
          const mark = '<span class="ion-key" data-shape="' + term.shape + '" style="--tile-color:' + term.color + '" aria-hidden="true">' + term.key + '</span>';
          const aria = (names ? '' : text + ' · ') + L(term.name) + ' · ' + L(T.count) + ' ' + n
            + ' · ' + L(key === 'solid' ? T.perUnit : T.perIon) + ' ' + signed(term.charge);
          const plus = i ? '<span aria-hidden="true">+</span>' : '';
          return plus + '<button type="button" class="ion-button ion-term" data-species="' + key + '" data-trace="' + index + '-' + key
            + '" aria-label="' + aria + '">' + mark + coeff + '<span>' + text + '</span></button>';
        }).join('');
        return '<div><h3>' + L(headings[index]) + '</h3><div class="ion-term-list">' + tiles + '</div></div>';
      };
      equation.innerHTML = side(0) + '<span class="ion-arrow" aria-hidden="true">→</span>' + side(1);
      renderTrace();
    }

    const signed = value => value > 0 ? '+' + value : String(value).replace('-', '−');
    function auditRows() {
      const before = inventory(model.ions);
      const after = inventory(model.after);
      return state.checked === 'atoms'
        ? Object.entries(elements).filter(([symbol]) => before.atoms[symbol]).map(([symbol, name]) => [
            L(name) + ' (' + symbol + ')', before.atoms[symbol], after.atoms[symbol]
          ])
        : [[L(T.positive), signed(before.positive), signed(after.positive)], [L(T.negative), signed(before.negative), signed(after.negative)],
            [L(T.netCharge), signed(before.net), signed(after.net)]];
    }

    function renderAudit() {
      pressed('check', state.checked);
      const atoms = state.checked === 'atoms';
      audit.innerHTML = '<table class="ion-counts"><caption>' + L(T.fullCount) + '</caption><thead><tr><th scope="col">'
        + L(atoms ? T.atomTitle : T.chargeTitle) + '</th><th scope="col">' + L(T.before) + '</th><th scope="col">'
        + L(T.after) + '</th></tr></thead><tbody>' + auditRows().map(([name, before, after]) =>
          '<tr><th scope="row">' + name + '</th><td data-noread>' + before + '</td><td data-noread>' + after + '</td></tr>').join('')
        + '</tbody></table><p>' + L(atoms ? T.atomsNote : T.chargeNote) + '</p>';
    }

    function renderExample() {
      pressed('example', state.example);
      const {sides, title, note} = examples[state.example];
      const expression = sides.map(side => side.map(term => /^2 (Cl|Na)[⁻⁺]/.test(term)
        ? '<s>' + term + '</s>' : '<span>' + term + '</span>').join(' <i>+</i> ')).join(' <i>→</i> ');
      $('#ion-example').innerHTML = '<div class="ion-example-equation"><h4>' + L(title) + '</h4><p>'
        + expression + '</p></div><p>' + L(note) + '</p>';
    }

    function renderField() {
      pressed('field', state.field);
      const current = field[state.field];
      set('#ion-field-title', current.title);
      set('#ion-field-text', current.text);
      set('#ion-field-person', current.person);
      $('#ion-field-diagram').innerHTML = '<div class="ion-field-steps" data-application="' + state.field + '">'
        + current.steps.map((step, i) => '<div><span class="ion-field-art" data-step="' + i
          + '" aria-hidden="true"></span><b>' + L(step) + '</b></div>').join('') + '</div>';
      $('#ion-field-links').innerHTML = current.links.map(([label, url]) => '<a href="' + url + '" target="_blank" rel="noopener">' + L(label) + '</a>').join('');
    }

    function renderLanguage() {
      const title = $('.ion-heading h1').textContent;
      document.title = title + ' | ' + L(bi('Genius Classroom', '天才课堂'));
      const navTitle = $('.lab-nav .t span');
      if (navTitle) navTitle.textContent = title;
      const footer = $('.lab-footer > p');
      if (footer) footer.textContent = L(T.footer);
      $$('.lab-lang button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang)));
      for (const [selector, text] of [['.lab-theme', bi('Toggle dark mode', '切换深色模式')], ['.lab-voice', bi('Read-aloud voice', '朗读声音')],
        ['.lab-nav .home', bi('Genius Classroom', '天才课堂')], ['.lab-nav .crumb a', bi('Chemistry', '化学')]]) {
        const control = $(selector);
        if (!control) continue;
        control.setAttribute('aria-label', L(text));
        if (control.hasAttribute('title')) control.title = L(text);
      }
      $$('.ion-lesson [data-lab-aria]').forEach(element => {
        element.dataset.labelEn ||= element.getAttribute('aria-label');
        element.setAttribute('aria-label', Lab.lang === 'zh' ? element.dataset.labAria : element.dataset.labelEn);
      });
      $$('[data-alt-zh]').forEach(image => {
        image.dataset.altEn ||= image.alt;
        image.alt = Lab.lang === 'zh' ? image.dataset.altZh : image.dataset.altEn;
      });
      set('#ion-inlet-b', T[state.mixture]);
      set('#ion-dose-note', state.mixture === 'carbonate' ? T.doseCarbonate : T.doseNitrate);
      set('#ion-photo-failed', T.photoFailed);
      renderCaption();
      transport(true);
      renderLedger();
      renderAudit();
      renderExample();
      renderField();
    }

    function remix() {
      model = buildMix(state.left, state.right, state.mixture);
      state.trace = null;
      state.selected.clear();
      set('#ion-inlet-b', T[state.mixture]);
      set('#ion-dose-note', state.mixture === 'carbonate' ? T.doseCarbonate : T.doseNitrate);
      pressed('mixture', state.mixture);
      renderLedger();
      renderAudit();
      transport(true);
      wake();
    }

    play.onclick = () => seek(playing ? progress : progress >= 1 ? .07 : progress, !playing);
    time.oninput = () => seek(Number(time.value) / 100);
    $$('[data-stage]').forEach(button => { button.onclick = () => seek(Number(button.dataset.stage) / 100); });
    $$('[data-view]').forEach(button => { button.onclick = () => {
      state.view = button.dataset.view;
      pressed('view', state.view);
      renderCaption();
      highlight.hidden = !state.trace || state.view !== 'ions';
      wake();
    }; });
    $$('[data-mixture]').forEach(button => { button.onclick = () => {
      if (button.dataset.mixture === state.mixture) return;
      state.mixture = button.dataset.mixture;
      remix();
      seek(.10, true);
    }; });
    for (const side of ['left', 'right']) {
      $('#ion-' + side).oninput = event => {
        state[side] = Number(event.target.value);
        $('#ion-' + side + '-value').textContent = state[side];
        remix();
      };
    }
    $$('[data-mode]').forEach(button => { button.onclick = () => {
      state.mode = button.dataset.mode;
      state.trace = null;
      state.selected.clear();
      renderLedger();
      wake();
    }; });
    equation.onclick = event => {
      const button = event.target.closest('[data-trace]');
      if (!button) return;
      const tag = button.dataset.trace;
      const [index, key] = tag.split('-');
      const group = ledgerSides[index].find(item => item.key === key);
      state.trace = tag === state.trace?.tag ? null : {...group, tag, index: Number(index)};
      state.selected = new Set(state.trace?.ids || []);
      state.view = 'ions';
      pressed('view', state.view);
      renderCaption();
      renderTrace();
      if (state.trace) seek(state.trace.index);
      else wake();
    };
    $('#ion-jump').onclick = () => {
      state.view = 'ions';
      pressed('view', state.view);
      renderCaption();
      renderTrace();
      seek(state.trace.index);
      $('[data-view="ions"]').focus({preventScroll: true});
      $('.ion-vessel').scrollIntoView({block: 'center', behavior: reduced.matches ? 'instant' : 'smooth'});
    };
    $('#ion-read').onclick = () => {
      if (!ledgerSides[0].length) {
        Lab.speak(L(T.noNetNote));
        return;
      }
      const headings = state.mode === 'net' ? [T.participants, T.product] : [T.starting, T.ending];
      const text = ledgerSides.map((groups, index) => L(headings[index]) + '. ' + groups.map(({key, n}) =>
        n + ' ' + L(terms[key].name) + ' (' + L(key === 'solid' ? T.solid : T.dissolved) + ')').join(', ')).join('. ');
      Lab.speak(text);
    };
    $$('[data-check]').forEach(button => { button.onclick = () => { state.checked = button.dataset.check; renderAudit(); }; });
    $$('[data-example]').forEach(button => { button.onclick = () => { state.example = button.dataset.example; renderExample(); }; });
    $('#ion-audit-read').onclick = () => Lab.speak(auditRows().map(([name, before, after]) =>
      name + '. ' + L(T.before) + ' ' + before + '. ' + L(T.after) + ' ' + after).join('. '));
    $$('[data-field]').forEach(button => { button.onclick = () => { state.field = button.dataset.field; renderField(); }; });

    const photoOpen = $('#ion-photo-open');
    const photo = $('img', photoOpen);
    const dialog = $('#ion-photo-dialog');
    const photoFailed = () => {
      photoOpen.hidden = true;
      $('#ion-photo-failed').hidden = false;
      if (dialog.open) dialog.close();
    };
    photo.addEventListener('error', photoFailed);
    if (photo.complete && !photo.naturalWidth) photoFailed();
    photoOpen.onclick = () => {
      $('img', dialog).src = photo.currentSrc || photo.src;
      dialog.showModal();
    };

    new ResizeObserver(() => { chamber.resize(); wake(); }).observe(canvas);
    new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .2;
      if (visible) wake();
    }, {threshold: .2}).observe(canvas);
    document.addEventListener('visibilitychange', wake);
    reduced.addEventListener('change', () => seek(progress));
    chamber.resize();
    Lab.onLang(renderLanguage);
    const check = $('#ion-quiz');
    Lab.quiz(check, quiz, {count: quiz.length});
    const feedback = $('.feedback', check);
    feedback.tabIndex = -1;
    const question = $('.qtext', check);
    question.tabIndex = -1;
    check.addEventListener('click', event => {
      if (event.target.closest('.opt')) feedback.focus();
      if (event.target.closest('.qnext')) question.focus();
    });
    wake();
  });

  const bilingualRows = entries => entries.flatMap(text => [[text.en, 'en'], [text.zh, 'zh']]);
  Lab.readAll(() => {
    const labels = $$('main [data-zh]').map(element => bi(element.dataset.en || element.textContent, element.dataset.zh));
    const nav = $$('main [data-nav]').map(section => bi(section.dataset.nav, section.dataset.navZh));
    const alt = $$('[data-alt-zh]').map(image => bi(image.dataset.altEn || image.alt, image.dataset.altZh));
    const fieldTexts = Object.values(field).flatMap(entry => [entry.title, entry.text, entry.person, ...entry.steps, ...entry.links.map(([label]) => label)]);
    const namesAndSymbols = Object.entries(terms).flatMap(([key, term]) => {
      const symbol = term.formula + (key === 'solid' ? '(s)' : '(aq)');
      return [term.name, bi(symbol, symbol), bi(term.short, term.short)];
    });
    const elementLabels = Object.entries(elements).map(([symbol, name]) => bi(name.en + ' (' + symbol + ')', name.zh + ' (' + symbol + ')'));
    const exampleTexts = Object.values(examples).flatMap(entry => {
      const line = entry.sides.map(side => side.join(' + ')).join(' → ');
      return [entry.title, entry.note, bi(line, line)];
    });
    const fixed = [bi('Na₂CO₃', 'Na₂CO₃'), bi('NaNO₃', 'NaNO₃'), bi('Ca²⁺', 'Ca²⁺'), bi('CO₃²⁻', 'CO₃²⁻'),
      bi('Tracking ', '正在追踪')];
    const tracking = Object.values(terms).map(term => bi('Tracking ' + term.name.en, '正在追踪 ' + term.name.zh));
    return bilingualRows([...Object.values(T), ...labels, ...nav, ...alt, ...fieldTexts, ...namesAndSymbols, ...elementLabels, ...exampleTexts, ...fixed, ...tracking]);
  });
  if (Lab.collectAll) {
    Lab.registerPool(bilingualRows(quiz.flatMap(item => {
      const correct = item.options[item.answer];
      return [item.q, ...item.options, item.explain, bi('❌ Not quite. Answer: ' + correct.en, '❌ 不对，正确答案：' + correct.zh)];
    }).concat([bi('✅ Correct!', '✅ 答对了！'), bi('Next question ▶', '下一题 ▶'), bi('Play again ↺', '再来一轮 ↺')])));
  }
})();
