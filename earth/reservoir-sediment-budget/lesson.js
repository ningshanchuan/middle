(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const bilingual = (en, zh) => ({ en, zh });
  const entries = pair => ['en', 'zh'].map(lang => [pair[lang], lang]);
  const setPressed = (selector, key, value) => {
    $$(selector).forEach(button => button.setAttribute('aria-pressed', String(+button.dataset[key] === value)));
  };

  const destinations = [
    bilingual('Stay upstream', '留在原库区'),
    bilingual('Settle in the lower river', '沉积在下游'),
    bilingual('Reach the coast', '到达海岸')
  ];
  const modelNotes = [
    bilingual('With the dam in place, this batch stays in the reservoir deposit.', '坝还在时，这批颗粒留在水库的沉积层里。'),
    bilingual('As the water level falls, the river cuts into its old deposit.', '水位降低时，河水冲刷原先的沉积层。'),
    bilingual('Some sediment is still in the old reservoir basin after the dam is gone.', '大坝拆除后，原库区仍留有一部分泥沙。')
  ];
  const motionLabels = [bilingual('Play', '播放'), bilingual('Pause', '暂停')];
  const removedLabel = bilingual('{number} percent of the model dam removed', '模型大坝已拆除 {number}%');
  const pageTitle = bilingual('Follow Sand Stored Behind a Dam · Genius Classroom', '追踪水库拦下并释放的泥沙 · 天才课堂');
  const footerNote = bilingual('Grade 6 Earth Science · Erosion and deposition', '八年级地理 · 河流与湖泊');
  const voiceLabel = bilingual('Read-aloud voice', '朗读声音');
  const stages = [bilingual('Before', '拆坝前'), bilingual('During', '拆坝中'), bilingual('After', '拆坝后')];
  const photoPlaces = [
    bilingual('Reservoir · Lake Mills', '水库 · 米尔斯湖'),
    bilingual('Lower river · 4 km from the mouth', '下游河段 · 距河口 4 千米'),
    bilingual('Coast · Elwha River mouth', '海岸 · 埃尔瓦河河口')
  ];
  const publicDomain = bilingual('Public domain', '公有领域');
  const crop = bilingual('cropped', '经裁切');
  const rotatedCrop = bilingual('cropped and rotated', '经裁切并旋转');
  const source = bilingual('Source', '来源');
  const photoCredit = bilingual('Photo credit', '影像来源');
  const ccBy = bilingual('CC BY 4.0', '知识共享署名 4.0');
  const credits = {
    reservoir: {
      by: bilingual('U.S. Bureau of Reclamation · Figure 38', '美国垦务局 · 图 38'),
      source: 'https://www.usbr.gov/tsc/techreferences/mands/mands-pdfs/DamRemovalAnalysisGuidelinesForSediment12-2017_508.pdf#page=175',
      license: publicDomain, tag: crop
    },
    riverBefore: {
      by: bilingual('USDA aerial imagery · Ritchie et al., Figure 5a', '美国农业部航空影像 · 里奇等人，图 5a'),
      source: 'https://salmon-net.org/wp-content/uploads/2019/01/2018-Ritchie-et-al-Nature-Scientific-Reports.pdf#page=6',
      license: publicDomain, tag: rotatedCrop
    },
    river: {
      by: bilingual('Ritchie et al. (2018) · Figure 5a', '里奇等人（2018）· 图 5a'),
      source: 'https://salmon-net.org/wp-content/uploads/2019/01/2018-Ritchie-et-al-Nature-Scientific-Reports.pdf#page=6',
      license: ccBy, licenseUrl: 'https://creativecommons.org/licenses/by/4.0/', tag: rotatedCrop
    },
    coastBefore: {
      by: bilingual('Photo: Olympic National Park · Wikimedia Commons', '照片：奥林匹克国家公园 · 维基共享资源'),
      source: 'https://commons.wikimedia.org/wiki/File:Elwha_river_mouth_coast_delta_restoration_project_science_aerial_NPS_photo_2005_(17325108891).jpg',
      license: publicDomain
    },
    coastDuring: {
      by: bilingual('Photo: Jeff Duda · U.S. Geological Survey', '照片：杰夫·杜达 · 美国地质调查局'),
      source: 'https://www.usgs.gov/media/images/mouth-elwha-river-during-dam-removal',
      license: publicDomain
    },
    coastAfter: {
      by: bilingual('Jeff Duda, USGS · Aerial support by LightHawk and pilot Milton Bennett',
        '美国地质调查局杰夫·杜达拍摄 · LightHawk 和飞行员米尔顿·贝内特协助航拍'),
      source: 'https://www.usgs.gov/media/images/elwha-river-mouth-september-2016',
      license: publicDomain
    }
  };
  const photo = (file, iso, date, description, credit) => ({ file, iso, date, description, credit });
  const photos = [
    [
      photo('reservoir-before', '2011', bilingual('2011', '2011 年'),
        bilingual('Lake Mills still covers much of the valley. A delta already extends into the reservoir.', '米尔斯湖仍淹没着大片河谷，库尾已有一片向湖中伸出的三角洲。'), credits.reservoir),
      photo('reservoir-during', '2012', bilingual('2012', '2012 年'),
        bilingual('As the reservoir drains, broad, pale deposits emerge. Narrow streams cross the exposed surface.', '水位下降后，大片浅色泥沙露出水面，细细的水流从上面穿过。'), credits.reservoir),
      photo('reservoir-after', '2015', bilingual('2015', '2015 年'),
        bilingual('The river winds through the old lake bed. High sediment benches remain beside the channel.', '河水在旧湖床上蜿蜒，河道两旁还留着较高的泥沙台地。'), credits.reservoir)
    ],
    [
      photo('lower-before', '2011-08-25', bilingual('Aug 25, 2011', '2011 年 8 月 25 日'),
        bilingual('The dark channel curves around a wooded island. A pale bar already borders the island.', '深色河道绕过一座长满树的小岛。岛边原先就有一片浅色沙洲。'), credits.riverBefore),
      photo('lower-during', '2013-04-30', bilingual('Apr 30, 2013', '2013 年 4 月 30 日'),
        bilingual('Muddy water follows the bend. A pale deposit extends from the wooded island into the channel.', '浑浊的水流过河湾。浅色的泥沙从长着树的小岛边伸入河道。'), credits.river),
      photo('lower-after', '2016-07-14', bilingual('Jul 14, 2016', '2016 年 7 月 14 日'),
        bilingual('The broad, light-colored bar remains visible. Flow now wraps around more exposed sediment.', '宽阔的浅色沙洲依然清晰可见。河水绕过更多露出水面的沉积物。'), credits.river)
    ],
    [
      photo('coast-before', '2005-12-13', bilingual('Dec 13, 2005', '2005 年 12 月 13 日'),
        bilingual('Before removal, the river opens through a narrow gap along the shoreline.', '拆坝前，河水穿过海岸线上的一道较窄的缺口，汇入海中。'), credits.coastBefore),
      photo('coast-during', '2013-09-28', bilingual('Sep 28, 2013', '2013 年 9 月 28 日'),
        bilingual('Partway through removal, light-colored bars fringe the river mouth.', '拆坝期间，河口边出现了一片片浅色沙洲。'), credits.coastDuring),
      photo('coast-after', '2016-09-03', bilingual('Sep 3, 2016', '2016 年 9 月 3 日'),
        bilingual('The delta projects into the Strait of Juan de Fuca. Pale sediment outlines the new shore.', '三角洲伸进胡安·德富卡海峡，浅色泥沙勾勒出新岸线。'), credits.coastAfter)
    ]
  ];

  const budgetLabels = [
    bilingual('Passed the lower-river gauge', '经过下游测站'),
    bilingual('Settled in the lower river', '沉积在下游河段'),
    bilingual('Settled near the coast', '沉积在近岸海域')
  ];
  const tonnes = bilingual('million metric tonnes', '百万吨');
  // Warrick et al. (2015), Table 4. Entries 5a + 5b, 6a + 6b, and 8.
  // Preserve published rounding in the two-year total.
  const budgetWindows = [
    {
      dates: bilingual('Sep 2011 to Sep 2012', '2011 年 9 月至 2012 年 9 月'),
      mass: ['1.1', '0.078', '0.24'],
      note: bilingual('In the first year, the lower dam came down. Its former reservoir supplied most of the sediment entering the river.',
        '第一年，下游大坝拆除。进入河道的泥沙主要来自下游的原库区。')
    },
    {
      dates: bilingual('Sep 2012 to Sep 2013', '2012 年 9 月至 2013 年 9 月'),
      mass: ['7.1', '0.54', '3.3'],
      note: bilingual('In the second year, much more sand and gravel washed out of the upper reservoir.',
        '第二年，水流从上游水库冲出了更多的沙和砾石。')
    },
    {
      dates: bilingual('Sep 2011 to Sep 2013', '2011 年 9 月至 2013 年 9 月'),
      mass: ['8.2', '0.62', '3.5'],
      note: bilingual('The study rounded the two-year estimates. Some totals differ slightly from the sum of the two years.',
        '研究报告对两年合计的估计值作了四舍五入。有些两年合计值与把两年数值直接相加的结果略有出入。')
    }
  ];

  const questions = [
    {
      q: bilingual('Where is the mouth of the Elwha River?', '埃尔瓦河的河口在哪里？'),
      options: [bilingual('Where it enters the strait', '河流汇入海峡的地方'), bilingual('In the mountains at its source', '河流发源的山区'), bilingual('On top of the upper dam', '上游坝顶')],
      answer: 0, explain: bilingual('The mouth is where a river enters another body of water. Here it enters the Strait of Juan de Fuca.',
        '河口是河流汇入海洋、湖泊或另一条河流的地方。埃尔瓦河汇入胡安·德富卡海峡。')
    },
    {
      q: bilingual('Why can sand build up in a reservoir?', '沙粒为什么容易在水库里堆积？'),
      options: [bilingual('Fast water makes sand heavier.', '水流越快，沙粒就越重。'), bilingual('The water spreads and slows, so grains can settle.', '水流进入开阔水面后减慢，沙粒容易沉下来。'), bilingual('The dam turns water into sand.', '大坝把水变成了沙。')],
      answer: 1, explain: bilingual('A reservoir can slow incoming river water. Grains settle when the flow can no longer carry them.',
        '水库可以使流入的河水减速。水流带不动部分颗粒时，它们就会沉下来。')
    },
    {
      q: bilingual('Five grains stay upstream. Five settle in the lower river. How many of the original 24 reach the coast?',
        '5 颗留在原库区，5 颗沉积在下游。原来的 24 颗里，有多少颗到达海岸？'),
      options: [bilingual('10 grains', '10 颗'), bilingual('19 grains', '19 颗'), bilingual('14 grains', '14 颗')],
      answer: 2, explain: bilingual('The three groups add up to 24. Subtract the two groups of five to get 14.',
        '三组颗粒加起来是 24 颗。用 24 减去 5，再减去 5，得到 14。')
    },
    {
      q: bilingual('Which pair of photos best shows a change at the river mouth?', '哪一组照片最能看出河口的变化？'),
      options: [bilingual('The same river mouth before removal and after removal', '同一河口在拆坝前后的照片'), bilingual('Two reservoirs on the same day', '同一天拍的两座水库'), bilingual('One mountain view with two crops', '同一张山景照片的两种裁切版本')],
      answer: 0, explain: bilingual('Comparing the same place over time shows the shape and extent of new deposits.', '把同一地点不同时期的照片放在一起，就能看到新沉积物的形状和范围。')
    },
    {
      q: bilingual('Which time window had more sediment pass the lower-river gauge?', '下面哪个时段经过下游测站的泥沙更多？'),
      options: [bilingual('September 2011 to September 2012', '2011 年 9 月至 2012 年 9 月'), bilingual('September 2012 to September 2013', '2012 年 9 月至 2013 年 9 月'), bilingual('Both windows had the same total.', '两个时段一样多。')],
      answer: 1, explain: bilingual('More stored sediment moved downstream in the second year. The gauge estimate rose from about 1.1 to 7.1 million tonnes.',
        '第二年，更多库区泥沙被搬到下游。经过测站的估计量从约 110 万吨升到约 710 万吨。')
    },
    {
      q: bilingual('A sand grain passes the gauge and later settles near the coast. How can it appear in the chart?',
        '一颗沙粒经过测站，后来沉积在近岸。图里会怎样记录它？'),
      options: [bilingual('Only in the riverbed deposit', '只计入河床沉积量'), bilingual('Only in the reservoir deposit', '只计入水库沉积量'), bilingual('In the gauge total and the coastal deposit', '既计入测站经过量，也计入近岸沉积量')],
      answer: 2, explain: bilingual('Passing a point and settling at a destination are different events. Adding those bars can count the same grain twice.',
        '经过测站和在近岸沉积是两个过程。直接相加，可能把同一颗沙粒算两次。')
    },
    {
      q: bilingual('Why does a sediment budget need a start and end date?', '泥沙收支为什么要写明起止日期？'),
      options: [bilingual('The amount moved or deposited can change with the time window.', '时段不同，搬运量和沉积量也会变。'), bilingual('A date tells you how large each grain is.', '日期能告诉我们每颗泥沙有多大。'), bilingual('Sediment moves the same amount each year.', '泥沙每年搬运的量都一样。')],
      answer: 0, explain: bilingual('In a short interval, the river may carry little sediment or move a large amount all at once. The dates tell you which period the numbers cover.',
        '短时间内，河流可能只搬运少量泥沙，也可能一下子搬走很多。起止日期说明这些数据覆盖哪个时段。')
    },
    {
      q: bilingual('The coastal estimate is 3.5 million tonnes. The study gives a range of 2.5 to 4.5 million tonnes. What does the range tell us?',
        '近岸沉积量的最佳估计是 350 万吨。估计范围是 250 万到 450 万吨。这个范围表示什么？'),
      options: [bilingual('Exactly 4.5 million tonnes settled near the coast.', '近岸恰好沉积了 450 万吨。'), bilingual('The best estimate has some uncertainty.', '最佳估计值有一定的不确定性。'), bilingual('All three bars must be added to get the range.', '把三根条的数值相加，就得到这个范围。')],
      answer: 1, explain: bilingual('Researchers estimate sediment from samples and surveys. Reporting a range gives a sense of how uncertain the estimate is.',
        '研究人员根据采样和地形测量估算泥沙量。给出范围可以说明估计值有多大的不确定性。')
    }
  ];

  const staticText = [
    ...$$('main [data-zh], .elwha-hero [data-zh]').map(el =>
      bilingual(el.dataset.en ?? el.textContent.trim(), el.dataset.zh)),
    ...$$('main [data-nav]').map(el => bilingual(el.dataset.nav, el.dataset.navZh))
  ].flatMap(entries);
  const photoText = [
    ...photoPlaces, source, photoCredit, crop, rotatedCrop, ccBy, publicDomain,
    ...Object.values(credits).map(credit => credit.by),
    ...photos.flat().map(item => item.description)
  ];
  const aria = {
    '.elwha-landmarks': bilingual('Landmarks along the model river', '河流模型上的地点'),
    '#photo-stages': bilingual('Photo stages', '影像阶段'),
    '#budget-windows': bilingual('Measurement windows', '测量时段')
  };
  const narration = [footerNote, voiceLabel, Lab.UI.theme, tonnes, ...destinations, ...budgetLabels, ...stages, ...modelNotes,
    ...motionLabels, ...photoText, ...Object.values(aria), ...budgetWindows.map(window => window.note),
    Lab.UI.right, Lab.UI.nextQ, Lab.UI.again];
  Lab.readAll(() => [...staticText, ...narration.flatMap(entries)]);
  if (Lab.collectAll) {
    Lab.registerPool(questions.flatMap(question => {
      const correct = question.options[question.answer];
      const feedback = bilingual(Lab.UI.wrong.en + correct.en, Lab.UI.wrong.zh + correct.zh);
      return [question.q, ...question.options, question.explain, feedback].flatMap(entries);
    }));
  }

  Lab.ready(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const scene = window.ElwhaRiver($('#elwha-canvas'), motion);
    const dam = $('#dam-level');
    const damPercent = $('#dam-percent');
    const grains = ['#grain-source', '#grain-river', '#grain-mouth'].map(id => $(id));
    const grainStrip = $('#grain-strip');
    const grainMarks = Array.from({ length: 24 }, () => document.createElement('i'));
    grainStrip.append(...grainMarks);
    let playing = !motion.matches;

    function renderMotion() {
      $('#motion-label').textContent = L(motionLabels[Number(playing)]);
      $('#motion-icon').textContent = playing ? 'Ⅱ' : '▶';
    }
    function toggleMotion(next) {
      playing = next;
      scene.setPlaying(playing);
      renderMotion();
    }
    function renderDam() {
      const level = +dam.value;
      const [stored, river, coast] = scene.partition(level / 100);
      damPercent.textContent = level + '%';
      dam.setAttribute('aria-valuetext', Lab.fmt(removedLabel, { number: level }));
      [stored, river, coast].forEach((value, i) => { grains[i].textContent = value; });
      grainMarks.forEach((mark, i) => { mark.dataset.zone = i < stored ? 0 : i < stored + river ? 1 : 2; });
      const note = level === 0 ? 0 : level === 100 ? 2 : 1;
      const description = $('#model-note');
      const text = L(modelNotes[note]);
      if (description.textContent !== text) description.textContent = text;
      setPressed('[data-dam]', 'dam', level);
    }
    function setDam() {
      scene.setLevel(+dam.value / 100);
      renderDam();
    }
    dam.addEventListener('input', setDam);
    $$('[data-dam]').forEach(button => button.addEventListener('click', () => {
      dam.value = button.dataset.dam;
      setDam();
    }));
    $('#motion-toggle').addEventListener('click', () => toggleMotion(!playing));
    motion.addEventListener('change', event => { if (event.matches) toggleMotion(false); });

    const sayLive = parts => {
      // The speech crawler clicks every speaker, including at sampled slider values.
      if (Lab.collectAll) return;
      const punctuation = Lab.lang === 'zh' ? '。' : '. ';
      Lab.speak(parts.map(part => part.replace(/[.。]$/, '')).join(punctuation).trim());
    };
    $('#speak-model').addEventListener('click', () => sayLive(destinations.map((name, i) => `${L(name)} ${grains[i].textContent}`)));

    const photoTime = $('#photo-time');
    const photoPair = $('#photo-pair');
    let site = 2;
    let photoMode = 0;
    function pairedPhotos() {
      const phase = +photoTime.value;
      if (photoMode === 1) {
        const places = [site, site === 2 ? 0 : 2];
        return places.map(place => [place, photos[place][phase]]);
      }
      return [phase, phase === 0 ? 2 : 0].map(stage => [site, photos[site][stage]]);
    }
    const tag = (name, text) => {
      const node = document.createElement(name);
      if (text) node.textContent = text;
      return node;
    };
    const anchor = (href, text) => {
      const link = tag('a', text);
      link.href = href;
      return link;
    };
    function photoCard(place, entry) {
      const { file, iso, date, description, credit } = entry;
      const figure = tag('figure');
      figure.className = 'elwha-photo';
      const frame = tag('div');
      frame.className = place === 1 ? 'elwha-photo-frame elwha-river-detail' : 'elwha-photo-frame';
      const image = tag('img');
      image.src = 'reservoir-sediment-budget/' + file + '.webp';
      image.alt = '';
      image.decoding = 'async';
      frame.append(image);

      const caption = tag('figcaption');
      const meta = tag('div');
      meta.className = 'elwha-photo-meta';
      const time = tag('time', L(date));
      time.dateTime = iso;
      time.setAttribute('data-noread', '');
      meta.append(tag('h3', L(photoPlaces[place])), time);
      const detail = tag('p', L(description));
      detail.className = 'elwha-photo-description';
      const creditDetails = tag('details');
      const creditSummary = tag('summary', L(photoCredit));
      const creditLine = tag('p');
      creditLine.className = 'elwha-credit';
      creditLine.append(tag('span', L(credit.by)), ' · ');
      creditLine.append(credit.licenseUrl ? anchor(credit.licenseUrl, L(credit.license)) : tag('span', L(credit.license)));
      if (credit.tag) creditLine.append(` · ${L(credit.tag)}`);
      creditLine.append(' · ', anchor(credit.source, L(source)));
      creditDetails.append(creditSummary, creditLine);
      caption.append(meta, detail, creditDetails);
      figure.append(frame, caption);
      return figure;
    }
    function renderPhotos(preserveCredits = false) {
      const phase = +photoTime.value;
      const label = L(stages[phase]);
      const openCredits = preserveCredits ? $$('details', photoPair).map(detail => detail.open) : [];
      $('#photo-stage').textContent = label;
      photoTime.setAttribute('aria-valuetext', label);
      setPressed('[data-photo-stage]', 'photoStage', phase);
      setPressed('[data-photo-site]', 'photoSite', site);
      setPressed('[data-photo-mode]', 'photoMode', photoMode);
      photoPair.replaceChildren(...pairedPhotos().map(([place, entry]) => photoCard(place, entry)));
      $$('details', photoPair).forEach((detail, i) => { detail.open = !!openCredits[i]; });
    }
    photoTime.addEventListener('input', () => renderPhotos());
    $$('[data-photo-stage]').forEach(button => button.addEventListener('click', () => {
      photoTime.value = button.dataset.photoStage;
      renderPhotos();
    }));
    $$('[data-photo-site]').forEach(button => button.addEventListener('click', () => {
      site = +button.dataset.photoSite;
      renderPhotos();
    }));
    $$('[data-photo-mode]').forEach(button => button.addEventListener('click', () => {
      photoMode = +button.dataset.photoMode;
      renderPhotos();
    }));
    $('#speak-photos').addEventListener('click', () => {
      sayLive(pairedPhotos().flatMap(([place, entry]) => [L(photoPlaces[place]), L(entry.date), L(entry.description)]));
    });

    const budgetTime = $('#budget-time');
    const budgetRows = $$('.elwha-chart-row');
    function renderBudget() {
      const index = +budgetTime.value;
      const { dates, mass, note } = budgetWindows[index];
      $('#budget-dates').textContent = L(dates);
      budgetTime.setAttribute('aria-valuetext', L(dates));
      $('#budget-note').textContent = L(note);
      budgetRows.forEach((row, i) => {
        $('.elwha-bar', row).style.width = Number(mass[i]) * 10 + '%';
        $('output', row).textContent = mass[i];
      });
      setPressed('[data-budget]', 'budget', index);
    }
    budgetTime.addEventListener('input', renderBudget);
    $$('[data-budget]').forEach(button => button.addEventListener('click', () => {
      budgetTime.value = button.dataset.budget;
      renderBudget();
    }));
    $('#speak-budget').addEventListener('click', () => {
      const { dates, mass } = budgetWindows[+budgetTime.value];
      sayLive([L(dates), L(tonnes), ...budgetLabels.map((label, i) => `${L(label)} ${mass[i]}`)]);
    });
    const quiz = $('#elwha-quiz');
    Lab.quiz(quiz, questions, { count: questions.length, pool: questions });
    const question = $('.qtext', quiz);
    const feedback = $('.feedback', quiz);
    question.tabIndex = -1;
    feedback.tabIndex = -1;
    feedback.setAttribute('role', 'group');
    $('.explain', quiz).id = 'elwha-answer-explanation';
    feedback.setAttribute('aria-describedby', 'elwha-answer-explanation');
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt')) {
        feedback.setAttribute('aria-label', feedback.textContent);
        feedback.focus();
      }
      if (event.target.closest('.qnext')) question.focus();
    });
    Lab.onLang(() => {
      document.title = L(pageTitle);
      $('.lab-footer p').textContent = L(footerNote);
      const voice = $('.lab-voice');
      voice.title = L(voiceLabel);
      voice.setAttribute('aria-label', voice.title);
      const theme = $('.lab-theme');
      theme.title = L(Lab.UI.theme);
      theme.setAttribute('aria-label', theme.title);
      Object.entries(aria).forEach(([selector, label]) => $(selector).setAttribute('aria-label', L(label)));
      feedback.setAttribute('aria-label', feedback.textContent);
      renderDam();
      renderMotion();
      renderPhotos(true);
      renderBudget();
    });
  });
})();
