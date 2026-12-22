(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const words = (en, zh) => ({ en, zh });
  const lessonName = words('Human Evolution Has Branches', '化石中的人类演化：一棵分枝的树');
  const voiceLabel = words('Read-aloud voice', '朗读声音');
  const curriculum = words('PEP Grade 8 Biology · Human origins and evolution', '人教版八年级下册 · 人类的起源和进化');
  const say = (id, text) => {
    const el = $(id);
    if (el.textContent !== Lab.L(text)) el.textContent = Lab.L(text);
    el.dataset.en = text.en;
    el.dataset.zh = text.zh;
  };
  const species = [
    { id:'afar', name:words('Australopithecus afarensis', '阿法南方古猿'), older:3850, younger:2950,
      dates:words('3.85–2.95 million years ago', '约 385 万至 295 万年前') },
    { id:'habilis', name:words('Homo habilis', '能人'), older:2400, younger:1400,
      dates:words('2.4–1.4 million years ago', '约 240 万至 140 万年前') },
    { id:'erectus', name:words('Homo erectus', '直立人'), older:1890, younger:110,
      dates:words('1.89 million–110,000 years ago', '约 189 万至 11 万年前') },
    { id:'neanderthal', name:words('Neanderthals', '尼安德特人'), older:400, younger:40,
      dates:words('400,000–40,000 years ago', '约 40 万至 4 万年前') },
    { id:'sapiens', name:words('Homo sapiens', '智人'), older:315, younger:0,
      dates:words('About 315,000 years ago–today', '约 31.5 万年前至今') }
  ];
  const moroccoAge = species.find(entry => entry.id === 'sapiens').older;
  const activeLabel = words('Within the selected range', '所选年代在此范围内');
  const today = words('Today', '今天');
  const scaleLabels = {
    4000:words('4 million years ago', '400 万年前'),
    500:words('500,000 years ago', '50 万年前')
  };
  const timeNotes = [
    words('The cursor crosses none of the ranges shown here.', '游标没有穿过图中所列物种的年代范围。'),
    words('One range crosses this time.', '一条年代范围穿过游标。'),
    words('Two ranges cross this time. Those species overlapped.', '两条年代范围穿过游标。这两个物种在同一时期存在。'),
    words('Three ranges cross this time. Those species overlapped.', '三条年代范围穿过游标。这三个物种在同一时期存在。')
  ];
  const recordNotes = {
    ready:words('The solid marker shows Herto. Add Morocco to compare the two dates.', '实心标记代表赫托。加入摩洛哥的年代，就能比较这两个地点。'),
    readyBranch:words('This view shows how the two branches are related.', '这幅图展示了两个支系的亲缘关系。'),
    dates:words('The Morocco estimate reaches about 155,000 years further back than Herto. Both sites are on the plot.', '摩洛哥测年比赫托早约 15.5 万年。图上保留了两处地点。'),
    branches:words('The Morocco date adds an earlier point in the record. The fork still shows the same relationship.', '摩洛哥的测年为档案增加了一个更早的时间点。分枝图表示的亲缘关系仍然相同。')
  };

  let scale = 4000;
  let age = 1800;
  let revealed = false;
  let view = 'dates';

  const time = $('time');
  Lab.ready(() => {
    const footer = document.querySelector('.lab-footer > p');
    if (footer) {
      footer.dataset.en = curriculum.en;
      footer.dataset.zh = curriculum.zh;
      footer.textContent = Lab.L(curriculum);
    }
  });
  const ranges = species.map(({ id }) => {
    const el = document.createElement('div');
    el.className = 'ev-range';
    el.dataset.species = id;
    el.innerHTML = '<div class="ev-range-label"><span class="ev-tick" aria-hidden="true"></span><span class="ev-species"></span><small></small><span class="ev-sr" hidden></span></div><div class="ev-track" aria-hidden="true"><i class="ev-bar"></i></div>';
    if (id === 'sapiens') el.querySelector('.ev-track').insertAdjacentHTML('beforeend', '<i class="ev-date-pin" hidden></i>');
    $('ranges').append(el);
    return el;
  });

  function ageText(value) {
    if (value === 0) return today;
    return words(
      value >= 1000 ? `${+(value / 1000).toFixed(3)} million years ago` : `${(value * 1000).toLocaleString('en-US')} years ago`,
      `${+(value / 10).toFixed(1)} 万年前`
    );
  }

  function renderTime() {
    let count = 0;
    $('ranges').style.setProperty('--cursor', `${100 * (1 - age / scale)}%`);
    const date = ageText(age);
    say('timeValue', date);
    const readout = $('timeValue');
    readout.lang = Lab.lang;
    readout.dataset.readPara = JSON.stringify([Lab.L(date)]);
    time.setAttribute('aria-valuetext', Lab.L(date));
    say('axisStart', scaleLabels[scale]);
    species.forEach((entry, index) => {
      const el = ranges[index];
      const active = age <= entry.older && age >= entry.younger;
      el.hidden = scale < entry.younger;
      el.toggleAttribute('data-active', active);
      const start = 100 * (1 - Math.min(scale, entry.older) / scale);
      const end = 100 * (1 - Math.min(scale, entry.younger) / scale);
      const bar = el.querySelector('.ev-bar');
      bar.style.setProperty('--start', `${start}%`);
      bar.style.setProperty('--span', `${end - start}%`);
      const tick = el.querySelector('.ev-tick');
      const symbol = active ? '✓' : '';
      if (tick.textContent !== symbol) tick.textContent = symbol;
      const activeStatus = el.querySelector('.ev-sr');
      activeStatus.hidden = !active;
      if (entry.id === 'sapiens') {
        const pin = el.querySelector('.ev-date-pin');
        pin.hidden = !revealed;
        pin.style.left = `${start}%`;
      }
      if (el.dataset.lang !== Lab.lang) {
        el.querySelector('.ev-species').textContent = Lab.L(entry.name);
        el.querySelector('small').textContent = Lab.L(entry.dates);
        el.firstElementChild.dataset.readPara = JSON.stringify([Lab.L(entry.name), Lab.L(entry.dates)]);
        activeStatus.textContent = Lab.L(activeLabel);
        el.dataset.lang = Lab.lang;
      }
      if (active) count++;
    });
    if ($('timeSummary').textContent !== Lab.L(timeNotes[count])) {
      say('timeSummary', timeNotes[count]);
    }
    document.querySelectorAll('[data-scale]').forEach(button => {
      button.setAttribute('aria-pressed', Number(button.dataset.scale) === scale);
    });
  }

  function seek(nextAge, nextScale = scale) {
    scale = nextScale;
    age = Math.min(nextAge, scale);
    time.max = scale;
    time.value = scale - age;
    age = scale - Number(time.value);
    renderTime();
  }

  time.addEventListener('input', () => {
    age = scale - Number(time.value);
    renderTime();
  });
  document.querySelectorAll('[data-scale]').forEach(button => button.addEventListener('click', () => {
    const next = Number(button.dataset.scale);
    seek(age > next ? 100 : age, next);
  }));
  document.querySelectorAll('[data-age]').forEach(button => button.addEventListener('click', () => {
    const next = Number(button.dataset.age);
    seek(next, next > 500 ? 4000 : 500);
  }));

  const clues = [
    { id:'tracks', species:'afar', mark:'↟', label:words('Laetoli tracks', '莱托利足迹'),
      observation:words('A trail in volcanic ash preserves a series of steps.', '火山灰保存了一串脚印。'),
      inference:words('The steps support two-legged walking.', '这些脚印为双足行走提供了证据。'),
      link:words('Fossils at Laetoli make Australopithecus afarensis a likely trackmaker.', '莱托利出土的骨化石表明，阿法南方古猿很可能留下了这些足迹。') },
    { id:'small-skull', species:'habilis', mark:'◒', label:words('KNM-ER 1813 skull', 'KNM-ER 1813 头骨'),
      observation:words('This skull has a small braincase. Some of the face is preserved.', '这件头骨的脑颅较小，保留了部分面骨。'),
      inference:words('A skull can preserve traits that help researchers identify a species.', '头骨保留的特征可以帮助研究人员鉴定物种。'),
      link:words('The skull is classified as Homo habilis using several features together.', '研究人员综合多项特征，把这件头骨归入能人。') },
    { id:'leg', species:'erectus', mark:'╱', label:words('Turkana Boy’s legs', '图尔卡纳男孩的腿骨'),
      observation:words('The fossil skeleton has relatively long legs and short arms.', '这具骨骼化石的腿相对较长，手臂相对较短。'),
      inference:words('These proportions are consistent with walking steadily on the ground.', '这样的身体比例符合在地面上稳定行走的特征。'),
      link:words('This skeleton is usually grouped with African Homo erectus.', '这具骨骼通常被归入非洲的直立人。') },
    { id:'brow', species:'neanderthal', mark:'◠', label:words('La Chapelle brow ridge', '拉沙佩勒头骨的眉嵴'),
      observation:words('A ridge of bone projects above the eye sockets.', '眼眶上方有一条突出的骨脊。'),
      inference:words('Researchers compare brow shape with other traits, including the shape of the braincase.', '研究人员把眉嵴形状和脑颅形状等其他特征一起比较。'),
      link:words('The La Chapelle skull is a Neanderthal specimen. A heavy brow also occurs in other species.', '拉沙佩勒头骨属于尼安德特人。其他物种也可能有粗壮的眉嵴。') },
    { id:'irhoud', species:'sapiens', mark:'◇', label:words('Jebel Irhoud skull', '杰贝尔伊尔胡德头骨'),
      observation:words('The skull has a face shaped much like ours and a longer braincase.', '这件头骨的脸部与现代人相似，脑颅却更长。'),
      inference:words('Parts of the skull changed at different times during the evolution of our species.', '在智人的演化过程中，头骨各部位发生变化的时间并不相同。'),
      link:words('The skull belongs to an early member of Homo sapiens.', '这件头骨属于早期智人。'), discovery:true }
  ];
  const benchNotes = {
    place:words('Choose a species to pin this card for comparison.', '选一个物种，把这张卡放在旁边比较。'),
    record:words('Evidence in the fossil record', '化石档案中的证据'),
    comparison:words('Pinned here for comparison', '放在这里只为比较'),
    filed:words('Pinned beside the species linked to this find.', '卡片已放在与这项发现有关的物种旁。'),
    compared:words('Pinned for comparison. The evidence above shows the documented link.', '卡片已放好，便于对比。上方说明了这项发现与哪个物种有关。'),
    empty:words('Add the Morocco date in the discovery file to unlock its clue card.', '在新发现档案中加入摩洛哥年代，即可打开对应的线索卡。'),
    returned:words('All cards returned to the tray.', '所有卡片已放回托盘。')
  };
  const prefixes = [
    words('Observation. ', '观察：'),
    words('Inference. ', '推断：')
  ];
  const combine = (first, second) => words(first.en + second.en, first.zh + second.zh);
  const pins = new Map();
  let selected = null;
  let inspected = clues[0];
  let dragged = null;
  let justReturned = false;
  const chips = new Map();
  const targets = new Map();

  clues.forEach(clue => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'ev-btn ev-chip';
    chip.draggable = matchMedia('(pointer: fine)').matches;
    chip.dataset.clue = clue.id;
    const mark = document.createElement('span');
    mark.setAttribute('aria-hidden', 'true');
    mark.textContent = clue.mark;
    chip.append(mark, document.createElement('span'));
    chips.set(clue.id, chip);
    $('tray').append(chip);
    function selectClue() {
      justReturned = false;
      inspected = clue;
      selected = selected === clue ? null : clue;
      renderBench();
    }
    let handledTouch = false;
    chip.addEventListener('pointerdown', e => {
      handledTouch = false;
      chip.draggable = e.pointerType === 'mouse';
    });
    chip.addEventListener('pointerup', e => {
      if (e.pointerType !== 'touch' || !chip.contains(document.elementFromPoint(e.clientX, e.clientY))) return;
      handledTouch = true;
      selectClue();
    });
    chip.addEventListener('click', e => {
      if (!handledTouch || e.detail === 0) selectClue();
    });
    chip.addEventListener('dragstart', e => {
      dragged = clue;
      e.dataTransfer.setData('text/plain', clue.id);
      e.dataTransfer.effectAllowed = 'move';
    });
    chip.addEventListener('dragend', () => {
      dragged = null;
      targets.forEach(target => target.removeAttribute('data-over'));
    });
  });

  function pin(clue, id, keepFocus = false) {
    justReturned = false;
    if (!clue) {
      inspected = clues.find(item => item.species === id);
      renderBench();
      return;
    }
    pins.set(clue.id, id);
    selected = null;
    inspected = clue;
    renderBench();
    if (keepFocus) chips.get(clue.id).focus({ preventScroll:true });
  }

  species.forEach(entry => {
    const target = document.createElement('div');
    const caption = document.createElement('button');
    target.className = 'ev-target';
    caption.className = 'ev-btn';
    caption.type = 'button';
    caption.dataset.target = entry.id;
    caption.addEventListener('click', () => pin(selected, entry.id, !!selected));
    target.addEventListener('dragover', e => {
      if (!dragged) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      target.setAttribute('data-over', '');
    });
    target.addEventListener('dragleave', e => {
      if (!target.contains(e.relatedTarget)) target.removeAttribute('data-over');
    });
    target.addEventListener('drop', e => {
      if (!dragged) return;
      e.preventDefault();
      target.removeAttribute('data-over');
      pin(dragged, entry.id);
    });
    target.append(caption);
    targets.set(entry.id, target);
    $('targets').append(target);
  });

  function renderBench() {
    species.forEach(entry => {
      targets.get(entry.id).firstElementChild.textContent = Lab.L(entry.name);
    });
    clues.forEach(clue => {
      const chip = chips.get(clue.id);
      const label = chip.lastElementChild;
      label.textContent = Lab.L(clue.label);
      chip.hidden = Boolean(clue.discovery && !revealed);
      chip.setAttribute('aria-pressed', selected === clue);
      const pinned = pins.get(clue.id);
      const badge = pinned ? benchNotes[pinned === clue.species ? 'record' : 'comparison'] : null;
      if (badge) {
        const hint = document.createElement('small');
        hint.textContent = Lab.L(badge);
        label.append(hint);
      }
      const parent = targets.get(pinned) || $('tray');
      if (chip.parentNode !== parent) parent.append(chip);
    });
    const locked = inspected.discovery && !revealed;
    const pinned = pins.get(inspected.id);
    say('clueName', inspected.label);
    say('clueObservation', locked ? benchNotes.empty : combine(prefixes[0], inspected.observation));
    $('clueInference').hidden = $('clueRelation').hidden = locked;
    const note = justReturned ? benchNotes.returned : selected ? benchNotes.place :
      pinned ? benchNotes[pinned === inspected.species ? 'filed' : 'compared'] : null;
    $('cluePin').hidden = !note;
    if (note) say('cluePin', note);
    if (locked) return;
    say('clueInference', combine(prefixes[1], inspected.inference));
    say('clueRelation', inspected.link);
  }

  $('clearBench').addEventListener('click', () => {
    pins.clear();
    selected = null;
    inspected = clues[0];
    justReturned = true;
    renderBench();
  });

  function renderRecord() {
    $('observations').setAttribute('aria-pressed', view === 'dates');
    $('branches').setAttribute('aria-pressed', view === 'branches');
    $('datesView').hidden = view !== 'dates';
    $('branchView').hidden = view !== 'branches';
    $('reveal').hidden = revealed;
    $('jebelMarker').hidden = $('irhoudDate').hidden = $('seeUpdate').hidden = !revealed;
    $('timelineDiscovery').hidden = !revealed;
    say('updateNote', revealed ? recordNotes[view] : view === 'dates' ? recordNotes.ready : recordNotes.readyBranch);
  }

  $('observations').addEventListener('click', () => { view = 'dates'; renderRecord(); });
  $('branches').addEventListener('click', () => { view = 'branches'; renderRecord(); });
  $('reveal').addEventListener('click', () => {
    if (revealed) return;
    revealed = true;
    view = 'dates';
    renderRecord();
    renderTime();
    renderBench();
    $('updateNote').focus({ preventScroll:true });
  });
  $('seeUpdate').addEventListener('click', () => {
    seek(moroccoAge, 500);
    $('timeline').focus({ preventScroll:true });
  });

  const filmTitle = words('Human Origins: Evidence of Human Evolution', '人类起源：人类演化的证据');
  function filmUrl(autoplay) {
    const locale = Lab.lang === 'zh' ? 'zh-CN' : 'en';
    return `https://www.youtube-nocookie.com/embed/RQ7VUZHwbEk?autoplay=${Number(autoplay)}&rel=0&hl=${locale}`;
  }

  $('loadFilm').addEventListener('click', () => {
    const frame = document.createElement('iframe');
    frame.title = Lab.L(filmTitle);
    frame.src = filmUrl(true);
    frame.dataset.locale = Lab.lang;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture';
    frame.allowFullscreen = true;
    frame.setAttribute('aria-describedby', 'filmCaption');
    $('film').append(frame);
    $('loadFilm').hidden = true;
    $('closeFilm').hidden = false;
    frame.focus({ preventScroll:true });
  });
  $('closeFilm').addEventListener('click', () => {
    $('film').replaceChildren();
    $('closeFilm').hidden = true;
    $('loadFilm').hidden = false;
    $('loadFilm').focus({ preventScroll:true });
  });

  const question = (q, a, b, c, explain) => ({ q, options:[a,b,c], answer:0, explain });
  const quiz = [
    question(words('Place the Laetoli tracks on the full timeline.', '在总时间轴上，莱托利足迹大约位于什么年代？'),
      words('3.6 million years ago', '360 万年前'), words('1.8 million years ago', '180 万年前'), words('60,000 years ago', '6 万年前'),
      words('The steps were preserved in volcanic ash about 3.6 million years ago.', '约 360 万年前，行走留下的足迹保存在火山灰中。')),
    question(words('What does the cursor at 1.8 million years ago show?', '把游标放在 180 万年前，可以看出什么？'),
      words('Homo habilis and Homo erectus had overlapping ranges.', '能人与直立人的年代范围重叠。'), words('Only Homo erectus existed at that time.', '图中当时只有直立人。'), words('The two Kenyan skulls were found together.', '两件肯尼亚头骨是在一起发现的。'),
      words('Both range bars cross the same time. The bars show dates, while excavation records show locations.', '两条年代条带穿过同一时间。条带展示年代，发掘记录才说明出土地点。')),
    question(words('Which evidence most directly shows that someone walked on two legs at Laetoli?', '哪种证据最直接地说明曾有古人类在莱托利用两条腿行走？'),
      words('The pattern of steps in the fossil trail', '足迹中连续脚印的排列方式'), words('A thick brow ridge', '粗壮的眉嵴'), words('The name of a fossil species', '化石物种的名称'),
      words('The alternating left and right footprints are evidence of walking on two legs.', '交替出现的左右脚印是双足行走的证据。')),
    question(words('Which statement is an observation about the La Chapelle skull?', '关于拉沙佩勒头骨，哪一项属于观察？'),
      words('A bony ridge projects above the eye sockets.', '眼眶上方有突出的骨脊。'), words('The owner was a direct ancestor of all living people.', '头骨主人是所有现代人的直系祖先。'), words('A thick ridge explains how the owner walked.', '粗壮的眉嵴说明了头骨主人怎样走路。'),
      words('The ridge can be seen and measured on the fossil. An ancestry claim needs several lines of evidence.', '化石上的眉嵴可以观察和测量。判断祖先关系需要多种证据。')),
    question(words('What does the base of the fork for Neanderthals and Homo sapiens represent?', '尼安德特人和智人分枝交会的地方表示什么？'),
      words('An earlier population from which both branches descended', '两条支系共同起源的早期种群'), words('The first known Neanderthal skull', '最早发现的尼安德特人头骨'), words('The location of the oldest Homo sapiens fossil', '最古老智人化石的出土地点'),
      words('The fork summarizes a shared ancestor inferred from evidence such as fossil traits and DNA.', '分枝表示根据化石特征和 DNA 等证据推断出的共同祖先。')),
    question(words('What changed when the Morocco date was added to the two-site model?', '把摩洛哥的年代加入两地点模型后，有什么变化？'),
      words('The record now includes an older fossil date.', '记录中有了一个更早的化石年代。'), words('The Herto fossils disappeared from the record.', '赫托化石从记录中消失了。'), words('Neanderthals moved onto the Homo sapiens branch.', '尼安德特人移到了智人支系上。'),
      words('315,000 years is earlier than 160,000 years. Both fossils still provide evidence.', '31.5 万年前比 16 万年前更早。两处化石仍然都能提供证据。')),
    question(words('A fossil has a brow ridge like another specimen. What would strengthen a claim of relatedness?', '两件化石的眉嵴相似。哪些证据能让亲缘关系推断更可靠？'),
      words('Other shared features, dated layers, and DNA if it survives', '其他共享特征、地层年代，以及保存下来的 DNA'), words('A brighter photograph of the same ridge', '同一条眉嵴更亮的照片'), words('A similar museum label', '相似的博物馆标签'),
      words('A single trait can appear in several species. Independent clues help test a relationship.', '同一个特征可能出现在多个物种中。不同来源的线索可以检验亲缘关系。')),
    question(words('What evidence did Turkana Boy add that a skull alone cannot show?', '与单独一件头骨相比，“图尔卡纳男孩”增加了哪项证据？'),
      words('Leg and arm proportions', '腿和手臂的比例'), words('The shape of the brow ridge', '眉嵴的形状'), words('The size of the eye sockets', '眼眶的大小'),
      words('Turkana Boy preserves much of the skeleton. Its limb proportions help researchers study how Homo erectus moved.', '“图尔卡纳男孩”保留了大部分骨骼。四肢比例有助于研究直立人的运动方式。')),
    question(words('Where could energy-saving walking especially help an early human survive?', '在哪种环境下，步行省力尤其可能有助于古人类生存？'),
      words('Water sources are far apart on open ground.', '开阔地带的水源彼此相距较远。'), words('Food and water are both within easy reach.', '食物和水都随手可得。'), words('A nearby river floods the resting site.', '附近的河流淹没了休息地点。'),
      words('When water is scattered, walking efficiently could help people reach it using less energy.', '水源分散时，高效的步行方式可能让人用较少的体力到达水源。'))
  ];

  const asRows = texts => texts.flatMap(({en, zh}) => [[en,'en'], [zh,'zh']]);
  const staticLabels = [...document.querySelectorAll('main [data-zh], header [data-zh], header [data-zh-html]')]
    .map(el => words(el.dataset.en || el.textContent, el.dataset.zh || el.dataset.zhHtml.replace(/<[^>]+>/g, '')));
  const staticNav = [...document.querySelectorAll('main [data-nav]')].map(el => words(el.dataset.nav, el.dataset.navZh));
  const quizCount = quiz.length;
  const uiText = (key, values) => words(...['en', 'zh'].map(lang =>
    Object.entries(values).reduce((message, [token, value]) => message.replace('{' + token + '}', value), Lab.UI[key][lang])));
  Lab.readAll(() => asRows([
    ...staticLabels, ...staticNav, words('KNM-ER 1813', 'KNM-ER 1813'), words('KNM-ER 3733', 'KNM-ER 3733'),
    words('Full screen', '全屏'), words('Exit full screen', '退出全屏'),
    voiceLabel, Lab.UI.theme,
    ...Array.from(document.querySelectorAll('.lab-footer [data-zh], .lab-nav [data-zh]'), el =>
      words(el.dataset.en, el.dataset.zh)),
    ...species.flatMap(entry => [entry.name, entry.dates]), activeLabel, ...Object.values(scaleLabels),
    ...timeNotes, ...Object.values(recordNotes), ...Object.values(benchNotes), filmTitle,
    ...clues.flatMap(clue => [clue.label, clue.link, combine(prefixes[0], clue.observation), combine(prefixes[1], clue.inference)]),
    Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
    ...Array.from({length:quizCount}, (_, index) => uiText('q', { n:index + 1, t:quizCount })),
    ...Array.from({length:quizCount + 1}, (_, score) => uiText('done', { s:score, t:quizCount }))
  ]));
  if (Lab.collectAll) {
    Lab.registerPool(asRows(quiz.flatMap(({ q, options, explain, answer }) => [
      q, ...options, explain, combine(Lab.UI.wrong, options[answer])
    ])));
  }
  const quizHost = $('evolutionQuiz');
  Lab.quiz(quizHost, quiz, { count:quizCount });
  const quizQuestion = quizHost.querySelector('.qtext');
  quizQuestion.tabIndex = -1;
  quizHost.querySelector('.feedback').setAttribute('role', 'status');
  quizHost.querySelector('.explain').id = 'quizExplanation';
  quizHost.querySelector('.qnext').setAttribute('aria-describedby', 'quizExplanation');
  quizHost.addEventListener('click', e => {
    if (e.target.closest('.qnext')) quizQuestion.focus();
    if (e.target.closest('.opt') && e.detail === 0) quizHost.querySelector('.qnext').focus();
  });
  Lab.onLang(() => {
    document.title = `${Lab.L(lessonName)} · ${Lab.L(Lab.UI.home)}`;
    for (const [selector, text] of [['.lab-voice', voiceLabel], ['.lab-theme', Lab.UI.theme]]) {
      const button = document.querySelector(`.lab-nav ${selector}`);
      if (button) {
        button.title = Lab.L(text);
        button.setAttribute('aria-label', Lab.L(text));
      }
    }
    renderTime();
    renderBench();
    renderRecord();
    const film = $('film').firstElementChild;
    if (film && film.dataset.locale !== Lab.lang) {
      film.title = Lab.L(filmTitle);
      film.dataset.locale = Lab.lang;
      film.src = filmUrl(false);
    }
  });
  seek(age);
  renderBench();
  renderRecord();
})();
