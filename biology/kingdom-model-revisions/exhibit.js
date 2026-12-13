(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const text = (en, zh) => ({ en, zh });
  const labels = {
    title: text('When a Mushroom Changed Groups', '蘑菇换了类群'),
    replay: text('Replay revisions', '重播分类变化'),
    stop: text('Stop replay', '停止重播'),
    lenses: text('Evidence lenses', '观察镜片'),
    cases: text('Revisions to investigate', '选择要研究的调整'),
    clues: text('Observations', '观察记录'),
    nav: text('Lesson navigation', '课程导航'),
    voice: text('Read-aloud voice', '朗读声音'),
    video: text('Classification video by Amoeba Sisters', '阿米巴姐妹的分类视频'),
    archive: text('Five kingdoms at three levels. Plants, fungi, and animals are side by side above protists and Monera.',
      '五个界排成三层。植物界、真菌界和动物界并排，位于原生生物界和原核生物界上方。')
  };
  const groups = {
    plants: text('Plant kingdom', '植物界'),
    fungi: text('Fungus kingdom', '真菌界'),
    animals: text('Animal kingdom', '动物界'),
    protists: text('Protist kingdom', '原生生物界'),
    monera: text('Monera', '原核生物界'),
    bacteria: text('Bacteria', '细菌界'),
    archaea: text('Archaea', '古菌界'),
    uncertain: text('Hard to place', '难以归类')
  };
  const features = {
    nucleus: text('Has a nucleus', '有细胞核'),
    noNucleus: text('No nucleus', '无成形的细胞核'),
    photo: text('Photosynthesis', '光合作用'),
    absorb: text('Takes in dissolved nutrients', '吸收溶解的养分'),
    ingest: text('Ingestion', '摄食'),
    methane: text('Makes methane', '产生甲烷'),
    single: text('One cell', '单细胞'),
    multi: text('Many cells', '多细胞')
  };
  const specimens = {
    fern: {
      name: text('Wood fern', '欧洲鳞毛蕨'),
      cell: ['nucleus', text('Fern cells have a nucleus. Many leaf cells also have chloroplasts, where photosynthesis happens.',
        '蕨的细胞有细胞核。许多叶细胞还有叶绿体，光合作用就在其中进行。')],
      food: ['photo', text('Fern leaves capture light energy and use it to make sugars.',
        '蕨的叶片利用光能制造糖。')],
      body: ['multi', text('Many cells form its roots, stem, and leafy fronds.', '许多细胞组成它的根、茎和叶。')]
    },
    mushroom: {
      name: text('Oyster mushroom', '平菇'),
      cell: ['nucleus', text('Oyster mushroom cells have a nucleus. They have no chloroplasts to capture light for photosynthesis.',
        '平菇的细胞有细胞核。它们没有进行光合作用的叶绿体。')],
      food: ['absorb', text('Its threads release substances that break food down. Then the threads absorb dissolved nutrients.',
        '平菇的菌丝分泌物质，在体外分解食物。随后，菌丝吸收溶解的养分。')],
      body: ['multi', text('Many cells form fine threads called hyphae. A visible mushroom grows from a network of these threads.',
        '许多细胞组成细丝，叫作菌丝。我们看到的蘑菇从菌丝网中长出。')]
    },
    snail: {
      name: text('Snail', '蜗牛'),
      cell: ['nucleus', text('Snail cells have a nucleus, just like fern and mushroom cells.',
        '蜗牛的细胞有细胞核，蕨和平菇的细胞也有。')],
      food: ['ingest', text('A snail scrapes up food and takes it into its digestive system.',
        '蜗牛把食物刮下来，吃进消化道。')],
      body: ['multi', text('A snail has many cells. Groups of cells form tissues and organs.',
        '蜗牛由许多细胞组成。一群群细胞组成组织和器官。')]
    },
    paramecium: {
      name: text('Paramecium', '草履虫'),
      cell: ['nucleus', text('A paramecium has nuclei. Its large nucleus handles many everyday cell functions.',
        '草履虫有细胞核。它的大核负责多种日常生命活动。')],
      food: ['ingest', text('Tiny hairs sweep food particles into an opening in the cell.',
        '细胞表面有细小的纤毛，能把食物颗粒扫进胞口。胞口是细胞上进食的开口。')],
      body: ['single', text('One cell carries out its whole life. It moves, feeds, and reproduces.',
        '一个细胞就能完成各项生命活动，包括运动、取食和繁殖。')]
    },
    bacterium: {
      name: text('Yogurt bacterium', '酸奶乳杆菌'),
      cell: ['noNucleus', text('Its DNA, which carries inherited information, sits in a region without a surrounding membrane.',
        '它的 DNA 携带遗传信息。DNA 所在的区域没有核膜包围。')],
      food: ['absorb', text('This bacterium takes in dissolved milk sugar and turns some of it into lactic acid.',
        '这种细菌吸收溶解的乳糖，把其中一部分转化成乳酸。')],
      body: ['single', text('Each bacterium is a single cell, even when several stick together.',
        '每个细菌都是一个细胞。有时几个细胞会连在一起。')]
    },
    archaeon: {
      name: text('Methane-making archaeon', '产甲烷古菌'),
      cell: ['noNucleus', text('This archaeon has no nucleus. Its ribosomal RNA differs from the bacterium’s.',
        '这种古菌没有成形的细胞核。它的核糖体 RNA 与细菌的不同。')],
      food: ['methane', text('This microbe gains energy through chemical reactions that make methane gas.',
        '这种微生物通过化学反应获得能量，同时产生甲烷气体。')],
      body: ['single', text('This archaeon is a single cell. Its small size does not reveal its ancestry.',
        '这种古菌由一个细胞组成。光看它的大小，很难知道它的亲缘关系。')]
    }
  };
  const models = [
    {
      date: text('Early model', '早期模型'),
      name: text('Two kingdoms', '两界模型'),
      note: text('Early schemes often grouped fungi with plants. Ferns and mushrooms grow in place. A snail can move and take in food.',
        '早期的分类法常把真菌归入植物。蕨和平菇都长在原处。蜗牛会移动，也会摄食。'),
      shelves: { plants: ['fern', 'mushroom'], animals: ['snail'], uncertain: ['paramecium', 'bacterium', 'archaeon'] }
    },
    {
      date: text('1969', '1969 年'),
      name: text('Five kingdoms', '五界模型'),
      note: text('Robert Whittaker compared cells, body organization, and nutrition. The mushroom moves to Fungi. The two microbes without nuclei share Monera.',
        '罗伯特·惠特克比较细胞结构、身体组成和营养方式。平菇进入真菌界。两种没有成形细胞核的微生物都归入原核生物界。'),
      shelves: { plants: ['fern'], fungi: ['mushroom'], animals: ['snail'], protists: ['paramecium'], monera: ['bacterium', 'archaeon'] }
    },
    {
      date: text('After 1977', '1977 年以后'),
      name: text('Six kingdoms', '六界模型'),
      note: text('Molecular evidence revealed two distinct branches among microbes without nuclei. This teaching model puts bacteria and archaea in separate kingdoms.',
        '分子证据显示，没有成形细胞核的微生物也分属不同的演化支系。这个教学模型把细菌和古菌分到两个界。'),
      shelves: { plants: ['fern'], fungi: ['mushroom'], animals: ['snail'], protists: ['paramecium'], bacteria: ['bacterium'], archaea: ['archaeon'] }
    }
  ];
  const lenses = {
    cell: {
      name: text('Cell structure', '细胞结构'),
      caption: text('Four specimens have a nucleus. Two lack one.', '四种标本有细胞核，两种没有成形的细胞核。'),
      definition: text('A nucleus holds most of a cell’s inherited information. Cells with nuclei are eukaryotic. Bacteria and archaea have prokaryotic cells, without nuclei.',
        '细胞核保存着细胞的大部分遗传信息。有成形细胞核的细胞叫真核细胞。细菌和古菌属于原核生物，它们的细胞没有成形的细胞核。')
    },
    food: {
      name: text('Food and energy', '养分与能量'),
      caption: text('The mushroom and bacterium both take in dissolved nutrients.', '平菇和细菌都吸收溶解的养分。'),
      definition: text('Nutrition is how organisms get the materials and energy they need. Methane is a by-product of how this archaeon gets energy.',
        '营养方式指生物怎样获得所需的物质与能量。甲烷是这种古菌在获取能量时产生的副产物。')
    },
    body: {
      name: text('Organization', '身体组成'),
      caption: text('A paramecium shares a one-cell label with a bacterium.', '草履虫和细菌都由一个细胞组成。'),
      definition: text('Organization here means whether one cell or many cells make up the organism.',
        '这里的身体组成，指生物由一个细胞还是许多细胞构成。')
    }
  };
  const cases = {
    mushroom: {
      tab: text('Mushroom and fern', '平菇和蕨'),
      objects: ['fern', 'mushroom'],
      title: text('How do oyster mushrooms and ferns get nutrients?', '平菇和蕨怎样获得养分？'),
      story: text('Oyster mushrooms and ferns both grow in place. How they get nutrients is one reason to put them in separate groups.',
        '平菇和蕨都固定在原处生长。它们获得养分的方式不同，这是把它们分到不同类群的依据之一。'),
      claim: text('Give the oyster mushroom a place in the fungus kingdom.', '把平菇归入真菌界。'),
      clues: [
        [text('It stays in place.', '平菇固定在原处。'), text('Staying put explains the old grouping. Ferns also stay put, so this clue alone tells us little about nutrition.', '固定不动能解释早期的分组。蕨也固定不动，单凭这点看不出它们怎样获得养分。')],
        [text('It absorbs dissolved food.', '平菇吸收溶解的养分。'), text('Its threads break down wood outside the cells and absorb the products. This supports the move to Fungi.', '菌丝在细胞外分解木材，再吸收分解产物。这条证据支持把平菇归入真菌界。')],
        [text('It has no chloroplasts.', '平菇没有叶绿体。'), text('A fern makes sugars in chloroplasts. A mushroom lacks them and gets its organic food from other material.', '蕨用叶绿体制造糖。平菇没有叶绿体，它从其他物质中获得有机养分。')]
      ]
    },
    paramecium: {
      tab: text('Paramecium and snail', '草履虫和蜗牛'),
      objects: ['paramecium', 'snail'],
      title: text('How does a paramecium differ from a snail?', '草履虫和蜗牛有什么不同？'),
      story: text('A paramecium swims and takes in food. Under a microscope, one cell does the work of the whole organism.',
        '草履虫会游动，也会摄食。显微镜下能看到，它靠一个细胞完成各项生命活动。'),
      claim: text('Place the paramecium on the protist shelf in the five-kingdom model.', '在五界模型中，把草履虫归入原生生物界。'),
      clues: [
        [text('It takes in food.', '草履虫会摄食。'), text('A snail also takes in food. This explains why the paramecium could seem animal-like.', '蜗牛也会摄食。这解释了为什么草履虫看起来有点像动物。')],
        [text('It consists of one cell.', '草履虫只有一个细胞。'), text('This separates it from multicellular animals such as the snail in Whittaker’s model.', '在惠特克的模型里，这可以把它与蜗牛等多细胞动物区分开。')],
        [text('Its cell has nuclei.', '草履虫的细胞有核。'), text('A nucleus separates this single cell from cells in Monera.', '有无成形的细胞核，可以把草履虫与原核生物区分开。')]
      ]
    },
    archaeon: {
      tab: text('Bacterium and archaeon', '细菌和古菌'),
      objects: ['bacterium', 'archaeon'],
      title: text('Two microbes without nuclei', '两种没有成形细胞核的微生物'),
      story: text('Both microbes are single cells without nuclei. In 1977, Carl Woese and George Fox compared molecules from microbes like these.',
        '两种微生物都是单细胞，都没有成形的细胞核。1977 年，卡尔·伍斯和乔治·福克斯比较了这类微生物的分子。'),
      claim: text('In the six-kingdom model, give bacteria and archaea separate shelves.', '在六界模型中，把细菌和古菌分到两个界。'),
      clues: [
        [text('Both lack a nucleus.', '两者都无成形的细胞核。'), text('This explains why the five-kingdom model placed them together in Monera.', '这可以解释为什么五界模型把它们都归在原核生物界。')],
        [text('Their ribosomal RNA patterns differ.', '两者的核糖体 RNA 有差异。'), text('Comparing many microbes revealed consistent molecular differences. Those patterns supported separate evolutionary lineages.', '比较许多微生物后，研究人员发现了有规律的分子差异。这些差异支持把细菌和古菌分成不同的演化支系。')]
      ]
    }
  };

  const quiz = [
    { q: text('Why did early systems often place mushrooms with plants?', '早期分类为什么常把蘑菇和植物归在一起？'),
      options: [text('Both grow in place', '两者都在原处生长'), text('Both make sugars from light', '两者都利用光制造糖'),
        text('Both swallow food', '两者都把食物吃进体内'), text('Both are single cells', '两者都是单细胞生物')],
      answer: 0, explain: text('Both grow in place. Early models emphasized visible features such as these.', '两者都长在原处。早期模型重视这类容易观察的特征。') },
    { q: text('How does an oyster mushroom get organic nutrients from wood?', '平菇怎样从木材中获得有机养分？'),
      options: [text('It absorbs products of breakdown', '吸收分解后的养分'), text('It swallows pieces of wood', '吞下木片'),
        text('It uses leaves to make sugars', '用叶片制造糖'), text('It makes all its food from air', '从空气制造全部养分')],
      answer: 0, explain: text('Its threads digest food outside the cells and absorb the dissolved products.', '菌丝在细胞外分解食物，然后吸收溶解的产物。') },
    { q: text('Which example shows ingestion?', '哪一个例子属于摄食？'),
      options: [text('A snail takes food into its mouth', '蜗牛把食物吃进嘴里'), text('A fern uses light to make sugars', '蕨利用光制造糖'),
        text('A fungus absorbs dissolved food', '真菌吸收溶解的养分'), text('A fern takes up water', '蕨吸收水分')],
      answer: 0, explain: text('Ingestion means taking food into a body or cell before digesting it.', '摄食是先把食物摄入体内或细胞内，再进行消化。') },
    { q: text('Which evidence helps distinguish a paramecium from a yogurt bacterium?', '哪条证据有助于区分草履虫和酸奶乳杆菌？'),
      options: [text('The paramecium has nuclei', '草履虫有细胞核'), text('The paramecium is alive', '草履虫是生物'),
        text('The paramecium consists of one cell', '草履虫由一个细胞组成'), text('The paramecium needs energy', '草履虫需要能量')],
      answer: 0, explain: text('Both are single cells. The paramecium has nuclei, while the bacterium has no nucleus.', '两者都是单细胞生物。草履虫有细胞核，细菌没有成形的细胞核。') },
    { q: text('What does the six-kingdom model separate that Whittaker grouped together?', '六界模型拆分了惠特克模型中的哪一对生物？'),
      options: [text('Bacteria and archaea', '细菌与古菌'), text('Ferns and snails', '蕨与蜗牛'),
        text('Fungi and plants', '真菌与植物'), text('Protists and animals', '原生生物与动物')],
      answer: 0, explain: text('Both were grouped in Monera. Their molecular differences supported distinct groups.', '两者原先同属原核生物界。分子证据支持把它们分成两个类群。') },
    { q: text('Which clue best supports splitting the old Monera shelf?', '哪条线索最能支持拆分原核生物界？'),
      options: [text('Consistent differences in ribosomal RNA', '核糖体 RNA 有规律的差异'), text('All specimens are tiny', '标本都很小'),
        text('Both cells lack nuclei', '两者都无成形的细胞核'), text('Both are alive', '两者都是生物')],
      answer: 0, explain: text('Ribosomal RNA patterns helped reveal that bacteria and archaea have distinct evolutionary histories.', '核糖体 RNA 的差异说明，细菌和古菌有不同的演化历史。') },
    { q: text('What was a strength of Whittaker’s five-kingdom model?', '惠特克的五界模型有什么长处？'),
      options: [text('It used nutrition and cell structure to refine groups', '用营养方式和细胞结构细分生物类群'),
        text('It used movement as the only rule', '只根据生物能否运动来分类'),
        text('It placed all single cells in one kingdom', '把所有单细胞生物归在一界'),
        text('It grouped all organisms that absorb nutrients together', '把所有能吸收养分的生物归在一起')],
      answer: 0, explain: text('Combining clues let the model separate fungi from plants and distinguish different types of single cells.', '综合多条线索，既能把真菌和植物分开，也能区分不同的单细胞生物。') },
    { q: text('An organism digests wood outside its cells. Then it absorbs the products. Where does it fit best in the five-kingdom model?',
        '一种生物在细胞外分解木材，再吸收产物。按五界模型，它最可能属于哪一界？'),
      options: [text('Fungus kingdom', '真菌界'), text('Plant kingdom', '植物界'), text('Animal kingdom', '动物界'), text('Monera', '原核生物界')],
      answer: 0, explain: text('Digestion outside cells followed by absorption supports grouping it with fungi in this model.', '先在体外分解食物，再吸收养分，这支持把它归入真菌界。') }
  ];

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const shelfHost = $('#shelves');
  const time = $('#model-time');
  const play = $('#play-revision');
  const specimenIds = Object.keys(specimens);
  let modelIndex = 0;
  let selected = 'mushroom';
  let activeLens = 'food';
  let activeCase = 'mushroom';
  let playback;
  let introObserver;
  const pins = new Map(Object.keys(cases).map(id => [id, new Set()]));

  function make(tag, className) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    return node;
  }
  function setCopy(node, copy) {
    const value = L(copy);
    if (node.dataset.copy !== value) {
      node.dataset.copy = value;
      node.textContent = value;
    }
  }
  function icon(id) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const use = document.createElementNS(svg.namespaceURI, 'use');
    svg.setAttribute('class', 'spec-icon');
    svg.setAttribute('aria-hidden', 'true');
    use.setAttribute('href', 'kingdom-model-revisions/specimens.svg#' + id);
    svg.append(use);
    return svg;
  }
  function button(className, onClick) {
    const node = make('button', className);
    node.type = 'button';
    node.addEventListener('click', onClick);
    return node;
  }
  function specimenToken(id, inLens) {
    const token = button(inLens ? 'lens-token' : 'shelf-token', () => chooseSpecimen(id));
    token.dataset.track = id;
    const photo = !inLens && $(`#photo-specimens [data-track="${id}"] img`);
    const portrait = photo ? photo.cloneNode() : icon(id);
    if (photo) {
      portrait.className = 'shelf-photo';
      portrait.removeAttribute('fetchpriority');
    }
    token.append(portrait, make('span', 'spec-name'));
    if (inLens) token.append(make('span', 'lens-value'));
    return token;
  }
  const shelfTokens = Object.fromEntries(specimenIds.map(id => [id, specimenToken(id, false)]));
  const lensTokens = Object.fromEntries(specimenIds.map(id => [id, specimenToken(id, true)]));
  const shelfNodes = Object.fromEntries(Object.keys(groups).map(id => {
    const shelf = make('div', 'shelf');
    shelf.dataset.group = id;
    shelf.append(make('h3'), make('div', 'shelf-specimens'));
    return [id, shelf];
  }));
  const stops = models.map((model, i) => {
    const stop = button('exhibit-button', () => chooseModel(i));
    stop.append(make('strong'), make('span'));
    $('#year-stops').append(stop);
    return stop;
  });
  const lensButtons = Object.fromEntries(Object.keys(lenses).map(id => {
    const control = button('exhibit-button', () => {
      activeLens = id;
      renderLens(true);
    });
    $('#lens-controls').append(control);
    return [id, control];
  }));
  const caseButtons = Object.fromEntries(Object.keys(cases).map(id => {
    const control = button('exhibit-button', () => {
      if (id === activeCase) return;
      activeCase = id;
      renderCase();
    });
    $('#case-selector').append(control);
    return [id, control];
  }));

  function updatePlay() {
    play.toggleAttribute('data-playing', playback !== undefined);
    setCopy($('#play-text'), playback !== undefined ? labels.stop : labels.replay);
  }
  function stopPlayback() {
    introObserver?.disconnect();
    clearTimeout(playback);
    playback = undefined;
    updatePlay();
  }
  function moveTokens(tokens, arrange, animate = true) {
    const before = new Map();
    if (animate && !motion.matches) {
      for (const token of Object.values(tokens)) {
        if (token.isConnected) before.set(token, token.getBoundingClientRect());
        token.getAnimations?.().forEach(animation => animation.cancel());
      }
    }
    const focused = document.activeElement;
    arrange();
    if (focused?.matches('button[data-track]') && focused.isConnected && document.activeElement !== focused) {
      focused.focus({ preventScroll: true });
    }
    for (const [token, rect] of before) {
      const next = token.getBoundingClientRect();
      const x = rect.left - next.left;
      const y = rect.top - next.top;
      if (Math.abs(x) + Math.abs(y) < 1) continue;
      token.animate?.([{ transform: `translate(${x}px, ${y}px)`, zIndex: 4 }, { transform: 'translate(0, 0)', zIndex: 4 }],
        { duration: 560, easing: 'cubic-bezier(.2,.73,.25,1)' });
    }
  }
  function arrangeShelves() {
    shelfHost.dataset.era = modelIndex;
    const visible = Object.entries(models[modelIndex].shelves);
    for (const [id, members] of visible) {
      const shelf = shelfNodes[id];
      shelfHost.append(shelf);
      const row = shelf.lastElementChild;
      row.append(...members.map(member => shelfTokens[member]));
    }
    for (const child of Array.from(shelfHost.children)) {
      if (!Object.hasOwn(models[modelIndex].shelves, child.dataset.group)) child.remove();
    }
  }
  function trackingCopy(id, group) {
    const name = specimens[id].name;
    const shelf = groups[group];
    return group === 'uncertain'
      ? text(`${name.en} is hard to place.`, `${name.zh}在这个模型里难以归类。`)
      : text(`${name.en} → ${shelf.en}`, `${name.zh}归入${shelf.zh}`);
  }
  function renderTracking() {
    const group = Object.keys(models[modelIndex].shelves).find(id => models[modelIndex].shelves[id].includes(selected));
    const status = $('#track-note');
    setCopy(status, trackingCopy(selected, group));
    status.dataset.group = group;
    for (const token of $$('[data-track]')) token.setAttribute('aria-pressed', String(token.dataset.track === selected));
  }
  function renderModel() {
    const model = models[modelIndex];
    time.value = String(modelIndex);
    time.style.setProperty('--progress', `${modelIndex * 50}%`);
    time.setAttribute('aria-valuetext', `${L(model.date)}, ${L(model.name)}`);
    stops.forEach((stop, i) => {
      setCopy(stop.firstElementChild, models[i].name);
      setCopy(stop.lastElementChild, models[i].date);
      stop.setAttribute('aria-pressed', String(i === modelIndex));
    });
    for (const [id, shelf] of Object.entries(shelfNodes)) setCopy(shelf.firstElementChild, groups[id]);
    for (const id of specimenIds) setCopy($('.spec-name', shelfTokens[id]), specimens[id].name);
    setCopy($('#model-note'), model.note);
  }
  function chooseModel(i, automatic = false) {
    if (!automatic) stopPlayback();
    if (i === modelIndex) return;
    modelIndex = i;
    moveTokens(shelfTokens, () => {
      renderModel();
      arrangeShelves();
      renderTracking();
    });
  }
  function chooseSpecimen(id) {
    stopPlayback();
    selected = id;
    renderLens();
  }
  function renderLens(animate = false) {
    const field = $('#lens-field');
    const lens = lenses[activeLens];
    for (const [id, control] of Object.entries(lensButtons)) {
      setCopy(control, lenses[id].name);
      control.setAttribute('aria-pressed', String(id === activeLens));
    }
    for (const id of specimenIds) {
      const token = lensTokens[id];
      const [feature] = specimens[id][activeLens];
      token.dataset.feature = feature;
      setCopy($('.spec-name', token), specimens[id].name);
      setCopy($('.lens-value', token), features[feature]);
    }
    const featureOrder = Object.keys(features);
    const order = specimenIds.slice().sort((a, b) => featureOrder.indexOf(lensTokens[a].dataset.feature) -
      featureOrder.indexOf(lensTokens[b].dataset.feature));
    moveTokens(lensTokens, () => {
      order.forEach((id, i) => {
        const token = lensTokens[id];
        if (field.children[i] !== token) field.insertBefore(token, field.children[i] || null);
      });
    }, animate);
    if ($('#detail-icon').dataset.specimen !== selected) {
      $('#detail-icon').dataset.specimen = selected;
      $('#detail-icon').replaceChildren(icon(selected));
    }
    setCopy($('#detail-name'), specimens[selected].name);
    setCopy($('#detail-fact'), specimens[selected][activeLens][1]);
    setCopy($('#lens-caption'), lens.caption);
    setCopy($('#lens-definition'), lens.definition);
    renderTracking();
  }
  function renderPinned() {
    const chosen = pins.get(activeCase);
    const list = $('#pinned');
    const pinPrompt = $('#pin-prompt');
    pinPrompt.hidden = chosen.size > 0;
    list.hidden = chosen.size === 0;
    const items = [];
    const current = cases[activeCase];
    $('#evidence-complete').hidden = chosen.size !== current.clues.length;
    current.clues.forEach(([, explanation], i) => {
      $('#clues').children[i].setAttribute('aria-pressed', String(chosen.has(i)));
      if (chosen.has(i)) {
        const item = make('li');
        setCopy(item, explanation);
        items.push(item);
      }
    });
    list.replaceChildren(...items);
  }
  function renderCase() {
    const current = cases[activeCase];
    for (const [id, control] of Object.entries(caseButtons)) {
      setCopy(control, cases[id].tab);
      control.setAttribute('aria-pressed', String(id === activeCase));
    }
    const objects = current.objects.map(id => {
      const object = make('div', 'case-object');
      const caption = make('span');
      setCopy(caption, specimens[id].name);
      const photo = $(`#photo-specimens [data-track="${id}"] img`);
      if (photo) {
        const image = photo.cloneNode();
        image.removeAttribute('fetchpriority');
        object.append(image, caption);
      } else {
        object.append(icon(id), caption);
      }
      return object;
    });
    const mark = make('span', 'pair-mark');
    mark.textContent = '·';
    mark.setAttribute('aria-hidden', 'true');
    $('#case-visual').replaceChildren(objects[0], mark, objects[1]);
    setCopy($('#case-title'), current.title);
    setCopy($('#case-story'), current.story);
    setCopy($('#claim'), current.claim);
    const clues = current.clues.map(([copy], i) => {
      const control = button('exhibit-button', () => {
        const chosen = pins.get(activeCase);
        if (chosen.has(i)) chosen.delete(i);
        else chosen.add(i);
        renderPinned();
      });
      setCopy(control, copy);
      return control;
    });
    const focusedClue = Array.from($('#clues').children).indexOf(document.activeElement);
    $('#clues').replaceChildren(...clues);
    renderPinned();
    clues[focusedClue]?.focus({ preventScroll: true });
  }

  function playRevisions() {
    const wasPlaying = playback !== undefined;
    stopPlayback();
    if (wasPlaying) return;
    chooseModel(0, true);
    playback = setTimeout(() => {
      chooseModel(1, true);
      playback = setTimeout(() => {
        chooseModel(2, true);
        stopPlayback();
      }, 2500);
    }, 1050);
    updatePlay();
  }

  time.addEventListener('input', () => chooseModel(Number(time.value)));
  time.addEventListener('pointerdown', stopPlayback);
  time.addEventListener('focus', stopPlayback);
  shelfHost.addEventListener('focusin', stopPlayback);
  play.addEventListener('click', playRevisions);
  motion.addEventListener?.('change', () => {
    if (motion.matches) {
      stopPlayback();
      for (const token of [...Object.values(shelfTokens), ...Object.values(lensTokens)]) {
        token.getAnimations?.().forEach(animation => animation.cancel());
      }
    }
  });
  $$('#photo-specimens [data-track]').forEach(photo => photo.addEventListener('click', () => chooseSpecimen(photo.dataset.track)));
  const archiveDialog = $('#archive-dialog');
  const openArchive = $('#open-archive');
  openArchive.addEventListener('click', event => {
    if (typeof archiveDialog.showModal !== 'function' || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    archiveDialog.showModal();
  });
  archiveDialog.addEventListener('close', () => openArchive.focus({ preventScroll: true }));
  $('#start-video').addEventListener('click', () => {
    const frame = make('iframe');
    frame.title = L(labels.video);
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    frame.allowFullscreen = true;
    frame.src = `https://www.youtube-nocookie.com/embed/DVouQRAKxYo?start=231&autoplay=1&rel=0&hl=${Lab.lang === 'zh' ? 'zh-CN' : 'en'}`;
    $('#classification-player').replaceChildren(frame);
    frame.focus();
  });

  const staticCopy = $$('main.kingdom [data-zh], main.kingdom [data-zh-html]').map(node => {
    const translation = node.dataset.zh ?? new DOMParser().parseFromString(node.dataset.zhHtml, 'text/html').body.textContent;
    return text(node.textContent.trim(), translation);
  });
  function bilingualRows(data) {
    if (data === null || typeof data !== 'object') return [];
    if (typeof data.en === 'string' && typeof data.zh === 'string') return [[data.en, 'en'], [data.zh, 'zh']];
    return Object.values(data).flatMap(bilingualRows);
  }
  const quizRows = bilingualRows(quiz);
  for (const language of ['en', 'zh']) {
    for (const question of quiz) {
      quizRows.push([Lab.UI.wrong[language] + question.options[question.answer][language], language]);
    }
  }
  Lab.readAll(() => bilingualRows([labels, groups, staticCopy, Lab.UI.right, Lab.UI.nextQ, Lab.UI.again]));
  Lab.readAll(() => $$('#photo-credits li').flatMap(item => {
    const unit = Lab.readUnits(item);
    return unit ? unit.parts.map(part => [part, unit.lang]) : [];
  }));
  if (Lab.collectAll) {
    Lab.registerPool(() => [
      ...bilingualRows([features, specimens, models, lenses, cases]),
      ...quizRows
    ]);
  }

  Lab.onLang(() => {
    if (!Lab.topic) document.title = `${L(labels.title)} · ${L(Lab.UI.home)}`;
    const nav = $('.lab-nav');
    nav.setAttribute('aria-label', L(labels.nav));
    $('.home', nav).setAttribute('aria-label', L(Lab.UI.home));
    if (Lab.subject) $('.crumb a', nav).setAttribute('aria-label', L(Lab.subject));
    for (const [selector, copy] of [['.lab-voice', labels.voice], ['.lab-theme', Lab.UI.theme]]) {
      const control = $(selector, nav);
      control.title = L(copy);
      control.setAttribute('aria-label', L(copy));
    }
    $$('.lab-lang button', nav).forEach(control => {
      control.setAttribute('aria-pressed', String(control.dataset.lang === Lab.lang));
    });
    $('#lens-controls').setAttribute('aria-label', L(labels.lenses));
    $('#case-selector').setAttribute('aria-label', L(labels.cases));
    $('#clues').setAttribute('aria-label', L(labels.clues));
    $$('.archive-figure img').forEach(image => { image.alt = L(labels.archive); });
    const frame = $('#classification-player iframe');
    if (frame) frame.title = L(labels.video);
    updatePlay();
    renderModel();
    renderLens();
    renderCase();
  });
  Lab.ready(() => {
    const breadcrumb = $('.lab-nav .crumb');
    if (!Lab.topic && breadcrumb) {
      const current = make('span', 't');
      const name = make('span');
      name.textContent = labels.title.en;
      name.dataset.zh = labels.title.zh;
      current.setAttribute('aria-current', 'page');
      current.append('/ ', name);
      breadcrumb.append(current);
    }
    arrangeShelves();
    renderTracking();
    const quizHost = $('#kingdom-quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const question = $('.qtext', quizHost);
    question.tabIndex = -1;
    const feedback = $('.feedback', quizHost);
    const explanation = $('.explain', quizHost);
    feedback.id = 'quiz-feedback';
    explanation.id = 'quiz-explanation';
    feedback.setAttribute('role', 'status');
    const next = $('.qnext', quizHost);
    next.setAttribute('aria-describedby', 'quiz-feedback quiz-explanation');
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) next.focus();
      if (event.target.closest('.qnext')) question.focus();
    });
    if (motion.matches || Lab.collectAll || !window.IntersectionObserver) return;
    introObserver = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.intersectionRatio >= .4)) return;
      introObserver.disconnect();
      if (!$('#models').contains(document.activeElement) && !motion.matches) playRevisions();
    }, { threshold: .4 });
    introObserver.observe(shelfHost);
  });
})();
