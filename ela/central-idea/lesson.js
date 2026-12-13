(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const esc = value => String(value).replace(/[&<>"]/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'
  })[char]);
  const t = value => esc(L(value));
  const joined = items => items.join(Lab.lang === 'zh' ? '' : ' ');

  // Overlaid views all reserve space; only the active one can receive focus or be read.
  function showView(root, index) {
    $$('[data-view]', root).forEach(view => { view.inert = Number(view.dataset.view) !== index; });
  }

  function speak(parts, lang = Lab.lang) {
    let index = 0;
    const next = ok => {
      if (ok !== false && index < parts.length) {
        Lab.speak(parts[index++], { lang, onend: next });
      }
    };
    next(true);
  }

  // The opening edit runs once, and the slider can take over immediately.
  const heroCopy = $('#hero-copy');
  const heroRange = $('#hero-range');
  const heroPlay = $('#hero-play');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const heroSteps = [o('Full passage', '原文'), o('Key details', '关键信息'), o('One sentence', '一句话概括')];
  const playLabels = [o('Play the edit', '播放示范'), o('Pause the edit', '暂停示范')];
  let heroTimer = null;

  function paintHero(animate = false) {
    const step = Number(heroRange.value);
    showView(heroCopy, step);
    showView(heroPlay, heroTimer === null ? 0 : 1);
    heroPlay.setAttribute('aria-label', L(playLabels[heroTimer === null ? 0 : 1]));
    heroRange.setAttribute('aria-valuetext', L(heroSteps[step]));
    $('#hero-value').textContent = L(heroSteps[step]);
    if (animate) {
      const active = $('[data-view]:not([inert])', heroCopy);
      active.setAttribute('data-enter', '');
      active.addEventListener('animationend', () => active.removeAttribute('data-enter'), { once: true });
    }
  }

  function stopHero() {
    clearTimeout(heroTimer);
    heroTimer = null;
    paintHero();
  }

  function runHero() {
    const showpiece = $('.ci-showcase');
    if (!motion.matches) showpiece.setAttribute('data-toured', '');
    if (Number(heroRange.value) === 2) heroRange.value = 0;
    function advance() {
      heroRange.stepUp();
      if (Number(heroRange.value) === 2) heroTimer = null;
      else heroTimer = setTimeout(advance, 1800);
      paintHero(!motion.matches);
    }
    heroTimer = setTimeout(advance, 2600);
    paintHero();
  }
  heroPlay.addEventListener('click', () => heroTimer === null ? runHero() : stopHero());
  heroRange.addEventListener('input', () => {
    stopHero();
    paintHero(!motion.matches);
  });
  heroRange.addEventListener('pointerdown', stopHero);
  heroRange.addEventListener('focus', stopHero);
  motion.addEventListener('change', event => { if (event.matches) stopHero(); });
  $('#hero-read').addEventListener('click', () => {
    stopHero();
    const unit = Lab.readUnits($('[data-view]:not([inert]) > p:last-child', heroCopy));
    if (unit) speak(unit.parts, unit.lang);
  });
  Lab.onLang(() => paintHero());
  Lab.ready(() => {
    if (motion.matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect();
        // A student who has already edited the passage keeps that view.
        if (heroRange.value === '0' && !$('.ci-showcase').contains(document.activeElement) && heroTimer === null) runHero();
      }
    }, { threshold: .1 });
    observer.observe($('.ci-showcase'));
  });

  // Read the five paragraph-level models in any order.
  const beeRange = $('#bee-range');
  const beeHost = $('#bees');
  const beeLens = $('#bee-lens');
  const beeArticle = $('#bee-article-text');
  const origBtn = $('#origBtn');
  let showEnglish = false;
  const beeTopicTag = [
    o('Food crops', '粮食作物'), o('Life in the colony', '蜂群分工'), o('The waggle dance', '摇摆舞'),
    o('Threats to hives', '蜂群面临的威胁'), o('Protecting bees', '保护蜜蜂')
  ];
  const beeNotes = [
    o('The first sentence gives the main point. Pollen, fruit, and crop examples explain how bees help grow food.', '第一句点明段意。花粉、果实和作物举例说明了蜜蜂怎样帮助我们种出食物。'),
    o('A colony is a group of bees living together. The last sentence names how they divide the work.', '生活在一起的蜜蜂组成蜂群。最后一句概括了蜂群的分工。'),
    o('The first sentence names the topic and the point. Direction and distance explain what the dance tells other bees.', '第一句交代话题和段意。接着写摇摆舞怎样传递方向和距离。'),
    o('The second sentence names the threats. The parasite examples and survey evidence follow.', '第二句点明蜂群面临威胁。后面介绍寄生虫等威胁，并用调查数据来支撑。'),
    o('The final sentence ties protection back to food. It also gives the whole article a sense of closure.', '末句把保护蜜蜂和粮食联系起来，也照应了全文的开头。')
  ];
  const beeCentral = o(
    'Organized honeybee colonies help grow our food. They face threats, and people are working to protect them.',
    '有分工的蜜蜂群体帮助我们种出食物。蜂群面临威胁，人们正在设法保护它们。'
  );

  const paragraphText = paragraph => joined(paragraph.s.map(L));
  function selectBee() {
    const index = Number(beeRange.value) - 1;
    showView(beeHost, index);
    showView($('#bee-notes'), index);
    $('#bee-value').textContent = (index + 1) + ' / ' + BEES.length;
    beeRange.setAttribute('aria-valuetext', (index + 1) + ' · ' + L(beeTopicTag[index]));
  }

  function renderBeeArticle() {
    const english = Lab.lang === 'zh' && showEnglish;
    origBtn.hidden = Lab.lang !== 'zh';
    origBtn.textContent = english ? '隐藏英文原文' : '显示英文原文';
    origBtn.setAttribute('aria-pressed', String(english));
    beeArticle.innerHTML = BEES.map((paragraph, index) => '<div data-passage>'
      + '<p><strong data-noread>¶ ' + (index + 1) + ' </strong>' + esc(paragraphText(paragraph)) + '</p>'
      + (english ? '<p class="ci-original" lang="en">' + esc(paragraph.s.map(line => line.en).join(' ')) + '</p>' : '')
      + '</div>').join('');
  }

  beeHost.setAttribute('data-highlight', '');
  beeLens.addEventListener('click', () => {
    const enabled = beeHost.toggleAttribute('data-highlight');
    beeLens.setAttribute('aria-pressed', String(enabled));
  });
  beeRange.addEventListener('input', selectBee);
  origBtn.addEventListener('click', () => { showEnglish = !showEnglish; renderBeeArticle(); });
  $('#beeSay').addEventListener('click', () => {
    speak(BEES[Number(beeRange.value) - 1].s.map(L));
  });
  Lab.onLang(() => {
    beeHost.innerHTML = BEES.map((paragraph, index) => {
      const lines = paragraph.s.map((line, i) => i === paragraph.main
        ? '<span data-topic-line>' + t(line) + '</span>' : t(line));
      return '<div data-view="' + index + '"><p>' + t(beeTopicTag[index])
        + '</p><p data-paragraph-text>' + joined(lines) + '</p></div>';
    }).join('');
    $('#bee-notes').innerHTML = beeNotes.map((note, index) =>
      '<p data-view="' + index + '">' + t(note) + '</p>').join('');
    $('#bee-central').textContent = L(beeCentral);
    selectBee();
    renderBeeArticle();
  });

  // Keep all bars visible while the reader compares individual winters.
  const winters = [
    ['1996–97', '18.19', o('This high point gives the later numbers a reference.', '这个高值为比较后来的数据提供了参照。')],
    ['2013–14', '0.67', o('The area fell from just over 18 hectares to less than one.', '覆盖面积从略高于 18 公顷降到不足 1 公顷。')],
    ['2018–19', '6.05', o('The area rose in this season. A long-term decline can include rebounds.', '这一季的面积回升了。长期下降的过程中也可能有反弹。')],
    ['2023–24', '0.90', o('This winter was another of the lowest in the survey.', '这一季的面积也是调查记录中的低值。')],
    ['2024–25', '1.79', o('The area nearly doubled from the previous winter.', '与上一个越冬季相比，面积接近翻倍。')],
    ['2025–26', '2.93', o('The area rose again. It was still far below the 1996–97 high.', '面积再次回升，但仍远低于 1996—97 年的高值。')]
  ];
  const chart = $('#chart');
  const seasonRange = $('#season-range');
  const seasonReading = ([year, area]) => o(year + ', ' + area + ' hectares', year + ' 年，' + area + ' 公顷');
  const unitShort = o('ha', '公顷');

  function selectWinter() {
    const index = Number(seasonRange.value);
    const [year, area] = winters[index];
    $('#season-value').textContent = year + ' · ' + area + ' ' + L(unitShort);
    seasonRange.setAttribute('aria-valuetext', L(seasonReading(winters[index])));
    $$('.ci-chart-row', chart).forEach((row, i) => row.setAttribute('aria-pressed', String(i === index)));
    showView($('#season-notes'), index);
  }
  seasonRange.addEventListener('input', selectWinter);
  chart.addEventListener('click', event => {
    const row = event.target.closest('button[data-winter]');
    if (!row) return;
    seasonRange.value = row.dataset.winter;
    selectWinter();
  });
  Lab.onLang(() => {
    chart.innerHTML = '<div class="ci-chart-head"><span>' + t(o('Winter', '越冬季'))
      + '</span><span class="ci-scale" aria-hidden="true"><span>0</span><span>10</span><span>20</span></span><span>'
      + t(unitShort) + '</span></div>' + winters.map(([year, area], index) =>
      '<button type="button" class="ci-chart-row" data-winter="' + index + '" aria-label="' + t(seasonReading(winters[index]))
      + '"><span>' + year + '</span><span class="ci-chart-rail" aria-hidden="true"><i style="width:'
      + (Number(area) / 20 * 100) + '%"></i></span><span>' + area + '</span></button>').join('');
    $('#season-notes').innerHTML = winters.map(([, , note], index) =>
      '<p data-view="' + index + '">' + t(note) + '</p>').join('');
    selectWinter();
  });

  // A complete draft is already on the desk. Every proposed edit is reversible.
  const modelDraft = CARDS.map(card => Boolean(card.k));
  const cardReasons = [
    o('Names the route and season.', '交代路线和季节。'),
    o('Explains the relay across generations.', '说明迁徙要靠几代接力。'),
    o('Adds a trend and a threat from the source.', '写出原文中的趋势和一项威胁。'),
    o('Closes with an action from the article.', '用原文介绍的保护行动收束。')
  ];
  const emptyDraft = o('The draft is empty.', '草稿目前没有句子。');
  const draft = modelDraft.slice();
  const cardGroups = [$('#sbCards'), $('#sbAlternatives')];
  const draftBox = $('#sbBox');
  const draftWords = $('#sbWc');
  const countWords = value => (value.match(Lab.lang === 'zh' ? /\p{Script=Han}/gu : /\S+/g) || []).length;
  const draftLines = () => CARDS.filter((_, index) => draft[index]).map(card => card.t);

  function paintDraft() {
    const lines = draftLines();
    draftBox.innerHTML = lines.length ? lines.map(line => '<li>' + t(line) + '</li>').join('') : '<li>' + t(emptyDraft) + '</li>';
    const n = countWords(joined(lines.map(L)));
    const total = countWords(joined(MON.map(L)));
    draftWords.textContent = Lab.lang === 'zh' ? n + ' 字 · 原文 ' + total + ' 字' : n + ' words · ' + total + ' in the article';
    $('#sb-read').disabled = !lines.length;
  }

  cardGroups.forEach(group => group.addEventListener('change', event => {
    const checkbox = event.target;
    if (!checkbox.matches('input[data-card]')) return;
    draft[Number(checkbox.dataset.card)] = checkbox.checked;
    paintDraft();
  }));
  $('#sb-reset').addEventListener('click', () => {
    modelDraft.forEach((keep, index) => { draft[index] = keep; });
    $$('input[data-card]').forEach(input => { input.checked = draft[Number(input.dataset.card)]; });
    paintDraft();
  });
  $('#sb-read').addEventListener('click', () => speak(draftLines().map(L)));
  const renderReading = (host, items) => {
    host.innerHTML = items.map(paragraph => '<p>' + t(paragraph) + '</p>').join('');
  };
  Lab.onLang(() => {
    renderReading($('#monarch'), MON);
    const cards = CARDS.map((card, index) =>
      '<label class="ci-check"><input type="checkbox" data-card="' + index + '"' + (draft[index] ? ' checked' : '')
      + ' aria-describedby="ci-card-note-' + index + '"><span><span>' + t(card.t)
      + '</span><small id="ci-card-note-' + index + '">' + t(card.why || cardReasons[index]) + '</small></span></label>');
    const modelLength = modelDraft.filter(Boolean).length;
    cardGroups[0].innerHTML = '<div class="ci-cards">' + cards.slice(0, modelLength).join('') + '</div>';
    cardGroups[1].innerHTML = '<div class="ci-cards">' + cards.slice(modelLength).join('') + '</div>';
    paintDraft();
  });

  // Any card can move to any layer. Pillars hold one card and swap when filled.
  const bins = [
    o('What happened', '事件'), o('Cause', '原因'), o('What changed', '灾后变化'), o('Background and side details', '背景与补充细节')
  ];
  const modelPlacement = [0, 1, 2, 3, 3, 3];
  const placement = modelPlacement.slice();
  const pyPool = $('#pyPool');
  const pyRow = $('#pyRow');
  const pyTray = $('#pyTray');
  const pyNotes = $('#pyNotes');
  const pyStatus = $('#pyStatus');
  const pyLabel = o('Choose details that explain why the tank burst and how building rules changed after the flood.', '选出能说明储罐为什么破裂、洪灾后规定怎样改变的细节。');
  const emptySlot = o('Space for a detail', '这里可以放一条细节');
  let selected = -1;
  let inspected = -1;
  let dragCard = null;

  function selectDetail(index) {
    selected = index === selected ? -1 : index;
    inspected = index;
    updatePyramid();
  }
  function placeDetail(index, bin) {
    const previous = placement[index];
    if (bin !== 3) {
      const other = placement.indexOf(bin);
      if (other !== -1) placement[other] = previous;
    }
    placement[index] = bin;
    selected = -1;
    inspected = index;
    updatePyramid();
    pyStatus.textContent = Lab.lang === 'zh'
      ? '已将细节移到：' + L(bins[bin]) + '。' + L(PY[index].why)
      : 'Moved to ' + L(bins[bin]) + '. ' + L(PY[index].why);
  }
  function updatePyramid() {
    $$('.ci-slot').forEach(button => {
      const bin = Number(button.dataset.bin);
      const placed = PY.filter((_, index) => placement[index] === bin);
      const items = placed.length ? placed.map(card => L(card.t)) : [L(emptySlot)];
      $('.ci-slot-copy', button).textContent = joined(items);
    });
    $$('.ci-pool button').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.card) === selected)));
    showView(pyNotes, inspected + 1);
  }

  pyPool.addEventListener('click', event => {
    const card = event.target.closest('button[data-card]');
    if (card) selectDetail(Number(card.dataset.card));
  });
  pyPool.addEventListener('dragstart', event => {
    const target = event.target.closest('button[data-card]');
    if (!target) return;
    dragCard = Number(target.dataset.card);
    event.dataTransfer.setData('text/plain', target.dataset.card);
    event.dataTransfer.effectAllowed = 'move';
  });
  pyPool.addEventListener('dragend', () => {
    dragCard = null;
    $$('.ci-over').forEach(node => node.classList.remove('ci-over'));
  });
  [pyRow, pyTray].forEach(container => {
    container.addEventListener('click', event => {
      const slot = event.target.closest('[data-bin]');
      if (slot && selected >= 0) placeDetail(selected, Number(slot.dataset.bin));
    });
    container.addEventListener('dragover', event => {
      const slot = event.target.closest('[data-bin]');
      if (!slot || dragCard === null) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
      slot.classList.add('ci-over');
    });
    container.addEventListener('dragleave', event => {
      const slot = event.target.closest('[data-bin]');
      if (slot && !slot.contains(event.relatedTarget)) slot.classList.remove('ci-over');
    });
    container.addEventListener('drop', event => {
      const slot = event.target.closest('[data-bin]');
      if (!slot || dragCard === null) return;
      event.preventDefault();
      slot.classList.remove('ci-over');
      placeDetail(dragCard, Number(slot.dataset.bin));
      dragCard = null;
    });
  });
  $('#py-reset').addEventListener('click', () => {
    modelPlacement.forEach((bin, index) => { placement[index] = bin; });
    selected = -1;
    inspected = -1;
    updatePyramid();
    pyStatus.textContent = L(o('Model restored.', '已恢复示范布局。'));
  });
  Lab.onLang(() => {
    renderReading($('#molasses'), MOL);
    $('#pyTop').textContent = L(PY_TOP);
    const targets = bins.map((label, index) =>
      '<button class="ci-slot" type="button" data-bin="' + index + '"><strong>' + t(label) + '</strong>'
      + '<span class="ci-slot-copy"></span></button>');
    pyRow.innerHTML = targets.slice(0, 3).join('');
    pyTray.innerHTML = targets[3];
    pyPool.innerHTML = PY.map((card, index) => '<button class="ci-btn" type="button" data-card="'
      + index + '" draggable="true">' + t(card.t) + '</button>').join('');
    pyNotes.innerHTML = [pyLabel, ...PY.map(card => card.why)].map((note, index) =>
      '<p data-view="' + index + '">' + t(note) + '</p>').join('');
    pyStatus.textContent = '';
    updatePyramid();
  });

  const photosHere = [
    'monarch-grove.jpg', 'honeybee.jpg', 'boston-street.jpg', 'milkweed.jpg', 'hive.jpg', 'boston-railway.jpg'
  ];
  const mediaTitles = [
    o('Monarchs in Mexico', '墨西哥的越冬蝶群'), o('Pollen on a honeybee', '蜜蜂身上的花粉'),
    o('Boston after the flood', '糖浆洪灾后的波士顿'), o('Monarch caterpillars', '帝王蝶幼虫'),
    o('Inside a honeybee hive', '蜂巢内部'), o('Damage to the railway', '受损的高架铁路'),
    o('Monarch migration', '帝王蝶迁徙'), o('The vanishing honeybees', '消失的蜜蜂')
  ];
  const galleryItems = PHOTOS.map((item, i) => item.yt ? item : { ...item, src: 'central-idea/' + photosHere[i] });
  const videoPosters = [3, 4];
  const gallery = $('#gallery');
  const mediaOrder = [0, 6, 1, 7, 2, 5, 3, 4];

  gallery.addEventListener('click', event => {
    const button = event.target.closest('button[data-media]');
    if (!button) return;
    LabPhotos.open(mediaOrder.map(index => galleryItems[index]), mediaOrder.indexOf(Number(button.dataset.media)));
    const overlay = $('.lp-view');
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    const prepare = () => {
      overlay.setAttribute('aria-label', L(o('Media viewer', '影像浏览器')));
      $('.pv', overlay)?.setAttribute('aria-label', L(o('Previous item', '上一项')));
      $('.nx', overlay)?.setAttribute('aria-label', L(o('Next item', '下一项')));
      $$('.cap > small', overlay).forEach(credit => credit.setAttribute('data-noread', ''));
      if (!overlay.contains(document.activeElement)) $('.x', overlay).focus();
    };
    prepare();
    overlay.addEventListener('keydown', key => {
      if (key.key !== 'Tab') return;
      const focusable = $$('button, a[href], iframe', overlay);
      const start = focusable[0], end = focusable[focusable.length - 1];
      if ((key.shiftKey && document.activeElement === start) || (!key.shiftKey && document.activeElement === end)) {
        key.preventDefault();
        (key.shiftKey ? end : start).focus();
      }
    });
    const changes = new MutationObserver(() => {
      if (overlay.isConnected) return prepare();
      changes.disconnect();
      button.focus();
    });
    changes.observe(overlay, { childList: true });
    changes.observe(document.body, { childList: true });
  });

  LINKS.push(
    { u:'https://www.nrcs.usda.gov/conservation-basics/animals/insects-pollinators', t:o('USDA: Pollinators', '美国农业部：传粉者'), d:o('See how pollen moves between flowers and helps crops grow.', '了解花粉怎样在花朵之间传递，并帮助作物结果。') },
    { u:'https://www.fda.gov/animal-veterinary/animal-health-literacy/helping-agricultures-helpful-honey-bees', t:o('FDA: Honeybee colonies', '美国食品药品管理局：蜜蜂群体'), d:o('Read about hive roles and threats to bees.', '了解蜂群的分工与面临的威胁。') },
    { u:'https://apiaryinspectors.org/US-beekeeping-survey-23-24/', t:o('US beekeeping survey', '美国养蜂调查'), d:o('See how researchers estimate losses in managed honeybee colonies.', '了解研究人员怎样估算人工管理蜂群的损失。') },
    { u:'https://www.nobelprize.org/uploads/2018/06/frisch-lecture.pdf', t:o('Karl von Frisch’s Nobel lecture', '卡尔·冯·弗里希的诺贝尔奖演讲'), d:o('See the original waggle-dance diagrams.', '查看摇摆舞的原始示意图。') },
    { u:'https://pubmed.ncbi.nlm.nih.gov/16330767/', t:o('Honeybee flight study', '蜜蜂飞行研究'), d:o('The study measured roughly 230 wingbeats per second during hovering.', '研究记录了蜜蜂悬停时每秒约 230 次振翅。') },
    { u:'https://www.ars.usda.gov/ARSUserFiles/60500500/PDFFiles/401-500/479-Rinderer--Breeding%20for%20resistance.pdf', t:o('USDA: Varroa resistance', '美国农业部：抗瓦螨研究'), d:o('Read how researchers are studying ways to protect managed honeybee colonies.', '了解研究人员如何探索保护人工管理蜂群的方法。') },
    { u:'https://monarchjointventure.org/monarch-biology/monarch-migration/', t:o('Monarch Joint Venture: Migration', '帝王蝶保护合作组织：迁徙'), d:o('Follow eastern monarchs through the seasons.', '按季节追踪东部帝王蝶的迁徙。') },
    { u:'https://gadoe.org/learning/english-language-arts/', t:o('Georgia ELA standards', '佐治亚州英语语言艺术标准'), d:o('Find the informational reading and writing standards.', '查看信息类文本的阅读与写作标准。') },
    { u:'https://www.moe.gov.cn/jyb_xxgk/s5743/s5744/A06/202304/W020230420309231498801.pdf#page=32', t:o('China’s Grade 8 expository writing unit', '中国八年级说明文单元'), d:o('In “Chinese Stone Arch Bridges,” engineer Mao Yisheng uses Zhaozhou Bridge to illustrate features of the design.', '桥梁专家茅以昇在《中国石拱桥》中用赵州桥说明这种桥的设计特点。') }
  );

  Lab.onLang(() => {
    gallery.innerHTML = mediaOrder.map(index => {
      const item = galleryItems[index];
      const video = Boolean(item.yt);
      const poster = video ? galleryItems[videoPosters[index - photosHere.length]] : item;
      const action = video ? o('Play video', '播放影片') : o('Enlarge photo', '放大照片');
      const href = video ? 'https://www.youtube.com/watch?v=' + item.yt : item.page;
      const sourceLabel = video ? o('Watch on YouTube', '在 YouTube 观看') : o('Photo source', '照片来源');
      const credit = item.license === 'Public domain' && Lab.lang === 'zh' ? '公有领域' : item.license;
      const posterLicense = poster.license === 'Public domain' && Lab.lang === 'zh' ? '公有领域' : poster.license;
      const posterCredit = video ? '<small data-noread>' + t(o('Preview photo', '封面照片')) + ' · '
        + esc(poster.credit) + ' · ' + esc(posterLicense) + ' · <a href="' + esc(poster.page)
        + '" target="_blank" rel="noopener">' + t(o('Photo source', '照片来源')) + '</a></small>' : '';
      return '<figure class="ci-card ci-media"><button type="button" data-media="' + index + '" aria-label="'
        + t(action) + ' · ' + t(mediaTitles[index]) + '"><img src="' + esc(poster.src)
        + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"><span aria-hidden="true">'
        + (video ? '▶ ' : '') + t(action) + '</span></button><figcaption><strong>' + t(mediaTitles[index])
        + '</strong><p>' + t(item) + '</p><small data-noread>' + esc(item.credit) + ' · ' + esc(credit)
        + '</small>' + posterCredit + '<a class="ci-media-link" data-noread href="' + esc(href) + '" target="_blank" rel="noopener">'
        + t(sourceLabel) + '</a></figcaption></figure>';
    }).join('');
    $('#links').innerHTML = LINKS.map(link => '<a class="linkcard" href="' + esc(link.u)
      + '" target="_blank" rel="noopener"><b>' + t(link.t) + '</b><span>' + t(link.d) + '</span></a>').join('');
  });

  // Preserve the final quiz and sort and give the sort's shared drag/tap controls keyboard equivalents.
  const quiz = $('#quiz');
  const sort = $('#sort');
  const star = o('★ Practice complete', '★ 课末练习完成');
  let quizDone = false;
  let sortDone = false;
  const paintStar = () => { $('#final-star').textContent = quizDone && sortDone ? L(star) : ''; };

  Lab.quiz(quiz, QUIZ, { count: 12 });
  Lab.sort(sort, SORT);
  function prepareSort() {
    $$('.pool .chip, .bin', sort).forEach(node => {
      node.tabIndex = 0;
      node.setAttribute('role', 'button');
      if (!node.matches('.chip')) return;
      node.setAttribute('aria-pressed', String(node.classList.contains('sel')));
    });
    $$('.bin .chip', sort).forEach(node => {
      node.removeAttribute('tabindex');
      node.removeAttribute('role');
      node.removeAttribute('aria-pressed');
    });
    $('.result', sort).setAttribute('role', 'status');
    if (!$('.pool .chip', sort)) sortDone = true;
    paintStar();
  }
  sort.addEventListener('keydown', event => {
    if (!event.target.matches('.pool .chip, .bin') || !['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    event.target.click();
  });
  prepareSort();
  new MutationObserver(prepareSort).observe(sort, {
    childList: true, subtree: true, attributes: true, attributeFilter: ['class']
  });
  new MutationObserver(() => {
    if ($('.qtext > [data-noread]:only-child', quiz)?.tagName === 'SPAN') quizDone = true;
    paintStar();
  }).observe(quiz, { childList: true, subtree: true });
  Lab.onLang(paintStar);

  // Register every authored state, including folded prose and text used by explicit read buttons.
  const bilingual = [
    ...heroSteps, ...playLabels, ...beeNotes, ...beeTopicTag, beeCentral,
    ...BEES.flatMap(paragraph => paragraph.s),
    ...BEES.map(paragraph => o(paragraph.s.map(s => s.en).join(' '), paragraph.s.map(s => s.zh).join(''))),
    ...MON, ...MOL, ...winters.flatMap(winter => [winter[2], seasonReading(winter)]),
    ...CARDS.flatMap((card, index) => [card.t, card.why || cardReasons[index]]),
    emptyDraft, PY_TOP, pyLabel, emptySlot, ...bins, ...PY.flatMap(card => [card.t, card.why]), star,
    ...SORT.items, ...SORT.bins, ...mediaTitles, ...PHOTOS, ...LINKS.flatMap(link => [link.t, link.d])
  ];
  Lab.registerPool(() => {
    const language = Lab.lang;
    const dynamic = bilingual.map(value => [value[language], language]);
    const staticNodes = $$(
      '.ci-hero-copy p, .ci-lesson details summary, .ci-lesson details p, .ci-lesson label[for], .ci-lesson .ci-btn, .ci-lesson main dt, .ci-lesson main dd'
    );
    const prose = staticNodes.flatMap(node => {
      if (node.closest('[data-noread]') || node.classList.contains('ci-original')) return [];
      const unit = Lab.readUnits(node);
      return unit ? unit.parts.map(part => [part, unit.lang]) : [];
    });
    return [...dynamic, ...prose];
  });
})();
